"""Juega el capítulo 3 completo, solo con palanca, posturas, ladridos y cambio de perro.  Con argumento: teléfono."""
from base import J
import sys,os,re
TAC=len(sys.argv)>1
j=J(390,780,True) if TAC else J(900,540)
j.g.click('#jugar');j.g.evaluate("()=>__milo.entraParque({fase:'inicio'})")
j.js("""window.B={dir(x,z,f=1){const g=__milo,m=g.his.yo,a=Math.atan2(x-m.pos.x,z-m.pos.z)-g.yaw();g.ctl.jx=-Math.sin(a)*f;g.ctl.jy=-Math.cos(a)*f},quieto(){__milo.ctl.jx=__milo.ctl.jy=0},
ir(x,z,cerca=.3,f=1,max=1800){const g=__milo;let n=0;for(;n<max;n++){const m=g.his.yo;if(Math.hypot(x-m.pos.x,z-m.pos.z)<cerca)break;B.dir(x,z,f);g.paso(1/60)}B.quieto();B.espera(8);const m=g.his.yo;return [n,+m.pos.x.toFixed(2),+m.pos.z.toFixed(2)]+(n>=max?' ATASCO':'')},
espera(n){for(let i=0;i<n;i++)__milo.paso(1/60)},post(o={}){const c=__milo.ctl;c.alternar=false;for(const k in c.post)c.bot[k]=o[k]?1:0},toca(k,n=10){B.post({[k]:1});B.espera(n);B.post();B.espera(2)},
hasta(f,max=3000,cada=null){let n=0;const q=typeof f==='string'?()=>__milo.his.paso===f:f;for(;n<max&&!q();n++){cada&&cada(n);__milo.paso(1/60)}return (n>=max?'NO ':'')+__milo.his.paso+' '+n},
est(){const h=__milo.his,c=h.cap3;return JSON.stringify({p:h.paso,modo:c.modo,yo:h.yo===h.miloR?'milo':'hermano',tr:h.trucos,pz:c.pz,obj:document.getElementById('objetivo').textContent,pista:document.getElementById('pista').textContent,sub:document.getElementById('d-texto').textContent})}};B.post();0""")
E=lambda t:print(t,j.js('B.est()'));fotos=[]
def exige(x,q):
    if not j.js(x):E('FALLA '+q);F('falla');print(j.err);j.fin();sys.exit(1)
def F(n):j.foto(n);fotos.append(n)
j.js("B.espera(200);0");print(j.js("B.ir(.2,53.2,.4)"),j.js("B.hasta('p-ninos',200)"));j.js("B.espera(150);0");F('q0');j.js("B.espera(330);0");F('q1');print(j.js("B.hasta('p-pelota')"));E('pelota')
j.js("B.espera(60);B.post({abajo:1});0");print(j.js("(()=>B.hasta(()=>__milo.his.yo.llevando==='pelota',900,()=>{const p=__milo.mundo.pelota.position;B.dir(p.x,p.z,.7)}))()"));j.js("B.post();B.quieto();0");F('q2');exige("__milo.his.yo.llevando==='pelota'",'pelota')
print(j.js("B.ir(-2.2,53.6)"),j.js("B.ir(-4.4,54.4)"),j.js("B.ir(-4.35,55.5,.3)"),j.js("B.hasta('p-cuenta',120)"));j.js("B.espera(150);0");F('q3');print(j.js("B.hasta('p-busca')"));E('busca')
# cola
print(j.js("B.ir(-5.6,57.4)"),j.js("B.ir(-4.6,62.6)"),j.js("B.ir(-5.4,65.6,.4)"));j.js("__milo.ctl.alCambiar();B.espera(20);0");E('cambio');print(j.js("B.ir(-6.0,66.2,.35,.7)"));j.js("B.post({agachar:1});B.espera(40);__milo.ctl.alCambiar();B.post();B.espera(40);0");E('agachado');F('q4')
print(j.js("(()=>{const o=__milo.cap3().otro.pos;return B.ir(o.x,o.z,.85,.7)})()"));j.js("B.toca('pata');B.espera(60);0");E('monta');F('q5')
print(j.js("(()=>{const c=__milo.cap3();let n=0;for(;n<1500;n++){const p=c.cinta.p.at(-1),b=c.b_;const dx=p.x-b.x,dz=p.z-b.z;if(n>5&&Math.hypot(dx,dz)<.2)break;const m=c.yo.pos;B.dir(m.x+dx,m.z+dz,Math.hypot(dx,dz)>.6?.8:.35);__milo.paso(1/60)}B.quieto();const b=c.b_,p=c.cinta.p.at(-1);return [n,Math.hypot(p.x-b.x,p.z-b.z),b.y,p.y]})()"));j.js("B.post({arriba:1});B.espera(14);0");F('q6');print(j.js("B.hasta(()=>__milo.cap3().pz.cola,200)"),j.js("(()=>{const c=__milo.cap3(),b=c.m.punto('head',0,-.02,.11);return b.y})()"));j.js("B.post();B.espera(160);0");E('cola');exige('!!__milo.cap3().pz.cola','cola')
# vela
print(j.js("B.ir(-5.0,63.0)"),j.js("B.ir(-5.2,60.9)"),j.js("B.ir(-8.2,60.4,.3)"));E('sube');j.js("B.toca('pata');B.espera(45);0");E('en tabla');F('q7');j.js("__milo.ctl.alCambiar();B.espera(10);0");print(j.js("B.ir(-5.0,60.3,.4)"),j.js("B.ir(-5.5,60.2,.35,.6)"));E('lado azul');j.js("B.toca('pata');0");print(j.js("B.hasta(()=>__milo.his.yo===__milo.milo,200)"));j.js("B.espera(48);0");F('q8');print(j.js("B.hasta(()=>__milo.cap3().modo==='torre',300)"));j.js("B.espera(60);0");F('q9');E('torre');exige("__milo.cap3().modo==='torre'",'torre')
print(j.js("B.hasta(()=>__milo.cap3().pz.vela,300,()=>B.dir(-10.5,61.9,.6))"));print(j.js("B.hasta(()=>__milo.cap3().modo==='desliza',400,()=>B.dir(-10.2,59,.6))"));j.js("B.quieto();B.espera(40);0");F('q10');print(j.js("B.hasta(()=>!__milo.cap3().modo,300)"));j.js("B.espera(20);0");F('q11');E('arena')
# patos: rodear por fuera y empujar
print(j.js("B.ir(-8.3,57.4,.4)"),j.js("B.ir(-3.6,58.3)"),j.js("B.ir(-1.7,56.6)"));print(j.js("""(()=>{const c=__milo.cap3();let n=0;for(;n<14000&&c.pat.some(p=>!p.salvo);n++){const m=c.yo.pos,L=c.pat.filter(p=>!p.salvo);const p=L.sort((a,b)=>Math.hypot(a.pos.x-m.x,a.pos.z-m.z)-Math.hypot(b.pos.x-m.x,b.pos.z-m.z))[0].pos,E=c.k.d.estanque,tx=E[0],tz=E[1];
let dx=p.x-tx,dz=p.z-tz,l=Math.hypot(dx,dz)||1;let gx=p.x+dx/l*1.0,gz=p.z+dz/l*1.0;const q=c.rodea(m,new p.constructor(gx,0,gz));if(q.x!==gx){gx=q.x;gz=q.z}const d=Math.hypot(gx-m.x,gz-m.z);B.dir(gx,gz,d>1.5?1:.6);if(n===900)window.fo=1;__milo.paso(1/60)}B.quieto();return n+' '+c.pat.map(p=>p.salvo?1:p.pos.x.toFixed(1)+','+p.pos.z.toFixed(1))})()"""));F('q12');E('patos');exige('__milo.cap3().pat.every(p=>p.salvo)','patos')
print(j.js("B.hasta(()=>__milo.cap3().tPato>2.5,400)"),j.js("B.ir(4.2,59.4)"),j.js("(()=>B.hasta('p-paces',400,()=>{const p=__milo.cap3().car.position;B.dir(p.x,p.z,.6)}))()"));j.js("B.quieto();0");E('paces')
print(j.js("B.ir(3.0,57.8)"),j.js("B.ir(0,57.9)"),j.js("B.ir(-3.6,57.4)"),j.js("B.ir(-4.5,55.5,.2)"),j.js("B.ir(-4.25,55.5,.12,.4,200)"));j.js("B.post({pata:1});B.espera(40);0");F('q13');j.js("B.espera(40);B.post();B.espera(10);0");E('lucia');j.js("__milo.ctl.alCambiar();B.espera(5);0")
print(j.js("B.ir(-3.2,53.4,.5)"),j.js("B.ir(3.2,53.4,.5)"),j.js("B.ir(5.0,54.6,.4)"),j.js("B.ir(4.85,55.5,.25,.6)"),j.js("B.ir(4.5,55.5,.12,.4,200)"));j.js("B.post({pata:1});B.espera(40);0");F('q14');j.js("B.espera(50);B.post();0");E('mateo')
print(j.js("B.hasta('p-juntos',400)"));j.js("B.espera(790);0");F('q15');j.js("B.espera(150);0");F('q16');print(j.js("B.hasta('p-sube')"));print(j.js("B.ir(-1.6,53.8)"),j.js("B.ir(-1.7,56.4)"),j.js("B.ir(-.2,60.2)"),j.js("B.ir(1.2,62.8)"),j.js("B.hasta('p-vuelo',900,()=>B.dir(1.4,65.4,.5))"));E('vuelo')
print(j.js("(()=>{let n=0;const c=__milo.cap3();for(;n<4500&&__milo.his.paso==='p-vuelo';n++){const m=c.yo.pos;B.dir(m.x+Math.sin(c.dirV||0),m.z+Math.cos(c.dirV||0),1);__milo.paso(1/60);if(n===600)break}return n+' '+c.alto.toFixed(1)+' '+m_()})()".replace("m_()","JSON.stringify(c.yo.pos)")));F('q17');print(j.js("(()=>B.hasta('p-final',4500,()=>{const c=__milo.cap3(),m=c.yo.pos;B.dir(m.x+Math.sin(c.dirV),m.z+Math.cos(c.dirV),1)}))()"));j.js("B.quieto();B.espera(150);0");F('q18');j.js("B.espera(400);0");F('q19');j.js("B.espera(430);0");F('q20');print(j.js("B.hasta('p-libre',900)"));j.g.wait_for_timeout(300);F('q21');E('fin')
j.js("document.getElementById('otra').click();B.espera(120);0");F('q22');print(j.err[1:8]);j.fin()
n=len(fotos);c=8 if TAC else 4;w,h=(195,390) if TAC else (600,360)
os.system('cd /tmp && ffmpeg -v error -y '+' '.join(f'-i {i}.png' for i in fotos)+' -filter_complex "'+';'.join(f'[{i}]scale={w}:{h}[s{i}]' for i in range(n))+';'+''.join(f'[s{i}]' for i in range(n))+f'xstack=inputs={n}:fill=black:layout='+'|'.join(f'{i%c*w}_{i//c*h}' for i in range(n))+'" q.png')
