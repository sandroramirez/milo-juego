"""Mide cuánto tarda cada entrada y salida de pose y la cola al dormirse; saca fotos de la panza."""
from base import J
import os
j=J(420,340);j.g.click('#jugar');j.g.evaluate("()=>__milo.carga()");j.js("__milo.his.sinTitulo=1;__milo.his.salta(true);__milo.milo.pos.set(2.4,0,5.4);0");j.pasos(300)
j.js("""document.querySelectorAll('.hud,#capitulo,#dialogo,#objetivo,#pista').forEach(e=>e.style.visibility='hidden');
window.mide=(id,seg)=>{const g=__milo,o=g.ocio,m=g.milo;o.fin();o.desp=null;for(let i=0;i<70;i++)g.paso(1/60);o.t=id==='siesta'?80:12;o.sig=999;o.activo=true;o.empieza('espera');for(let i=0;i<90;i++)g.paso(1/60);o.empieza(id);const V=m.pos.clone(),R={y:0,giro:0,cab:0},ant={};const cola=[];for(let i=0;i<seg*60&&o.g&&o.g.id===id;i++){g.paso(1/60);const h=m.H.hips,c=m.punto('head',0,0,0,V),up=m.punto('hips',0,.1,0,V.clone()).sub(m.punto('hips',0,0,0,V.clone())),rol=Math.acos(Math.max(-1,Math.min(1,up.y/.1)));if(ant.y!==undefined&&m.sacude>2){R.y=Math.max(R.y,Math.abs(h.wp.y-ant.y)*60);R.giro=Math.max(R.giro,Math.abs(rol-ant.r)*60)}ant.y=h.wp.y;ant.r=rol;if(id==='siesta'&&i%60===0)cola.push(+(m.colaA*m.colaF).toFixed(1))}return id+': cadera baja/sube a '+Math.round(R.y*100)+' cm/s, gira a '+Math.round(R.giro*57)+' grados/s'+(cola.length?' cola por segundo '+cola.join(' '):'')};0""")
for id in('mira','ranita','estira','panza','invita','cola','siesta'):print(j.js(f"(()=>{{__milo.milo.alegria=.9;return mide('{id}',22)}})()"))
n=0;j.js("const g=__milo,o=g.ocio;o.fin();o.desp=null;0");j.pasos(80);j.js("const o=__milo.ocio;o.t=12;o.sig=999;o.activo=true;o.empieza('panza');0")
for T in(1.2,1.9,2.3,2.8,4,8.7,9.2,9.7,10.4,11.2,12.2):
    j.js(f"(()=>{{const o=__milo.ocio;let i=0;while(i++<900&&o.g&&o.g.t<{T})__milo.paso(1/60);__milo.render()}})()");j.g.screenshot(path=f'/tmp/tr{n}.png');n+=1
print(j.err[:3]);j.fin();os.system(f'cd /tmp && rm -f tr{n}.png; ffmpeg -v error -y -framerate 1 -i tr%d.png -vf tile=4x3 -frames:v 1 trans.png')
