"""What .github/workflows/refresh-data.yml promises, checked as text (no YAML package is installed)."""
import json
import re

from pipeline.config import ROOT

TEXT = (ROOT / ".github" / "workflows" / "refresh-data.yml").read_text()


def _run_blocks():
    lines, blocks = TEXT.splitlines(), []
    for i, line in enumerate(lines):
        if m := re.match(r"^(\s*)(- )?run: (.*)$", line):
            if m[3] != "|":
                blocks.append(m[3])
                continue
            indent = len(line) - len(line.lstrip())
            body = []
            for later in lines[i + 1:]:
                if later.strip() and len(later) - len(later.lstrip()) <= indent:
                    break
                body.append(later)
            blocks.append("\n".join(body))
    return blocks


def test_there_is_one_refresh_workflow():
    assert sorted(p.name for p in (ROOT / ".github" / "workflows").iterdir()) == ["ci.yml", "refresh-data.yml"]


def _job(name):
    """One job's text: from its key to the next job or the end."""
    jobs = TEXT[TEXT.index("\njobs:\n"):]
    m = re.search(rf"^  {name}:\n(.*?)(?=^  [a-z]+:\n|^  # |\Z)", jobs, re.M | re.S)
    return m[1]


def test_it_runs_weekly_off_the_hour_and_by_hand_with_a_dry_run():
    crons = re.findall(r'cron: "([^"]+)"', TEXT)
    assert len(crons) == 1
    minute, hour, day, month, weekday = crons[0].split()
    assert (day, month) == ("*", "*") and weekday.isdigit() and minute != "0" and hour.isdigit()
    assert "workflow_dispatch:" in TEXT and "dry_run:" in TEXT and "type: boolean" in TEXT


def test_no_secret_is_required():
    assert set(re.findall(r"secrets\.(\w+)", TEXT)) == {"BLS_API_KEY", "FRED_API_KEY"}  # both optional and free
    assert "github.token" in TEXT


def test_it_uses_the_one_entrypoint_and_the_package_script_exists():
    assert "npm run --silent refresh-data -- --data-only --summary-out" in TEXT
    assert "pipeline/refresh.py" not in TEXT  # the one build.py call is the manifest check of the data-test gate
    assert TEXT.count("pipeline/build.py") == 1 and "pipeline/build.py --verify" in TEXT
    scripts = json.loads((ROOT / "package.json").read_text())["scripts"]
    assert scripts["refresh-data"] == "python3 scripts/auto_refresh.py"
    assert {"refresh:check", "refresh:offline"} <= set(scripts)


def test_values_reach_the_shell_through_the_environment():
    blocks = _run_blocks()
    assert len(blocks) >= 8
    assert not [b for b in blocks if "${{" in b]


def test_nothing_can_reach_main():
    assert "REFRESH_PUBLISH" not in TEXT and "HEAD:main" not in TEXT
    pushes = [line.strip() for line in TEXT.splitlines() if "git push" in line]
    assert pushes == ['git push origin "HEAD:refs/heads/$branch"']
    assert 'branch="data-refresh/' in TEXT


def test_the_pull_request_waits_for_every_gate():
    publish = _job("publish")
    assert "needs: [data, gates]" in publish and "always()" not in publish and "if:" not in publish.split("steps:")[0]
    assert "gh pr create" in publish and TEXT.count("gh pr create") == 1
    gates = _job("gates")
    for check in ("ruff check pipeline scripts tests", "build.py --verify", "tests/pipeline tests/invariants",
                  "npm run verify:data", "npx vitest run", "npm run check", "npm run build", "npx playwright test"):
        assert check in gates, check
    assert "continue-on-error" not in gates


def test_a_failed_check_opens_an_issue_and_nothing_new_opens_nothing():
    report = _job("report")
    assert "contains(needs.*.result, 'failure')" in report and "gh issue create" in report
    assert "outcome == 'updated' || needs.data.outputs.outcome == 'held'" in _job("gates")
    assert "needs review" in _job("publish")


def test_the_download_cache_is_restored_with_a_fallback_and_kept():
    data = _job("data")
    assert "actions/cache/restore@v4" in data and "restore-keys: raw-" in data and "actions/cache/save@v4" in data


def test_permissions_are_listed_per_job_and_only_the_last_two_can_write():
    assert "\npermissions: {}\n" in TEXT
    for job in ("data", "gates"):
        assert ": write" not in _job(job).split("steps:")[0], job
    assert "contents: write" in _job("publish") and "contents:" not in _job("report")
    assert _job("data").count("secrets.") == TEXT.count("secrets.") == 2
