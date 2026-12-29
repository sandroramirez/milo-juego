from base import J
import os,sys
j=J(560,400);j.g.click('#jugar');j.pasos(5)
j.js("document.querySelectorAll('.hud').forEach(e=>e.style.visibility='hidden');__milo.his.actualizar=function(dt,t){};0")
L=[('{agachar:1,arriba:1}',0,1.45,.35),('{agachar:1,arriba:1}',0,.6,.35),('{agachar:1}',0,1.45,.3),('{abajo:1}',0,1.45,.3),('{agachar:1,arriba:1,pata:1}',0,.7,.3),('{}',.8,1.45,.25),('{}',1.95,1.45,.25),('{}',0,.35,.33),('{}',0,2.6,.45)]
for i,(p,v,a,h) in enumerate(L):
    j.js(f"(()=>{{const g=__milo;g.his.alegria=.6;g.milo.alegria=.7;g.ctl.leer=function(){{Object.assign(this.post,{{agachar:0,arriba:0,abajo:0,pata:0}},{p});this.x=0;this.y=0;return this}};}})()")
    # mover en el sitio
    j.js(f"(()=>{{const g=__milo,m=g.milo;for(let k=0;k<{70 if not v else 57+i*3};k++){{g.paso(1/60);if({v}){{m.vel={v}}};m.pos.set(-.3,0,.5);m.rumbo=0}};m.vel={v};const d={1.0 if i not in(7,) else .5};g.cam.fov=38;g.cam.updateProjectionMatrix();g.cam.position.set(-.3+Math.sin({a})*d,{h},.5+{.28 if i==7 else 0}+Math.cos({a})*d);g.cam.lookAt(-.3,{.30 if i==7 else .17},.5+{.28 if i==7 else 0});}})()")
    j.foto(f'p{i}')
print(j.err[1:6]);j.fin()
os.system('cd /tmp && ffmpeg -v error -y '+' '.join(f'-i p{i}.png' for i in range(9))+' -filter_complex "[0][1][2]hstack=3[a];[3][4][5]hstack=3[b];[6][7][8]hstack=3[c];[a][b][c]vstack=3" p.png')
