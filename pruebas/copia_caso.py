import shutil,os,re,glob,json
R='/home/claude/milo-juego';D='/home/claude/milo-caso';shutil.rmtree(D,ignore_errors=True);[os.makedirs(f'{D}/{x}') for x in('src','lib','assets')]
for f in glob.glob(R+'/src/*')+glob.glob(R+'/lib/*'):shutil.copy(f,f.replace(R,D))
A='milo.glb casa.glb abuela.glb hermano.glb lucia.glb mateo.glb luz_apagada.jpg luz_feliz.jpg afuera.jpg puerta.jpg casa.json jardin.glb jardin.json luz_suelo.jpg luz_jardin.jpg hoja_suelta.png parque.glb parque.json ninos.glb luz_suelo_p.jpg luz_parque.jpg pasos.mp3 portada_casa_h.jpg portada_casa_v.jpg'.split()+[os.path.basename(f) for f in glob.glob(R+'/assets/*.mp3')]
for f in set(A):shutil.copy(f'{R}/assets/{f}',f'{D}/assets/{f}')
s=open(R+'/index.html').read()
s=s.replace('<html lang="es">','<html lang="es" data-caso="1">',1).replace('<title>Milo</title>','<title>Milo: ¿Quién fue?</title>',1)
s=re.sub(r'(<meta name="claude:search" content=")[^"]*',r'\1Caso de prueba de un juego 3D en español. Eres Milo, un perro salchicha detective: cada día falta algo en casa o en el jardín, sigues olores de colores, escuchas coartadas, juntas recuerdos y descubres quién miente. Se juega en un par de minutos, con controles táctiles o teclado.',s,1)
s=re.sub(r'<script type="importmap">.*?</script>','<script type="importmap">{"imports":{"three":"./lib/three.module.js"}}</script>',s,flags=re.S);s=re.sub(r'src/main\.js\?v=\w+','src/main.js',s)
i=s.index("{var h=new Date();if(h.getMonth()===0");k=s.index("c='anio'}",i)+9;s=s[:i]+s[k:]
s=s.replace("Cuatro patas cortas, una gran nariz y una familia que alegrar.</p>","Cada día falta algo y todos tienen excusa. Uno miente.</p>",1)
open(D+'/index.html','w').write(s)
L=sorted(f for f in glob.glob(D+'/**/*',recursive=True) if os.path.isfile(f));print(len(L),sum(map(os.path.getsize,L))/1e6)
json.dump([{"as":f[len(D)+1:],"path":f} for f in L],open('/tmp/lista.json','w'))
