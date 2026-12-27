"""Downloads against a local server that misbehaves: refused, cut off, or a web page served as data.
Nothing here leaves this computer."""
import io
import json
import threading
import zipfile
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

import pytest

from pipeline.cache import Cache
from pipeline.sources.archive import archive

GOOD = json.dumps({"ok": 1}).encode()


class Server:
    """`script` is what the next requests get: (status, body, headers) or a function of the handler."""

    def __init__(self):
        self.script, self.seen = [], []
        server = self

        class Handler(BaseHTTPRequestHandler):
            def log_message(self, *a):
                pass

            def do_GET(self):
                server.seen.append((self.path, dict(self.headers)))
                step = server.script.pop(0) if len(server.script) > 1 else server.script[0]
                if callable(step):
                    return step(self, server)
                status, body, headers = step
                self.send_response(status)
                for k, v in {"Content-Length": str(len(body)), **headers}.items():
                    self.send_header(k, v)
                self.end_headers()
                self.wfile.write(body)

            do_POST = do_GET

        self.http = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
        self.http.handle_error = lambda *a: None
        threading.Thread(target=self.http.serve_forever, kwargs={"poll_interval": 0.01}, daemon=True).start()
        self.url = f"http://127.0.0.1:{self.http.server_port}/file"

    def reset(self):
        self.script, self.seen = [], []


@pytest.fixture(scope="module")
def _http_server():
    s = Server()
    yield s
    s.http.shutdown()
    s.http.server_close()


@pytest.fixture
def server(_http_server, monkeypatch):
    for name in ("http_proxy", "HTTP_PROXY", "https_proxy", "HTTPS_PROXY", "all_proxy", "ALL_PROXY"):
        monkeypatch.delenv(name, raising=False)
    monkeypatch.setenv("no_proxy", "*")
    _http_server.reset()
    return _http_server


@pytest.fixture
def saved(tmp_path):
    (tmp_path / "x.json").write_text('{"saved": true}')
    c = Cache(tmp_path)
    c.retry_waits = (0, 0)
    return c


def _kept(c, server, name="x.json", why=None):
    """The last good copy is served, the run says why, and nothing replaces it."""
    assert c.text(server.url, name) == '{"saved": true}'
    assert c.stale == [name]
    if why:
        assert why in c.warnings[0]["reason"], c.warnings
    c.commit()
    assert (c.raw_dir / name).read_text() == '{"saved": true}'
    assert [p.name for p in c.raw_dir.iterdir()] == [name]


def test_403_is_a_refusal_and_is_not_retried(server, saved):
    server.script = [(403, b"no", {})]
    _kept(saved, server, why="403")
    assert len(server.seen) == 1


def test_a_cut_off_reply_is_not_saved(server, saved):
    def cut(handler, server):
        handler.send_response(200)
        handler.send_header("Content-Length", "1000")
        handler.end_headers()
        handler.wfile.write(b'{"ok":')
        handler.close_connection = True
    server.script = [cut]
    _kept(saved, server, why="cut off")
    assert len(server.seen) == 3


@pytest.mark.parametrize("name, body", [
    ("x.json", b"<!DOCTYPE html><html><body>Happy holidays</body></html>"),
    ("x.json", b'{"ok": '),
    ("x.csv", b"\xef\xbb\xbf\n <html><head><title>Actualites</title></head></html>"),
    ("x.csv", b""),
    ("x.xlsx", b"<!DOCTYPE html><html></html>"),
    ("x.zip", b"PK\x03\x04 and then nothing"),
    ("x.pdf", b"%PDF-1.7 half a file"),
])
def test_a_200_that_is_not_the_file_never_replaces_the_saved_copy(server, tmp_path, name, body):
    (tmp_path / name).write_text('{"saved": true}')
    server.script = [(200, body, {})]
    c = Cache(tmp_path)
    _kept(c, server, name)
    assert c.warnings[0]["reason"].startswith(name)


def test_with_no_saved_copy_the_source_is_named_with_the_reason(server, tmp_path, capsys):
    server.script = [(200, b"<!DOCTYPE html>", {})]
    c = Cache(tmp_path)
    result = c.run({"geneva": lambda: c.get(server.url, "geneva.xlsx")})
    value, error = result["geneva"]
    assert value is None and "web page" in str(error)


def test_a_file_the_parser_refuses_is_not_saved(server, saved):
    server.script = [(200, b'{"error": "layout changed"}', {})]

    def parse():
        saved.get(server.url, "x.json")
        raise ValueError("no such column")
    assert saved.run({"a": parse})["a"][0] is None
    saved.commit()
    assert (saved.raw_dir / "x.json").read_text() == '{"saved": true}'


def test_fixed_microdata_that_is_saved_is_never_asked_for_again(server, tmp_path):
    with zipfile.ZipFile(tmp_path / "m.zip", "w") as z:
        z.writestr("a.csv", "1")
    server.script = [(500, b"", {})]
    assert archive(Cache(tmp_path), server.url, "m.zip") == tmp_path / "m.zip"
    assert not server.seen


def test_a_saved_news_page_is_downloaded_again(server, tmp_path):
    body = io.BytesIO()
    with zipfile.ZipFile(body, "w") as z:
        z.writestr("a.csv", "1")
    (tmp_path / "m.zip").write_text("<!DOCTYPE html>")
    server.script = [(200, body.getvalue(), {})]
    c = Cache(tmp_path)
    assert archive(c, server.url, "m.zip").read_bytes() == body.getvalue() and c.notes
