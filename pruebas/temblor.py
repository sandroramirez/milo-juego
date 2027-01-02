"""Busca temblores: por cada recuerdo mide cuadro a cuadro a Milo, la cámara y la silueta. temblor.py historia"""
import sys,os
from base import J
hi=sys.argv[1];P=os.environ.get('PUERTO','8123');j=J(390,780,True);g=j.g;E=j.js
import subprocess
dia=subprocess.check_output(['node','--experimental-default-type=module','--input-type=module','-e',f"import {{casoDelDia,diaN,fechaDe}} from '{os.path.abspath('../src/casos.js')}';let n=diaN(new Date(2027,0,2));for(;;n++){{const c=casoDelDia(n);if(c.historia==='{hi}'&&c.nivel===3)break}}const f=fechaDe(n);console.log(f.getFullYear()+'-'+String(f.getMonth()+1).padStart(2,0)+'-'+String(f.getDate()).padStart(2,0))"],text=True,stderr=subprocess.DEVNULL).strip()
g.goto(f'http://localhost:{P}/index.html?caso=1&dia={dia}');g.wait_for_selector('#caso',timeout=120000);g.wait_for_selector('#jugar:not([hidden])',timeout=120000);g.click('#caso');g.wait_for_function("()=>__milo.his.fase&&document.body.classList.contains('jugando')",timeout=170000)
L_="true" if len(sys.argv)>2 else "false"
r=g.evaluate("""async()=>{const LENTO=__L__;const {ACTOS}=await import('./src/casos.js'),M=__milo,H=M.his,f=H.fase,out=[];for(let i=0;i<2400&&H.paso!=='f-caso';i++)M.paso(1/60);
const mide=(n)=>{const S={};let z=0;const cam=H.camara.position,v=cam.clone();const ob=()=>{const o={};const m=M.milo;o.milo=[m.pos.x,m.pos.y,m.pos.z,m.rumbo];m.punto('head',0,0,0,v);o.cabeza=[v.x,v.y,v.z];o.cam=[cam.x,cam.y,cam.z];o.camq=H.camara.quaternion.toArray().map(x=>x*1.5);if(f.fa&&f.fan.includes(f.fa)){const k=f.fa;if(k.k){for(const b of['head','chest','fpawL','fpawR','hips']){k.k.punto(b,0,0,0,v);o['gh_'+b]=[v.x,v.y,v.z]}}else{for(const b of['torso','cabeza','piernaL','piernaR']){const q=k.n.h[b];if(q){q.localToWorld(v.set(0,-.15,0));o['gh_'+b]=[v.x,v.y,v.z]}}}}if(f.va){const r=f.va.raiz.position;o.obj=[r.x,r.y,r.z]}return o};
let a=null,b=null;const d0={};while(f.esc&&z++<(LENTO?400:900)){M.paso(LENTO?(z%3?.030:.066):1/60);const c=ob();if(a&&b&&z>50){for(const k in c){if(!a[k]||!b[k])continue;for(let q=0;q<c[k].length;q++){const d1=b[k][q]-a[k][q],d2=c[k][q]-b[k][q];const s=S[k]||(S[k]={n:0,max:0});if(d1*d2<0&&Math.min(Math.abs(d1),Math.abs(d2))>.0016){s.n++;s.max=Math.max(s.max,Math.min(Math.abs(d1),Math.abs(d2)))}}}}a=b;b=c}
const mal=Object.entries(S).filter(([k,s])=>s.n>12||s.max>.01).map(([k,s])=>k+':'+s.n+'/'+(s.max*1000).toFixed(1)+'mm');out.push(n+' -> '+(mal.join(' ')||'bien'))};
for(const x of f.fu){x.k=1}
f.hall.clear();f.fa=null;f.escena('lana');mide('primera');
const F=f.fu[1],q0=F.q;for(const s in f.plano.s)for(const [k,a] of [['lucia','bailar'],['mateo','saltar'],['lucia','pie'],['tyrion','echado'],['tyrion','sentado']]){if(k!=='tyrion'&&!ACTOS[a])continue;f.hall.clear();f.fa=null;const C=f.plano.s[s];Object.assign(F,{no:false,q:{quien:k,acto:a,sitio:s,viejo:false},quien:k,o:C.o});H.paso='f-caso';f.escena('a');mide(s+' '+k+' '+a)}
return out}""".replace("__L__",L_))
print(hi,dia);print('\n'.join(r))
