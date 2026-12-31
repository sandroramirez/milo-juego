import sys;sys.path.insert(0,'/home/claude/milo-juego/pruebas')
from base import J
import os
j=J(390,760,puerto=8166);j.g.click('#jugar');n=0
def ve(nom):
    global n
    j.js("__milo.ocio.fin();0")
    j.js("(()=>{const o=__milo.ocio;let i=0;while(i++<6000&&!(o.g&&o.g.id==='siesta'&&o.g.listo&&o.g.t-o.g.listo>14))__milo.paso(1/30);__milo.render()})()");j.g.screenshot(path=f'/tmp/re{n}.png');n+=1
    print(nom,j.js("(()=>{const g=__milo,m=g.milo,o=g.ocio,c=g.cam.position,a=Math.atan2(c.x-m.pos.x,c.z-m.pos.z),b=m.rumbo+o.g.lado*Math.PI/2;return ['panza-camara grados',Math.round(((a-b+9.4248)%6.2832-3.1416)*57.3),'tyrion',!!g.his.siesta&&g.his.siesta.p.duerme]})()"))
ve('casa inicio');j.js("__milo.milo.pos.set(-1.2,0,1.4);__milo.milo.rumbo=2.4;__milo.his.ir('libre');0");ve('casa 2')
j.g.evaluate("()=>__milo.carga()");j.js("__milo.his.sinTitulo=1;__milo.his.salta(true);__milo.milo.pos.set(2.4,0,5.4);0");ve('jardin')
j.g.evaluate("()=>__milo.entraParque({fase:'busca'})");j.js("__milo.milo.pos.set(1.5,0,52.2);0");ve('parque');print(j.err[:3]);j.fin()
os.system('cd /tmp && rm -f re4.png; ffmpeg -v error -y -framerate 1 -i re%d.png -vf tile=4x1 -frames:v 1 real.png')
