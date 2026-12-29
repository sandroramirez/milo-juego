"""Juega el capítulo 2 completo: desde la puerta hasta la foto."""
from base import J
import sys,os,re
TAC=len(sys.argv)>1
j=J(390,780,True) if TAC else J(900,540)
j.js("__milo.carga()") if False else j.g.evaluate("()=>__milo.carga()")
j.g.click('#jugar');B=re.search(r'j\.js\("""(.*?)"""\)',open('partida.py').read(),re.S)[1];j.js(B);j.js("__milo.ctl.alternar=false;__milo.his.salta();0")
j.js("""window.C={hasta(paso,max=3000,cada=null){let n=0;for(;n<max&&__milo.his.paso!==paso;n++){cada&&cada(n);__milo.paso(1/60)}return paso+':'+__milo.his.paso+' '+n},sigue(n){const g=__milo,m=g.milo,b=g.hermano().pos;const dx=b.x-m.pos.x,dz=b.z-m.pos.z,a=Math.atan2(dx,dz)-g.yaw();g.ctl.jx=-Math.sin(a);g.ctl.jy=-Math.cos(a)},quieto(){__milo.ctl.jx=__milo.ctl.jy=0}};0""")
E=lambda t:print(t,j.js('B.est()'));fotos=[]
def F(n):j.foto(n);fotos.append(n)
j.js("B.espera(90);0");F('d0');E('inicio')
print(j.js("B.ir(3.0,4.6)"));F('d1');j.js("__milo.ctl.alLadrar();0");print(j.js("C.hasta('j-reverencia')"));F('d2');E('hermano')
j.js("B.post({agachar:1,pata:1});0");print(j.js("C.hasta('j-corre',400)"));F('d3');j.js("B.post({});0")
print(j.js("C.hasta('j-risa',5000,n=>C.sigue(n))"));j.js("C.quieto();B.espera(80);0");F('d4');print(j.js("C.hasta('j-busca',1200)"));E('busca')
j.js("B.post({abajo:1});0");print(j.js("B.ir(1.9,9.1)"),j.js("B.ir(-.4,9.4)"));F('d5');print(j.js("B.ir(-1.65,9.5)"));j.js("B.post({agachar:1});0");print(j.js("B.ir(-1.65,10.35)"));F('d6');print(j.js("B.ir(-1.65,11.1)"));j.js("B.post({});0");E('tunel')
print(j.js("B.ir(-.2,11.6)"),j.js("B.ir(.42,11.7,.1,0)"));j.js("B.post({abajo:1,pata:1});B.espera(100);0");F('d7');print(j.js("C.hasta('j-vuelve',400)"));E('cavado');j.js("B.post({abajo:1});0");print(j.js("B.ir(.75,11.7,.05,0,200)"));E('cuerda')
j.js("B.post({});0");print(j.js("B.ir(-1.0,11.5)"),j.js("B.ir(-1.65,11.2)"));j.js("B.post({agachar:1});0");print(j.js("B.ir(-1.65,9.6)"));j.js("B.post({});0");print(j.js("C.hasta('j-tira',900,n=>C.sigue(n))"));j.js("C.quieto();B.espera(70);0");F('d8')
print(j.js("C.hasta('j-tumba',3000,n=>{const g=__milo;g.ctl.jy=g.his.cap2.fl?-1:0})"));j.js("C.quieto();B.espera(70);0");F('d9');print(j.js("C.hasta('j-empuja',1200)"));E('empuja')
print(j.js("B.ir(-.9,5.0)"),j.js("B.ir(-1.9,4.4)"))
for i in range(3):
    j.js("__milo.ctl.alLadrar();0");print(j.js("(()=>{let n=0;const c=__milo.his.cap2,k=c.ladridos;for(;n<1500&&c.ladridos===k;n++){__milo.paso(1/60);if(c.moviendo===2&&c.tm>.4&&!window.fo){window.fo=1;break}}return n+' '+c.ladridos})()"))
    if i==0:F('d10');j.js("B.espera(90);0")
E('llave');print(j.js("B.ir(-2.6,3.9)"),j.js("B.ir(-2.88,3.12,.06,0,600)"));j.js("B.post({pata:1});0");print(j.js("C.hasta('j-florece',400)"));F('d11');j.js("B.post({});B.espera(260);0");F('d12');print(j.js("C.hasta('j-foto',900)"))
print(j.js("B.ir(-.8,5.2)"),j.js("B.ir(.66,5.9,.12,0)"));j.js("B.post({agachar:1,arriba:1});0");print(j.js("C.hasta('j-fin',900)"));F('d13');j.js("B.post({});0");F('d14');j.js("B.espera(140);0");j.g.wait_for_timeout(300);F('d15');E('fin')
print(j.err[1:8]);j.fin()
n=len(fotos);c=8 if TAC else 2
f=''.join(f'[{i}]' for i in range(n))
os.system('cd /tmp && ffmpeg -v error -y '+' '.join(f'-i {i}.png' for i in fotos)+f' -filter_complex "{f}xstack=inputs={n}:layout='+'|'.join('+'.join(['0']+[f'w0']*(i%c)) [2 if i%c else 0:]+'_'+('+'.join(['h0']*(i//c)) if i//c else '0') for i in range(n))+'" d.png')
