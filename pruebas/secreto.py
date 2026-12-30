import sys;sys.path.insert(0,__import__('os').path.dirname(__file__))
from base import J
j=J(390,844,True);E=j.js;g=j.g
g.evaluate("()=>{localStorage.clear();localStorage['milo.avance']='fiesta-fin';localStorage['milo.abierto']=4;localStorage['milo.fiesta']=JSON.stringify({h:['choco','bolso','escondite'],entrada:'sorpresa',fin:true})}");g.reload();g.wait_for_selector('#retomar:not([hidden])',timeout=120000);g.screenshot(path='/tmp/s0.png');g.click('#retomar');g.wait_for_function("()=>window.__milo&&__milo.his.fase",timeout=120000);g.wait_for_timeout(3000)
st="(()=>{const h=__milo.his,m=__milo.milo,f=h.fase;return JSON.stringify({p:h.paso,x:+m.pos.x.toFixed(2),z:+m.pos.z.toFixed(2),hall:[...f.hall],noche:f.noche(),abierta:__milo.mundo.abierta,obj:document.querySelector('#objetivo')?.textContent,pis:document.querySelector('#pista')?.textContent,esc:f.esc?.id,ab:f.fueraAb})})()"
print(E(st));g.screenshot(path='/tmp/s1.png')
g.evaluate("""()=>{window.ve=(x,z,s=.8,n=700,c=.25)=>{const M=__milo,m=M.milo;let i=0;for(;i<n;i++){const dx=x-m.pos.x,dz=z-m.pos.z;if(Math.hypot(dx,dz)<c)break;const d=Math.atan2(dx,dz)-M.his.rumboCam;M.ctl.jx=-Math.sin(d)*s;M.ctl.jy=-Math.cos(d)*s;M.paso(1/60)}M.ctl.jx=M.ctl.jy=0;return i}}""")
def F(n):
    E("for(let i=0;i<3;i++)__milo.render();0");g.screenshot(path=f'/tmp/s{n}.png')
F(1);E("(()=>{for(let i=0;i<340;i++)__milo.paso(1/60)})()");print(E(st));F(2)
for x,z in [(1.7,2.9),(1.62,2.1),(1.1,1.6)]:print(E(f"ve({x},{z})"),E(st))
F(3);E("__milo.ctl.fijo.abajo=1;0");E("(()=>{for(let i=0;i<60;i++)__milo.paso(1/60)})()");print(E(st));F(4)
for x,z in [(.4,1.25),(-.4,.75),(-1.1,.5),(-1.5,.38)]:print(E(f"ve({x},{z},.6)"),E(st))
E("(()=>{for(let i=0;i<200;i++)__milo.paso(1/60)})()");print(E(st));F(5);E("(()=>{for(let i=0;i<900;i++)__milo.paso(1/60)})()");print(E(st));E("__milo.ctl.fijo.abajo=0;0");F(6)
for x,z in [(1.1,1.6),(1.7,2.3),(1.7,3.6)]:print(E(f"ve({x},{z})"),E(st))
print(j.err);j.fin()
