"""Tái tạo hai thí nghiệm, biểu đồ và kiểm thử trong môi trường hiện hành."""
from pathlib import Path
import os
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]

def main():
    jobs = [
        ["-m", "src.shipsense.pipeline"],
        ["vietnam/experiment.py"],
        ["tools/eda.py"],
        ["tools/sensitivity.py"],
        ["-m", "pytest", "-q", "tests"],
    ]
    for job in jobs:
        print("\n>>> python " + " ".join(job), flush=True)
        subprocess.run([sys.executable, *job], cwd=ROOT, check=True,
                       env={**os.environ, "PYTHONUTF8": "1"})

if __name__ == "__main__":
    main()
