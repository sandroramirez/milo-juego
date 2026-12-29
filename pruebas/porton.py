"""Del jardín al parque caminando, con las galletas a medias."""
from base import J
import re,sys
T=len(sys.argv)>1
j=J(390,780,True) if T else J(900,540);j.g.click('#jugar');j.g.evaluate("()=>__milo.carga()");B=re.search(r'j\.js\("""(.*?)"""\)',open('partida.py').read(),re.S)[1];j.js(B);j.js("__milo.ctl.alternar=false;__milo.his.sinTitulo=1;__milo.his.terminado=1;__milo.his.salta(true);B.espera(150);0");print(j.js('B.est()'))
print(j.js("B.ir(3.0,6.3)"));j.js("__milo.pon({yaw:Math.PI/2});B.espera(20);0");j.foto('w0');print(j.js("B.ir(4.6,6.4)"),j.js("B.ir(5.75,6.38,.2)"));print(j.js('B.est()'));j.foto('w1')
j.js("__milo.ctl.alLadrar();0");j.g.wait_for_function("()=>__milo.his.paso==='p-llega'",timeout=120000);j.pasos(120);j.g.wait_for_timeout(900);j.foto('w2');print(j.js("__milo.his.paso+' '+__milo.his.bloqueo+' '+localStorage['milo.avance']"));print(j.js("B.ir(.2,51)"));print(j.err[1:6]);j.fin()
