"""Juega la primera tarde completa, sin trampas: solo palanca, posturas y ladridos."""
from base import J
import json,sys,os
TAC=len(sys.argv)>1
j=J(390,780,True) if TAC else J(900,540)
j.g.click('#jugar')
j.js("""window.B={ir(x,z,cerca=.25,corre=1,max=1500){const g=__milo,m=g.milo;let n=0;for(;n<max;n++){const dx=x-m.pos.x,dz=z-m.pos.z,d=Math.hypot(dx,dz);if(d<cerca)break;const a=Math.atan2(dx,dz)-g.yaw();const f=corre?1:.8;g.ctl.jx=-Math.sin(a)*f;g.ctl.jy=-Math.cos(a)*f;g.paso(1/60)}g.ctl.jx=g.ctl.jy=0;for(let i=0;i<12;i++)g.paso(1/60);return [n,+m.pos.x.toFixed(2),+m.pos.z.toFixed(2)]},
espera(n){for(let i=0;i<n;i++)__milo.paso(1/60)},post(o){const f=__milo.ctl.post,c=__milo.ctl;for(const k in f)c.bot[k]=o[k]?1:0},est(){const h=__milo.his;return JSON.stringify({p:h.paso,tr:h.trucos,g:h.nGalletas,al:+h.alegria.toFixed(2),pista:document.getElementById('pista').dataset.t,obj:document.getElementById('objetivo').textContent,sub:document.getElementById('d-texto').textContent})}};0""")
if TAC:j.js("__milo.ctl.alternar=false;0")
E=lambda t:print(t,j.js('B.est()'))
fotos=[]
def F(n):j.foto(n);fotos.append(n)
print(j.js('B.ir(1.3,1.0)'),j.js('B.ir(-.2,.95)'));E('camina')
j.js("__milo.ctl.alLadrar();B.espera(230);0");E('ladra')
print(j.js('B.ir(-.75,.95,.12,0)'));j.js('B.ir(-.95,1.03,.1,0);B.espera(60);0');F('c0')
j.js("B.post({agachar:1});B.espera(20);B.post({agachar:1,arriba:1});B.espera(75);0");E('sienta1');F('c1')
j.js("B.post({});B.espera(90);B.post({agachar:1,arriba:1});B.espera(110);0");E('sienta2')
j.js("B.post({});B.espera(420);0");E('pide')
j.js("B.post({abajo:1});B.ir(.15,.35);0");F('c2');j.js("B.ir(.05,-.75);B.ir(-.55,-1.45);B.post({abajo:1,agachar:1});B.espera(10);0");print(j.js("B.ir(-.98,-1.95,.1)"),j.js("B.ir(-1.10,-2.12,.12,1,300)"));F('c3');E('rastrea')
j.js("B.post({agachar:1});B.ir(-.8,-1.5,.2);B.post({});B.espera(10);0");print(j.js("B.ir(.1,-.6)"),j.js("B.ir(-.5,.85,.15)"),j.js("B.ir(-.8,.97,.1,0)"));F('c4');E('vuelve')
j.js("B.post({agachar:1,arriba:1});B.espera(60);B.post({});B.espera(60);0");E('entrega');F('c5');j.js("B.espera(300);0");F('c6');j.js("B.espera(260);0");E('fiesta')
j.js("B.post({pata:1});B.espera(70);0");F('c7');E('pata');j.js("B.post({});B.espera(120);0")
j.g.evaluate("()=>__milo.carga()");j.js("B.espera(30);0");print('correa guardada con el jardín cargado:',not j.js("__milo.mundo.correa.visible"))
print(j.js("B.ir(-.4,.4)"),j.js("B.ir(.4,1.9)"),j.js("B.ir(1.6,1.6)"));F('c8');print(j.js("B.ir(1.7,3.3)"));E('jardin');F('c9')
print(j.err[1:8]);j.fin()
os.system('cd /tmp && ffmpeg -v error -y '+' '.join(f'-i {i}.png' for i in fotos)+(' -filter_complex "'+''.join(f'[{i}]' for i in range(10))+'hstack=10" c.png' if TAC else ' -filter_complex "[0][1]hstack[a];[2][3]hstack[b];[4][5]hstack[c];[6][7]hstack[d];[8][9]hstack[e];[a][b][c][d][e]vstack=5" c.png'))
