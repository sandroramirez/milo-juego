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
def body():
    g=Field((-.115,-.53,-.004),(.115,.43,.385),.0026)
    c=g.cap
    # tronco: pecho profundo, lomo largo, vientre recogido
    g.add(g.tube([(0,-.232,.166),(0,-.17,.168),(0,-.09,.170),(0,0,.166),(0,.085,.160),(0,.150,.166),(0,.196,.222),(0,.232,.268),(0,.262,.300)],
                 [.054,.0695,.0740,.0790,.084,.073,.054,.0455,.041],[.98,.98,.98,.96,.92,.92,.92,.95,.98],46))
    g.add(g.ell((0,.165,.135),(.045,.042,.052)),.05)           # quilla del pecho
    g.add(g.ell((0,.128,.212),(.046,.070,.034)),.06)           # cruz
    # cabeza
    g.add(g.ell((0,.272,.314),(.0455,.054,.043)),.025)
    g.add(g.ell((0,.292,.302),(.041,.045,.035)),.02)
    g.add(c((0,.305,.301),(0,.388,.2825),.0315,.0195,.93,.86),.022)
    g.add(c((0,.312,.318),(0,.385,.2935),.013,.0105,1.1),.018)
    for s in(-1,1):
        g.add(c((s*.012,.350,.283),(s*.0115,.391,.2755),.0155,.0125,.9,.85),.012) # belfos
        g.add(g.ell((s*.0245,.3155,.3325),(.0140,.0140,.0085)),.014)                # cejas
        g.add(g.ell((s*.030,.285,.292),(.017,.030,.020)),.02)                      # mejillas
        g.add(g.ell((s*.0285,.3165,.3160),(.0145,.0150,.0135)),.012);g.cut(g.ell((s*.0355,.3285,.3180),(.0088,.0088,.0066)),.004)
    g.add(g.ell((0,.402,.2885),(.0128,.0115,.0105)),.008)       # trufa
    for s in(-1,1): g.cut(g.ell((s*.0072,.4115,.2875),(.0032,.0055,.0030)),.003)
    # patas delanteras
    for s in(-1,1):
        g.add(c((s*.050,.120,.165),(s*.060,.092,.098),.040,.029,.72),.03)
        g.add(c((s*.060,.092,.098),(s*.054,.106,.040),.0255,.0185,.95),.018)
        g.add(c((s*.054,.106,.040),(s*.055,.116,.019),.0185,.0175),.012)
        g.add(g.ell((s*.056,.128,.0145),(.0225,.0265,.0145)),.012)
        for i,o in enumerate((-.0155,-.0055,.0055,.0155)):
            g.add(c((s*.056+o,.134,.0135),(s*.056+o*1.12,.151-(.005 if i in(0,3) else 0),.0098),.0088,.0082),.0045)
        g.add(g.ell((s*.056,.120,.006),(.017,.022,.006)),.006)
    # patas traseras
    for s in(-1,1):
        g.add(c((s*.040,-.186,.158),(s*.060,-.150,.095),.050,.034,.74),.055)
        g.add(c((s*.060,-.150,.095),(s*.054,-.222,.056),.0285,.0165,.9),.02)
        g.add(c((s*.054,-.222,.056),(s*.054,-.208,.020),.0155,.0155),.012)
        g.add(g.ell((s*.055,-.195,.0135),(.0200,.0250,.0135)),.012)
        for i,o in enumerate((-.0140,-.0048,.0048,.0140)):
            g.add(c((s*.055+o,-.190,.0125),(s*.055+o*1.12,-.172-(.005 if i in(0,3) else 0),.0092),.0082,.0076),.0045)
        g.add(g.ell((s*.055,-.202,.0055),(.015,.021,.0055)),.006)
    # cola
    T=TAIL
    g.add(g.tube(T,TR),.03)
    return g.mesh()
TAIL=[(0,-.235,.188),(0,-.300,.186),(0,-.360,.172),(0,-.415,.160),(0,-.465,.158),(0,-.508,.165)]
TR=[.0225,.0165,.0130,.0100,.0074,.0042]
def jaw():
    g=Field((-.05,.25,.235),(.05,.41,.31),.0016)
    g.add(g.cap((0,.292,.281),(0,.381,.2655),.0205,.0098,.92,.62))
    g.add(g.cap((0,.300,.276),(0,.36,.266),.016,.010,1,.7),.01)
    # hueco para la lengua
    g.cut(g.cap((0,.30,.2925),(0,.374,.2765),.0125,.0068,1,.75),.003)
    return g.mesh()
def tongue():
    g=Field((-.03,.28,.24),(.03,.42,.31),.0014)
    g.add(g.cap((0,.305,.2855),(0,.380,.2695),.0118,.0082,1.,.32))
    g.cut(g.cap((0,.32,.2885),(0,.38,.2745),.0010,.0010),.003)
    return g.mesh()
def ear(s):
    g=Field((-.115,.20,.18),(.115,.32,.36),.0019)
    # solapa: caps aplanados en x, ancha abajo
    from scipy.interpolate import PchipInterpolator as I
    u=[0,.2,.5,.8,1];q=np.linspace(0,1,14);d=None
    X=I(u,[.034,.0515,.0610,.0650,.0655])(q);Fo=I(u,[.268,.268,.270,.274,.276])(q);Z=I(u,[.337,.327,.294,.258,.234])(q);R=I(u,[.013,.023,.0315,.0350,.0290])(q);W=I(u,[.36,.20,.135,.115,.12])(q)
    for i in range(13):
        e=g.cap((s*X[i],Fo[i],Z[i]),(s*X[i+1],Fo[i+1],Z[i+1]),R[i],R[i+1],W[i]);d=e if d is None else np.minimum(d,e)
    g.add(d)
    # pliegue frontal
    g.add(g.cap((s*.049,.284,.320),(s*.066,.298,.262),.0040,.0036,.8),.010)
    return g.mesh()
# --- color, ojos, unas y huesos
def srgb(r,g,b): return np.array([((c/255+.055)/1.055)**2.4 if c>10 else c/255/12.92 for c in(r,g,b)])
CHOC,CHOC2,TAN,TAN2,NOSE,PAD,LID=[srgb(*c) for c in((50,29,23),(33,20,16),(140,88,50),(100,57,34),(74,43,36),(44,30,28),(34,20,17))]
ss=lambda a,b,x:np.clip((x-a)/(b-a),0,1)**2*(3-2*np.clip((x-a)/(b-a),0,1))
def coat(P,N,part):
    x,f,z=np.abs(P[:,0]),P[:,1],P[:,2]
    n=np.array([noise.noise(Vector(p)*45) for p in P]);n2=np.array([noise.noise(Vector(p)*140) for p in P])
    j=n*.006+n2*.003
    m=np.zeros(len(P));fur=np.ones(len(P))
    def spot(c,r,e=.35):
        d=np.sqrt(sum(((q-a)/b)**2 for q,a,b in zip((x,f,z),c,r)))
        return 1-ss(1-e,1+e,d+j*25)
    if part=='body':
        m=np.maximum(m,spot((.0215,.328,.3375),(.0065,.0080,.0065))*.9)
        line=.2885+(.36-f)*.10
        muz=ss(.292,.325,f+j)*(1-ss(line-.010,line+.006,z+j*1.2))*(1-ss(.394,.402,f))
        m=np.maximum(m,muz*.95)
        m=np.maximum(m,spot((.034,.288,.283),(.018,.030,.016))*.8)
        m=np.maximum(m,spot((0,.262,.262),(.03,.04,.022))*.7)
        m=np.maximum(m,spot((.027,.196,.158),(.017,.030,.021))*.95)
        # vientre e ingle claros, como en la foto dormido
        baja=(N[:,2]<.15)
        m=np.maximum(m,spot((.030,-.105,.108),(.034,.046,.026),.45)*baja*.95)
        m=np.maximum(m,spot((.050,.055,.110),(.026,.030,.024),.5)*.55)
        m=np.maximum(m,(1-ss(.098,.118,z+j))*baja*(f<.08)*(f>-.10)*.42)
        front=(f>.05);hind=(f<-.10)
        m=np.maximum(m,front*(1-ss(.056,.080,z+j*1.6)))
        m=np.maximum(m,front*(x<.047)*(1-ss(.075,.10,z+j))*(z<.1)*.9)
        m=np.maximum(m,hind*(1-ss(.050,.072,z+j*1.6))*(f>-.26))
        m=np.maximum(m,hind*(N[:,0]*np.sign(P[:,0])<-.1)*(1-ss(.085,.12,z+j))*(f>-.24)*.85)
        m=np.maximum(m,ss(-.243,-.262,f+j*.7)*(1-ss(.160,.183,z+j))*ss(.095,.12,z)*ss(.004,.012,x)*.95)
        m=np.maximum(m,(f<-.27)*(f>-.36)*(N[:,2]<-.3)*.8)
        # dedos mas oscuros entre si
        toe=((z<.022)&((f>.13)|((f<-.15)&(f>-.195))))
        m=m*(1-toe*.25*(n>.0))
        nose=(1-ss(.0125,.0145,np.sqrt(x**2+((f-.404))**2+((z-.2885)*1.1)**2)))
        fur=fur*(1-nose);pad=(z<.0045)&(N[:,2]<-.5);fur=fur*(1-pad)
    if part=='jaw':
        m=np.full(len(P),.75)*ss(.27,.30,f)*(N[:,2]<.45);fur=(N[:,2]<.35)*.7
    if part=='ear':
        inner=N[:,0]*np.sign(P[:,0])<-.35
        m=inner*.35;fur=np.where(inner,.5,.9)
    dark=np.clip(.5+n*.9+n2*.3,0,1)[:,None]
    back=ss(.15,.23,z)[:,None]*.35 if part=='body' else 0
    c=CHOC*(1-dark*.45)+CHOC2*dark*.45; c=c*(1-back)+CHOC2*back
    t=TAN*(1-dark*.55)+TAN2*dark*.55
    m=m[:,None];c=c*(1-m)+t*m
    if part=='body':
        c=c*(1-nose[:,None])+NOSE*nose[:,None];c=np.where(pad[:,None],PAD,c)
    if part=='jaw':
        top=ss(.45,.8,N[:,2])[:,None];c=c*(1-top)+srgb(70,28,30)*top
    return np.c_[c,np.clip(fur,0,1)]
def unas():
  for s,n in((1,'L'),(-1,'R')):
    for i,oo in enumerate((-.0155,-.0055,.0055,.0155)):
        yield((s*.056+oo*1.14,.1555-(.005 if i in(0,3) else 0),.0105),(oo*2,1,-.35),.0115,.0030,'fpaw'+n)
    for i,oo in enumerate((-.0140,-.0048,.0048,.0140)):
        yield((s*.055+oo*1.14,-.1675-(.005 if i in(0,3) else 0),.0098),(oo*2,1,-.35),.0100,.0027,'hpaw'+n)
def huesos(EC,ED):
    BONES=[('root',None,(0,-.05,0),(0,.02,0),0),('hips','root',(0,-.19,.170),(0,-.25,.172),1),('spine1','root',(0,-.19,.170),(0,-.09,.172),1),
('spine2','spine1',(0,-.09,.172),(0,.02,.170),1),('chest','spine2',(0,.02,.170),(0,.14,.180),1),('neck1','chest',(0,.14,.190),(0,.205,.250),1),
('neck2','neck1',(0,.205,.250),(0,.262,.300),1),('head','neck2',(0,.262,.300),(0,.40,.285),1),('jaw','head',(0,.290,.284),(0,.385,.266),0),('tongue','jaw',(0,.30,.286),(0,.385,.268),0)]
    for i in range(5): BONES.append((f'tail{i+1}','hips' if i==0 else f'tail{i}',TAIL[i],TAIL[i+1],1))
    for s,n in((1,'L'),(-1,'R')):
        BONES+=[('ear1'+n,'head',(s*.040,.268,.334),(s*.0610,.270,.294),0),('ear2'+n,'ear1'+n,(s*.0610,.270,.294),(s*.0655,.276,.206),0),
        ('eye'+n,'head',tuple(EC(s)),tuple(EC(s)+ED(s)*.02),0),('lidU'+n,'head',tuple(EC(s)),tuple(EC(s)+ED(s)*.02),0),('lidD'+n,'head',tuple(EC(s)),tuple(EC(s)+ED(s)*.02),0),
        ('farm'+n,'chest',(s*.052,.118,.150),(s*.060,.092,.096),1),('fleg'+n,'farm'+n,(s*.060,.092,.096),(s*.054,.108,.034),1),('fpaw'+n,'fleg'+n,(s*.054,.108,.034),(s*.056,.150,.010),1),
        ('thigh'+n,'hips',(s*.048,-.190,.150),(s*.060,-.150,.094),1),('shin'+n,'thigh'+n,(s*.060,-.150,.094),(s*.054,-.222,.056),1),('hock'+n,'shin'+n,(s*.054,-.222,.056),(s*.054,-.206,.020),1),('hpaw'+n,'hock'+n,(s*.054,-.206,.020),(s*.055,-.172,.009),1)]
    return BONES
ER=.0112;EC=(.0277,.3192,.3176);ED=(.56,.82,.08);CAB=(.292,.24);OZ=((.315,.265),(.325,.343));RATIO=.145;ESC=1
def pesos_oreja(c):return float(ss(*OZ[0],c.z)),float(ss(*OZ[1],c.z))
