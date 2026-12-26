"""Đối chiếu sáu bảng tổng hợp công khai với kết quả tái lập cục bộ."""
from pathlib import Path

import pandas as pd

ROOT = Path(__file__).resolve().parents[1]
FILES = ("cohorts", "metrics", "monthly", "diagnostics", "coverage", "do_nhay")


def main():
    for name in FILES:
        reference = ROOT / "evidence" / f"{name}.csv"
        result = ROOT / "artifacts" / reference.name
        if not result.is_file():
            raise FileNotFoundError(
                f"Thiếu {result.name}. Hãy chạy python -m shipsense.pipeline "
                "và python scripts/do_nhay.py trước khi đối chiếu."
            )
        expected = pd.read_csv(reference, float_precision="round_trip")
        actual = pd.read_csv(result, float_precision="round_trip")
        pd.testing.assert_frame_equal(actual, expected, rtol=1e-10, atol=1e-12)
        same_bytes = result.read_bytes() == reference.read_bytes()
        detail = "trùng từng byte" if same_bytes else "khớp theo giá trị"
        print(f"Đạt · {reference.name} · {len(actual)} dòng · {detail}")


if __name__ == "__main__":
    main()
