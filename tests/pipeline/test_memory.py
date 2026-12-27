"""MEMORY.md: short, well formed, in step with state/episodes.jsonl, and able to answer the cold-start questions.

The format and question tests need nothing outside the repo. The drift gate and the idempotency test use the
tool that MEMORY_DREAM_BIN names and skip where it is unset, as on CI. The whole file skips in the public copy,
which leaves the memory files out.
"""
import importlib.util
import json
import os
import re
import subprocess
import sys
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[2]
MEMORY = ROOT / "MEMORY.md"
if not (MEMORY.is_file() and (ROOT / "state" / "memory.json").is_file()):
    pytest.skip("the memory files are private and left out of the public copy", allow_module_level=True)
CONFIG = json.loads((ROOT / "state" / "memory.json").read_text())
TOOL = Path(os.environ.get("MEMORY_DREAM_BIN", ""))
FACT = re.compile(r"^- \[([a-z0-9_]+)\] .+ \{E\d{3,} \d{4}-\d{2}-\d{2}( until \d{4}-\d{2}-\d{2})?\}$")
needs_tool = pytest.mark.skipif(not TOOL.is_file(), reason="MEMORY_DREAM_BIN does not name the memory tool")


def test_memory_is_short_and_well_formed():
    lines = MEMORY.read_text().splitlines()
    assert lines[0] == f"# MEMORY: {CONFIG['title']}"
    assert len(lines) <= CONFIG["max_lines"]
    assert all(len(ln) <= CONFIG["max_line_chars"] for ln in lines)
    facts = [ln for ln in lines if ln.startswith("- [")]
    assert facts and all(FACT.match(ln) for ln in facts)
    keys = [FACT.match(ln)[1] for ln in facts]
    assert len(keys) == len(set(keys)), "duplicate fact key"
    for ln in facts:
        for ptr in re.findall(r"`([^`]+)`", ln.split(" → ", 1)[1] if " → " in ln else ""):
            target = (ROOT / ptr).resolve()
            assert target.exists() and ROOT in (target, *target.parents), f"pointer {ptr} is not a file in the repo"


def test_agents_reads_memory_first():
    assert (ROOT / "AGENTS.md").read_text().splitlines()[0] == "Read `MEMORY.md` first."


def test_cold_start_questions_have_proven_answers():
    qs = json.loads((ROOT / "state" / "memory_eval_questions.json").read_text())["questions"]
    assert 5 <= len(qs) <= 10
    assert len({q["id"] for q in qs}) == len(qs)
    for q in qs:
        assert q["answer"] in q["options"] and "UNKNOWN" in q["options"], q["id"]
        assert q["truth"]["contains"] in (ROOT / q["truth"]["path"]).read_text(), f"{q['id']}: truth no longer holds"


@needs_tool
def test_dream_check_passes():
    r = subprocess.run([sys.executable, str(TOOL), "--root", str(ROOT), "dream", "--check"],
                       capture_output=True, text=True)
    assert r.returncode == 0, r.stdout + r.stderr


@needs_tool
def test_dream_is_idempotent_and_read_only():
    spec = importlib.util.spec_from_file_location("memory_dream", TOOL)
    md = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(md)
    before = MEMORY.read_bytes()
    first, second = md.dream(md.Repo(ROOT)), md.dream(md.Repo(ROOT))
    assert first["text"] == second["text"] and not first["errors"]
    assert md.strip_disagree(first["text"]) == md.strip_disagree(before.decode())
    assert MEMORY.read_bytes() == before, "a dry-run dream wrote MEMORY.md"
