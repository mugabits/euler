#!/usr/bin/env python3

import json
from pathlib import Path
import subprocess
import sys


ROOT = Path(__file__).resolve().parent
ANSWERS = json.loads((ROOT / "answers.json").read_text())


def solution_path(number, extension):
    first = ((number - 1) // 10) * 10 + 1
    return ROOT / f"{first}-{first + 9}" / f"solution{number}.{extension}"


def run(command):
    completed = subprocess.run(
        command,
        cwd=ROOT,
        check=True,
        capture_output=True,
        text=True,
        timeout=300,
    )
    return completed.stdout.strip()


def main():
    failures = []
    for number, expected in enumerate(ANSWERS, 1):
        commands = {
            "Python": [sys.executable, solution_path(number, "py")],
            "JavaScript": ["node", solution_path(number, "js")],
        }
        for language, command in commands.items():
            try:
                actual = run(command)
            except (subprocess.CalledProcessError, subprocess.TimeoutExpired) as error:
                failures.append(f"Problem {number} {language}: {error}")
                continue
            if actual != expected:
                failures.append(
                    f"Problem {number} {language}: expected {expected}, received {actual}"
                )
        print(f"Verified Problem {number:03d}", flush=True)
    if failures:
        print("\n".join(failures), file=sys.stderr)
        return 1
    print(f"All {len(ANSWERS) * 2} solution executables returned the expected answers.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
