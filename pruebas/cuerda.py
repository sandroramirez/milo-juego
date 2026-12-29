"""Repite el jardín con las 10 galletas ya encontradas: la cuerda debe poder desenterrarse."""
from base import J
import re
j=J(390,780,True);j.g.evaluate("()=>{localStorage['milo.avance']='jardin-fin';localStorage['milo.abierto']='3';localStorage['milo.galletas']='[0,1,2,3,4,5,6,7,8,9]'}");j.g.reload();j.g.wait_for_selector('#jugar:not([hidden])',timeout=120000);j.g.click('[data-cap="2"]');j.g.wait_for_function("()=>__milo.his.paso.startsWith('j-')",timeout=120000)
B=re.search(r'j\.js\("""(.*?)"""\)',open('partida.py').read(),re.S)[1];j.js(B);print('montones',j.js("JSON.stringify(__milo.jardin().montones.map(m=>[m.que,m.listo]))"))
j.js("__milo.ctl.alternar=false;__milo.his.cap2.ir('j-cava');__milo.milo.pos.set(0,0,11.55);__milo.milo.rumbo=1.4;B.espera(30);0");j.foto('u0')
for d in(.95,.80,.6):
    j.js(f"__milo.milo.pos.set(.9-{d},0,11.7);__milo.milo.rumbo=1.57;__milo.jardin().montones[0].k=0;B.post({{abajo:1,pata:1}});B.espera(60);0");print('a',d,'m avance',j.js("__milo.jardin().montones[0].k.toFixed(2)+' '+document.getElementById('pista').textContent"))
j.foto('u1');j.js("B.espera(140);0");print(j.js("__milo.his.paso"));j.js("B.post({});B.espera(20);0");j.foto('u2');print(j.js("__milo.his.paso+' '+document.getElementById('pista').textContent"));print(j.err[1:4]);j.fin()
