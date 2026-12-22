"""Normalize pytest JUnit XML and AndroidJUnitRunner raw output for the Excel reporter."""
import json
import re
from pathlib import Path
from xml.etree import ElementTree

def pytest_results():
    cases = []
    for case in ElementTree.parse("backend/api-results.xml").iter("testcase"):
        issue = next((child for child in case if child.tag in ("failure", "error", "skipped")), None)
        status = "Pass" if issue is None else ("Skip" if issue.tag == "skipped" else "Fail")
        cases.append([case.get("classname") + "." + case.get("name"), status,
                      round(float(case.get("time", "0")) * 1000, 2),
                      "" if issue is None else issue.get("message", issue.text or "")])
    return cases


def android_results():
    raw = Path("android/instrumentation.log").read_text(encoding="utf-8-sig")
    cases = []
    for block in re.finditer(r"(.*?)^INSTRUMENTATION_STATUS_CODE: (-?\d+)\s*$", raw, re.S | re.M):
        text, code = block.groups()
        if code == "1":
            continue
        name = re.search(r"^INSTRUMENTATION_STATUS: test=(.+)$", text, re.M)
        status = {"0": "Pass", "-3": "Skip", "-4": "Skip"}.get(code, "Fail")
        cases.append([name[1] if name else "Unknown", status, None, "" if status == "Pass" else text[:3000]])
    return cases


if __name__ == "__main__":
    data = {}
    for name, read in [("FastAPI", pytest_results), ("Android", android_results)]:
        try:
            data[name] = read()
        except (OSError, ElementTree.ParseError) as exc:
            print(exc)
            data[name] = []
    Path("test-results").mkdir(exist_ok=True)
    Path("test-results/mobile.json").write_text(json.dumps(data), encoding="utf-8")
