"""Capítulo 4 sin saltos: Milo camina a todas partes. Mide tiempos y prueba pausas, mezclas malas y recargas. Uso: fiesta_andando.py [ancho alto]"""
from base import J
import sys
w,h=(int(sys.argv[1]),int(sys.argv[2])) if len(sys.argv)>2 else (844,390)
j=J(w,h,True);g=j.g;E=j.js;fs=[]
B=open('parque.py').read();B=B[B.index('window.B='):B.index('est(){')]+'};0'
def entra(ls):
    g.evaluate("l=>{localStorage.clear();for(const k in l)localStorage[k]=l[k]}",ls);g.reload();g.wait_for_selector('#jugar:not([hidden])',timeout=120000);g.click('#retomar');g.wait_for_function("()=>window.__milo&&__milo.his.fase&&document.body.classList.contains('jugando')",timeout=120000);j.js(B);E("__milo.his.fase.hora=12;0")
def F(n):
    E('__milo.render()');g.screenshot(path=f'/tmp/an_{n}.png');fs.append(n);g.wait_for_timeout(120)
seg=lambda:round(E("__T||0")/60)
paso=lambda:E("__milo.his.paso")
def di(*a):print(*a,flush=True)
entra({'milo.avance':'fiesta'});E("window.__T=0;const p=__milo.paso;__milo.paso=d=>{__T++;return p(d)};0")
oler="(()=>{B.post({abajo:1});B.espera(65);B.post();B.espera(5);const f=__milo.his.fase;return (f.esc?.id||'')+'/'+(f.nariz?.id||'')+'/'+(f.g?'gag'+f.g.i:'')})()"
fin_esc="B.hasta(()=>!__milo.his.fase.esc&&!__milo.his.fase.g,3400)"
E("B.espera(240);0");di('escape: puerta cerrada',E("B.ir(1.7,3.2,.3,1,400)"))
di('pelota',E("B.ir(__milo.mundo.pelota.position.x+.3,__milo.mundo.pelota.position.z+.35,.28,.6)"),E(f"(()=>{{const p=__milo.mundo.pelota.position;B.ir(p.x,p.z,.46,.5);return {oler}}})()"))
# mezclas malas: las cinco bromas
E("__milo.his.fase.hall.add('choco');0")
for i in range(5):
    q=[(-.66,-1.25),(2.0,.95)][i%2];di('broma',i,E(f"B.ir({q[0]},{q[1]},.25,.8)"),E(f"(()=>{{const c={'[-.66,-1.9]' if i%2==0 else '[2.42,.35]'};B.ir(c[0],c[1],.62,.4,200);return {oler}}})()"));
    if i==2:F('gag')
    E(fin_esc)
E("__milo.his.fase.hall.clear();__milo.his.fase.nariz=null;__milo.his.fase.repone();0")
di('torta',E("B.ir(-.55,-.8,.25,.8)"),E(f"(()=>{{B.ir(-.60,-1.9,.75,.4,200);return {oler}}})()"));E("B.espera(200);0");g.click('#menu');g.wait_for_timeout(150);di('pausa a mitad',E("!document.getElementById('ajustes').hidden"));g.click('#seguir');F('choco');di(E(fin_esc),seg(),'s')
di('bolso',E("B.ir(-1.0,-.45,.25,.8)"),E(f"(()=>{{B.ir(-1.8,-.62,.62,.4,200);return {oler}}})()"));E("B.espera(230);0");F('bolso');di(E(fin_esc))
di('cama',E("B.ir(1.6,1.0,.25,.8)"),E(f"(()=>{{B.ir(2.42,.35,.62,.4,200);return {oler}}})()"));E(fin_esc);di('pelota',E("(()=>{const p=__milo.mundo.pelota.position;return B.ir(p.x,p.z,.44,.6)})()"),E(oler));E("B.espera(260);0");F('esc');di(E(fin_esc))
di(E("B.hasta('f-llama',900)"),seg(),'s',E("B.ir(1.7,1.7,.3,.7)"));E("B.post({agachar:1,arriba:1});0");di(E("B.hasta('f-sorpresa',300)"));E("B.post();B.espera(150);0");F('sorp');di(E("B.hasta('f-velas',2600)"),seg(),'s');E("B.espera(60);0");F('velas');E("__milo.ctl.alLadrar();0");g.wait_for_timeout(3500);E("B.espera(5);0");di(paso())
di(E("B.ir(1.75,4.9,.25,.6)"),E("B.ir(1.98,5.3,.45,.4,200)"));E("B.post({pata:1});0");di(E("B.hasta('f-panuelo',200)"));E("B.post();0");di(E("B.hasta('f-juguete',900)"));di('juguete',E("B.ir(.9,4.8,.25,.7)"),E("(()=>{const p=__milo.his.fase.ad_escondite.userData.nuevo.getWorldPosition(__milo.milo.pos.clone());const r=B.ir(p.x,p.z,.50,.4,300);B.post({abajo:1});B.espera(60);B.post();return [r,!!__milo.his.fase.lleva]})()"));F('jug')
di('hermano',E("(()=>{const f=__milo.his.fase;let n=0;while(__milo.his.paso==='f-juguete'&&n++<1500){B.dir(f.b.pos.x,f.b.pos.z,.8);__milo.paso(1/60)}B.quieto();return n})()"));E("B.espera(200);0");F('comp');di(E("B.hasta('f-falda',900)"));E("B.espera(60);0");di('falda',E("(()=>{let n=0;while(__milo.his.paso==='f-falda'&&n++<1500){B.dir(2.1,5.2,.7);__milo.paso(1/60)}B.quieto();return n})()"),paso(),seg(),'s');E("B.espera(700);0");F('ab1');E("B.espera(520);0");F('ab2');di(E("B.hasta('f-foto',900)"))
di('foto',E("B.ir(1.2,3.9,.25,.7)"),E("B.ir(1.2,4.6,.3,.5)"));E("B.post({agachar:1,arriba:1});B.espera(110);0");F('foto');E("(()=>{for(let i=0;i<1300&&__milo.his.paso==='f-foto';i++){__milo.paso(1/60);i%20||__milo.render()}for(let i=0;i<40;i++)__milo.render()})();B.post();0");di(paso(),seg(),'s');E("B.espera(640);0");g.wait_for_timeout(5000);F('fin');di('fin visible',E("!document.getElementById('fin').hidden"),'cabe',E("(()=>{const r=document.getElementById('fin').getBoundingClientRect(),b=document.getElementById('fin-seguir').getBoundingClientRect(),t=document.querySelector('#fin h2').getBoundingClientRect();return [r.top,t.top,b.bottom,innerHeight]})()"))
g.keyboard.press('Escape');di('escape abre pausa sobre Fin',E("!document.getElementById('ajustes').hidden"));E("document.getElementById('ajustes').hidden||document.getElementById('seguir').click();0")
g.wait_for_function("()=>!document.getElementById('fin').hidden",timeout=20000);g.click('#fin-seguir');g.wait_for_timeout(1500);E("B.espera(60);0");di(paso());di('volver a la casa',E("B.ir(1.7,3.3,.3,.9)"),E("B.ir(1.7,1.6,.3,.9)"),E("B.ir(0,.9,.3,.9)"),E("B.ir(-1.0,.45,.3,.8)"));di('secreto',E(f"(()=>{{B.ir(-1.86,.34,.6,.4,200);return {oler}}})()"));E("B.espera(200);0");F('cancion');di(E(fin_esc),paso());E("B.espera(200);0");di('a la falda',E("B.ir(1.0,1.3,.3,.9)"),E("B.ir(1.7,1.8,.3,.9)"),E("B.ir(1.7,3.4,.3,.9,900)"),E("(()=>{let n=0;while(__milo.his.paso==='f-fin'&&n++<1500){B.dir(2.1,5.4,.7);__milo.paso(1/60)}B.quieto();return n})()"),paso());E("B.espera(3200);0");g.wait_for_timeout(1500);di('segundo fin',E("!document.getElementById('fin').hidden"),E("document.querySelector('#fin p').textContent"),E("[...document.querySelectorAll('#fin-fotos img')].map(i=>i.naturalWidth).join()"));di('segunda vuelta',paso(),seg(),'s')
di(j.err)
entra({'milo.avance':'fiesta','milo.fiesta':'{"h":["choco"]}','milo.galletas':'[0,1,2]'});E("B.espera(200);0");di('recarga con una',E("[__milo.his.fase.hall.size,__milo.his.paso,document.getElementById('objetivo').textContent,document.getElementById('n-galletas').textContent]"));F('recarga')
di([e for e in j.err if 'ERR_FAILED' not in e]);j.fin()
import os;c=4;n=len(fs);W=500;H=round(h/w*500);os.system("cd /tmp;ffmpeg -v error -y "+' '.join(f'-i an_{x}.png' for x in fs)+' -filter_complex "'+''.join(f'[{i}]scale={W}:{H}[a{i}];' for i in range(n))+''.join(f'[a{i}]' for i in range(n))+f'xstack=inputs={n}:fill=black:layout='+'|'.join(f'{i%c*W}_{i//c*H}' for i in range(n))+'" an.png')
