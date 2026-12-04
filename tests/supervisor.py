"""Run with Python and Playwright Chromium installed. No feedback is submitted."""
import os
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
server = ThreadingHTTPServer(("127.0.0.1", 0), partial(SimpleHTTPRequestHandler, directory=root))
threading.Thread(target=server.serve_forever, daemon=True).start()
url = f"http://127.0.0.1:{server.server_port}/"
errors = []

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM"))
    for width, height in [(1366, 768), (390, 844), (844, 390)]:
        mobile = width == 390
        page = browser.new_page(viewport=dict(width=width, height=height),
                                reduced_motion="reduce" if mobile else "no-preference")
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.route("https://**", lambda route: route.abort())
        page.goto(url)
        page.clock.install()
        run = page.clock.run_for
        js = page.evaluate
        visible = page.is_visible
        def comment():
            run(550)
            assert visible(".quip button")
            return page.inner_text(".quip button")

        page.keyboard.type("0000")
        comment()
        page.keyboard.type("0000")
        previous = comment()
        page.keyboard.type("0000")
        assert previous != comment()
        page.click(".quip button")
        js("supervisor.say('catch')")
        assert not visible(".quip")
        js("supervisor.reset();supervisor.phase('active', 0, 0, false)")
        run(27500)
        comment()
        js("supervisor.phase('paused', 0, 0, false)")
        run(30000)
        assert not visible(".quip")
        if mobile:
            page.click("summary")
            page.get_by_label("Show assistant").uncheck()
        js("supervisor.ending(adventure.verdict)")
        run(3400)
        assert "still here" in page.inner_text(".aside19")
        assert visible(".star19 canvas") != mobile
        if mobile:
            page.click("#credits19 button")
        else:
            run(8300)
        assert not visible("#credits19")
        assert page.locator(".night").count() == 1
        page.click("[data-do=letter]")
        run(1500)
        assert visible(".reading") and not visible("#supervisor")
        page.click("[data-do=question]")
        page.locator("[data-do=vote]").first.click()
        if not mobile:
            comment()
        page.click("[data-do=feedback]")
        assert not visible("#supervisor")
        page.click("[data-do=skip]")
        run(700)
        page.click("[data-do=release]")
        run(3600)
        assert visible(".farewell") and not visible("#supervisor")
        page.close()
        print(width, height, "passed")
    browser.close()
server.shutdown()
assert not errors, errors
