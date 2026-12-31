"""Espera de verdad, sin tocar nada, y anota qué hace Milo en cada lugar."""
from base import J
j=J(420,300);j.g.click('#jugar')
j.js("""window.prueba=(seg)=>{const g=__milo,o=g.ocio,L=[];if(!o.f0){o.f0=o.fin;o.fin=function(){if(this.activo||this.t>1){const h=this.his,c=this.ctl;L.push('CORTE t='+this.t.toFixed(1)+' '+JSON.stringify({g:this.g?.id,paso:h.paso,antes:this.paso,bloq:!!h.bloqueo,hab:h.hablando,cola:h.cola.length,xy:[c.x,c.y],post:c.post,vel:h.yo.vel,llev:h.yo.llevando,aire:h.yo.enAire,forz:h.yo.forzado,lento:h.lento,libre:this.libre()}))}this.f0()}}let u='';for(let i=0;i<seg*30;i++){g.paso(1/30);const n=o.g?.id||'-';if(n!==u){L.push((i/30).toFixed(1)+' '+n+' ('+g.his.paso+')');u=n}}delete o.fin;o.f0=null;return L.join('\\n')};0""")
print(j.js("prueba(100)"))
for p in ('oler','libre'):
    print('=====',p);print(j.js(f"(()=>{{const h=__milo.his;__milo.milo.pos.set(.3,0,.6);h.ir('{p}');return prueba(100)}})()"))
j.g.evaluate("()=>__milo.carga()");j.js("__milo.his.sinTitulo=1;__milo.his.salta(true);__milo.milo.pos.set(2.4,0,5.4);0");print('===== jardin');print(j.js("prueba(125)"),j.js("[!!__milo.his.siesta,__milo.milo.duerme]"))
j.g.evaluate("()=>__milo.entraParque({fase:'busca'})");j.js("__milo.milo.pos.set(1.5,0,52.2);0");print('===== parque');print(j.js("prueba(110)"),j.js("[!!__milo.his.siesta,__milo.milo.duerme]"))
print(j.err[:3]);j.fin()
