"""Primeros planos de la boca de Milo y su hermano con la lengua afuera."""
from base import J
import os,math
j=J(700,700);j.g.click('#jugar');j.g.evaluate("()=>__milo.entraParque({fase:'busca'})");j.pasos(40)
def toma(n,quien,ang,D,y,ty,jad,fov=24):
    j.js(f"window.Q0=1;__milo.his.control;window.Q={'__milo.milo' if quien=='m' else '__milo.hermano().p'};Q.jadeo={jad};for(let i=0;i<14;i++){{Q.jadeo={jad};Q.mirar=null;Q.ladeaM=0;__milo.paso(1/60)}};Q.jadeo={jad};0")
    j.js(f"(()=>{{const q=Q,V=q.pos.constructor,h=q.punto('head',0,0,.05,new V()),c=__milo.cam,a=q.rumbo+{ang};__milo.render();c.position.set(h.x+Math.sin(a)*{D},h.y+{y},h.z+Math.cos(a)*{D});c.fov={fov};c.near=.03;c.clearViewOffset();c.updateProjectionMatrix();c.lookAt(h.x,h.y+{ty},h.z);c.updateMatrixWorld();0}})()")
    j.js("document.querySelectorAll('.hud,#capitulo').forEach(e=>e.style.visibility='hidden');__milo.render()");j.g.screenshot(path=f'/tmp/{n}.png')
for i,(a,y) in enumerate(((0,.02),(.6,.03),(1.45,.0))):toma(f'bm{i}','m',a,.62,y,-.02,1)
toma('bm3','m',.45,.62,.22,-.02,1)
for i,(a,y) in enumerate(((0,.02),(.6,.03),(1.45,.0))):toma(f'bh{i}','h',a,1.35,y,-.03,1)
toma('bh3','h',.45,1.35,.45,-.03,1)
print(j.err[1:4]);j.fin();os.system("cd /tmp;ffmpeg -v error -y -i bm0.png -i bm1.png -i bm2.png -i bm3.png -i bh0.png -i bh1.png -i bh2.png -i bh3.png -filter_complex '[0][1][2][3]hstack=4[a];[4][5][6][7]hstack=4[b];[a][b]vstack,scale=2000:-1' boca.png")
