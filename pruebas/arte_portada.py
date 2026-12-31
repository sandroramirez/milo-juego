"""Toma las portadas desde el propio juego: casa (Milo solo, sin adelantar nada), jardín (con su hermano) y parque.
Uso: python3 arte_portada.py casa|jardin|parque"""
from base import J
import os,sys,base64
V="new __milo.cam.position.constructor";A=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','assets')
def guarda(j,n):
    j.js("document.querySelectorAll('.hud,#capitulo,#final').forEach(e=>e.style.visibility='hidden');0");j.js("window.IMG=(__milo.render(),document.getElementById('juego').toDataURL('image/png'))+'';0");open(f'/tmp/port_{n}.png','wb').write(base64.b64decode(j.js('IMG').split(',')[1]));print(n,j.err[1:3]);j.fin();os.system(f"ffmpeg -v error -y -i /tmp/port_{n}.png -vf unsharp=5:5:.4 -q:v 4 {A}/portada_{n}.jpg")
ojo=lambda cam,ve,fov,foco:f"(()=>{{const c=__milo.cam;c.position.set{cam};c.fov={fov};c.clearViewOffset();c.near=.05;c.updateProjectionMatrix();c.lookAt{ve};c.updateMatrixWorld();__milo.enfoca({foco})}})()"
def casa():
    for n,w,h,cam,ve,fov in(('casa_v',540,1080,(.42,.45,2.02),(-.74,.185,1.74),70),('casa_h',1280,720,(.26,.36,2.10),(-.85,.42,2.02),44)):
        j=J(w,h);j.g.click('#jugar');j.js("__milo.R.setPixelRatio(1.5);const m=__milo.milo,h=__milo.his;h.cara('feliz');h.ab.tel.scale.setScalar(.001);h.brillo.intensity=0;h.atiende=true;h.meta=1;h.alegria=1;h.paso='pose';window.P=()=>{m.pos.set(-.62,0,1.80);m.rumbo=1.42;m.siempreSentado=true;m.jadeo=1;m.alegria=1;m.ladeaM=.18;h.alegria=1;h.meta=1;};for(let i=0;i<240;i++){P();m.mirar=new __milo.cam.position.constructor"+str(cam)+";__milo.paso(1/60)}");j.js(ojo(cam,ve,fov,1.12));guarda(j,n)
def parque():
    for n,w,h,dx,dy,dz,tx,ty,fov in(('parque_v',540,1080,-.05,.75,-4.3,.16,-.22,58),('parque_h',1280,720,-.1,.50,-3.2,.86,.92,46)):
        j=J(w,h);j.g.click('#jugar');j.g.evaluate("()=>__milo.entraParque({fase:'fin'})");j.pasos(30)
        j.js("""__milo.cap3().k.e.traverse(o=>{if(o.isInstancedMesh&&o.count===48)o.visible=false});__milo.R.setPixelRatio(1.5);const m=__milo.milo,b=__milo.hermano(),c=__milo.cap3(),V=__milo.cam.position.constructor,s=c.sil,k=c.k,ys=k.alt(s.x,s.z);window.P=()=>{const y=s.z-.75;c.posan=true;m.pos.x=s.x-(VV?.02:.12);m.pos.z=y-.35;m.rumbo=Math.PI+.1;m.vel=0;m.siempreSentado=true;m.jadeo=1;m.alegria=1;b.para();b.libreDeChoque=true;b.pos.x=s.x+(VV?.60:.92);b.pos.z=y+(VV?.05:.30);b.p.rumbo=Math.PI+.2;b.postura({sentado:1});b.p.jadeo=1;b.p.alegria=1;c.lu.pos.set(s.x-(VV?.36:.42),0,s.z-.05);c.ma.pos.set(s.x+(VV?.26:.34),0,s.z+.15);for(const n of c.ninos){n.rumbo=Math.PI;n.ruta=[];n.encara=new V(s.x,0,s.z-5);n.mira=new V(s.x-.4,ys+.6,s.z-3.4);n.cara('feliz')}c.lu.meta='parado';c.ma.meta='celebra';m.mirar=b.mirarA=n_;};const ca=c.co.actualizar.bind(c.co);c.co.actualizar=(...a)=>{c.co.p.set(s.x+KX,ys+KY,s.z+2.6);ca(...a)};const n_=new V(s.x-.4,ys+.5,s.z-3.4);for(let i=0;i<220;i++){P();for(const n of c.ninos)n.rostro.cierra=1;__milo.paso(1/60)};0""".replace('KX','-.1' if n[-1]=='v' else '2.6').replace('KY','2.0' if n[-1]=='v' else '2.55').replace('VV','1' if n[-1]=='v' else '0'))
        S=j.js("(()=>{const c=__milo.cap3(),s=c.sil;return [s.x,c.k.alt(s.x,s.z),s.z]})()");j.js(ojo((S[0]+dx,S[1]+dy,S[2]+dz),(S[0]+tx,S[1]+ty,S[2]),fov,2.6 if n[-1]=="h" else 3.9));guarda(j,n)
def jardin():
    for n,w,h,cam,ve in(('jardin_v',540,1080,(1.10,.42,3.66),(1.13,.02,5.2)),('jardin_h',1280,720,(1.10,.36,3.84),(1.62,.40,5.2))):
        j=J(w,h);j.g.click('#jugar');j.g.evaluate("()=>__milo.carga()");j.js("__milo.his.sinTitulo=1;__milo.his.terminado=1;__milo.his.salta(true);0");j.pasos(200)
        j.js(f"__milo.his.cap2.toma=()=>({{fijo:{V}{cam},ve:{V}{ve}}});const m=__milo.milo,b=__milo.hermano();b.para();b.ir=()=>{{}};b.libreDeChoque=true;__milo.R.setPixelRatio(1.5);window.P=()=>{{m.pos.set(.90,0,4.93);m.rumbo=Math.PI-.32;m.mirar=__milo.cam.position.clone();m.ladeaM=.16;m.siempreSentado=true;m.jadeo=1;m.alegria=1;b.pos.set({1.42 if n[-1]=='v' else 1.62},0,5.75);b.p.rumbo=Math.PI+.30;b.postura({{sentado:1}});b.p.jadeo=.9;b.p.alegria=1;b.encara=null;b.mirarA=__milo.cam.position.clone()}};for(let i=0;i<260;i++){{P();__milo.paso(1/60)}}")
        j.js("document.querySelectorAll('.hud,#capitulo,#final').forEach(e=>e.style.visibility='hidden');P();__milo.paso(1/60);__milo.render()");j.g.wait_for_timeout(1100)
        j.js("window.IMG=(__milo.render(),document.getElementById('juego').toDataURL('image/png'))+'';0");import base64;open(f'/tmp/port_{n}.png','wb').write(base64.b64decode(j.js('IMG').split(',')[1]));print(j.err[1:3]);j.fin()
        os.system(f"ffmpeg -v error -y -i /tmp/port_{n}.png -vf unsharp=5:5:.4 -q:v 4 {os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','assets')}/portada_{n}.jpg")
def anio():
    for n,w,h,cam,ve,fov in(('anio_v',540,1080,(1.38,.24,3.42),(1.45,-.22,5.0),64),('anio_h',1280,720,(1.25,.34,3.72),(2.05,.46,5.0),46)):
        j=J(w,h);j.g.click('#jugar');j.g.evaluate("()=>__milo.entraAnio(2027)");j.pasos(30)
        j.js("__milo.R.setPixelRatio(1.5);window.P=()=>{const m=__milo.milo,b=__milo.hermano(),F=__milo.his.fase,A=__milo.his.ab.raiz;F.t=2;F.h.cola=[];m.pos.set(1.62,0,4.92);m.rumbo=Math.PI+.12;m.siempreSentado=true;m.jadeo=0;m.sentir={};m.mirar=new __milo.cam.position.constructor(.7,.75,3.4);b.pos.set(-3,0,12);b.p.grupo.visible=false;A.visible=false;F.G.children[0].visible=false;F.n.act.value=1;F.guia.m=F.guia.k=0;F.guia.p.set(1.1,.7,4.3);F.maleta.visible=false;F.lam.m=F.n.luces[0].m=0;F.n.luces[1].m=.6;F.j.cuerda.visible=false};for(let i=0;i<200;i++){P();__milo.paso(1/60);__milo.hermano().p.grupo.visible=false}P()")
        j.js(ojo(cam,ve,fov,1.3)+";0");j.js("__milo.his.fase.pp.desenfoque=0;0");guarda(j,n)
for q in sys.argv[1:]:globals()[q]()
