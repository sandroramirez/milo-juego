"""Tirar de la soga: fotos, patinaje de las patas y largo de la soga."""
from base import J
import os,sys
j=J(560,360);j.g.click('#jugar');j.g.evaluate("()=>__milo.carga()");j.js("__milo.his.sinTitulo=1;__milo.his.salta();0");j.pasos(20)
j.js("""const g=__milo,c=g.his.cap2,b=c.b;b.postura();b.p.duerme=false;b.p.cierraOjos=0;c.j.cuerda.visible=true;g.milo.pos.set(3.0,0,5.6);b.pos.set(3.9,0,6.7);g.milo.llevando='cuerda';c.ir('j-tira');0""")
j.pasos(30);n=0;print(j.js("""(()=>{const g=__milo,c=g.his.cap2,L=[];window.tr=(k,tira)=>{let D={m:[0,0],b:[0,0]},Lm=[],ul={},paso={m:0,b:0},mv=[g.milo.pos.clone(),c.b.pos.clone()],rec=[0,0];const ant=g.ctl.leer;g.ctl.leer=function(){ant.call(this);if(tira){this.y=1}return this};for(let i=0;i<k;i++){g.paso(1/60);if(tira)g.ctl.y=1;for(const [q,p] of [['m',g.milo],['b',c.b.p]])for(const f of ['fpawL','fpawR','hpawL','hpawR']){const w=p.punto(f,0,0,0,g.milo.pos.clone()),l=ul[q+f];if(l&&w.y-p.H[f].p.y<.001*p.c.k&&l.y-p.H[f].p.y<.001*p.c.k){D[q][0]+=Math.hypot(w.x-l.x,w.z-l.z);D[q][1]++}ul[q+f]=w}rec[0]+=g.milo.pos.distanceTo(mv[0]);rec[1]+=c.b.pos.distanceTo(mv[1]);mv=[g.milo.pos.clone(),c.b.pos.clone()];Lm.push(c.j.cuerda.scale.x*.42)}g.ctl.leer=ant;return JSON.stringify({patina_milo:Math.round(D.m[0]/D.m[1]*6e4),patina_tyrion:Math.round(D.b[0]/D.b[1]*6e4),cuerpo_mm_s:rec.map(r=>Math.round(r/k*6e4)),soga:[Math.min(...Lm).toFixed(2),Math.max(...Lm).toFixed(2)],gan:+c.gan.toFixed(2),paso:g.his.paso})};return 'ok'})()"""))
print(j.js("tr(30,0)"))
F=[]
for i in range(9):
    j.js("document.querySelectorAll('#capitulo').forEach(e=>e.style.visibility='hidden');0");r=j.js(f"tr(20,1)");j.js("__milo.render();0");j.g.screenshot(path=f'/tmp/so{i}.png')
    if i in(0,2,4,6,8):print(r)
print(j.js("(()=>{let r;for(let i=0;i<14&&__milo.his.paso==='j-tira';i++)r=tr(60,1);return r})()"),j.js("__milo.his.paso"));j.pasos(60);j.js("__milo.render();0");j.g.screenshot(path='/tmp/so9.png');print(j.err[:3]);j.fin()
os.system('cd /tmp && ffmpeg -v error -y '+' '.join(f'-i so{i}.png' for i in range(9))+' -filter_complex "[0][1][2]hstack=3[a];[3][4][5]hstack=3[b];[6][7][8]hstack=3[c];[a][b][c]vstack=3" soga.png')
