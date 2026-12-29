"""Cambia una textura dentro de un .glb sin volver a calcular la luz.  Uso: python3 cambia_textura.py parque adoquin [calidad]"""
import sys,os,json,struct,io
from PIL import Image
H=os.path.dirname(os.path.abspath(__file__));f=f'{H}/../assets/{sys.argv[1]}.glb';nom=sys.argv[2];b=open(f,'rb').read();n=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+n]);bn=b[28+n:]
o=io.BytesIO();Image.open(f'{H}/texturas/{nom}.jpg').convert('RGB').save(o,'JPEG',quality=int(sys.argv[3]) if len(sys.argv)>3 else 80);img=next(i for i in j['images'] if i['name']==nom);img['mimeType']='image/jpeg';sal=bytearray()
for k,v in enumerate(j['bufferViews']):
    while len(sal)%4:sal.append(0)
    d=o.getvalue() if k==img['bufferView'] else bn[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']];v['byteOffset']=len(sal);v['byteLength']=len(d);sal+=d
while len(sal)%4:sal.append(0)
j['buffers']=[dict(byteLength=len(sal))];J=json.dumps(j,separators=(',',':')).encode();J+=b' '*(-len(J)%4);open(f,'wb').write(struct.pack('<III',0x46546C67,2,28+len(J)+len(sal))+struct.pack('<II',len(J),0x4E4F534A)+J+struct.pack('<II',len(sal),0x004E4942)+bytes(sal));print('listo',os.path.getsize(f)//1024,'KB')
