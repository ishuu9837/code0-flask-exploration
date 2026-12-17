"""Run four upstream tests and the local probe against the assessed Flask snapshot."""

import argparse
import os
from pathlib import Path
import subprocess
import sys

REVISION = "49943b5a94413a530761350f04e896f76e8d620e"
TESTS = (
    "test_request_preprocessing_early_return",
    "test_before_request_and_routing_errors",
    "test_request_dispatching",
    "test_before_after_request_order",
)


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("checkout", type=Path, help="Local pallets/flask Git checkout")
    args = parser.parse_args()
    root = args.checkout.resolve()
    if not (root / "src/flask/app.py").is_file():
        parser.error("Expected a Flask source checkout with src/flask/app.py")
    revision = subprocess.check_output(
        ["git", "-C", str(root), "rev-parse", "HEAD"], text=True
    ).strip()
    if revision != REVISION:
        parser.error(f"Expected {REVISION}, found {revision}. See README.md.")
    if subprocess.check_output(["git", "-C", str(root), "status", "--porcelain"]):
        parser.error("Use a clean checkout for reproducible results.")
    env = dict(os.environ, PYTHONPATH=str(root / "src"), PYTHONNOUSERSITE="1")
    print(f"pallets/flask @ {revision}", flush=True)
    tests = [f"tests/test_basic.py::{name}" for name in TESTS]
    probe = Path(__file__).resolve().with_name("probe.py")
    for command in (["-m", "pytest", "-q", *tests], [str(probe)]):
        subprocess.run([sys.executable, *command], cwd=root, env=env, check=True)


if __name__ == "__main__":
    main()
