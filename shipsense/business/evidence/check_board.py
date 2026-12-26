"""Kiểm tra bảng Jira mô phỏng trong Chromium. Không đọc hoặc ghi dự án Jira."""
import csv
from pathlib import Path
import shutil

from playwright.sync_api import sync_playwright


ROOT = Path(__file__).resolve().parents[1]


def verify():
    with (ROOT / "jira-import.csv").open(encoding="utf-8-sig") as source:
        rows = list(csv.DictReader(source))
        assert len(rows) == 10
        assert all(r["Summary"] and r["Description"] for r in rows)
        assert {r["Summary"][1:7] for r in rows} == {f"SS-{n}" for n in range(101,111)}
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=shutil.which("chromium"))
        page = browser.new_page(viewport={"width":1250,"height":940})
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.set_content((ROOT / "Jira-board.html").read_text(encoding="utf8"))
        tickets = page.locator(".ticket")
        assert tickets.count() == 9
        page.select_option("#priority", "P0")
        assert tickets.count() == 3
        page.select_option("#status", "Chờ quyết định")
        assert tickets.count() == 0 and page.locator("#empty").is_visible()
        page.click("#reset")
        page.check("#showAll")
        assert tickets.count() == 10
        page.fill("#search", "UAT-07")
        assert tickets.count() == 2
        page.click("#reset")
        page.fill("#search", "CR-01")
        assert tickets.count() == 1
        page.click("#reset")
        page.fill("#search", "SS-105")
        tickets.click()
        assert page.locator("dialog details").count() == 3
        page.locator("dialog details").first.locator("summary").click()
        assert "17 lượt" in page.locator("details[open] p").inner_text()
        for width in (1250, 768, 390, 320):
            page.set_viewport_size({"width":width, "height":844})
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        page.keyboard.press("Escape")
        page.click("#reset")
        with page.expect_download() as event:
            page.click("#download")
        assert Path(event.value.path()).read_bytes() == (ROOT / "jira-import.csv").read_bytes()
        assert not errors, errors
        browser.close()
    print("PASS | 10 issues, filters, CR-01, SS-105, UAT-07, 4 viewport widths, CSV byte parity")


if __name__ == "__main__":
    verify()
