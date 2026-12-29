"""Forma de Milo: volúmenes suaves (SDF) -> mallas. Ejes: x lado, f adelante, z arriba (metros)."""
import numpy as np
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
                 [.053,.0675,.0705,.0745,.081,.071,.054,.0455,.041],[.98,.98,.98,.96,.92,.92,.92,.95,.98],46))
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
    X=I(u,[.034,.0515,.0610,.0650,.0655])(q);Fo=I(u,[.268,.268,.270,.274,.276])(q);Z=I(u,[.337,.327,.294,.258,.234])(q);R=I(u,[.012,.021,.0285,.0320,.0265])(q);W=I(u,[.36,.20,.135,.115,.12])(q)
    for i in range(13):
        e=g.cap((s*X[i],Fo[i],Z[i]),(s*X[i+1],Fo[i+1],Z[i+1]),R[i],R[i+1],W[i]);d=e if d is None else np.minimum(d,e)
    g.add(d)
    # pliegue frontal
    g.add(g.cap((s*.049,.284,.320),(s*.066,.298,.262),.0040,.0036,.8),.010)
    return g.mesh()
if __name__=='__main__':
    for n,m in dict(body=body(),jaw=jaw(),ear=ear(1)).items(): print(n,len(m[0]),len(m[1]),m[0].min(0),m[0].max(0))
