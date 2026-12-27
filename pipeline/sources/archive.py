"""Download-once helper for large, published survey files (Step 2 microdata).

A yearly or monthly public-use file does not change once published (IBGE puts the revision date in
the file name, so a revision is a new name). Re-downloading hundreds of megabytes on every build
adds nothing, so a copy already in data/raw/ is used as it is. Delete it to download again.
"""
from pathlib import Path

from ..cache import looks_like

__all__ = ["archive", "looks_like"]


def archive(cache, url: str, name: str) -> Path:
    """A path to the file, downloading it first if it is not there (or what is there is not the file).
    Read from the path, so a 200 MB zip is never held in memory."""
    path = cache.raw_dir / name
    if not cache.offline and path.exists():
        try:
            looks_like(name, path)
            return path
        except ValueError as exc:
            cache.note(name, f"the saved copy was not usable ({exc}); downloading it again")
    got = cache.file(url, name)
    return got  # staged: cache.commit() saves it only after every parser has passed
