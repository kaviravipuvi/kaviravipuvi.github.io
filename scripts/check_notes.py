"""Run the program of every class-notes lesson and compare it with the output printed on the page.
Also checks that every line shown next to the algorithm is in the program.

    python scripts/check_notes.py                   all lessons with notes: true
    python scripts/check_notes.py linear-regression  one lesson
"""
import re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

folder = Path(__file__).parent.parent / "src/content/topics"


def check(path):
    text = path.read_text(encoding="utf8")
    part = text.split("### Complete program", 1)
    if len(part) < 2:
        return f"{path.stem}: no complete program"
    program, shown = re.search(r"```python\n(.*?)```\s*```text\n(.*?)```", part[1], re.S).groups()
    run = subprocess.run([sys.executable, "-X", "utf8", "-c", program], capture_output=True, text=True, encoding="utf8")
    if run.returncode:
        return f"{path.stem}: FAILED\n{run.stderr[-600:]}"
    if run.stdout.strip() != shown.strip():
        return f"{path.stem}: FAILED, the output is now\n{run.stdout}"
    lines = [l.strip() for l in program.splitlines()]
    for block in re.findall(r"```python\n(.*?)```", part[0], re.S):
        for line in block.splitlines():
            if line.strip() and "..." not in line and line.strip() not in lines:
                return f"{path.stem}: FAILED, not in the program: {line.strip()}"
    return f"{path.stem}: ok"


names = sys.argv[1:]
paths = [p for p in sorted(folder.glob("*.mdx")) if "\nnotes: true" in p.read_text(encoding="utf8") and (not names or p.stem in names)]
with ThreadPoolExecutor(4) as pool:
    results = list(pool.map(check, paths))
print("\n".join(results))
sys.exit(any("FAILED" in r for r in results))
