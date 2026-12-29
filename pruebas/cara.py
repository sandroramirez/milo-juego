from base import J
import os
j=J(700,480);j.foto('q0');j.g.click('#jugar');j.pasos(5)
j.js("document.querySelectorAll('.hud').forEach(e=>e.style.visibility='hidden');__milo.his.actualizar=function(dt,t){};0")
for i,(p,al,cx,cy,cz,ty,tz,ex) in enumerate([('{}',0,.35,.40,.85,.30,.32,''),('{}',1,.30,.27,.80,.29,.32,'m.jadeo=1'),('{abajo:1}',1,1.0,.18,.35,.10,.25,''),('{}',1,.55,.32,.25,.20,.10,''),('{}',1,.30,.36,.72,.28,.32,'m.ladrido=.12')]):
    j.js(f"(()=>{{const g=__milo,m=g.milo;g.his.alegria={al};g.ctl.leer=function(){{Object.assign(this.post,{{agachar:0,arriba:0,abajo:0,pata:0}},{p});this.x=0;this.y=0;return this}};for(let k=0;k<70;k++){{g.paso(1/60);m.pos.set(-.3,0,.5);m.rumbo=0;{ex}}};g.cam.clearViewOffset();g.cam.fov=30;g.cam.position.set(-.3+{cx},{cy},.5+{cz});g.cam.lookAt(-.3,{ty},.5+{tz});g.cam.updateProjectionMatrix()}})()")
    j.foto(f'q{i+1}')
print(j.err[1:6]);j.fin()
os.system('cd /tmp && ffmpeg -v error -y '+' '.join(f'-i q{i}.png' for i in range(6))+' -filter_complex "[0][1][2]hstack=3[a];[3][4][5]hstack=3[b];[a][b]vstack" q.png')
