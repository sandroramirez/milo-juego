"""Alguien que no conoce el mapa: baja el hocico y sigue el hilo. perdido.py fecha"""
import sys,os
from base import J
P=os.environ.get('PUERTO','8123');D=sys.argv[1];j=J(390,780,True);g=j.g;er=[];g.on('pageerror',lambda e:er.append(str(e)[:200]))
g.goto(f'http://localhost:{P}/index.html?caso=1&dia={D}');g.wait_for_selector('#caso',timeout=120000);g.wait_for_selector('#jugar:not([hidden])',timeout=120000);g.click('#caso');g.wait_for_function("()=>__milo.his.fase&&document.body.classList.contains('jugando')",timeout=170000)
B=open('parque.py').read();B=B[B.index('window.B='):B.index('est(){')]+'};0';g.evaluate("()=>{"+B+"}")
g.evaluate("()=>{const H=__milo.his;for(let i=0;i<2400&&H.paso!=='f-caso';i++)__milo.paso(1/60);for(let i=0;i<30;i++)__milo.paso(1/60)}")
# sin moverse: ¿avisa dónde falta?
n=0;foto=0
for v in range(60):
    r=g.evaluate("""()=>{const M=__milo,H=M.his,f=H.fase,m=M.milo;if(H.paso!=='f-caso')return ['fin'];if(f.esc){let i=0;while(f.esc&&i++<900)M.paso(1/60);return ['recuerdo',f.hall.size]}
B.post({abajo:1});for(let i=0;i<30;i++){B.dir(m.pos.x,m.pos.z,0);B.quieto();M.paso(1/60)}
const q=[];for(let i=3;i<H.nOl;i+=6)if(H.olC[i*4+3]>.05)q.push([H.olP[i*3],H.olP[i*3+2]]);window.Q_=q.length;let cer=null;for(const x of f.fu)if(!x.no&&!f.hall.has(x.id)&&Math.hypot(x.o.x-m.pos.x,x.o.z-m.pos.z)<2.4)cer=x;return [f.guiado?'hilo':'rastro',cer&&cer.id]}""")
    if r[0]=='fin':break
    if r[0]=='recuerdo':print('recuerdo',r[1],'vuelta',v,flush=True);continue
    if foto<3 and v in(0,2,5):
        g.evaluate("()=>__milo.render()");g.screenshot(path=f'/tmp/pe_{D[-2:]}_{foto}.png');foto+=1
    g.evaluate("""()=>{const M=__milo,H=M.his,f=H.fase,m=M.milo,b=m.boca;let c=null,d=1e9;for(const x of f.fu)if(!x.no&&!f.hall.has(x.id))for(let i=0;i<=6;i++){const p=x.ruta.getPointAt(i/6),e=Math.hypot(p.x-b.x,p.z-b.z);if(e<d){d=e;c=x}}if(!c)return;const o=c.o,D=Math.hypot(o.x-m.pos.x,o.z-m.pos.z);if(D>.5){for(let i=0;i<90&&!f.esc&&Math.hypot(o.x-m.pos.x,o.z-m.pos.z)>.48;i++){B.dir(o.x,o.z,.9);M.paso(1/60)}B.quieto()}else{B.post(c.alto?{arriba:1}:{abajo:1,pata:1});for(let i=0;i<150&&!f.esc;i++)M.paso(1/60);B.post({abajo:1});for(let i=0;i<50&&!f.esc;i++)M.paso(1/60);B.post()}}""")
print(D,'vueltas',v,g.evaluate("()=>[__milo.his.paso,__milo.his.fase.hall.size]"),er)
