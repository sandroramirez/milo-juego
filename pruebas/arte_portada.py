"""Toma las dos imágenes de la portada desde el propio juego."""
from base import J
import os,sys
V="new __milo.cam.position.constructor"
for n,w,h,cam,ve in(('v',540,1080,(1.10,.42,3.66),(1.13,.02,5.2)),('h',1280,720,(1.10,.36,3.84),(1.62,.40,5.2))):
    j=J(w,h);j.g.click('#jugar');j.g.evaluate("()=>__milo.carga()");j.js("__milo.his.sinTitulo=1;__milo.his.terminado=1;__milo.his.salta(true);0");j.pasos(200)
    j.js(f"__milo.his.cap2.toma=()=>({{fijo:{V}{cam},ve:{V}{ve}}});const m=__milo.milo,b=__milo.hermano();b.para();b.ir=()=>{{}};b.libreDeChoque=true;__milo.R.setPixelRatio(1.5);window.P=()=>{{m.pos.set(.90,0,4.93);m.rumbo=Math.PI-.32;m.mirar=__milo.cam.position.clone();m.ladeaM=.16;m.siempreSentado=true;m.jadeo=1;m.alegria=1;b.pos.set({1.42 if n=='v' else 1.62},0,5.75);b.p.rumbo=Math.PI+.30;b.postura({{sentado:1}});b.p.jadeo=.9;b.p.alegria=1;b.encara=null;b.mirarA=__milo.cam.position.clone()}};for(let i=0;i<260;i++){{P();__milo.paso(1/60)}}")
    j.js("document.querySelectorAll('.hud,#capitulo,#final').forEach(e=>e.style.visibility='hidden');P();__milo.paso(1/60);__milo.render()");j.g.wait_for_timeout(1100)
    j.js("window.IMG=(__milo.render(),document.getElementById('juego').toDataURL('image/png'))+'';0");import base64;open(f'/tmp/port_{n}.png','wb').write(base64.b64decode(j.js('IMG').split(',')[1]));print(j.err[1:3]);j.fin()
    os.system(f"ffmpeg -v error -y -i /tmp/port_{n}.png -vf unsharp=5:5:.4 -q:v 4 {os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','assets')}/portada_{n}.jpg")
