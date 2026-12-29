"""La abuela, Lucía y Mateo: escultura continua. Ejes: x lado, f adelante, z arriba (metros)."""
import numpy as np
from milo_sdf import Field,srgb,ss,ojo
from detalle import ruido
ZB=lambda x:-.557+.62*x*x                       # línea de la boca
U=lambda v:np.array(v,float)/np.linalg.norm(v)
class Cab:
    """cabeza en medidas relativas: 1 = de la nariz al mentón o a la coronilla"""
    def __init__(s,cx,cf,cz,k,**p):s.c=np.array((cx,cf,cz));s.k=k;s.p=dict(ojo=.185,ox=.335,of=.665,oz=.0,labio=1.,cachete=1.,nariz=1.,edad=0,ancho=1.);s.p.update(p)
    def w(s,x,f,z):return tuple(s.c+s.k*np.array((x*s.p['ancho'],f,z)))
    def EC(s):return s.w(s.p['ox'],s.p['of'],s.p['oz'])
    ED=(.07,.997,.0)
    def ER(s):return s.p['ojo']*s.k
    def talla(s,h):
        k=s.k;p=s.p;w=s.w;g=Field(w(-1.05,-1.12,-1.75),w(1.05,1.25,1.15),h);R=lambda *r:tuple(v*k for v in r);e=lambda c,r,b=.2:g.add(g.ell(w(*c),R(*r)),b*k);C=lambda a,b,ra,rb,sx=1.,sz=1.:g.cap(w(*a),w(*b),ra*k,rb*k,sx,sz)
        e((0,-.10,.22),(.79,.90,.79));e((0,.18,-.27),(.62,.66,.62),.40);e((0,.34,-.58),(.44,.42,.32),.34);e((0,.53,-.79),(.24,.22,.18),.30)
        for q in(-1,1):
            e((q*.40,.47,-.37),(.27*p['cachete'],.24*p['cachete'],.25),.24);g.add(C((q*.13,.80,.20),(q*.52,.60,.17),.070,.055),.22*k)
            e((q*.44,.02,-.46),(.17,.28,.24),.34)
        n=p['nariz'];g.add(C((0,.78,.08),(0,.96,-.20),.050,.085*n),.16*k);e((0,.985,-.235),(.112*n,.105*n,.098*n),.10)
        for q in(-1,1):e((q*.105*n,.895,-.270),(.070*n,.085,.066),.07);g.cut(g.ell(w(q*.055*n,.955,-.335),R(.030,.050,.026)),.020*k)
        g.cut(C((0,.950,-.37),(0,.915,-.475),.022,.026),.05*k)
        L=p['labio']
        for q in(-1,1):g.add(C((q*.035,.895,-.508),(q*.205,.785,-.522),.047*L,.020),.045*k)
        g.add(C((-.080,.868,-.612),(.080,.868,-.612),.050*L,.050*L),.07*k);e((0,.80,-.70),(.10,.07,.03),.08)
        x=(g.X-s.c[0])/k/p['ancho'];f=(g.F-s.c[1])/k;z=(g.Z-s.c[2])/k;zc=ZB(np.abs(x));g.cut(np.maximum(np.maximum(np.abs(z-zc)-.0125*np.clip((.235-np.abs(x))/.06,0,1)**.5,np.abs(x)-.232),.60-f)*k,.007*k);g.cut(g.ell(w(0,.58,-.575),R(.155,.17,.080)),.012*k)
        for q in(-1,1):
            ej=(U((q*.92,-.38,0)),U((q*.38,.92,.10)),U((0,-.10,.99)));g.add(g.elo(w(q*.80,-.10,-.05),ej,R(.075,.165,.255)),.05*k);g.cut(g.elo(w(q*.875,.005,-.02),ej,R(.050,.090,.150)),.035*k);g.add(g.elo(w(q*.835,.075,-.075),ej,R(.030,.035,.060)),.03*k)
            c=np.array(w(q*p['ox'],p['of'],p['oz']));a=U((q*s.ED[0],s.ED[1],0));l=U((q*a[1],-abs(a[0]),0));u2=U(np.array((0,0,1))+l*.06);E=s.ER()
            g.add(g.elo(c+a*.02*E,(a,l,u2),(E*1.17,E*1.22,E*1.18)),.075*k);g.cut(g.elo(c+a*E*1.05,(a,l,u2),(E*.95,E*.93,E*(.62 if not p['edad'] else .56))),.020*k)
        if p['edad']:
            for q in(-1,1):g.cut(C((q*.20,.885,-.30),(q*.33,.745,-.56),.018,.012),.11*k);g.cut(C((q*.20,.80,-.225),(q*.46,.66,-.245),.008,.006),.07*k);e((q*.36,.52,-.60),(.17,.13,.17),.2)
        g.add(C((0,-.14,-.85),(0,-.20,-1.72),.345,.375),.20*k);return g
def mano(g,p,d,pal,s,k=1.,cierra=.25):
    """palma, cuatro dedos de tres falanges y pulgar; d = hacia los dedos, pal = hacia dónde mira la palma"""
    p=np.array(p,float);d=U(d);n=U(np.array(pal)-d*(np.array(pal)@d));u=np.cross(d,n)*s;PT=[]
    g.add(g.elo(p+d*.028*k,(u,d,n),(.0245*k,.034*k,.0125*k)),.012*k);g.add(g.elo(p+d*.012*k+u*.014*k+n*.004*k,(u,d,n),(.012*k,.022*k,.010*k)),.010*k)
    for i,(o,L) in enumerate(((.0178,.90),(.0061,1.),(-.0058,.95),(-.0172,.76))):
        a=p+d*(.055-.004*abs(i-1.3))*k+u*o*k;dd=U(d+u*o*4);r=.0066*k*(1 if i<3 else .88)
        for j,(l,q) in enumerate(((.0225,.35),(.0150,.9),(.0125,1.25))):
            t=U(dd*np.cos(cierra*q)+n*np.sin(cierra*q));b=a+t*l*L*k;g.add(g.cap(a,b,r*(1-.07*j),r*(.96-.09*j)),.0028*k);a=b
        PT.append((a,t,-n))
    a=p+d*.010*k+u*.021*k;t=U(d*.62+u*.72+n*.25);b=a+t*.024*k;g.add(g.cap(a,b,.0088*k,.0078*k),.010*k);t2=U(d*.85+u*.42+n*.30);c=b+t2*.020*k;g.add(g.cap(b,c,.0078*k,.0066*k),.003*k);PT.append((c,t2,U(u*.7-n*.7)));return PT
def dobla(g,c,d,sep,amp,r,sem=0):
    """pliegues de tela alrededor de un punto"""
    x,f,z=g.X-c[0],g.F-c[1],g.Z-c[2];d=U(d);q=np.exp(-(x*x+f*f+z*z)/(r*r));m=(q>.03)&(np.abs(g.d)<.02);u=(x*d[0]+f*d[1]+z*d[2])[m]/sep;P=np.stack([x[m],f[m],z[m]],1);v=np.sin(6.283*(u+.55*ruido(P*16+sem)));g.d[m]-=amp*q[m]*(np.abs(v)**.7*np.sign(v))
# ---------------------------------------------------------------- niños
PIV=dict(cadera=(0,0,.56),torso=(0,0,.58),cabeza=(0,0,.885),brazoL=(.118,-.005,.805),brazoR=(-.118,-.005,.805),anteL=(.150,-.005,.640),anteR=(-.150,-.005,.640),musloL=(.058,0,.545),musloR=(-.058,0,.545),piernaL=(.060,0,.310),piernaR=(-.060,0,.310))
PADRE=dict(cadera=None,torso='cadera',cabeza='torso',brazoL='torso',brazoR='torso',anteL='brazoL',anteR='brazoR',musloL='cadera',musloR='cadera',piernaL='musloL',piernaR='musloR')
SEG=dict(cadera=((0,0,.50),(0,0,.585)),torso=((0,0,.625),(0,-.004,.800)),cabeza=((0,0,.93),(0,.02,1.12)),brazoL=((.125,-.005,.785),(.147,-.005,.660)),anteL=((.152,-.005,.620),(.168,.008,.43)),musloL=((.056,0,.500),(.060,0,.330)),piernaL=((.060,0,.290),(.062,.02,.03)))
for n in('brazo','ante','muslo','pierna'):SEG[n+'R']=tuple((-a,b,c) for a,b,c in SEG[n+'L'])
def nino(q):
    L=q=='lucia';cab=Cab(0,.010,1.020,.137,ojo=.226,ox=.340,labio=1.0 if L else .92,cachete=1.08,nariz=.86 if L else .95,ancho=1.0 if L else 1.03);P={};PT=[]
    g=cab.talla(.0017);P['cara']=(g,['cabeza','torso'],8000)
    g=Field((-.235,-.07,.385),(.235,.08,.775),.0021)
    for s,n in((1,'L'),(-1,'R')):
        g.add(g.cap((s*.128,-.005,.760),(s*.150,-.005,.640),.0285,.0245),.012);g.add(g.cap((s*.150,-.005,.640),(s*.160,.004,.520),.0245,.0168),.012);g.add(g.ell((s*.156,.0,.590),(.0225,.0245,.045)),.02)
        PT+=[(a,b,c,'ante'+n) for a,b,c in mano(g,(s*.162,.006,.505),(s*.10,.10,-1),(-s*1,.12,0),s*1,.86,.32)]
    g.d=np.maximum(g.d,g.Z-(.598 if L else .742))                 # lo que tapa la manga no se modela
    P['brazos']=(g,['brazoL','brazoR','anteL','anteR'],4800)
    # prenda de arriba, de una pieza con las mangas
    g=Field((-.215,-.15,.475 if L else .505),(.215,.155,.875),.0027);g.add(g.tube([(0,0,.560),(0,.004,.66),(0,-.002,.765),(0,-.006,.822)],[.102,.096,.096,.066],[1.12,1.06,1.10,1.22]));g.add(g.cap((-.080,-.006,.800),(.080,-.006,.800),.047,.047),.045)
    if L:g.add(g.cap((0,.0,.605),(0,.0,.520),.105,.122,1.04),.05)
    else:g.add(g.cap((0,.0,.60),(0,.0,.525),.106,.120,1.06),.03)
    for s in(-1,1):
        if L:g.add(g.cap((s*.108,-.005,.802),(s*.146,-.005,.660),.043,.0365),.020);g.add(g.cap((s*.146,-.005,.660),(s*.157,.002,.560),.0365,.0290),.016);g.add(g.cap((s*.1565,.002,.566),(s*.158,.003,.552),.0275,.0265),.004)
        else:g.add(g.cap((s*.108,-.005,.802),(s*.138,-.005,.700),.044,.0435),.020)
        dobla(g,(s*.118,.010,.775),(s*.6,.2,-1),.030,.0042,.060,s);dobla(g,(s*.150,-.02,.645),(0,-.3,1),.021,.0040,.050,3+s)
    dobla(g,(0,.06,.575),(.25,0,1),.036,.0040,.110,7);dobla(g,(.05,-.07,.60),(-.3,0,1),.034,.0038,.100,9)
    g.d=np.maximum(g.d,(.492 if L else .522)+.005*np.sin(np.arctan2(g.F,g.X)*(9 if L else 5))-g.Z)
    if not L:
        for s in(-1,1):g.d=np.maximum(g.d,np.where(np.abs(g.X)>.132,.694-g.Z,-1))
    g.cut(g.cap((0,.012,.838),(0,.020,.90),.0465 if L else .0500,.056,1.08),.004);P['ropa1']=(g,['torso','cadera','brazoL','brazoR','anteL','anteR'],6500)
    # pantalón
    g=Field((-.16,-.125,.02),(.16,.125,.615),.0030);g.add(g.ell((0,-.004,.548),(.106,.090,.062)))
    for s in(-1,1):
        if L:g.add(g.tube([(s*.054,0,.530),(s*.059,.002,.420),(s*.061,.004,.312),(s*.061,-.006,.200),(s*.062,-.004,.085)],[.063,.056,.0465,.0440,.0425]),.035);dobla(g,(s*.060,.02,.312),(0,.25,1),.034,.0026,.055,s);dobla(g,(s*.061,0,.100),(.2,0,1),.022,.0034,.036,4+s)
        else:g.add(g.tube([(s*.054,0,.530),(s*.060,.002,.440),(s*.063,.004,.345)],[.064,.062,.0615]),.035);dobla(g,(s*.062,.03,.420),(.3,0,1),.034,.0036,.080,s);g.d=np.maximum(g.d,.342+.004*np.sin(np.arctan2(g.F,g.X-s*.06)*4)-g.Z);g.cut(g.cap((s*.063,.004,.30),(s*.063,.004,.352),.0555,.0555),.002)
        dobla(g,(s*.050,.05,.525),(s*.8,0,.8),.027,.0034,.060,6+s)
    if L:g.d=np.maximum(g.d,.060-g.Z)
    P['ropa2']=(g,['cadera','musloL','musloR','piernaL','piernaR'],3600)
    if not L:
        g=Field((-.125,-.075,.05),(.125,.075,.40),.0026)
        for s in(-1,1):g.add(g.tube([(s*.060,.002,.390),(s*.060,.003,.320),(s*.060,-.004,.215),(s*.061,-.005,.120),(s*.062,-.004,.065)],[.049,.0405,.0385,.0290,.0270]));g.add(g.ell((s*.060,.026,.308),(.026,.018,.029)),.02);g.add(g.ell((s*.060,-.024,.215),(.030,.026,.060)),.03)
        P['piernas']=(g,['musloL','musloR','piernaL','piernaR'],3000)
    g=Field((-.125,-.085,-.004),(.125,.135,.135),.0021)
    for s in(-1,1):
        g.add(g.cap((s*.062,-.020,.038),(s*.066,.074,.030),.0385,.0360,1,.88));g.add(g.cap((s*.0615,-.010,.055),(s*.061,-.010,.088),.0370,.0345),.02);g.add(g.ell((s*.0635,.030,.060),(.026,.046,.022)),.018);g.d=np.maximum(g.d,.0008-g.Z);so=g.cap((s*.062,-.020,.010),(s*.066,.076,.010),.0425,.0400,1,.33);g.add(so,.003)
        for i in range(4):y=.018+i*.0145;z=.0795-i*.0072;g.add(g.cap((s*.0635-.016,y-.002,z),(s*.0635+.016,y+.003,z),.0030,.0030),.002)
        g.cut(g.cap((s*.061,-.010,.088),(s*.061,-.010,.14),.0295,.0295),.003)
    P['zapatos']=(g,['piernaL','piernaR'],3600)
    # pelo
    k=cab.k;w=cab.w;g=Field(w(-1.75,-1.45,-1.10),w(1.75,1.10,1.40),.0026);R=lambda *r:tuple(v*k for v in r);e=lambda c,r,b=.1:g.add(g.ell(w(*c),R(*r)),b*k)
    e((0,-.12,.27),(.90,.98,.88));g.cut(g.ell(w(0,.78,-.40),R(.74,.66,.99)),.05*k);g.cut(g.ell(w(0,.1,-1.05),R(1.2,1.0,.55)),.10*k)
    if L:
        g.cut(g.cap(w(.0,.95,.86),w(0,-.9,.95),.020*k,.020*k),.07*k)                                           # raya al medio
        for s in(-1,1):
            g.add(g.cap(w(s*.08,.72,.84),w(s*.64,.56,.44),.15*k,.12*k),.16*k);g.add(g.cap(w(s*.64,.56,.44),w(s*.83,.26,-.02),.12*k,.055*k),.10*k)
            e((s*.90,-.32,.36),(.20,.20,.20),.06);T=[w(s*1.02,-.36,.42),w(s*1.24,-.42,.22),w(s*1.34,-.44,-.14),w(s*1.28,-.40,-.52),w(s*1.36,-.36,-.86)];g.add(g.tube(T,[.13*k,.27*k,.29*k,.20*k,.035*k]),.03*k)
        an=np.arctan2(g.F-w(0,-.12,0)[1],g.X);m=np.abs(g.d)<.012;P3=np.stack([g.X[m],g.F[m],g.Z[m]],1);g.d[m]-=.0016*np.sin(an[m]*30+ruido(P3*30)*2.2)+.0012*ruido(P3*np.array((210,210,30)))
        g.cut(g.cap(w(-.9,-.32,.37),w(-.9001,-.32,.37),.01*k,.01*k),.01)
    else:
        r=np.random.default_rng(4)
        for i in range(150):
            a=r.random()*6.283;t=r.random()**.6*1.62;c=(np.sin(t)*np.cos(a)*.86,-.12+np.sin(t)*np.sin(a)*.92,.28+np.cos(t)*.86)
            if c[1]>.42 and c[2]<.52 or c[2]<-.12 and c[1]>-.2:continue
            q=.105+.055*r.random();g.add(g.ell(w(*c),R(q,q,q*.9)),.035*k)
        for i in range(9):e((-.52+i*.13,.66+.05*np.sin(i*2.1)-.10*abs(i-4)/4,.74+.05*np.cos(i*3)),(.125,.115,.11),.03)
    P['pelo']=(g,['cabeza'],6000);return dict(cab=cab,partes=P,puntas=PT)
# ---------------------------------------------------------------- abuela (sentada)
PIVA=dict(a_cuerpo=(0,0,0),a_cabeza=(0,-.01,1.05),a_brazo=(.195,-.03,.905),a_antebrazo=(.245,0,.70),a_telefono=(-.09,.35,.735));PADA=dict(a_cuerpo=None,a_cabeza='a_cuerpo',a_brazo='a_cuerpo',a_antebrazo='a_brazo',a_telefono='a_cuerpo')
SEGA=dict(a_cuerpo=((0,0,.62),(0,-.03,.93)),a_cabeza=((0,0,1.10),(0,.02,1.27)),a_brazo=((.200,-.028,.885),(.238,-.004,.725)),a_antebrazo=((.243,.014,.700),(.200,.30,.68)))
def abuela():
    cab=Cab(0,.012,1.158,.114,ojo=.190,ox=.330,of=.690,labio=.82,cachete=.98,nariz=1.14,edad=1);P={};PT=[]
    g=cab.talla(.0016);P['cara']=(g,['a_cabeza','a_cuerpo'],8500)
    g=Field((-.30,.12,.60),(.31,.42,.80),.0021)
    a=(-.150,.232,.686);g.add(g.cap((-.215,.10,.685),a,.030,.0225));PT+=[(p,d,n,'a_cuerpo') for p,d,n in mano(g,a,(.35,.93,.05),(0,.0,1),1,1.16,.42)]
    a=(.214,.212,.680);g.add(g.cap((.230,.13,.688),a,.030,.0225));PT+=[(p,d,n,'a_antebrazo') for p,d,n in mano(g,a,(-.12,1,.0),(0,0,1),-1,1.16,.22)];P['manos']=(g,['a_cuerpo','a_antebrazo'],5000)
    # chompa de una pieza con las dos mangas
    g=Field((-.335,-.225,.50),(.335,.28,1.075),.0036);c=g.cap;g.add(c((0,.0,.60),(0,-.03,.86),.168,.150,1.08));g.add(c((-.130,-.03,.912),(.130,-.03,.912),.070,.070),.08);g.add(g.ell((0,.075,.775),(.15,.09,.095)),.06);g.add(c((0,-.02,.945),(0,-.008,1.000),.066,.060),.03)
    for p0,p1,p2 in(((-.185,-.03,.905),(-.245,.03,.690),(-.166,.200,.688)),((.185,-.03,.905),(.245,.0,.700),(.221,.178,.683))):
        g.add(c(p0,p1,.070,.056),.035);g.add(c(p1,p2,.056,.040),.020);v=np.array(p2)-p1;v/=np.linalg.norm(v);g.add(c(np.array(p2)-v*.012,p2,.0385,.0370),.004);g.cut(c(np.array(p2)-v*.004,np.array(p2)+v*.05,.0305,.0305),.003);dobla(g,p1,v+np.array((0,0,.4)),.030,.0055,.075,p0[0]*9);dobla(g,np.array(p0)*(1,1,.94),(p0[0]*3,.3,-1),.040,.0050,.085,p0[0]*5)
    dobla(g,(0,.13,.62),(.2,0,1),.036,.0050,.13,3);dobla(g,(0,.14,.74),(1,0,.5),.055,.0028,.11,8);x=np.abs(g.X);m=(g.F>.02);g.d=np.where(m,np.maximum(g.d,.0065*np.exp(-(g.X/.0042)**2)-.004+g.d),g.d)
    g.cut(c((0,.01,1.012),(0,.030,1.06),.052,.060,1.1),.006);P['ropa1']=(g,['a_cuerpo','a_brazo','a_antebrazo'],8000)
    g=Field((-.12,-.10,.95),(.12,.13,1.045),.0022);t=np.linspace(0,2*np.pi,40);g.add(g.tube([(.062*np.cos(q),.004+.060*np.sin(q),1.000-.012*np.sin(q)) for q in t],[.0145]*40,n=60))   # cuello de blusa
    for s in(-1,1):g.add(g.elo((s*.034,.074,.980),(U((1,-.25*s,.0)),U((.0,.45,.9)),U((0,1,-.4))),(.030,.022,.0065)),.012)
    P['cuello']=(g,['a_cuerpo'],1600)
    g=Field((-.32,-.25,.17),(.32,.68,.77),.0046);c=g.cap;g.add(g.ell((0,.0,.55),(.205,.18,.16)))
    for s in(-1,1):g.add(c((s*.095,.02,.545),(s*.100,.46,.525),.118,.098),.06);g.add(c((s*.100,.46,.525),(s*.095,.485,.24),.098,.112),.06);dobla(g,(s*.15,.44,.50),(s*.5,1,-.6),.060,.0060,.16,s)
    g.add(c((0,.10,.53),(0,.46,.515),.09,.08),.08);g.add(c((0,.47,.50),(0,.485,.24),.07,.10),.08);dobla(g,(0,.55,.33),(1,.1,0),.070,.0095,.24,2);dobla(g,(0,.25,.62),(.35,1,0),.075,.0060,.17,5);g.d=np.maximum(g.d,.205+.006*np.sin(g.X*70)-g.Z);P['ropa2']=(g,['a_cuerpo'],5000)
    g=Field((-.17,.40,.03),(.17,.56,.36),.0032)
    for s in(-1,1):g.add(g.tube([(s*.090,.485,.34),(s*.090,.480,.22),(s*.088,.488,.10),(s*.088,.492,.05)],[.052,.050,.036,.036]))
    P['piernas']=(g,['a_cuerpo'],1600)
    g=Field((-.17,.40,-.004),(.17,.68,.135),.0028)
    for s in(-1,1):
        g.add(g.cap((s*.088,.485,.040),(s*.092,.600,.038),.051,.050,1,.80));g.add(g.ell((s*.088,.47,.052),(.050,.054,.048)),.03);g.d=np.maximum(g.d,.001-g.Z);g.add(g.cap((s*.088,.480,.010),(s*.092,.602,.010),.055,.054,1,.25),.004);g.cut(g.cap((s*.088,.480,.10),(s*.088,.500,.135),.040,.046),.006)
        r=np.random.default_rng(3)
        for q in range(46):v=U(r.normal(0,1,3))*.0165;v[2]=abs(v[2]);g.add(g.ell((s*.092+v[0],.606+v[1],.080+v[2]),(.0058,.0058,.0058)),.002)
    P['zapatos']=(g,['a_cuerpo'],3800)
    k=cab.k;w=cab.w;g=Field(w(-1.15,-1.45,-1.05),w(1.15,1.0,1.95),.0024);R=lambda *r:tuple(v*k for v in r)
    g.add(g.ell(w(0,-.10,.24),R(.875,.965,.875)));g.cut(g.ell(w(0,.76,-.30),R(.665,.60,.90)),.10*k);g.cut(g.ell(w(0,.1,-1.0),R(1.2,1.0,.56)),.10*k)
    for s in(-1,1):g.add(g.cap(w(s*.05,.60,.82),w(s*.60,.44,.46),.15*k,.13*k),.14*k);g.add(g.cap(w(s*.60,.44,.46),w(s*.80,.10,.10),.12*k,.09*k),.10*k)
    B=w(0,-.52,1.16);m=np.abs(g.d)<.014;P3=np.stack([g.X[m],g.F[m],g.Z[m]],1);v=P3-np.array(B);an=np.arctan2(v[:,0],-v[:,2]);g.d[m]-=.0020*np.sin(an*30+ruido(P3*24)*2.)+.0011*ruido(P3*90)
    g.add(g.ell(B,R(.47,.47,.41)),.03*k);r=np.random.default_rng(6)
    for q in range(5):a=q*1.257;T=[tuple(np.array(B)+k*np.array((np.cos(a+t)*(.42-.05*t),np.sin(a+t)*(.42-.05*t),-.05+.16*t))) for t in np.linspace(0,2.2,9)];g.add(g.tube(T,[.05*k]+[.105*k]*7+[.04*k],n=18),.02*k)
    P['pelo']=(g,['a_cabeza'],6500);return dict(cab=cab,partes=P,puntas=PT)
