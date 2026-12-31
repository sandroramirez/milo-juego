import subprocess,time,os,sys
from playwright.sync_api import sync_playwright
W=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')
class J:
    def __init__(s,w=1000,h=620,tactil=False,puerto=int(os.environ.get('PUERTO','8123')),url=None):
        s.srv=None
        s.srv=subprocess.Popen([sys.executable,'-m','http.server',str(puerto),'-d',W],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(.6)
        s.p=sync_playwright().start();s.b=s.p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);s.c=s.b.new_context(viewport=dict(width=w,height=h),has_touch=tactil,is_mobile=tactil);s.g=s.c.new_page();s.err=[]
        s.g.on('console',lambda m:s.err.append(m.text[:900]) if m.type in('error','warning') and 'GPU stall' not in m.text else None);s.g.on('pageerror',lambda e:s.err.append('PAGE '+str(e)[:900]))
        s.g.add_init_script('window.__prueba=1');s.g.route('**/fonts.g*/**',lambda r:r.abort());s.g.goto(f'http://localhost:{puerto}/index.html')
        try:s.g.wait_for_selector('#jugar:not([hidden])',timeout=120000)
        except Exception as e:print('NO CARGA',s.err,s.g.inner_text('#carga'));raise
    def js(s,x):return s.g.evaluate('()=>{'+x+'}') if ';' in x and 'return' not in x.split('{')[0] and not x.startswith('(') else s.g.evaluate(x)
    def pasos(s,n,dt=1/60):s.js(f'(()=>{{for(let i=0;i<{n};i++)__milo.paso({dt})}})()')
    def foto(s,n):s.js('__milo.render()');s.g.screenshot(path=f'/tmp/{n}.png')
    def fin(s):s.b.close();s.p.stop();s.srv.kill()
