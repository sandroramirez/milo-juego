"""Mide que ninguna parte de Milo pegue un brinco entre un cuadro y el siguiente al subir y bajar de la falda."""
import sys;sys.path.insert(0,'/home/claude/milo-juego/pruebas')
from base import J
j=J(390,700);j.g.click('#jugar');j.g.evaluate("()=>__milo.entraFiesta()")
print(j.js("""(()=>{const f=__milo.his.fase,m=__milo.milo;['choco','bolso','escondite'].forEach(k=>f.hall.add(k));f.repone();f.prepara();f.abrePuerta();for(let i=0;i<60;i++)__milo.paso(1/60);m.pos.set(1.70,0,5.30);f.ir('f-falda');let i=0;while(__milo.his.paso!=='f-abrazo'&&i++<200)__milo.paso(1/60);
const V=m.pos.constructor,N=['head','chest','hips','fpawL','fpawR','hpawL','hpawR'],P={},A={},R=[];let k=0;const mide=(q,t)=>{for(const n of N){const p=m.punto(n,0,0,0,new V());if(P[n]){const d=p.distanceTo(P[n])*60,a=Math.abs(d-(A[n]||0));A[n]=d;if(d>1.9||a>.9)R.push([q,+t.toFixed(2),n,'vel '+d.toFixed(1),'cambio '+a.toFixed(1)].join(' '));}P[n]=p}};
while(!f.arr&&k++<900){__milo.paso(1/60);mide('sube',f.t)}__milo.paso(1/60);mide('acomoda',0);f.t=f.t0+26.38;k=0;while(__milo.his.paso==='f-abrazo'&&k++<900){__milo.paso(1/60);mide('baja',f.t1)}for(let i=0;i<20;i++){__milo.paso(1/60);mide('luego',i)}return [m.pos.toArray(),__milo.his.paso,R.length,...R.slice(0,45)]})()"""));print(j.err[:2]);j.fin()
