"""Xếp hạng và đánh giá các chính sách với cùng số lượt kiểm tra từng ngày."""
import pandas as pd

BUDGETS = (5, 10, 20)
ORDER_KEYS = ["purchase_date", "due_date", "purchase_at", "order_id"]


def rank_orders(orders: pd.DataFrame) -> pd.DataFrame:
    """Xếp từ 1, không dùng nhãn để phá hòa. Ngày ít đơn được phép có hạn mức 0."""
    if not orders.order_id.is_unique or orders[ORDER_KEYS].isna().any().any():
        raise ValueError("Mã đơn trùng hoặc thiếu thông tin xếp hạng.")
    out = orders.sort_values(ORDER_KEYS).copy()
    out["due_rank"] = out.groupby("purchase_date").cumcount() + 1
    if "risk_score" in out:
        if not out.risk_score.between(0, 1).all():
            raise ValueError("Điểm rủi ro phải nằm trong đoạn [0, 1].")
        out = out.sort_values(["purchase_date", "risk_score", *ORDER_KEYS[1:]],
                              ascending=[True, False, True, True, True])
        out["risk_rank"] = out.groupby("purchase_date").cumcount() + 1
    return out


def daily_stats(ranked: pd.DataFrame, budget: int) -> pd.DataFrame:
    if budget not in BUDGETS:
        raise ValueError("Chọn 5, 10 hoặc 20 phần trăm.")
    groups = ranked.groupby("purchase_date")
    n = groups.late.transform("size")
    daily = groups.late.agg(n_orders="size", n_late="sum")
    daily["n_selected"] = daily.n_orders * budget // 100
    daily["random"] = daily.n_selected * daily.n_late / daily.n_orders
    for policy in ["due", "risk"]:
        if f"{policy}_rank" in ranked:
            picked = ranked[f"{policy}_rank"] <= n * budget // 100
            daily[policy] = ranked.late.where(picked, 0).groupby(ranked.purchase_date).sum()
    return daily


def summarize(daily: pd.DataFrame, budget: int, split: str) -> list:
    """Tỷ số của các tổng. Lift dùng kỳ vọng ngẫu nhiên phân tầng theo ngày."""
    n, late, k, expected = (daily[col].sum() for col in
                            ["n_orders", "n_late", "n_selected", "random"])
    return [
        dict(split=split, policy=policy, budget=budget, n_orders=n, n_late=late,
             n_selected=k, n_found=found, precision=found / k if k else float("nan"),
             recall=found / late if late else float("nan"),
             lift=found / expected if expected else float("nan"))
        for policy, found in ((name, daily[name].sum()) for name in ["due", "random", "risk"]
                              if name in daily)
    ]
