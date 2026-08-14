#!/usr/bin/env python3

"""Project Euler Problem 100: https://projecteuler.net/problem=100"""

from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from python_solutions import solve


if __name__ == "__main__":
    print(solve(100))
