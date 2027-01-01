"""El 1 de enero, entrar por cualquier botón de la portada deja las luciérnagas en la portada; y tocar la dorada sigue entrando a la noche."""
import sys,subprocess,time;sys.path.insert(0,'/home/claude/milo-juego/pruebas')
from playwright.sync_api import sync_playwright
srv=subprocess.Popen([sys.executable,'-m','http.server','8521','-d','/home/claude/milo-juego'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(.6)
p=sync_playwright().start();b=p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
def abre():
    c=b.new_context(viewport=dict(width=390,height=780),has_touch=True,is_mobile=True);g=c.new_page();g.err=[];g.on('pageerror',lambda e:g.err.append(str(e)[:200]));g.route('**/fonts.g*/**',lambda r:r.abort());g.add_init_script("window.__prueba=1;localStorage['milo.abierto']='4';localStorage['milo.avance']='fiesta-fin'");g.goto('http://localhost:8521/?fiesta=2027');g.wait_for_selector('#brillante',timeout=90000);g.wait_for_timeout(1500);return c,g
Q="""[...document.querySelectorAll('#portada button')].filter(e=>e.offsetParent&&!e.disabled).map(e=>e.textContent.trim())"""
c,g=abre();L=g.evaluate(Q);print(L);g.screenshot(path='/tmp/pa.png');c.close()
for i,n in enumerate(L):
    c,g=abre();g.evaluate("i=>[...document.querySelectorAll('#portada button')].filter(e=>e.offsetParent&&!e.disabled)[i].click()",i)
    try:g.wait_for_function("document.body.classList.contains('jugando')",timeout=60000)
    except Exception:print(n,'no empieza juego');c.close();continue
    g.wait_for_timeout(11000);print(n,'| quedan:',g.evaluate("['#brillante','#susurro','#bichos'].filter(q=>document.querySelector(q))"),g.err);g.screenshot(path=f'/tmp/pc_{i}.png');c.close()
c,g=abre();x=g.locator('#brillante').bounding_box();g.touchscreen.tap(x['x']+42,x['y']+42);g.wait_for_function("window.__milo.his.paso==='f-anio0'&&document.body.classList.contains('jugando')",timeout=90000);g.wait_for_timeout(1500);print('luciernaga dorada entra | quedan:',g.evaluate("['#brillante','#susurro','#bichos'].filter(q=>document.querySelector(q))"),g.evaluate("document.getElementById('fundido').className"),g.err)
b.close();p.stop();srv.kill()
