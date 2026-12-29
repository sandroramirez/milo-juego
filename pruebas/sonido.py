"""Mide el sonido sin escucharlo: genera cada efecto y cada música fuera de línea y analiza volumen, picos, espectro y repetición.
Uso: python3 sonido.py [carpeta de salida]"""
from base import J
import base64,sys,os,json,random,numpy as np,soundfile as sf,pyloudnorm as pyln
from scipy.signal import welch
OUT=sys.argv[1] if len(sys.argv)>1 else '/tmp/audio';os.makedirs(OUT,exist_ok=True)
R="""async([seg,tema,capa,fuera,ev,mus,amb])=>{const M=await import('/src/sonido.js');const SR=44100,O=new OfflineAudioContext(2,SR*seg,SR);const A0=window.AudioContext;window.AudioContext=function(){return O};O.resume=()=>Promise.resolve();const s=new M.Sonido();const si=window.setInterval;window.setInterval=()=>0;s.iniciar();window.setInterval=si;window.AudioContext=A0;s.tema=tema;s.capa=capa;if(!mus)s.mus.gain.value=0;const E=ev.map(([t,f,a])=>({t,f,a}));for(let t=0;t<seg;t+=.0581){const T=Math.ceil(t*SR/128)*128/SR;if(T>=seg)break;O.suspend(T).then(()=>{if(amb&&s.oye)s.oye({x:0,y:0,z:0},0,fuera,null);if(mus)s.agenda();for(const e of E)if(!e.h&&e.t<=O.currentTime+.001){e.h=1;s[e.f](...e.a)}const p=O.__r||OfflineAudioContext.prototype.resume;p.call(O)})}
const b=await O.startRendering();const L=b.getChannelData(0),D=b.getChannelData(1),o=new Float32Array(L.length*2);for(let i=0;i<L.length;i++){o[2*i]=L[i];o[2*i+1]=D[i]}const u=new Uint8Array(o.buffer);let z='';for(let i=0;i<u.length;i+=32768)z+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(z)}"""
j=J(300,200);j.js("(()=>{let s=9;Math.random=()=>(s=s*16807%2147483647)/2147483647})()")
def hace(n,seg,tema='jardin',capa=0,fuera=1,ev=(),mus=False,amb=False):
    a=np.frombuffer(base64.b64decode(j.g.evaluate(R,[seg,tema,capa,fuera,list(ev),mus,amb])),np.float32).reshape(-1,2);sf.write(f'{OUT}/{n}.wav',a,44100);return a
BA=((20,120),(120,300),(300,1000),(1000,3000),(3000,7000),(7000,16000))
def mide(a):
    m=pyln.Meter(44100,block_size=.1 if len(a)<44100*3 else .4);x=np.abs(a).max();L=m.integrated_loudness(a.astype(float)) if x>1e-5 else -99;f,p=welch(a.mean(1),44100,nperseg=8192);t=p.sum()+1e-20;b=[100*p[(f>=q)&(f<w)].sum()/t for q,w in BA];c=(f*p).sum()/t
    # volumen máximo en 100 ms: lo que se percibe en un efecto corto
    n=4410;e=np.sqrt(np.convolve((a**2).mean(1),np.ones(n)/n,'same'));return dict(LUFS=round(float(L),1),pico=round(20*np.log10(x+1e-9),1),rms100=round(20*np.log10(e.max()+1e-9),1),centro=int(c),bandas=[round(v) for v in b])
P={'x':0,'z':-1.2};res={}
fx=dict(ladrido=[1],ladrido_hermano=[1,P,True],clic=[2],pata=[1],pata_hermano=[1,P,True],olfateo=[],crujido=[],golpe=[1],puerta=[],voz=[8,1],voz_nina=[8,1.75],exito=[],trino=[1],ronquido=[P],grunido=[P],cavar=[P],roce=[P],chirrido=[],arrastre=[P],brote=[],foto=[],salto=[False],boing=[],brinco=[],madera=[],tobogan=[],arena=[P],chapuzon=[P],cua=[P,False],pio=[P,True],palmada=[],cambio=[1])
OB=dict(ladrido=-15,clic=-22,pata=-31,olfateo=-26,crujido=-24,golpe=-24,puerta=-22,voz=-19,exito=-17,trino=-33,ronquido=-27,grunido=-24,cavar=-25,roce=-28,chirrido=-27,arrastre=-21,brote=-20,foto=-20,salto=-26,boing=-18,brinco=-25,madera=-22,tobogan=-23,arena=-22,chapuzon=-21,cua=-23,palmada=-18,cambio=-22)
AL={'ladrido_hermano':'ladrido','pata_hermano':'pata','voz_nina':'voz','pio':'cua'}
print('EFECTOS'.ljust(18),'pico  rms100 centro  %20-120 120-300 300-1k 1-3k 3-7k 7k+')
for n,a in fx.items():
    r=res[n]=mide(hace('fx_'+n,5 if n=='brote' else 2.5,ev=[[.1,AL.get(n,n),a]]));print(n.ljust(18),r['pico'],r['rms100'],r['centro'],r['bandas'])
from scipy.signal import butter,sosfilt
print('AJUSTE (dB que faltan para el objetivo; caida en parlante de celular)')
aj={}
for n in OB:
    a,_=sf.read(f'{OUT}/fx_{n}.wav');q=mide(sosfilt(butter(4,400,'hp',fs=44100,output='sos'),a,axis=0));aj[n]=round(OB[n]-res[n]['rms100'],1);print(' ',n.ljust(10),aj[n],'celular',round(q['rms100']-res[n]['rms100'],1))
json.dump(aj,open(f'{OUT}/ajuste.json','w'));
if len(sys.argv)>2:j.fin();sys.exit()
print('MUSICA')
for t in('casa','jardin','parque'):
    for c in(0,2,4,5):
        s=45 if c>3 else 20;a=hace(f'mus_{t}_{c}',s,t,c,mus=True);r=res[f'mus_{t}_{c}']=mide(a);print(t,c,r)
for f in(0,1):r=res[f'amb_{f}']=mide(hace(f'amb_{f}',12,fuera=f,amb=True));print('ambiente',['casa','fuera'][f],r)
a=hace('mezcla',30,'parque',4,ev=[[2,'ladrido',[1]],[4,'voz',[10,1]],[6,'ladrido',[1,P,True]],[8,'exito',[]],[10,'boing',[]],[12,'cua',[P,False]],[14,'chapuzon',[P]],[16,'crujido',[]],[18,'ladrido',[1]],[18.02,'exito',[]],[18.05,'golpe',[1]]]+[[20+i*.13,'pata',[1]] for i in range(40)],mus=True,amb=True);print('mezcla',mide(a))
json.dump(res,default=float,fp=open(f'{OUT}/medidas.json','w'));print([e for e in j.err if 'ERR_F' not in e][:4]);j.fin()
