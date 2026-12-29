"""Momentos con manos: premio de la abuela, dar la pata, sujetar la cometa y chocar palmas."""
from base import J
import math,os
j=J(700,700);j.g.click('#jugar');j.pasos(30)
def toma(n,c,v,fov=34):
    j.js(f"(()=>{{const c=__milo.cam;__milo.render();c.position.set({c[0]},{c[1]},{c[2]});c.fov={fov};c.clearViewOffset();c.updateProjectionMatrix();c.lookAt({v[0]},{v[1]},{v[2]});c.updateMatrixWorld();0}})()");j.js("document.querySelectorAll('.hud,#capitulo').forEach(e=>e.style.visibility='hidden');__milo.render()");j.g.screenshot(path=f'/tmp/{n}.png')
j.js("const h=__milo.his;h.cara('feliz');h.atiende=true;h.paso='pose';h.premio.visible=true;Object.assign(h.quiereP,{b:-.12,a:.42,bz:0});0");j.pasos(80);toma('ge0',(-.2,.95,2.5),(-1.5,.75,1.55))
j.js("Object.assign(__milo.his.quiereP,{b:-.2,a:-1.15,bz:.15,ay:.75});0");j.pasos(80);toma('ge1',(.1,1.1,2.3),(-1.6,.95,1.5))
j.g.evaluate("()=>__milo.entraParque({fase:'inicio'})");j.pasos(20)
for i,(a,b) in enumerate((('sujeta','celebra'),('choca','choca'),('mano','mano'),('triste','sentado'))):
    j.js(f"const c=__milo.cap3();c.lu.meta='{a}';c.ma.meta='{b}';c.lu.pos.set(-.40,0,55);c.ma.pos.set(.40,0,55);c.lu.rumbo={1.35 if a=='choca' else 0.2};c.ma.rumbo={-1.35 if a=='choca' else -.2};for(const n of c.ninos){{n.encara=null;n.cara('{'triste' if a=='triste' else 'feliz'}')}};0");j.pasos(70);toma(f'gn{i}',(.5,.95,57.4),(0,.62,55),38)
print(j.err[1:4]);j.fin();os.system("cd /tmp; ffmpeg -v error -y -i ge0.png -i ge1.png -i gn0.png -i gn1.png -i gn2.png -i gn3.png -filter_complex '[0][1][2]hstack=3[a];[3][4][5]hstack=3[b];[a][b]vstack,scale=1800:-1' gestos.png")
