"""¿Quién fue?: juega un caso entero caminando. caso.py historia culpable nivel [ancho alto]"""
from base import J
import sys,os,subprocess
hi,q,nv=sys.argv[1:4];w,h=(int(sys.argv[4]),int(sys.argv[5])) if len(sys.argv)>5 else (390,780);V=hi[0]+q[0]+nv+('v' if h>w else 'h')
dia=subprocess.check_output(['node','--experimental-default-type=module','--input-type=module','-e',f"import {{casoDelDia,diaN,fechaDe}} from '{os.path.abspath('../src/casos.js')}';let n=diaN(new Date(2027,0,2));for(;;n++){{const c=casoDelDia(n);if(c.historia==='{hi}'&&c.culpable==='{q}'&&c.nivel==={nv})break}}const f=fechaDe(n);console.log(f.getFullYear()+'-'+String(f.getMonth()+1).padStart(2,0)+'-'+String(f.getDate()).padStart(2,0))"],text=True,stderr=subprocess.DEVNULL).strip()
P=int(os.environ.get('PUERTO','8123'));j=J(w,h,True);g=j.g;E=j.js;fs=[]
g.goto(f'http://localhost:{P}/index.html?caso=1&dia={dia}');g.wait_for_selector('#caso',timeout=120000);g.wait_for_selector('#jugar:not([hidden])',timeout=120000);g.screenshot(path=f'/tmp/cs_{V}_0portada.png');fs.append('0portada')
g.click('#caso');g.wait_for_function("()=>__milo.his.fase&&document.body.classList.contains('jugando')",timeout=170000)
B=open('parque.py').read();B=B[B.index('window.B='):B.index('est(){')]+'};0';E(B);E("window.__T=0;const p=__milo.paso;__milo.paso=d=>{__T++;return p(d)};0")
def F(n):
    E('__milo.render()');g.screenshot(path=f'/tmp/cs_{V}_{n}.png');fs.append(n);g.wait_for_timeout(50)
def di(*a):print(*a,flush=True)
paso=lambda:E("__milo.his.paso")
txt=lambda:E("document.getElementById('d-quien').textContent+': '+document.getElementById('d-texto').textContent")
def hasta(t,clave='__milo.his.fase.t'):E(f"(()=>{{let n=0;while({clave}<{t}&&n++<2400)__milo.paso(1/60)}})()")
# camina; si algo estorba, rodea por un punto intermedio
def ve(x,z,r=.35):
    VIA=[(-4.3,53.2),(-5.0,56.2),(-2.6,57.6),(.9,57.7),(-7.6,51.3),(-2.2,53.6)] if hi in('cometa','picnic') else [(2.9,7.4),(2.4,4.6),(.6,5.9),(-.9,6.3),(1.6,9.2),(-.9,8.6)] if hi in('sabana','chocolate','puerta') else [(.3,.9),(.15,-.5),(1.3,1.2)]
    for k in range(6):
        s=E(f"B.ir({x},{z},{r},{1 if hi in('cometa','picnic') else .8},{600 if hi in('cometa','picnic') else 240})")
        if 'ATASCO' not in s:return s
        p=E("[__milo.milo.pos.x,__milo.milo.pos.z]");v=sorted(VIA,key=lambda a:((a[0]-p[0])**2+(a[1]-p[1])**2)**.5*.6+((a[0]-x)**2+(a[1]-z)**2)**.5)[k%3];E(f"B.ir({v[0]},{v[1]},.35,.8,300)")
    return 'NO LLEGA '+s
def ladra():E("B.espera(24);__milo.ctl.alLadrar();B.espera(20);0");return txt()
PU=E("(()=>{const f=__milo.his.fase,n=f.ninos;return {tyrion:[f.plano.ty[0].x,f.plano.ty[0].z],lucia:[n.lucia.pos.x,n.lucia.pos.z],mateo:[n.mateo.pos.x,n.mateo.pos.z],milo:[f.plano.milo.x,f.plano.milo.z]}})()")
di(dia,E("JSON.stringify(__milo.his.fase.caso)"))
for t in(2.4,5.8,8.8,13):hasta(t);F(f'1intro{t}')
E("B.hasta('f-caso',1200)");E("B.espera(70);0")
for k in('milo','mateo','lucia','tyrion'):di(k,ve(*PU[k],{'milo':.62,'tyrion':1.0}.get(k,.85)),ladra())
g.click('#sosp button:nth-child(4)');F('2libreta')
n=E("__milo.his.fase.nRec")
for i in range(n):
    f=E(f"(()=>{{const f=__milo.his.fase.fu[{i}];return [f.o.x,f.o.z,f.quien||'-',!!f.q?.viejo]}})()");s=ve(f[0],f[1],.48)
    E("B.post({abajo:1});B.espera(50);0");F(f'3{i}a') if i==1 else 0
    if hi in('sabana','chocolate','puerta') and i:E("B.post({abajo:1,pata:1});B.espera(60);0");F(f'3{i}b') if i==1 else 0;E("B.espera(70);B.post({abajo:1});B.espera(50);0")
    if hi in('cometa','picnic') and i:E("B.post({arriba:1});B.espera(50);0");F(f'3{i}b') if i==1 else 0;E("B.espera(60);B.post({abajo:1});B.espera(50);0")
    di('recuerdo',i,f[2:],s,E("__milo.his.fase.esc?.id||'NADA'"));E("B.post();0")
    for t in((2.0,4.0,6.0) if i==0 else (2.4,5.4)):hasta(t,'(__milo.his.fase.esc||{t:99}).t');F(f'4{i}{t}')
    E("B.hasta(()=>!__milo.his.fase.esc,900)");E("B.espera(40);0")
di(paso());E("B.espera(200);0");F('5acusa')
malo=[k for k in('mateo','lucia','tyrion') if k!=q][0]
di('mal',malo,ve(*PU[malo],.85 if malo!='tyrion' else 1.0),ladra(),'|',ladra(),paso());E("B.espera(230);0");di('ayuda',txt())
di('bien',ve(*PU[q],.85 if q!='tyrion' else 1.0),ladra());E("__milo.ctl.alLadrar();B.espera(5);0");di(paso())
if paso()=='f-caso-hilo':
    for z in range(40):
        E("B.hasta(()=>__milo.his.paso!=='f-caso-hilo',45,()=>{const f=__milo.his.fase,p=f.tiene?{x:-6.4,z:52.6}:f.car.position;B.dir(p.x,p.z,1)})");F(f'54hilo{z:02d}') if z<12 else 0
        if z%3==0:di('hilo',E("[__milo.his.fase.tiene,+__milo.his.fase.t.toFixed(1)]"))
        if paso()!='f-caso-hilo':break
    E("B.quieto();0")
if paso()=='f-caso-baile':
    n=0
    for z in range(400):
        if paso()!='f-caso-baile':break
        fs_=E("(()=>{const f=__milo.his.fase;return [f.fas,f.ron,f.iB,f.sec[f.ron][f.iB]||'',+f.t.toFixed(1)]})()")
        if fs_[0]=='tu':
            k=fs_[3]
            if not n and fs_[2]==1:k='pata' if k!='pata' else 'arriba';di('a proposito mal',k)
            E("B.post({%s:1});B.espera(22);0"%k)
            if n<9:F(f'54baile{n}')
            n+=1;E("B.post();B.espera(16);0")
            if z<3 or n%3==0:di('baile',fs_)
        else:
            E("B.espera(24);0")
            if fs_[0]=='mira' and fs_[2]>=0 and z<30:F(f'53mira{fs_[1]}{fs_[2]}')
if paso()=='f-caso-migas':
    for z in range(40):
        E("B.hasta(()=>__milo.his.paso!=='f-caso-migas',60,()=>{const p=__milo.his.fase.sig_;B.dir(p.x,p.z,1)})");F(f'54migas{z:02d}') if z<10 else 0
        if paso()!='f-caso-migas':break
        di('migas',E("(()=>{const f=__milo.his.fase;return [+f.t.toFixed(1),f.pr,f.nM,'comidas',f.nC,'hueco',f.hueco]})()"))
        if z==3:E("B.quieto();__milo.ctl.alLadrar();0")
    E("B.quieto();0")
if paso()=='f-caso-busca':
    E("B.espera(200);0");F('54busca0');E("B.espera(200);0")
    for i in range(3):
        f=E("(()=>{const m=__milo.milo.pos,l=__milo.his.fase.sale.filter(f=>f.t<0).sort((a,b)=>Math.hypot(a.p.x-m.x,a.p.z-m.z)-Math.hypot(b.p.x-m.x,b.p.z-m.z))[0];return [l.p.x,l.p.z,l.n]})()")
        s=ve(f[0],f[1],.46);F(f'54busca{i+1}');E("B.post({abajo:1});0")
        for z in range(10):
            E(f"B.dir({f[0]},{f[1]},.35);B.espera(14);B.quieto();0")
            if E("__milo.his.fase.sale.find(f=>f.n==='%s').t>=0"%f[2]):break
        di('juguete',f,s,z,E("document.getElementById('termo').textContent"),E("+__milo.his.fase.t.toFixed(1)"));E("B.espera(20);0");F(f'54hallo{i}');E("B.post();B.espera(20);0")
    di(E("B.hasta('f-caso-fin',400)"))
if paso()=='f-caso-huye':
    for z in range(36):
        r=E("window.TORPE=%s;B.hasta('f-caso-fin',%d,()=>{const f=__milo.his.fase,p=f.pos_,m=__milo.milo.pos,C=f.fa_===1&&p.x<.35?{x:-2.5,z:6.6,r:.62}:{x:1.15,z:7.7,r:1.12};let x=p.x,z=p.z;if(window.TORPE){const c=window.COLA=window.COLA||[];c.push([x,z]);if(c.length>24)c.shift();B.dir(c[0][0],c[0][1],.93);return}const A=Math.atan2(m.x-C.x,m.z-C.z),d=Math.hypot(p.x-m.x,p.z-m.z);if(d>.9){let w=Math.atan2(p.x-C.x,p.z-C.z)-A;w=Math.atan2(Math.sin(w),Math.cos(w));const a=A+Math.sign(w)*Math.min(Math.abs(w),.7);if(Math.hypot(m.x-C.x,m.z-C.z)<2.6){x=C.x+Math.sin(a)*C.r;z=C.z+Math.cos(a)*C.r}}B.dir(x,z,1)})"%("true" if os.environ.get("TORPE") else "false",150));F(f'55huye{z:02d}') if z<6 else 0;di(r,E("[__milo.his.fase.toques,+__milo.his.fase.t.toFixed(1),+__milo.milo.vel.toFixed(2)]"))
        if paso()=='f-caso-fin':break
    E("B.quieto();0")
for t in(2.2,5,8.4,11.4,14,18,23.6):hasta(t);F(f'6fin{t}')
hasta(24.8);g.wait_for_timeout(2500);hasta(26);g.wait_for_timeout(700);F('7panel');di('segundos',E("Math.round(__T/60)"),E("document.querySelector('.caso p')?.textContent"))
g.click('[data-a=otra]');E("B.hasta('f-caso',1200);B.espera(60);0");di('repite',paso());di([e for e in j.err if 'ERR_FAILED' not in e][:4]);j.fin()
c=7;n=len(fs);W=300 if h>w else 560;H=round(h/w*W);os.system("cd /tmp;ffmpeg -v error -y "+' '.join(f'-i cs_{V}_{x}.png' for x in fs)+' -filter_complex "'+''.join(f'[{i}]scale={W}:{H}[a{i}];' for i in range(n))+''.join(f'[a{i}]' for i in range(n))+f'xstack=inputs={n}:fill=black:layout='+'|'.join(f'{i%c*W}_{i//c*H}' for i in range(n))+f'" cs_{V}.png')
