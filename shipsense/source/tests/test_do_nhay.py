"""Đối chiếu chéo kết quả mục 8 trong báo cáo từ từng đơn, độc lập thứ tự tệp."""
from pathlib import Path

import numpy as np
import pandas as pd
import pytest

from scripts.do_nhay import coverage, daily_counts, sensitivity

ART = Path(__file__).resolve().parents[1] / "artifacts"


def test_weekly_sensitivity_and_coverage():
    data = pd.read_csv(ART / "predictions.csv", float_precision="round_trip")
    days, orders = daily_counts(data.sample(frac=1, random_state=42))
    assert (days.n.sum(), days.k.sum(), days.late.sum()) == (19643, 1925, 820)
    assert (days.selected.sum(), days.nearest.sum()) == (250, 63)
    by_state = coverage(orders)
    assert by_state.both_hits.sum() == 5
    assert by_state.loc["MG", "selected_hits"] == 0
    assert np.isnan(by_state.loc["RO", "selected_recall"])  # Không có đơn trễ
    pd.testing.assert_frame_equal(by_state, pd.read_csv(ART / "coverage.csv", index_col=0))
    summary = sensitivity(days)
    assert (summary.days_higher + summary.days_lower + summary.days_equal == 91).all()
    assert summary.loc[0, "gain_pp"] == pytest.approx(100 * 187 / 820)
    pd.testing.assert_frame_equal(summary, pd.read_csv(ART / "do_nhay.csv"))


def test_reject_incomplete_quarter():
    data = pd.read_csv(ART / "predictions.csv", nrows=100)
    with pytest.raises(ValueError, match="91 ngày"):
        daily_counts(data)
