"""Primeros planos de la abuela y los niños dentro del juego."""
from base import J
import sys
j=J(760,760);j.g.click('#jugar');j.pasos(60)
def toma(n,x,y,z,tx,ty,tz,fov=30):
    j.js(f"(()=>{{const m=__milo,c=m.cam;m.render();c.position.set({x},{y},{z});c.fov={fov};c.clearViewOffset();c.updateProjectionMatrix();c.lookAt({tx},{ty},{tz});c.updateMatrixWorld();0}})()");j.foto_=1
    j.js("__milo.R.shadowMap.needsUpdate=true;__milo.render()");j.g.screenshot(path=f'/tmp/{n}.png')
P=j.js("(()=>{const a=__milo.his.ab.raiz;a.updateWorldMatrix(true,true);const v=a.position.clone();return [v.x,v.y,v.z,a.rotation.y]})()");print(P,j.err[:6])
import math
fx,fz=math.sin(P[3]*1),math.cos(P[3]*1)
toma('ab0',P[0]+fx*1.9,1.10,P[2]+fz*1.9,P[0],.95,P[2],34)
j.js("__milo.his.cara('feliz');__milo.his.atiende=true");j.pasos(50)
toma('ab1',P[0]+fx*1.15+fz*.35,1.2,P[2]+fz*1.15-fx*.35,P[0],1.13,P[2],24)
j.g.evaluate("()=>__milo.entraParque({fase:'inicio'})");j.pasos(30)
for n in('lu','ma'):
    q=j.js(f"(()=>{{const p=__milo.cap3().{n};return [p.pos.x,p.pos.y,p.pos.z,p.rumbo]}})()");s,c=math.sin(q[3]),math.cos(q[3]);toma(n+'0',q[0]+s*1.7,.85,q[2]+c*1.7,q[0],.62,q[2],36)
j.js("for(const n of __milo.cap3().ninos){n.cara('feliz');n.meta='parado';n.habla=9}");j.pasos(60)
for n in('lu','ma'):toma(n+'1',q[0]*0+j.js(f"__milo.cap3().{n}.pos.x+Math.sin(__milo.cap3().{n}.rumbo)*1.1"),1.05,j.js(f"__milo.cap3().{n}.pos.z+Math.cos(__milo.cap3().{n}.rumbo)*1.1"),j.js(f"__milo.cap3().{n}.pos.x"),1.0,j.js(f"__milo.cap3().{n}.pos.z"),26)
j.js("for(const n of __milo.cap3().ninos){n.meta='celebra'}");j.pasos(60)
q=j.js("(()=>{const p=__milo.cap3().lu;return [p.pos.x,p.pos.z,p.rumbo]})()");toma('lu2',q[0]+math.sin(q[2])*2.6,.9,q[1]+math.cos(q[2])*2.6,q[0],.75,q[1],36)
q=j.js("(()=>{const p=__milo.cap3().ab;return [p.position.x,p.position.z,p.rotation.y]})()");toma('ab2',q[0]+math.sin(q[2])*2.4,1.1,q[1]+math.cos(q[2])*2.4,q[0],.75,q[1],36)
print(j.err[:6]);j.fin()
import os;os.system("cd /tmp && ffmpeg -v error -y -i ab0.png -i ab1.png -i ab2.png -i lu2.png -i lu0.png -i ma0.png -i lu1.png -i ma1.png -filter_complex '[0][1][2][3]hstack=4[a];[4][5][6][7]hstack=4[b];[a][b]vstack,scale=2000:-1' gente.png")
