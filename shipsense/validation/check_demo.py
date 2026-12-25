"""Smoke test the static prototype in a fresh Chromium profile, using only loopback."""
from contextlib import contextmanager
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from pathlib import Path
import platform
import shutil
import sys
import threading

from playwright.sync_api import sync_playwright, expect


@contextmanager
def local_site():
    root = Path(__file__).resolve().parents[1]
    with ThreadingHTTPServer(("127.0.0.1", 0), partial(SimpleHTTPRequestHandler,
                                                      directory=str(root))) as server:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        try:
            yield f"http://127.0.0.1:{server.server_port}/"
        finally:
            server.shutdown()


def verify():
    print(platform.platform(), sys.version)
    with local_site() as root, sync_playwright() as p:
        browser = p.chromium.launch(executable_path=shutil.which("chromium"))
        page = browser.new_page()
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.goto(root + "prototype/index.html")
        loc = page.locator
        click = page.click
        expect(loc(".order strong")).to_have_text("#51A204A8")
        for date, counts in [("2018-04-01", [10, 20, 40]), ("2018-06-15", [9, 18, 36]),
                             ("2018-05-15", [17, 34, 69])]:
            page.select_option("#sample-day", date)
            for rate, k in zip([5, 10, 20], counts):
                click(f'[data-rate="{rate}"]')
                assert loc(".kpi b").nth(1).inner_text() == str(k)
        click('[data-rate="10"]')
        page.fill('[type=search]', '914CCBB5')
        click('[data-save=escalated]')
        assert loc('.validation').inner_text()
        page.fill('#note', 'Xác minh tuyến')
        click('[data-save=escalated]')
        page.reload()
        click('[data-rate="5"]')
        click('[data-page=lead]')
        expect(loc('.event')).to_contain_text('Xác minh tuyến')
        page.fill('#note', 'Đã rà soát tuyến')
        click('[data-save=resolved]')
        expect(loc('.event')).to_have_count(2)
        click('[data-page=history]')
        click('[data-rate="10"]')
        assert loc('.kpi b').all_inner_texts() == ['38','9','23,68%','26,47%']
        click('[data-do=reset]')
        click('[data-do=confirm-reset]')
        for width in [1440, 1024, 768, 390, 320]:
            page.set_viewport_size({"width": width, "height": 840})
            for screen in ["shift", "lead", "history"]:
                click(f'[data-page="{screen}"]')
                assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
        assert not errors, errors
        print("PASS 9 date/budget combinations, escalation, resolution, reload, reset, 5 widths.")
        browser.close()


if __name__ == "__main__":
    verify()
