import sys;sys.path.insert(0,__import__('os').path.dirname(__file__))
from base import J
W,H=(int(x) for x in (sys.argv[1:3] or (390,844)));j=J(W,H,True);E=j.js;g=j.g
g.evaluate("()=>{localStorage.clear();localStorage['milo.avance']='fiesta-fin';localStorage['milo.abierto']=4;localStorage['milo.fiesta']=JSON.stringify({h:['choco','bolso','escondite'],entrada:'sorpresa',fin:true})}");g.reload();g.wait_for_selector('#retomar:not([hidden])',timeout=120000);g.screenshot(path='/tmp/s0.png');g.click('#retomar');g.wait_for_function("()=>window.__milo&&__milo.his.fase",timeout=120000);g.wait_for_timeout(3000)
st="(()=>{const h=__milo.his,m=__milo.milo,f=h.fase;return JSON.stringify({p:h.paso,x:+m.pos.x.toFixed(2),z:+m.pos.z.toFixed(2),hall:[...f.hall],abierta:__milo.mundo.abierta,obj:document.querySelector('#objetivo')?.textContent,pis:document.querySelector('#pista')?.textContent,esc:f.esc?.id,ab:f.fueraAb})})()"
print(E(st));g.screenshot(path='/tmp/s1.png')
g.evaluate("""()=>{window.ve=(x,z,s=.8,n=700,c=.25)=>{const M=__milo,m=M.milo;let i=0;for(;i<n;i++){const dx=x-m.pos.x,dz=z-m.pos.z;if(Math.hypot(dx,dz)<c)break;const d=Math.atan2(dx,dz)-M.his.rumboCam;M.ctl.jx=-Math.sin(d)*s;M.ctl.jy=-Math.cos(d)*s;M.paso(1/60)}M.ctl.jx=M.ctl.jy=0;return i}}""")
def F(n):
    E("for(let i=0;i<3;i++)__milo.render();0");g.screenshot(path=f'/tmp/s{n}.png')
F(1);E("(()=>{for(let i=0;i<340;i++)__milo.paso(1/60)})()");print(E(st));F(2)
for x,z in [(1.7,2.9),(1.62,2.1),(1.1,1.6)]:print(E(f"ve({x},{z})"),E(st))
E("__milo.ctl.fijo.abajo=1;0")
for x,z in [(.4,1.25),(-.4,.75),(-1.1,.5),(-1.5,.38)]:E(f"ve({x},{z},.6,260)")
A=lambda n:E(f"(()=>{{for(let i=0;i<{n};i++)__milo.paso(1/60)}})()")
esc="__milo.his.fase.esc?.t||0"
while not E(esc):A(10)
for n,s0 in (('m1',3.4),('m2',8),('m3',15),('m4',21)):
    while 0<E(esc)<s0:A(10)
    print(n,E(esc),E("document.querySelector('#globo,#texto,.dialogo')?.textContent"));F(n)
A(330);print(E(st));F('m5')
for x,z in [(.4,1.3),(1.1,1.6),(1.7,2.3),(1.7,3.4),(1.9,5.2)]:print(E(f"ve({x},{z},.8,500)"),E(st))
T=lambda:E("__milo.his.fase.t")
for n,s0 in (('n1',4),('n2',9),('n3',19.5),('n4',32),('n5',42.5)):
    while E("__milo.his.paso")=='f-nana' and T()<s0:A(10)
    print(n,T(),E(st));g.wait_for_timeout(900 if n=='n3' else 100);F(n)
A(240);g.wait_for_timeout(5500);F('n6');print(g.inner_text('#fin').replace(chr(10),' | '));g.click('#fin-seguir');g.wait_for_timeout(1500);A(60);print(E(st));F('n7')
print(j.err);j.fin()
