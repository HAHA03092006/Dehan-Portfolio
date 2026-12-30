from pathlib import Path
import pandas as pd
from tools.sensitivity import main

ROOT = Path(__file__).resolve().parents[1]


def test_overlapping_selections_and_time_to_act(tmp_path):
    main(ROOT, tmp_path)
    overlap = pd.read_csv(tmp_path / "policy_overlap_10.csv")
    for name, n, late, quota in [("olist_daily", 19643, 820, 1925),
                                  ("vn_daily", 860, 283, 64), ("vn_rolling", 860, 283, 64)]:
        g = overlap[overlap.scenario == name].set_index("selection")
        assert g.n_orders.sum() == n and g.n_late.sum() == late
        for part in ("risk_only", "due_only"):
            assert g.at[part, "n_orders"] + g.at["both", "n_orders"] == quota
    horizons = pd.read_csv(tmp_path / "vn_warning_time.csv")
    assert horizons.min_minutes.tolist() == [0, 15, 30, 60]
    assert horizons.due_late.tolist() == [36, 32, 28, 21]
    assert horizons.risk_late.tolist() == [33, 31, 29, 25]
