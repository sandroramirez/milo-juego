from base import J
import os
j=J(800,480);j.g.click('#jugar');j.pasos(10)
j.js("document.querySelectorAll('.hud').forEach(e=>e.style.visibility='hidden');__milo.his.actualizar=function(dt,t){this.pintaOlor(dt,this.milo.N)};0")
def v(n,x,z,r,yaw,pit=.2,feliz=0,post='{}',pasos=60,extra=''):
    j.js(f"(()=>{{const g=__milo;g.milo.pos.set({x},0,{z});g.milo.rumbo={r};g.pon({{yaw:{yaw},pit:{pit}}});g.his.alegria={feliz};g.milo.alegria=.3+{feliz}*.6;g.ctl.leer=function(){{Object.assign(this.post,{{agachar:0,arriba:0,abajo:0,pata:0}},{post});this.x=0;this.y=0;return this}};{extra}}})()")
    j.pasos(pasos);j.foto(n)
v('b0',.2,.5,-2.0,1.2,.25,0)
v('b1',.2,.5,-2.0,1.2,.25,1)
v('b2',.2,.5,2.2,-.9,.3,1)
v('b3',-.4,1.0,-1.2,2.4,.25,1,'{agachar:1,arriba:1}')
v('b4',-.5,-.2,2.6,.2,.2,1,'{abajo:1}')
v('b5',-.6,.4,3.3,.9,.25,1,'{agachar:1}')
print(j.err[1:6]);j.fin()
os.system('cd /tmp && ffmpeg -v error -y '+' '.join(f'-i b{i}.png' for i in range(6))+' -filter_complex "[0][1]hstack[a];[2][3]hstack[b];[4][5]hstack[c];[a][b][c]vstack=3" b.png')
