"""¿Quién fue?: el caso de la media, caminando. Uso: caso.py [ancho alto]"""
from base import J
import sys,os
w,h=(int(sys.argv[1]),int(sys.argv[2])) if len(sys.argv)>2 else (390,780)
V='v' if h>w else 'h'
P=int(os.environ.get('PUERTO','8123'));j=J(w,h,True);g=j.g;E=j.js;fs=[]
g.goto(f'http://localhost:{P}/index.html?caso=media');g.wait_for_selector('#caso',timeout=120000);g.wait_for_selector('#jugar:not([hidden])',timeout=120000);g.screenshot(path=f'/tmp/cs_{V}_0portada.png')
g.click('#caso');g.wait_for_function("()=>__milo.his.fase&&document.body.classList.contains('jugando')",timeout=120000)
B=open('parque.py').read();B=B[B.index('window.B='):B.index('est(){')]+'};0';E(B);E("window.__T=0;const p=__milo.paso;__milo.paso=d=>{__T++;return p(d)};0")
def F(n):
    E('__milo.render()');g.screenshot(path=f'/tmp/cs_{V}_{n}.png');fs.append(n);g.wait_for_timeout(60)
paso=lambda:E("__milo.his.paso")
def hasta(t,clave='__milo.his.fase.t'):
    E(f"(()=>{{let n=0;while({clave}<{t}&&n++<2400)__milo.paso(1/60)}})()")
def di(*a):print(*a,flush=True)
for t in(2.4,5.6,8.6,13):hasta(t);F(f'1intro{t}')
E("B.hasta('f-caso',400)");di(paso());E("B.espera(40);0");F('2libre')
oler="(()=>{B.post({abajo:1});B.espera(60);const r=__milo.his.fase.esc?.id||'nada';B.post();return r})()"
E("__milo.milo.rumbo=1.2;B.espera(300);0");di('espia',E('!__milo.his.fase.dor'));E("__milo.pon({yaw:-1.9});B.espera(2);0");F('2espia')
# ladrar antes de tiempo
di('a Tyrion',E("B.ir(.1,-.45,.3,.8)"));E("B.espera(30);0");F('3finge');E("__milo.ctl.alLadrar();B.espera(20);0");di('sin pruebas:',E("document.getElementById('d-texto').textContent"),paso())
for n,(x,z,r,ax,az),ts in(('lana',(-.72,1.22,.45,.3,1.4),(1.8,3.3,4.6,6,7.2)),('baba',(.62,.28,.42,.9,1.0),(1.9,3.1,6.4)),('siesta',(2.42,.35,.6,1.5,.9),(2.0,4.2,5.8))):
    di(n,'llega',E(f"B.ir({ax},{az},.3,.8)"),E(f"B.ir({x},{z},{r},.4,400)"),'huele',E(oler))
    for t in ts:hasta(t,'__milo.his.fase.esc.t');F(f'4{n}{t}')
    E("B.hasta(()=>!__milo.his.fase.esc,900)");E("B.espera(50);0");di(paso(),E("[...__milo.his.fase.hall].join()"))
F('5acusa')
di('cama');E("B.espera(200);__milo.ctl.alLadrar();B.espera(25);0");di(E("document.getElementById('d-texto').textContent"));F('5cama')
di('abuela',E("B.ir(.1,1.5,.3,.8)"),E("B.ir(-.5,1.75,.5,.6,300)"));E("B.espera(200);__milo.ctl.alLadrar();B.espera(25);0");di(E("document.getElementById('d-texto').textContent"));F('5abuela')
di('Tyrion',E("B.ir(.3,.6,.3,.8)"),E("B.ir(.1,-.5,.3,.8)"));E("B.espera(40);__milo.ctl.alLadrar();0");E("B.espera(5);0");di(paso())
for t in(2.2,4.9,8.9,13,17.5,21.6,23.3):hasta(t);F(f'6fin{t}')
hasta(24.3);g.wait_for_timeout(2500);hasta(25.2);g.wait_for_timeout(800);F('7panel');di('segundos',E("Math.round(__T/60)"),'panel',E("!!document.getElementById('anio')"))
g.click('[data-a=otra]');E("B.espera(60);0");di('repite',paso());hasta(5);F('8repite');di([e for e in j.err if 'ERR_FAILED' not in e]);j.fin()
c=6;n=len(fs);W=330 if V=='v' else 520;H=round(h/w*W);os.system("cd /tmp;ffmpeg -v error -y "+' '.join(f'-i cs_{V}_{x}.png' for x in fs)+' -filter_complex "'+''.join(f'[{i}]scale={W}:{H}[a{i}];' for i in range(n))+''.join(f'[a{i}]' for i in range(n))+f'xstack=inputs={n}:fill=black:layout='+'|'.join(f'{i%c*W}_{i//c*H}' for i in range(n))+f'" cs_{V}.png')
