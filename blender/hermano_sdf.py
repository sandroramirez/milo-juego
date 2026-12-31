"""Tyrion, el hermano de Milo: pitbull chocolate de pecho blanco, hecho a partir de sus fotos. Mismos ejes y mismos huesos que Milo."""
import numpy as np
from mathutils import Vector,noise
from milo_sdf import Field,srgb,ss,ojo
TAIL=[(0,-.325,.452),(0,-.405,.432),(0,-.478,.385),(0,-.538,.337),(0,-.592,.305),(0,-.640,.298)]
TR=[.030,.0215,.0170,.0130,.0095,.0055]
def body():
    g=Field((-.19,-.67,-.006),(.19,.67,.76),.0039);c=g.cap;e=g.ell
    g.add(g.tube([(0,-.315,.415),(0,-.235,.425),(0,-.120,.425),(0,.010,.405),(0,.130,.385),(0,.225,.400),(0,.300,.470),(0,.360,.545),(0,.415,.605)],
                 [.070,.089,.084,.097,.122,.117,.105,.099,.090],[1.02,1.04,1.0,.98,.96,1.0,1.02,1.02,1.],50))
    g.add(e((0,.232,.350),(.080,.060,.078)),.07)
    for s in(-1,1):
        g.add(e((s*.052,.200,.330),(.050,.055,.062)),.05)          # pectorales
        g.add(e((s*.082,.150,.405),(.048,.085,.095)),.05)          # hombro
        g.add(e((s*.040,.300,.500),(.038,.075,.060)),.05)          # cuello musculoso
    g.add(e((0,.110,.480),(.060,.120,.045)),.08)
    # cabeza ancha, hocico cuadrado y belfos llenos
    g.add(e((0,.450,.654),(.086,.084,.080)),.03)
    for s in(-1,1):
        g.add(e((s*.059,.462,.604),(.044,.058,.054)),.03)
        g.add(e((s*.037,.446,.711),(.037,.054,.026)),.03)
    g.cut(c((0,.512,.716),(0,.430,.746),.0048,.0048),.022)                           # surco de la frente
    g.add(c((0,.498,.606),(0,.588,.601),.061,.053,1.06,.92),.035)
    g.add(c((0,.505,.640),(0,.597,.629),.027,.025,1.25),.02)
    for s in(-1,1):
        g.add(c((s*.036,.545,.582),(s*.030,.602,.578),.036,.031,.95,1.12),.018)
        g.add(e((s*.050,.496,.681),(.026,.025,.016)),.022)
        g.add(c((s*.060,.515,.630),(s*.036,.576,.622),.016,.012),.022)
        ojo(g,s,EC,ED,ER,1.5,.02,.74)
        g.add(e((s*.056,.545,.567),(.021,.042,.034)),.02)                              # labio colgante
        g.cut(c((s*.074,.470,.578),(s*.056,.577,.560),.0030,.0022),.006)                # comisura
    g.add(e((0,.6270,.6250),(.0275,.0200,.0190)),.011)
    for s in(-1,1):
        g.add(e((s*.0175,.6300,.6190),(.0118,.0155,.0125)),.006)
        g.cut(g.elo((s*.0140,.6475,.6200),((1,0,0),(0,.97,.2),(0,-.2,.97)),(.0066,.0125,.0062)),.0036)
        g.cut(c((s*.0175,.6430,.6170),(s*.0275,.6320,.6120),.0028,.0016),.003)
    g.cut(c((0,.6505,.6170),(0,.6360,.5680),.0024,.0026),.0045)
    for s in(-1,1):
        g.add(c((s*.092,.185,.360),(s*.104,.140,.235),.066,.046,.80),.05)
        g.add(c((s*.104,.140,.235),(s*.095,.165,.090),.042,.030,.95),.028)
        g.add(c((s*.095,.165,.090),(s*.096,.180,.036),.030,.028),.018)
        g.add(e((s*.097,.196,.0285),(.0375,.044,.0265)),.02)
        g.add(e((s*.105,.138,.285),(.036,.046,.075)),.035)                              # triceps
        for i,o in enumerate((-.0285,-.0098,.0098,.0285)):
            q=-.0095 if i in(0,3) else 0
            g.add(c((s*.097+o*.85,.198+q,.0325),(s*.097+o*1.02,.2245+q,.0325),.0152,.0158),.008);g.add(c((s*.097+o*1.02,.2245+q,.0310),(s*.097+o*1.12,.2470+q,.0165),.0155,.0134),.005)
        g.add(c((s*.066,-.225,.390),(s*.098,-.170,.240),.094,.056,.76),.07)
        g.add(c((s*.098,-.170,.240),(s*.088,-.312,.130),.050,.027,.92),.03)
        g.add(c((s*.088,-.312,.130),(s*.088,-.290,.040),.0265,.0265),.018)
        g.add(e((s*.089,-.270,.0260),(.034,.042,.0245)),.02)
        g.add(e((s*.092,-.262,.330),(.044,.070,.090)),.05)                              # muslo
        for i,o in enumerate((-.0260,-.0090,.0090,.0260)):
            q=-.0090 if i in(0,3) else 0
            g.add(c((s*.089+o*.85,-.270+q,.0298),(s*.089+o*1.02,-.2465+q,.0298),.0140,.0146),.008);g.add(c((s*.089+o*1.02,-.2465+q,.0285),(s*.089+o*1.12,-.2260+q,.0152),.0143,.0124),.005)
    g.add(g.tube(TAIL,TR),.04)
    return g.mesh()
def jaw():
    g=Field((-.08,.42,.50),(.08,.64,.63),.0030)
    g.add(g.cap((0,.478,.562),(0,.582,.5490),.050,.036,1.06,.62));g.add(g.cap((0,.49,.548),(0,.560,.543),.034,.026,1,.7),.015)
    g.cut(g.cap((0,.50,.594),(0,.585,.580),.026,.018,1,.75),.005)
    return g.mesh()
def tongue():
    from milo_sdf import lengua
    return lengua(Field((-.06,.45,.46),(.06,.70,.65),.0022),[(0,.495,.5880),(0,.540,.5860),(0,.580,.5830),(0,.602,.5790),(0,.617,.5680),(0,.621,.5480),(0,.618,.5250)],[.0200,.0250,.0250,.0245,.0250,.0240,.0140],[.0060,.0066,.0068,.0064,.0060,.0056,.0044],.0058)
def ear(s):
    """oreja parada: una lámina en forma de copa que sube, se dobla hacia fuera y acaba en punta"""
    from scipy.interpolate import PchipInterpolator as I
    U=[0,.22,.45,.62,.74,.87,1];q=np.linspace(0,1,96)
    C=np.stack([I(U,v)(q) for v in([.060,.076,.089,.098,.1110,.1340,.1560],[.438,.436,.433,.431,.432,.436,.441],[.652,.706,.756,.791,.8060,.8030,.7850])],1)
    A=I(U,[.0170,.0440,.0440,.0340,.0245,.0180,.0044])(q);K=I(U,[.62,.60,.52,.42,.30,.20,.10])(q);G=I(U,[.0060,.0046,.0042,.0042,.0046,.0052,.0040])(q);B=I(U,[0,0,.05,.25,.6,.9,1.])(q)
    T=np.gradient(C,axis=0);T/=np.linalg.norm(T,axis=1)[:,None];W=np.array((.80,-.60,0))*(1-B)[:,None]+np.array((.10,-1.,.05))*B[:,None];W-=T*(W*T).sum(1)[:,None];W/=np.linalg.norm(W,axis=1)[:,None];N=np.cross(W,T);N*=np.sign(N[0]@np.array((.6,.8,0)))
    m=46;w=np.linspace(-1,1,m);V=[]
    for lado in(1,-1):
        for i in range(len(q)):
            for k in w:
                borde=np.sqrt(max(1-abs(k)**6,.02));on=.0016*np.sin(k*5+q[i]*13)*(q[i]<.7);d=C[i]+W[i]*k*A[i]+N[i]*(A[i]*K[i]*(k*k-.35)+on+lado*G[i]*.5*borde);V.append(d*np.array((s,1,1)))
    V=np.array(V);n=len(q)*m;F=[];ix=lambda l,i,k:l*n+i*m+k
    for i in range(len(q)-1):
        for k in range(m-1):
            a,b,c,d=ix(0,i,k),ix(0,i,k+1),ix(0,i+1,k+1),ix(0,i+1,k);F+=[(a,b,c),(a,c,d)];a,b,c,d=ix(1,i,k),ix(1,i,k+1),ix(1,i+1,k+1),ix(1,i+1,k);F+=[(a,c,b),(a,d,c)]
        for k,z in((0,1),(m-1,0)):
            a,b,c,d=ix(0,i,k),ix(1,i,k),ix(1,i+1,k),ix(0,i+1,k);F+=[(a,b,c),(a,c,d)] if z else [(a,c,b),(a,d,c)]
    for i,z in((0,0),(len(q)-1,1)):
        for k in range(m-1):
            a,b,c,d=ix(0,i,k),ix(0,i,k+1),ix(1,i,k+1),ix(1,i,k);F+=[(a,b,c),(a,c,d)] if z else [(a,c,b),(a,d,c)]
    return V,np.array(F)
CHOC,CHOC2,TAN,TAN2,NOSE,PAD,LID=[srgb(*c) for c in((105,81,68),(76,57,48),(128,102,87),(110,86,73),(110,80,75),(96,70,64),(74,50,42))]
BLANCO=srgb(248,247,246)*1.08;ROSA=srgb(204,156,145);LABIO=srgb(122,90,79)
def coat(P,N,part,D):
    x,f,z=np.abs(P[:,0]),P[:,1],P[:,2];sg=np.sign(P[:,0])
    n=D.ruido(P*20);n2=D.ruido(P*75+7);n3=D.ruido(P*34+21);j=n*.012+n2*.005
    O=np.zeros(len(P));m=O.copy();fur=np.ones(len(P));osc=O.copy();al=O.copy();lab=O.copy();bl=O.copy();rosa=O.copy();lv=O.copy()
    if part=='body':
        m=np.maximum(m,ss(.35,-.6,N[:,2])*ss(.42,.34,z+j)*(f<.2)*.40);m=np.maximum(m,ss(-.28,-.33,f)*ss(0,-.5,N[:,1])*(1-ss(.03,.07,x))*.35)
        # pecho: del cuello baja ancho, con el borde desflecado, y acaba en punta entre las patas
        h=np.interp(z,[.225,.262,.300,.335,.375,.420,.455,.490,.530,.565,.590],[0,.012,.030,.056,.084,.098,.086,.062,.050,.038,.0]);jj=n*.018+n3*.012+n2*.006
        mech=D.ruido(np.c_[P[:,0]*170,P[:,1]*90,P[:,2]*95])*.009;bl=ss(-.0028,.0028,h-x-.002*sg+(jj+mech)*np.minimum(1,h/.03))*ss(-.30,.05,N[:,1]-N[:,2]*.75)*(h>.002)*(f>.13)*ss(-.006,.014,f-(.200+(z-.42)*.85)+jj)*(1-ss(.500,.530,f-np.maximum(0,.56-z)*.4))
        # línea de la frente a la trufa: ancha arriba, casi se pierde entre los ojos y vuelve sobre el hocico
        an=np.interp(f,[.452,.466,.484,.503,.520,.545,.580,.606,.618],[0,.0026,.0048,.0030,.0012,.0016,.0032,.0046,0]);lin=ss(-.0016,.0016,an-np.abs(P[:,0]+.0014*np.sin(f*70))+n2*.0012)*(f>.45)*(z>.625);bl=np.maximum(bl,lin*(.55+.41*np.abs(np.clip((f-.522)/.03,-1,1))))
        # patas: dedos blancos y una franja por dentro de la pata izquierda
        dl=ss(.200,.226,f+jj*.5)*(1-ss(.036,.052,z+j))*(f>.05);dt=ss(-.272,-.246,f+jj*.5)*(1-ss(.034,.050,z+j))*(f<-.15);bl=np.maximum(bl,np.maximum(dl*np.where(sg>0,1,.92),dt))
        fr=(sg>0)*(f>.13)*ss(.003,-.003,np.abs(f-(.182+(.25-z)*.02))-.0065+jj*.35)*(z<.290)*ss(-.05,-.5,N[:,0]*sg);bl=np.maximum(bl,fr*ss(.02,.05,z)*.95);bl=np.maximum(bl,(sg>0)*(f>.10)*(1-ss(.050,.066,z+jj*1.4))*ss(.05,-.25,N[:,0]*sg)*.95)
        hoc=ss(.545,.60,f+j)*ss(.535,.56,z);osc=hoc*.12;lv=ss(.560,.612,f+j)*(1-ss(.598,.612,z+j))*ss(.525,.54,z)*.40
        osc=np.maximum(osc,(1-ss(.8,1.7,np.sqrt(((x-EC[0])/.028)**2+((f-EC[1]-.004)/.026)**2+((z-EC[2])/.022)**2)))*.22)
        osc=np.maximum(osc,(1-ss(.5,1.5,np.sqrt(((x-.050)/.016)**2+((f-.505)/.02)**2+((z-.6900)/.009)**2)))*.45)     # ceja oscura
        d=np.sqrt((x/.0290)**2+((f-.6285)/.0225)**2+((z-.6225)/.0208)**2);nose=(1-ss(1.0,1.10,d))*(z>.598)*(f>.612);fur*=1-nose;bl*=1-nose
        borde=np.exp(-((d-1.13)/.07)**2)*(z>.598)*(f>.608);al-=borde*.0007;lab=np.maximum(lab,borde*.12);al-=.0008*nose*D.granos(P,360)
        pad=(z<.0100)&(N[:,2]<-.35);fur=fur*(1-pad)
        c=np.array(EC);a=np.array(ED)/np.linalg.norm(ED);q=np.c_[x,f,z]-c;pr=q@a;lat=np.sqrt(np.maximum((q**2).sum(1)-pr**2,0));hueco=(np.sqrt((q**2).sum(1))<ER*1.24)&(pr>0);par=hueco*(1-ss(ER*.98,ER*1.16,lat));fur*=1-par
        lab=np.maximum(lab,ss(.010,.002,np.abs(z-(.560+(.577-f)*.17)))*ss(.462,.480,f)*(x>.03)*.45)
        # puntos de los bigotes y dos lunares con pelo largo en la mejilla
        for i in range(4):
            for k in range(3):
                c0=np.array((.052-.0035*k+.002*i,.590-.0125*i,.602-.0085*k));q0=(x-c0[0])**2+(f-c0[1])**2+(z-c0[2])**2;e0=np.exp(-q0/.0022**2);osc=np.maximum(osc,e0*.75);al-=e0*.0006
        for c0 in((.093,.492,.612),(.079,.500,.570)):
            e0=np.exp(-((x-c0[0])**2+(f-c0[1])**2+(z-c0[2])**2)/.0046**2);m=np.maximum(m,e0*.9);al+=e0*.0014
        al+=D.pliegues(P,[((.024,.462,.736),(1,.30,0),.0150,.0026,(.048,.050,.028)),((.045,.560,.628),(.35,1,.5),.0135,.0010,(.022,.026,.018)),((0,.350,.545),(.30,1,-.7),.0330,.0006,(.110,.080,.110)),((.076,.500,.600),(.5,1,.5),.0190,.0012,(.035,.055,.045)),((.088,-.300,.135),(0,.35,1),.0150,.0014,(.040,.040,.040)),((.096,.165,.120),(0,-.2,1),.0170,.0011,(.040,.045,.040)),((.095,.110,.330),(.2,1,.5),.0330,.0004,(.050,.080,.070))],j)
        al+=.0011*np.exp(-(((x-.085)/.035)**2+((z-.330)/.090)**2+((f-.02)/.150)**2))*np.sin(f*150+z*30)*ss(.2,.6,N[:,0]*sg)   # costillas insinuadas
    if part=='jaw':m=np.full(len(P),.25);lv=ss(.55,.585,f)*.40;fur=(N[:,2]<.35)*.7;lab=ss(.1,.5,N[:,2])*.7;bl=(1-ss(.500,.520,f+j))*(x<.030)*(N[:,2]<0)*.9
    if part=='ear':
        g_=ss(.775,.812,z+(x-.095)*.55)[:,None];rf=np.array((.6,.8,0))*(1-g_)+np.array((-.25,.25,-1.))*g_;den=(N[:,0]*sg*rf[:,0]+N[:,1]*rf[:,1]+N[:,2]*rf[:,2])>.10;sub=ss(.715,.760,z+n*.014);centro=np.exp(-((x-(.098+(z-.77)*.20))/.028)**2);zz=np.clip((z-.652)/.139,0,1);kw=((x-(.060+.038*zz))*.8-(f-(.438-.007*zz))*.6)/.042;rosa=den*(.15+.85*sub)*(.60+.40*centro)*(.90+.25*n)*ss(-.75,-.15,kw+n*.25+n2*.15);fur=np.where(den,.30,1.);osc=np.where(den,.0,ss(.78,.80,z)*.35);al+=np.where(den,.0016*D.ruido(P*np.array((70,70,28))),.0006*D.ruido(P*50))
    k=np.clip(.5+n*.8+n2*.3,0,1)[:,None];c=CHOC*(1-k*.6)+CHOC2*k*.6
    if part=='body':b=(ss(.40,.52,z)*ss(.35,.15,f)*.45)[:,None];c=c*(1-b)+CHOC2*b
    mez=lambda c,k,q:c*(1-k[:,None])+q*k[:,None]
    t=TAN*(1-k*.5)+TAN2*k*.5;c=c*(1-m[:,None])+t*m[:,None];c=mez(c,osc,srgb(56,38,30));c=mez(c,lv,LABIO);c=mez(c,np.clip(rosa,0,1),ROSA);c=mez(c,np.clip(bl,0,1),BLANCO*(.93+.10*n2[:,None]));c=mez(c,lab,LID)
    if part=='body':
        c=mez(c,par,srgb(100,70,60));c=c*(1-nose[:,None])+NOSE*(.8+.35*D.granos(P,360)[:,None])*nose[:,None];c=np.where(pad[:,None],PAD,c)
    if part=='jaw':top=ss(.45,.8,N[:,2])[:,None];c=c*(1-top)+srgb(118,62,62)*top
    return c,np.clip(fur,0,1),al
PELO=dict(ancho=.00085,largo=.0095,alto=.00018,contraste=.30);IRIS=((204,182,128),(158,132,82),(72,54,36))
BIGOTES=[((.0190,.300,.2950),(.85,.25,-.25),.024),((.0200,.292,.2900),(.9,.10,-.35),.026),((.0205,.284,.2960),(.92,-.05,-.05),.022),((.0140,.302,.2830),(.5,.3,-.8),.016)]
BIGOTES=[(tuple(v*2.0 for v in p),d,l*2) for p,d,l in BIGOTES];CARA=(.415,.52);PIE=.085;TRIS=34000;UNA=(172,142,128);BIG=(92,72,62)
def unas():
    for s,n in((1,'L'),(-1,'R')):
        for i,o in enumerate((-.0285,-.0098,.0098,.0285)):yield((s*.097+o*1.13,.2545-(.0095 if i in(0,3) else 0),.0195),(o*1.8,1,-.45),.0185,.0062,'fpaw'+n)
        for i,o in enumerate((-.0260,-.0090,.0090,.0260)):yield((s*.089+o*1.13,-.2190-(.009 if i in(0,3) else 0),.0180),(o*1.8,1,-.45),.0165,.0056,'hpaw'+n)
def huesos(EC,ED):
    H=[('root',None,(0,-.05,0),(0,.05,0),0),('hips','root',(0,-.240,.425),(0,-.32,.430),1),('spine1','root',(0,-.240,.425),(0,-.110,.428),1),('spine2','spine1',(0,-.110,.428),(0,.035,.415),1),
    ('chest','spine2',(0,.035,.415),(0,.215,.425),1),('neck1','chest',(0,.215,.430),(0,.320,.505),1),('neck2','neck1',(0,.320,.505),(0,.425,.610),1),('head','neck2',(0,.425,.610),(0,.62,.610),1),
    ('jaw','head',(0,.478,.580),(0,.59,.562),0),('tongue','jaw',(0,.50,.583),(0,.60,.570),0)]
    for i in range(5):H.append((f'tail{i+1}','hips' if i==0 else f'tail{i}',TAIL[i],TAIL[i+1],1))
    for s,n in((1,'L'),(-1,'R')):
        H+=[('ear1'+n,'head',(s*.070,.438,.706),(s*.098,.431,.788),0),('ear2'+n,'ear1'+n,(s*.098,.431,.788),(s*.156,.441,.785),0)]
        H+=[(k+n,'head',tuple(EC(s)),tuple(EC(s)+ED(s)*.03),0) for k in('eye','lidU','lidD')]
        H+=[('farm'+n,'chest',(s*.092,.185,.345),(s*.104,.140,.232),1),('fleg'+n,'farm'+n,(s*.104,.140,.232),(s*.095,.168,.070),1),('fpaw'+n,'fleg'+n,(s*.095,.168,.070),(s*.097,.240,.018),1),
        ('thigh'+n,'hips',(s*.072,-.232,.372),(s*.098,-.170,.240),1),('shin'+n,'thigh'+n,(s*.098,-.170,.240),(s*.088,-.312,.130),1),('hock'+n,'shin'+n,(s*.088,-.312,.130),(s*.088,-.290,.040),1),('hpaw'+n,'hock'+n,(s*.088,-.290,.040),(s*.089,-.228,.016),1)]
    return H
ER=.0178;EC=(.0540,.5055,.6510);ED=(.60,.79,.06);CAB=(.475,.50);OZ=((.712,.690),(.655,.668));RATIO=.13;ESC=2.0
def pesos_oreja(c):return float(ss(.764,.803,c.z+max(0,abs(c.x)-.112)*2)),float(ss(.742,.712,c.z))
def collar():
    """por dónde pasa el collar: centro, eje del cuello, radio máximo y medio ancho de la cinta"""
    return (0,.330,.522),(0,.66,.75),.20,.0150
