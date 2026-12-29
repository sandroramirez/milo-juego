"""Construye a una persona: malla continua, piel, tela y pelo pintados, huesos y gestos.  Uso: python3 gente.py lucia|mateo|abuela [--render]"""
import os,sys
H=os.path.dirname(os.path.abspath(__file__));QUIEN=sys.argv[1];src=open(os.path.join(H,'perro.py')).read()
src=src[:src.index("parts={};E_=2.3 if")].replace("QUIEN=sys.argv[1] if len(sys.argv)>1 else 'milo'",f"QUIEN='{QUIEN}'").replace("importlib.import_module(QUIEN+'_sdf')","importlib.import_module('milo_sdf')")
todo=open(os.path.join(H,'perro.py')).read();esf=todo[todo.index("def sphere("):todo.index("m3=matT('ojo'")];exec(compile(src+esf,'herramientas','exec'))
import gente_sdf as G
from detalle import ruido,granos,rellena
AB=QUIEN=='abuela';L_=QUIEN=='lucia';d=G.abuela() if AB else G.nino(QUIEN);cab=d['cab'];PIV,PAD,SEG=(G.PIVA,G.PADA,G.SEGA) if AB else(G.PIV,G.PADRE,G.SEG);ss=G.ss;k=cab.k;NC='a_cabeza' if AB else 'cabeza';PRE='' if AB else QUIEN+'_'
rgb=lambda *c:srgb(*c)
PIEL=rgb(*((214,158,126) if AB else (216,158,120) if L_ else (188,130,94)));ROJO=rgb(*((206,112,96) if AB else (214,108,86) if L_ else (182,92,70)));LABIO=rgb(*((184,98,92) if AB else (176,84,76) if L_ else (150,76,66)));PELOc=rgb(*((206,200,194) if AB else (76,44,28) if L_ else (46,30,22)))
Pt=[(np.array(a),np.array(t),np.array(n)) for a,t,n,_ in d['puntas']]
def rel(P):return (P-cab.c)/k/np.array((cab.p['ancho'],1,1))
def punto(u,c,r,e=.5):q=np.sqrt((((u-np.array(c))/np.array(r))**2).sum(1));return 1-ss(1-e,1+e,q)
def lineas(P,L,j=0):
    """arrugas finas: curva, ancho, hondura"""
    r=np.zeros(len(P),np.float32)
    for T,w,h in L:
        T=np.array(T,float);D=np.full(len(P),9.)
        for a,b in zip(T[:-1],T[1:]):
            v=b-a;t=np.clip(((P-a)@v)/(v@v),0,1);D=np.minimum(D,np.linalg.norm(P-a-t[:,None]*v,axis=1))
        r-=h*np.exp(-(D/w)**2)
    return r
def piel(P,N,part,D):
    n=ruido(P*30);n2=ruido(P*110+5);c=PIEL*(1+.05*n[:,None]+.04*n2[:,None]);al=.00010*granos(P,900)+.00007*ruido(P*700);R_=np.zeros(len(P));u=rel(P);x=np.abs(u[:,0]);U_=np.c_[x,u[:,1],u[:,2]];c=c*np.ones((len(P),3))
    def mez(col,m):
        nonlocal c;c=c*(1-m[:,None])+col*m[:,None]
    if part=='cara':
        mez(ROJO,punto(U_,(.42,.62,-.33),(.26,.30,.20),.75)*(.42 if not AB else .36));mez(ROJO,punto(U_,(0,1.0,-.24),(.15,.16,.13),.7)*.34);mez(ROJO,punto(U_,(.84,0,-.05),(.14,.24,.30),.5)*.40)
        mez(ROJO*.8,punto(U_,(.335,.80,-.02),(.24,.20,.14),.6)*.16);mez(PIEL*.62,np.exp(-((U_[:,2]+.02)/.20)**2)*ss(.12,.24,np.abs(U_[:,2]))*0)
        dz=u[:,2]-G.ZB(x);an=np.clip(1-(x/.225)**2,0,1);arr=(.058*(1-.32*np.exp(-(x/.030)**2))*an**.6);aba=.088*an**.7;lab=np.where(dz>0,1-ss(arr*.80,arr*1.12+1e-4,dz),1-ss(aba*.85,aba*1.12+1e-4,-dz))*(an>0)*(u[:,1]>.60);mez(LABIO,lab*(.62 if not L_ else .72));al-=lab*.00016*np.abs(ruido(np.c_[P[:,0]*900,P[:,1]*60,P[:,2]*60]))
        den=(u[:,1]<.80-1.2*x*x)&(np.abs(u[:,2]+.560)<.09)&(x<.2)&(u[:,1]>.2);mez(rgb(92,34,34),den*1.)
        mez(PIEL*.40,punto(U_,(.055,.965,-.335),(.034,.05,.028),.5)*.9)
        E=np.array((cab.p['ox'],cab.p['of'],cab.p['oz']));q=U_-E;ed=np.array(cab.ED)/np.linalg.norm(cab.ED);pr=q@ed;lat=np.sqrt(np.maximum((q**2).sum(1)-pr**2,0));o=cab.p['ojo'];hu=(np.sqrt((q**2).sum(1))<o*1.32)&(pr>0);par=hu*(1-ss(o*.90,o*1.06,lat));mez(ROJO*.8,par*.20)
        # pestañas y pliegue del párpado
        al+=lineas(U_*k,[([(E[0]-.17,E[1]+.13,.165),(E[0],E[1]+.20,.205),(E[0]+.17,E[1]+.08,.150)],.0011,.0007)])
        if AB:
            a=lambda *t:[tuple(v*k for v in p) for p in t];al+=lineas(U_*k,[(a((.20,.86,-.30),(.30,.77,-.46),(.32,.70,-.62)),.0030,.0016),(a((.18,.82,-.17),(.34,.80,-.215),(.50,.66,-.16)),.0024,.0010),(a((.55,.55,.02),(.68,.40,.07)),.0013,.0008),(a((.55,.54,-.03),(.70,.38,-.05)),.0013,.0008),(a((.54,.54,-.08),(.68,.36,-.15)),.0013,.0008),(a((.25,.80,-.60),(.26,.72,-.72)),.0020,.0009)]+[(a((0,.86,h_),(.25,.82,h_+.015),(.48,.66,h_-.01)),.0016,.0006) for h_ in(.30,.40,.50)]+[(a((.0,.32,z),(.2,.24,z+.02)),.0030,.0012) for z in(-1.12,-1.26,-1.42)]);man=(ruido(P*70)>.52)*ss(.3,.6,np.abs(u[:,0])+u[:,2]*.4);mez(PIEL*.72,man*.22)
        elif L_:pe=(granos(P,120)>.93)*punto(U_,(.26,.80,-.28),(.34,.25,.12),.5);mez(rgb(120,66,42),pe*.55)
        ca=ss(.78,.98,np.sqrt((u[:,0]/.80)**2+((u[:,1]+.10)/.95)**2))*ss(.45,.75,u[:,2]-.35*ss(.3,.7,u[:,1]));mez(PELOc,np.clip(ca,0,1)*.65)
    if part in('brazos','manos'):
        for a,t,nn in Pt:
            q=P-(a+t*.0005);lo=q@t;up=q@nn;la=np.linalg.norm(q-lo[:,None]*t-up[:,None]*nn,axis=1);esc=.0066*(1.16 if AB else .86);un=(up>0)*(la<esc*.80)*(np.abs(lo)<esc*1.25);mez(rgb(226,176,158) if not L_ else rgb(230,150,150),un*.72);al+=un*.00025;mez(ROJO,np.exp(-((q**2).sum(1))/(esc*2.2)**2)*.28)
            for s_ in(1.75,3.8):al-=.00035*np.exp(-((lo+esc*s_*1.6)/(.0011))**2)*(la<esc*1.5)*(np.abs(up)<esc*1.6)
        if AB:al+=.0005*ruido(np.c_[P[:,0]*140,P[:,1]*30,P[:,2]*140])*(N[:,2]*0+1);mez(ROJO*.9,np.clip(ruido(P*60)-.35,0,1)*.4)
    if part=='piernas' and not AB:
        mez(ROJO,np.exp(-(((x*k*cab.p['ancho']-.060)/.03)**2+((P[:,2]-.308)/.028)**2))*(P[:,1]>.02)*.35);ven=(np.abs(P[:,0]-.060)<.021)&(np.abs(P[:,2]-.312+(P[:,0]-.06)*.35)<.0105)&(P[:,1]>.02);mez(rgb(232,206,170),ven*1.);al+=ven*.0007
        me=P[:,2]<.150;mez(rgb(240,238,232),me*1.);al+=me*.0008*np.sin(np.arctan2(P[:,1],np.abs(P[:,0])-.061)*22);ray=me&((np.abs(P[:,2]-.135)<.0045)|(np.abs(P[:,2]-.122)<.0030));mez(rgb(52,120,132),ray*1.)
    if part=='piernas' and AB:c=rgb(224,198,172)*(1+.05*n[:,None])*np.ones((len(P),3));al=al*0+.0004*np.sin(P[:,2]*900+ruido(P*60)*2)
    return c,np.zeros(len(P)),al
def tela(P,N,part,D):
    n=ruido(P*24);n2=ruido(P*130+2);x,f,z=P.T;an=np.arctan2(f,x);al=.0007*ruido(P*55)+.0003*n2;c=np.ones((len(P),3))
    def mez(col,m):
        nonlocal c;c=c*(1-m[:,None])+col*m[:,None]
    def punto_(w,h,A):   # tejido de punto: espigas
        lado=np.abs(N[:,0])>np.abs(N[:,1]);q=np.where(lado,f,x)/w;r=z/h+np.abs((q%1)-.5)*1.25;return A*(np.abs(np.sin(r*3.1416))**.6*(1-(np.abs((q%1)-.5)*2)**6)),(np.abs((q%1)-.5)*2)**6
    if part=='ropa1':
        if AB:
            c=rgb(214,150,62)*c;h,b=punto_(.0088,.0078,.0016);al+=h;mez(rgb(150,96,34),b*.40)
            for x0 in(.062,.112):
                tr=(np.abs(np.abs(x)-x0)<.017)&(f>.03)&(z<.93);w=np.sin((np.abs(x)-x0)/.0068+np.sin(z*105)*1.55);al+=tr*.0030*np.clip(w,0,1)**.7;mez(rgb(232,176,88),tr*np.clip(w,0,1)*.30);mez(rgb(140,88,30),tr*np.clip(-w,0,1)*.30)
            ab=np.exp(-(x/.0022)**2)*(f>.03);al-=ab*.0030;mez(rgb(96,58,22),ab*.8);ban=(np.abs(np.abs(x)-.0125)<.0105)&(f>.03);al+=ban*.0012
            pu=(np.linalg.norm(P-np.array((.221,.178,.683)),axis=1)<.052)|(np.linalg.norm(P-np.array((-.166,.200,.688)),axis=1)<.052);al+=pu*.0014*np.sin(f*0+np.arctan2(z-.685,np.abs(x)-.19)*30)
        elif L_:
            c=rgb(236,178,64)*c;h,b=punto_(.0068,.0062,.0011);al+=h;mez(rgb(186,120,30),b*.34)
            g_=np.clip((z-.690)/.004,0,1)*np.clip((.745-z)/.004,0,1)*(np.abs(x)<.105);q=(x/.0085+.5).astype(int);t=np.abs(((z-.7175)/.0095+(np.floor(an*9.5)%2)*0))
            fl=np.zeros(len(P))
            for i in range(-3,4):dx,dz=x-i*.030,z-.720;r_=np.hypot(dx,dz);fl=np.maximum(fl,(r_<.0085*(.62+.38*np.cos(5*np.arctan2(dz,dx))))*(np.abs(x)<.105)*(f>.03));
            mez(rgb(250,244,230),fl*1.);ce=np.zeros(len(P))
            for i in range(-3,4):ce=np.maximum(ce,np.hypot(x-i*.030,z-.720)<.0030)
            mez(rgb(206,74,62),ce*(f>.03));fr=((np.abs(z-.700)<.0022)|(np.abs(z-.740)<.0022));mez(rgb(206,74,62),fr*(np.abs(x)<.112)*1.);rib=(z<.522)|(z>.555)*(np.abs(x)>.135)*(z<.580);al+=rib*.0013*np.sin(np.where(np.abs(x)>.135,np.arctan2(f,np.abs(x)-.157)*20,an*46));cu=(np.hypot(x/1.12,f-.006)<(.070 if L_ else .062))&(z>.80);mez(rgb(250,244,230),cu*1.)
        else:
            c=rgb(46,118,130)*c;s_=((z-.004*np.sin(an*2))%.034)<.0095;mez(rgb(236,226,204),s_*1.);cu=(np.hypot(x/1.12,f-.006)<(.070 if L_ else .062))&(z>.80);mez(rgb(28,84,96),cu*1.);do=(np.abs(z-.529)<.0008)|((np.abs(z-.702)<.0008)&(np.abs(x)>.1));al-=do*.0008
        c=c*(1+.07*n[:,None]+.06*n2[:,None])
    if part=='ropa2':
        if AB:
            c=rgb(98,58,104)*c;q=np.stack([np.where((np.abs(N[:,0])>.62),f,x),np.where(N[:,2]>.6,f+x*(np.abs(N[:,0])>.62),z)],1)/.046;I=np.floor(q);h1=(np.sin(I[:,0]*127.1+I[:,1]*311.7)*43758.5)%1;h2=(np.sin(I[:,0]*269.5+I[:,1]*183.3)*43758.5)%1;w=q-I-np.c_[.3+.4*h1,.3+.4*h2];r_=np.hypot(*w.T);pe=r_<.17*(.62+.38*np.cos(5*np.arctan2(w[:,1],w[:,0])+h1*6));mez(rgb(226,190,204),pe*.85);mez(rgb(236,180,84),(r_<.045)*1.);ho=(np.hypot(w[:,0]-.20,w[:,1]+.10)<.050)|(np.hypot(w[:,0]+.18,w[:,1]+.14)<.045);mez(rgb(112,138,96),ho*.8);al-=(np.abs(z-.235)<.0011)*.0010
        elif L_:
            c=rgb(62,88,136)*c;tw=np.sin((x+z)*2300)*.5;c=c*(1+.10*tw[:,None]);de=np.exp(-(((np.abs(x)-.060)/.026)**2+((z-.33)/.075)**2))*(f>.02);mez(rgb(122,146,182),de*.55);co=(np.abs(np.abs(x)-.104)<.0016)|(np.abs(z-.092)<.0010)|(np.abs(z-.102)<.0008);al-=co*.0010;mez(rgb(206,150,78),(((np.abs(np.abs(x)-.1005)<.0008)|(np.abs(z-.097)<.0008))&(((z+x)*260%1)<.6))*.9);bol=(np.abs(np.hypot(np.abs(x)-.075,(z-.585)*1.2)-.045)<.0010)*(f>.02)*(z<.575);mez(rgb(206,150,78),bol*.9);al-=bol*.0006
        else:
            c=rgb(176,144,100)*c;co=(np.abs(z-.356)<.0009)|(np.abs(z-.364)<.0007);al-=co*.0009;mez(rgb(128,100,64),co*.6);bs=(np.abs(np.abs(x)-.088)<.028)&(np.abs(z-.455)<.032)&(np.abs(f)<.05);bo=bs&((np.abs(np.abs(np.abs(x)-.088)-.027)<.0012)|(np.abs(np.abs(z-.455)-.031)<.0012)|(np.abs(z-.470)<.0010));al+=bs*.0012;mez(rgb(120,92,58),bo*.7)
        c=c*(1+.08*n[:,None]+.07*n2[:,None])
    if part=='cuello':c=rgb(246,238,222)*c*(1+.04*n[:,None])
    if part=='zapatos':
        if AB:
            c=rgb(182,58,54)*c;al+=.0012*ruido(P*320);sl=z<.0215;mez(rgb(226,204,170),sl*1.);pm=(z>.066)*(f>.575);mez(rgb(246,232,206),pm*1.);al+=pm*.0010*ruido(P*420);c=c*(1+.12*ruido(P*180)[:,None])
        else:
            c=rgb(*((206,64,58) if L_ else (238,236,230)))*c;sl=z<.0205;mez(rgb(248,244,236),sl*1.);al+=sl*.0005*np.sin(np.arctan2(f-.03,x)*60);pu=(f>.066)&(z<.052);mez(rgb(250,247,240) if L_ else rgb(206,206,204),pu*1.)
            for i in range(4):y=.018+i*.0145;zz=.0795-i*.0072;m=(np.abs(f-y-.0005)<.0048)&(z>zz-.004);mez(rgb(252,250,244) if L_ else rgb(56,72,92),m*1.)
            fr=(np.abs(z-.0300)<.0014);mez(rgb(150,38,38) if L_ else rgb(46,118,130),fr*.9);bo=(z>.083);mez(rgb(140,40,40) if L_ else rgb(178,180,182),bo*.8);c=c*(1+.05*n2[:,None]);mu=np.clip(ruido(P*50)-.1,0,1)*ss(.06,.0,z);mez(rgb(140,112,84),mu*.30)
    return c,np.zeros(len(P)),al
def pelo(P,N,part,D):
    n=ruido(P*26);u=rel(P);c=PELOc*(1+(.35 if AB else .10)*n[:,None])*np.ones((len(P),3));al=.0006*ruido(P*60)
    if not AB:c=c*(1+.9*ss(.1,1.,u[:,2])[:,None]*np.array((1.,.72,.55))*.55)
    if AB:c=c*(1-.20*np.clip(ruido(P*np.array((60,20,60))),0,1)[:,None]*np.array((.8,.9,1)))
    fu=np.ones(len(P))
    if L_:
        li=(np.linalg.norm((np.c_[np.abs(u[:,0]),u[:,1],u[:,2]]-np.array((1.00,-.36,.43)))/np.array((.10,.21,.21)),axis=1)<1.02)&(np.abs(u[:,0])>.93)&(np.abs(u[:,0])<1.075);c=np.where(li[:,None],rgb(214,68,62)*(1+.2*n[:,None]),c);fu=1-li*1.
    return c,fu,al
def peina(P,N):
    u=rel(P)
    if AB:B_=np.array((0,-.52,1.16));v=B_-u;r_=np.linalg.norm(u-B_,axis=1);a=np.cross(u-B_,(0,.25,1.));t=np.clip((r_-.50)/.12,0,1)[:,None];v=v/np.linalg.norm(v,axis=1)[:,None]*t+a/(np.linalg.norm(a,axis=1)[:,None]+1e-6)*(1-t)
    elif L_:s_=np.sign(u[:,0]);co=np.c_[s_*1.0,np.full(len(u),-.36),np.full(len(u),.42)];v=co-u;q=np.abs(u[:,0])>1.03;v=np.where(q[:,None],np.c_[s_*.12+.25*np.sin(u[:,2]*7),.1+0*s_,-np.ones(len(u))],v)
    else:v=np.stack([ruido(P*22),ruido(P*22+9),ruido(P*22+17)],1)
    v=v-N*(v*N).sum(1)[:,None];return v/(np.linalg.norm(v,axis=1)[:,None]+1e-6)
PELOh=dict(ancho=.0011,largo=.020 if not(QUIEN=='mateo') else .010,alto=.00034,contraste=.80);NADA=dict(ancho=.002,largo=.004,alto=0,contraste=0)
# ------------------------------------------------ mallas
def pesos(P,B,part):
    """cuánto sigue cada punto a cada hueso; por zonas, para que la manga no jale el costado"""
    if AB:
        R=dict(a_cuerpo=.135,a_brazo=.050,a_antebrazo=.040,a_cabeza=.05);D=[]
        for b in B:a,c=map(np.array,SEG[b]);v=c-a;t=np.clip(((P-a)@v)/(v@v),0,1);q=np.linalg.norm(P-a-t[:,None]*v,axis=1)-R[b];D.append(q if b=='a_cuerpo' else np.where(P[:,0]<.06,9,q))
        D=np.array(D);w=np.exp(-(D-D.min(0))/.012);w[w<.03]=0;return (w/w.sum(0)).T
    x,f,z=P.T;W={b:np.zeros(len(P)) for b in B};ax=np.abs(x);d_=ss(-.010,.010,x);lado=dict(L=d_,R=1-d_)
    if part in('ropa1','brazos'):
        zz=[.50,.56,.66,.74,.80];xb=np.interp(z,zz,[.136,.129,.109,.100,.106]);w=np.interp(z,zz,[.003,.003,.005,.013,.030]);a=ss(xb-w,xb+w,ax) if part=='ropa1' else np.ones(len(P));lado=dict(L=(x>0)*1.,R=(x<=0)*1.)
        if QUIEN=='mateo' and part=='ropa1':a=a*(z>.676)
        k_=ss(.672,.612,z)
        for s in 'LR':W['brazo'+s]+=a*(1-k_)*lado[s];W['ante'+s]+=a*k_*lado[s]
        if 'torso' in B:c_=ss(.625,.545,z);W['torso']+=(1-a)*(1-c_*.75);W['cadera']+=(1-a)*c_*.75
    else:
        c_=ss(.505,.572,z) if 'cadera' in B else 0*z;k_=ss(.338,.282,z)
        if 'cadera' in B:W['cadera']+=c_
        for s in 'LR':
            if 'muslo'+s in B:W['muslo'+s]+=(1-c_)*(1-k_)*lado[s];W['pierna'+s]+=(1-c_)*k_*lado[s]
            else:W['pierna'+s]+=lado[s]
    w=np.array([W[b] for b in B]);w[w<.01]=0;return (w/w.sum(0)).T
def malla(n,g,tris,suave):
    v,f=g.mesh();o=obj(PRE+n,v,f,1,suave);me=o.data
    if n=='cara':
        gr=o.vertex_groups.new(name='fino');u=rel(np.array([(q.co.x,-q.co.y,q.co.z) for q in me.vertices]));w=np.where(u[:,2]<-.95,1.,np.where((u[:,1]>.35)&(np.abs(u[:,2]+.2)<.62),.12,.70))
        for i,q in enumerate(w):gr.add([i],float(q),'REPLACE')
    bpy.context.view_layer.objects.active=o;mo=o.modifiers.new('d','DECIMATE');mo.ratio=min(1,tris/len(me.polygons))
    if n=='cara':mo.vertex_group='fino';mo.vertex_group_factor=1.
    bpy.ops.object.modifier_apply(modifier='d');o.vertex_groups.clear()
    for p in me.polygons:p.use_smooth=True
    return o
OB={};GR=dict(piel=[n for n in('cara','brazos','manos') if n in d['partes']]+([] if AB else ['piernas'] if 'piernas' in d['partes'] else []),ropa=[n for n in('ropa1','ropa2','zapatos','cuello') if n in d['partes']]+(['piernas'] if AB else []),pelo=['pelo'])
RT=dict(piel=int(RES*.5),ropa=RES if AB else int(RES*.75),pelo=RES//4*(1 if QUIEN=='mateo' else 1))
def une(grupo,partes):
    """cada parte se pinta en su lugar del mapa y luego se unen"""
    R=RT[grupo];C=np.zeros((R,R,3),np.float32);Nn=np.full((R,R,3),.5,np.float32);Nn[...,2]=1;os_=[]
    for n in partes:
        g,B,t=d['partes'][n];o=malla(n,g,t,3 if n in('cara','pelo','brazos','manos') else 4);despliega(o,[((lambda c:-c.y>cab.c[1]+.25*k and c.z>cab.c[2]-1.0*k),1.55),((lambda c:not(-c.y>cab.c[1]+.25*k and c.z>cab.c[2]-1.0*k)),.80)] if n=='cara' else [(lambda c:True,1.)],.004);os_.append((n,o,B))
    # reparto del mapa en filas según el área
    pes={'cara':.62,'brazos':.38,'manos':.38,'piernas':.36,'ropa1':.60,'ropa2':.56,'zapatos':.40,'cuello':.24,'pelo':1.};cajas=dict(piel=dict(cara=(0,0,.68),brazos=(.68,0,.32),manos=(.68,0,.32),piernas=(.68,.34,.32)),ropa=dict(ropa1=(0,0,.60),ropa2=(0,.60,.40) if AB else (0,.60,.40),zapatos=(.60,0,.40),cuello=(.60,.42,.24),piernas=(.60,.68,.24)),pelo=dict(pelo=(0,0,1.)))[grupo]
    for n,o,B in os_:
        x0,y0,e=cajas[n];q=int(R*e);fn=piel if grupo=='piel' or n=='piernas' else tela if grupo=='ropa' else pelo;ao=sombra(o,512 if n in('cara','ropa1') else 256);c_,n_=DT.pinta(*datos(o),q,fn,n,PELOh if grupo=='pelo' else NADA,1,ao,peina if grupo=='pelo' else None);x_,y_=int(x0*R),int(y0*R);C[y_:y_+q,x_:x_+q]=c_;Nn[y_:y_+q,x_:x_+q]=n_
        for l in o.data.uv_layers.active.data:l.uv=(l.uv.x*q/R+x_/R,l.uv.y*q/R+y_/R)
        P=np.array([(v.co.x,-v.co.y,v.co.z) for v in o.data.vertices]);W=np.ones((len(P),len(B))) if len(B)==1 or n=='cara' else pesos(P,B,n)
        if n=='cara':t=ss(-.98,-1.22,rel(P)[:,2]);W=np.c_[1-t,t]
        for j,b in enumerate(B):
            vg=o.vertex_groups.new(name=b)
            for i in np.nonzero(W[:,j]>0)[0]:vg.add([int(i)],float(W[i,j]),'REPLACE')
    m=matT('gente_'+grupo,imagen('c_'+grupo,C,1),imagen('n_'+grupo,Nn,0),dict(piel=.5,ropa=.85,pelo=.62)[grupo]);bpy.ops.object.select_all(action='DESELECT')
    for n,o,B in os_:o.data.materials.clear();o.data.materials.append(m);o.select_set(True)
    o=os_[0][1];bpy.context.view_layer.objects.active=o
    if len(os_)>1:bpy.ops.object.join()
    o.name=PRE+grupo;o.data.name=o.name;OB[grupo]=o;print(grupo,len(o.data.polygons));return o
for g_,p_ in GR.items():une(g_,p_)
def simple(n,V,F,col,rough,b,sm=0,alfa_=None):
    o=obj(PRE+n,V,F,1,sm);m=bpy.data.materials.new('gente_'+n);m.use_nodes=True;bs=m.node_tree.nodes['Principled BSDF'];bs.inputs['Base Color'].default_value=(*col,1);bs.inputs['Roughness'].default_value=rough;o.data.materials.append(m);vg=o.vertex_groups.new(name=b);vg.add(range(len(o.data.vertices)),1,'REPLACE');OB[n]=o;return o
# ojos, párpados, pestañas, cejas y dientes
EC=lambda s:np.array(G.Cab.w(cab,s*cab.p['ox'],cab.p['of'],cab.p['oz']));ED=lambda s:np.array((s*cab.ED[0],cab.ED[1],cab.ED[2]))/np.linalg.norm(cab.ED);ER=cab.ER()*.985
mi=matT('gente_ojo',imagen('iris',DT.ojo_humano(384,*(((96,132,128),(52,78,82)) if AB else ((112,70,36),(58,32,16)) if L_ else ((84,50,28),(42,24,14))),ir=.68 if not AB else .55),1),None,.06)
for s,n in((1,'L'),(-1,'R')):
    o=sphere(EC(s),ER,np.array((s*.05,1,0.)),28,16,.001,1.9,lambda t,p:(1,1,1),'x');o.name=PRE+'ojo'+n;u=o.data.uv_layers.new(name='UVMap').data
    for q in o.data.polygons:
        for l in q.loop_indices:vi=o.data.loops[l].vertex_index;t_,p_=.001+1.9*(vi//28)/16,2*math.pi*(vi%28)/28;d_=min(.999,t_/1.35);u[l].uv=(.5+.5*d_*math.cos(p_),.5+.5*d_*math.sin(p_))
    while o.data.color_attributes:o.data.color_attributes.remove(o.data.color_attributes[0])
    o.data.materials.append(mi);o.vertex_groups.new(name='ojo'+n).add(range(len(o.data.vertices)),1,'REPLACE');OB['ojo'+n]=o
    a=ED(s);side=np.cross(a,(0,0,1));side/=np.linalg.norm(side);up=np.cross(side,a)
    o=sphere(EC(s),ER*1.035,up*.97+a*.20,30,10,.001,.90,lambda t,p:(1,1,1),'x')
    while o.data.color_attributes:o.data.color_attributes.remove(o.data.color_attributes[0])
    o.name=PRE+'parp'+n;m=bpy.data.materials.new('gente_parpado');m.use_nodes=True;bs=m.node_tree.nodes['Principled BSDF'];bs.inputs['Base Color'].default_value=(*(PIEL*.86*(1-.25)+ROJO*.8*.25),1);bs.inputs['Roughness'].default_value=.5;o.data.materials.append(m);o.vertex_groups.new(name='parp'+n).add(range(len(o.data.vertices)),1,'REPLACE');OB['parp'+n]=o
    # pestañas en el borde del párpado
    V=[];F=[];ax=(up*.97+a*.20);ax/=np.linalg.norm(ax);e1=np.cross(side,ax);nP=16 if not AB else 9
    for i in range(nP):
        t=-1.05+2.1*i/(nP-1);dr=ax*math.cos(.90)+math.sin(.90)*(e1*math.cos(t)*np.sign(e1@a)+side*math.sin(t));p0=EC(s)+dr*ER*1.04;ln=ER*(.30 if L_ else .20 if not AB else .13)*(1-.25*abs(t));dd=dr*.55+a*.55+side*math.sin(t)*.55;dd/=np.linalg.norm(dd);w=np.cross(dd,up);w/=np.linalg.norm(w);b=len(V)
        for j in range(4):q=j/3;pt=p0+dd*ln*q+up*ln*.75*q*q;r_=ER*.022*(1-q*.9);V+=[pt+w*r_,pt-w*r_,pt+up*r_]
        for j in range(3):
            for h in range(3):F.append((b+j*3+h,b+j*3+(h+1)%3,b+j*3+3+(h+1)%3,b+j*3+3+h))
    # línea oscura del borde
    b=len(V);m_=24
    for i in range(m_+1):
        t=-1.32+2.64*i/m_
        for z_,r_ in((.895,1.036),(.960,1.050)):dr=ax*math.cos(z_)+math.sin(z_)*(e1*math.cos(t)*np.sign(e1@a)+side*math.sin(t));V.append(EC(s)+dr*ER*r_)
    for i in range(m_):F.append((b+i*2,b+i*2+2,b+i*2+3,b+i*2+1))
    o=simple('pest'+n,V,F,rgb(28,18,15) if not AB else rgb(104,88,80),.6,'parp'+n);o.data.materials[0].use_backface_culling=False
# cejas: pelitos sobre el arco
V=[];F=[];rg=np.random.default_rng(2)
bvh=__import__('mathutils').bvhtree.BVHTree.FromObject(OB['piel'],bpy.context.evaluated_depsgraph_get())
for s in(1,-1):
    for i in range(230 if not AB else 190):
        t=rg.random();h=(rg.random()-.5)*(1-.55*abs(t-.35));u=np.array((s*(.135+.46*t),1.6,.300+.085*math.sin(t*2.6)-.05*t+h*(.062 if not AB else .055)));p,nn,_,_=bvh.ray_cast(Vector((u[0]*k*cab.p['ancho']+cab.c[0],-(1.6*k+cab.c[1]),u[2]*k+cab.c[2])),Vector((0,1,0)))
        if p is None:continue
        p=np.array((p.x,-p.y,p.z));nn=np.array((nn.x,-nn.y,nn.z));dd=np.array((s*(.35+.9*t),-.15,(.42*(1-t)-.28*t)))+rg.normal(0,.05,3);dd-=nn*(dd@nn);dd/=np.linalg.norm(dd);w=np.cross(dd,nn);ln=k*(.085+.04*rg.random());b=len(V)
        for j in range(3):q=j/2;pt=p-nn*.0004+dd*ln*q+nn*ln*(.22*q-.10*q*q);r_=k*.0042*(1-q*.85);V+=[pt+w*r_,pt-w*r_,pt+nn*r_]
        for j in range(2):
            for h_ in range(3):F.append((b+j*3+h_,b+j*3+(h_+1)%3,b+j*3+3+(h_+1)%3,b+j*3+3+h_))
simple('cejas',V,F,PELOc*(1.1 if not AB else .72),.6,NC)
# dientes
g=G.Field(cab.w(-.22,.55,-.64),cab.w(.22,.95,-.44),.0014);T=[cab.w(-.17,.70,-.522),cab.w(-.09,.785,-.525),cab.w(0,.81,-.526),cab.w(.09,.785,-.525),cab.w(.17,.70,-.522)];g.add(g.tube(T,[.030*k]*5,n=20));g.d=np.maximum(g.d,g.Z-cab.w(0,0,-.500)[2]);
for i in range(-2,3):g.cut(g.cap(cab.w(i*.062+.031,.95,-.49),cab.w(i*.062+.031,.95,-.60),.004*k,.004*k),.006*k)
v,f=g.mesh();o=obj('d',v,f,.30,2);o.name=PRE+'dientes';m=bpy.data.materials.new('gente_dientes');m.use_nodes=True;bs=m.node_tree.nodes['Principled BSDF'];bs.inputs['Base Color'].default_value=(*rgb(240,234,222),1);bs.inputs['Roughness'].default_value=.22;o.data.materials.append(m);o.vertex_groups.new(name=NC).add(range(len(o.data.vertices)),1,'REPLACE');OB['dientes']=o
def suelta(n,g,col,rough,b,ra=.25):
    v,f=g.mesh();o=obj('s',v,f,ra,3);o.name=PRE+n;m=bpy.data.materials.new('gente_'+n);m.use_nodes=True;bs=m.node_tree.nodes['Principled BSDF'];bs.inputs['Base Color'].default_value=(*rgb(*col),1);bs.inputs['Roughness'].default_value=rough
    if n=='lentes':bs.inputs['Metallic'].default_value=.0
    o.data.materials.append(m);o.vertex_groups.new(name=b).add(range(len(o.data.vertices)),1,'REPLACE');OB[n]=o
if AB:
    Fd=G.Field;g=Fd(cab.w(-1.03,-.36,-.42),cab.w(1.03,1.25,.36),.0014);q=np.linspace(0,2*np.pi,25)
    for s in(-1,1):
        c=np.array(cab.w(s*.350,1.045,-.055));g.add(g.tube([tuple(c+np.array((.0285*np.cos(a),-abs(.0285*np.cos(a)*s+.006)*.20,.0245*np.sin(a)))) for a in q],[.00165]*25,n=44));g.add(g.cap(tuple(c+np.array((s*.0280,-.006,.007))),cab.w(s*.86,.02,.06),.0015,.0015),.002);g.add(g.cap(cab.w(s*.86,.02,.06),cab.w(s*.86,-.16,-.06),.0015,.0014),.002)
    g.add(g.tube([cab.w(-.095,1.055,.0),cab.w(0,1.085,.045),cab.w(.095,1.055,.0)],[.0017]*3,n=10),.002);suelta('lentes',g,(150,44,42),.22,NC,.16)
    g=Fd(cab.w(-1.03,-.2,-.6),cab.w(1.03,.3,-.2),.0016)
    for s in(-1,1):g.add(g.ell(cab.w(s*.835,.03,-.335),(.0062,.0062,.0068)))
    suelta('aretes',g,(240,228,206),.18,NC,.12);g=Fd((-.02,.03,.55),(.02,.24,.97),.0016)
    bvh=__import__('mathutils').bvhtree.BVHTree.FromObject(OB['ropa'],bpy.context.evaluated_depsgraph_get())
    for z in(.63,.705,.78,.855,.925):
        p,_,_,_=bvh.ray_cast(Vector((.0,-.4,z)),Vector((0,1,0)));y=-p.y;b_=g.ell((0,y+.001,z),(.0105,.0048,.0105));g.add(b_)
        for a,b in((-.003,.003),(.003,.003),(-.003,-.003),(.003,-.003)):g.cut(g.cap((a,y,z+b),(a,y+.02,z+b),.0011,.0011),.0006)
    suelta('botones',g,(108,58,36),.35,'a_cuerpo',.10)
    g=Fd((-.15,.27,.69),(.0,.45,.80),.0022);q=np.stack([np.abs(g.X+.090)-.036,np.abs((g.F-.350)*.90+(g.Z-.735)*.43)-.074,np.abs((g.Z-.735)*.90-(g.F-.350)*.43)-.0045]);g.d=np.linalg.norm(np.maximum(q,0),axis=0)+np.minimum(q.max(0),0)-.003;suelta('telefono',g,(34,36,42),.2,'a_telefono',.03)
# ------------------------------------------------ gestos de la cara
def gesto(o,nombre,fn):
    if not o.data.shape_keys:o.shape_key_add(name='base')
    K=o.shape_key_add(name=nombre);K.value=0;P=np.array([(v.co.x,-v.co.y,v.co.z) for v in o.data.vertices]);u=rel(P);D=fn(np.c_[np.abs(u[:,0]),u[:,1],u[:,2]],np.sign(u[:,0]))*k;m=np.linalg.norm(D,axis=1)>.00006
    for i in np.nonzero(m)[0]:K.data[i].co=B(P[i]+D[i])
gs=lambda u,c,r:np.exp(-(((u-np.array(c))/np.array(r))**2).sum(1))
def sonrie(u,s):
    a=gs(u,(.23,.77,-.535),(.15,.30,.13));b=gs(u,(.40,.55,-.33),(.24,.32,.20));m=gs(u,(0,.88,-.56),(.13,.3,.09));cara=(u[:,1]>.2)*1.;return np.c_[s*(a*.085+b*.030),-a*.035+b*.045-m*.012,a*.095+b*.055-m*.012]*cara[:,None]
def triste(u,s):
    a=gs(u,(.22,.77,-.54),(.13,.30,.11));m=gs(u,(0,.88,-.60),(.12,.3,.08));cara=(u[:,1]>.2)*1.;return np.c_[-s*a*.012,a*0,-a*.060+m*.022]*cara[:,None]
def abre(u,s):
    z0=G.ZB(u[:,0]);d=np.clip((z0-u[:,2])/.012,0,1)*(u[:,1]>.05);f=np.exp(-(np.clip(u[:,0]-.10,0,9)/.17)**2)*np.exp(-(np.clip(-.95-u[:,2],0,9)/.22)**2);b=d*f;ar=gs(u,(0,.9,-.50),(.16,.25,.06))*(1-d);return np.c_[-s*gs(u,(.23,.77,-.54),(.12,.3,.10))*.020,-b*.030,-b*.125+ar*.018]
for n,fn in(('sonrie',sonrie),('triste',triste),('abre',abre)):gesto(OB['piel'],n,fn)
gesto(OB['dientes'],'sonrie',lambda u,s:np.c_[s*0,s*0-.022,.012+.085*np.clip(u[:,0]/.17,0,1.2)**1.6]);gesto(OB['dientes'],'triste',lambda u,s:np.c_[s*0,s*0-.03,s*0+.02]);gesto(OB['cejas'],'sonrie',lambda u,s:np.c_[s*0,s*0,.030+gs(u,(.36,.75,.32),(.25,.4,.3))*.020]);gesto(OB['cejas'],'triste',lambda u,s:np.c_[-s*.012,s*0,ss(.40,.10,u[:,0])*.085-ss(.30,.60,u[:,0])*.045])
# ------------------------------------------------ huesos: todos verticales, así cada giro es en ejes del juego
arm=bpy.data.armatures.new('esq');ao=bpy.data.objects.new('abuela' if AB else QUIEN,arm);sc.collection.objects.link(ao);bpy.context.view_layer.objects.active=ao;bpy.ops.object.mode_set(mode='EDIT');nom=lambda n:n if AB else f'{QUIEN}_{n}'
LH=[(n,PAD[n],PIV[n]) for n in PIV]
for s,n in((1,'L'),(-1,'R')):LH+=[('ojo'+n,NC,tuple(EC(s))),('parp'+n,NC,tuple(EC(s)))]
for n,p,h in LH:b=arm.edit_bones.new(nom(n));b.head=B(h);b.tail=B(h)+Vector((0,0,.03));b.roll=0;b.parent=arm.edit_bones[nom(p)] if p else None
bpy.ops.object.mode_set(mode='OBJECT')
for n,o in OB.items():
    for vg in o.vertex_groups:vg.name=nom(vg.name)
    o.parent=ao;m=o.modifiers.new('Armature','ARMATURE');m.object=ao
[o.data.validate() for o in OB.values()];bpy.ops.object.select_all(action='SELECT');OUT_=os.path.join(OUT,QUIEN+'.glb')
bpy.ops.export_scene.gltf(filepath=OUT_,export_format='GLB',export_yup=True,export_animations=False,export_skins=True,export_influence_nb=4,export_def_bones=False,export_morph=True,export_morph_normal=False,export_image_format='WEBP',export_image_quality=80,export_vertex_color='NONE')
bpy.ops.file.pack_all();bpy.ops.wm.save_as_mainfile(filepath=os.path.join(H,QUIEN+'.blend'),compress=True);print({n:len(o.data.polygons) for n,o in OB.items()});print('glb KB',os.path.getsize(OUT_)//1024,'tris',sum(len(o.data.polygons) for o in OB.values()))
if '--render' in sys.argv:
    for n in('piel','cejas'):OB[n].data.shape_keys.key_blocks['sonrie'].value=.6
    sc.render.engine='CYCLES';sc.cycles.samples=36;sc.cycles.use_denoising=True;sc.render.resolution_x=620;sc.render.resolution_y=760;w=sc.world or bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.8,.87,.95,1);w.node_tree.nodes['Background'].inputs[1].default_value=.75
    l=bpy.data.lights.new('k','AREA');l.energy=34;l.size=.8;lo=bpy.data.objects.new('k',l);sc.collection.objects.link(lo);lo.location=(1.0,-1.6,2.0);lo.rotation_euler=(Vector((0,0,.9))-lo.location).to_track_quat('-Z','Y').to_euler();bpy.ops.mesh.primitive_plane_add(size=9);cam=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cam);sc.collection.objects.link(co);sc.camera=co;z=cab.c[2];h=1.35 if AB else 1.2
    for i,(p,t,ln) in enumerate([((.15,-1.5,z+.02),(0,0,z-.01),105),((.75,-1.2,z+.05),(0,0,z-.01),105),((.6,-3.1,.95),(0,-.15 if AB else 0,h*.50),62),((-1.5,2.6,1.2),(0,0,h*.55),62)]):
        co.location=p;cam.lens=ln;co.rotation_euler=(Vector(t)-Vector(p)).to_track_quat('-Z','Y').to_euler();sc.render.filepath=f'/tmp/{QUIEN}_{i}.png';bpy.ops.render.render(write_still=True)
    os.system(f"cd /tmp && ffmpeg -v error -y {' '.join(f'-i {QUIEN}_{i}.png' for i in range(4))} -filter_complex hstack=4 {QUIEN}_hoja.png")
