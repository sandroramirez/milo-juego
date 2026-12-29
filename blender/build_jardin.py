"""El jardín: suelo, fachada, árbol, seto con túnel, fuente, casita y su luz.  Uso: python3 build_jardin.py [res] [muestras]"""
import sys,os
# reutiliza las herramientas de la casa sin construirla
H=os.path.dirname(os.path.abspath(__file__));src=open(os.path.join(H,'build_casa.py')).read()
ini,fin=src.index("STAT=[];COL=[]"),src.index("X0,X1,Z0,Z1,HH=")
cab=src[:ini]
exec(compile(cab[:cab.index("for a in [('loseta'")]+src[ini:fin],'herramientas','exec'))
import numpy as np
random.seed(12)
for a in [('pasto','pasto',.95,.4),('tierra','tierra',1.,.8),('piedra','piedra',.85,.9),('corteza','corteza',.95,.8),('fachada','fachada',.9,.5),('teja','teja',.85,1.5),('vieja','madera_vieja',.85,.9),('oscura','madera_oscura',.55,1.1),('azul','azul',.7,1.),('barro','barro',.85,2.),('zocalo','zocalo',.9,.8)]:mat(a[0],a[1],a[2],scale=a[3])
mat('metal',None,.35,(.42,.44,.45),metal=1);mat('hondo',None,1.,(.018,.034,.010));mat('verde',None,.6,(.10,.22,.13));mat('rojo',None,.6,(.42,.07,.05))
X0,X1,Z0,Z1=-4.6,6.6,2.66,12.6
def alto(x,z):  # suelo casi plano: solo ondula en los bordes
    return 0
# suelo con despliegue plano propio
bm=bmesh.new();U1=bm.loops.layers.uv.new('UVMap');U2=bm.loops.layers.uv.new('Luz');v=[bm.verts.new(B(x,0,z)) for x,z in((X0-3,Z0-.02),(X1+3,Z0-.02),(X1+3,Z1+3),(X0-3,Z1+3))];f=bm.faces.new(v[::-1])
bm.normal_update()
if f.normal.z<0:f.normal_flip()
GX,GZ,GW,GD=X0-3,Z0-.02,X1-X0+6,Z1-Z0+3.02
for l in f.loops:
    x,z=l.vert.co.x,-l.vert.co.y;l[U1].uv=(x*.4,z*.4);l[U2].uv=((x-GX)/GW,1-(z-GZ)/GD)
me=bpy.data.meshes.new('suelo');bm.to_mesh(me);bm.free();suelo=finish(me,'suelo','pasto',False,False)
# fachada con puerta y ventana falsa, zócalo, alero de teja
DX0,DX1,DY=1.25,2.15,2.08;F=2.60
def panel(x0,x1,y0,y1,m,d=.12,z=F):box(((x0+x1)/2,(y0+y1)/2,z),(x1-x0,y1-y0,d),m,0)
for x0,x1 in((X0-3,DX0-.04),(DX1+.04,X1+3)):panel(x0,x1,.42,2.75,'fachada',.10);panel(x0,x1,0,.42,'zocalo',.15)
panel(DX0-.04,DX1+.04,DY+.03,2.75,'fachada',.10)
box(((DX0+DX1)/2,.0,2.74),(1.15,.05,.36),'piedra',.012)
for x in(DX0-.05,DX1+.05):box((x,DY/2,F+.07),(.09,DY+.04,.05),'oscura')
box(((DX0+DX1)/2,DY+.05,F+.07),(DX1-DX0+.20,.09,.05),'oscura')
for i in range(int((X1-X0+6)/.19)):
    x=X0-3+i*.19;cyl((x,2.98,2.35),(x,2.70,3.22),.085,.085,'teja',10)
box(((X0+X1)/2,2.70,2.90),(X1-X0+6,.05,.66),'oscura',0,(.31,0,0))
# ventana de la fachada
wx=4.35;box((wx,1.35,F+.06),(1.25,1.15,.05),'oscura');
for a in(-.29,.29):box((wx+a,1.35,F+.085),(.50,.98,.02),'azul')
box((wx,.74,F+.14),(1.35,.05,.22),'piedra')
box((wx,.88,F+.17),(1.10,.20,.20),'barro',.02)
# llave de agua en la pared
LX=-2.9;cyl((LX,.0,F+.10),(LX,.50,F+.10),.018,.018,'metal');cyl((LX,.50,F+.10),(LX,.50,F+.26),.020,.018,'metal');cyl((LX,.50,F+.25),(LX,.42,F+.27),.016,.014,'metal');box((LX,.02,F+.32),(.55,.05,.45),'piedra',.015)
# sendero de lajas hacia la fuente
FX,FZ=1.15,7.7;n=9
for i in range(n):
    t=i/(n-1);x=1.70+(FX-1.70)*t+.10*math.sin(i*2.1);z=3.15+(FZ-1.15-3.15)*t;r=.27+.05*random.random();a=random.random()*3
    lathe((x,-.02,z),[(.001,0),(r,0),(r*1.0,.030),(r*.94,.040),(.001,.042)],'piedra',9)
for i in range(13):
    a=i/13*6.283;lathe((FX+1.02*math.cos(a),-.02,FZ+1.02*math.sin(a)),[(.001,0),(.215,0),(.215,.028),(.19,.038),(.001,.040)],'piedra',8)
# fuente
lathe((FX,0,FZ),[(.001,.0),(.70,.0),(.72,.05),(.68,.09),(.68,.27),(.74,.30),(.75,.36),(.60,.37),(.59,.12),(.001,.11)],'piedra',48);lathe((FX,.1,FZ),[(.001,0),(.17,0),(.12,.08),(.075,.16),(.065,.42),(.10,.50),(.31,.56),(.36,.62),(.345,.635),(.29,.585),(.08,.54),(.05,.70),(.075,.75),(.001,.78)],'piedra',32);col(FX,FZ,1.5,1.5,.9,0,.75)
# árbol grande
TX,TZ=-2.5,6.6
def rama(p,d,L,r,niv):
    d=d.normalized();q=p;k=5
    for i in range(k):
        e=q+d*(L/k);cyl((q.x,q.y,q.z),(e.x,e.y,e.z),r*(1-.45*i/k),r*(1-.45*(i+1)/k),'corteza',12 if niv<1 else 8);q=e;d=(d+Vector((random.uniform(-.16,.16),random.uniform(-.02,.14),random.uniform(-.16,.16)))).normalized()
    if niv<2:
        for j in range(4 if niv==0 else 3):
            a=j*2.09+random.random()+niv;rama(p+(q-p)*(.66+.34*random.random()),Vector((math.cos(a)*.95,.55+.3*random.random(),math.sin(a)*.95)),L*.62,r*.50,niv+1)
    COPA.append(q)
COPA=[];rama(Vector((TX,-.05,TZ)),Vector((.05,1,.04)),1.75,.20,0);col(TX,TZ,.5,.5,9,0,.26)
for j in range(7):
    a=j*.9;cyl((TX+.10*math.cos(a),.16,TZ+.10*math.sin(a)),(TX+.42*math.cos(a),-.03,TZ+.42*math.sin(a)),.085,.03,'corteza',8)
# cerca de madera pintada
def cerca(x0,z0,x1,z1):
    L=math.hypot(x1-x0,z1-z0);m=int(L/.145);dx,dz=(x1-x0)/L,(z1-z0)/L;A=math.atan2(dz,dx)
    for i in range(m):
        t=(i+.5)/m*L;h=1.22+.03*math.sin(i*1.7);box((x0+dx*t,h/2,z0+dz*t),(.118,h,.024),'azul' if False else 'vieja',.006,(random.uniform(-.012,.012),-A,random.uniform(-.012,.012)),1)
    for y in(.32,.92):box(((x0+x1)/2-dz*-.03,y,(z0+z1)/2+dx*.03),(L,.075,.035),'vieja',.004,(0,-A,0),1)
cerca(X0-.05,Z0,X0-.05,Z1+.05);cerca(X1+.05,Z0,X1+.05,Z1+.05);cerca(X0,Z1+.05,X1,Z1+.05)
# seto con túnel bajo: volumen oscuro; las hojas se dibujan en el juego
SZ0,SZ1,SH=10.05,10.65,1.05;GAP=(-1.95,-1.35)
SETO=[(X0,GAP[0]),(GAP[1],X1)]
for a,b in SETO:box(((a+b)/2,SH/2,(SZ0+SZ1)/2),(b-a,SH-.1,SZ1-SZ0-.14),'hondo',.10,seg=3);col((a+b)/2,(SZ0+SZ1)/2,b-a,SZ1-SZ0,SH)
box(((GAP[0]+GAP[1])/2,.27+(SH-.27)/2-.02,(SZ0+SZ1)/2),(GAP[1]-GAP[0]+.1,SH-.35,SZ1-SZ0-.14),'hondo',.08,seg=3);col((GAP[0]+GAP[1])/2,(SZ0+SZ1)/2,GAP[1]-GAP[0],SZ1-SZ0,SH,.25)
# arbustos
ARB=[(-3.9,3.6,.42),(-4.0,8.9,.55),(5.9,7.4,.50),(6.0,3.5,.40),(3.3,3.05,.28),(5.4,3.05,.30),(-3.7,12.0,.5),(5.7,12.0,.55),(4.55,12.15,.34)]
for x,z,r in ARB:lathe((x,0,z),[(.001,.0),(r*.62,.02),(r*.84,r*.5),(r*.66,r*1.05),(.001,r*1.28)],'hondo',14);col(x,z,r*1.7,r*1.7,r*1.3,0,r*.88)
# casita del hermano
KX,KZ,KA=4.9,5.1,math.radians(-115)
def kbox(l,s,m,rot=(0,0,0),b=.008):
    s_,c_=math.sin(KA),math.cos(KA);o=box((0,0,0),s,m,b,rot,1);o.data.transform(Matrix.Translation(B(KX+l[2]*s_+l[0]*c_,l[1],KZ+l[2]*c_-l[0]*s_))@Matrix.Rotation(KA,4,'Z'))
W_,D_,HT=.98,1.15,.74
kbox((0,.05,0),(W_+.1,.06,D_+.1),'vieja')
for s in(-1,1):
    for i in range(5):kbox((s*W_/2,.15+i*.135,0),(.03,.128,D_),'azul')
for i in range(5):kbox((0,.15+i*.135,-D_/2),(W_,.128,.03),'azul')
for s in(-1,1):
    for i in range(5):kbox((s*.375,.15+i*.135,D_/2),(.23,.128,.03),'azul')
kbox((0,.755,D_/2),(W_,.13,.032),'azul');kbox((0,.86,D_/2),(W_*.66,.12,.032),'azul');kbox((0,.86,-D_/2),(W_*.66,.12,.032),'azul');kbox((0,.97,D_/2),(W_*.34,.12,.032),'azul');kbox((0,.97,-D_/2),(W_*.34,.12,.032),'azul')
for s in(-1,1):kbox((s*.33,.93,0),(.80,.035,D_+.26),'teja',(0,0,-s*.56))
kbox((0,.84,D_/2+.025),(.30,.10,.02),'vieja');kbox((0,.09,.05),(W_-.1,.05,D_-.15),'rojo',b=.02)
col(KX,KZ,1.5,1.5,1.2,0,.70)
# tendedero (las sábanas son del juego)
P1,P2=(3.0,9.35),(6.0,8.75)
for x,z in(P1,P2):cyl((x,0,z),(x,1.75,z),.030,.026,'vieja');box((x,1.70,z),(.04,.05,.55),'vieja');col(x,z,.1,.1,9,0,.06)
# cancha de tierra, huerta y macetas
for x,z,r in((.9,11.7,.62),(-3.5,9.2,.42),(5.3,9.75,.36)):lathe((x,-.03,z),[(.001,0),(r,0),(r*.92,.035),(r*.5,.055),(.001,.060)],'tierra',26)
for x,z,r in((DX0-.42,2.98,.15),(DX1+.42,2.98,.17),(2.28,11.95,.16),(-.9,12.15,.18)):lathe((x,0,z),[(.001,0),(r*.7,0),(r,r*1.5),(r*1.1,r*1.52),(r*1.1,r*1.7),(r*.94,r*1.7),(r*.9,r*1.45),(.001,r*1.42)],'barro',24);col(x,z,r*2,r*2,.3,0,r*1.05)
# canteros con borde de piedra
FLO=[(3.0,3.02,6.4,3.02),(X0+.35,4.3,X0+.35,8.2),(X1-.35,5.9,X1-.35,8.6)]
for k,(a,b,c,d) in enumerate([(2.75,3.42,6.4,3.42),(X0+.75,4.2,X0+.75,8.3)]):
    L=math.hypot(c-a,d-b)
    for i in range(int(L/.24)):
        t=(i+.5)/int(L/.24);r=.10+.03*random.random();lathe((a+(c-a)*t,-.02,b+(d-b)*t),[(.001,0),(r,0),(r*.95,.07),(r*.6,.12),(.001,.13)],'piedra',8)
# banca
bx,bz=3.4,11.75
for z in(-.13,.0,.13):box((bx,.43,bz+z),(1.35,.04,.115),'vieja',.008)
for s in(-.52,.52):box((bx+s,.20,bz),(.07,.42,.36),'piedra',.012)
col(bx,bz,1.35,.4,.46,.25)
# unir y desplegar
bpy.ops.object.select_all(action='DESELECT')
for o in STAT:
    bpy.context.view_layer.objects.active=o;o.select_set(True)
bpy.context.view_layer.objects.active=STAT[0];bpy.ops.object.join();J=bpy.context.view_layer.objects.active;J.name='jardin';me=J.data
pl=me.uv_layers['UVMap'].data
for q in me.polygons:   # piedra, tierra y fachada: textura plana, sin anillos
    n=me.materials[q.material_index].name
    if n in('piedra','tierra','fachada'):
        k=MAT[n]['s'];a=[abs(v) for v in q.normal];ax=a.index(max(a));u,v=[i for i in range(3) if i!=ax]
        for l in q.loop_indices:c=me.vertices[me.loops[l].vertex_index].co;pl[l].uv=(c[u]*k,c[v]*k)
me.uv_layers.new(name='Luz');me.uv_layers.active=me.uv_layers['Luz']
bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.smart_project(angle_limit=math.radians(66),island_margin=.0010,area_weight=.2,scale_to_bounds=False);bpy.ops.uv.select_all(action='SELECT');bpy.ops.uv.average_islands_scale();bpy.ops.uv.pack_islands(margin=.0010,rotate=True);bpy.ops.object.mode_set(mode='OBJECT');print('tris jardin',sum(len(p.vertices)-2 for p in me.polygons))
# copa del árbol para la sombra moteada (no se exporta)
V=[];Fc=[];R=np.random.default_rng(3);HOJAS=[]
for c in COPA:
    for i in range(46):
        p=np.array((c.x,c.y+.12,c.z))+R.normal(0,1,3)*np.array((.40,.27,.40));HOJAS.append([round(float(q),3) for q in p]);n=R.normal(0,1,3);n/=np.linalg.norm(n);u=np.cross(n,(0,1,.2));u/=np.linalg.norm(u);w=np.cross(n,u);s=.085;b=len(V)
        for a_,b_ in((-1,-1),(1,-1),(1,1),(-1,1)):q=p+u*a_*s+w*b_*s;V.append(B(*q))
        Fc.append((b,b+1,b+2,b+3))
cm=bpy.data.meshes.new('copa');cm.from_pydata(V,[],Fc);cop=bpy.data.objects.new('copa',cm);sc.collection.objects.link(cop);cm.materials.append(MAT['verde'])
# luz de tarde
sc.render.engine='CYCLES';cy=sc.cycles;cy.samples=SPP;cy.max_bounces=5;cy.diffuse_bounces=4;cy.sample_clamp_indirect=5;cy.use_adaptive_sampling=False;cy.caustics_reflective=False
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;bg=w.node_tree.nodes['Background'];bg.inputs[0].default_value=(.52,.70,1.,1);bg.inputs[1].default_value=.95
l=bpy.data.lights.new('sol','SUN');l.energy=5.2;l.angle=.018;l.color=(1.,.87,.68);so=bpy.data.objects.new('sol',l);sc.collection.objects.link(so);so.rotation_euler=(B(1.2,0,8)-B(-5.4,5.6,5.2)).to_track_quat('-Z','Y').to_euler()
for ob,n,res in((suelo,'suelo',RES),(J,'jardin',RES)):
    bpy.ops.object.select_all(action='DESELECT');ob.select_set(True);bpy.context.view_layer.objects.active=ob
    im=bpy.data.images.new('l_'+n,res,res,float_buffer=True,alpha=False);im.colorspace_settings.name='Non-Color';ob.data.uv_layers.active=ob.data.uv_layers['Luz']
    for m in ob.data.materials:
        nt=m.node_tree;k=nt.nodes.get('BK') or nt.nodes.new('ShaderNodeTexImage');k.name='BK';k.image=im;nt.nodes.active=k;uv=nt.nodes.get('U2') or nt.nodes.new('ShaderNodeUVMap');uv.name='U2';uv.uv_map='UVMap'
        for t in nt.nodes:
            if t.type=='TEX_IMAGE' and t.name!='BK' and not t.inputs[0].links:nt.links.new(uv.outputs[0],t.inputs[0])
    bpy.ops.object.bake(type='DIFFUSE',pass_filter={'DIRECT','INDIRECT'},margin=6,use_clear=True,target='IMAGE_TEXTURES')
    a=np.empty(res*res*4,np.float32);im.pixels.foreach_get(a);a=a.reshape(res,res,4)[::-1,:,:3];np.save(f'{TMP}/luz_{n}.npy',a);print(n,'media',a.mean(),'p99',np.percentile(a,99))
for m in bpy.data.materials:
    if m.node_tree:
        for n in('BK','U2'):
            if m.node_tree.nodes.get(n):m.node_tree.nodes.remove(m.node_tree.nodes[n])
for ob in(suelo,J):ob.data.uv_layers.active_index=0;ob.data.uv_layers['UVMap'].active_render=True
bpy.data.objects.remove(cop);bpy.data.objects.remove(so);bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=os.path.join(OUT,'jardin.glb'),export_format='GLB',export_image_format='JPEG',export_image_quality=80,export_animations=False,export_yup=True,export_apply=True)
json.dump(dict(cajas=COL,sala=[X0,X1,Z0,Z1],suelo=[GX,GZ,GW,GD],fuente=[FX,FZ],arbol=[TX,TZ],hojas=HOJAS,seto=dict(tramos=SETO,z=[SZ0,SZ1],alto=SH,hueco=GAP),arbustos=ARB,flores=FLO,casita=[KX,KZ,KA],tendedero=[P1,P2],llave=[LX,F+.27],tierras=[[.9,11.7],[-3.5,9.2],[5.3,9.75]]),open(os.path.join(OUT,'jardin.json'),'w'))
bpy.ops.file.pack_all();bpy.ops.wm.save_as_mainfile(filepath=os.path.join(H,'jardin.blend'),compress=True);print('glb KB',os.path.getsize(os.path.join(OUT,'jardin.glb'))//1024)
