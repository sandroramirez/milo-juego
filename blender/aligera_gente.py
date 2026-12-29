"""Compacta modelos con huesos (pesos, normales y UV en enteros) y quita nodos sueltos de un .glb.
Uso: python3 aligera_gente.py abuela lucia mateo   |   python3 aligera_gente.py --quita casa abuela   (deja el nodo, borra sus hijos)
     python3 aligera_gente.py --deja ninos pata patito   (solo quedan esos nodos raíz)"""
import json,struct,sys,os
import numpy as np
A=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','assets')
T={5126:np.float32,5123:np.uint16,5125:np.uint32,5121:np.uint8,5120:np.int8,5122:np.int16};C={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
def abre(n):
    b=open(f'{A}/{n}.glb','rb').read();k=struct.unpack('<I',b[12:16])[0];return json.loads(b[20:20+k]),b[28+k:],len(b)
def guarda(n,j,bn,cambia,antes):
    """reescribe solo lo que se usa; cambia = {accessor:(datos,campos)}"""
    ms=sorted({x['mesh'] for x in j['nodes'] if 'mesh' in x});mm={a:i for i,a in enumerate(ms)};j['meshes']=[j['meshes'][i] for i in ms]
    for x in j['nodes']:
        if 'mesh' in x:x['mesh']=mm[x['mesh']]
    mt=sorted({p['material'] for m in j['meshes'] for p in m['primitives'] if 'material' in p});q={a:i for i,a in enumerate(mt)};j['materials']=[j['materials'][i] for i in mt]
    for m in j['meshes']:
        for p in m['primitives']:
            if 'material' in p:p['material']=q[p['material']]
    def refs():
        for m in j['meshes']:
            for p in m['primitives']:
                for d in [p['attributes'],p]+p.get('targets',[]):
                    for k in list(d):
                        if d is not p or k=='indices':yield d,k,(34963 if k=='indices' else 34962)
        for s in j.get('skins',[]):
            if 'inverseBindMatrices' in s:yield s,'inverseBindMatrices',None
    sal=bytearray();nv=[];na=[];vis={};BV=j['bufferViews'];AC=j['accessors']
    def mete(x,**k):
        while len(sal)%4:sal.append(0)
        nv.append(dict(buffer=0,byteOffset=len(sal),byteLength=len(x),**{a:b for a,b in k.items() if b}));sal.extend(x);return len(nv)-1
    def vista(i,**k):v=BV[i];o=v.get('byteOffset',0);return mete(bn[o:o+v['byteLength']],byteStride=v.get('byteStride'),**k)
    for d,k,t in refs():
        i=d[k]
        if i not in vis:
            a=dict(AC[i])
            if i in cambia:x,c=cambia[i];a.update(c);a.pop('byteOffset',0);a['bufferView']=mete(x.tobytes(),target=t,byteStride=x.dtype.itemsize*x.shape[1])
            else:
                if 'bufferView' in a:a['bufferView']=vista(a['bufferView'],target=t)
                if 'sparse' in a:s=json.loads(json.dumps(a['sparse']));s['indices']['bufferView']=vista(s['indices']['bufferView']);s['values']['bufferView']=vista(s['values']['bufferView']);a['sparse']=s
            vis[i]=len(na);na.append(a)
        d[k]=vis[i]
    if 'images' in j:
        tx={v['index'] for v in busca(j['materials'])};tl=sorted(tx);mt={a:i for i,a in enumerate(tl)};j['textures']=[j['textures'][i] for i in tl]
        for v in busca(j['materials']):v['index']=mt[v['index']]
        src=lambda t:t if 'source' in t else t['extensions']['EXT_texture_webp'];im=sorted({src(t)['source'] for t in j['textures']});mi={a:i for i,a in enumerate(im)};j['images']=[j['images'][i] for i in im]
        for t in j['textures']:
            for w in [t]+list(t.get('extensions',{}).values()):
                if 'source' in w:w['source']=mi[w['source']]
        for x in j['images']:x['bufferView']=vista(x['bufferView'])
        for k in('textures','images'):
            if not j[k]:j.pop(k)
    while len(sal)%4:sal.append(0)
    j['bufferViews']=nv;j['accessors']=na;j['buffers']=[dict(byteLength=len(sal))]
    if cambia:
        for k in('extensionsUsed','extensionsRequired'):j[k]=sorted(set(j.get(k,[]))|{'KHR_mesh_quantization'})
    J=json.dumps(j,separators=(',',':')).encode();J+=b' '*(-len(J)%4);f=f'{A}/{n}.glb';open(f,'wb').write(struct.pack('<III',0x46546C67,2,28+len(J)+len(sal))+struct.pack('<II',len(J),0x4E4F534A)+J+struct.pack('<II',len(sal),0x004E4942)+bytes(sal));print(n,antes//1024,'->',os.path.getsize(f)//1024,'KB')
def busca(x):
    if isinstance(x,dict):
        if 'index' in x and not isinstance(x['index'],dict):yield x
        for v in x.values():yield from busca(v)
    elif isinstance(x,list):
        for v in x:yield from busca(v)
def poda(j,raices,vacia=()):
    vivos=[]
    def anda(i):
        vivos.append(i);x=j['nodes'][i]
        if x.get('name') in vacia:x.pop('children',0)
        for h in x.get('children',[]):anda(h)
    for r in raices:anda(r)
    m={a:i for i,a in enumerate(vivos)};j['nodes']=[j['nodes'][i] for i in vivos]
    for x in j['nodes']:
        if 'children' in x:x['children']=[m[h] for h in x['children']]
    j['scenes'][0]['nodes']=[m[r] for r in raices]
o=sys.argv[1:]
if o[0]=='--quita':j,b,t=abre(o[1]);poda(j,j['scenes'][0]['nodes'],o[2:]);guarda(o[1],j,b,{},t)
elif o[0]=='--deja':j,b,t=abre(o[1]);poda(j,[i for i in j['scenes'][0]['nodes'] if j['nodes'][i]['name'] in o[2:]]);guarda(o[1],j,b,{},t)
else:
    for n in o:
        j,b,t=abre(n);c={}
        def lee(i):a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];return np.frombuffer(b,T[a['componentType']],a['count']*C[a['type']],v.get('byteOffset',0)+a.get('byteOffset',0)).reshape(a['count'],-1)
        if 'KHR_mesh_quantization' in j.get('extensionsUsed',[]):continue
        for m in j['meshes']:
            for p in m['primitives']:
                for k,i in p['attributes'].items():
                    if k=='NORMAL':d=lee(i);c[i]=(np.c_[np.round(np.clip(d,-1,1)*127).astype(np.int8),np.zeros(len(d),np.int8)],dict(componentType=5120,normalized=True))
                    if k.startswith('TEXCOORD'):
                        d=lee(i)
                        if d.min()>=0 and d.max()<=1:c[i]=(np.round(d*65535).astype(np.uint16),dict(componentType=5123,normalized=True))
                    if k=='WEIGHTS_0':d=np.round(lee(i)*255).astype(int);d[np.arange(len(d)),d.argmax(1)]+=255-d.sum(1);c[i]=(d.astype(np.uint8),dict(componentType=5121,normalized=True))
        for i,(x,k) in c.items():
            for q in('min','max'):j['accessors'][i].pop(q,0)
        guarda(n,j,b,c,t)
