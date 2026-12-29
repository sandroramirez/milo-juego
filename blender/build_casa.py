"""Casa de Milo: muebles, luz precalculada (apagada y feliz), choques y objetos.  Uso: python3 build_casa.py [res] [muestras]"""
import bpy,bmesh,sys,os,math,json,random,tempfile,numpy as np
TMP=tempfile.gettempdir()
from mathutils import Vector,Matrix,Euler
H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H);import abuela
OUT=os.path.join(H,'..','assets');os.makedirs(OUT,exist_ok=True)
RES=int(sys.argv[1]) if len(sys.argv)>1 else 1024;SPP=int(sys.argv[2]) if len(sys.argv)>2 else 32
random.seed(4);bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene
# plano: x derecha, y arriba, z hacia el jugador (como en el juego). Blender = (x,-z,y)
B=lambda x,y,z:Vector((x,-z,y))
MAT={}
def mat(n,tex=None,rough=.7,col=(1,1,1),scale=1.,metal=0,emit=0):
    m=bpy.data.materials.new(n);m.use_nodes=True;nt=m.node_tree;b=nt.nodes['Principled BSDF'];b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal;b.inputs['Base Color'].default_value=(*col,1)
    if tex:
        t=nt.nodes.new('ShaderNodeTexImage');t.image=bpy.data.images.load(f'{H}/texturas/{tex}.jpg');nt.links.new(t.outputs[0],b.inputs['Base Color'])
    m['s']=scale;MAT[n]=m;return m
for a in [('loseta','loseta',.42,1/.99),('pared','pared',.92,.8),('zocalo','zocalo',.9,.8),('techo','techo',.95,.5),('oscura','madera_oscura',.42,1.1),('clara','madera_clara',.55,1.),('blanco','blanco',.6,1.),
          ('sillon','tela_sillon',.95,2.4),('sofa','tela_sofa',.95,2.4),('cama','tela_cama',1.,3.),('cojin','cojin',.95,3.),('cortina','cortina',.95,1.5),('barro','barro',.85,2.),('hoja','hoja',.55,2.),('alfombra','alfombra',1.,1.),('cuadro1','cuadro1',.6,1.),('cuadro2','cuadro2',.6,1.),('cuadro3','cuadro3',.6,1.)]:mat(a[0],a[1],a[2],scale=a[3])
mat('metal',None,.3,(.45,.40,.33),metal=1);mat('pantalla',None,.9,(.93,.80,.58));
for i,c in enumerate(((.42,.05,.04),(.05,.16,.22),(.55,.32,.07),(.10,.22,.13),(.50,.42,.30),(.22,.08,.16))):mat(f'libro{i}',None,.7,c)
STAT=[];COL=[]
def finish(me,name,m,smooth=True,static=True):
    o=bpy.data.objects.new(name,me);sc.collection.objects.link(o);me.materials.append(MAT[m]) if isinstance(m,str) else me.materials.append(m)
    for p in me.polygons:p.use_smooth=smooth
    if static:STAT.append(o)
    return o
def box(c,s,m,bev=.006,rot=(0,0,0),seg=2,static=True,uv=None,name='caja'):
    """c=centro(x,y,z) s=tamano(x,y,z) en ejes del juego; veta de la madera a lo largo del lado mayor"""
    bm=bmesh.new();bmesh.ops.create_cube(bm,size=1);S=(s[0],s[2],s[1])
    for v in bm.verts:v.co=Vector((v.co.x*S[0],v.co.y*S[1],v.co.z*S[2]))
    if bev:bmesh.ops.bevel(bm,geom=bm.edges[:],offset=min(bev,min(S)*.48),segments=seg,profile=.6,affect='EDGES')
    L=bm.loops.layers.uv.new('UVMap');k=MAT[m]['s'];lon=max(range(3),key=lambda i:S[i]);ox,oy=random.random(),random.random()
    for f in bm.faces:
        n=[abs(q) for q in f.normal];ax=n.index(max(n));u,v=[i for i in range(3) if i!=ax]
        if v==lon:u,v=v,u
        for l in f.loops:
            p=l.vert.co
            l[L].uv=((p[u]*k+ox,p[v]*k+oy) if not uv else ((p[0]/S[0]+.5,p[1 if uv=='top' else 2]/S[1 if uv=='top' else 2]+.5)))
    me=bpy.data.meshes.new(name);R=Matrix.Translation(B(*c))@Euler((rot[0],rot[2],rot[1])).to_matrix().to_4x4();bm.transform(R);bm.to_mesh(me);bm.free();return finish(me,name,m,static=static)
def lathe(c,prof,m,n=28,static=True,name='torno',cap=True):
    bm=bmesh.new();L=bm.loops.layers.uv.new('UVMap');k=MAT[m]['s'] if isinstance(m,str) else 1;rows=[]
    for r,y in prof:rows.append([bm.verts.new(B(c[0]+r*math.cos(2*math.pi*i/n),c[1]+y,c[2]+r*math.sin(2*math.pi*i/n))) for i in range(n)])
    for a in range(len(rows)-1):
        for i in range(n):
            f=bm.faces.new((rows[a][i],rows[a+1][i],rows[a+1][(i+1)%n],rows[a][(i+1)%n]))
            for l,(uu,vv) in zip(f.loops,((i,a),(i,a+1),(i+1,a+1),(i+1,a))):l[L].uv=(prof[vv][1]*k,uu/n*prof[vv][0]*6.28*k)
    bmesh.ops.remove_doubles(bm,verts=bm.verts[:],dist=.0012);bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:]);me=bpy.data.meshes.new(name);bm.to_mesh(me);bm.free();return finish(me,name,m,static=static)
def cyl(a,b,r0,r1,m,n=12,static=True):
    a,b=B(*a),B(*b);d=b-a;bm=bmesh.new();L=bm.loops.layers.uv.new('UVMap');q=d.to_track_quat('Z','Y').to_matrix();k=MAT[m]['s'];rr=[[bm.verts.new(p+q@Vector((r*math.cos(2*math.pi*i/n),r*math.sin(2*math.pi*i/n),0))) for i in range(n)] for p,r in((a,r0),(b,r1))]
    for i in range(n):
        f=bm.faces.new((rr[0][i],rr[0][(i+1)%n],rr[1][(i+1)%n],rr[1][i]))
        for l,(u,v) in zip(f.loops,((0,i),(0,i+1),(1,i+1),(1,i))):l[L].uv=(u*d.length*k,v/n*r0*6.28*k)
    bm.faces.new(rr[0][::-1]);bm.faces.new(rr[1]);bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:]);me=bpy.data.meshes.new('cil');bm.to_mesh(me);bm.free();return finish(me,'cil',m,static=static)
def col(x,z,w,d,h=9,low=0,r=0):COL.append(dict(x=x,z=z,w=w,d=d,h=h,low=low,r=r))
X0,X1,Z0,Z1,HH=-3.,3.,-2.5,2.5,2.55
# suelo, techo y paredes con zocalo pintado
box((0,-.05,0),(6.3,.1,5.3),'loseta',0);box((0,HH+.05,0),(6.3,.1,5.3),'techo',0)
def wall(axis,at,a,b,y0,y1,out):
    """pared en x o z; out=+-1 hacia fuera"""
    t=.16
    for p,q,m in((y0,min(y1,.92),'zocalo'),(max(y0,.92),y1,'pared')):
        if q<=p:continue
        c=(at+out*t/2,(p+q)/2,(a+b)/2) if axis=='x' else((a+b)/2,(p+q)/2,at+out*t/2);s=(t,q-p,b-a) if axis=='x' else(b-a,q-p,t);box(c,s,m,0)
WZ0,WZ1,WY0,WY1=-1.05,.75,.80,2.10      # ventana oeste
DX0,DX1,DY=1.25,2.15,2.08               # puerta sur
wall('x',X0,Z0,WZ0,0,HH,-1);wall('x',X0,WZ1,Z1,0,HH,-1);wall('x',X0,WZ0,WZ1,0,WY0,-1);wall('x',X0,WZ0,WZ1,WY1,HH,-1)
wall('x',X1,Z0,Z1,0,HH,1);wall('z',Z0,X0-.16,X1+.16,0,HH,-1);wall('z',Z1,X0-.16,DX0,0,HH,1);wall('z',Z1,DX1,X1+.16,0,HH,1);wall('z',Z1,DX0,DX1,DY,HH,1)
# cenefa y rodapie
for a,b,ax,at in((X0,X1,'z',Z0),(Z0,Z1,'x',X1),(X0,DX0,'z',Z1),(DX1,X1,'z',Z1),(Z0,Z1,'x',X0)):
    L=b-a;m=(a+b)/2;s=1 if at<0 else -1
    for y,h,d in((.045,.09,.018),(.925,.035,.016)):
        if ax=='x' and at<0 and y>.5:
            for p,q in((Z0,WZ0-.07),(WZ1+.07,Z1)):box((at+s*d/2,y,(p+q)/2),(d,h,q-p),'oscura',.004)
        else:box((m,y,at+s*d/2) if ax=='z' else(at+s*d/2,y,m),(L,h,d) if ax=='z' else(d,h,L),'oscura',.004)
# ventana
zc=(WZ0+WZ1)/2;ww=WZ1-WZ0;hh=WY1-WY0;yc=(WY0+WY1)/2
for z in(WZ0,WZ1):box((X0-.06,yc,z),(.16,hh+.1,.07),'oscura')
for y in(WY0,WY1):box((X0-.06,y,zc),(.18,.07,ww+.12),'oscura')
box((X0-.08,yc,zc),(.05,hh,.045),'oscura');box((X0-.08,yc+.2,zc),(.04,.035,ww),'oscura');box((X0+.05,WY0-.045,zc),(.22,.035,ww+.24),'oscura')
cyl((X0+.10,2.27,WZ0-.35),(X0+.10,2.27,WZ1+.35),.014,.014,'oscura')
def curtain(z0,z1):
    bm=bmesh.new();L=bm.loops.layers.uv.new('UVMap');n=60;g=[]
    for j in range(9):
        y=2.26-j/8*1.62;g.append([bm.verts.new(B(X0+.10+.034*math.sin(i/n*math.pi*13)*(.5+.5*j/8),y,z0+(z1-z0)*i/n)) for i in range(n+1)])
    for j in range(8):
        for i in range(n):
            f=bm.faces.new((g[j][i],g[j+1][i],g[j+1][i+1],g[j][i+1]))
            for l,(u,v) in zip(f.loops,((i,j),(i,j+1),(i+1,j+1),(i+1,j))):l[L].uv=(u/n*1.2,v/8*2.4)
    me=bpy.data.meshes.new('cortina');bm.to_mesh(me);bm.free();o=finish(me,'cortina','cortina');mo=o.modifiers.new('s','SOLIDIFY');mo.thickness=.004
curtain(WZ0-.32,WZ0+.10);curtain(WZ1-.10,WZ1+.32)
# marco de puerta
for x in(DX0,DX1):box((x,DY/2,Z1+.03),(.08,DY,.20),'oscura')
box(((DX0+DX1)/2,DY,Z1+.03),(DX1-DX0+.08,.08,.20),'oscura')
# sillon de la abuela, mirando a +x y un poco hacia -z
def soft(c,s,m,b=.05,rot=(0,0,0)):return box(c,s,m,b,rot,4)
SX,SZ,SA=-1.75,1.45,math.radians(62)       # giro: 0 mira a +z
def loc(lx,y,lf):  # local del sillon (lado, alto, frente) -> mundo
    s,c=math.sin(SA),math.cos(SA);return (SX+lf*s+lx*c,y,SZ+lf*c-lx*s)
def chairbox(l,s,m,b=.05,rx=0):return box(loc(*l),s,m,b,(rx,SA,0),4) if not rx else tilt(l,s,m,b,rx)
def tilt(l,s,m,b,rx):
    o=box((0,0,0),s,m,b,(0,0,0),4);M4=Matrix.Translation(B(*loc(*l)))@Matrix.Rotation(SA,4,'Z')@Matrix.Rotation(rx,4,'X');o.data.transform(M4);return o
SA_=SA
chairbox((0,.27,-.02),(.62,.24,.66),'sillon',.05);chairbox((0,.405,.02),(.56,.13,.62),'sillon',.055);tilt((0,.74,-.33),(.80,.80,.19),'sillon',.085,.14)
for s in(-1,1):chairbox((s*.375,.40,-.02),(.17,.50,.74),'sillon',.075)
for a in(-.33,.33):
    for b in(-.28,.30):p=loc(a,0,b);cyl((p[0],0,p[2]),(p[0],.16,p[2]),.018,.028,'oscura')
col(SX,SZ,.95,.95,1.1,0,.50)
# lampara de pie
lx,lz=-2.62,2.12
lathe((lx,0,lz),[(.001,0),(.15,0),(.15,.015),(.03,.035),(.013,.06),(.013,1.42),(.02,1.44),(.001,1.45)],'metal',20);lathe((lx,1.38,lz),[(.21,0),(.135,.30)],'pantalla',28,cap=False);col(lx,lz,.2,.2,9,0,.12)
# sofa bajo la ventana (se puede pasar por debajo agachado)
sx,sz=-2.52,-.15
box((sx,.31,sz),(.80,.13,1.62),'sofa',.04,seg=4)
for z in(-.53,.23):soft((sx+.05,.435,z),(.70,.15,.745),'sofa',.055)
soft((sx-.31,.62,sz),(.20,.52,1.62),'sofa',.075)
for z in(-.15-.84,-.15+.84):soft((sx,.46,z),(.82,.40,.15),'sofa',.065)
for x in(sx-.32,sx+.32):
    for z in(sz-.78,sz+.78):cyl((x,0,z),(x,.26,z),.020,.028,'oscura');col(x,z,.06,.06,.25,0,.035)
box((sx-.02,.62,-.66),(.12,.36,.38),'cojin',.055,(0,0,-.30),4);box((sx-.02,.62,.40),(.12,.36,.38),'sillon',.055,(0,0,-.26),4)
col(sx,sz,.82,1.84,.85,.245)
# alfombra
ALF=(-.35,.55);box((ALF[0],.006,ALF[1]),(2.25,.012,1.5),'alfombra',.004,uv='top')
# mesa y sillas de madera oscura
mx,mz=1.25,-1.05
box((mx,.745,mz),(1.35,.045,.88),'oscura',.012)
for s in(-1,1):box((mx,.675,mz+s*.36),(1.18,.09,.028),'oscura');box((mx+s*.58,.675,mz),(.028,.09,.70),'oscura')
for a in(-1,1):
    for b in(-1,1):box((mx+a*.595,.36,mz+b*.365),(.075,.72,.075),'oscura',.01);col(mx+a*.595,mz+b*.365,.09,.09,.75)
def silla(x,z,a):
    s,c=math.sin(a),math.cos(a)
    def q(l,sz,b=.007):o=box((0,0,0),sz,'oscura',b);o.data.transform(Matrix.Translation(B(x+l[2]*s+l[0]*c,l[1],z+l[2]*c-l[0]*s))@Matrix.Rotation(a,4,'Z'))
    q((0,.445,0),(.42,.032,.41),.012)
    for i in(-1,1):
        q((i*.18,.215,.17),(.040,.43,.040));q((i*.18,.48,-.18),(.040,.96,.040));q((i*.18,.14,0),(.022,.032,.33));p=(x+.17*s+i*.18*c,z+.17*c-i*.18*s);col(p[0],p[1],.05,.05,.45,0,.032);p=(x-.18*s+i*.18*c,z-.18*c-i*.18*s);col(p[0],p[1],.05,.05,.45,0,.032)
    for y,h in((.90,.075),(.74,.05),(.60,.05)):q((0,y,-.18),(.33,h,.020))
    q((0,.20,.17),(.33,.032,.022))
silla(mx-.30,mz+.62,math.pi+.10);silla(mx+.36,mz+.70,math.pi-.32);silla(mx-.32,mz-.64,.04);silla(mx+.33,mz-.62,-.06)
lathe((mx-.1,.768,mz),[(.001,0),(.10,0),(.17,.055),(.175,.062),(.165,.060),(.09,.012),(.001,.010)],'barro',32)
for i,(a,r,cc) in enumerate(((0,.055,'cojin'),(2.1,.055,'sillon'),(4.2,.06,'hoja'))):
    lathe((mx-.1+r*math.cos(a),.785,mz+r*math.sin(a)),[(.001,0),(.03,.008),(.040,.036),(.030,.066),(.001,.072)],cc,16)
# aparador al norte: por debajo solo cabe un salchicha agachado
ax,az=-1.25,-2.24
box((ax,.60,az),(1.62,.62,.46),'clara',.012);box((ax,.925,az),(1.72,.035,.52),'oscura',.010)
for i in range(3):
    x=ax-.52+i*.52;box((x,.60,az+.235),(.49,.55,.018),'clara',.008);lathe((x+(.16 if i<2 else -.16),.60,az+.25),[(.001,-.02),(.014,-.012),(.016,0),(.014,.012),(.001,.02)],'metal',12)
for a in(-.74,.74):
    for b in(-.17,.17):cyl((ax+a,0,az+b),(ax+a,.30,az+b),.018,.026,'oscura');col(ax+a,az+b,.05,.05,.3,0,.03)
col(ax,az,1.62,.50,.95,.245)
lathe((ax-.62,.943,az),[(.001,0),(.06,0),(.085,.07),(.07,.16),(.035,.21),(.045,.25),(.04,.25),(.03,.21),(.001,.20)],'barro',28)
for i in range(7):
    a=i*.9;o=(ax-.62,1.18,az);e=(o[0]+.13*math.cos(a),1.46+.06*(i%3),o[2]+.09*math.sin(a));cyl(o,e,.0035,.0025,'hoja',6);lathe((e[0],e[1]-.012,e[2]),[(.001,0),(.036,.016),(.040,.026),(.022,.030),(.001,.024)],['cojin','sillon','blanco'][i%3],10)
x=ax+.05
for i in range(8):
    w=.028+.014*random.random();h=.19+.07*random.random();box((x+w/2,.943+h/2,az-.02),(w,h,.16),f'libro{i%6}',.003);x+=w+.002
for i,(x,y,w,h) in enumerate(((ax-.45,1.72,.44,.55),(ax+.16,1.80,.36,.45),(ax+.68,1.66,.40,.50))):
    box((x,y,Z0+.016),(w,h,.03),'oscura',.006);box((x,y,Z0+.032),(w-.07,h-.07,.006),f'cuadro{i+1}',0,uv='front')
# estante de libros al este
ex,ez=2.80,-1.95
for y in(.10,.48,.86,1.24,1.62):box((ex,y,ez),(.34,.028,.94),'oscura')
for z in(ez-.47,ez+.47):box((ex,.83,z),(.35,1.64,.03),'oscura')
box((ex+.16,.83,ez),(.012,1.62,.93),'oscura',.002)
for sh in(.48,.86,1.24):
    z=ez-.44
    while z<ez+.36:
        if random.random()<.13:z+=.09;continue
        w=.024+.026*random.random();h=.20+.09*random.random();box((ex-.02+random.random()*.02,sh+.014+h/2,z+w/2),(.19,h,w),f'libro{random.randrange(6)}',.003);z+=w+.0015
lathe((ex-.02,.114,ez-.2),[(.001,0),(.13,0),(.15,.20),(.145,.22),(.135,.20),(.12,.01),(.001,.01)],'cama',24);lathe((ex-.02,1.634,ez+.2),[(.001,0),(.05,0),(.075,.09),(.066,.10),(.001,.085)],'barro',20)
col(ex,ez,.36,.98,1.7)
# plantas
def planta(x,z,r,h,n,sd):
    random.seed(sd);lathe((x,0,z),[(.001,0),(r*.72,0),(r,r*1.5),(r*1.10,r*1.52),(r*1.10,r*1.72),(r*.95,r*1.72),(r*.9,r*1.45),(.001,r*1.42)],'barro',28);col(x,z,r*2,r*2,9,0,r*1.05)
    for i in range(n):
        a=i*2.4+random.random()*.5;t=.35+.65*random.random();L=h*(.55+.5*random.random());bm=bmesh.new();UL=bm.loops.layers.uv.new('UVMap');rows=[];W=.055+.05*random.random();q=6
        for j in range(q+1):
            u=j/q;px=t*L*.75*u**1.5;py=r*1.4+L*u*(1-.42*t*u);w=W*math.sin(math.pi*min(.985,u*.86+.13))**.8;d=Vector((math.cos(a),math.sin(a)));s=Vector((-d.y,d.x));rows.append([bm.verts.new(B(x+d.x*px+s.x*w*k,py-abs(k)*-.014,z+d.y*px+s.y*w*k)) for k in(-1,0,1)])
        for j in range(q):
            for k in range(2):
                f=bm.faces.new((rows[j][k],rows[j][k+1],rows[j+1][k+1],rows[j+1][k]))
                for l,(g,v) in zip(f.loops,((k,j),(k+1,j),(k+1,j+1),(k,j+1))):l[UL].uv=(v/q,g*.1)
        me=bpy.data.meshes.new('hoja');bm.normal_update();bm.to_mesh(me);bm.free();o=finish(me,'hoja','hoja');o.modifiers.new('s','SOLIDIFY').thickness=.002
planta(2.62,2.12,.17,1.05,17,5);planta(-2.66,-2.12,.16,.95,15,8);random.seed(9)
# cama de Milo
cx,cz=2.42,.35;lathe((cx,0,cz),[(.001,.03),(.27,.035),(.30,.05),(.33,.12),(.375,.145),(.42,.115),(.435,.05),(.41,0),(.001,0)],'cama',44);lathe((cx,.025,cz),[(.29,.008),(.27,.040),(.16,.052),(.001,.054)],'cojin',36,cap=False)
# canasta de lana junto al sillon
kx,kz=-2.62,.98
lathe((kx,0,kz),[(.001,0),(.12,0),(.165,.13),(.16,.20),(.15,.20),(.15,.13),(.11,.02),(.001,.02)],'clara',30)
for i,(a,m) in enumerate(((0,'sillon'),(2,'cojin'),(4,'sofa'))):lathe((kx+.065*math.cos(a),.13,kz+.065*math.sin(a)),[(.001,0),(.045,.012),(.066,.055),(.045,.10),(.001,.112)],m,18)
col(kx,kz,.34,.34,.25,0,.17)
# aplicar modificadores, unir y desplegar mapa de luz
bpy.ops.object.select_all(action='DESELECT')
for o in STAT:
    bpy.context.view_layer.objects.active=o;o.select_set(True)
    for m in list(o.modifiers):bpy.ops.object.modifier_apply(modifier=m.name)
bpy.context.view_layer.objects.active=STAT[0];bpy.ops.object.join();casa=bpy.context.view_layer.objects.active;casa.name='casa'
me=casa.data;me.uv_layers.new(name='Luz');me.uv_layers.active=me.uv_layers['Luz']
bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.smart_project(angle_limit=math.radians(66),island_margin=.0012,area_weight=.2,scale_to_bounds=False);bpy.ops.uv.select_all(action='SELECT');bpy.ops.uv.average_islands_scale();bpy.ops.uv.pack_islands(margin=.0012,rotate=True);bpy.ops.object.mode_set(mode='OBJECT')
print('tris casa',sum(len(p.vertices)-2 for p in me.polygons))
# objetos sueltos y abuela
def rawobj(name,V,Fc,color,rough,piv,par=None):
    m=bpy.data.materials.new(name);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];l=[((c/255+.055)/1.055)**2.4 for c in color];b.inputs['Base Color'].default_value=(*l,1);b.inputs['Roughness'].default_value=rough
    me=bpy.data.meshes.new(name);p=piv;me.from_pydata([(v[0]-p[0],-(v[1]-p[1]),v[2]-p[2]) for v in V],[],Fc.tolist());me.materials.append(m)
    o=bpy.data.objects.new(name,me);sc.collection.objects.link(o)
    bpy.context.view_layer.objects.active=o;bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.normals_make_consistent(inside=False);bpy.ops.object.mode_set(mode='OBJECT')
    mo=o.modifiers.new('s','SMOOTH');mo.iterations=5;mo.factor=.5;bpy.ops.object.modifier_apply(modifier='s');mo=o.modifiers.new('d','DECIMATE');mo.ratio=.28 if len(me.polygons)>2500 else .55;bpy.ops.object.modifier_apply(modifier='d')
    for q in me.polygons:q.use_smooth=True
    return o
E={}
def empty(n,l,par=None):
    o=bpy.data.objects.new(n,None);sc.collection.objects.link(o);o.parent=par;o.location=l;E[n]=o;return o
AB=empty('abuela',(0,0,0));V3=lambda p:Vector((p[0],-p[1],p[2]));PV=abuela.PIV
for n,par in(('cuerpo','abuela'),('cabeza','cuerpo'),('brazo','cuerpo'),('antebrazo','brazo'),('telefono','cuerpo')):
    pp=PV.get(par,(0,0,0)) if par!='abuela' else(0,0,0);empty('a_'+n,V3(PV[n])-V3(pp),E['abuela' if par=='abuela' else 'a_'+par])
for i,(gn,(v,f),c,r) in enumerate(abuela.build()):
    par='cabeza' if gn in('ojo_abierto','ojo_feliz','boca_seria','boca_feliz') else gn;o=rawobj(f'{gn}_{i}',v,f,c,r,PV[par]);o.parent=E['a_'+par]
AB.location=B(*loc(0,0,.0));AB.rotation_euler=(0,0,SA)
NOB={o.name for o in bpy.data.objects if o.name!='casa'}
# --- luces y horneado
sc.render.engine='CYCLES';cy=sc.cycles;cy.samples=SPP;cy.max_bounces=6;cy.diffuse_bounces=5;cy.sample_clamp_indirect=4;cy.use_adaptive_sampling=False;cy.caustics_reflective=False
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;bg=w.node_tree.nodes['Background'];LS=[]
def light(t,p,target,e,color,size=1,sy=None):
    l=bpy.data.lights.new('l',t);l.energy=e;l.color=color;o=bpy.data.objects.new('l',l);sc.collection.objects.link(o);o.location=B(*p);o.rotation_euler=(B(*target)-B(*p)).to_track_quat('-Z','Y').to_euler()
    if t=='AREA':l.shape='RECTANGLE';l.size=size;l.size_y=sy or size
    elif t=='SUN':l.angle=size
    else:l.shadow_soft_size=size
    LS.append(o)
def rig(k):
    for o in LS:bpy.data.objects.remove(o)
    LS.clear()
    if k=='apagada':
        bg.inputs[0].default_value=(.30,.42,.62,1);bg.inputs[1].default_value=.25
        light('AREA',(X0-.20,yc,zc),(0,.6,zc),60,(.62,.76,1.),hh,ww);light('AREA',(0,2.50,.2),(0,0,.2),26,(.80,.86,1.),2.6,2.2);light('POINT',(-1.35,.78,1.62),(0,0,0),1.0,(.55,.72,1),.06)
    else:
        bg.inputs[0].default_value=(.85,.85,.82,1);bg.inputs[1].default_value=.7
        light('SUN',(-6,5.2,-1.9),(-.7,0,.45),9.,(1.,.86,.66),.012);light('AREA',(X0-.20,yc,zc),(0,.6,zc),110,(1.,.95,.86),hh,ww);light('POINT',(lx,1.52,lz),(0,0,0),20,(1.,.72,.44),.05)
        light('AREA',((DX0+DX1)/2,1.05,Z1+.25),((DX0+DX1)/2-.3,.5,0),70,(1.,.93,.78),.9,1.95);light('AREA',(0,2.50,.2),(0,0,.2),62,(1.,.95,.86),2.8,2.2)
        for i in range(9):
            t=i/8;light('POINT',(-2.6+5.2*t,2.28-.30*math.sin(math.pi*((t*2)%1)),Z0+.22),(0,0,0),1.2,(1.,.74,.44),.03)
for n in NOB:
    o=bpy.data.objects[n];o.hide_render=o.type=='MESH' and not n.startswith(('cuerpo',))
bpy.ops.object.select_all(action='DESELECT');casa.select_set(True);bpy.context.view_layer.objects.active=casa
imgs={}
for k in('apagada','feliz'):
    rig(k);im=bpy.data.images.new('luz_'+k,RES,RES,float_buffer=True,alpha=False);im.colorspace_settings.name='Non-Color';imgs[k]=im
    for m in me.materials:
        n=m.node_tree.nodes.get('BK') or m.node_tree.nodes.new('ShaderNodeTexImage');n.name='BK';n.image=im;m.node_tree.nodes.active=n
        uv=m.node_tree.nodes.get('U2') or m.node_tree.nodes.new('ShaderNodeUVMap');uv.name='U2';uv.uv_map='UVMap'
        for t in m.node_tree.nodes:
            if t.type=='TEX_IMAGE' and t.name!='BK' and not t.inputs[0].links:m.node_tree.links.new(uv.outputs[0],t.inputs[0])
    bpy.ops.object.bake(type='DIFFUSE',pass_filter={'DIRECT','INDIRECT'},margin=6,use_clear=True,target='IMAGE_TEXTURES')
    a=np.empty(RES*RES*4,np.float32);im.pixels.foreach_get(a);a=a.reshape(RES,RES,4)[::-1,:,:3];np.save(f'{TMP}/luz_{k}.npy',a);print(k,'media',a.mean(),'p99',np.percentile(a,99))
for m in me.materials:
    for n in('BK','U2'):
        if m.node_tree.nodes.get(n):m.node_tree.nodes.remove(m.node_tree.nodes[n])
for o in LS:bpy.data.objects.remove(o)
me.uv_layers.active_index=0;me.uv_layers['UVMap'].active_render=True
for o in bpy.data.objects:o.hide_render=False
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=os.path.join(OUT,'casa.glb'),export_format='GLB',export_image_format='JPEG',export_image_quality=82,export_animations=False,export_yup=True,export_apply=True)
json.dump(dict(cajas=COL,sala=[X0,X1,Z0,Z1],puerta=[DX0,DX1,DY],ventana=[WZ0,WZ1,WY0,WY1],sillon=[SX,SZ,SA],alfombra=ALF,lampara=[lx,lz],cama=[cx,cz],aparador=[ax,az],sofa=[sx,sz]),open(os.path.join(OUT,'casa.json'),'w'),indent=1)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(H,'casa.blend'),compress=True);print('glb KB',os.path.getsize(os.path.join(OUT,'casa.glb'))//1024)
