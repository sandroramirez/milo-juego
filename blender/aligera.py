"""Reduce el peso de los modelos fijos: posiciones, normales y UV en enteros (KHR_mesh_quantization).  Uso: python3 aligera.py casa jardin parque"""
import json,struct,sys,os
import numpy as np
A=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','assets')
for nom in sys.argv[1:]:
    f=f'{A}/{nom}.glb';b=open(f,'rb').read();n=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+n]);bn=b[28+n:]
    if 'KHR_mesh_quantization' in j.get('extensionsUsed',[]):continue
    T={5126:np.float32,5123:np.uint16,5125:np.uint32,5121:np.uint8};C={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4};A0=j['accessors'];BV=j['bufferViews'];hecho={}
    def lee(i):a=A0[i];v=BV[a['bufferView']];return np.frombuffer(bn,T[a['componentType']],a['count']*C[a['type']],v.get('byteOffset',0)+a.get('byteOffset',0)).reshape(a['count'],-1)
    datos={i:lee(i) for i in range(len(A0))};fin=[]
    usos={};[usos.setdefault(q['mesh'],[]).append(q) for q in j['nodes'] if 'mesh' in q]
    for mi,m in enumerate(j['meshes']):
        N=usos.get(mi,[]);pos=[p['attributes']['POSITION'] for p in m['primitives']];q=len(N)==1 and not N[0].get('children') and 'matrix' not in N[0] and 'skin' not in N[0]
        if q:
            P=np.concatenate([datos[i] for i in set(pos)]);lo,hi=P.min(0),P.max(0);o=(lo+hi)/2;s=float((hi-lo).max()/2) or 1.
            for i in set(pos):
                d=np.round((datos[i]-o)/s*32767).astype(np.int16);datos[i]=np.c_[d,np.zeros(len(d),np.int16)];a=A0[i];a.update(componentType=5122,normalized=True,min=[int(x) for x in d.min(0)],max=[int(x) for x in d.max(0)])
            k=N[0];S=np.array(k.get('scale',[1,1,1]),float);x,y,z,w=k.get('rotation',[0,0,0,1]);R=np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]]);k['translation']=(np.array(k.get('translation',[0,0,0]))+R@(S*o)).tolist();k['scale']=(S*s).tolist()
        for p in m['primitives']:
            for k,i in p['attributes'].items():
                if i in hecho:continue
                hecho[i]=1;a=A0[i];d=datos[i]
                if k=='NORMAL':datos[i]=np.c_[np.round(np.clip(d,-1,1)*127).astype(np.int8),np.zeros(len(d),np.int8)];a.update(componentType=5120,normalized=True);a.pop('min',0);a.pop('max',0)
                if k.startswith('TEXCOORD') and d.min()>=0 and d.max()<=1:datos[i]=np.round(d*65535).astype(np.uint16);a.update(componentType=5123,normalized=True);a.pop('min',0);a.pop('max',0)
    sal=bytearray();nv=[]
    def mete(x,**k):
        while len(sal)%4:sal.append(0)
        nv.append(dict(buffer=0,byteOffset=len(sal),byteLength=len(x),**k));sal.extend(x);return len(nv)-1
    ind={p['indices'] for m in j['meshes'] for p in m['primitives'] if 'indices' in p}
    for i,a in enumerate(A0):
        d=datos[i];a.pop('byteOffset',0)
        if i in ind:
            if d.max()<65535:d=d.astype(np.uint16);a['componentType']=5123
            a['bufferView']=mete(d.tobytes(),target=34963)
        else:a['bufferView']=mete(np.ascontiguousarray(d).tobytes(),target=34962,byteStride=d.dtype.itemsize*d.shape[1])
    for im in j.get('images',[]):v=BV[im['bufferView']];o=v.get('byteOffset',0);im['bufferView']=mete(bn[o:o+v['byteLength']])
    while len(sal)%4:sal.append(0)
    j['bufferViews']=nv;j['buffers']=[dict(byteLength=len(sal))];j['extensionsUsed']=j.get('extensionsUsed',[])+['KHR_mesh_quantization'];j['extensionsRequired']=j.get('extensionsRequired',[])+['KHR_mesh_quantization'];J=json.dumps(j,separators=(',',':')).encode();J+=b' '*(-len(J)%4)
    open(f,'wb').write(struct.pack('<III',0x46546C67,2,28+len(J)+len(sal))+struct.pack('<II',len(J),0x4E4F534A)+J+struct.pack('<II',len(sal),0x004E4942)+bytes(sal));print(nom,len(b)//1024,'->',os.path.getsize(f)//1024,'KB')
