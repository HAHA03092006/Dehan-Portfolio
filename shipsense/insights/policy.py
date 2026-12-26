"""CR-01. Chọn danh sách kiểm tra theo điểm và sàn phân bổ theo bang."""
from collections import Counter
from math import isfinite


def quotas(volumes, count):
    """Phương pháp phần dư lớn nhất. Tính bằng số nguyên để tránh sai số."""
    n = sum(volumes.values())
    if not 0 <= count <= n or any(v < 0 for v in volumes.values()):
        raise ValueError("Số đơn hoặc số suất sai")
    if not n:
        return {s: 0 for s in volumes}
    slots = {s: v * count // n for s, v in volumes.items()}
    extra = count - sum(slots.values())
    by_remainder = sorted(volumes, key=lambda s: (-(volumes[s] * count % n), s))
    for state in by_remainder[:extra]:
        slots[state] += 1
    return slots


def select(orders, rate, share):
    """Trả về danh sách theo điểm gốc và tập mã đã nhận suất dành trước."""
    if rate not in (5, 10, 20) or share not in (0, 25, 50, 100):
        raise ValueError("Mức kiểm tra hoặc tỷ trọng dành trước không hỗ trợ")
    if len({r["purchase_at"][:10] for r in orders}) > 1:
        raise ValueError("Chỉ xử lý một ngày đặt")
    if len({r["order_id"] for r in orders}) != len(orders):
        raise ValueError("Mã đơn trùng")
    if any(not isfinite(r["score"]) or not 0 <= r["score"] <= 1 for r in orders):
        raise ValueError("Điểm không hợp lệ")
    ranked = sorted(orders, key=lambda r: (-r["score"], r["due_date"],
                                           r["purchase_at"], r["order_id"]))
    k = len(orders) * rate // 100
    q = k * share // 100
    remaining = quotas(Counter(r["destination"] for r in orders), q)
    reserved = set()
    for r in ranked:
        state = r["destination"]
        if remaining[state] > 0:
            reserved.add(r["order_id"])
            remaining[state] -= 1
    filled = [r["order_id"] for r in ranked if r["order_id"] not in reserved][:k-q]
    included = reserved.union(filled)
    assert len(reserved) == q and len(included) == k
    return [r for r in ranked if r["order_id"] in included], reserved
