"""Kiểm thử trình duyệt tùy chọn. Luôn dùng SQLite tạm, không chạm nhật ký của người dùng."""
from pathlib import Path
from tempfile import TemporaryDirectory
import csv
import os
import shutil
import socket
import subprocess
import sys
import time
from urllib.request import urlopen

from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]


def test_browser(url, folder):
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=shutil.which("chromium"), headless=True)
        context = browser.new_context(viewport={"width": 1400, "height": 950})
        failures = []

        def open_page():
            page = context.new_page()
            page.on("pageerror", lambda err: failures.append(str(err)))
            page.set_default_timeout(8000)
            page.goto(url)
            expect(page.locator("h1")).to_have_text("Ca kiểm tra")
            return page

        a = open_page()
        loc = a.locator
        def click(name):
            loc("[data-do=" + name + "]").click()

        def rate(n, k):
            loc(f"button[data-rate='{n}']").click()
            expect(loc(".queue h2 span")).to_have_text(str(k))

        def screen(page, heading):
            loc("[data-page=" + page + "]").click()
            expect(loc("h1")).to_have_text(heading)

        def save(action, text):
            loc("#note").fill(text)
            loc("[data-save=" + action + "]").click()

        click("help")
        expect(loc("dialog")).to_be_visible()
        click("close")
        rate(5, 17)
        rate(20, 69)
        rate(10, 34)
        click("prev")
        expect(loc(".date label")).to_have_text("14/05/2018")
        click("next")
        expect(loc(".date label")).to_have_text("15/05/2018")
        loc("input[type=date]").fill("2018-04-01")
        expect(loc(".queue h2 span")).to_have_text("20")
        expect(loc("[data-do=prev]")).to_be_disabled()
        loc("input[type=date]").fill("2018-05-15")
        expect(loc(".queue h2 span")).to_have_text("34")
        click("forward")
        expect(loc("tbody tr").first.locator("td").first).to_have_text("9")
        click("back")
        expect(loc(".order strong")).to_have_text("#51A204A8")
        expect(loc(".route")).to_contain_text("São Paulo")
        expect(loc(".facts")).to_contain_text("0 ngày")
        expect(loc(".facts")).to_contain_text("04/06/2018")
        loc("summary").click()
        expect(loc("details")).to_contain_text("399")
        with a.expect_download() as dl:
            click("csv")
        csvpath = folder / "orders.csv"
        dl.value.save_as(csvpath)
        with csvpath.open(encoding="utf-8-sig") as f:
            exported = list(csv.DictReader(f))
        assert len(exported) == 34 and "late" not in exported[0] and "delivered_at" not in exported[0]
        print("PASS 01, 04 + CSV + phân trang", flush=True)
        save("checked", "")
        expect(loc(".message")).to_contain_text("Đã lưu")
        a.reload()
        expect(loc("aside .badge")).to_have_text("Đã kiểm tra")
        loc("select").select_option("checked")
        expect(loc("tbody tr")).to_have_count(1)
        loc("select").select_option("all")
        loc("input[type=search]").fill("914CCBB5")
        expect(loc("tbody tr").first.locator("td").first).to_have_text("20")
        save("escalated", "  ")
        expect(loc(".validation")).to_contain_text("lý do")
        save("escalated", "x"*501)
        expect(loc(".validation")).to_contain_text("500")
        save("escalated", "  Cần xác minh tuyến  ")
        expect(loc(".message")).to_contain_text("914CCBB5")
        a.reload()
        rate(5, 17)
        click("next")
        expect(loc(".date label")).to_have_text("16/05/2018")
        screen("lead", "Bàn giao trưởng ca")
        expect(loc(".order strong")).to_have_text("#914CCBB5")
        expect(loc(".event div")).to_have_text("Cần xác minh tuyến")
        save("resolved", "    ")
        expect(loc(".validation")).to_contain_text("kết luận")
        save("resolved", "Đã rà soát tuyến")
        expect(loc("aside .event")).to_have_count(2)
        screen("shift", "Ca kiểm tra")
        click("prev")
        expect(loc(".date label")).to_have_text("15/05/2018")
        rate(10, 34)
        loc("input[type=search]").fill("914CCBB5")
        expect(loc("aside .badge")).to_have_text("Đã xử lý")
        print("PASS 05–08 + lưu sau tải lại", flush=True)
        loc("input[type=search]").fill("60fedd48")
        b = open_page()
        b.locator("input[type=search]").fill("60fedd48")
        expect(b.locator("#note")).to_be_visible()
        save("checked", "bản đầu")
        expect(loc(".message")).to_contain_text("Đã lưu")
        b.locator("[data-save=checked]").click()
        expect(b.locator(".message.error")).to_contain_text("Trạng thái đã thay đổi")
        expect(b.locator(".event div")).to_have_text("bản đầu")
        b.close()
        screen("history", "Đối chiếu lịch sử")
        expect(loc(".metrics")).to_contain_text("9 / 34")
        expect(loc(".compare").first).to_contain_text("30,49%")
        expect(loc(".compare").last.locator("tbody tr").first).to_contain_text("Đúng hạn")
        expect(loc(".compare").last.locator("tbody tr")).to_have_count(34)
        print("PASS 09–10 + hai phiên đồng thời", flush=True)
        a.set_viewport_size({"width":390, "height":844})
        screen("shift", "Ca kiểm tra")
        loc("tbody tr").nth(2).click()
        expect(loc("aside .order strong")).to_have_text("#16B2FEA1")
        assert loc("#ship").evaluate("el=>el.scrollWidth<=el.clientWidth")
        assert not failures, failures
        print("PASS màn hình hẹp 390 px, không lỗi JavaScript", flush=True)
        browser.close()


def main():
    with TemporaryDirectory() as folder:
        with socket.socket() as s:
            s.bind(("127.0.0.1", 0))
            port = s.getsockname()[1]
        url = f"http://127.0.0.1:{port}"
        env = dict(os.environ, SHIPSENSE_DB=str(Path(folder) / "test.sqlite"))
        proc = subprocess.Popen([sys.executable, "-m", "streamlit", "run", "app.py",
                                 "--server.address", "127.0.0.1", "--server.port", str(port),
                                 "--server.fileWatcherType", "none"],
                                cwd=ROOT, env=env)
        try:
            for _ in range(100):
                try:
                    with urlopen(url + "/_stcore/health", timeout=1) as r:
                        if r.status == 200:
                            break
                except OSError:
                    time.sleep(.15)
            test_browser(url, Path(folder))
        finally:
            proc.terminate()
            proc.wait(timeout=15)


if __name__ == "__main__":
    main()
