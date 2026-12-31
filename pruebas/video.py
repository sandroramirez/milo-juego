"""Toma de comparación: camina, corre, frena, respira y pone caras. Uso: video.py carpeta puerto [paso]"""
from base import J
import os,sys,time
D=sys.argv[1];os.makedirs(D,exist_ok=True);PASO=1;A,Z=(int(sys.argv[3]),int(sys.argv[4])) if len(sys.argv)>4 else (0,675)
j=J(640,420,puerto=int(sys.argv[2]));j.g.click('#jugar');j.g.evaluate("()=>__milo.carga()");j.js("__milo.his.sinTitulo=1;__milo.his.salta();0");j.pasos(30)
j.js("""document.querySelectorAll('.hud,#capitulo,#dialogo,#objetivo,#pista').forEach(e=>e.style.visibility='hidden');const g=__milo,m=g.milo,h=g.his.cap2.b,b=h.p;g.his.actualizar=function(){};
const X=2.0,mc=m.pos.clone();let n=0;g.ctl.leer=function(){Object.assign(this.post,{agachar:0,arriba:0,abajo:0,pata:0},window.po||{});this.x=0;this.y=0;return this};
const cam=(px,py,pz,tx,ty,tz,f)=>{const c=g.cam;c.clearViewOffset();c.fov=f;c.position.set(px,py,pz);c.updateProjectionMatrix();c.lookAt(tx,ty,tz);c.updateMatrixWorld()};
const S=(p,e,s)=>{p.siente?.(e,s)};
window.cuadro=(T)=>{const dt=1/30;let r=null;
 if(T<5.2){ // Milo camina, corre y frena
  const o=T<.6?0:T<2.6?.55:T<4.1?1.7:0;m.vel+=(o-m.vel)*(1-Math.exp(-(o>m.vel?6:9)*dt));if(T<.05){m.pos.set(X-2,0,5.6);m.rumbo=0;window.z=5.6;window.x=-1.35}window.z=(window.z??5)+0;h.pos.set(4.6,0,9.5);
  m.rumbo=Math.PI/2;window.x+=m.vel*dt;m.pos.set(window.x,0,5.3);m.alegria=.6;m.jadeo=T>3.4?.8:0;m.mirar=null;r=()=>cam(window.x+.12,.24,5.3+1.45,window.x+.05,.17,5.3,30)}
 else if(T<10){ // Tyrion camina y frena
  const t=T-5.2;if(t<.05){h.para();h.encara=null;h.mirarA=null;h.postura();b.duerme=false;b.cierraOjos=0;h.pos.set(-1.1,0,5.4);b.rumbo=Math.PI/2;b.vel=0;h.libreDeChoque=true;m.pos.set(4.5,0,9)}m.vel=0;m.pos.set(4.5,0,9);b.alegria=.6;if(t>.6&&!window.va){window.va=1;h.ir([[.5,5.4]],.95)}if(h.ruta.length===0&&t>2)h.encara=null;h.actualizar(dt,T,m);window.cx=window.cx===undefined?h.pos.x:window.cx+(h.pos.x-window.cx)*.35;r=()=>cam(window.cx+.25,.50,5.4+2.7,window.cx+.1,.40,5.4,32)}
 else if(T<18){ // cara de Milo
  const t=T-10;h.pos.set(4.6,0,9.5);h.mirarA=null;h.actualizar(dt,T,m);m.pos.set(X,0,6.2);m.rumbo=0;m.vel=0;m.alegria=t<2?.35:t<5?.3:.9;m.jadeo=t>6?1:0;m.mirar=mc.set(X+.36,.36,7.2);m.ladeaM=t>4.4&&t<5.8?.24:0;window.po=t>5&&t<0?{}:{};if(t>1.6&&t<3.9)S(m,'culpa',.2);if(t>6)S(m,'feliz',.2);r=()=>cam(X+.36,.37,7.18,X+.02,.27,6.49,24)}
 else{ const t=T-18;m.pos.set(4.5,0,9);if(t<.05){h.para();h.encara=null;h.postura();h.pos.set(X,0,6.0);b.rumbo=0;b.vel=0}h.pos.set(X,0,6.0);b.rumbo=0;h.mirarA=mc.set(X+.7,.8,8.0);b.alegria=t>2.4?1:.35;b.jadeo=t>2.4?1:0;if(t>.8&&t<2.4)S(b,'tierno',.2);h.actualizar(dt,T,m);r=()=>cam(X+.72,.80,8.04,X,.60,6.55,24)}
 g.paso(dt);r();if(!window.nada){g.render();r()}};0""")
t0=time.time();n=A
for i in range(A,Z):
    j.js(f"window.nada={1 if i%PASO else 0};cuadro({i/30});0")
    if i%PASO:continue
    j.g.screenshot(path=f'{D}/{n:04d}.jpg',type='jpeg',quality=92);n+=1
print(n,round(time.time()-t0),j.err[:3]);j.fin()
