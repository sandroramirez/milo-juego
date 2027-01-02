"""La misión del día: cuenta, álbum, cambio de día y copia de prueba."""
import subprocess,sys,time
from playwright.sync_api import sync_playwright
D=sys.argv[1];srv=subprocess.Popen([sys.executable,'-m','http.server','8556','-d',D],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(.5)
p=sync_playwright().start();b=p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);c=b.new_context(viewport=dict(width=390,height=780),has_touch=True,is_mobile=True,timezone_id='America/Lima');g=c.new_page();L=[]
g.on('pageerror',lambda e:L.append(str(e)[:300]));g.on('response',lambda r:L.append((r.status,r.url)) if r.status>=400 else None);g.route('**/fonts.g*/**',lambda r:r.abort())
g.goto('http://localhost:8556/');g.evaluate("""async()=>{const {diaN,casoDelDia}=await import('./src/casos.js');const n=diaN(),l={};[0,1,2,4,5].forEach((k,i)=>{const c=casoDelDia(n+k);l[n+k]={h:[3,2,3,1,3][i],t:c.historia,q:c.culpable}});localStorage.setItem('milo.casos',JSON.stringify(l))}""")
g.reload();g.wait_for_selector('#caso:not([disabled])',timeout=120000);g.wait_for_timeout(1500);T=lambda:g.inner_text('#hoy').replace('\n',' | ');print(T());g.screenshot(path='/tmp/pd0.png')
g.tap('#otroDia button:last-child');g.tap('#otroDia button:last-child');g.tap('#otroDia button:last-child');print(T());g.screenshot(path='/tmp/pd1.png')
g.tap('#verMes');g.wait_for_timeout(300);g.tap('#album .si');print(g.inner_text('#al-t'));g.screenshot(path='/tmp/pd2.png');g.tap('#album [data-c]')
g.set_viewport_size(dict(width=844,height=390));g.wait_for_timeout(300);g.screenshot(path='/tmp/pd3.png');g.tap('#verMes');g.wait_for_timeout(300);g.screenshot(path='/tmp/pd4.png');g.tap('#album [data-c]')
g.set_viewport_size(dict(width=390,height=780));g.tap('#caso');g.wait_for_function("window.__milo?.his.paso.startsWith('f-caso')",timeout=170000);print(g.evaluate("[__milo.his.paso,__milo.his.fase.caso.historia]"),L);b.close();p.stop();srv.kill()
