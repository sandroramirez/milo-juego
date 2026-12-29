"""Construye un perro en Blender: malla, color, esqueleto, .blend y .glb.
Uso: python3 perro.py milo [--render]   |   python3 perro.py hermano [--render]"""
import bpy,sys,os,math,numpy as np
from mathutils import Vector,noise,Matrix
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import importlib
QUIEN=sys.argv[1] if len(sys.argv)>1 else 'milo'
S=importlib.import_module(QUIEN+'_sdf')
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','assets');os.makedirs(OUT,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
B=lambda p:Vector((p[0],-p[1],p[2]))      # (lado,adelante,arriba) -> Blender (mira a -Y)
def srgb(r,g,b): return np.array([((c/255+.055)/1.055)**2.4 if c>10 else c/255/12.92 for c in(r,g,b)])
def obj(name,v,f,ratio=1,smooth=6):
    me=bpy.data.meshes.new(name);me.from_pydata([B(p) for p in v],[],[(a,b,c) for a,b,c in f.tolist()] if hasattr(f,'tolist') else f)
    o=bpy.data.objects.new(name,me);sc.collection.objects.link(o)
    bpy.context.view_layer.objects.active=o;o.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.normals_make_consistent(inside=False);bpy.ops.object.mode_set(mode='OBJECT')
    if smooth:
        mo=o.modifiers.new('s','SMOOTH');mo.factor=.5;mo.iterations=smooth;bpy.ops.object.modifier_apply(modifier='s')
    if ratio<1:
        mo=o.modifiers.new('d','DECIMATE');mo.ratio=ratio;bpy.ops.object.modifier_apply(modifier='d')
    for p in me.polygons:p.use_smooth=True
    o.select_set(False);return o
def paint(o,fn):
    me=o.data;P=np.array([(v.co.x,-v.co.y,v.co.z) for v in me.vertices]);N=np.array([(v.normal.x,-v.normal.y,v.normal.z) for v in me.vertices])
    C=fn(P,N);a=me.color_attributes.new('Col','FLOAT_COLOR','POINT');a.data.foreach_set('color',C.astype(np.float32).ravel());me.color_attributes.active_color=a
def mat(name,rough,spec=.5,coatw=0):
    m=bpy.data.materials.new(name);m.use_nodes=True;nt=m.node_tree;b=nt.nodes['Principled BSDF'];vc=nt.nodes.new('ShaderNodeVertexColor');vc.layer_name='Col'
    nt.links.new(vc.outputs[0],b.inputs['Base Color']);b.inputs['Roughness'].default_value=rough;b.inputs['Coat Weight'].default_value=coatw;return m
M={k:mat(k,*a) for k,a in dict(pelaje=(.48,),humedo=(.18,.5,.6),ojo=(.06,.5,1.),unas=(.35,)).items()}
parts={}
v,f=S.body();o=obj('cuerpo',v,f,S.RATIO,5);paint(o,lambda P,N:S.coat(P,N,'body'));o.data.materials.append(M['pelaje']);parts['body']=o
v,f=S.jaw();o=obj('mandibula',v,f,.18);paint(o,lambda P,N:S.coat(P,N,'jaw'));o.data.materials.append(M['pelaje']);parts['jaw']=o
v,f=S.tongue();o=obj('lengua',v,f,.25);paint(o,lambda P,N:np.c_[np.tile(srgb(196,92,98),(len(P),1)),np.zeros(len(P))]);o.data.materials.append(M['humedo']);parts['tongue']=o
for s,n in((1,'L'),(-1,'R')):
    v,f=S.ear(s);o=obj('oreja'+n,v,f,.22,4);paint(o,lambda P,N:S.coat(P,N,'ear'));o.data.materials.append(M['pelaje']);parts['ear'+n]=o
# ojos y parpados
ER=S.ER
EC=lambda s:np.array((s*S.EC[0],S.EC[1],S.EC[2]));ED=lambda s:np.array((s*S.ED[0],S.ED[1],S.ED[2]))/np.linalg.norm(S.ED)
srgb,CHOC,LID=S.srgb,S.CHOC,S.LID
def sphere(c,r,axis,nu,nv,t0,t1,col,name,arc=None):
    a=axis/np.linalg.norm(axis);side=np.cross(a,(0,0,1));side/=np.linalg.norm(side);up=np.cross(side,a)
    V=[];Cc=[];F=[]
    for i in range(nv+1):
        th=t0+(t1-t0)*i/nv
        for k in range(nu+(1 if arc else 0)):
            ph=(arc[0]+(arc[1]-arc[0])*k/nu) if arc else 2*math.pi*k/nu
            bulge=1+(.07*max(0,1-(th/.62)**2) if name.startswith('ojo') else 0)
            V.append(c+r*bulge*(a*math.cos(th)+math.sin(th)*(side*math.cos(ph)+up*math.sin(ph))));Cc.append(col(th,ph))
    w=nu+(1 if arc else 0)
    for i in range(nv):
        for k in range(nu): F.append((i*w+k,i*w+(k+1)%w,(i+1)*w+(k+1)%w,(i+1)*w+k))
    o=obj(name,V,F,1,0);C=np.array(Cc);paint(o,lambda P,N:np.c_[C,np.zeros(len(C))]);return o
def iris(th,ph):
    d=th/.98
    if d<.36:return srgb(7,5,5)
    if d<.44:return srgb(52,26,9)
    if d<.98:
        w=.5+.5*math.sin(ph*23+math.sin(ph*7)*2);k=(d-.44)/.54
        return (srgb(206,124,40)*(1-k)+srgb(128,66,18)*k)*(.72+.4*w)
    if d<1.10:return srgb(26,14,10)
    return srgb(150,128,112) if d>1.22 else srgb(70,50,42)
for s,n in((1,'L'),(-1,'R')):
    o=sphere(EC(s),ER,ED(s),40,26,.001,2.2,iris,'ojo'+n);o.data.materials.append(M['ojo']);parts['eye'+n]=o
    # parpado superior: casquete que gira sobre el eje lateral
    a=ED(s);side=np.cross(a,(0,0,1));side/=np.linalg.norm(side);up=np.cross(side,a)
    for nm,ax,t in(('lidU',up*.985+a*.17,.92),('lidD',-up*.98+a*.20,.80)):
        o=sphere(EC(s),ER*1.07,ax/np.linalg.norm(ax),28,8,0.001,t,lambda th,ph,t=t:LID if th>t*.84 else CHOC*.8,nm+n);o.data.materials.append(M['pelaje']);parts[nm+n]=o
# unas
V=[];F=[]
def claw(p,d,L,r):
    b=len(V);p=np.array(p);d=np.array(d)/np.linalg.norm(d);u=np.cross(d,(1,0,0));u/=np.linalg.norm(u);w=np.cross(d,u)
    for i in range(4):
        t=i/3;q=p+d*L*t+np.array((0,0,-1))*L*.35*t*t;rr=r*(1-t*.82)
        for k in range(7):V.append(q+rr*(u*math.cos(k*2*math.pi/7)+w*math.sin(k*2*math.pi/7)))
    for i in range(3):
        for k in range(7):F.append((b+i*7+k,b+i*7+(k+1)%7,b+(i+1)*7+(k+1)%7,b+(i+1)*7+k))
    F.append(tuple(b+21+k for k in range(7)))
clawbone=[]
for p,d,L,r,b in S.unas():claw(p,d,L,r);clawbone+=[b]*28
o=obj('unas',V,F,1,0);paint(o,lambda P,N:np.c_[np.tile(srgb(38,26,23),(len(P),1)),np.zeros(len(P))]);o.data.materials.append(M['unas']);parts['claws']=o
# esqueleto
BONES=S.huesos(EC,ED)
arm=bpy.data.armatures.new('esqueleto');ao=bpy.data.objects.new('Milo',arm);sc.collection.objects.link(ao);bpy.context.view_layer.objects.active=ao
bpy.ops.object.mode_set(mode='EDIT')
for n,p,h,t,d in BONES:
    b=arm.edit_bones.new(n);b.head,b.tail=B(h),B(t);b.parent=arm.edit_bones[p] if p else None;b.use_deform=bool(d)
bpy.ops.object.mode_set(mode='OBJECT')
# pesos automaticos (calor) del cuerpo
bpy.ops.object.select_all(action='DESELECT');parts['body'].select_set(True);ao.select_set(True);bpy.context.view_layer.objects.active=ao
bpy.ops.object.parent_set(type='ARMATURE_AUTO')
bo=parts['body'];nw=sum(1 for v in bo.data.vertices if not v.groups);print('verts',len(bo.data.vertices),'sin peso',nw,'tris',len(bo.data.polygons))
# limpieza: la cabeza es rigida delante del craneo
gi={g.name:g for g in bo.vertex_groups}
for v in bo.data.vertices:
    f=-v.co.y;z=v.co.z
    if f>S.CAB[0] and z>S.CAB[1]:
        for g in bo.vertex_groups:g.remove([v.index])
        gi['head'].add([v.index],1,'REPLACE')
for k,o in parts.items():
    if k=='body':continue
    names={'jaw':'jaw','tongue':'tongue'}.get(k,k)
    if k.startswith('ear'):
        s=k[-1];g1,g2,gh=[o.vertex_groups.new(name=n) for n in('ear1'+s,'ear2'+s,'head')]
        for v in o.data.vertices:
            t,h=S.pesos_oreja(v.co);g2.add([v.index],t*(1-h),'REPLACE');g1.add([v.index],(1-t)*(1-h),'REPLACE');gh.add([v.index],h,'REPLACE')
    elif k=='claws':
        for i,b in enumerate(clawbone):(o.vertex_groups.get(b) or o.vertex_groups.new(name=b)).add([i],1,'REPLACE')
    else:o.vertex_groups.new(name=names).add(range(len(o.data.vertices)),1,'REPLACE')
    o.parent=ao;m=o.modifiers.new('Armature','ARMATURE');m.object=ao
bpy.ops.object.select_all(action='DESELECT')
bpy.context.view_layer.objects.active=bo;bo.select_set(True)
bpy.ops.object.vertex_group_limit_total(group_select_mode='ALL',limit=4);bpy.ops.object.vertex_group_normalize_all(group_select_mode='ALL',lock_active=False)
bpy.ops.export_scene.gltf(filepath=os.path.join(OUT,QUIEN+'.glb'),export_format='GLB',export_yup=True,export_apply=False,export_vertex_color='ACTIVE',export_all_vertex_colors=False,export_animations=False,export_skins=True,export_influence_nb=4,use_selection=False,export_def_bones=False)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(os.path.dirname(os.path.abspath(__file__)),QUIEN+'.blend'),compress=True)
print('glb KB',os.path.getsize(os.path.join(OUT,QUIEN+'.glb'))//1024)
if '--render' in sys.argv:
    sc.render.engine='CYCLES';sc.cycles.samples=24;sc.cycles.use_denoising=True;sc.render.resolution_x=560;sc.render.resolution_y=420
    w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.8,.85,.9,1);w.node_tree.nodes['Background'].inputs[1].default_value=.7
    l=bpy.data.lights.new('k','AREA');l.energy=14*S.ESC**2;l.size=.6*S.ESC;lo=bpy.data.objects.new('k',l);sc.collection.objects.link(lo);lo.location=(.8*S.ESC,-.9*S.ESC,1.1*S.ESC);lo.rotation_euler=(Vector((0,0,.15))-lo.location).to_track_quat('-Z','Y').to_euler()
    bpy.ops.mesh.primitive_plane_add(size=6)
    cam=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cam);sc.collection.objects.link(co);sc.camera=co
    for i,(p,t,ln) in enumerate([((1.5,0,.25),(0,0,.17),62),((.42,-.95,.42),(0,-.27,.28),80),((0,-1.3,.30),(0,-.2,.2),85),((-.6,1.1,.55),(0,.05,.16),60),((.75,-1.0,.5),(0,-.05,.17),55),((.35,-.70,.36),(0,-.32,.31),110)]):
        e=S.ESC;p=tuple(q*e for q in p);t=tuple(q*e for q in t);co.location=p;cam.lens=ln;co.rotation_euler=(Vector(t)-Vector(p)).to_track_quat('-Z','Y').to_euler();sc.render.filepath=f'/tmp/r{i}.png';bpy.ops.render.render(write_still=True)
    os.system('cd /tmp && ffmpeg -v error -y '+' '.join(f'-i r{i}.png' for i in range(6))+f' -filter_complex "[0][1][2]hstack=3[a];[3][4][5]hstack=3[b];[a][b]vstack" {QUIEN}_sheet.png')
