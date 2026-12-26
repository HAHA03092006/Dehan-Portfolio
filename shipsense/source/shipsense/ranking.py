"""Quy tắc dùng chung cho demo và đo lường hồi cứu."""
from numbers import Integral

import numpy as np
import pandas as pd

RATES = (5, 10, 20)


def rank_orders(frame, by_score=True):
    """Sắp xếp theo ngày, rồi điểm chưa làm tròn, hạn, lúc đặt, mã."""
    if frame.order_id.isna().any() or not frame.order_id.is_unique:
        raise ValueError("Cần một dòng duy nhất cho từng mã đơn")
    if by_score and not np.isfinite(frame.score).all():
        raise ValueError("Điểm rủi ro phải hữu hạn")
    keys = ["due_date", "purchase_at", "order_id"]
    if frame[keys].isna().any().any():
        raise ValueError("Thiếu dữ liệu để phân hạng")
    if by_score:
        keys.insert(0, "score")
    day = pd.to_datetime(frame.purchase_at).dt.normalize()
    return frame.assign(_day=day).sort_values(
        ["_day", *keys], ascending=[True] + [k != "score" for k in keys]
    )


def select_day(df, rate):
    """Lấy đúng floor(n × rate / 100) dòng từ dữ liệu của một ngày đặt."""
    if not isinstance(rate, Integral) or rate not in RATES:
        raise ValueError("Tỷ lệ kiểm tra phải là 5, 10 hoặc 20")
    sorted_df = rank_orders(df)
    if sorted_df._day.nunique() > 1:
        raise ValueError("Chỉ được truyền danh sách của một ngày")
    return sorted_df.head(len(df) * int(rate) // 100).drop(columns="_day")


def evaluate(frame, split, method):
    """Một hàng mỗi ngày và mức công suất, kể cả ngày không có lượt."""
    ranked = rank_orders(frame, by_score=method not in ("nearest", "random"))
    grouped = ranked.groupby("_day")
    day = grouped.late.agg(n="size", late="sum")
    position = grouped.cumcount()
    sizes = grouped.order_id.transform("size")
    rows = []
    for rate in RATES:
        k = day.n * rate // 100
        if method == "random":
            hits = day.late * k / day.n
        else:
            flag = position < sizes * rate // 100
            hits = ranked.late.where(flag, 0).groupby(ranked._day).sum()
        rows.append(day.assign(split=split, method=method, rate=rate, k=k, hits=hits))
    return pd.concat(rows).rename_axis("day").reset_index()


def summarize(daily, groups=("split", "method", "rate")):
    totals = daily.groupby(list(groups), sort=False, as_index=False)[
        ["n", "late", "k", "hits"]
    ].sum()
    totals["recall"] = totals.hits / totals.late.where(totals.late > 0)
    totals["precision"] = totals.hits / totals.k.where(totals.k > 0)
    return totals
