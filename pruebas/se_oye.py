"""Comprueba si cada efecto asoma por encima de la música y el ambiente (banda por banda, 100 ms).  Uso: python3 se_oye.py carpeta [carpeta...]"""
import sys,numpy as np,soundfile as sf
from scipy.signal import butter,sosfilt
F=[200*2**(i/3) for i in range(18)];S=[butter(3,(f/2**(1/6),f*2**(1/6)),'bp',fs=44100,output='sos') for f in F]
def b(y):
    n=4410;return np.array([[np.sqrt((z[i:i+n]**2).mean())+1e-9 for i in range(0,len(z)-n,n)] for z in (sosfilt(s,y) for s in S)])
N='ladrido ladrido_hermano pata voz voz_nina olfateo crujido golpe clic exito cua pio chapuzon boing madera tobogan cavar trino'.split();T={}
D={'voz':.42,'voz_nina':.42,'ladrido':.6,'ladrido_hermano':.6,'exito':.55}
for d in sys.argv[1:]:
    r=lambda n:sf.read(f'{d}/{n}.wav')[0].mean(1);m=r('mus_parque_4');a=r('amb_1');L=min(len(m),len(a));fo=np.median(b(m[:L]+a[:L]),1);nuevo=d==sys.argv[-1] and len(sys.argv)>2
    for n in N:e=b(r('fx_'+n)).max(1);T.setdefault(n,[]).append(20*np.log10((e/(fo*(D.get(n,1) if nuevo else 1))).max()))
for n in N:print(n.ljust(16),*[f'{v:6.1f} dB'+(' (tapado)' if v<3 else '') for v in T[n]])
