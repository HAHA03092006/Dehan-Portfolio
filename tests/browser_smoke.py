"""Optional end-to-end check: python tests/browser_smoke.py (Playwright + Chromium)."""
import csv
import os
from pathlib import Path
import shutil
import socket
import subprocess
import sys
from tempfile import TemporaryDirectory
import time
from urllib.request import urlopen

from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1]


def check(url, tmp):
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=shutil.which("chromium"))
        page = browser.new_page(viewport={"width": 1440, "height": 915})
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.set_default_timeout(12000)
        page.goto(url)
        locate = page.locator

        def click(action):
            locate(f'[data-do="{action}"]:visible').first.click()

        def demo():
            click("calendar")
            click("date:2017-03-20")
            expect(locate(".date-btn")).to_have_text("20/03/2017", timeout=8000)
            expect(locate(".stats article:nth-child(1) b")).to_have_text("113")

        expect(locate(".queue tbody tr")).to_have_count(8, timeout=10000)
        demo()
        for budget, count in ((5, 5), (20, 22), (10, 11)):
            click(f"budget:{budget}")
            expect(locate(".stats article:nth-child(2) b")).to_have_text(str(count))
        click("page:1")
        expect(locate(".queue tbody tr")).to_have_count(3)
        click("page:-1")
        row = locate(".queue tbody tr").nth(1)
        row.click()
        code = locate(".id-line code").inner_text()
        assert row.locator(".code").inner_text() == code[:8]
        locate("#result").select_option(label="Chuyển trưởng ca")
        locate(".save").click()
        expect(locate("#error")).to_contain_text("nhập lý do")
        text = "Cần xác nhận lại lịch bàn giao với người bán."
        locate("#note").fill(text)
        locate(".save").click()
        expect(row).to_contain_text("Đã chuyển", timeout=8000)
        page.reload()
        demo()
        expect(row).to_contain_text("Đã chuyển")
        row.click()
        expect(locate("#note")).to_have_value(text)
        click("refresh")
        expect(locate(".toast")).to_contain_text("Đã tải lại")
        expect(locate("#note")).to_have_value(text)
        locate(".history summary").click()
        expect(locate(".history")).to_contain_text(text)
        locate("#status-filter").select_option(label="Chuyển trưởng ca")
        expect(locate(".queue tbody tr")).to_have_count(1)
        locate("#find").fill("no-order-matches-this")
        expect(locate(".queue tbody tr")).to_have_count(0)
        locate("#find").fill(code)
        expect(locate(".queue tbody tr")).to_have_count(1)
        with page.expect_download() as event:
            click("csv")
        path = tmp / "export.csv"
        event.value.save_as(path)
        with path.open(encoding="utf-8-sig") as f:
            rows = list(csv.DictReader(f))
        assert len(rows) == 11 and rows[1]["note"] == text
        assert not {"late", "delivered_date"}.intersection(rows[0])
        click("nav:log")
        expect(locate(".entry")).to_contain_text(text)
        locate(".entry").click()
        expect(locate(".id-line code")).to_have_text(code)
        for country, found in (("br", [148, 242, 379]), ("vn", [9, 35, 77])):
            click("nav:" + country)
            for rate, hits in zip((5, 10, 20), found):
                click(f"{country}:{rate}")
                expect(locate(".b0 b")).to_have_text(str(hits))
        click("mode:rolling")
        expect(locate(".b0 b")).to_have_text("33")
        expect(locate(".b1 b")).to_have_text("36")
        click("nav:queue")
        for width in (1440, 1280, 1120, 1024, 768, 390, 360, 320):
            page.set_viewport_size({"width": width, "height": 820})
            outer, inner = locate("#shipsense").evaluate(
                'e=>[e.scrollWidth,e.querySelector(".scroller").scrollWidth]'
            )
            assert outer <= width and inner < width, (width, outer, inner)
        locate(".queue tbody tr").first.click()
        expect(locate(".detail")).to_be_visible()
        click("close")
        click("menu")
        click("nav:vn")
        expect(locate(".graph")).to_be_visible()
        assert not errors, errors
        browser.close()
        print("OK: quota, paging, form validation, save, reload, CSV, filters, history, "
              "Brazil, Vietnam, intraday and mobile layouts.")


def main():
    with TemporaryDirectory() as directory:
        tmp = Path(directory)
        with socket.socket() as sock:
            sock.bind(("127.0.0.1", 0))
            port = sock.getsockname()[1]
        url = f"http://127.0.0.1:{port}"
        proc = subprocess.Popen(
            [sys.executable, "-m", "streamlit", "run", "app.py", "--server.headless=true",
             "--server.address=127.0.0.1", f"--server.port={port}"],
            cwd=ROOT, env={**os.environ, "SHIPSENSE_DB": str(tmp / "smoke.sqlite3")},
        )
        try:
            for _ in range(60):
                try:
                    with urlopen(url + "/_stcore/health", timeout=2) as response:
                        if response.status == 200:
                            break
                except OSError:
                    time.sleep(0.25)
            check(url, tmp)
        finally:
            proc.terminate()
            proc.wait(timeout=15)


if __name__ == "__main__":
    main()
