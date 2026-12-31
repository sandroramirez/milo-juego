"""Hoja de contactos de la subida, bajada, foto y primera noche. python3 regazo.py sube|baja|foto|noche [lado]"""
import sys,os,subprocess;sys.path.insert(0,'/home/claude/milo-juego/pruebas')
from base import J
q=sys.argv[1];lado='lado' in sys.argv;j=J(390,700);j.g.click('#jugar');j.g.evaluate("()=>__milo.entraFiesta()");n=0
j.js("(()=>{const f=__milo.his.fase;['choco','bolso','escondite'].forEach(k=>f.hall.add(k));f.repone();f.prepara();f.abrePuerta();for(let i=0;i<60;i++)__milo.paso(1/30);f.pan.pon(__milo.milo,null,true);__milo.milo.pos.set(1.70,0,5.30);f.ir('f-falda');document.querySelectorAll('.hud').forEach(e=>e.style.visibility='hidden')})()")
if lado:j.js("(()=>{const f=__milo.his.fase,V=__milo.cam.position.constructor;f.encuadre=()=>({fijo:new V(3.25,.55,5.02),ve:new V(2.15,.42,5.55)})})()")
P=lambda s:j.js(f"(()=>{{for(let i=0;i<{round(s*60)};i++)__milo.paso(1/60)}})()")
def f(t):
    global n
    j.foto(f'rg_{q}{n:02d}');n+=1
if q in('sube','baja'):
    P(.3);j.js("(()=>{let i=0;while(!__milo.his.fase.hecho.llego&&i++<400)__milo.paso(1/60)})()")
    if q=='sube':
        for _ in range(16):f(0);P(.36)
    else:
        P(6.3);j.js("(()=>{const F=__milo.his.fase;F.t=F.t0+26.3})()");P(.2)
        for _ in range(16):f(0);P(.34)
elif q=='presta':
    j.js("(()=>{const F=__milo.his.fase;__milo.milo.pos.set(.4,0,4.5);const o=F.ad_escondite.userData.nuevo;F.e.attach(o);F.peluche=o;F.lleva=__milo.milo;__milo.milo.llevando='peluche';F.b.para();F.b.pos.set(-.75,0,4.1);F.ir('f-comparte')})()")
    for _ in range(18):f(0);P(.36)
elif q=='foto':
    j.js("document.querySelectorAll('.hud').forEach(e=>e.style.visibility='');__milo.milo.pos.set(1.3,0,4.6);__milo.his.fase.visto=true;__milo.his.fase.ir('f-foto');__milo.milo.siempreSentado=true;0");P(2);f(0);P(3)
    for _ in range(9):f(0);P(1.6);j.js('__milo.render();0');j.g.wait_for_timeout(700)
    print(j.js("__milo.his.paso"))
else:
    j.js("(()=>{const F=__milo.his.fase;document.querySelectorAll('.hud').forEach(e=>e.style.visibility='');__milo.his.cola=[];__milo.milo.pos.set(-1.0,0,.6);F.fin=true;F.visto=true;F.ir('f-fin');F.t=5;for(let i=0;i<120;i++)__milo.paso(1/60);__milo.his.cola=[];F.huele(F.fu[4])})()")
    for _ in range(23):f(0);P(1.95)
print(j.err[:3]);j.fin();os.system(f"cd /tmp;montage rg_{q}*.png -tile 8x -geometry 245x+2+2 hoja_{q}.png 2>/dev/null||true")
