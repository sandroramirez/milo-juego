"""La portada del primero de enero: aparece solo ese día, se toca la luciérnaga, y el avance queda intacto."""
import sys;sys.path.insert(0,'/home/claude/milo-juego/pruebas')
import base,subprocess,time
from playwright.sync_api import sync_playwright
srv=subprocess.Popen([sys.executable,'-m','http.server','8171','-d',base.W],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(.6)
p=sync_playwright().start();b=p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
def abre(fecha,q='',w=390,h=780):
    c=b.new_context(viewport=dict(width=w,height=h),has_touch=True,is_mobile=True,timezone_id='America/Lima');g=c.new_page();g.err=[];g.on('pageerror',lambda e:g.err.append(str(e)[:500]));g.route('**/fonts.g*/**',lambda r:r.abort())
    if fecha:g.clock.install(time=fecha)
    g.add_init_script("window.__prueba=1;if(!localStorage['milo.avance']){localStorage['milo.avance']='jardin';localStorage['milo.galletas']='[1,2,3]'}")
    g.goto('http://localhost:8171/index.html'+q);g.wait_for_selector('#jugar:not([hidden])',timeout=120000);return g
for f,e in (('2026-12-31T23:59:30-05:00','jardin'),('2027-01-01T00:00:10-05:00','anio'),('2028-01-01T23:58:00-05:00','anio'),('2027-01-02T00:00:10-05:00','jardin')):
    g=abre(f);print(f,g.evaluate("document.documentElement.dataset.portada"),g.locator('#brillante').count(),'esperado',e)
    if '12-31' in f:
        g.clock.run_for(50000);g.wait_for_timeout(2500);g.wait_for_selector('#jugar:not([hidden])',timeout=120000);print('  tras las doce:',g.evaluate("document.documentElement.dataset.portada"),g.locator('#brillante').count())
    g.context.close()
for w,h in((390,780),(1100,620)):
    g=abre(None,'?fiesta=2027',w,h);g.wait_for_timeout(3000);g.screenshot(path=f'/tmp/np_{w}a.png');g.wait_for_timeout(21000);g.screenshot(path=f'/tmp/np_{w}b.png')
    if w==390:
        antes=g.evaluate("JSON.stringify(localStorage)");x=g.locator('#brillante').bounding_box();g.mouse.click(x['x']+x['width']/2,x['y']+x['height']/2)
        g.wait_for_function("window.__milo.his.paso==='f-anio0'&&document.body.classList.contains('jugando')",timeout=120000);g.evaluate("(()=>{for(let i=0;i<60;i++)__milo.paso(1/30);__milo.render()})()");g.wait_for_timeout(900);g.screenshot(path='/tmp/np_c.png');print('avance intacto',antes==g.evaluate("JSON.stringify(localStorage)"),'año',g.evaluate("__milo.his.fase.anio"),g.err)
    g.context.close()
b.close();p.stop();srv.kill()
