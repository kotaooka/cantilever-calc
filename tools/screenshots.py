from playwright.sync_api import sync_playwright
from qcw_shot import OUT, open_page, serve

URL = serve()


def open_at(b, path='index.html', **ctx):
    pg = open_page(b, URL + path, 'Cantilever' if path.startswith('en/') else '片持ち梁', '0.0720', **ctx)
    pg.evaluate("localStorage.removeItem('cantilever-calc-inputs')"); pg.reload(); pg.wait_for_load_state('networkidle')
    pg.evaluate("document.fonts.ready"); pg.wait_for_timeout(300)
    return pg


with sync_playwright() as p:
    b = p.chromium.launch()
    pg = open_at(b, viewport={'width': 1100, 'height': 1000}, color_scheme='light')
    pg.screenshot(path=str(OUT / 'main.png'), full_page=False)
    pg.click('#mode button[data-m="inverse"]'); pg.wait_for_timeout(200)
    pg.screenshot(path=str(OUT / 'inverse.png'), full_page=False)
    m = open_at(b, viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True, color_scheme='dark')
    m.screenshot(path=str(OUT / 'mobile.png'))
    pg = open_at(b, 'en/index.html', viewport={'width': 1100, 'height': 1000}, color_scheme='light')
    pg.screenshot(path=str(OUT / 'en-main.png'), full_page=False)
    pg.click('#mode button[data-m="inverse"]'); pg.wait_for_timeout(200)
    pg.screenshot(path=str(OUT / 'en-inverse.png'), full_page=False)
    m = open_at(b, 'en/index.html', viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True, color_scheme='dark')
    m.screenshot(path=str(OUT / 'en-mobile.png'))
    b.close()
print('docs/screenshots/ に保存しました')
