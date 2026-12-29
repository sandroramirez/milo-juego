"""Qué capítulos ofrece la portada según el avance guardado."""
from base import J
j=J(900,540)
for n,g in (('nuevo',{}),('en jardin',{'milo.avance':'jardin'}),('jardin fin (guardado viejo)',{'milo.avance':'jardin-fin'}),('parque (guardado viejo)',{'milo.avance':'parque'}),('repite jardin',{'milo.avance':'jardin','milo.abierto':'3'})):
    j.g.evaluate("g=>{localStorage.clear();for(const k in g)localStorage[k]=g[k]}",g);j.g.reload();j.g.wait_for_selector('#jugar:not([hidden])',timeout=120000);print(n,'|',j.g.evaluate("()=>[...document.querySelectorAll('#portada button')].filter(b=>b.offsetParent).map(b=>b.textContent+(b.disabled?' (cerrado)':''))"))
    if n=='en jardin':j.g.wait_for_timeout(300);j.g.screenshot(path='/tmp/pt.png')
j.g.evaluate("()=>localStorage.clear()");j.g.reload();j.g.wait_for_selector('#jugar:not([hidden])',timeout=120000);j.g.click('#jugar');j.g.evaluate("()=>__milo.carga()");j.js("__milo.his.sinTitulo=1;__milo.his.salta();0");print('entra al jardin',j.js("localStorage['milo.abierto']"));j.js("__milo.his.terminado=1;__milo.his.alGuardar();0");print('termina',j.js("localStorage['milo.abierto']"));print(j.err[1:4]);j.fin()
