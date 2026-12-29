"""La música sigue tras cambiar de zona, pausar y tras una interrupción del celular (llamada, aviso)."""
from base import J
j=J(300,200)
R=j.g.evaluate("""async()=>{const M=await import('/src/sonido.js');const s=new M.Sonido(),R=[],w=ms=>new Promise(o=>setTimeout(o,ms));s.iniciar();const an=s.ctx.createAnalyser();an.fftSize=32768;s.mus.connect(an);const v=()=>{const a=new Float32Array(32768);an.getFloatTimeDomainData(a);return Math.round(20*Math.log10(Math.sqrt(a.reduce((x,y)=>x+y*y,0)/a.length)+1e-7))},pon=n=>R.push([n,v(),(s.fila||[]).map(e=>[e.tema,e.capa,e.k%48,e.n].join('/')).join(' '),s.directo||0]);
const t=setInterval(()=>s.oye({x:0,z:0},0,1,null),50);await w(3000);pon('casa 0');s.capa=1;await w(3500);pon('casa 1');s.tema='jardin';s.capa=2;await w(3500);pon('jardin 2');s.capa=3;await w(200);s.capa=4;await w(200);s.capa=1;await w(4500);pon('cambios seguidos');s.tema='parque';s.capa=1;await w(3500);pon('parque 1');await s.ctx.suspend();await w(1500);await w(3000);pon('tras interrupción '+s.ctx.state);await w(12000);pon('sigue');clearInterval(t);return R}""")
for r in R:print(r)
print(j.err[1:4]);j.fin()
