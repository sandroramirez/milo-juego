"""Música grabada de la casa y pisadas: capas, cambio de zona, volumen y respaldo si no se descargan."""
from base import J
j=J(700,450);g=j.g;E=j.js
S="__milo.his.son";g.click('#jugar') if g.is_visible('#jugar') else None;g.wait_for_timeout(3500)
j.g.evaluate("""()=>{const s=__milo.his.son,c=s.ctx,a=c.createAnalyser(),f=c.createAnalyser();a.fftSize=f.fftSize=4096;s.bus.connect(a);s.fx.connect(f);window.mide=async(q,seg)=>{const n=q==='mus'?a:f,d=new Float32Array(4096);let z=0,k=0,m=0;const T=performance.now()+seg*1000;while(performance.now()<T){n.getFloatTimeDomainData(d);let u=0;for(const x of d)u+=x*x;z+=u;k+=4096;m=Math.max(m,u/4096);await new Promise(r=>setTimeout(r,50))}return [z/k,m].map(x=>Math.round(100*Math.log10(x+1e-12))/10)}}""")
est=lambda:E(f"(()=>{{const s={S};return [s.ctx.state,!!s.pisadas,Array.isArray(s.abierto.casa),s.gira?.k||'-',s.gira?.capa??'-',(s.gira?.l||[]).map(x=>+x[1].gain.value.toFixed(2)),(s.fila||[]).length]}})()")
print('inicio',est(),j.g.evaluate("mide('mus',5)"))
for c in (1,2,3,5):E(f"{S}.capa={c};0");g.wait_for_timeout(4500);print('capa',c,est(),j.g.evaluate("mide('mus',4)"))
for fu in (0,1):
    E(f"{S}.fuera={fu};0")
    for q in ('false','true'):print('pasos fuera',fu,'hermano',q,j.g.evaluate(f"async()=>{{const r=mide('fx',2);for(let i=0;i<14;i++)setTimeout(()=>{S}.pata(1,null,{q}),i*130);return r}}"))
E(f"{S}.tema='jardin';0");g.wait_for_timeout(5000);print('jardín',est(),j.g.evaluate("mide('mus',4)"));E(f"{S}.tema='casa';0");g.wait_for_timeout(3000);print('casa otra vez',est());print([e for e in j.err if 'ERR_F' not in e]);j.fin()
# respaldo: sin los archivos vuelve la canción generada
j=J(400,300);g=j.g;g.route('**/*.mp3',lambda r:r.abort());g.reload();g.wait_for_selector('#jugar:not([hidden])',timeout=120000);g.click('#jugar');g.wait_for_timeout(5000);print('sin archivos',j.js("(()=>{const s=__milo.his.son;return [s.abierto.casa,!!s.pisadas,(s.fila||[]).length]})()"));j.fin()
