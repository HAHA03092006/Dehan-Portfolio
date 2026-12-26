"""Kiểm thử CR-01 trên hàng mẫu nhỏ và các tổng số đã xuất. Không dùng mã đơn thật."""
import csv
import json
import math
import re
import unittest
from pathlib import Path
from policy import quotas, select


def sample():
    states = ["SP"]*15 + ["MG"]*15 + ["BA"]*10
    return [dict(order_id=f"test{i:02}", purchase_at="2018-04-01 12:00:00",
                 due_date="2018-04-30", score=(50-i)/100, destination=s)
            for i,s in enumerate(states)]


class RegionalPolicy(unittest.TestCase):
    def test_hamilton_tie(self):
        self.assertEqual(quotas(dict(SP=15, MG=15, BA=10), 1), {"SP":0, "MG":1, "BA":0})
        chosen, reserved = select(sample(), 10, 25)
        self.assertEqual(reserved, {"test15"})
        self.assertEqual([r["order_id"] for r in chosen], ["test00","test01","test02","test15"])

    def test_zero_places(self):
        self.assertEqual(select([],10,25), ([],set()))
        self.assertEqual(select(sample()[:9],10,25), ([],set()))
        chosen, reserved = select(sample()[:14],10,25)
        self.assertEqual((len(chosen), len(reserved)), (1,0))

    def test_order_and_deduplication(self):
        data = sample()
        for row in data:
            row["score"] = 0.5
        data[16]["purchase_at"] = "2018-04-01 10:00:00"
        data[17]["due_date"] = "2018-04-28"
        data[10]["purchase_at"] = "2018-04-01 11:00:00"
        forward = select(data,10,25)
        self.assertEqual(forward, select(data[::-1],10,25))
        queue, reserved = forward
        self.assertEqual(reserved, {"test17"})
        self.assertEqual([r["order_id"] for r in queue], ["test17","test16","test10","test00"])
        with self.assertRaises(ValueError):
            select(data+[data[0]],10,25)

    def test_zero_share_and_capacity(self):
        data = sample()
        for rate in (5,10,20):
            k = len(data)*rate//100
            self.assertEqual(select(data[::-1],rate,0), (data[:k], set()))
            for share in (0,25,50,100):
                result, reserved = select(data,rate,share)
                self.assertEqual(len(reserved), k*share//100)
                self.assertEqual(len({r["order_id"] for r in result}), k)
                self.assertTrue(reserved.issubset({r["order_id"] for r in result}))

    def test_no_outcomes_needed(self):
        data = sample()
        queued = select(data,10,50)
        for row in data:
            row["late"] = 1
            row["delivered_at"] = "2099-01-01"
        self.assertEqual(select(data,10,50), queued)
        data[0]["purchase_at"] = "2018-05-01"
        with self.assertRaises(ValueError):
            select(data,10,50)

    def test_dashboard_totals(self):
        root = Path(__file__).resolve().parent
        html = (root / "index.html").read_text(encoding="utf-8")
        embedded = json.loads(re.search(r'<script id="aggregate" type="application/json">(.*?)</script>',html)[1])
        for key in ("summary","states"):
            with (root / "data" / (key+".csv")).open(encoding="utf-8") as fp:
                records = list(csv.DictReader(fp))
            self.assertEqual(len(records), len(embedded[key]))
            for output, record in zip(embedded[key], records):
                self.assertEqual({k:str(v) for k,v in output.items()},record)
        self.assertEqual(len(embedded["summary"]),12)
        for s in embedded["summary"]:
            states = [r for r in embedded["states"] if (r["rate"],r["share"]) == (s["rate"],s["share"])]
            self.assertEqual(len({r["state"] for r in states}),27)
            for key in ("orders","late","checked","hits","reserved","near_checked","near_hits","random_hits"):
                self.assertTrue(math.isclose(sum(r[key] for r in states), s[key]))
            self.assertEqual((s["orders"],s["late"]), (19643,820))
            self.assertEqual(s["checked"],s["near_checked"])
            if s["share"] == 0:
                self.assertEqual(s["hits"],{5:151,10:250,20:373}[s["rate"]])
            if s["rate"] == 10 and s["share"] == 25:
                self.assertEqual((s["reserved"],s["hits"]), (443,232))


if __name__ == "__main__":
    unittest.main(verbosity=2)
