"""En la copia de prueba: abre la lista y entra a las nueve travesuras desde ahí."""
import subprocess,sys,time
from playwright.sync_api import sync_playwright
srv=subprocess.Popen([sys.executable,'-m','http.server','8557','-d',sys.argv[1]],stdout=-3,stderr=-3);time.sleep(.5)
p=sync_playwright().start();b=p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);L=[]
for i in range(9):
    c=b.new_context(viewport=dict(width=390,height=780),has_touch=True,is_mobile=True,timezone_id='America/Lima');g=c.new_page();g.on('pageerror',lambda e:L.append(str(e)[:200]));g.route('**/fonts.g*/**',lambda r:r.abort())
    g.goto('http://localhost:8557/');g.wait_for_selector('#caso:not([disabled])',timeout=120000);g.wait_for_timeout(600)
    if i==0:g.screenshot(path='/tmp/li0.png')
    g.tap('#elegir');g.wait_for_timeout(300)
    if i==0:g.screenshot(path='/tmp/li1.png')
    g.locator('#album [data-h]').nth(i*3+i%3).tap();g.wait_for_function("window.__milo?.his.paso.startsWith('f-caso')&&document.body.classList.contains('jugando')",timeout=170000);print(i+1,g.evaluate("(()=>{const c=__milo.his.fase.caso;return [c.historia,c.culpable,c.nivel,__milo.his.paso]})()"),flush=True);c.close()
print(L);b.close();p.stop();srv.kill()
