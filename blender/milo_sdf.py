"""Forma de Milo: volúmenes suaves (SDF) -> mallas. Ejes: x lado, f adelante, z arriba (metros)."""
import numpy as np
from mathutils import Vector,noise
from skimage.measure import marching_cubes
def L(v): return np.array(v,dtype=np.float32)
class Field:
    def __init__(s,lo,hi,h):
        s.lo,s.h=L(lo),h
        n=[int(np.ceil((b-a)/h))+1 for a,b in zip(lo,hi)]
        s.X,s.F,s.Z=np.meshgrid(*[np.arange(k,dtype=np.float32)*h+a for k,a in zip(n,lo)],indexing='ij')
        s.d=None
    def cap(s,a,b,ra,rb,sx=1.,sz=1.):
        a,b=L(a),L(b);ab=b-a;l2=max(float(ab@ab),1e-9)
        px,pf,pz=s.X-a[0],s.F-a[1],s.Z-a[2]
        t=np.clip((px*ab[0]+pf*ab[1]+pz*ab[2])/l2,0,1)
        t2=t
        return np.sqrt(((px-t*ab[0])/sx)**2+(pf-t*ab[1])**2+((pz-t*ab[2])/sz)**2)-(ra+(rb-ra)*t2)
    def tube(s,P,R,SX=None,n=30):
        '''barrido continuo por una curva suave, sin costuras'''
        from scipy.interpolate import PchipInterpolator as I
        P=np.array(P,float);u=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))];q=np.linspace(0,u[-1],n)
        C=np.stack([I(u,P[:,i])(q) for i in range(3)],1);r=I(u,R)(q);x=I(u,SX)(q) if SX is not None else np.ones(n)
        d=None
        for i in range(n-1):
            e=s.cap(C[i],C[i+1],r[i],r[i+1],(x[i]+x[i+1])/2);d=e if d is None else np.minimum(d,e)
        return d
    def ell(s,c,r):
        q=np.sqrt(((s.X-c[0])/r[0])**2+((s.F-c[1])/r[1])**2+((s.Z-c[2])/r[2])**2)
        return (q-1)*min(r)*(.5+.5*np.clip(q,0,1)) 
    def elo(s,c,ejes,r):
        '''elipsoide orientado: ejes = tres vectores'''
        x,f,z=s.X-c[0],s.F-c[1],s.Z-c[2];q=np.sqrt(sum(((x*e[0]+f*e[1]+z*e[2])/w)**2 for e,w in zip(ejes,r)))
        return (q-1)*min(r)*(.5+.5*np.clip(q,0,1))
    def add(s,d,k=.02):
        if s.d is None: s.d=d;return
        h=np.clip(k-np.abs(s.d-d),0,None)/k
        s.d=np.minimum(s.d,d)-h*h*k*.25
    def cut(s,d,k=.01):
        h=np.clip(k-np.abs(s.d+d),0,None)/k
        s.d=np.maximum(s.d,-d)+h*h*k*.25
    def mesh(s):
        v,f,_,_=marching_cubes(s.d,0,spacing=(s.h,)*3)
        return v+s.lo,f[:,::-1]
def base_ojo(ed):
    a=L(ed)/np.linalg.norm(ed);l=np.cross(a,(0,0,1));l/=np.linalg.norm(l);return a,l,np.cross(l,a)
def ojo(g,s,EC,ED,ER,k=1.,cae=-.22,alto=.67):
    '''abultamiento de los parpados y abertura almendrada'''
    c=L((s*EC[0],EC[1],EC[2]));a,l,u=base_ojo((s*ED[0],ED[1],ED[2]));l=l*(1 if l[1]>0 else -1)
    l2=l*.97+u*cae;l2/=np.linalg.norm(l2);u2=np.cross(l2,a);u2*=np.sign(u2[2])
    g.add(g.elo(c+a*.0004*k,(a,l2,u2),(ER*1.30,ER*1.52,ER*1.30)),.008*k)
    g.cut(g.elo(c+a*ER*1.05,(a,l2,u2),(ER*1.05,ER*.97,ER*alto)),.0024*k)
    g.cut(g.elo(c+a*ER*.86+l2*ER*.72,(a,l2,u2),(ER*.55,ER*.46,ER*.20)),.0018*k)      # lagrimal
def body():
    g=Field((-.115,-.53,-.004),(.115,.445,.385),.0019)
    c=g.cap
    # tronco: pecho profundo, lomo largo, vientre recogido
    g.add(g.tube([(0,-.232,.166),(0,-.17,.168),(0,-.09,.170),(0,0,.166),(0,.085,.160),(0,.150,.166),(0,.196,.222),(0,.232,.268),(0,.262,.300)],
                 [.054,.0695,.0740,.0790,.084,.073,.054,.0455,.041],[.98,.98,.98,.96,.92,.92,.92,.95,.98],46))
    g.add(g.ell((0,.165,.135),(.045,.042,.052)),.05)           # quilla del pecho
    g.add(g.ell((0,.128,.212),(.046,.070,.034)),.06)           # cruz
    # cabeza: craneo ancho, hocico largo y fino, como en las fotos
    g.add(g.ell((0,.266,.3155),(.0490,.056,.0445)),.025)
    g.add(g.ell((0,.292,.302),(.043,.046,.0355)),.02)
    g.add(c((0,.305,.3010),(0,.397,.2830),.0325,.0208,.93,.86),.024)
    g.add(c((0,.312,.3185),(0,.398,.2955),.0135,.0118,1.22),.018)
    for s in(-1,1):
        g.add(c((s*.0135,.345,.2830),(s*.0125,.399,.2752),.0168,.0140,.9,.85),.012) # belfos
        g.add(g.ell((s*.0245,.3135,.3345),(.0145,.0135,.0085)),.014)                 # cejas
        g.add(g.ell((s*.0320,.286,.2935),(.0185,.032,.0215)),.02)                    # mejillas
        g.add(c((s*.0300,.330,.3060),(s*.0165,.372,.2960),.0085,.0060),.014)         # pomulo hacia el hocico
        ojo(g,s,EC,ED,ER)
    g.cut(c((0,.300,.3640),(0,.262,.3665),.0035,.0030),.018)                          # surco de la frente
    # trufa ancha con alas y surco
    g.add(g.ell((0,.4120,.2885),(.0148,.0118,.0112)),.007)
    for s in(-1,1):
        g.add(g.ell((s*.0088,.4130,.2868),(.0062,.0085,.0070)),.004)
        g.cut(g.elo((s*.0074,.4232,.2880),((1,0,0),(0,.97,.2),(0,-.2,.97)),(.0032,.0065,.0030)),.0022)
        g.cut(c((s*.0092,.4205,.2866),(s*.0140,.4150,.2845),.0014,.0008),.0018)
    g.cut(c((0,.4250,.2850),(0,.4185,.2700),.0011,.0010),.0020)
    # patas delanteras
    for s in(-1,1):
        g.add(c((s*.050,.120,.165),(s*.060,.092,.098),.040,.029,.72),.03)
        g.add(c((s*.060,.092,.098),(s*.054,.106,.040),.0255,.0185,.95),.018)
        g.add(c((s*.054,.106,.040),(s*.055,.116,.019),.0185,.0175),.012)
        g.add(g.ell((s*.056,.126,.0165),(.0235,.0270,.0155)),.012)
        g.add(g.ell((s*.0605,.088,.118),(.021,.026,.040)),.022)                       # codo y triceps
        for i,o in enumerate((-.0168,-.0058,.0058,.0168)):
            e=-.0055 if i in(0,3) else 0
            g.add(c((s*.056+o*.85,.126+e,.0190),(s*.056+o*1.02,.1425+e,.0192),.0088,.0092),.0050)   # nudillo
            g.add(c((s*.056+o*1.02,.1425+e,.0185),(s*.056+o*1.14,.1560+e,.0096),.0090,.0078),.0032)
        g.add(g.ell((s*.056,.120,.006),(.018,.023,.006)),.006)
    # patas traseras
    for s in(-1,1):
        g.add(c((s*.040,-.186,.158),(s*.060,-.150,.095),.050,.034,.74),.055)
        g.add(c((s*.060,-.150,.095),(s*.054,-.222,.056),.0285,.0165,.9),.02)
        g.add(c((s*.054,-.222,.056),(s*.054,-.208,.020),.0155,.0155),.012)
        g.add(g.ell((s*.055,-.196,.0150),(.0205,.0255,.0145)),.012)
        g.add(g.ell((s*.0530,-.205,.150),(.030,.050,.052)),.035)                      # nalga
        for i,o in enumerate((-.0150,-.0052,.0052,.0150)):
            e=-.0050 if i in(0,3) else 0
            g.add(c((s*.055+o*.85,-.196+e,.0172),(s*.055+o*1.02,-.1815+e,.0172),.0080,.0084),.0048)
            g.add(c((s*.055+o*1.02,-.1815+e,.0166),(s*.055+o*1.14,-.1690+e,.0088),.0082,.0072),.0030)
        g.add(g.ell((s*.055,-.202,.0055),(.016,.021,.0055)),.006)
    # cola
    T=TAIL
    g.add(g.tube(T,TR),.03)
    return g.mesh()
TAIL=[(0,-.235,.188),(0,-.300,.186),(0,-.360,.172),(0,-.415,.160),(0,-.465,.158),(0,-.508,.165)]
TR=[.0225,.0165,.0130,.0100,.0074,.0042]
def jaw():
    g=Field((-.05,.25,.235),(.05,.42,.31),.0016)
    g.add(g.cap((0,.292,.281),(0,.391,.2645),.0215,.0108,.92,.62))
    g.add(g.cap((0,.300,.276),(0,.37,.265),.017,.011,1,.7),.01)
    # hueco para la lengua
    g.cut(g.cap((0,.30,.2925),(0,.384,.2750),.0125,.0068,1,.75),.003)
    return g.mesh()
def lengua(g,P,W,H,k):
    """cinta gruesa que sale por encima de los dientes, dobla en el labio y cuelga"""
    from scipy.interpolate import PchipInterpolator as I
    P=np.array(P,float);u=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))];q=np.linspace(0,u[-1],40);C=np.stack([I(u,P[:,i])(q) for i in range(3)],1);w=I(u,W)(q);h=I(u,H)(q);T=np.gradient(C,axis=0);d=None
    for c,t,a,b in zip(C,T,w,h):t=t/np.linalg.norm(t);n=np.array((0,-t[2],t[1]));e=g.elo(c,((1,0,0),t,n),(a,k*2.2,b));d=e if d is None else np.minimum(d,e)
    g.add(d);n=[C[i]+np.array((0,-T[i][2],T[i][1]))/np.linalg.norm(T[i])*h[i] for i in range(6,33,3)]
    for a,b in zip(n[:-1],n[1:]):g.cut(g.cap(a,b,k*.22,k*.22),k*.7)
    return g.mesh()
def tongue():return lengua(Field((-.03,.27,.21),(.03,.45,.32),.0012),[(0,.300,.2860),(0,.340,.2835),(0,.380,.2795),(0,.400,.2765),(0,.4115,.2690),(0,.4150,.2560),(0,.4135,.2400)],[.0095,.0120,.0120,.0118,.0122,.0118,.0070],[.0030,.0034,.0036,.0034,.0032,.0030,.0024],.0030)
def ear(s):
    g=Field((-.115,.20,.18),(.115,.32,.36),.0019)
    # solapa: caps aplanados en x, ancha abajo
    from scipy.interpolate import PchipInterpolator as I
    u=[0,.2,.5,.8,1];q=np.linspace(0,1,34);d=None
    X=I(u,[.034,.0525,.0625,.0670,.0680])(q);Fo=I(u,[.266,.266,.268,.273,.277])(q);Z=I(u,[.339,.329,.294,.255,.229])(q);R=I(u,[.013,.0245,.0340,.0380,.0300])(q);W=I(u,[.36,.19,.115,.090,.085])(q)
    for i in range(33):
        e=g.cap((s*X[i],Fo[i],Z[i]),(s*X[i+1],Fo[i+1],Z[i+1]),R[i],R[i+1],W[i]);d=e if d is None else np.minimum(d,e)
    g.add(d)
    # pliegue frontal
    g.add(g.cap((s*.049,.284,.320),(s*.066,.298,.262),.0040,.0036,.8),.010)
    v,f=g.mesh();z=v[:,2];y=v[:,1];b=np.clip((.325-z)/.09,0,1)
    v[:,0]+=s*b*(.0042*np.sin((y-.24)*95+z*30)+.0026*np.sin(z*120+y*40)+.010*np.clip((y-.290)/.02,0,1)**2)   # ondas y borde vuelto
    return v,f
# --- color, ojos, unas y huesos
def srgb(r,g,b): return np.array([((c/255+.055)/1.055)**2.4 if c>10 else c/255/12.92 for c in(r,g,b)])
CHOC,CHOC2,TAN,TAN2,NOSE,PAD,LID=[srgb(*c) for c in((62,40,31),(43,28,22),(146,94,58),(108,65,41),(54,34,31),(44,32,30),(30,18,16))]
ss=lambda a,b,x:np.clip((x-a)/(b-a),0,1)**2*(3-2*np.clip((x-a)/(b-a),0,1))
def coat(P,N,part,D):
    """color, pelo (0 = piel húmeda) y relieve en cada punto; D trae ruido, trazos de pelo y arrugas"""
    x,f,z=np.abs(P[:,0]),P[:,1],P[:,2];sg=np.sign(P[:,0])
    n=D.ruido(P*45);n2=D.ruido(P*150+7);j=n*.006+n2*.0025
    m=np.zeros(len(P));fur=np.ones(len(P));al=np.zeros(len(P));rojo=np.zeros(len(P));lab=np.zeros(len(P))
    def spot(c,r,e=.35):
        d=np.sqrt(sum(((q-a)/b)**2 for q,a,b in zip((x,f,z),c,r)));return 1-ss(1-e,1+e,d+j*22)
    M=lambda v:np.maximum(m,v)
    if part=='body':
        m=M(spot((.0205,.3190,.3425),(.0062,.0070,.0062))*.85)                                      # puntos sobre los ojos
        lado=ss(.300,.330,f+j)*(1-ss(.400,.408,f))*(1-ss(.286+(.36-f)*.10,.306+(.36-f)*.10,z+j*1.5))
        m=M(lado*.40);rojo=np.maximum(rojo,lado*.9)                                                # rojizo a los lados del hocico
        m=M(spot((.034,.300,.286),(.022,.032,.017),.8)*.45)
        m=M(spot((0,.262,.262),(.030,.040,.022))*.55)
        m=M(spot((.027,.196,.158),(.016,.028,.020),.5)*.70)
        baja=N[:,2]<.15
        m=M(spot((.030,-.105,.108),(.036,.050,.028),.5)*baja*.95)
        m=M(spot((.050,.055,.110),(.026,.030,.024),.5)*.45);m=M((1-ss(.098,.118,z+j))*baja*(f<.08)*(f>-.10)*.45)
        fr=f>.05;hi=f<-.10
        m=M(fr*(1-ss(.050,.088,z+j*2)));m=M(fr*(x<.047)*(1-ss(.075,.10,z+j))*(z<.1)*.9)
        m=M(hi*(1-ss(.046,.078,z+j*2))*(f>-.26));m=M(hi*(N[:,0]*sg<-.1)*(1-ss(.085,.125,z+j))*(f>-.24)*.9)
        m=M(ss(-.243,-.262,f+j*.7)*(1-ss(.160,.183,z+j))*ss(.095,.12,z)*ss(.004,.012,x)*1.)
        m=M((f<-.27)*(f>-.36)*(N[:,2]<-.3)*.8)
        dedo=ss(.026,.016,z)*np.where(f>.05,ss(.128,.146,f),ss(-.196,-.178,f)*(f<-.15));m=m*(1-dedo*(.12+.20*n))
        d=np.sqrt((x/.0150)**2+((f-.4120)/.0125)**2+((z-.2880)/.0120)**2);nose=(1-ss(1.0,1.10,d))*(z>.2765)*(f>.4035);fur*=1-nose
        pad=(z<.0060)&(N[:,2]<-.35);fur=fur*(1-pad)
        c=np.array((EC[0],EC[1],EC[2]));a=np.array(ED)/np.linalg.norm(ED);q=np.c_[x,f,z]-c;pr=q@a;lat=np.sqrt(np.maximum((q**2).sum(1)-pr**2,0));hueco=(np.sqrt((q**2).sum(1))<ER*1.24)&(pr>0);par=hueco*(1-ss(ER*.98,ER*1.16,lat));fur*=1-par
        lab=ss(.0045,.0010,np.abs(z-(.2730+(.40-f)*.085)))*ss(.310,.325,f)*(N[:,2]<.1)*.55
        al+=-.00042*nose*D.granos(P,620);borde=np.exp(-((d-1.12)/.07)**2)*(z>.2765)*(f>.4025);al-=borde*.0007;lab=np.maximum(lab,borde*.75)
        # pliegues: cuello, nuca, codos, corvejones y frente
        al+=D.pliegues(P,[((0,.205,.262),(.30,1,-.55),.0145,.0011,(.075,.060,.075)),((0,.150,.215),(.20,1,-.35),.0190,.0008,(.080,.055,.050)),((.055,-.212,.060),(0,.35,1),.0068,.0008,(.022,.022,.020)),((.055,.105,.060),(0,-.2,1),.0075,.0006,(.024,.024,.018)),((0,.285,.352),(1,.12,0),.0105,.00035,(.030,.028,.014)),((.058,-.120,.150),(.2,1,.55),.0160,.0006,(.030,.045,.035))],j)
    if part=='jaw':m=np.full(len(P),.5)*ss(.27,.30,f)*(N[:,2]<.45);rojo=m*1.;fur=(N[:,2]<.35)*.7;lab=ss(.1,.5,N[:,2])*.7
    if part=='ear':
        den=N[:,0]*sg<-.35;m=den*.30;fur=np.where(den,.35,1.)
        al+=.00075*D.ruido(P*np.array((60,150,42)))+.00045*D.ruido(P*np.array((90,60,170))+3);m=M(ss(.238,.226,z)*.10)
    if part=='lid':m=np.zeros(len(P))
    k=np.clip(.5+n*.8+n2*.3,0,1)[:,None];b=(ss(.15,.24,z)*.40)[:,None] if part=='body' else 0
    c=CHOC*(1-k*.45)+CHOC2*k*.45;c=c*(1-b)+CHOC2*b;t=TAN*(1-k*.5)+TAN2*k*.5;t=t*(1-rojo[:,None]*.75)+srgb(112,56,32)*rojo[:,None]*.75
    m=m[:,None];c=c*(1-m)+t*m;c=c*(1-lab[:,None])+LID*lab[:,None]
    if part=='body':
        c=c*(1-par[:,None])+srgb(30,17,15)*par[:,None];c=c*(1-nose[:,None])+NOSE*(.8+.35*D.granos(P,620)[:,None])*nose[:,None];c=np.where(pad[:,None],PAD,c)
    if part=='jaw':top=ss(.45,.8,N[:,2])[:,None];c=c*(1-top)+srgb(78,32,34)*top
    return c,np.clip(fur,0,1),al
PELO=dict(ancho=.00062,largo=.0085,alto=.00013,contraste=.62);IRIS=((168,104,46),(112,64,26),(52,28,13))
BIGOTES=[((.0170,.392,.2790),(.75,.35,-.25),.026),((.0185,.384,.2815),(.85,.20,-.12),.030),((.0195,.376,.2780),(.85,.05,-.35),.028),((.0190,.368,.2830),(.92,-.05,-.05),.026),((.0165,.388,.2730),(.6,.25,-.65),.020),((.0100,.398,.2700),(.3,.45,-.75),.016),((.0215,.316,.3460),(.35,.35,.85),.014)]
def unas():
  for s,n in((1,'L'),(-1,'R')):
    for i,oo in enumerate((-.0168,-.0058,.0058,.0168)):
        yield((s*.056+oo*1.15,.1605-(.0055 if i in(0,3) else 0),.0112),(oo*3,1,-.42),.0135,.0034,'fpaw'+n)
    for i,oo in enumerate((-.0150,-.0052,.0052,.0150)):
        yield((s*.055+oo*1.15,-.1648-(.0050 if i in(0,3) else 0),.0104),(oo*3,1,-.42),.0118,.0031,'hpaw'+n)
def huesos(EC,ED):
    BONES=[('root',None,(0,-.05,0),(0,.02,0),0),('hips','root',(0,-.19,.170),(0,-.25,.172),1),('spine1','root',(0,-.19,.170),(0,-.09,.172),1),
('spine2','spine1',(0,-.09,.172),(0,.02,.170),1),('chest','spine2',(0,.02,.170),(0,.14,.180),1),('neck1','chest',(0,.14,.190),(0,.205,.250),1),
('neck2','neck1',(0,.205,.250),(0,.262,.300),1),('head','neck2',(0,.262,.300),(0,.410,.285),1),('jaw','head',(0,.290,.284),(0,.385,.266),0),('tongue','jaw',(0,.30,.286),(0,.385,.268),0)]
    for i in range(5): BONES.append((f'tail{i+1}','hips' if i==0 else f'tail{i}',TAIL[i],TAIL[i+1],1))
    for s,n in((1,'L'),(-1,'R')):
        BONES+=[('ear1'+n,'head',(s*.040,.268,.334),(s*.0610,.270,.294),0),('ear2'+n,'ear1'+n,(s*.0610,.270,.294),(s*.0655,.276,.206),0),
        ('eye'+n,'head',tuple(EC(s)),tuple(EC(s)+ED(s)*.02),0),('lidU'+n,'head',tuple(EC(s)),tuple(EC(s)+ED(s)*.02),0),('lidD'+n,'head',tuple(EC(s)),tuple(EC(s)+ED(s)*.02),0),
        ('farm'+n,'chest',(s*.052,.118,.150),(s*.060,.092,.096),1),('fleg'+n,'farm'+n,(s*.060,.092,.096),(s*.054,.108,.034),1),('fpaw'+n,'fleg'+n,(s*.054,.108,.034),(s*.056,.150,.010),1),
        ('thigh'+n,'hips',(s*.048,-.190,.150),(s*.060,-.150,.094),1),('shin'+n,'thigh'+n,(s*.060,-.150,.094),(s*.054,-.222,.056),1),('hock'+n,'shin'+n,(s*.054,-.222,.056),(s*.054,-.206,.020),1),('hpaw'+n,'hock'+n,(s*.054,-.206,.020),(s*.055,-.172,.009),1)]
    return BONES
ER=.0126;EC=(.0268,.3172,.3180);ED=(.58,.80,.12);CAB=(.292,.24);OZ=((.315,.265),(.325,.343));RATIO=.10;ESC=1
def pesos_oreja(c):return float(ss(*OZ[0],c.z)),float(ss(*OZ[1],c.z))
CARA=(.235,.235);PIE=.045;TRIS=30000;UNA=(24,17,16);BIG=(60,44,38)
