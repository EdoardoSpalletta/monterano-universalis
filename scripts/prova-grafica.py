# Quanto ci mette la mappa ad apparire con il disegno accelerato, come su un telefono vero. Uso: xvfb-run -a python3 scripts/prova-grafica.py http://localhost:5173
# Nella 0.2.7 erano 25 secondi e i telefoni chiudevano l'app: deve restare sotto i 4.
import sys, time
from playwright.sync_api import sync_playwright
A = ['--use-gl=angle', '--use-angle=gles-egl', '--ignore-gpu-blocklist', '--enable-gpu-rasterization', '--disable-gpu-sandbox']
with sync_playwright() as p:
    b = p.chromium.launch(headless=False, args=A, executable_path=p.chromium.executable_path); f = b.new_browser_cdp_session().send('SystemInfo.getInfo')['gpu']['featureStatus']['2d_canvas']
    assert f == 'enabled', 'il disegno accelerato è spento: la prova non vale'
    g = b.new_page(viewport={'width': 393, 'height': 800}, device_scale_factor=2.75); g.set_default_timeout(120000); g.goto(sys.argv[1]); g.wait_for_selector('[data-c="0"]'); g.screenshot(); g.click('[data-c="0"]')
    t = time.time(); g.click('[data-r=si]'); g.wait_for_function("()=>!document.querySelector('#gioco').hidden"); g.screenshot(); t = time.time() - t; b.close(); print('mappa sullo schermo in %.1f s' % t); sys.exit(t > 4)
