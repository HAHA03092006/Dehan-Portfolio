"""Tạo dữ liệu tổng hợp từ predictions.csv riêng tư. Dùng Python 3.12 chuẩn."""
import csv
import re
import json
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED
from collections import Counter, defaultdict
from pathlib import Path
from argparse import ArgumentParser

from policy import select

ROOT = Path(__file__).resolve().parent
DATA = ROOT / "data"


def write_csv(name, rows):
    DATA.mkdir(exist_ok=True)
    with (DATA / name).open("w", newline="", encoding="utf-8") as fp:
        writer = csv.DictWriter(fp, fieldnames=list(rows[0]))
        writer.writeheader()
        writer.writerows(rows)


def build(source):
    days = defaultdict(list)
    outcomes = {}
    with source.open(encoding="utf-8-sig", newline="") as fp:
        for r in csv.DictReader(fp):
            assert r["order_id"] not in outcomes and r["late"] in ("0", "1")
            outcomes[r["order_id"]] = int(r["late"])
            # Danh sách trắng. Không đưa nhãn vào hàm chọn.
            row = {key: r[key] for key in ("order_id", "purchase_at", "due_date", "destination")}
            row["score"] = float(r["score"])
            day = row["purchase_at"][:10]
            assert "2018-04-01" <= day <= "2018-06-30"
            days[day].append(row)
    assert len(outcomes) == 19643 and sum(outcomes.values()) == 820 and len(days) == 91
    summary, states = [], []
    expected_states = set("AC AL AM AP BA CE DF ES GO MA MG MS MT PA PB PE PI PR RJ RN RO RR RS SC SE SP TO".split())
    for rate in (5, 10, 20):
        for share in (0, 25, 50, 100):
            counts = defaultdict(Counter)
            for day, orders in sorted(days.items()):
                chosen, reserved = select(orders, rate, share)
                k = len(orders) * rate // 100
                near = sorted(orders, key=lambda r: (r["due_date"], r["purchase_at"], r["order_id"]))[:k]
                chosen_ids = {r["order_id"] for r in chosen}
                near_ids = {r["order_id"] for r in near}
                assert len(chosen_ids) == len(near_ids) == k
                for r in orders:
                    s, key = r["destination"], r["order_id"]
                    late = outcomes[key]
                    counts[s].update(orders=1, late=late, checked=int(key in chosen_ids),
                                     hits=late * (key in chosen_ids), reserved=int(key in reserved),
                                     near_checked=int(key in near_ids), near_hits=late * (key in near_ids),
                                     random_hits=late * k / len(orders))
            assert set(counts) == expected_states
            total = sum(counts.values(), Counter())
            row = dict(rate=rate, share=share)
            fields = ("orders","late","checked","hits","reserved","near_checked","near_hits","random_hits")
            for s, c in sorted(counts.items()):
                states.append(dict(row, state=s, **{key: c[key] for key in fields}))
            summary.append(dict(row, **{key: total[key] for key in fields},
                                states_checked=sum(c["checked"] > 0 for c in counts.values()),
                                states_hit=sum(c["hits"] > 0 for c in counts.values())))
            if share == 0:
                assert total["hits"] == {5:151, 10:250, 20:373}[rate]
            assert total["near_hits"] == {5:35, 10:63, 20:96}[rate]
            assert total["checked"] == total["near_checked"] == {5:938, 10:1925, 20:3889}[rate]
    write_csv("states.csv", states)
    write_csv("summary.csv", summary)


def update_reports():
    """Đồng bộ dữ liệu CSV, HTML ngoại tuyến và Power BI."""
    import powerbi_project
    data = {}
    for name in ("states","summary"):
        with (DATA / f"{name}.csv").open(encoding="utf-8") as fp:
            data[name] = [{k: v if k == "state" else float(v) if k == "random_hits" else int(v)
                           for k,v in row.items()} for row in csv.DictReader(fp)]
    html_path = ROOT / "index.html"
    source = html_path.read_text(encoding="utf-8")
    payload = json.dumps(data, separators=(",", ":"))
    pattern = r'(<script id="aggregate" type="application/json">).*?(</script>)'
    updated, matches = re.subn(pattern, lambda m: m[1] + payload + m[2], source, flags=re.S)
    assert matches == 1
    html_path.write_text(updated, encoding="utf-8")
    powerbi_project.semantic()
    powerbi_project.report()
    target = ROOT / "ShipSense-PowerBI.zip"
    allowed = {".pbip", ".pbism", ".pbir", ".bim", ".json", ".md"}
    with ZipFile(target, "w") as z:
        for path in sorted((ROOT / "powerbi").rglob("*")):
            rel = path.relative_to(ROOT / "powerbi")
            if not path.is_file() or path.suffix not in allowed or any(s.startswith(".") for s in rel.parts):
                continue
            info = ZipInfo("ShipSense-PowerBI/" + rel.as_posix())
            z.writestr(info, path.read_bytes(), compress_type=ZIP_DEFLATED)
    with ZipFile(target) as z:
        assert len(z.namelist()) == 31 and z.testzip() is None


if __name__ == "__main__":
    parser = ArgumentParser()
    parser.add_argument("source", type=Path, nargs="?", help="Đường dẫn tới predictions.csv của bản học phần")
    source = parser.parse_args().source
    if source:
        build(source)
    update_reports()
