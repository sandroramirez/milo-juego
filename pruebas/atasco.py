"""Atascos: la esquina de la carretilla, marcha atrás, puntos al azar del jardín y empujar contra paredes."""
from base import J
import math,json
j=J(700,450);E=j.js
# abre el jardín directo en la escena de la carretilla
j.g.evaluate("()=>{localStorage.clear();localStorage['milo.avance']='jardin'}");j.g.reload();j.g.wait_for_selector('#jugar:not([hidden])',timeout=120000);j.g.click('#retomar');j.g.wait_for_function("()=>window.__milo&&__milo.his.cap2&&/^j-/.test(__milo.his.paso)",timeout=120000);j.g.wait_for_timeout(1500)
print('inicio',E("[__milo.his.paso,__milo.his.cap2.j.carretilla.position.x,__milo.his.cap2.j.carretilla.position.z,JSON.stringify(__milo.his.cap2.j.cCarretilla)]"))
j.g.evaluate("""()=>{window.sim=(x,z,r,tac)=>{const M=__milo,h=M.his,C=h.cap2,m=M.milo,k=C.j.carretilla.position;C.moviendo=0;C.ladridos=0;C.hecho={};k.x=window.kx??=k.x;C.j.cCarretilla.x=k.x;C.b.para();C.b.pos.set(k.x+2.2,0,k.z+1.2);C.b.p.duerme=false;h.bloqueo=false;C.ir('j-empuja');M.paso(1/60);m.pos.set(x,0,z);m.rumbo=r;m.vel=0;m.ladrido=9;
 for(let i=0;i<3;i++){let n=0;m.ladrido=9;h.ladrar();let g=0;while(h.paso==='j-empuja'&&C.ladridos<=i&&n++<1500){if(C.moviendo===3){window.esp=(window.esp||0)+1;g+=1;const w=tac?0:[Math.PI/2,0,Math.PI/2,Math.PI/4][(g/100|0)%4],d=w-h.rumboCam;M.ctl.jx=-Math.sin(d);M.ctl.jy=-Math.cos(d)}else M.ctl.jx=M.ctl.jy=0;M.paso(1/60)}}
 C.moviendo=0;const q=[m.pos.x,m.pos.z,m.rumbo,k.x];
 // intenta salir: 8 rumbos de mundo, 3 s cada uno; ¿llega a alejarse?
 const e0=[m.pos.x,m.pos.z,m.rumbo];let mejor=0,cu='';const br=[C.b.pos.x,C.b.pos.z];for(let a=0;a<16;a++){m.pos.set(e0[0],0,e0[1]);m.rumbo=e0[2];m.vel=0;C.b.pos.set(br[0],0,br[1]);for(let i=0;i<240;i++){const w=a*Math.PI/8,d=w-h.rumboCam;M.ctl.jx=-Math.sin(d);M.ctl.jy=-Math.cos(d);M.paso(1/60)}const D=Math.hypot(m.pos.x-e0[0],m.pos.z-e0[1]);if(D>mejor){mejor=D;cu=a}}M.ctl.jx=M.ctl.jy=0;const e=window.esp;window.esp=0;return {esp:e,paso:h.paso,lad:C.ladridos,q:q.map(v=>+v.toFixed(2)),hermano:br.map(v=>+v.toFixed(2)),mejor:+mejor.toFixed(2),cu}}}""")

j.g.evaluate('''()=>{window.peor=(x,z,r,modo)=>{const M=__milo,h=M.his,C=h.cap2,m=M.milo,k=C.j.carretilla.position;C.moviendo=0;C.ir('j-llave');k.x=-4.0;C.j.cCarretilla.x=-4.0;C.b.para();C.b.pos.set(-1,0,6);h.bloqueo=false;m.pos.set(x,0,z);m.rumbo=r;m.vel=0;let max=0,ant=[x,z],T=0,sale=0,min=0;for(let i=0;i<900;i++){const w=modo==='este'?Math.PI/2:[Math.PI/2,-Math.PI/2,0,Math.PI][(i/60|0)%4],d=w-h.rumboCam;M.ctl.jx=-Math.sin(d);M.ctl.jy=-Math.cos(d);M.paso(1/60);max=Math.max(max,Math.hypot(m.pos.x-ant[0],m.pos.z-ant[1]));min=Math.min(min,m.vel);ant=[m.pos.x,m.pos.z];if(!sale&&(m.pos.x>-2.6||m.pos.z>4.1))sale=i/60}M.ctl.jx=M.ctl.jy=0;return {sale:+sale.toFixed(1),salto:+max.toFixed(2),atras:+min.toFixed(2),fin:ant.map(v=>+v.toFixed(1))}}}''')
for x,z in [(-4.35,2.93),(-3.9,2.93),(-3.5,2.93)]:
    for r in (0,math.pi/2,-math.pi/2,math.pi):
        for mo in ('este','varios'):print('ENCERRADO',x,round(r,1),mo,json.dumps(E(f"peor({x},{z},{r},'{mo}')")))

# parque: ambos perros, muro y rincones de la casa con rumbo opuesto
print('casa',E('''(()=>{const M=__milo,h=M.his,C=h.cap2,m=M.milo;h.paso='j-fin';let malo=[],n=0;const J=M.jardin().d.sala;for(let i=0;i<70;i++){const x=-4.3+((i*.618)%1)*10.6,z=3.0+((i*.7548)%1)*6.6;const e=M.mundo.choque(x,z,.12,.3,false,{});if(e.x||e.z)continue;n++;m.pos.set(x,0,z);m.rumbo=i*2.4;m.vel=0;let a=[x,z],sal=0,min=0;for(let q=0;q<420;q++){const w=q<120?i*1.7:i*1.7+Math.PI,d=w-h.rumboCam;M.ctl.jx=-Math.sin(d);M.ctl.jy=-Math.cos(d);M.paso(1/60);sal=Math.max(sal,Math.hypot(m.pos.x-a[0],m.pos.z-a[1]));a=[m.pos.x,m.pos.z];if(q===119)min=[...a]}const D=Math.hypot(a[0]-min[0],a[1]-min[1]);if(sal>.12||D<.5)malo.push([+x.toFixed(1),+z.toFixed(1),+sal.toFixed(2),+D.toFixed(2),a.map(v=>+v.toFixed(1))])}M.ctl.jx=M.ctl.jy=0;return JSON.stringify({n,malo})})()'''))

print('contra la pared',E('''(()=>{const M=__milo,h=M.his,m=M.milo,o={};for(const [n,x,z,w] of [['muro norte',3.5,3.3,Math.PI],['muro norte en diagonal',3.5,3.3,Math.PI+.7],['seto',2,9.6,0],['seto diagonal',2,9.6,.6],['lado',6.2,6.3,Math.PI/2],['casa sur',1,-1.5,Math.PI],['casa rincón',2.5,1.8,.8]]){let at=0,sal=0;m.pos.set(x,0,z);m.rumbo=w;m.vel=0;let a=[x,z];for(let i=0;i<300;i++){const d=w-h.rumboCam;M.ctl.jx=-Math.sin(d);M.ctl.jy=-Math.cos(d);M.paso(1/60);if(m.vel<-.02)at++;sal=Math.max(sal,Math.hypot(m.pos.x-a[0],m.pos.z-a[1]));a=[m.pos.x,m.pos.z]}o[n]=[at,+sal.toFixed(2)]}M.ctl.jx=M.ctl.jy=0;return JSON.stringify(o)})()'''))
print(j.err[:3]);j.fin()
