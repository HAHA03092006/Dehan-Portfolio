"""Phân tích bổ sung sau khi khóa mô hình. Không dùng để điều chỉnh tham số."""
import json

import numpy as np


def diagnostics(orders, daily, path, seed=42):
    """Khảo sát thiên lệch chọn mẫu, biến động theo tháng và độ nhạy theo tuần."""
    q1 = orders[orders.purchase_date.between("2018-01-01", "2018-03-31")]
    excluded = q1[q1.delivered_date >= "2018-04-01"]
    summary = {
        "q1_all_purchases": {"n_orders": len(q1), "n_late": int(q1.late.sum())},
        "q1_delivered_after_march": {"n_orders": len(excluded), "n_late": int(excluded.late.sum())},
        "q2_10pct_by_month": daily.groupby(daily.index.str[:7]).sum().to_dict("index"),
        "q2_10pct_risk_vs_due": {
            "more": int((daily.risk > daily.due).sum()),
            "same": int((daily.risk == daily.due).sum()),
            "less": int((daily.risk < daily.due).sum()),
        },
    }
    # Quý II/2018 gồm 91 ngày liên tục, chia thành 13 khối từ Chủ nhật đến thứ Bảy.
    if len(daily) == 91:
        blocks = daily.groupby(np.arange(len(daily)) // 7)[["n_late", "risk", "due"]].sum()
        draws = np.random.default_rng(seed).integers(0, len(blocks), (10000, len(blocks)))
        totals = blocks.to_numpy()[draws].sum(axis=1)
        valid = totals[totals[:, 0] > 0]
        if len(valid):
            gap = (valid[:, 1] - valid[:, 2]) / valid[:, 0]
            summary["q2_10pct_paired_bootstrap"] = {
                "days_per_block": 7, "n_blocks": len(blocks), "seed": seed,
                "n_draws": len(draws), "n_valid": len(valid),
                "recall_gap_risk_minus_due": float((daily.risk.sum() - daily.due.sum()) / daily.n_late.sum()),
                "percentiles_2.5_97.5": np.quantile(gap, [.025, .975]).tolist(),
            }
    path.write_text(json.dumps(summary, indent=2), encoding="utf-8")
