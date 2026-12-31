"""Pasto, flores, sombras bajo las patas y sacudida, en fotos."""
from base import J
import os,sys
j=J(640,440);j.g.click('#jugar');j.g.evaluate("()=>__milo.carga()");j.js("__milo.his.sinTitulo=1;__milo.his.salta(true);0");j.pasos(400)
print('flores',j.js("JSON.stringify(__milo.jardin().d.flores)"),'onda',j.js("__milo.jardin().onda"),j.err[:3])
j.js("""document.querySelectorAll('.hud,#capitulo,#dialogo,#objetivo,#pista').forEach(e=>e.style.visibility='hidden');const g=__milo,b=g.his.cap2.b;g.his.actualizar=()=>{};b.para();b.encara=null;b.mirarA=null;b.postura();
window.cam=(px,py,pz,tx,ty,tz,f)=>{const c=g.cam;c.clearViewOffset();c.fov=f;c.position.set(px,py,pz);c.updateProjectionMatrix();c.lookAt(tx,ty,tz);c.updateMatrixWorld()};
window.anda=(p,x,z,r,v,n)=>{for(let i=0;i<n;i++){p.vel=v;p.rumbo=r;p.pos.x+=Math.sin(r)*v/60;p.pos.z+=Math.cos(r)*v/60;if(p!==g.milo){b.actualizar(1/60,i/60,g.milo);p.vel=v}g.paso(1/60);if(p===g.milo)p.pos.y=0}};0""")
def F(n,*c):j.js(f"__milo.render();cam({','.join(map(str,c))});__milo.render();cam({','.join(map(str,c))});0");j.g.screenshot(path=f'/tmp/hu{n}.png')
j.js("const g=__milo;g.his.cap2.b.pos.set(5.2,0,8);g.milo.pos.set(3.0,0,4.4);anda(g.milo,0,0,0.0,.85,110);0");x,z=j.js("[__milo.milo.pos.x,__milo.milo.pos.z]");F(0,x+.75,.62,z-1.75,x,.03,z-.45,40)
print(j.g.evaluate("""async()=>{const h=(await import('./src/huella.js'));const u=h.PISO,v=h.huellas;let m=0;for(const c of v.vivas)m=Math.max(m,v.am[c]);const M=__milo.milo;return [v.vivas.size,m,u.hCentro.value.toArray(),M.pos.toArray(),M.H.hips.wp.toArray(),!!M.enAire,v.f]}"""));F(1,x+.55,.22,z+.55,x,.06,z+.02,36)
f=j.js("__milo.jardin().d.flores[1]");print(f)
import math
fx=(f[0]+f[2])/2;fz=(f[1]+f[3])/2;r=math.atan2(f[2]-f[0],f[3]-f[1])
j.js(f"const g=__milo;g.milo.pos.set({fx-math.sin(r)*1.1+.12},0,{fz-math.cos(r)*1.1});anda(g.milo,0,0,{r},1.3,62);0");x,z=j.js("[__milo.milo.pos.x,__milo.milo.pos.z]")
nx,nz=math.cos(r),-math.sin(r)
if (x+nx-1)**2+(z+nz-6)**2>(x-nx-1)**2+(z-nz-6)**2:nx,nz=-nx,-nz
F(2,x+nx*1.25+math.sin(r)*.5,.62,z+nz*1.25+math.cos(r)*.5,x-math.sin(r)*.25,.12,z-math.cos(r)*.25,42)
j.js("const g=__milo;g.milo.pos.set(5,0,9);g.milo.vel=0;const b=g.his.cap2.b;b.pos.set(3.2,0,4.3);anda(b.p,0,0,0,1.0,110);0");x,z=j.js("[__milo.his.cap2.b.pos.x,__milo.his.cap2.b.pos.z]");F(3,x+1.9,1.0,z+1.1,x,.18,z-.35,40)
print(j.js("(()=>{const g=__milo,m=g.milo;m.vel=0;m.sacudir();const L=[];for(let i=0;i<60;i++){g.paso(1/60);const a=m.punto('head',.1,0,0),b=m.punto('head',-.1,0,0),c=m.punto('chest',.1,0,0),d=m.punto('chest',-.1,0,0),e=m.punto('hips',.1,0,0),h=m.punto('hips',-.1,0,0);if(i%3==0)L.push([a.y-b.y,c.y-d.y,e.y-h.y].map(v=>Math.round(Math.asin(Math.max(-1,Math.min(1,v/.2)))*57)).join('/'))}return L.join(' ')})()"))
if len(sys.argv)>1:j.fin();os.system('cd /tmp && ffmpeg -v error -y -i hu0.png -i hu1.png -i hu2.png -i hu3.png -filter_complex "[0][1]hstack[a];[2][3]hstack[b];[a][b]vstack" huella.png');sys.exit()
# sacudidas
for q,(d,K,px) in enumerate((("__milo.milo",1,3.2),("__milo.his.cap2.b.p",2,3.2))):
    j.js(f"const g=__milo,p={d},o={'g.his.cap2.b.p' if q==0 else 'g.milo'};o.pos.set(5.2,0,9);p.pos.set({px},0,5.4);p.rumbo=.55;p.vel=0;o.vel=0;for(let i=0;i<50;i++){{g.his.cap2.b.actualizar(1/60,i/60,g.milo);g.paso(1/60)}}p.sacudir();0")
    for i in range(8):
        j.js(f"const g=__milo;for(let i=0;i<{12 if q else 9};i++){{g.his.cap2.b.actualizar(1/60,i/60,g.milo);g.paso(1/60)}}0");F(f's{q}{i}',px+.95*K,.32*K,5.4+1.25*K,px+.03,.17*K,5.4+.05*K,30)
print(j.err[:4]);j.fin()
os.system('cd /tmp && ffmpeg -v error -y -i hu0.png -i hu1.png -i hu2.png -i hu3.png -filter_complex "[0][1]hstack[a];[2][3]hstack[b];[a][b]vstack" huella.png')
for q in(0,1):os.system(f'cd /tmp && ffmpeg -v error -y '+' '.join(f'-i hus{q}{i}.png' for i in range(8))+f' -filter_complex "[0][1][2][3]hstack=4[a];[4][5][6][7]hstack=4[b];[a][b]vstack,scale=1920:-1" sacude{q}.png')
