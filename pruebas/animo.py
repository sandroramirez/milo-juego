"""Caras de Milo y Tyrion con cada emoción, de cerca. Uso: animo.py [milo|tyrion]"""
from base import J
import os,sys
Q=sys.argv[1] if len(sys.argv)>1 else 'milo';T=Q=='tyrion'
j=J(560,480);j.g.click('#jugar');j.g.evaluate("()=>__milo.carga()");j.js("__milo.his.sinTitulo=1;__milo.his.salta();0");j.pasos(30)
print([k for k in j.js("Object.keys(__milo)")])
j.js("document.querySelectorAll('.hud,#capitulo,#dialogo,#objetivo,#pista').forEach(e=>e.style.visibility='hidden');__milo.his.actualizar=function(){};0")
D=("__milo.hermano.p" if T else "__milo.milo");K=2.0 if T else 1
if '--lista' in sys.argv:print(j.js("Object.keys(__milo.his.cap2)"));j.fin();sys.exit()
D="__milo.his.cap2.b.p" if T else "__milo.milo"
CASOS=[('reposo','',0),('feliz',"m.alegria=1;m.jadeo=1;",0),('tierno',"m.siente('tierno',1);",0),('culpa',"m.siente('culpa',1);",0),('alerta',"m.siente('alerta',1);",0),('duda',"m.ladeaM=.24;",0)]
for i,(n,x,_) in enumerate(CASOS):
    j.js(f"""(()=>{{const g=__milo,m={D},b=g.his.cap2.b;b.para();b.encara=null;b.mirarA=null;b.postura();const L=k=>{{m.alegria=.35;m.jadeo=0;m.ladeaM=0;m.tic=0;m.cansancio=0;m.pos.set(2.2,0,6.2);m.rumbo=.0;m.vel=0;m.mirar=(window.mc||=m.pos.clone()).set(2.2+{.30*K},{.40*K},{1.02*K});b.mirarA=window.mc;{x}}};for(let k=0;k<110;k++){{g.milo.pos.set({'0.2,0,5.2' if T else '2.2,0,6.2'});b.pos.set({'2.2,0,6.2' if T else '0.2,0,5.0'});L(k);m.sacada.set(0,0,0);m.parpadeo=2;g.paso(1/60);{'b.actualizar(1/60,k/60,g.milo);' if T else ''}}}
    const c=g.cam;c.clearViewOffset();c.fov=24;c.position.set(2.2+{.36*K},{.36*K+(.06 if T else 0)},6.2+{1.02*K});c.updateProjectionMatrix();c.lookAt(2.2,{.27*K+(.05 if T else 0)},6.2+{.30*K*(.9 if T else 1)});c.updateMatrixWorld();g.render();c.updateMatrixWorld()}})()""")
    j.g.screenshot(path=f'/tmp/an{i}.png')
print(j.err[:4]);j.fin();os.system(f'cd /tmp && ffmpeg -v error -y '+' '.join(f'-i an{i}.png' for i in range(6))+f' -filter_complex "[0][1][2]hstack=3[a];[3][4][5]hstack=3[b];[a][b]vstack" animo_{Q}.png')
