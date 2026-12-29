"""Texturas del perro: por cada punto de la piel calcula color, relieve de pelo en la dirección del peinado, pliegues y poros."""
import numpy as np,cv2
from scipy.ndimage import distance_transform_edt
def _h(i,j,k):
    n=(i*73856093^j*19349663^k*83492791)&0xffffffff;n=(n^(n>>13))*1274126177&0xffffffff;return ((n^(n>>16))&0xffff).astype(np.float32)/65535
def ruido(P):
    """ruido suave de -1 a 1"""
    P=P.astype(np.float32);I=np.floor(P).astype(np.int64);f=P-I;f=f*f*(3-2*f);r=0
    for a in(0,1):
        for b in(0,1):
            for c in(0,1):r=r+_h(I[:,0]+a,I[:,1]+b,I[:,2]+c)*(f[:,0] if a else 1-f[:,0])*(f[:,1] if b else 1-f[:,1])*(f[:,2] if c else 1-f[:,2])
    return r*2-1
def granos(P,F):
    """poros: celdas redondeadas de 0 a 1"""
    Q=P*F;I=np.floor(Q).astype(np.int64);m=np.full(len(P),9.,np.float32)
    for a in(-1,0,1):
        for b in(-1,0,1):
            for c in(-1,0,1):
                J=I+(a,b,c);o=np.stack([_h(J[:,0]+7*q,J[:,1]+3*q,J[:,2]+q) for q in(1,2,3)],1);m=np.minimum(m,((J+o-Q)**2).sum(1))
    return np.clip(1.1-np.sqrt(m),0,1)
def pliegues(P,L,j):
    """arrugas: zona, dirección que las cruza, separación, hondura y tamaño de la zona"""
    r=np.zeros(len(P),np.float32);A=P.copy();A[:,0]=np.abs(A[:,0])
    for c,d,s,h,t in L:
        d=np.array(d,float);d/=np.linalg.norm(d);q=A-np.array(c);w=np.exp(-((q/np.array(t))**2).sum(1)*1.6)
        if w.max()<.02:continue
        u=q@d/s+ruido(P*28)*.42+ruido(P*70)*.12;v=np.abs((u%1)-.5)*2;r-=h*w*np.exp(-(v/.30)**2)*(.6+.4*ruido(P*20+5))
    return r
def peine(N,P,E):
    """hacia dónde está peinado el pelo; igual que en src/pelaje.js"""
    st=lambda a,b,x:np.clip((x-a)/(b-a),0,1)**2*(3-2*np.clip((x-a)/(b-a),0,1));z=P[:,2]
    d=np.stack([np.zeros(len(P)),-1.+1.7*st(.10*E,.05*E,z),-.55-.6*st(.12*E,.05*E,z)],1);h=P[:,1]>(.40 if E>1 else .255);d[h]=(0,-1,.25);d-=N*(d*N).sum(1)[:,None];return d/(np.linalg.norm(d,axis=1)[:,None]+1e-6)
class D: ruido=staticmethod(ruido);granos=staticmethod(granos);pliegues=staticmethod(pliegues)
def rasteriza(V,Nv,F,UV,R,Ao=None):
    """posición, normal y tangentes de cada punto de la textura"""
    Pm=np.zeros((R,R,3),np.float32);Nm=np.zeros((R,R,3),np.float32);Tm=np.zeros((R,R,3),np.float32);Bm=np.zeros((R,R,3),np.float32);ok=np.zeros((R,R),bool);Am=np.ones((R,R),np.float32)
    for t in range(len(F)):
        u=UV[t]*R-.5;x0,y0=np.floor(u.min(0)-1).astype(int);x1,y1=np.ceil(u.max(0)+1).astype(int);x0,y0=max(x0,0),max(y0,0);x1,y1=min(x1,R-1),min(y1,R-1)
        a,b,c=u;e=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])
        if abs(e)<1e-9:continue
        X,Y=np.meshgrid(np.arange(x0,x1+1),np.arange(y0,y1+1));w1=((X-a[0])*(c[1]-a[1])-(c[0]-a[0])*(Y-a[1]))/e;w2=((b[0]-a[0])*(Y-a[1])-(X-a[0])*(b[1]-a[1]))/e;w0=1-w1-w2;to=.75/np.sqrt(abs(e)+1);m=(w0>-to)&(w1>-to)&(w2>-to)
        if not m.any():continue
        W=np.stack([w0[m],w1[m],w2[m]],1);yy,xx=Y[m],X[m];p=V[F[t]];Pm[yy,xx]=W@p;Nm[yy,xx]=W@Nv[t]
        if Ao is not None:Am[yy,xx]=W@Ao[F[t]]
        d1,d2=p[1]-p[0],p[2]-p[0];q1,q2=UV[t][1]-UV[t][0],UV[t][2]-UV[t][0];T=(d1*q2[1]-d2*q1[1])/(e+1e-12);B=(d2*q1[0]-d1*q2[0])/(e+1e-12);s=1 if e>0 else -1
        Tm[yy,xx]=T/(np.linalg.norm(T)+1e-12);Bm[yy,xx]=B/(np.linalg.norm(B)+1e-12);ok[yy,xx]=True
    return Pm,Nm,Tm,Bm,ok,Am
def rellena(I,ok):
    k=distance_transform_edt(~ok,return_distances=False,return_indices=True);return I[k[0],k[1]]
def pinta(V,Nv,F,UV,R,coat,part,PELO,E,ao=None,peina=None):
    Av=None
    if ao is not None: # la oclusión se promedia por vértice: así no marca las costuras del mapa
        r_=ao.shape[0];cen=UV.mean(1,keepdims=True);q=np.clip((UV+(cen-UV)*.18)*r_,0,r_-1).astype(int);s_=np.zeros(len(V));n_=np.zeros(len(V));np.add.at(s_,F.ravel(),ao[q[...,1],q[...,0]].ravel());np.add.at(n_,F.ravel(),1);Av=(s_/np.maximum(n_,1)).astype(np.float32)
    Pm,Nm,Tm,Bm,ok,Am=rasteriza(V,Nv,F,UV,R,Av);P=Pm[ok];N=Nm[ok];N/=np.linalg.norm(N,axis=1)[:,None]+1e-9;T,B=Tm[ok],Bm[ok];C=peina(P,N) if peina else peine(N,P,E);w=PELO['ancho']
    def hebra(Q):
        s=0;n=9
        for i in range(n):s=s+ruido((Q+C*((i-n//2)/n*PELO['largo']))/w)*(1-abs(i-n//2)/n)
        return s/3.1
    h0=hebra(P);col,fur,al=coat(P,N,part,D);h0=h0+.55*ruido((P+C*.002)/(w*3.2))*0
    def alto(Q):
        s=hebra(Q);return s*PELO['alto']*fur
    e=w*.6;g=[]
    for A in(T,B):g.append((alto(P+A*e)-alto(P-A*e))/(2*e)+(coat(P+A*e*1.5,N,part,D)[2]-coat(P-A*e*1.5,N,part,D)[2])/(3*e))
    n=np.stack([-g[0],-g[1],np.ones(len(P))],1);n/=np.linalg.norm(n,axis=1)[:,None]
    mec=ruido(P/(w*9))*.10;tono=1+PELO['contraste']*fur*np.clip(h0*1.1,-.75,.9)*.8+mec*fur;hondo=np.clip(1+al*420,.55,1.05);col=col*(tono*hondo)[:,None]
    if ao is not None:col=col*(.38+.62*np.clip(Am[ok]*1.15,0,1))[:,None]
    cm=np.zeros((R,R,3),np.float32);nm=np.zeros((R,R,3),np.float32);cm[ok]=np.clip(col,0,1);nm[ok]=n*.5+.5;return rellena(cm,ok),rellena(nm,ok)
def iris(R,cs):
    y,x=np.mgrid[0:R,0:R]/(R-1)*2-1;r=np.hypot(x,y);a=np.arctan2(y,x);A=np.stack([np.cos(a)*7,np.sin(a)*7,r*2.2],-1).reshape(-1,3);f=(ruido(A*3)*.6+ruido(A*8+3)*.4).reshape(R,R)
    st=lambda p,q,v:np.clip((v-p)/(q-p),0,1);L=lambda c:np.array([((v/255+.055)/1.055)**2.4 for v in c]);c1,c2,c3=map(L,cs);k=st(.50,.92,r)[...,None];c=c3*(1-st(.46,.62,r)[...,None])+c1*st(.46,.62,r)[...,None];c=c*(1-k)+c2*k;c*=(1+.42*f)[...,None]
    c=c*(1-st(.86,.97,r)[...,None])+L((22,13,10))*st(.86,.97,r)[...,None];b=.47+.012*np.sin(a*9);c*=st(b-.02,b+.03,r)[...,None]*.985+.015;e=st(.99,1.02,r)[...,None];return np.clip(c*(1-e)+L((176,146,128))*e,0,1).astype(np.float32)

def ojo_humano(R,c1,c2,ang=1.35,ir=.60):
    """iris con fibras, borde oscuro y blanco del ojo; el radio 1 de la imagen equivale a `ang` radianes"""
    y,x=np.mgrid[0:R,0:R]/(R-1)*2-1;r=np.hypot(x,y);a=np.arctan2(y,x);q=r*ang/ir;L=lambda c:np.array([((v/255+.055)/1.055)**2.4 for v in c]);st=lambda p,k,v:np.clip((v-p)/(k-p),0,1)
    A=np.stack([np.cos(a)*9,np.sin(a)*9,q*1.6],-1).reshape(-1,3);f=(ruido(A*3)*.6+ruido(A*8+3)*.4).reshape(R,R);c=L(c1)*(1-st(.45,.95,q)[...,None])+L(c2)*st(.45,.95,q)[...,None];c=c*(1+.55*f)[...,None];c=c*(1-.80*st(.84,.99,q)[...,None]);c=c*(1+.9*np.clip(-y,0,1)*st(.4,.7,q)*(1-st(.8,.9,q)))[...,None]
    c=c*(st(.40,.46,q)[...,None]*.985+.012);w=L((236,230,224))*(1-.30*st(.55,1.,r)[...,None]);w=w*(1-np.array((0,.16,.18))*st(.62,.95,r)[...,None]);e=st(.98,1.05,q)[...,None];c=c*(1-e)+w*e;b=np.maximum(1-st(.07,.11,np.hypot(x+.13,y-.17)),.55*(1-st(.03,.055,np.hypot(x-.13,y+.15))))[...,None];return np.clip(c*(1-b)+b*.98,0,1).astype(np.float32)
