"""Kiểm tra HTML bằng Playwright và Chromium cài sẵn, không gửi dữ liệu ra ngoài."""
from pathlib import Path
import csv
import shutil
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent


def verify(page):
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.on("request", lambda req: errors.append(req.url))
    page.set_content((ROOT / "index.html").read_text(encoding="utf-8"))
    def val(name):
        return page.locator("#" + name).inner_text()
    def click(container, label):
        page.locator("#"+container).get_by_role("button", name=label, exact=True).click()
    assert val("hits") == "250" and val("localRecall") == "0,00%" and val("net") == "—"
    with (ROOT / "data/summary.csv").open(encoding="utf-8") as fp:
        for scenario in csv.DictReader(fp):
            click("rates", scenario["rate"]+"%")
            click("shares", scenario["share"]+"%")
            assert val("hits") == scenario["hits"]
            assert val("k").replace(".","") == scenario["checked"]
    page.click("#reset")
    click("shares", "25%")
    assert val("localCount") == "5 / 89 đơn trễ được phát hiện"
    page.click("#expand")
    assert page.locator("#states tr").count() == 27
    page.select_option("#sort","state")
    page.click('[data-state="RO"]')
    assert val("localRecall") == "—"
    page.click("#reset")
    # Bộ số thử giả lập để kiểm công thức, không phải chi phí thực tế.
    for key, text in (("cost","1"),("fixed","75"),("loss","20"),("success","40")):
        page.fill("#"+key,text)
    assert val("total") == "2.000,00 BRL" and val("net") == "0,00 BRL"
    assert val("breakEven") == "40,00%" and val("roi") == "0,00%"
    assert "1.421,00 BRL" in val("message")
    assert "0,00%" in val("sRows")
    click("shares","25%")
    assert val("net") == "-144,00 BRL"
    page.fill("#cost","0")
    page.fill("#fixed","0")
    assert val("roi") == "Không xác định"
    page.fill("#loss","0")
    assert val("net") == "—"
    page.fill("#loss","1")
    page.fill("#success","101")
    assert val("net") == "—"
    page.fill("#success","100")
    page.fill("#fixed","1000")
    assert "Không thể hòa vốn" in val("message")
    page.click("#clear")
    assert val("net") == "—" and val("total") == "—"
    for w in [1440,1024,768,390,320]:
        page.set_viewport_size({"width":w,"height":900})
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), w
        assert page.locator("#shares").is_visible()
    assert not errors, errors
    print("12 scenarios, 27 states, 5 viewport widths and calculator cases OK.")


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=shutil.which("chromium"))
        verify(browser.new_page())
        browser.close()
