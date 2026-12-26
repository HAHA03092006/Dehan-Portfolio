"""Đối chiếu CR-01 độc lập, dùng thư viện chuẩn và tệp điểm số riêng tư."""
import csv
import sys
from collections import defaultdict
from importlib.util import module_from_spec, spec_from_file_location
from pathlib import Path

spec = spec_from_file_location("policy", Path(__file__).resolve().parents[2]/"insights"/"policy.py")
policy = module_from_spec(spec)
spec.loader.exec_module(policy)


def fixture(states):
    return [dict(order_id=f"{i:032x}", destination=state, score=0.7, purchase_at="2018-04-01 09:00:00",
                 due_date="2018-04-16") for i, state in enumerate(states)]


def check(s):
    orders = fixture(["SP"]*15 + ["MG"]*15 + ["BA"]*10)
    chosen, reserved = policy.select(orders[::-1], 10, 25)
    assert len(chosen) == 4 and reserved == {orders[15]["order_id"]}
    print("CR-T01 PASS | n=40, k=4, q=1, MG")
    chosen, reserved = policy.select(orders[:30][::-1], 10, 25)
    assert not reserved and chosen == orders[:3]
    print("CR-T02 PASS | n=30, k=3, q=0")
    orders[16]["due_date"] = "2018-04-15"
    chosen, reserved = policy.select(orders[::-1], 10, 25)
    assert reserved == {orders[16]["order_id"]} and chosen == [orders[16], *orders[:3]]
    assert len({row["order_id"] for row in chosen}) == 4
    print("CR-T03 PASS | n=40, k=4, q=1, 4 unique IDs, due date and order ID ties")
    if s is None:
        print("CR-T04 SKIP | Requires local predictions.csv")
        return
    # predictions.csv đã được sắp theo điểm, hạn, giờ đặt và mã bởi mô hình gốc.
    dates = defaultdict(list)
    with s.open(encoding="utf-8-sig") as source:
        for row in csv.DictReader(source):
            values = {key:row[key] for key in ("order_id","destination","purchase_at","due_date")}
            values["score"] = float(row["score"])
            dates[row["purchase_at"][:10]].append(values)
    assert len(dates) == 91 and sum(map(len,dates.values())) == 19643
    for rate in (5,10,20):
        checked = 0
        for day in dates.values():
            output, reserved = policy.select(day[::-1],rate,0)
            assert not reserved and output == day[:len(day)*rate//100]
            checked += len(output)
        print(f"CR-T04 PASS | 91 days, rate={rate}%, share=0%, {checked} IDs in original order")


if __name__ == "__main__":
    check(Path(sys.argv[1]) if len(sys.argv)>1 else None)

