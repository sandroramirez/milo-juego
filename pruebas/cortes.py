"""¿Se corta la música si el celular va atascado? Graba la salida real mientras se congela el juego a propósito y cuenta los silencios.
Uso: python3 cortes.py [carpeta del juego]"""
import base,sys,numpy as np,base64
if len(sys.argv)>1:base.W=sys.argv[1]
j=base.J(300,200)
r=j.g.evaluate("""async()=>{const M=await import('/src/sonido.js');const s=new M.Sonido();s.tema='parque';s.capa=1;s.iniciar();const c=s.ctx;await c.resume();
const w=URL.createObjectURL(new Blob([`registerProcessor('g',class extends AudioWorkletProcessor{constructor(){super();this.b=[];this.port.onmessage=()=>this.port.postMessage(this.b)}process(i){const x=i[0][0];let m=0;if(x)for(const v of x)m+=v*v;this.b.push(m/128);return true}})`],{type:'text/javascript'}));
await c.audioWorklet.addModule(w);const g=new AudioWorkletNode(c,'g');s.mus.connect(g);g.connect(c.createGain()).connect(c.destination);const t0=performance.now(),z=ms=>{const e=performance.now()+ms;while(performance.now()<e);};
await new Promise(ok=>{const f=()=>{const t=(performance.now()-t0)/1000;if(t>70)return ok();if(t>12)s.capa=2;if(t>30)s.capa=3;if(t>45){s.capa=4}if(t>4)z(Math.random()<.12?1300:260);setTimeout(f,20)};f()});
const b=await new Promise(ok=>{g.port.onmessage=e=>ok(e.data);g.port.postMessage(1)});return {b:b.map(v=>+v.toExponential(2)),sr:c.sampleRate,d:s.directo||false}}""")
a=np.array(r['b']);n=int(r['sr']/128*.05);e=np.sqrt(np.convolve(a,np.ones(n)/n,'same')[::n]);db=20*np.log10(e+1e-7);q=db<-52;i=0;C=[]
while i<len(q):
    k=i
    while k<len(q) and q[k]:k+=1
    if k-i>=6 and i*.05>1:C.append((round(i*.05,1),round((k-i)*.05,2)))
    i=max(k,i+1)
print('dura',round(len(a)*128/r['sr'],1),'s  directo',r['d'],' silencios de más de 0,3 s:',len(C),C[:12],'suman',round(sum(x[1] for x in C),1));print('volumen por tramo de 5 s',[round(float(20*np.log10(np.sqrt((e[x:x+100]**2).mean())+1e-7)),1) for x in range(0,len(e)-50,100)]);print(j.err[1:4]);j.fin()
