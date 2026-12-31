"""Video vertical de la noche de Año Nuevo, por tramos. python3 video_anio.py portada|juego|final"""
import sys,os,shutil;sys.path.insert(0,'/home/claude/milo-juego/pruebas')
from base import J
q=sys.argv[1];D=f'/tmp/vny_{q}';shutil.rmtree(D,ignore_errors=True);os.makedirs(D);F=20;n=0
j=J(450,800,url=None)
def cap():
    global n
    j.g.screenshot(path=f'{D}/{n:04d}.jpg',type='jpeg',quality=93);n+=1
def graba(s,antes=''):
    for _ in range(int(s*F)):
        j.js(f"(()=>{{{antes};__milo.paso({1/F});__milo.render();document.getAnimations().forEach(a=>{{if(a.playState==='running'||a.playState==='paused'){{a.pause();a.currentTime=(+a.currentTime||0)+{1000/F}}}}})}})()");cap()
if q=='portada':
    j.g.goto(j.g.url+'?fiesta=2027');j.g.wait_for_selector('#brillante',timeout=120000);j.js("document.getAnimations().forEach(a=>a.pause());0")
    j.js("window.B=document.getElementById('brillante').cloneNode(true);document.getElementById('brillante').style.visibility='hidden';B.id='brillante';B.style.visibility='visible';document.body.append(B);0")
    for i in range(int(4.2*F)):
        t=i/F;u=min(1,t/2.6);u=u*u*(3-2*u)
        j.js(f"(()=>{{document.getAnimations().forEach(a=>a.currentTime=(+a.currentTime||0)+{1000/F});const u={u},t={t};B.style.transform=`translate(${{380-(380-205)*u+Math.sin(t*2)*12}}px,${{60+70*u+Math.sin(t*3)*9}}px)`;if(t>3.6)B.style.opacity=1;}})()");cap()
else:
    j.g.click('#jugar');j.g.evaluate("()=>__milo.entraAnio(2027)")
    if q=='juego':
        j.pasos(12,1/30);graba(8.4)
        j.js("(()=>{const F=__milo.his.fase;__milo.his.cola=[];let i=0;while(__milo.his.paso==='f-anio0'&&i++<300)__milo.paso(1/30);window.VA=(p,v)=>{const m=__milo.milo,F=__milo.his.fase,d=Math.atan2(p.x-m.pos.x,p.z-m.pos.z);let a=((d-m.rumbo+9.42478)%6.28318)-3.14159;m.rumbo+=Math.max(-3.6,Math.min(3.6,a*6))/20;const u=v*Math.max(.25,1-Math.abs(a));m.vel=u;m.pos.x+=Math.sin(m.rumbo)*u/20;m.pos.z+=Math.cos(m.rumbo)*u/20};window.MV=__milo.ctl.leer;})()")
        # se mueve de verdad, con la palanca, para que la cámara y las patas sean las del juego
        j.js("window.IR=p=>{const m=__milo.milo,a=Math.atan2(p.x-m.pos.x,p.z-m.pos.z)-__milo.yaw(),c=__milo.ctl,o=MV.call(c);c.leer=()=>Object.assign(MV.call(c),{x:-Math.sin(a),y:Math.cos(a),corre:window.CO})};0")
        graba(4.6,"const F=__milo.his.fase;IR(F.lleva?F.guia.p:F.maleta.position)")
        j.js("(()=>{const F=__milo.his.fase;F.lleva=false;F.sueltaMaleta(3.0,5.1,1);__milo.his.cola=[];for(const w of F.velas){w.q.m=1;w.r.m=.7}F.n.luces[1].m=1.6;F.n.act.value=.22;__milo.milo.pos.set(1.9,0,4.4);__milo.milo.rumbo=-1.7;__milo.pon({yaw:-1.5});F.ir('f-anio4');F.t=4.7;for(let i=0;i<30;i++)__milo.paso(1/30);window.CO=1})()")
        graba(8.5,"const F=__milo.his.fase;IR(F.guia.p)")
    else:
        j.js("(()=>{const F=__milo.his.fase;__milo.his.cola=[];document.getElementById('dialogo').classList.remove('on');for(const w of F.velas){w.q.m=1;w.r.m=.7}F.n.luces[1].m=1.9;for(let i=0;i<12;i++)F.enciende(i);F.ir('f-anio5');F.fotoC=null;F.panel=()=>{};for(let i=0;i<26;i++)__milo.paso(1/30)})()");j.g.wait_for_timeout(900);j.js("__milo.his.ocio;0")
        graba(21.4)
print(q,n,j.err[:2]);j.fin()
