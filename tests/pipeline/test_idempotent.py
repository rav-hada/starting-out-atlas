"""The same inputs give the same bytes."""
import json
import shutil

from pipeline import build
from .conftest import BUILT, FIXTURES

def test_a_second_build_on_another_day_changes_no_byte(built, tmp_path):
    clean, public = tmp_path / "clean", tmp_path / "public"
    shutil.copytree(built[0], clean)
    shutil.copytree(built[1], public)

    def bytes_now():
        return {p.name: p.read_bytes() for p in [*clean.iterdir(), *public.iterdir()]}

    first = bytes_now()
    docs = build.build(raw_dir=FIXTURES, clean_dir=clean, public_dir=public, offline=True, built="2031-01-08")
    assert bytes_now() == first
    assert {d["meta"]["built"] for d in docs.values()} == {BUILT}


def test_the_build_date_moves_when_the_data_does(tmp_path):
    path = tmp_path / "a.json"
    build.write_public(path, {"meta": {"built": "2026-01-01"}, "value": 1})
    build.write_public(path, {"meta": {"built": "2026-02-01"}, "value": 1})
    assert json.loads(path.read_text())["meta"]["built"] == "2026-01-01"
    build.write_public(path, {"meta": {"built": "2026-03-01"}, "value": 2})
    assert json.loads(path.read_text())["meta"]["built"] == "2026-03-01"
