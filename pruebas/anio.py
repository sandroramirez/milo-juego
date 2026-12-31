"""Recorre la noche de Año Nuevo de principio a fin y guarda fotos. python3 anio.py [v|h]"""
import sys;sys.path.insert(0,'/home/claude/milo-juego/pruebas')
from base import J
v=(sys.argv[1:] or['v'])[0]=='v';j=J(*((390,780) if v else (1100,620)));n=0
def f(q):
    j.foto(f'ny_{q}')
j.js("__milo.his.son.iniciar;0");j.g.click('#jugar');j.g.evaluate("()=>__milo.entraAnio(2027)")
P=lambda s:j.pasos(int(s*30),1/30)
P(3.2);print("borde",j.js("__milo.his.fase.borde"));f('a');P(3);f('b');P(14.8);print(j.js("__milo.his.paso"));f('c')
VA="""(()=>{const g=__milo,m=g.milo,F=g.his.fase;let i=0;const T=(x,z)=>{const a=Math.atan2(x-m.pos.x,z-m.pos.z);m.rumbo=a;m.pos.x+=Math.sin(a)*.045;m.pos.z+=Math.cos(a)*.045};const q0=%s;while(i++<900&&!(%s)){const q=%s;if(q)T(q.x,q.z);g.paso(1/30)}return [i,g.his.paso,F.comidas,+m.pos.x.toFixed(2),+m.pos.z.toFixed(2)]})()"""
print(j.js(VA%('0',"g.his.paso==='f-anio2'","F.maleta.position")));P(.6);f('d')
print(j.js(VA%('0',"F.v>2||g.his.paso!=='f-anio2'","F.guia.p")));f('e')
print(j.js(VA%('0',"g.his.paso==='f-anio3'","F.guia.p")));print(j.js(VA%('0',"g.his.paso==='f-anio4'","({x:2.3,z:5.2})")));P(5)
print(j.js(VA%('0',"F.comidas>4","F.gru[F.comidas]?.listo&&F.gru[F.comidas].p")));P(1);f('f')
print(j.js(VA%('0',"F.comidas>11","F.gru[F.comidas]?.listo&&F.gru[F.comidas].p")));P(1);f('g')
j.js("(()=>{let i=0;while(__milo.his.paso!=='f-anio5'&&i++<400)__milo.paso(1/30)})()");print(j.js("__milo.his.paso"));P(2.6);f('h');P(4.5);f('i');P(2);f('i2');P(3.5);f('j');P(3);f('k');P(3.9);f('l');P(1.6);j.g.wait_for_timeout(2500);P(4);f('n');P(6.2);f('o');P(5.4);j.g.wait_for_timeout(1200);print(j.js("!!document.getElementById('anio')"));j.g.screenshot(path='/tmp/ny_m.png')
j.js("document.querySelector('[data-a=jardin]').click();0");P(4);j.js("__milo.ctl.alLadrar();0");P(8.5);f('p');P(9);f('q')
import base64;d=j.js("(__milo.his.fase.fotoC?__milo.his.fase.fotoC.toDataURL('image/jpeg',.92):'')")
if d:open('/tmp/ny_foto.jpg','wb').write(base64.b64decode(d.split(',')[1]))
print(j.err[:4]);j.fin()
