"""¿Quién fue?: el caso de la media con cada culpable, caminando. Uso: caso.py culpable [ancho alto]"""
from base import J
import sys,os
q=sys.argv[1];w,h=(int(sys.argv[2]),int(sys.argv[3])) if len(sys.argv)>3 else (390,780);V=q[0]+('v' if h>w else 'h')
P=int(os.environ.get('PUERTO','8123'));j=J(w,h,True);g=j.g;E=j.js;fs=[]
g.goto(f'http://localhost:{P}/index.html?caso=media&quien={q}');g.wait_for_selector('#jugar:not([hidden])',timeout=120000);g.click('#caso');g.wait_for_function("()=>__milo.his.fase&&document.body.classList.contains('jugando')",timeout=120000)
B=open('parque.py').read();B=B[B.index('window.B='):B.index('est(){')]+'};0';E(B);E("window.__T=0;const p=__milo.paso;__milo.paso=d=>{__T++;return p(d)};0")
def F(n):
    E('__milo.render()');g.screenshot(path=f'/tmp/cs_{V}_{n}.png');fs.append(n);g.wait_for_timeout(60)
paso=lambda:E("__milo.his.paso")
txt=lambda:E("document.getElementById('d-quien').textContent+': '+document.getElementById('d-texto').textContent")
def hasta(t,clave='__milo.his.fase.t'):E(f"(()=>{{let n=0;while({clave}<{t}&&n++<2400)__milo.paso(1/60)}})()")
def ladra():E("B.espera(30);__milo.ctl.alLadrar();B.espera(20);0");return txt()
def di(*a):print(*a,flush=True)
E("B.hasta('f-caso',1200)");E("B.espera(70);0");F('1libre')
IR={'milo':[(1.55,.75,.3)],'lucia':[(1.15,1.3,.3),(1.55,1.35,.35)],'mateo':[(.3,1.0,.3),(.2,.3,.3),(.15,-.85,.35)],'tyrion':[(.15,-.5,.3),(-.25,-.85,.3)]}
def va(k):return [E(f"B.ir({x},{z},{r},.8)") for x,z,r in IR[k]]
for k in('milo','lucia','mateo','tyrion'):di(k,va(k),ladra());
g.click('#sosp button:nth-child(4)');di('tacha',E("[...document.querySelectorAll('#sosp button')].map(b=>b.className+':'+b.innerText.replace('\\n','/')).join(' | ')"));F('2libreta')
S={'lana':[(.3,.6,.3),(.3,1.4,.3),(-.3,1.35,.35)],'tyrion':[(.3,1.0,.35),(.6,.55,.38)],'lucia':[(.3,1.0,.3),(.4,1.5,.38)],'mateo':[(.3,.7,.3),(-.6,.3,.3),(-1.05,.05,.35)]}
for i in range(3):
    f=E(f"(()=>{{const f=__milo.his.fase.fu[{i}];return [f.quien||'lana',f.o.x,f.o.z]}})()")
    di(f[0],[E(f"B.ir({x},{z},{r},.8)") for x,z,r in S[f[0]]],E(f"(()=>{{B.ir({f[1]},{f[2]},.5,.4,300);B.post({{abajo:1}});B.espera(60);const r=__milo.his.fase.esc?.id||'nada';B.post();return r}})()"))
    for t in((2.6,4.6,6.4) if i==0 else (2.2,2.75,5.2)):hasta(t,'(__milo.his.fase.esc||{t:99}).t');F(f'3{f[0]}{t}')
    E("B.hasta(()=>!__milo.his.fase.esc,900)");E("B.espera(40);0")
di(paso());E("B.espera(200);0");F('4acusa')
malo=[k for k in('mateo','lucia','tyrion') if k!=q][0]
E("B.ir(.3,.6,.3,.8);0");di('acusa mal',va(malo),ladra(),'|',ladra(),paso());F('5mal')
E("B.ir(.3,.6,.3,.8);0");di('acusa bien',va(q),ladra());E("__milo.ctl.alLadrar();B.espera(5);0");di(paso())
for t in(2.2,5,8.8,11.2,12.6,17.5,23.3):hasta(t);F(f'6fin{t}')
hasta(24.3);g.wait_for_timeout(2500);hasta(25.2);g.wait_for_timeout(800);F('7panel');di('segundos',E("Math.round(__T/60)"),'panel',E("document.getElementById('huellitas').getAttribute('aria-label')"))
g.click('[data-a=otra]');E("B.hasta('f-caso',1200);B.espera(60);0");di('repite',paso());F('8otra');di([e for e in j.err if 'ERR_FAILED' not in e]);j.fin()
c=7;n=len(fs);W=300 if h>w else 560;H=round(h/w*W);os.system("cd /tmp;ffmpeg -v error -y "+' '.join(f'-i cs_{V}_{x}.png' for x in fs)+' -filter_complex "'+''.join(f'[{i}]scale={W}:{H}[a{i}];' for i in range(n))+''.join(f'[a{i}]' for i in range(n))+f'xstack=inputs={n}:fill=black:layout='+'|'.join(f'{i%c*W}_{i//c*H}' for i in range(n))+f'" cs_{V}.png')
