from playwright.sync_api import sync_playwright
import os

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.getenv("CHROME_BIN"))
    for width in (390, 1280):
        page = browser.new_page(viewport={"width": width, "height": 900})
        page.goto("http://127.0.0.1:5173")
        page.locator(".recharts-area").first.wait_for()
        page.get_by_text("Hitung belanja", exact=True).click()
        page.get_by_text("Sisa anggaran Rp0").wait_for()
        page.locator("[name=shipping]").fill("2501")
        page.get_by_text("Hitung belanja", exact=True).click()
        page.get_by_text("Melebihi anggaran Rp1").wait_for()
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        print(width, "OK")
    browser.close()
