"""Secuencia de dormirse y despertar, y la mariposa en la nariz, con la cámara real en vertical."""
from base import J
import os
j=J(390,620);j.g.click('#jugar');j.g.evaluate("()=>__milo.carga()");j.js("__milo.his.sinTitulo=1;__milo.his.salta(true);__milo.milo.pos.set(2.4,0,5.4);0");j.pasos(300);n=0
j.js("document.querySelectorAll('.hud,#capitulo,#dialogo,#objetivo,#pista').forEach(e=>e.style.visibility='hidden');const o=__milo.ocio;o.fin();o.t=61;o.sig=999;o.activo=true;o.empieza('siesta');0")
def foto(c=0):
    global n;j.js("__milo.render();0");j.g.screenshot(path=f'/tmp/do{n}.png');n+=1
for k,cond in enumerate(["o.g.t>1.3","o.g.t>2.8","o.g.t>4.2","S>.8","S>2.8","S>7","S>11.9","S>14","S>24"]):
    j.js(f"(()=>{{const o=__milo.ocio;let i=0;while(i++<3000){{const S=o.g.listo?o.g.t-o.g.listo:-1;if({cond})break;__milo.paso(1/60)}}}})()");foto()
print(j.js("[__milo.ocio.g.t,__milo.ocio.g.listo,!!__milo.his.siesta]"))
j.js("const g=__milo;g.l0=g.ctl.leer;g.ctl.leer=function(){g.l0.call(this);this.y=1;this.x=0;return this};window.p0=g.milo.pos.clone();0")
for k in range(5):j.pasos(17,1/60);foto()
print('se mueve a los',j.js("(()=>{let i=85;while(i<600&&__milo.milo.pos.distanceTo(p0)<.06){__milo.paso(1/60);i++}return i/60})()"));j.pasos(20);foto()
j.js("const g=__milo;g.ctl.leer=g.l0;g.milo.pos.set(2.4,0,5.4);0");j.pasos(60);j.js("const o=__milo.ocio;o.fin();o.t=9;o.sig=999;o.activo=true;o.empieza('sigue');let i=0;while(i++<900&&o.g.t<8.4)__milo.paso(1/60);__milo.render();const c=__milo.cam,m=__milo.milo,P=()=>{const h=m.punto('head',0,0,.06);c.clearViewOffset();c.fov=22;c.position.set(h.x+Math.sin(m.rumbo+.9)*.8,h.y+.12,h.z+Math.cos(m.rumbo+.9)*.8);c.updateProjectionMatrix();c.lookAt(h);c.updateMatrixWorld()};P();__milo.render();0");j.g.screenshot(path=f'/tmp/do{n}.png');n+=1
print(j.err[:3]);j.fin();os.system(f'cd /tmp && rm -f do{n}.png; ffmpeg -v error -y -framerate 1 -i do%d.png -vf "scale=300:-1,tile=8x2" -frames:v 1 dormir.png')
