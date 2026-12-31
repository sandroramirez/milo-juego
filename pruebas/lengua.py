"""Primeros planos de la boca: jadeo, ladrido, bostezo y mordisco, de lado, de frente y de abajo."""
from base import J
import os,sys
j=J(420,340);j.g.click('#jugar');j.g.evaluate("()=>__milo.carga()");j.js("__milo.his.sinTitulo=1;__milo.his.salta(true);0");j.pasos(200)
j.js("document.querySelectorAll('.hud,#capitulo,#dialogo,#objetivo,#pista').forEach(e=>e.style.visibility='hidden');const g=__milo,m=g.milo;g.his.actualizar=()=>{};window.X=()=>{};0")
D='g.his.cap2.b.p' if 'tyrion' in sys.argv else 'g.milo';K=2.2 if 'tyrion' in sys.argv else 1
n=0
for x,fr in(("m.jadeo=1",[60,63,66,69]),("m.bosteza=.7;m.jadeo=0",[40]),("m.bosteza=1;m.jadeo=0",[60]),("m.bosteza=0;m.tarasca=1;m.jadeo=0",[40])):
    for f in fr:
        j.js(f"(()=>{{const g=__milo,m={D};g.his.cap2.b.para();g.his.cap2.b.encara=null;m.pos.set(2.4,0,5.4);m.rumbo=.6;for(let i=0;i<{f};i++){{{'g.milo.pos.set(5,0,9);' if K>1 else 'g.his.cap2.b.pos.set(5,0,9);'}m.siempreSentado=true;m.alegria=.6;m.mirar=null;{x};g.his.cap2.b.actualizar(1/60,i/60,g.milo);g.paso(1/60)}}window.V=(a,y,d)=>{{const c=g.cam,P=()=>{{const h=m.punto('head',0,-.03*{K},.11*{K});c.clearViewOffset();c.fov=20;c.position.set(h.x+Math.sin(m.rumbo+a)*d,h.y+y,h.z+Math.cos(m.rumbo+a)*d);c.updateProjectionMatrix();c.lookAt(h);c.updateMatrixWorld()}};g.render();P();g.render()}}}})()")
        for a,y in((1.25,0),(.35,.05),(.6,-.18*K)):
            j.js(f"V({a},{y},{.62*K});0");j.g.screenshot(path=f'/tmp/le{n}.png');n+=1
print(n,j.err[:3]);j.fin();os.system(f'cd /tmp && rm -f le{n}.png; ffmpeg -v error -y -framerate 1 -i le%d.png -vf "scale=300:-1,tile=6x4" -frames:v 1 lengua.png')
