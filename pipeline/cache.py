"""One download cache for every source, kept in data/raw/.

Online: a download is streamed to a staging folder, checked (size, file type, not a web page) and moved
into data/raw/ only by `commit()`, which the build calls after every source parsed and every table was
built. So an error page, a cut-off file or a rate-limit reply never replaces a good saved copy. A source
whose parser rejects its file does not get that file saved either. If a download fails and an older copy
exists, that copy is used and the run says so. Offline: read data/raw/<name> only, never touch the network.

Limits, per file: CONNECT_TIMEOUT to connect, READ_TIMEOUT between bytes, REQUEST_BUDGET for all tries
together. Busy servers (429, 5xx) and dropped or cut-off replies get two more tries with backoff; a
Retry-After header is honoured up to RETRY_AFTER_CAP; a refusal (403, 404) is not retried. A host that has
cost HOST_BUDGET seconds of failures gets no more requests in that run.

A saved file whose server gave an ETag or Last-Modified is asked for conditionally: "304 Not Modified"
means the saved copy is current and nothing is downloaded.

`run()` fetches several sources at once (at most PER_HOST requests to one host); results and log lines
come out in the order of the list, whatever finishes first.
"""
from __future__ import annotations

import atexit
import email.utils
import http.client
import io
import json
import os
import shutil
import ssl
import sys
import threading
import time
import urllib.error
import urllib.parse
import urllib.request
import zipfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from .config import USER_AGENT, install, write_text

CONNECT_TIMEOUT = 20
READ_TIMEOUT = 120
REQUEST_BUDGET = 900
HOST_BUDGET = 600
RETRY_AFTER_CAP = 120
PER_HOST = 2
WORKERS = 6
CHUNK = 1 << 20
SIGNATURES = {".zip": b"PK", ".xlsx": b"PK", ".xls": b"\xd0\xcf\x11\xe0", ".pdf": b"%PDF"}


def _ssl_context() -> ssl.SSLContext:
    """Use certifi's CA bundle when installed: some Python builds lack Eurostat's issuer."""
    try:
        import certifi
        return ssl.create_default_context(cafile=certifi.where())
    except ImportError:
        return ssl.create_default_context()


def _with_timeouts(base, read_timeout: float):
    class Connection(base):
        def connect(self):
            self.timeout = CONNECT_TIMEOUT
            super().connect()
            self.sock.settimeout(read_timeout)
    return Connection


TLS12_ONLY = {"api.mospi.gov.in"}  # resets a TLS 1.3 connection from OpenSSL 4 (25 December 2026)


# FRED never answers a client name it does not know; it does answer the standard library's own (26 December 2026).
LIBRARY_AGENT = {"fred.stlouisfed.org": f"Python-urllib/{sys.version_info.major}.{sys.version_info.minor}"}


def open_url(request: urllib.request.Request, read_timeout: float):
    """urlopen with a connect timeout and a separate timeout between bytes."""
    context = _ssl_context()
    if urllib.parse.urlsplit(request.full_url).hostname in TLS12_ONLY:
        context.maximum_version = ssl.TLSVersion.TLSv1_2

    class Plain(urllib.request.HTTPHandler):
        def http_open(self, req):
            return self.do_open(_with_timeouts(http.client.HTTPConnection, read_timeout), req)

    class Secure(urllib.request.HTTPSHandler):
        def https_open(self, req):
            return self.do_open(_with_timeouts(http.client.HTTPSConnection, read_timeout), req, context=context)

    return urllib.request.build_opener(Plain, Secure).open(request, timeout=CONNECT_TIMEOUT)


def looks_like(name: str, body: bytes | Path) -> None:
    """Reject an error page, an empty reply or a cut-off file before it can replace a saved copy."""
    suffix = Path(name).suffix.lower()
    f = open(body, "rb") if isinstance(body, Path) else io.BytesIO(body)
    with f:
        head = f.read(512)
        size = f.seek(0, os.SEEK_END)
        f.seek(max(0, size - 2048))
        tail = f.read()
        if not head.strip():
            raise ValueError(f"{name}: the reply was empty")
        if suffix in (".html", ".htm"):
            return
        sig = SIGNATURES.get(suffix)
        if head.lstrip(b"\xef\xbb\xbf \r\n\t")[:15].lower().startswith((b"<!doctype html", b"<html")):
            raise ValueError(f"{name}: got a web page instead of data")
        if sig and not head.startswith(sig):
            raise ValueError(f"{name}: not a {suffix} file")
        if suffix == ".pdf" and b"%%EOF" not in tail:
            raise ValueError(f"{name}: the PDF is cut off")
        if suffix in (".zip", ".xlsx"):
            f.seek(0)
            if not zipfile.is_zipfile(f):
                raise ValueError(f"{name}: the {suffix} file is cut off")
        if suffix == ".json":
            f.seek(0)
            try:
                json.load(f)
            except ValueError as exc:
                raise ValueError(f"{name}: not complete JSON") from exc


class MissingRaw(FileNotFoundError):
    """Raised offline when a source file was never downloaded."""


class SourceUnavailable(RuntimeError):
    """A download failed after retries and no saved copy exists."""

    def __init__(self, name: str, cause: BaseException):
        super().__init__(f"{name}: {cause}")
        self.name = name
        self.cause = cause


def not_published(exc: BaseException) -> bool:
    """True when the file simply is not there (yet): a 404, or offline and never downloaded."""
    cause = getattr(exc, "cause", exc)
    return isinstance(cause, MissingRaw) or getattr(cause, "code", None) == 404


class _PerThread:
    """sys.stderr while several sources run at once: each keeps its own lines, printed later in list order."""

    def __init__(self, real):
        self.real, self.local = real, threading.local()

    def write(self, text: str) -> int:
        return (getattr(self.local, "buffer", None) or self.real).write(text)

    def flush(self) -> None:
        self.real.flush()


class Cache:
    _cleanups: set[Path] = set()  # staging folders already due to be removed at exit

    def __init__(self, raw_dir: Path, offline: bool = False, timeout: int = READ_TIMEOUT):
        self.raw_dir = Path(raw_dir)
        self.offline = offline
        self.timeout = timeout
        self.retry_waits: tuple[float, ...] = (15, 60)
        self.stale: list[str] = []  # names served from an old copy after a failed download
        self.warnings: list[dict] = []  # structured warnings for the refresh log
        self.notes: list[tuple[str, str]] = []  # a second route that was used: (source, why)
        self.pending: dict[str, tuple[Path, dict]] = {}  # downloaded and checked, not yet saved
        self.seen: dict[str, Path] = {}  # every file served in this run: one request per file per run
        self.failed: dict[str, BaseException] = {}
        self.rejected: set[str] = set()  # files a parser refused: never saved
        self._lost: dict[str, float] = {}  # host -> seconds spent on failed tries
        self._lock = threading.Lock()
        self._names: dict[str, threading.Lock] = {}
        self._hosts: dict[str, threading.Semaphore] = {}
        self._job = threading.local()
        self._staging = self.raw_dir / f".incoming-{os.getpid()}"

    # ---- reading ----

    def get(self, url: str, name: str, **kw) -> bytes:
        return self.file(url, name, **kw).read_bytes()

    def text(self, url: str, name: str, **kw) -> str:
        return self.get(url, name, **kw).decode("utf-8-sig")

    def file(self, url: str, name: str, *, post_json: object | None = None, post_form: dict | None = None,
             check=None, saved_ok: bool = True, headers: dict | None = None) -> Path:
        """Where the file for this source is on disk. `saved_ok=False` raises instead of using the saved copy,
        for a source with a second live route. `check(body)` may raise to reject a reply that arrived with
        HTTP 200 but is not data; a saved copy is then used, as for a failed download."""
        with self._lock:
            one_at_a_time = self._names.setdefault(name, threading.Lock())
        with one_at_a_time:  # two modules need the same file: same bytes, no second request
            getattr(self._job, "names", set()).add(name)
            with self._lock:
                path = self.seen.get(name)
            if path is None:
                path = self._fetch(url, name, post_json, post_form, check, saved_ok, headers)
                with self._lock:
                    self.seen[name] = path
            return path

    def _fetch(self, url, name, post_json, post_form, check, saved_ok, extra_headers=None) -> Path:
        saved = self.raw_dir / name
        if self.offline:
            if not saved.exists():
                raise MissingRaw(f"{name} is not in {self.raw_dir}; run once without --offline")
            return saved
        headers = {"User-Agent": LIBRARY_AGENT.get(urllib.parse.urlsplit(url).hostname, USER_AGENT), **(extra_headers or {})}
        data = None
        if post_json is not None:
            data = json.dumps(post_json).encode()
            headers["Content-Type"] = "application/json"
        elif post_form is not None:
            data = urllib.parse.urlencode(post_form).encode()
        etag = self.raw_dir / f"{name}.etag"
        conditional = False
        if data is None and saved.exists() and etag.exists():
            known = json.loads(etag.read_text())
            if known.get("url") == url:
                if known.get("etag"):
                    headers["If-None-Match"] = known["etag"]
                if known.get("last_modified"):
                    headers["If-Modified-Since"] = known["last_modified"]
                conditional = True
        stage = self._staging / name
        try:
            with self._lock:
                earlier = self.failed.get(name)
            if earlier:  # already tried and failed in this run
                raise earlier
            meta = self._download(urllib.request.Request(url, data=data, headers=headers), stage, name)
            looks_like(name, stage)
            if check:
                check(stage.read_bytes())
        except Exception as exc:  # network, HTTP or content error: recorded, or raised as SourceUnavailable
            stage.unlink(missing_ok=True)
            if conditional and getattr(exc, "code", None) == 304:
                return saved
            with self._lock:
                self.failed[name] = exc
            if saved.exists() and saved_ok:
                with self._lock:
                    self.warnings.append({"source_file": name, "reason": str(exc), "fallback": "data/raw"})
                    self.stale.append(name)
                return saved
            raise SourceUnavailable(name, exc) from exc
        with self._lock:
            self.pending[name] = (stage, {"url": url, **meta} if data is None and meta else {})
        return stage

    def _download(self, req, dest: Path, name: str) -> dict:
        """Stream one reply to `dest`. Returns the validators the server sent."""
        host = urllib.parse.urlsplit(req.full_url).netloc
        with self._lock:
            slot = self._hosts.setdefault(host, threading.Semaphore(PER_HOST))
        deadline = time.monotonic() + REQUEST_BUDGET
        for wait in (*self.retry_waits, None):
            with slot:
                if self._lost.get(host, 0) >= HOST_BUDGET:
                    raise TimeoutError(f"{host}: no more tries after {HOST_BUDGET} s of failures in this run")
                started = time.monotonic()
                asked = 0.0
                try:
                    self._make_staging(dest.parent)
                    with open_url(req, self.timeout) as r, open(dest, "wb") as out:
                        size = 0
                        while chunk := r.read(CHUNK):
                            out.write(chunk)
                            size += len(chunk)
                            if time.monotonic() > deadline:
                                raise TimeoutError(f"not finished within {REQUEST_BUDGET} s")
                        head = getattr(r, "headers", None) or {}
                        want = head.get("Content-Length")
                        if want and size < int(want):  # http.client does not always say so itself
                            raise ConnectionError(f"cut off after {size:,} of {int(want):,} bytes")
                    return {k: v for k, v in (("etag", head.get("ETag")), ("last_modified", head.get("Last-Modified"))) if v}
                except urllib.error.HTTPError as exc:
                    exc.close()  # the refusal's body is not read: give its connection back now
                    if wait is None or not (exc.code == 429 or exc.code >= 500):
                        if exc.code not in (304, 404):
                            self._lose(host, started)
                        raise
                    error, asked = exc, _retry_after(exc.headers)
                except (OSError, http.client.HTTPException) as exc:  # no answer, a timeout or a cut-off reply
                    if wait is None:
                        self._lose(host, started)
                        raise
                    error = exc
                self._lose(host, started)
            pause = max(wait, min(asked, RETRY_AFTER_CAP))
            if time.monotonic() + pause >= deadline:
                raise error
            print(f"warning: {name}: {error}; trying again in {pause:g} s", file=sys.stderr)
            time.sleep(pause)
        raise AssertionError("unreachable")  # pragma: no cover

    def _make_staging(self, folder: Path) -> None:
        folder.mkdir(parents=True, exist_ok=True)
        with self._lock:
            if folder not in self._cleanups:
                self._cleanups.add(folder)
                atexit.register(shutil.rmtree, folder, True)

    def _lose(self, host: str, started: float) -> None:
        with self._lock:
            self._lost[host] = self._lost.get(host, 0) + time.monotonic() - started

    # ---- saving ----

    def put(self, name: str, body: bytes) -> bytes:
        """Keep a body made from another route under this name, as if it had been downloaded."""
        stage = self._staging / name
        self._make_staging(stage.parent)
        stage.write_bytes(body)
        with self._lock:
            self.seen[name], self.pending[name] = stage, (stage, {})
        return body

    def discard(self, name: str) -> None:
        """Do not save this download: only something made from it is kept."""
        with self._lock:
            self.pending.pop(name, None)

    def _save(self, name: str) -> None:
        with self._lock:
            if name not in self.pending:
                return
            stage, meta = self.pending.pop(name)
        self.raw_dir.mkdir(parents=True, exist_ok=True)
        path, etag = self.raw_dir / name, self.raw_dir / f"{name}.etag"
        etag.unlink(missing_ok=True)  # never a validator that belongs to another body
        install(stage, path)
        if meta:
            write_text(etag, json.dumps(meta) + "\n")
        with self._lock:
            self.seen[name] = path

    def commit(self) -> None:
        """Save every download from this run into data/raw/."""
        with self._lock:
            names = sorted(self.pending)
        for name in names:
            if name in self.rejected:
                self.discard(name)
            else:
                self._save(name)
        shutil.rmtree(self._staging, ignore_errors=True)

    # ---- many sources at once ----

    def note(self, source: str, why: str) -> None:
        """Say that a second route or an older file answered, so the run's summary shows it."""
        with self._lock:
            self.notes.append((source, why))

    def run(self, jobs: dict) -> dict:
        """jobs: {key: function}. Returns {key: (value, error)} in the same order. A job that raises gives
        (None, error) and nothing it downloaded is saved. Offline, the jobs run one after another."""
        def one(fn):
            self._job.names = set()
            try:
                return fn(), None
            except Exception as exc:  # the caller records it by source name
                with self._lock:
                    self.rejected |= self._job.names
                return None, exc
            finally:
                del self._job.names

        if self.offline:
            return {key: one(fn) for key, fn in jobs.items()}
        real, proxy = sys.stderr, _PerThread(sys.stderr)

        def buffered(fn):
            proxy.local.buffer = io.StringIO()
            return (*one(fn), proxy.local.buffer.getvalue())

        sys.stderr = proxy
        try:
            with ThreadPoolExecutor(WORKERS) as pool:
                results = dict(zip(jobs, pool.map(buffered, jobs.values())))
        finally:
            sys.stderr = real
        for *_, text in results.values():
            real.write(text)
        return {key: (value, error) for key, (value, error, _) in results.items()}


def _retry_after(headers) -> float:
    """Seconds a 429 or 503 asked us to wait: a number, or a date."""
    value = (headers or {}).get("Retry-After", "")
    if value.strip().isdigit():
        return float(value)
    when = email.utils.parsedate_tz(value) if value else None
    return max(0.0, email.utils.mktime_tz(when) - time.time()) if when else 0.0
