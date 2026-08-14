# Project Euler 1–100

Working Python and JavaScript solutions to the first 100 [Project Euler](https://projecteuler.net/archives) problems.

Each numbered directory contains directly executable entry points for both languages. The algorithms live in `python_solutions.py` and `javascript_solutions.js`, which keeps shared helpers in one place without hiding any implementation behind a dependency. Official input files for data-backed problems are checked into `data/`, so every solution works offline.

## Run a solution

```sh
python3 1-10/solution1.py
node 1-10/solution1.js

python3 python_solutions.py 100
node javascript_solutions.js 100
```

## Verify every solution

```sh
python3 verify.py
```

The verifier runs all 200 numbered executables and compares their output with `answers.json`. See [documentation.md](documentation.md) for the complete problem index.

## Contributing

Bug fixes and clearer or faster solutions are welcome. Please read [CONTRIBUTING.md](CONTRIBUTING.md) before opening a pull request.
