"""Busca las 10 galletas del parque con los dos perros y comprueba el premio, el guardado y la portada."""
from base import J
import sys
j=J(900,540);src=open('parque.py').read();i=src.index('j.js("""window.B=');k=src.index('E=lambda');B=src[i:k]
j.g.click('#jugar');j.g.evaluate("()=>__milo.entraParque({fase:'fin'})");exec(B)
def g(n,ruta,yo='milo',post='{}',c=.12):
    j.js(f"(()=>{{const h=__milo.his;if((h.yo===h.miloR?'milo':'hermano')!=='{yo}')__milo.ctl.alCambiar()}})()");r=[j.js(f"B.ir({x},{z},{'.35' if q<len(ruta)-1 else c},.9,700)") for q,(x,z) in enumerate(ruta[:-1] if post!='{}' else ruta)]
    if post!='{}':j.js(f"B.post({post});0");r.append(j.js(f"B.ir({ruta[-1][0]},{ruta[-1][1]},{c},.8,700)"));j.js("B.post();0")
    j.js("B.espera(6);0");print(n,j.js(f"__milo.his.halladas.has({n})"),r[-1])
g(12,[(1.5,64),(1.5,66.4)]);g(18,[(5,68.3),(6.6,68.9)]);g(17,[(1,70.6),(-2,70),(-5.7,70.8)],c=.2);g(19,[(-4.6,68),(-4.6,65.6),(-3.9,65.4),(-3.55,65.75)],post='{agachar:1}')
g(14,[(-1.2,64.5),(-1,61.9),(4.4,62.8),(8.4,64.4),(8.8,65.6),(9.35,65.6)],'hermano',c=.1);g(13,[(8.6,64.0),(7.0,62.9),(3.6,62),(3.6,57.4),(5.4,54.2),(7.2,53.3),(9.7,53.05)]);g(16,[(7,53.2),(6.6,50),(11.95,49.9)])
g(10,[(4,50.6),(0,52.6),(-3.4,53.6),(-7.5,53.4),(-9.4,53.4)],post='{agachar:1}');g(15,[(-11.4,53.4),(-11.6,55.6),(-11.15,57.9)])
print(j.js("B.ir(-8.2,57.4,.35)"),j.js("B.ir(-8.2,60.4,.3)"));j.js("B.toca('pata');B.espera(45);__milo.ctl.alCambiar();B.espera(60);0");print(j.js("B.ir(-4.6,58.6,.5)"),j.js("B.ir(-4.9,60.4,.4)"),j.js("B.ir(-5.5,60.2,.35,.6)"));j.js("B.toca('pata');B.espera(260);0");print(j.js("__milo.cap3().modo"));j.js("(()=>B.hasta(()=>__milo.his.halladas.has(11),300,()=>B.dir(-9.85,61.95,.5)))()");print(11,j.js("__milo.his.halladas.has(11)"))
j.g.wait_for_timeout(1500);j.js("B.quieto();B.espera(60);0");j.js("(()=>B.hasta(()=>!__milo.cap3().modo,500,()=>B.dir(-10.2,59,.6)))()");j.js("B.quieto();B.espera(60);__milo.pon({yaw:__milo.milo.rumbo+2.6});0");j.pasos(30);j.foto('g1');print(j.js("__milo.his.nGalletas"),j.js("JSON.stringify({...localStorage})"));print(j.err[1:5])
j.g.reload();j.g.wait_for_selector('#jugar:not([hidden])',timeout=120000);j.g.wait_for_timeout(700);j.g.screenshot(path='/tmp/g2.png');print(j.g.inner_text('#portada'));j.g.click('#retomar');j.g.wait_for_function("()=>__milo.his.paso==='p-libre'",timeout=90000);j.pasos(20);print('retoma',j.js("__milo.his.nGalletas"));j.foto('g3');print(j.err[1:9]);j.fin()
