"""Busca trabones: en cada tramo cuenta programas nuevos y el cuadro más lento."""
from base import J
import sys
j=J(420,300);j.js("""window.lup=()=>{let n=0;__milo.E.traverseVisible(o=>{if(o.isLight)n++});return n};
window.tramo=(n,s,f)=>{const g=__milo;let m=0,p0=g.R.info.programs.length,k0=new Set(g.R.info.programs.map(p=>p.id)),mi=0;for(let i=0;i<s*20;i++){f&&f(i);g.paso(1/20);const t=performance.now();g.render();{const l=g.R.getContext();l.readPixels(0,0,1,1,l.RGBA,l.UNSIGNED_BYTE,new Uint8Array(4))}const d=performance.now()-t;if(d>m){m=d;mi=i}}const nu=g.R.info.programs.filter(p=>!k0.has(p.id));return n+': programas nuevos '+nu.length+' ['+[...new Set(nu.map(p=>p.name))].join(',')+'], luces '+lup()+', cuadro más lento '+Math.round(m)+' ms en '+mi};0""")
if __name__=='__main__':
    j.g.click('#jugar');print(j.js("tramo('casa',2)"))
    j.g.evaluate("()=>__milo.entraFiesta()");print(j.js("tramo('entra a la fiesta',2)"))
    for e in(('choco','bolso','escondite') if len(sys.argv)<2 else ()):print(j.js(f"(()=>{{__milo.his.fase.escena('{e}',9);return tramo('{e}',9.5)}})()"))
    print(j.js("(()=>{const f=__milo.his.fase;f.fin=true;f.reanuda();return tramo('fiesta retomada, afuera',3)})()"))
    print(j.js("(()=>{const m=__milo.milo;return tramo('entra a la casa',3,i=>{m.pos.set(1.7-i*.05,0,3.6-i*.055)})})()"))
    print(j.js("(()=>{__milo.his.fase.escena('primera',24.5);return tramo('canela',4)})()"));print(j.js("tramo('canela resto',21)"))
    print(j.js("(()=>{const h=__milo.his.fase;__milo.milo.pos.set(1.7,0,4.9);h.ir('f-nana');return tramo('nana',21)})()"))
    print(j.js("(()=>{const g=__milo;let t=performance.now();for(let i=0;i<300;i++){g.milo.pos.x+=.01*(i%2?1:-1);g.paso(1/60)}return 'un paso cuesta '+((performance.now()-t)/300).toFixed(2)+' ms'})()"))
    print(j.err[:3]);j.fin()
