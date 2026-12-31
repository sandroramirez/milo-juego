"""Gestos al quedarse quieto. Uso: ocio.py jardin|casa"""
from base import J
import os,sys
Q=sys.argv[1] if len(sys.argv)>1 else 'jardin';j=J(480,400);j.g.click('#jugar')
if Q=='jardin':
    j.g.evaluate("()=>__milo.carga()");j.js("__milo.his.sinTitulo=1;__milo.his.salta(true);const c=__milo.his.cap2;__milo.milo.pos.set(2.4,0,5.4);__milo.milo.rumbo=.6;0");j.pasos(200)
else:j.js("const m=__milo.milo;m.pos.set(.3,0,.4);__milo.his.ir('oler');0")
j.js("""document.querySelectorAll('.hud,#capitulo,#dialogo').forEach(e=>e.style.visibility='hidden');window.cx0=__milo.cam.position.x;window.cz0=__milo.cam.position.z;window.cam=(d,y,f,a)=>{const g=__milo,c=g.cam,m=g.milo,r=m.rumbo+a;g.render();const p=m.punto('chest',0,0,0);c.clearViewOffset();c.fov=f;c.position.set(m.pos.x+Math.sin(r)*d,y,m.pos.z+Math.cos(r)*d);c.updateProjectionMatrix();c.lookAt(m.pos.x,.14,m.pos.z);c.updateMatrixWorld();g.render()};0""")
print(j.js("(()=>{let i=0;while(!__milo.ocio.activo&&i<900){__milo.paso(1/60);i++}return i/60})()"),'s hasta el primer gesto')
P={'mira':[2.6,4.4],'cola':[1.0,1.3,2.2,2.6,3.15,5.3,6.6,9.4],'ranita':[3,5.6],'estira':[1.6,2.2],'panza':[1.2,3],'invita':[2],'sigue':[4,8.4],'huele':[3.6,6],'siesta':[7.2,9,16,24]}
if Q=='casa':P={'cola':[1.3,2.2],'panza':[3],'siesta':[9,14]}
F=[]
if len(sys.argv)>2:P={k:v for k,v in P.items() if k in sys.argv[2].split(',')}
for g,ts in P.items():
    j.js(f"const o=__milo.ocio;o.t={61 if g=='siesta' else 9};o.sig=999;o.g=null;o.activo=true;o.empieza('{g}');0")
    T=0
    for k in ts:
        j.js(f"(()=>{{const o=__milo.ocio;let i=0;while(i++<2400&&o.g&&o.g.id==='{g}'&&o.g.t<{k})__milo.paso(1/60)}})()")
        a="-m.rumbo+Math.atan2(window.cx0-m.pos.x,window.cz0-m.pos.z)" if g in('siesta','cola') else .75 if g in('ranita','estira') else .45;j.js(f"const m=__milo.milo;cam({1.3 if g=='siesta' else 1.15 if g=='cola' else .95},{.55 if g in('siesta','panza','cola') else .34},{40 if g=='siesta' else 34},{a});0");n=f'oc{len(F)}';j.g.screenshot(path=f'/tmp/{n}.png');F.append(n);print(g,k,j.js("(()=>{const m=__milo.milo;let y=9;for(const q of m.c.craneo)y=Math.min(y,m.punto('head',...q).y-m.pos.y);return +y.toFixed(3)})()"),j.js("[__milo.ocio.g?.id,+(__milo.ocio.g?.t||0).toFixed(1),!!__milo.his.siesta,__milo.his.paso]"))
    if g!='siesta':j.js("(()=>{const o=__milo.ocio;let i=0;while(i++<900&&o.g&&o.g.id!=='espera')__milo.paso(1/60);for(let k=0;k<40;k++)__milo.paso(1/60)})()")
# al tocar la palanca debe obedecer ya
print(j.js("(()=>{const g=__milo,p=g.milo.pos.clone(),l=g.ctl.leer;g.ctl.leer=function(){l.call(this);this.y=1;this.x=0;return this};let i=0;while(i<240&&g.milo.pos.distanceTo(p)<.12){g.paso(1/60);i++}g.ctl.leer=l;return 'se mueve a los '+(i/60).toFixed(2)+' s; despierto '+!g.milo.duerme+', hermano libre '+!g.his.siesta})()"));print(j.err[:3]);j.fin()
n=len(F);c=4;fil=-(-n//c)
os.system('cd /tmp && ffmpeg -v error -y -f image2 -framerate 1 -i oc%d.png -frames:v 1 -vf "tile=%dx%d" ocio_%s.png'%(0,1,1,Q) if 0 else f'cd /tmp && rm -f oc{n}.png && ffmpeg -v error -y -framerate 1 -i oc%d.png -vf tile={c}x{fil} -frames:v 1 ocio_{Q}.png')
