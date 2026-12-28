import subprocess,sys,time
from playwright.sync_api import sync_playwright
srv=subprocess.Popen([sys.executable,"-m","http.server","8131","--directory","/home/claude/flow/site2"],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
try:
  with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"]);pg=b.new_page(viewport={"width":420,"height":600},device_scale_factor=3);pg.on("pageerror",lambda e:print(e))
    pg.goto("http://localhost:8131/bake.html");pg.wait_for_timeout(500)
    for i in pg.evaluate("[...document.body.children].map(x=>x.id)"): pg.locator('#'+i).screenshot(path=f"/home/claude/flow/bake/{i}.png")
    b.close()
finally: srv.terminate()
