"""Vistas, pistas, las diez galletas y el premio; luego retoma la partida guardada."""
from base import J
import re,sys,os
TAC=len(sys.argv)>1
B=re.search(r'j\.js\("""(.*?)"""\)',open('partida.py').read(),re.S)[1]
j=J(390,780,True) if TAC else J(900,540);j.g.evaluate("()=>__milo.carga()");j.g.click('#jugar');j.js(B)
j.js("__milo.ctl.alternar=false;__milo.his.sinTitulo=1;__milo.his.salta(true);__milo.his.terminado=true;__milo.hermano().pos.set(3,0,7.5);0")
r=lambda *a:j.js(f"B.ir({','.join(map(str,a))})")
r(.2,4.8);j.js("B.espera(60);0");j.foto('v0');j.js("__milo.ctl.vista();B.espera(120);0");j.foto('v1');j.js("__milo.ctl.vista();B.espera(150);0");j.foto('v2')
r(-1.0,8.9);r(-3.0,9.25,.12,0,500);j.js("B.espera(20);0");print('pista:',j.js("document.getElementById('pista').dataset.t"));j.js("__milo.ctl.vista();B.espera(60);B.post({abajo:1});B.espera(60);0");j.foto('v3')
j.js("B.post({abajo:1,pata:1});B.espera(240);B.post({});B.espera(20);0");print('tras cavar',j.js("[...__milo.his.halladas].join()"),j.js("document.getElementById('objetivo').textContent"))
j.js("__milo.milo.pos.set(-.3,0,.3);__milo.ctl.zoom=1;B.espera(150);0");j.foto('v4')
j.js("__milo.ctl.zoom=0;for(const g of [...__milo.mundo.galletas])if(g.visible)__milo.his.gana(g);const M=__milo.jardin().montones[2];M.k=1;M.listo=true;__milo.his.gana(__milo.jardin().suelta(0,-9,9));0");j.g.wait_for_timeout(5200);j.js("__milo.milo.pos.set(2.2,0,6.0);__milo.milo.rumbo=3.3;__milo.hermano().para();__milo.hermano().pos.set(1.6,0,6.2);__milo.hermano().p.rumbo=2.9;__milo.his.cap2.pas=1e9;B.post({agachar:1,arriba:1});B.espera(190);0")
j.js("(()=>{const g=__milo;g.cam.clearViewOffset();g.cam.position.set(1.9,.42,4.6);g.cam.lookAt(1.9,.32,6.1)})()");j.foto('v5')
print('guardado',j.js("[localStorage.getItem('milo.avance'),localStorage.getItem('milo.galletas')].join(' ')"),j.err[1:])
j.g.reload();j.g.wait_for_selector('#retomar:not([hidden])',timeout=90000);j.g.click('#retomar');j.g.wait_for_function("window.__milo&&__milo.his.paso==='j-fin'",timeout=90000);j.js(B);j.js("B.espera(60);0");j.foto('v6');print('retoma',j.js("[__milo.his.nGalletas,__milo.his.paso,document.getElementById('objetivo').textContent].join(' | ')"));j.g.click('#menu');j.g.click('summary');j.g.wait_for_timeout(300);j.g.screenshot(path='/tmp/v7.png');print(j.err[1:]);j.fin()
os.system('cd /tmp && ffmpeg -v error -y '+' '.join(f'-i v{i}.png' for i in range(8))+(' -filter_complex "'+''.join(f'[{i}]' for i in range(8))+'hstack=8" v.png' if TAC else ' -filter_complex "[0][1]hstack[a];[2][3]hstack[b];[4][5]hstack[c];[6][7]hstack[d];[a][b][c][d]vstack=4" v.png'))
