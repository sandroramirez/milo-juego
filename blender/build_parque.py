"""El parque: colina, estanque, juegos, árboles, plaza, y su luz.  Uso: python3 build_parque.py [res] [muestras]"""
import sys,os
H=os.path.dirname(os.path.abspath(__file__));src=open(os.path.join(H,'build_casa.py')).read()
ini,fin=src.index("STAT=[];COL=[]"),src.index("X0,X1,Z0,Z1,HH=");cab=src[:ini]
exec(compile(cab[:cab.index("for a in [('loseta'")]+src[ini:fin],'herramientas','exec'))
random.seed(21)
for a in [('pasto','pasto',.95,.4),('tierra','tierra',1.,.8),('piedra','piedra',.85,.9),('corteza','corteza',.95,.8),('vieja','madera_vieja',.85,.9),('oscura','madera_oscura',.55,1.1),('clara','madera_clara',.6,1.),('arena','arena',1.,.6),('adoquin','adoquin',.9,.55),('concreto','concreto',.9,.7),('barro','barro',.85,2.),('rojo','p_rojo',.35,1.5),('amarillo','p_amarillo',.35,1.5),('azul','p_azul',.35,1.5),('verdep','p_verde',.4,1.5),('teja','teja',.85,1.5),('blanco','blanco',.6,1.)]:mat(a[0],a[1],a[2],scale=a[3])
mat('metal',None,.35,(.42,.44,.45),metal=1);mat('hondo',None,1.,(.018,.034,.010));mat('hierro',None,.6,(.045,.055,.05))
X0,X1,Z0,Z1=-13.,13.,48.,72.
CO=(1.5,66.4,6.2,5.0,1.35);ES=(8.6,59.4,2.9,2.3,.42)      # colina, estanque
sm=lambda a,b,t:(lambda q:q*q*(3-2*q))(min(1,max(0,(t-a)/(b-a))))
def alt(x,z):
    r=math.hypot((x-CO[0])/CO[2],(z-CO[1])/CO[3]);q=math.hypot((x-ES[0])/ES[2],(z-ES[1])/ES[3])
    return CO[4]*(1-sm(.10,1.,r))-ES[4]*(1-sm(.62,1.,q))
M0=6.   # margen de suelo fuera de la reja
GX,GZ,GW,GD=X0-M0,Z0-M0,X1-X0+2*M0,Z1-Z0+2*M0
bm=bmesh.new();U1=bm.loops.layers.uv.new('UVMap');U2=bm.loops.layers.uv.new('Luz');NX,NZ=152,144
g=[[bm.verts.new(B(GX+GW*i/NX,alt(GX+GW*i/NX,GZ+GD*k/NZ),GZ+GD*k/NZ)) for i in range(NX+1)] for k in range(NZ+1)]
for k in range(NZ):
    for i in range(NX):
        f=bm.faces.new((g[k][i],g[k+1][i],g[k+1][i+1],g[k][i+1]))
        for l in f.loops:x,z=l.vert.co.x,-l.vert.co.y;l[U1].uv=(x*.4,z*.4);l[U2].uv=((x-GX)/GW,1-(z-GZ)/GD)
bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:])
if sum(f.normal.z for f in bm.faces)<0:bmesh.ops.reverse_faces(bm,faces=bm.faces[:])
me=bpy.data.meshes.new('suelo');bm.to_mesh(me);bm.free();suelo=finish(me,'suelo','pasto',True,False)
def cinta(P,w,m,n=60,dy=.014):
    """camino que sigue el terreno"""
    from scipy.interpolate import PchipInterpolator as I
    P=np.array(P,float);u=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))];q=np.linspace(0,u[-1],n);X,Z=I(u,P[:,0])(q),I(u,P[:,1])(q);dx,dz=np.gradient(X),np.gradient(Z);l=np.hypot(dx,dz);bm=bmesh.new();L=bm.loops.layers.uv.new('UVMap');s=MAT[m]['s'];r=[]
    for i in range(n):
        nx,nz=-dz[i]/l[i],dx[i]/l[i];r.append([bm.verts.new(B(X[i]+nx*w*k/2,alt(X[i]+nx*w*k/2,Z[i]+nz*w*k/2)+dy+(-.03 if abs(k)==1 else 0),Z[i]+nz*w*k/2)) for k in(-1,-.92,0,.92,1)])
    for i in range(n-1):
        for k in range(4):
            f=bm.faces.new((r[i][k],r[i][k+1],r[i+1][k+1],r[i+1][k]))
            for a in f.loops:a[L].uv=(a.vert.co.x*s,a.vert.co.y*s)
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:])
    if sum(f.normal.z for f in bm.faces)<0:bmesh.ops.reverse_faces(bm,faces=bm.faces[:])
    me=bpy.data.meshes.new('camino');bm.to_mesh(me);bm.free();CAM.append((list(zip(X.tolist(),Z.tolist())),w));return finish(me,'camino',m)
CAM=[]
cinta([(0,47.6),(0,50),(.2,53.2)],1.7,'adoquin',24);cinta([(-1.6,57),(-4.5,58.4),(-7.4,57.6)],1.05,'adoquin',30);cinta([(1.8,57),(4.0,57.6),(5.2,59.0)],1.05,'adoquin',26);cinta([(.1,57.6),(-.2,60.0),(1.2,62.6),(3.0,64.2),(2.7,66.0),(1.6,66.6)],.95,'adoquin',60)
lathe((0,-.02,55.5),[(.001,0),(2.55,0),(2.55,.032),(2.48,.040),(.001,.040)],'adoquin',56);PLAZA=(0,55.5,2.55)
# jardinera y farol en el centro de la plaza
lathe((0,0,55.5),[(.001,0),(.62,0),(.62,.24),(.66,.27),(.56,.27),(.54,.20),(.001,.20)],'piedra',30);col(0,55.5,1.3,1.3,.4,0,.66)
def farol(x,z):
    y=alt(x,z);lathe((x,y,z),[(.001,0),(.10,0),(.085,.10),(.04,.16),(.030,2.05),(.055,2.10),(.05,2.13),(.001,2.13)],'hierro',14);lathe((x,y+2.13,z),[(.001,.0),(.07,.0),(.115,.20),(.12,.21),(.001,.30)],'blanco',14);FAR.append((x,y+2.24,z));col(x,z,.2,.2,2.4,0,.11)
FAR=[]
farol(0,55.5)
for x,z in((-1.5,50.4),(1.5,52.4),(-5.6,56.9),(5.2,57.2),(-1.6,61.0),(4.6,64.6),(-10.8,56.3),(11.2,62.8)):farol(x,z)
def banca(x,z,a):
    s,c=math.sin(a),math.cos(a);y=alt(x,z)
    def q(l,sz,m='clara',rx=0,b=.010):o=box((0,0,0),sz,m,b,(0,0,0),2);o.data.transform(Matrix.Translation(B(x+l[2]*s+l[0]*c,y+l[1],z+l[2]*c-l[0]*s))@Matrix.Rotation(a,4,'Z')@Matrix.Rotation(rx,4,'X'))
    for i in range(4):q((0,.40,-.15+i*.105),(1.45,.032,.088))
    for i in range(3):q((0,.55+i*.115,-.245-i*.028),(1.45,.088,.028),'clara',.22)
    for i in(-.58,.58):q((i,.20,-.02),(.05,.40,.40),'hierro');q((i,.62,-.27),(.04,.46,.035),'hierro',.22)
    col(x,z,1.5 if abs(s)<.5 else .55,.55 if abs(s)<.5 else 1.5,.86,.27)
BAN=[(-3.35,55.5,-math.pi/2),(3.35,55.5,math.pi/2),(-2.1,51.6,math.pi/2),(-3.4,66.2,1.2)]
for b in BAN:banca(*b)
# estanque: borde de piedras y totoras
for i in range(34):
    a=i/34*6.283;x,z=ES[0]+ES[2]*1.0*math.cos(a),ES[1]+ES[3]*1.0*math.sin(a);r=.17+.10*random.random();
    if 2.75<a<3.35:continue      # orilla abierta al oeste
    lathe((x,alt(x,z)-.06,z),[(.001,0),(r,0),(r*1.02,.08),(r*.8,.16),(.001,.18)],'piedra',9)
for i in range(6):col(ES[0]+(i-2.5)*.72,ES[1],.1,.1,.3,0,2.02*math.sqrt(max(.1,1-((i-2.5)*.72/2.75)**2)))
# --- juegos infantiles
TX,TZ,TH=-10.2,61.6,1.18
for a in(-.62,.62):
    for b in(-.62,.62):cyl((TX+a,0,TZ+b),(TX+a,2.35,TZ+b),.045,.045,'azul',12);col(TX+a,TZ+b,.1,.1,2.3,0,.055)
box((TX,TH-.03,TZ),(1.36,.06,1.36),'clara',.01)
for y in(.35,.62):
    box((TX,TH+y,TZ+.62),(1.24,.05,.05),'amarillo',.012);box((TX-.62,TH+y,TZ),(.05,.05,1.24),'amarillo',.012)
for i in range(5):box((TX-.50+i*.25,TH+.32,TZ+.62),(.035,.60,.03),'rojo',.006);box((TX-.62,TH+.32,TZ-.50+i*.25),(.03,.60,.035),'rojo',.006)
bm=bmesh.new();L=bm.loops.layers.uv.new('UVMap');ap=bm.verts.new(B(TX,3.0,TZ));c4=[bm.verts.new(B(TX+a*.84,2.28,TZ+b*.84)) for a,b in((-1,-1),(1,-1),(1,1),(-1,1))]
for i in range(4):bm.faces.new((c4[i],c4[(i+1)%4],ap))
bm.faces.new(c4);bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:]);
for f in bm.faces:
    for l in f.loops:l[L].uv=(l.vert.co.x,l.vert.co.y)
me=bpy.data.meshes.new('techo');bm.to_mesh(me);bm.free();finish(me,'techo','rojo',False)
# escalera (este) y tobogán hacia el sur
for i in range(6):cyl((TX+.72+.30*(1-i/5),.12+i*.20,TZ-.24),(TX+.72+.30*(1-i/5),.12+i*.20,TZ+.24),.020,.020,'amarillo',10)
for s in(-.25,.25):cyl((TX+1.06,0,TZ+s),(TX+.68,TH+.55,TZ+s),.028,.028,'azul',10)
TOB=[(TX,TH+.02,TZ-.62),(TX,TH-.02,TZ-.90),(TX,.80,TZ-1.55),(TX,.42,TZ-2.25),(TX,.24,TZ-2.75),(TX,.21,TZ-3.15)]
from scipy.interpolate import PchipInterpolator as I_
T_=np.array(TOB);u_=np.r_[0,np.cumsum(np.linalg.norm(np.diff(T_,axis=0),axis=1))];q_=np.linspace(0,u_[-1],30);Cq=np.stack([I_(u_,T_[:,i])(q_) for i in range(3)],1)
bm=bmesh.new();L=bm.loops.layers.uv.new('UVMap');rw=[]
for p in Cq:rw.append([bm.verts.new(B(p[0]+dx,p[1]+dy,p[2])) for dx,dy in((-.29,.17),(-.25,.17),(-.24,.01),(0,-.005),(.24,.01),(.25,.17),(.29,.17),(.28,-.05),(-.28,-.05))])
for i in range(len(rw)-1):
    for k in range(9):
        f=bm.faces.new((rw[i][k],rw[i][(k+1)%9],rw[i+1][(k+1)%9],rw[i+1][k]))
        for l in f.loops:l[L].uv=(l.vert.co.x,l.vert.co.y)
bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:]);me=bpy.data.meshes.new('tobogan');bm.to_mesh(me);bm.free();finish(me,'tobogan','amarillo')
for s in(-.2,.2):cyl((TX+s,0,TZ-2.9),(TX+s,.18,TZ-2.9),.03,.03,'azul',10)
col(TX,TZ-2.0,.62,2.3,1.0)
# arenero
AX,AZ=-10.2,57.4
for a,b,w,d in((0,-1.05,2.8,.14),(0,1.05,2.8,.14),(-1.4,0,.14,2.24),(1.4,0,.14,2.24)):box((AX+a,.05,AZ+b),(w,.14,d),'vieja',.02)
box((AX,.02,AZ),(2.7,.05,2.0),'arena',0)
# base del sube y baja (la tabla es del juego)
SBX,SBZ=-7.0,59.6;cyl((SBX,0,SBZ-.16),(SBX,.34,SBZ-.16),.05,.04,'rojo',12);cyl((SBX,0,SBZ+.16),(SBX,.34,SBZ+.16),.05,.04,'rojo',12);cyl((SBX,.32,SBZ-.24),(SBX,.32,SBZ+.24),.045,.045,'azul',14);col(SBX,SBZ,.2,.45,.3)
# columpio (asientos del juego)
CX,CZ=-7.0,63.6
for s in(-1,1):
    for t in(-.55,.55):cyl((CX+t,0,CZ+s*1.35),(CX,2.0,CZ+s*1.2),.040,.036,'verdep',12);col(CX+t*.9,CZ+s*1.33,.1,.1,1.8,0,.06)
cyl((CX,2.0,CZ-1.36),(CX,2.0,CZ+1.36),.040,.040,'verdep',12)
# tubo de concreto para reptar
UX,UZ=-9.4,53.4;bm=bmesh.new();L=bm.loops.layers.uv.new('UVMap');n=28;rr=[]
for z,rs in((-1.15,.30),(-1.15,.40),(1.15,.40),(1.15,.30)):rr.append([bm.verts.new(B(UX+z,.36+rs*math.sin(i/n*6.2832),UZ+rs*math.cos(i/n*6.2832))) for i in range(n)])
for a in range(4):
    for i in range(n):
        f=bm.faces.new((rr[a][i],rr[a][(i+1)%n],rr[(a+1)%4][(i+1)%n],rr[(a+1)%4][i]))
        for l,(p,v) in zip(f.loops,((a,i),(a,i+1),(a+1,i+1),(a+1,i))):l[L].uv=(l.vert.co.x*.7,v/n*1.8)
bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:]);me=bpy.data.meshes.new('tubo');bm.to_mesh(me);bm.free();finish(me,'tubo','concreto')
col(UX,UZ+.37,2.3,.12,.8);col(UX,UZ-.37,2.3,.12,.8);col(UX,UZ,2.3,.62,.8,.245)
# kiosco cerrado
KX,KZ=8.6,51.6
box((KX,.06,KZ),(2.5,.12,1.9),'concreto',.02);box((KX,1.10,KZ+.80),(2.2,2.0,.08),'verdep',.01)
for s in(-1,1):box((KX+s*1.06,1.10,KZ),(.08,2.0,1.6),'verdep',.01)
box((KX,.62,KZ-.78),(2.2,1.0,.08),'verdep',.01);box((KX,1.14,KZ-.86),(2.36,.06,.34),'clara',.012);box((KX,1.62,KZ-.78),(2.1,.86,.05),'blanco',.004)
for i in range(7):box((KX-1.2+i*.40,2.16-.10,KZ-1.12),(.40,.03,.66),'rojo' if i%2 else 'blanco',.004,(.34,0,0))
box((KX,2.18,KZ+.05),(2.7,.08,1.95),'teja',.02);col(KX,KZ,2.4,1.9,2.2)
# mesa de picnic
PX,PZ=10.6,65.6;box((PX,.62,PZ),(1.5,.05,.72),'clara',.012)
for s in(-1,1):box((PX,.36,PZ+s*.62),(1.5,.045,.24),'clara',.012);[box((PX+a,.31,PZ+s*.30),(.07,.72,.06),'oscura',.006,(s*.42,0,0)) for a in(-.55,.55)]
col(PX,PZ,1.5,.75,.68,.27);[col(PX,PZ+s*.62,1.5,.2,.4,.27) for s in(-1,1)]
# árboles
HOJ=[];RAM=[];ARB=[]
def rama(p,d,L,r,niv,C):
    d=d.normalized();q=p
    for i in range(4):
        e=q+d*(L/4);cyl((q.x,q.y,q.z),(e.x,e.y,e.z),r*(1-.45*i/4),r*(1-.45*(i+1)/4),'corteza',10 if niv<1 else 7);q=e;d=(d+Vector((random.uniform(-.16,.16),random.uniform(-.02,.14),random.uniform(-.16,.16)))).normalized()
    if niv<2:
        for j in range(4 if niv==0 else 3):a=j*2.09+random.random()+niv;rama(p+(q-p)*(.66+.34*random.random()),Vector((math.cos(a)*.95,.55+.3*random.random(),math.sin(a)*.95)),L*.62,r*.50,niv+1,C)
    C.append(q)
Rn=np.random.default_rng(5)
def arbol(x,z,h,r,dens=20):
    C=[];y=alt(x,z);rama(Vector((x,y-.05,z)),Vector((random.uniform(-.06,.06),1,random.uniform(-.06,.06))),h,r,0,C);col(x,z,r*2.4,r*2.4,9,0,r*1.25)
    for j in range(6):a=j*1.05;cyl((x+r*.5*math.cos(a),y+.14,z+r*.5*math.sin(a)),(x+r*2.0*math.cos(a),y-.04,z+r*2.0*math.sin(a)),r*.4,.03,'corteza',7)
    ARB.append((x,z,y+h*1.15))
    for c in C:
        for i in range(dens):p=np.array((c.x,c.y+.12,c.z))+Rn.normal(0,1,3)*np.array((.44,.30,.44))*(h/1.75);HOJ.append([round(float(v),2) for v in p]+[len(ARB)-1])
arbol(-7.6,67.8,1.95,.24,26);RX,RZ=-6.55,66.9
cyl((-7.55,1.30,67.75),(RX-.15,1.22,RZ+.10),.075,.045,'corteza',10);cyl((RX-.15,1.22,RZ+.10),(RX+.35,1.36,RZ-.25),.045,.020,'corteza',8)   # rama baja con la cola
for x,z,h,r in((-11.6,70.3,2.1,.22),(-3.6,70.9,1.7,.18),(8.3,70.2,2.1,.24),(12.0,56.0,1.8,.19),(-11.8,50.2,2.0,.21),(4.6,49.4,1.6,.17),(11.6,69.4,1.7,.18),(-12.0,64.8,1.7,.17)):arbol(x,z,h,r)
# arbustos y macizos de flores
ARBU=[(-12.2,54.6,.5),(-5.0,48.9,.45),(-8.6,48.9,.5),(2.2,48.8,.4),(12.3,48.9,.5),(12.3,53.4,.45),(12.3,61.6,.5),(6.3,71.2,.45),(1.4,71.5,.5),(-9.4,71.4,.5),(-12.4,59.0,.45),(-12.4,67.6,.5),(6.6,53.0,.34),(10.8,53.0,.34),(-4.3,61.8,.4)]
for x,z,r in ARBU:y=alt(x,z);lathe((x,y,z),[(.001,.0),(r*.62,.02),(r*.84,r*.5),(r*.66,r*1.05),(.001,r*1.28)],'hondo',12);col(x,z,r*1.7,r*1.7,r*1.3,0,r*.88)
FLO=[(-2.3,49.2,-1.2,53.0),(1.2,49.2,1.2,51.6),(-2.0,58.6,-.9,60.6),(5.4,63.0,7.6,63.6),(-.5,55.1,.5,55.9),(-.5,55.9,.5,55.1)]
# reja perimetral
def reja(x0,z0,x1,z1,hueco=None):
    L=math.hypot(x1-x0,z1-z0);dx,dz=(x1-x0)/L,(z1-z0)/L;A=math.atan2(dz,dx);m=int(L/2)
    for i in range(m+1):
        x,z=x0+dx*L*i/m,z0+dz*L*i/m;box((x,.62,z),(.11,1.24,.11),'hierro',.012,(0,-A,0),1);lathe((x,1.24,z),[(.001,0),(.055,.02),(.05,.07),(.001,.10)],'hierro',8)
    for i in range(int(L/.16)):
        t=(i+.5)*.16;x,z=x0+dx*t,z0+dz*t
        if hueco and hueco[0]<x<hueco[1]:continue
        cyl((x,.10,z),(x,1.08,z),.010,.010,'hierro',5)
    for y in(.14,1.0):
        for a,b in(((0,L),) if not hueco else((0,hueco[0]-x0),(hueco[1]-x0,L))):box((x0+dx*(a+b)/2,y,z0+dz*(a+b)/2),(b-a,.035,.03),'hierro',.004,(0,-A,0),1)
reja(X0,Z0,X1,Z0,(-1.0,1.0));reja(X0,Z1,X1,Z1);reja(X0,Z0,X0,Z1);reja(X1,Z0,X1,Z1)
for s in(-1,1):box((s*1.12,.95,Z0),(.34,1.9,.34),'piedra',.03);box((s*1.12,1.95,Z0),(.44,.10,.44),'piedra',.03)
print('objetos',len(STAT))
bpy.ops.object.select_all(action='DESELECT')
for o in STAT:o.select_set(True)
bpy.context.view_layer.objects.active=STAT[0];bpy.ops.object.join();J=bpy.context.view_layer.objects.active;J.name='parque';me=J.data
pl=me.uv_layers['UVMap'].data
for q in me.polygons:
    n=me.materials[q.material_index].name
    if n in('piedra','adoquin','concreto','arena'):
        k=MAT[n]['s'];a=[abs(v) for v in q.normal];ax=a.index(max(a));u,v=[i for i in range(3) if i!=ax]
        for l in q.loop_indices:c=me.vertices[me.loops[l].vertex_index].co;pl[l].uv=(c[u]*k,c[v]*k)
me.uv_layers.new(name='Luz');me.uv_layers.active=me.uv_layers['Luz']
bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.smart_project(angle_limit=math.radians(66),island_margin=.0008,area_weight=.2,scale_to_bounds=False);bpy.ops.uv.select_all(action='SELECT');bpy.ops.uv.average_islands_scale();bpy.ops.uv.pack_islands(margin=.0008,rotate=True);bpy.ops.object.mode_set(mode='OBJECT');print('tris parque',sum(len(p.vertices)-2 for p in me.polygons))
V=[];Fc=[]
for x,y,z,_ in HOJ:
    n=Rn.normal(0,1,3);n/=np.linalg.norm(n);u=np.cross(n,(0,1,.2));u/=np.linalg.norm(u);w=np.cross(n,u);s=.10;b=len(V);p=np.array((x,y,z))
    for a_,b_ in((-1,-1),(1,-1),(1,1),(-1,1)):V.append(B(*(p+u*a_*s+w*b_*s)))
    Fc.append((b,b+1,b+2,b+3))
cm=bpy.data.meshes.new('copa');cm.from_pydata(V,[],Fc);cop=bpy.data.objects.new('copa',cm);sc.collection.objects.link(cop);cm.materials.append(MAT['hondo'])
sc.render.engine='CYCLES';cy=sc.cycles;cy.samples=SPP;cy.max_bounces=4;cy.diffuse_bounces=3;cy.sample_clamp_indirect=5;cy.use_adaptive_sampling=False;cy.caustics_reflective=False
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;bg=w.node_tree.nodes['Background'];bg.inputs[0].default_value=(.52,.70,1.,1);bg.inputs[1].default_value=.95
l=bpy.data.lights.new('sol','SUN');l.energy=5.2;l.angle=.018;l.color=(1.,.87,.68);so=bpy.data.objects.new('sol',l);sc.collection.objects.link(so);so.rotation_euler=(B(1.2,0,8)-B(-5.4,5.6,5.2)).to_track_quat('-Z','Y').to_euler()
for ob,n in((suelo,'suelo_p'),(J,'parque')):
    bpy.ops.object.select_all(action='DESELECT');ob.select_set(True);bpy.context.view_layer.objects.active=ob
    im=bpy.data.images.new('l_'+n,RES,RES,float_buffer=True,alpha=False);im.colorspace_settings.name='Non-Color';ob.data.uv_layers.active=ob.data.uv_layers['Luz']
    for m in ob.data.materials:
        nt=m.node_tree;k=nt.nodes.get('BK') or nt.nodes.new('ShaderNodeTexImage');k.name='BK';k.image=im;nt.nodes.active=k;uv=nt.nodes.get('U2') or nt.nodes.new('ShaderNodeUVMap');uv.name='U2';uv.uv_map='UVMap'
        for t in nt.nodes:
            if t.type=='TEX_IMAGE' and t.name!='BK' and not t.inputs[0].links:nt.links.new(uv.outputs[0],t.inputs[0])
    bpy.ops.object.bake(type='DIFFUSE',pass_filter={'DIRECT','INDIRECT'},margin=6,use_clear=True,target='IMAGE_TEXTURES')
    a=np.empty(RES*RES*4,np.float32);im.pixels.foreach_get(a);a=a.reshape(RES,RES,4)[::-1,:,:3];np.save(f'{TMP}/luz_{n}.npy',a);print(n,'media',a.mean(),'p99',np.percentile(a,99))
for m in bpy.data.materials:
    if m.node_tree:
        for n in('BK','U2'):
            if m.node_tree.nodes.get(n):m.node_tree.nodes.remove(m.node_tree.nodes[n])
for ob in(suelo,J):ob.data.uv_layers.active_index=0;ob.data.uv_layers['UVMap'].active_render=True
bpy.data.objects.remove(cop);bpy.data.objects.remove(so);bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=os.path.join(OUT,'parque.glb'),export_format='GLB',export_image_format='JPEG',export_image_quality=66,export_animations=False,export_yup=True,export_apply=True)
json.dump(dict(cajas=COL,sala=[X0,X1,Z0,Z1],suelo=[GX,GZ,GW,GD],colina=CO,estanque=ES,hojas=HOJ,arboles=ARB,arbustos=ARBU,flores=FLO,caminos=[[[[round(a,2),round(b,2)] for a,b in P],w] for P,w in CAM],plaza=PLAZA,faroles=FAR,bancas=BAN,torre=[TX,TZ,TH],tobogan=[[round(float(v),3) for v in p] for p in Cq],arenero=[AX,AZ],subebaja=[SBX,SBZ],columpio=[CX,CZ],tubo=[UX,UZ],kiosco=[KX,KZ],picnic=[PX,PZ],rama=[RX,1.24,RZ]),open(os.path.join(OUT,'parque.json'),'w'))
bpy.ops.file.pack_all();bpy.ops.wm.save_as_mainfile(filepath=os.path.join(H,'parque.blend'),compress=True);print('glb KB',os.path.getsize(os.path.join(OUT,'parque.glb'))//1024)
