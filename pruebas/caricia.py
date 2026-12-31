"""Mide el temblor de la mano de la abuela al acariciar, y fotografía el recuerdo. python3 caricia.py"""
import sys;sys.path.insert(0,'/home/claude/milo-juego/pruebas')
from base import J
j=J(390,700);j.g.click('#jugar');j.g.evaluate("()=>__milo.entraFiesta()");P=lambda s:j.js(f"(()=>{{for(let i=0;i<{round(s*60)};i++)__milo.paso(1/60)}})()")
j.js("document.getElementById('capitulo').style.display='none';(()=>{const f=__milo.his.fase;['choco','bolso','escondite'].forEach(k=>f.hall.add(k));f.repone();f.prepara();f.abrePuerta();for(let i=0;i<60;i++)__milo.paso(1/30);__milo.his.cola=[];__milo.milo.pos.set(1.70,0,5.30);f.ir('f-falda');for(let i=0;i<20;i++)__milo.paso(1/60)})()")
M="""(()=>{const h=__milo.his,V=__milo.milo.pos.constructor,v=[];let a=null,b=null,mx=0,me=0,cam=0,s0=0,vm=0,dmin=9,dmax=0,hm=-9,pico=0;const n=%d;for(let i=0;i<n;i++){__milo.paso(1/60);h.ab.raiz.updateWorldMatrix(true,true);const p=h.ab.ant.localToWorld(new V(-.036,-.012,.262));if(a){const u=p.clone().sub(a).multiplyScalar(60);vm=Math.max(vm,u.length());if(b){const ac=u.clone().sub(b).length()*60;if(ac>mx){mx=ac;pico=[i,+(__milo.his.fase.t).toFixed(2),__milo.his.fase.arr,JSON.stringify(h.pose)]}me+=ac;if(u.dot(b)<0)cam++}b=u}a=p;if(__milo.his.fase.arr)hm=Math.max(hm,__milo.his.fase.hunde());const q=__milo.milo.punto('chest',0,0,.03,new V()),r=__milo.milo.punto('spine1',0,0,.02,new V()),l=r.clone().sub(q),k=Math.max(0,Math.min(1,p.clone().sub(q).dot(l)/l.lengthSq())),d=p.distanceTo(q.addScaledVector(l,k));dmin=Math.min(dmin,d);dmax=Math.max(dmax,d)}return {pico,hundido:+hm.toFixed(3),velocidad_max:+vm.toFixed(3),tiron_max:+mx.toFixed(2),tiron_medio:+(me/n).toFixed(2),cambios_de_sentido:cam,dist:[+dmin.toFixed(3),+dmax.toFixed(3)]}})()"""
j.js("(()=>{let i=0;while(!__milo.his.fase.hecho.llego&&i++<400)__milo.paso(1/60)})()");MUN=next((a for a in sys.argv if a.startswith('m=')),'m=')[2:]
if MUN:j.js(f'(()=>{{__milo.his.fase.muneca={MUN}}})()')
print('subiendo',j.js(M%(60*6)));P(1);print('caricia 12 s',j.js(M%720))
j.js("(()=>{const F=__milo.his.fase,V=__milo.milo.pos.constructor;F._e=F.encuadre;F.encuadre=()=>({fijo:new V(1.72,.98,5.35),ve:new V(2.28,.62,5.92)})})();0");P(1.2)
for i in range(8):j.foto(f'ca{i}');P(.62)
j.js('__milo.his.fase.encuadre=__milo.his.fase._e;0')
j.js('(()=>{const F=__milo.his.fase;F.t=F.t0+26.41})()');print('bajando',j.js(M%330))
if 'corto' in sys.argv:print(j.err[:2]);j.fin();sys.exit()
j.js("(()=>{const F=__milo.his.fase,m=__milo.milo;m.forzado=false;__milo.his.cola=[];m.pos.set(-1.0,0,.6);F.fin=true;F.visto=true;F.suelta_();F.ir('f-fin');F.t=5;for(let i=0;i<120;i++)__milo.paso(1/60);__milo.his.cola=[];F.huele(F.fu[4])})()")
P(14);n=0
for s in (0,2,1.6,1.5,1.4,1.6,2,3,3.5,2.5,1.6,3,3.5):P(s);j.foto(f'cb{n:02d}');n+=1
print(j.err[:3]);j.fin()
