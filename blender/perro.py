"""Construye un perro en Blender: malla, color, esqueleto, .blend y .glb.
Uso: python3 perro.py milo [--render]   |   python3 perro.py hermano [--render]"""
import bpy,sys,os,math,numpy as np
from mathutils import Vector,noise,Matrix
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import importlib
QUIEN=sys.argv[1] if len(sys.argv)>1 else 'milo'
S=importlib.import_module(QUIEN+'_sdf');import detalle as DT,tempfile
RES=int(os.environ.get('RES','2048'));TMP=tempfile.gettempdir()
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
M={k:mat(k,*a) for k,a in dict(lengua=(.42,.4,.0),humedo=(.18,.5,.6),unas=(.22,),parpado=(.5,),bigote=(.4,)).items()}
def imagen(n,A,color):
    # la imagen se guarda en disco para que el .glb la lleve comprimida
    R=A.shape[0];im=bpy.data.images.new(n,R,R,alpha=False,float_buffer=False);im.colorspace_settings.name='sRGB' if color else 'Non-Color'
    if color:A=np.where(A<=.0031308,A*12.92,1.055*np.clip(A,1e-9,1)**(1/2.4)-.055)
    b=np.ones((R,R,4),np.float32);b[...,:3]=np.clip(A,0,1);im.pixels.foreach_set(b.ravel());im.filepath_raw=f'{TMP}/{QUIEN}_{n}.png';im.file_format='PNG';im.save();return im
def matT(name,col,nor,rough):
    m=bpy.data.materials.new(name);m.use_nodes=True;nt=m.node_tree;b=nt.nodes['Principled BSDF'];t=nt.nodes.new('ShaderNodeTexImage');t.image=col;nt.links.new(t.outputs[0],b.inputs['Base Color']);b.inputs['Roughness'].default_value=rough
    if nor:q=nt.nodes.new('ShaderNodeTexImage');q.image=nor;w=nt.nodes.new('ShaderNodeNormalMap');nt.links.new(q.outputs[0],w.inputs['Color']);nt.links.new(w.outputs[0],b.inputs['Normal'])
    return m
def despliega(o,grupos,margen=.004):
    '''mapa de la piel; cada grupo lleva su escala para dar mas detalle a la cara'''
    me=o.data
    if not me.uv_layers:me.uv_layers.new(name='UVMap')
    bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
    for fn,k in grupos:
        for q in me.polygons:q.select=bool(fn(q.center))
        for v in me.vertices:v.select=False
        for ed in me.edges:ed.select=False
        bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_mode(type='FACE');bpy.ops.uv.smart_project(angle_limit=math.radians(62),island_margin=.001,area_weight=.3,scale_to_bounds=False);bpy.ops.uv.select_all(action='SELECT');bpy.ops.uv.average_islands_scale();bpy.ops.object.mode_set(mode='OBJECT')
        L=me.uv_layers.active.data;idx=[l for q in me.polygons if fn(q.center) for l in q.loop_indices];A3=sum(q.area for q in me.polygons if fn(q.center));A2=0
        for q in me.polygons:
            if fn(q.center):
                u=[L[l].uv for l in q.loop_indices];A2+=abs((u[1].x-u[0].x)*(u[2].y-u[0].y)-(u[2].x-u[0].x)*(u[1].y-u[0].y))/2
        e=k*math.sqrt(A3/max(A2,1e-12))
        for l in idx:L[l].uv=L[l].uv*e
    # el proyector puede dejar un grupo en otra escala: se mide de nuevo y se corrige, para que todo el cuerpo tenga el detalle pedido
    L=me.uv_layers.active.data;uv=np.empty(len(L)*2);L.foreach_get('uv',uv);uv=uv.reshape(-1,3,2);a2=np.abs((uv[:,1,0]-uv[:,0,0])*(uv[:,2,1]-uv[:,0,1])-(uv[:,2,0]-uv[:,0,0])*(uv[:,1,1]-uv[:,0,1]))/2;a3=np.array([q.area for q in me.polygons]);cen=[q.center.copy() for q in me.polygons]
    for fn,k in grupos:
        m=np.array([bool(fn(c)) for c in cen]);e=k*math.sqrt(a3[m].sum()/max(a2[m].sum(),1e-14));uv[m]*=e;print('escala corregida',round(e,3))
    L.foreach_set('uv',uv.ravel());me.update()
    bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.select_all(action='SELECT');bpy.ops.uv.pack_islands(margin=margen,rotate=True);bpy.ops.object.mode_set(mode='OBJECT')
def datos(o):
    me=o.data;me.calc_loop_triangles();V=np.array([(v.co.x,-v.co.y,v.co.z) for v in me.vertices],np.float32);F=np.array([t.vertices for t in me.loop_triangles]);Nv=np.array([(v.normal.x,-v.normal.y,v.normal.z) for v in me.vertices],np.float32)[F];L=me.uv_layers.active.data;UV=np.array([[tuple(L[l].uv) for l in t.loops] for t in me.loop_triangles]);return V,Nv,F,UV
def sombra(o,R=512):
    '''oscurecimiento donde la piel se toca: dedos, axilas, pliegues'''
    im=bpy.data.images.new('ao',R,R,float_buffer=True);m=bpy.data.materials.new('ao');m.use_nodes=True;n=m.node_tree.nodes.new('ShaderNodeTexImage');n.image=im;m.node_tree.nodes.active=n;o.data.materials.clear();o.data.materials.append(m);sc.render.engine='CYCLES';sc.cycles.samples=48
    if not sc.world:sc.world=bpy.data.worlds.new('w')
    sc.world.light_settings.distance=.07*S.ESC;bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o;bpy.ops.object.bake(type='AO',margin=8);a=np.empty(R*R*4,np.float32);im.pixels.foreach_get(a);o.data.materials.clear();return a.reshape(R,R,4)[...,0].copy()
def alfa(o,part):paint(o,lambda P,N:np.c_[np.ones((len(P),3)),S.coat(P,N,part,DT.D)[1]])
parts={};E_=2.3 if S.ESC>1 else 1
v,f=S.body();o=obj('cuerpo',v,f,1,4);me=o.data
g=o.vertex_groups.new(name='fino');cara=lambda c:-c.y>S.CARA[0] and c.z>S.CARA[1]
for q in me.vertices:
    c=q.co;ojo=min((c-B((s_*S.EC[0],S.EC[1],S.EC[2]))).length for s_ in(1,-1))<S.ER*2.2;g.add([q.index],0. if ojo else .35 if cara(c) else .40 if c.z<S.PIE else .62,'REPLACE')
bpy.context.view_layer.objects.active=o;mo=o.modifiers.new('d','DECIMATE');mo.ratio=S.TRIS/len(me.polygons);mo.vertex_group='fino';mo.vertex_group_factor=1.;bpy.ops.object.modifier_apply(modifier='d');o.vertex_groups.clear()
for q in me.polygons:q.use_smooth=True
despliega(o,[(lambda c:cara(c),1.75),(lambda c:not cara(c) and c.z<S.PIE,1.35),(lambda c:not cara(c) and c.z>=S.PIE,1.)],.003)
ao=sombra(o);C,Nn=DT.pinta(*datos(o),RES,S.coat,'body',S.PELO,E_,ao);alfa(o,'body');o.data.materials.append(matT('pelaje',imagen('color',C,1),imagen('relieve',Nn,0),.46));parts['body']=o;print('cuerpo',len(me.polygons))
# mandibula y orejas comparten una segunda textura
R2=RES//2;C2=np.zeros((R2,R2,3),np.float32);N2=np.zeros((R2,R2,3),np.float32);otros=[]
for part,ob,(v,f),ra,sm,(ox,oy) in(('jaw','mandibula',S.jaw(),.16,5,(0,0)),('ear','orejaL',S.ear(1),.14,3,(.5,0)),('ear','orejaR',S.ear(-1),.14,3,(0,.5))):
    o=obj(ob,v,f,ra,sm);despliega(o,[(lambda c:True,1.)],.01);H2=R2//2;ao=sombra(o,256) if part=='jaw' else None;c_,n_=DT.pinta(*datos(o),H2,S.coat,part,S.PELO,E_,ao);x_,y_=int(ox*R2),int(oy*R2);C2[y_:y_+H2,x_:x_+H2]=c_;N2[y_:y_+H2,x_:x_+H2]=n_
    for l in o.data.uv_layers.active.data:l.uv=(l.uv.x*.5+ox,l.uv.y*.5+oy)
    alfa(o,part);otros.append(o);parts['jaw' if part=='jaw' else 'ear'+ob[-1]]=o
m2=matT('pelaje2',imagen('color2',C2,1),imagen('relieve2',N2,0),.46)
for o in otros:o.data.materials.append(m2)
v,f=S.tongue();o=obj('lengua',v,f,.25);paint(o,lambda P,N:np.c_[srgb(222,112,118)*(.86+.28*DT.granos(P,900/S.ESC)[:,None]),np.zeros(len(P))]);o.data.materials.append(M['lengua']);parts['tongue']=o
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
m3=matT('ojo',imagen('iris',DT.iris(384,S.IRIS),1),None,.06)
for s,n in((1,'L'),(-1,'R')):
    o=sphere(EC(s),ER,ED(s),36,20,.001,2.0,lambda th,ph:(1,1,1),'ojo'+n);u=o.data.uv_layers.new(name='UVMap').data
    for q in o.data.polygons:
        for l in q.loop_indices:vi=o.data.loops[l].vertex_index;t_,p_=.001+2.0*(vi//36)/20,2*math.pi*(vi%36)/36;d_=min(1.35,t_/.86)/1.0;u[l].uv=(.5+.5*min(d_,.999)*math.cos(p_),.5+.5*min(d_,.999)*math.sin(p_))
    o.data.materials.append(m3);parts['eye'+n]=o
    # parpado superior: casquete que gira sobre el eje lateral
    a=ED(s);side=np.cross(a,(0,0,1));side/=np.linalg.norm(side);up=np.cross(side,a)
    for nm,ax,t in(('lidU',up*.985+a*.17,.98),('lidD',-up*.98+a*.20,.80)):
        o=sphere(EC(s),ER*1.045,ax/np.linalg.norm(ax),28,8,0.001,t,lambda th,ph,t=t:LID if th>t*.80 else CHOC*.7,nm+n);o.data.materials.append(M['parpado']);parts[nm+n]=o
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
o=obj('unas',V,F,1,0);paint(o,lambda P,N:np.c_[np.tile(srgb(*S.UNA),(len(P),1)),np.zeros(len(P))]);o.data.materials.append(M['unas']);parts['claws']=o
# bigotes
V=[];F=[]
for p,d,L_ in S.BIGOTES:
    for s_ in(1,-1):
        for rep in range(2):
            b=len(V);p0=np.array(p)*(s_,1,1)+np.array((0,-.004*rep,.0022*rep))*S.ESC;dd=np.array(d)*(s_,1,1);dd=dd/np.linalg.norm(dd);u=np.cross(dd,(0,1,.3));u/=np.linalg.norm(u);w=np.cross(dd,u);ln=L_*(1-.25*rep)
            for i in range(5):
                t=i/4;q=p0+dd*ln*t+np.array((0,-.35,-.55))*ln*t*t*.6;rr=.00022*S.ESC**.7*(1-t*.8)
                for k in range(3):V.append(q+rr*(u*math.cos(k*2.094)+w*math.sin(k*2.094)))
            for i in range(4):
                for k in range(3):F.append((b+i*3+k,b+i*3+(k+1)%3,b+(i+1)*3+(k+1)%3,b+(i+1)*3+k))
o=obj('bigotes',V,F,1,0);paint(o,lambda P,N:np.c_[np.tile(srgb(*S.BIG),(len(P),1)),np.zeros(len(P))]);o.data.materials.append(M['bigote']);parts['whisk']=o
# collar: una cinta ceñida al cuello que ya está esculpido, con hebilla, argolla y la punta colgando
if hasattr(S,'collar'):
    from mathutils.bvhtree import BVHTree
    C0,EJ,RM,AN=S.collar();C0=np.array(C0);EJ=np.array(EJ)/np.linalg.norm(EJ);X=np.array((1.,0,0));Y=np.cross(EJ,X);bv=BVHTree.FromObject(parts['body'],bpy.context.evaluated_depsgraph_get());nk=72;V=[];F=[];Cc=[];PERF=[-1,-.97,-.6,0,.6,.97,1]
    def borde(ph,h):
        d=X*math.cos(ph)+Y*math.sin(ph);o_=C0+EJ*h;q=bv.ray_cast(B(o_+d*RM),B(-d)*1.,RM);p=q[0]
        return o_+d*((np.array((p.x,-p.y,p.z))-o_)@d if p else .1),d
    HS=(-1,0,1);RR=np.array([[(lambda q:(q[0]-C0-EJ*h*AN)@q[1])(borde(2*math.pi*i/nk,h*AN)) for h in HS] for i in range(nk)])
    RR=np.stack([np.convolve(np.r_[c_[-4:],c_,c_[:4]],np.ones(9)/9,'valid') for c_ in RR.T],1);RR[:,1]=np.maximum(RR[:,1],RR[:,[0,2]].mean(1));RA=lambda i,h:np.interp(h,HS,RR[i])
    verde=(srgb(112,136,114),srgb(146,146,124))
    for i in range(nk):
        ph=2*math.pi*i/nk;d=X*math.cos(ph)+Y*math.sin(ph)
        for h in PERF:
            V.append(C0+EJ*h*AN+d*(RA(i,h)+(.0008 if abs(h)==1 else .0056)));t=.5+.5*math.sin(ph*1.0+1.2);k=np.clip((t-.42)*9,0,1);c_=verde[0]*(1-k)+verde[1]*k;Cc.append(c_*(.62 if abs(h)>.9 else 1.))
    w=len(PERF)
    for i in range(nk):
        for k in range(w-1):F.append((i*w+k,i*w+k+1,((i+1)%nk)*w+k+1,((i+1)%nk)*w+k))
    # punta de la cinta que cuelga sobre el pecho
    ph0=min(range(nk),key=lambda i:-V[i*w+3][1]);fr=V[ph0*w+3];b=len(V);cae=[(0.004,.004,.004),(.012,.012,-.012),(.017,.013,-.045),(.019,.010,-.080),(.018,.008,-.112)]
    for i,q in enumerate(cae):
        for sx,g_ in((-1,0),(1,0),(1,1),(-1,1)):V.append(fr+np.array(q)+np.array((sx*(.0085 if i<4 else .0045),.0028*g_,0)));Cc.append(verde[1]*.95 if g_ else verde[0]*.6)
    for i in range(len(cae)-1):
        for k in range(4):F.append((b+i*4+k,b+i*4+(k+1)%4,b+(i+1)*4+(k+1)%4,b+(i+1)*4+k))
    F.append(tuple(b+16+k for k in range(4)));o=obj('collar',V,F,1,0);Cc=np.array(Cc);paint(o,lambda P,N:np.c_[Cc,np.zeros(len(Cc))]);o.data.materials.append(mat('collar',.78));parts['collar']=o
    # metal: hebilla y argolla
    V=[];F=[]
    def aro(c,u,v_,ru,rv,r,cuad=2.):
        b=len(V);n1,n2=28,8;nrm=np.cross(u,v_)
        for i in range(n1):
            a_=2*math.pi*i/n1;ca,sa=math.cos(a_),math.sin(a_);e_=2/cuad;pu,pv=abs(ca)**e_*np.sign(ca),abs(sa)**e_*np.sign(sa);p=c+u*ru*pu+v_*rv*pv;d=u*ca+v_*sa
            for k in range(n2):bb=2*math.pi*k/n2;V.append(p+r*(d*math.cos(bb)+nrm*math.sin(bb)))
        for i in range(n1):
            for k in range(n2):F.append((b+i*n2+k,b+i*n2+(k+1)%n2,b+((i+1)%n1)*n2+(k+1)%n2,b+((i+1)%n1)*n2+k))
    fu=np.cross(X,EJ);fu*=np.sign(fu[1]);aro(fr+np.array((-.022,.0035,.000)),X,EJ,.0165,.0205,.0024,5.);aro(fr+np.array((-.022,.0040,.000)),X,EJ,.0008,.0195,.0018);aro(fr+np.array((.006,.0080,-.014)),X*.9+np.array((0,.3,.1)),np.array((0,.15,-1.)),.0165,.0195,.0024)
    o=obj('collar_metal',V,F,1,0);paint(o,lambda P,N:np.c_[np.tile(srgb(176,176,172),(len(P),1)),np.zeros(len(P))]);m_=mat('metal',.28);m_.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value=1.;o.data.materials.append(m_);parts['metal']=o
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
    if k in('collar','metal'):
        kd=__import__('mathutils').kdtree.KDTree(len(bo.data.vertices));[kd.insert(v.co,v.index) for v in bo.data.vertices];kd.balance()
        for v in o.data.vertices:
            for co_,ix,ds in kd.find_n(v.co if k=='collar' and v.index<nk*w else B(fr),6):
                for g in bo.data.vertices[ix].groups:
                    n_=bo.vertex_groups[g.group].name;(o.vertex_groups.get(n_) or o.vertex_groups.new(name=n_)).add([v.index],g.weight/6,'ADD')
        o.parent=ao;m=o.modifiers.new('Armature','ARMATURE');m.object=ao;continue
    names={'jaw':'jaw','tongue':'tongue','whisk':'head'}.get(k,k)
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
bpy.ops.export_scene.gltf(filepath=os.path.join(OUT,QUIEN+'.glb'),export_format='GLB',export_yup=True,export_apply=False,export_vertex_color='ACTIVE',export_all_vertex_colors=False,export_animations=False,export_skins=True,export_influence_nb=4,export_image_format='WEBP',export_image_quality=82,use_selection=False,export_def_bones=False)
bpy.ops.file.pack_all();bpy.ops.wm.save_as_mainfile(filepath=os.path.join(os.path.dirname(os.path.abspath(__file__)),QUIEN+'.blend'),compress=True)
print('glb KB',os.path.getsize(os.path.join(OUT,QUIEN+'.glb'))//1024)
if '--render' in sys.argv or '--busto' in sys.argv:
    sc.render.engine='CYCLES';sc.cycles.samples=40;sc.cycles.use_denoising=True;sc.render.resolution_x=760;sc.render.resolution_y=560
    w=sc.world or bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.8,.85,.9,1);w.node_tree.nodes['Background'].inputs[1].default_value=.7
    l=bpy.data.lights.new('k','AREA');l.energy=14*S.ESC**2;l.size=.6*S.ESC;lo=bpy.data.objects.new('k',l);sc.collection.objects.link(lo);lo.location=(.8*S.ESC,-.9*S.ESC,1.1*S.ESC);lo.rotation_euler=(Vector((0,0,.15))-lo.location).to_track_quat('-Z','Y').to_euler()
    bpy.ops.mesh.primitive_plane_add(size=6)
    cam=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cam);sc.collection.objects.link(co);sc.camera=co
    if '--busto' in sys.argv:
        parts['tongue'].hide_render=True
        bpy.data.objects.remove(bpy.data.objects['Plane']);w.node_tree.nodes['Background'].inputs[0].default_value=(.80,.80,.76,1);w.node_tree.nodes['Background'].inputs[1].default_value=.95;l.energy*=.55;sc.render.resolution_x=620;sc.render.resolution_y=760;VS=[((.85,1.55,.66),(.02,.45,.60),88),((0,1.95,.98),(0,.44,.60),88),((-.9,1.9,.62),(0,.0,.38),46)]
        VS=[((a[0]/2,-a[1]/2,a[2]/2),(b[0]/2,-b[1]/2,b[2]/2),q) for a,b,q in VS]
    for i,(p,t,ln) in enumerate(VS if '--busto' in sys.argv else [((1.5,0,.25),(0,0,.17),62),((.42,-.95,.42),(0,-.27,.28),80),((0,-1.3,.30),(0,-.2,.2),85),((-.6,1.1,.55),(0,.05,.16),60),((.75,-1.0,.5),(0,-.05,.17),55),((.35,-.70,.36),(0,-.32,.31),110)]):
        e=S.ESC;p=tuple(q*e for q in p);t=tuple(q*e for q in t);co.location=p;cam.lens=ln;co.rotation_euler=(Vector(t)-Vector(p)).to_track_quat('-Z','Y').to_euler();sc.render.filepath=f'/tmp/r{i}.png';bpy.ops.render.render(write_still=True)
    if '--busto' in sys.argv:os.system('cd /tmp && ffmpeg -v error -y -i r0.png -i r1.png -i r2.png -filter_complex hstack=3 busto.png')
    else:os.system('cd /tmp && ffmpeg -v error -y '+' '.join(f'-i r{i}.png' for i in range(6))+f' -filter_complex "[0][1][2]hstack=3[a];[3][4][5]hstack=3[b];[a][b]vstack" {QUIEN}_sheet.png')
