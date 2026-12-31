"""Pone un número de versión a cada archivo del juego, para que ningún celular mezcle viejos con nuevos. Correr antes de publicar."""
import os,re,json,hashlib,glob
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..');L=sorted(glob.glob(R+'/src/*.js'));v=hashlib.md5(b''.join(open(f,'rb').read() for f in L)).hexdigest()[:8]
m={'three':'./lib/three.module.js',**{f'./src/{os.path.basename(f)}':f'./src/{os.path.basename(f)}?v={v}' for f in L if not f.endswith('/main.js')}}
p=R+'/index.html';s=open(p).read();s=re.sub(r'<script type="importmap">.*?</script>',lambda _:'<script type="importmap">'+json.dumps({'imports':m},separators=(',',':'))+'</script>',s,flags=re.S);s=re.sub(r'src="src/main\.js[^"]*"',f'src="src/main.js?v={v}"',s);open(p,'w').write(s);print(v,len(m))
