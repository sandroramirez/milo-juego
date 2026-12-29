"""Texturas propias, generadas por código (sin licencias de terceros)."""
import numpy as np,os
from PIL import Image,ImageFilter,ImageDraw
T=os.path.join(os.path.dirname(os.path.abspath(__file__)),'texturas');os.makedirs(T,exist_ok=True)
R=np.random.default_rng(7)
def fbm(h,w,o=6,ax=(1,1),seed=0):
    r=np.random.default_rng(seed);a=np.zeros((h,w));amp=1;tot=0
    for i in range(o):
        gh,gw=max(1,int(ax[0]*2**(i+1))),max(1,int(ax[1]*2**(i+1)))
        if gh>h or gw>w:break
        g=r.random((gh,gw));g=np.pad(g,((2,2),(2,2)),'wrap')
        im=Image.fromarray((g*255).astype('uint8')).resize((int(w*(gw+4)/gw),int(h*(gh+4)/gh)),Image.BICUBIC)
        q=np.asarray(im,float)/255;oy,ox=int(2*h/gh),int(2*w/gw);a+=amp*q[oy:oy+h,ox:ox+w];tot+=amp;amp*=.55
    return a/tot
def save(n,a,q=88):Image.fromarray(np.clip(a,0,255).astype('uint8')).save(f'{T}/{n}.jpg',quality=q)
def mix(a,b,t):return np.array(a)*(1-t[...,None])+np.array(b)*t[...,None]
def run():
    # loseta gris moteada con fragua oscura, como la de las fotos (3x3 losetas = 0.99 m)
    n=1536;c=n//3;im=np.zeros((n,n,3));base=fbm(n,n,7,seed=1);sp=R.random((n,n));sp=np.asarray(Image.fromarray((sp*255).astype('uint8')).filter(ImageFilter.GaussianBlur(.9)),float)/255
    for i in range(3):
        for j in range(3):
            k=R.normal(0,5);s=np.s_[i*c:(i+1)*c,j*c:(j+1)*c];g=186+k+(base[s]-.5)*46+(sp[s]-.5)*150
            im[s]=np.stack([g*1.005,g,g*.985],-1)
    y,x=np.mgrid[0:n,0:n];d=np.minimum(np.minimum(x%c,c-x%c),np.minimum(y%c,c-y%c))+(fbm(n,n,8,seed=5)-.5)*3
    gr=np.clip((5.5-d)/2,0,1);ed=np.clip((14-d)/10,0,1)*.10
    im=im*(1-ed[...,None]);save('loseta',mix(im,(104,97,90),gr) if False else im*(1-gr[...,None])+np.array((112,106,99))*gr[...,None],90)
    rough=150+(base-.5)*70;rough=rough*(1-gr)+235*gr;save('loseta_r',np.stack([rough*0+255,rough,rough*0],-1),85)
    # madera: vetas a lo largo de u
    def wood(name,a,b,cc,seed):
        h,w=512,1024;f=fbm(h,w,7,(6,1),seed);v=np.sin((np.mgrid[0:h,0:w][0]/h*22+f*16)*np.pi)*.5+.5;fine=fbm(h,w,8,(40,1.5),seed+1)
        t=np.clip(v*.45+fine*.75-.1,0,1);m=mix(a,b,t);p=(fbm(h,w,9,(90,3),seed+2)>.62)*.18;save(name,m*(1-p[...,None])+np.array(cc)*p[...,None])
    wood('madera_oscura',(58,32,20),(104,62,38),(28,14,9),11);wood('madera_clara',(150,110,74),(186,146,104),(104,72,46),23);wood('puerta',(74,40,22),(122,72,40),(34,18,10),37)
    # yeso pintado
    f=fbm(512,512,8,seed=3);g=R.normal(0,1,(512,512));g=np.asarray(Image.fromarray((128+g*30).astype('uint8')).filter(ImageFilter.GaussianBlur(1.1)),float)-128
    def flat(n_,col,a=10,b=.5):save(n_,np.array(col)+((f-.5)*a+g*b)[...,None])
    flat('pared',(232,212,178));flat('zocalo',(168,98,70));flat('techo',(236,230,218),5,.2);flat('blanco',(232,226,214),6,.25);flat('barro',(176,98,62),30)
    # telas tejidas
    y,x=np.mgrid[0:512,0:512];wv=(np.sin(x*np.pi/4)*np.sin(y*np.pi/4))*10+(np.sin(x*np.pi/4+y*np.pi/2)*5)
    def cloth(n_,col,k=1):save(n_,np.array(col)+(wv*k+(f-.5)*26+g*.6)[...,None])
    cloth('tela_sillon',(150,62,48));cloth('tela_sofa',(74,102,98));cloth('tela_cama',(206,184,150));cloth('cojin',(222,168,74));cloth('cortina',(228,214,186),.6);cloth('hoja',(74,112,54),.3)
    # alfombra: tejido andino original por franjas
    W,H=1536,1024;u=np.zeros((H,W,3));pal=[(140,40,38),(226,178,86),(38,62,86),(232,218,190),(176,78,44),(58,92,84)]
    yy,xx=np.mgrid[0:H,0:W];cs=8;X=xx//cs;Y=yy//cs;u[:]=pal[0]
    bands=[(0,4,3),(4,7,2),(7,9,1),(9,21,'z'),(21,23,1),(23,26,2),(26,40,'d'),(40,42,3),(42,48,4),(48,80,'c')]
    Ym=np.minimum(Y,127-Y)
    for a,b,k in bands:
        m=(Ym>=a)&(Ym<b)
        if isinstance(k,int):u[m]=pal[k]
        elif k=='z':z=np.abs((X%16)-8);u[m]=pal[4];u[m&(np.abs(Ym-a-2-z)<2)]=pal[3];u[m&(np.abs(Ym-a+1-z)<1)]=pal[2]
        elif k=='d':dd=np.abs((X%14)-7)+np.abs(Ym-(a+b)//2);u[m]=pal[2];u[m&(dd<7)]=pal[1];u[m&(dd<5)]=pal[0];u[m&(dd<2)]=pal[3]
        else:dd=np.abs((X%32)-16)+np.abs(Y-64);u[m&(dd<15)]=pal[5];u[m&(dd<12)]=pal[1];u[m&(dd<9)]=pal[0];u[m&(dd<5)]=pal[3];u[m&(dd<2)]=pal[2]
    kn=((xx%cs-3.5)**2/14+(yy%cs-3.5)**2/14);u=u*(1.04-.22*np.clip(kn,0,1.4))[...,None]*(.90+.2*fbm(H,W,7,seed=9))[...,None];save('alfombra',u,86)
    # exterior: jardin desenfocado
    W,H=1024,768;im=Image.new('RGB',(W,H));d=ImageDraw.Draw(im)
    for y in range(H):
        t=y/H;d.line([(0,y),(W,y)],fill=(int(150+90*t),int(196+38*t),int(232-10*t)))
    d.rectangle([0,int(H*.6),W,H],fill=(104,150,70))
    for i in range(900):
        x=R.integers(-40,W+40);t=R.random();y=H*(.42+.42*t)+abs(x-W*.5)*-.10;r=R.integers(10,46);g=R.integers(-22,30);d.ellipse([x-r,y-r,x+r,y+r],fill=(84+g+int(40*(1-t)),132+g,60+g//2))
    d.polygon([(W*.36,H),(W*.64,H),(W*.535,H*.70),(W*.465,H*.70)],fill=(214,186,146))
    for i in range(240):
        x=R.integers(0,W);y=H*(.62+.34*R.random())
        if abs(x-W/2)<W*.16:continue
        r=R.integers(4,11);d.ellipse([x-r,y-r,x+r,y+r],fill=[(232,92,84),(248,196,74),(240,236,226),(214,104,160)][R.integers(0,4)])
    im.filter(ImageFilter.GaussianBlur(7)).save(f'{T}/afuera.jpg',quality=86)
    # cuadros: ilustraciones originales
    for n_,k in(('cuadro1',0),('cuadro2',1),('cuadro3',2)):
        im=Image.new('RGB',(384,480),[(238,214,170),(48,74,96),(232,196,150)][k]);d=ImageDraw.Draw(im)
        if k==0:d.ellipse([210,70,310,170],fill=(214,96,58));[d.polygon([(a,360),(a+b//2,360-h),(a+b,360)],fill=c) for a,b,h,c in((-40,260,190,(96,120,110)),(120,300,230,(66,92,92)),(40,220,110,(150,130,90)))];d.rectangle([0,350,384,480],fill=(190,150,96))
        if k==1:[d.ellipse([192+110*np.cos(a)-44,220+110*np.sin(a)-44,192+110*np.cos(a)+44,220+110*np.sin(a)+44],fill=(236,190,92)) for a in np.linspace(0,2*np.pi,9)];d.ellipse([122,150,262,290],fill=(120,58,40));d.rectangle([186,330,198,480],fill=(92,130,84))
        if k==2:d.rectangle([0,250,384,480],fill=(56,110,126));[d.arc([x,y,x+90,y+40],200,340,fill=(200,224,220),width=5) for x in range(-20,384,80) for y in(280,340,400)];d.polygon([(120,250),(260,250),(230,290),(150,290)],fill=(150,60,44));d.polygon([(190,100),(190,240),(270,240)],fill=(244,236,216))
        im.filter(ImageFilter.GaussianBlur(1.2)).save(f'{T}/{n_}.jpg',quality=88)
if __name__=='__main__':run()
def jardin():
    import cv2
    # suelo del jardín: pasto recortado, tierra y manchas (mosaico de 2.5 m)
    n=1024;f=fbm(n,n,9,(2,2),seed=21);g=fbm(n,n,9,(60,60),seed=22);t=np.clip(f*1.6-.35,0,1);b=mix((92,118,52),(126,146,70),g);b=b*(.80+.35*t)[...,None];save('pasto',b,86)
    save('tierra',mix((92,62,42),(138,100,70),fbm(n,n,9,(8,8),seed=31))*(.85+.3*fbm(n,n,9,(70,70),seed=32))[...,None],86)
    s=fbm(n,n,9,(3,3),seed=41);s2=fbm(n,n,9,(80,80),seed=42);save('piedra',mix((150,142,128),(196,188,170),s)*(.82+.32*s2)[...,None],86)
    save('corteza',mix((74,54,40),(128,100,76),fbm(n,n,9,(3,26),seed=51))*(.7+.5*fbm(n,n,9,(8,70),seed=52))[...,None],86)
    # ladrillo encalado de la fachada
    im=np.zeros((n,n,3));H=n//12;W=n//4
    y,x=np.mgrid[0:n,0:n];r=y//H;xx=(x+(r%2)*W//2)%n;d=np.minimum(np.minimum(xx%W,W-xx%W),np.minimum(y%H,H-y%H));mo=np.clip((7-d)/5,0,1);id_=(r*7+xx//W*13)%11/11.
    im=mix((236,214,176),(222,194,150),id_*.6+fbm(n,n,8,seed=61)*.5);im*=(.92+.14*fbm(n,n,9,(50,50),seed=62))[...,None];im=im*(1-.16*mo[...,None]);save('fachada',im,86)
    save('teja',mix((168,82,54),(196,108,70),fbm(n,n,8,(4,4),seed=71)),84)
    w=mix((124,96,70),(166,136,104),np.clip(np.sin((np.mgrid[0:512,0:1024][0]/512*14+fbm(512,1024,7,(6,1),81)*10)*np.pi)*.25+.3+fbm(512,1024,8,(40,1.5),82)*.6,0,1));save('madera_vieja',w)
    save('azul',np.array((74,122,140))*(.86+.28*fbm(512,512,8,(20,2),seed=91))[...,None])
    # hoja con nervadura y transparencia
    h=np.zeros((256,256,4),np.uint8);yy,xx=np.mgrid[0:256,0:256]/255.;v=(yy-.02)/.96;an=.40*np.sin(np.pi*np.clip(v,0,1)**.8)**.9;dx=np.abs(xx-.5);a=np.clip((an-dx)*256/2,0,1)
    ve=np.clip(1-dx*60,0,1)*.5+np.clip(1-np.abs(((yy*7+dx*7)%1)-.5)*9,0,1)*.18;c=np.array((104,148,60))*(1+.25*ve)[...,None]*(.86+.2*fbm(256,256,6,seed=95))[...,None]
    h[...,:3]=np.clip(c,0,255);h[...,3]=(a*255).astype('uint8');Image.fromarray(h).save(f'{T}/hoja_suelta.png')
if __name__=='__main__':jardin()

def parque():
    n=1024;y,x=np.mgrid[0:n,0:n]
    save('arena',mix((206,176,128),(232,208,164),fbm(n,n,9,(4,4),seed=101))*(.9+.2*fbm(n,n,9,(90,90),seed=102))[...,None],86)
    # adoquín en espiga
    c=n//8;w=(fbm(n,n,8,(8,8),seed=111)-.5)*7;w2=(fbm(n,n,8,(8,8),seed=112)-.5)*7;X=(x+w)%n;Y=(y+w2)%n;a=((X//c+Y//c)%2);u=np.where(a==0,X%c,Y%c);v=np.where(a==0,Y%(c//2),X%(c//2));d=np.minimum(np.minimum(u,c-u),np.minimum(v,c//2-v));mo=fbm(n,n,9,(24,24),seed=113);j=np.clip((3.4+(mo-.5)*5-d)/2.4,0,1);k=((X//c)*7+(Y//c)*13+(np.where(a==0,Y,X)%c)//(c//2)*5)%11/11.
    g1=fbm(n,n,9,(60,60),seed=104);g2=fbm(n,n,9,(6,6),seed=114);im=mix((160,92,68),(206,148,112),np.clip(k*.62+g2*.55-.08,0,1));im=mix(im,np.array((122,84,72))+0*im,np.clip(((k*37%1)-.72)*2.4,0,.7));im=im*(.74+.52*g1)[...,None];bor=np.clip((11-d)/11,0,1)**2;im=im*(1-bor*.26)[...,None];poro=(fbm(n,n,9,(120,120),seed=115)>.66);im=im*(1-poro*.22)[...,None]
    lic=np.clip((fbm(n,n,8,(5,5),seed=116)-.60)*5,0,1)*np.clip((14-d)/10,.15,1);jc=mix((118,104,84),(92,100,56),np.clip((fbm(n,n,8,(7,7),seed=117)-.45)*4,0,1));im=im*(1-j[...,None])+jc*(.8+.4*g1)[...,None]*j[...,None];im=mix(im,np.array((112,120,74))+0*im,lic*.42);save('adoquin',im,88)
    save('concreto',mix((158,156,150),(190,187,178),fbm(n,n,9,(3,3),seed=105))*(.88+.24*fbm(n,n,9,(90,90),seed=106))[...,None],86)
    f=fbm(512,512,8,(10,10),seed=107)[...,None]
    for nm,c_ in(('p_rojo',(200,62,50)),('p_amarillo',(240,182,58)),('p_azul',(48,112,164)),('p_verde',(60,132,92))):save(nm,np.array(c_)*(.9+.2*f))
if __name__=='__main__':parque()
