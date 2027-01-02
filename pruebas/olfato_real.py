"""Una persona llega a cada olor desde distintos lados y distancias y usa los botones como en el teléfono."""
import sys,os
from base import J
P=os.environ.get('PUERTO','8123');D=sys.argv[1];j=J(390,780,True);g=j.g
g.goto(f'http://localhost:{P}/index.html?caso=1&dia={D}');g.wait_for_selector('#caso',timeout=120000);g.wait_for_selector('#jugar:not([hidden])',timeout=120000);g.click('#caso');g.wait_for_function("()=>__milo.his.fase&&document.body.classList.contains('jugando')",timeout=170000)
r=g.evaluate("""()=>{const M=__milo,H=M.his,f=H.fase,m=M.milo,C=H.control,out=[];for(let i=0;i<2400&&H.paso!=='f-caso';i++)M.paso(1/60);C.alternar=true;out.push(JSON.stringify(f.caso));
const pista=()=>document.getElementById('pista')?.textContent||'',W=(n,cb)=>{for(let i=0;i<n;i++){M.paso(1/60);cb&&cb(i)}};
for(const x of f.fu){if(x.no)continue;const res=[];for(let a=0;a<8;a++)for(const d of [.35,.55,.75,1.0]){f.hall.clear();x.k=0;H.paso='f-caso';f.esc=null;H.bloqueo=false;for(const k in C.fijo)C.fijo[k]=0;const t=a*Math.PI/4,px=x.o.x+Math.sin(t)*(d+.3),pz=x.o.z+Math.cos(t)*(d+.3);m.pos.x=px;m.pos.z=pz;m.rumbo=Math.atan2(x.o.x-px,x.o.z-pz);m.vel=0;W(20);if(Math.hypot(m.pos.x-px,m.pos.z-pz)>.12){res.push('·');continue}
let cam=0,u=pista();const v=()=>{const p=pista();if(p!==u){cam++;u=p}};let b0=m.boca.clone();if(x.alto){C.fijo.arriba=1;W(130,v);const k=x.k;C.fijo.arriba=0;res.push((f.esc?'ok':'NO')+(cam>5?'~'+cam:'')+(k<1?'(k'+(k||0).toFixed(1)+')':''));}else{C.fijo.abajo=1;W(110,v);res.push((f.esc?'ok':'NO')+(cam>4?'~'+cam:''))}if(f.esc){for(const k of f.fan)k.raiz.removeFromParent();f.fan=[];f.esc=null;H.bloqueo=false}}
out.push(x.id+' '+(x.q?x.q.quien+' '+x.q.sitio:'')+' '+res.join(' '))}
return out}""")
print('\n'.join(r))
