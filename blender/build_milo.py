"""Construye a Milo en Blender: malla, color, esqueleto, .blend y .glb.  Uso: python3 build_milo.py [--render]"""
import bpy,sys,os,math,numpy as np
from mathutils import Vector,noise,Matrix
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import milo_sdf as S
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','assets');os.makedirs(OUT,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
B=lambda p:Vector((p[0],-p[1],p[2]))      # (lado,adelante,arriba) -> Blender (mira a -Y)
def srgb(r,g,b): return np.array([((c/255+.055)/1.055)**2.4 if c>10 else c/255/12.92 for c in(r,g,b)])
CHOC,CHOC2,TAN,TAN2,NOSE,PAD,LID=[srgb(*c) for c in((66,37,28),(47,27,21),(142,86,48),(104,58,34),(74,43,36),(44,30,28),(34,20,17))]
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
v,f=S.body();o=obj('cuerpo',v,f,.20,5);paint(o,lambda P,N:coat(P,N,'body'));o.data.materials.append(M['pelaje']);parts['body']=o
v,f=S.jaw();o=obj('mandibula',v,f,.18);paint(o,lambda P,N:coat(P,N,'jaw'));o.data.materials.append(M['pelaje']);parts['jaw']=o
v,f=S.tongue();o=obj('lengua',v,f,.25);paint(o,lambda P,N:np.c_[np.tile(srgb(196,92,98),(len(P),1)),np.zeros(len(P))]);o.data.materials.append(M['humedo']);parts['tongue']=o
for s,n in((1,'L'),(-1,'R')):
    v,f=S.ear(s);o=obj('oreja'+n,v,f,.22,4);paint(o,lambda P,N:coat(P,N,'ear'));o.data.materials.append(M['pelaje']);parts['ear'+n]=o
# ojos y parpados
ER=.0112
EC=lambda s:np.array((s*.0277,.3192,.3176));ED=lambda s:np.array((s*.56,.82,.08))/np.linalg.norm((.56,.82,.08))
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
for s,n in((1,'L'),(-1,'R')):
    for i,oo in enumerate((-.0155,-.0055,.0055,.0155)):
        claw((s*.056+oo*1.14,.1555-(.005 if i in(0,3) else 0),.0105),(oo*2,1,-.35),.0115,.0030);clawbone+=['fpaw'+n]*28
    for i,oo in enumerate((-.0140,-.0048,.0048,.0140)):
        claw((s*.055+oo*1.14,-.1675-(.005 if i in(0,3) else 0),.0098),(oo*2,1,-.35),.0100,.0027);clawbone+=['hpaw'+n]*28
o=obj('unas',V,F,1,0);paint(o,lambda P,N:np.c_[np.tile(srgb(38,26,23),(len(P),1)),np.zeros(len(P))]);o.data.materials.append(M['unas']);parts['claws']=o
# esqueleto
BONES=[('root',None,(0,-.05,0),(0,.02,0),0),('hips','root',(0,-.19,.170),(0,-.25,.172),1),('spine1','root',(0,-.19,.170),(0,-.09,.172),1),
('spine2','spine1',(0,-.09,.172),(0,.02,.170),1),('chest','spine2',(0,.02,.170),(0,.14,.180),1),('neck1','chest',(0,.14,.190),(0,.205,.250),1),
('neck2','neck1',(0,.205,.250),(0,.262,.300),1),('head','neck2',(0,.262,.300),(0,.40,.285),1),('jaw','head',(0,.290,.284),(0,.385,.266),0),('tongue','jaw',(0,.30,.286),(0,.385,.268),0)]
for i in range(5): BONES.append((f'tail{i+1}','hips' if i==0 else f'tail{i}',S.TAIL[i],S.TAIL[i+1],1))
for s,n in((1,'L'),(-1,'R')):
    BONES+=[('ear1'+n,'head',(s*.040,.268,.334),(s*.0610,.270,.294),0),('ear2'+n,'ear1'+n,(s*.0610,.270,.294),(s*.0655,.276,.206),0),
    ('eye'+n,'head',tuple(EC(s)),tuple(EC(s)+ED(s)*.02),0),('lidU'+n,'head',tuple(EC(s)),tuple(EC(s)+ED(s)*.02),0),('lidD'+n,'head',tuple(EC(s)),tuple(EC(s)+ED(s)*.02),0),
    ('farm'+n,'chest',(s*.052,.118,.150),(s*.060,.092,.096),1),('fleg'+n,'farm'+n,(s*.060,.092,.096),(s*.054,.108,.034),1),('fpaw'+n,'fleg'+n,(s*.054,.108,.034),(s*.056,.150,.010),1),
    ('thigh'+n,'hips',(s*.048,-.190,.150),(s*.060,-.150,.094),1),('shin'+n,'thigh'+n,(s*.060,-.150,.094),(s*.054,-.222,.056),1),('hock'+n,'shin'+n,(s*.054,-.222,.056),(s*.054,-.206,.020),1),('hpaw'+n,'hock'+n,(s*.054,-.206,.020),(s*.055,-.172,.009),1)]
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
    if f>.292 and z>.24:
        for g in bo.vertex_groups:g.remove([v.index])
        gi['head'].add([v.index],1,'REPLACE')
for k,o in parts.items():
    if k=='body':continue
    names={'jaw':'jaw','tongue':'tongue'}.get(k,k)
    if k.startswith('ear'):
        s=k[-1];g1,g2,gh=[o.vertex_groups.new(name=n) for n in('ear1'+s,'ear2'+s,'head')]
        for v in o.data.vertices:
            t=float(ss(.315,.265,v.co.z));h=float(ss(.325,.343,v.co.z));g2.add([v.index],t*(1-h),'REPLACE');g1.add([v.index],(1-t)*(1-h),'REPLACE');gh.add([v.index],h,'REPLACE')
    elif k=='claws':
        for i,b in enumerate(clawbone):(o.vertex_groups.get(b) or o.vertex_groups.new(name=b)).add([i],1,'REPLACE')
    else:o.vertex_groups.new(name=names).add(range(len(o.data.vertices)),1,'REPLACE')
    o.parent=ao;m=o.modifiers.new('Armature','ARMATURE');m.object=ao
bpy.ops.object.select_all(action='DESELECT')
bpy.context.view_layer.objects.active=bo;bo.select_set(True)
bpy.ops.object.vertex_group_limit_total(group_select_mode='ALL',limit=4);bpy.ops.object.vertex_group_normalize_all(group_select_mode='ALL',lock_active=False)
bpy.ops.export_scene.gltf(filepath=os.path.join(OUT,'milo.glb'),export_format='GLB',export_yup=True,export_apply=False,export_vertex_color='ACTIVE',export_all_vertex_colors=False,export_animations=False,export_skins=True,export_influence_nb=4,use_selection=False,export_def_bones=False)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(os.path.dirname(os.path.abspath(__file__)),'milo.blend'),compress=True)
print('glb KB',os.path.getsize(os.path.join(OUT,'milo.glb'))//1024)
if '--render' in sys.argv:
    sc.render.engine='CYCLES';sc.cycles.samples=24;sc.cycles.use_denoising=True;sc.render.resolution_x=560;sc.render.resolution_y=420
    w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.8,.85,.9,1);w.node_tree.nodes['Background'].inputs[1].default_value=.7
    l=bpy.data.lights.new('k','AREA');l.energy=14;l.size=.6;lo=bpy.data.objects.new('k',l);sc.collection.objects.link(lo);lo.location=(.8,-.9,1.1);lo.rotation_euler=(Vector((0,0,.15))-lo.location).to_track_quat('-Z','Y').to_euler()
    bpy.ops.mesh.primitive_plane_add(size=6)
    cam=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cam);sc.collection.objects.link(co);sc.camera=co
    for i,(p,t,ln) in enumerate([((1.5,0,.25),(0,0,.17),62),((.42,-.95,.42),(0,-.27,.28),80),((0,-1.3,.30),(0,-.2,.2),85),((-.6,1.1,.55),(0,.05,.16),60),((.75,-1.0,.5),(0,-.05,.17),55),((.35,-.70,.36),(0,-.32,.31),110)]):
        co.location=p;cam.lens=ln;co.rotation_euler=(Vector(t)-Vector(p)).to_track_quat('-Z','Y').to_euler();sc.render.filepath=f'/tmp/r{i}.png';bpy.ops.render.render(write_still=True)
    os.system('cd /tmp && ffmpeg -v error -y '+' '.join(f'-i r{i}.png' for i in range(6))+' -filter_complex "[0][1][2]hstack=3[a];[3][4][5]hstack=3[b];[a][b]vstack" milo_sheet.png')
