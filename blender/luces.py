"""Convierte la luz calculada en Blender a dos JPG ligeros (raíz cuadrada, rango 0-6) y limpia el ruido."""
import numpy as np,cv2,os,json,shutil,re,tempfile
TMP=tempfile.gettempdir()
H=os.path.dirname(os.path.abspath(__file__));OUT=os.path.join(H,'..','assets')
try:
    import oidn
except Exception:oidn=None
def limpia(a):
    a=np.ascontiguousarray(a,np.float32)
    if oidn is None:
        return cv2.bilateralFilter(a,9,.05,2.6)
    o=np.zeros_like(a);d=oidn.NewDevice();oidn.CommitDevice(d);f=oidn.NewFilter(d,'RT');h,w=a.shape[:2]
    oidn.SetSharedFilterImage(f,'color',a,oidn.FORMAT_FLOAT3,w,h);oidn.SetSharedFilterImage(f,'output',o,oidn.FORMAT_FLOAT3,w,h);oidn.CommitFilter(f);oidn.ExecuteFilter(f);print('oidn',oidn.GetDeviceError(d));return o
for k in('apagada','feliz'):
    a=np.load(f'{TMP}/luz_{k}.npy').astype(np.float32);e=limpia(np.sqrt(np.clip(a/6,0,1)))
    m=(a.sum(-1)>0).astype(np.uint8)
    f=e
    cv2.imwrite(f'{OUT}/luz_{k}.jpg',(np.clip(f[...,::-1],0,1)*255+.5).astype('uint8'),[cv2.IMWRITE_JPEG_QUALITY,88])
for n in('afuera','puerta'):shutil.copy(f'{H}/texturas/{n}.jpg',OUT)
P={n:os.path.getsize(f'{OUT}/{n}') for n in('milo.glb','casa.glb','luz_apagada.jpg','luz_feliz.jpg','afuera.jpg','puerta.jpg')}
i=os.path.join(OUT,'..','index.html');s=open(i).read();s=re.sub(r'(id="pesos">).*?(</script>)',lambda m:m[1]+json.dumps(P)+m[2],s);open(i,'w').write(s);print(P)
