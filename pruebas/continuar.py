"""Tiempo real: retoma en el jardín, con sonido, y ejercita cada efecto de audio."""
import subprocess,sys,time,base
from playwright.sync_api import sync_playwright
s=subprocess.Popen([sys.executable,'-m','http.server','8125','-d',base.W],stdout=-3,stderr=-3);time.sleep(.5)
p=sync_playwright().start();b=p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']);g=b.new_page(viewport=dict(width=640,height=330));e=[]
g.on('pageerror',lambda x:e.append(str(x)));g.on('console',lambda m:e.append(m.text[:300]) if m.type=='error' else None);g.route('**/fonts.g*/**',lambda r:r.abort())
g.add_init_script("try{localStorage.setItem('milo.avance','jardin')}catch{}");g.goto('http://localhost:8125/');g.wait_for_selector('#jugar:not([hidden])',timeout=90000);g.screenshot(path='/tmp/port.png');print('continuar visible',g.is_visible('#retomar'));g.click('#retomar');g.wait_for_function("window.__milo&&__milo.his.paso==='j-dormido'",timeout=90000);time.sleep(6)
print(g.evaluate("()=>{const s=__milo.his.son,q={x:2,z:5};for(const f of['ronquido','grunido','cavar','roce','arrastre'])s[f](q);s.chirrido();s.brote();s.foto();s.trino(1);s.ladrido(1,q,true);s.tema='jardin';s.capa=5;return [s.ctx.state,__milo.his.paso]}"));time.sleep(5);print('errores',[x for x in e if 'ERR_FAILED' not in x]);b.close();p.stop();s.kill()
