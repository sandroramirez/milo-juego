"""Capítulo 4: la casa con olores, las dos entradas y la fiesta. Uso: python3 fiesta.py [sorpresa|disparado] [tac]"""
from base import J
import sys,math,os
tac='tac' in sys.argv;ent='disparado' if 'disparado' in sys.argv else 'sorpresa';j=J(*((390,844,True) if tac else (1000,620)));E=lambda x:j.js(x)
j.g.evaluate("()=>{localStorage.clear();localStorage['milo.avance']='fiesta'}");j.g.reload();j.g.wait_for_selector('#jugar:not([hidden])',timeout=120000);print(j.g.inner_text('#retomar'));j.g.click('#retomar');j.g.wait_for_function("()=>window.__milo&&__milo.his.fase&&document.body.classList.contains('jugando')",timeout=120000)
E("__milo.his.fase.hora=12;0");F=[]
PO=dict(KeyE='abajo',KeyC='agachar',KeyQ='arriba',KeyF='pata')
def tec(k,v):
    if tac and k in PO:E(f"__milo.ctl.fijo.{PO[k]}={v};0")
    elif tac and k=='KeyW':E(f"__milo.ctl.jy={-v};0")
    else:E(f"__milo.ctl.teclas.{'add' if v else 'delete'}('{k}');0")
def foto(n):j.js('__milo.render()');j.g.screenshot(path=f'/tmp/fi_{n}.png');F.append(n);j.g.wait_for_timeout(250 if tac else 0)
def ve(x,z,r=None):E(f"(()=>{{const m=__milo.milo;m.pos.set({x},0,{z});{f'm.rumbo={r};' if r is not None else ''}}})()")
def post(**k):E("Object.assign(__milo.ctl.post,"+str({a:b for a,b in k.items()}).replace("'",'"')+");0")
paso=lambda:E("__milo.his.paso")
def huele(x,z,r,n=70):ve(x,z,r);tec('KeyE',1);j.pasos(n);tec('KeyE',0)
j.pasos(200);foto('intro');tec('KeyE',1);j.pasos(30);foto('olores');tec('KeyE',0)
huele(-.55,-1.12,math.pi);print('escena',E("__milo.his.fase.esc?.id"),paso());j.pasos(200);foto('choco1');j.pasos(130);foto('choco2');j.pasos(170);foto('choco3');j.pasos(420);print([*E("[...__milo.his.fase.hall]")],E("!!__milo.his.bloqueo"))
huele(-1.35,-.52,-1.8);print('escena',E("__milo.his.fase.esc?.id"));j.pasos(110);foto('bolso1');j.pasos(190);foto('bolso2');j.pasos(340)
huele(1.95,.55,2.0);print('nariz',j.g.inner_text('#nariz'),E("__milo.his.fase.esc?.id||''"),'gag',E("JSON.stringify(__milo.his.fase.g)"));j.pasos(160)
p=E("(()=>{const p=__milo.mundo.pelota.position;p.set(.3,.042,.6);__milo.mundo.vp.set(0,0,0);return [p.x,p.z]})()");huele(p[0]-.45,p[1],math.pi/2);print('escena',E("__milo.his.fase.esc?.id"),j.g.inner_text('#nariz'));j.pasos(150);foto('esc1');j.pasos(230);foto('esc2');j.pasos(400);print(paso(),[*E("[...__milo.his.fase.hall]")]);j.pasos(200);print(paso());foto('llama')
if ent=='sorpresa':ve(1.7,1.9,0);tec('KeyC',1);tec('KeyQ',1);j.pasos(110);print(paso());j.pasos(60);foto('s1');tec('KeyC',0);tec('KeyQ',0);j.pasos(60);foto('s2');j.pasos(170);foto('s3');j.pasos(330)
else:
    ve(1.6,1.0,.05);E("__milo.pon({yaw:.05});0");tec('ShiftLeft',1);tec('KeyW',1);j.pasos(60);tec('KeyW',0);tec('ShiftLeft',0);print(paso());j.pasos(50);foto('s1');j.pasos(70);foto('s2');j.pasos(150);foto('s3');j.pasos(260)
print(paso());j.pasos(300);foto('canta');j.pasos(700);print(paso(),E("!!__milo.his.bloqueo"));j.pasos(60);foto('velas');E("__milo.his.ladrar();0");j.pasos(40);foto('sopla');j.g.wait_for_timeout(3400);j.pasos(20);ve(1.55,5.0,.9);print(paso());tec('KeyF',1);j.pasos(40);tec('KeyF',0);print(paso());j.pasos(200);foto('panuelo');j.pasos(260);print(paso())
ve(.85,4.95,-.95);tec('KeyE',1);j.pasos(60);tec('KeyE',0);print('lleva',E("!!__milo.his.fase.lleva"));ve(.1,4.4);j.pasos(260);print(paso());foto('comparte');j.pasos(190);print(paso());ve(1.75,5.3,.7);j.pasos(5);print(paso());j.pasos(700);foto('abrazo');j.pasos(740);print(paso())
ve(1.2,4.6,0);tec('KeyC',1);tec('KeyQ',1);j.pasos(130);j.g.wait_for_timeout(400);foto('foto');j.pasos(130);tec('KeyC',0);tec('KeyQ',0);print(paso());j.js('for(let i=0;i<50;i++)__milo.render();');j.pasos(200);j.g.wait_for_timeout(800);foto('duerme');j.pasos(260);j.g.wait_for_timeout(5000);foto('fin');print(j.g.inner_text('#fin').replace('\n',' | '));j.g.click('#fin-seguir');j.g.wait_for_timeout(1500);print(paso());j.js('for(let i=0;i<40;i++)__milo.render();');j.pasos(60);foto('libre');ve(-1.2,.7,-1.2);j.pasos(120);tec('KeyE',1);j.pasos(80);tec('KeyE',0);print('noche',E("__milo.his.fase.esc?.id"));j.pasos(240);foto('cancion')
print(j.err[1:8],E("localStorage['milo.fiesta']+' '+localStorage['milo.avance']"));j.fin();w=390 if tac else 500;os.system("cd /tmp;ffmpeg -v error -y "+' '.join(f'-i fi_{n}.png' for n in F)+" -filter_complex \""+''.join(f'[{i}]scale={260 if tac else 500}:-1[a{i}];' for i in range(len(F)))+''.join(f'[a{i}]' for i in range(len(F)))+f"xstack=inputs={len(F)}:fill=black:layout="+'|'.join(f"{(i%(8 if tac else 4))*(260 if tac else 500)}_{(i//(8 if tac else 4))*(563 if tac else 310)}" for i in range(len(F)))+"\" fiesta.png")
