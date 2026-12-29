"""Exporta a Lucía, Mateo, la pata y los patitos (piezas con pivote, animadas por código)."""
import bpy,sys,os,numpy as np
from mathutils import Vector
H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H);import ninos_sdf as N
OUT=os.path.join(H,'..','assets');bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene
V=lambda p:Vector((p[0],-p[1],p[2]))
def malla(name,v,f,c,r,piv,ratio):
    m=bpy.data.materials.new(name);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*[((q/255+.055)/1.055)**2.4 for q in c],1);b.inputs['Roughness'].default_value=r
    me=bpy.data.meshes.new(name);me.from_pydata([(a[0]-piv[0],-(a[1]-piv[1]),a[2]-piv[2]) for a in v],[],f.tolist());me.materials.append(m);o=bpy.data.objects.new(name,me);sc.collection.objects.link(o)
    bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o;bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.normals_make_consistent(inside=False);bpy.ops.object.mode_set(mode='OBJECT')
    q=o.modifiers.new('s','SMOOTH');q.iterations=5;q.factor=.5;bpy.ops.object.modifier_apply(modifier='s');q=o.modifiers.new('d','DECIMATE');q.ratio=ratio if len(me.polygons)>1500 else min(1,ratio*2.2);bpy.ops.object.modifier_apply(modifier='d')
    for p in me.polygons:p.use_smooth=True
    return o
def vacio(n,p,par):o=bpy.data.objects.new(n,None);sc.collection.objects.link(o);o.parent=par;o.location=p;return o
CARA=('ojo_','ceja_','boca_')
def arma(pre,piezas,PIV,PADRE,x,ratio):
    raiz=vacio(pre,(x,0,0),None);E={}
    for n,p in PADRE.items():E[n]=vacio(f'{pre}_{n}',V(PIV[n])-V(PIV[p] if p else(0,0,0)),E[p] if p else raiz)
    for i,(n,(v,f),c,r) in enumerate(piezas):
        d='cabeza' if n.startswith(CARA) else n;o=malla(f'{pre}_{n}_{i}',v,f,c,r,PIV[d],ratio);o.parent=E[d]
arma('lucia',N.nino('lucia'),N.PIV,N.PADRE,-.5,.12);arma('mateo',N.nino('mateo'),N.PIV,N.PADRE,.5,.12)
PP=dict(cuerpo=(0,0,0),cabeza=(0,.058,.11),alaL=(.046,.03,.07),alaR=(-.046,.03,.07));PD=dict(cuerpo=None,cabeza='cuerpo',alaL='cuerpo',alaR='cuerpo')
arma('patito',N.pato(True),PP,PD,1.2,.10);arma('pata',N.pato(False),PP,PD,1.5,.14)
bpy.ops.object.select_all(action='SELECT');bpy.ops.export_scene.gltf(filepath=os.path.join(OUT,'ninos.glb'),export_format='GLB',export_animations=False,export_yup=True,export_apply=True)
print('tris',sum(len(o.data.polygons) for o in bpy.data.objects if o.type=='MESH'),'KB',os.path.getsize(os.path.join(OUT,'ninos.glb'))//1024)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(H,'ninos.blend'),compress=True)
if '--render' in sys.argv:
    for o in bpy.data.objects:
        if any(k in o.name for k in('_ojo_feliz','_boca_feliz','_ceja_feliz')) and o.name.startswith('mateo'):o.hide_render=True
        if any(k in o.name for k in('_ojo_abierto','_boca_triste','_ceja_triste')) and o.name.startswith('lucia'):o.hide_render=True
    sc.render.engine='CYCLES';sc.cycles.samples=24;sc.render.resolution_x=900;sc.render.resolution_y=620;w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.75,.85,1,1);w.node_tree.nodes['Background'].inputs[1].default_value=.8
    l=bpy.data.lights.new('s','SUN');l.energy=3.2;l.angle=.1;s=bpy.data.objects.new('s',l);sc.collection.objects.link(s);s.rotation_euler=(.8,.2,.6);bpy.ops.mesh.primitive_plane_add(size=9)
    c=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',c);sc.collection.objects.link(co);sc.camera=co;co.location=(.45,-3.2,1.0);c.lens=42;co.rotation_euler=(V((.45,0,.62))-co.location).to_track_quat('-Z','Y').to_euler();sc.render.filepath='/tmp/ninos.png';bpy.ops.render.render(write_still=True)
