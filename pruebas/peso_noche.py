"""Cuánto cuesta dibujar la noche frente al jardín de día, y que no se recompilen materiales al jugar."""
import sys;sys.path.insert(0,'/home/claude/milo-juego/pruebas')
from base import J
M="(()=>{const g=__milo,c=g.R.getContext(),p=new Uint8Array(4),t=performance.now();for(let i=0;i<12;i++){g.paso(1/60);g.render();c.readPixels(0,0,1,1,c.RGBA,c.UNSIGNED_BYTE,p)}return [Math.round((performance.now()-t)/12)+' ms',g.R.info.programs.length]})()"
j=J(390,780,tactil=True);j.g.click('#jugar');j.g.evaluate("()=>__milo.carga()");j.js("__milo.his.sinTitulo=1;__milo.his.salta(true);0");j.pasos(60);j.js(M);print('dia',j.js(M))
j.g.evaluate("()=>__milo.entraAnio(2027)");j.pasos(330,1/30);j.js(M);print('noche',j.js(M))
j.js("(()=>{const F=__milo.his.fase;for(let i=0;i<12;i++)F.enciende(i);F.ir('f-anio5')})()");j.pasos(400,1/30);print('final',j.js(M),j.err[:2]);j.fin()
