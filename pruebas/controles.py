from base import J
import time,re
src=open('partida.py').read();B=re.search(r'j\.js\("""(.*?)"""\)',src,re.S)[1]
# 1) galletas
j=J(320,200);j.g.click('#jugar');j.js(B)
def r(*a):return j.js(f"B.ir({','.join(map(str,a))})")
j.js("__milo.his.ir('libre');__milo.his.x0=0;0")
print('mesa',r(1.25,.6),r(1.25,-.55),r(1.22,-1.0,.12,0,600));print('sofa');r(1.25,-.3);r(-.6,.1);j.js("B.post({agachar:1});0");r(-1.7,-.15);print(r(-2.2,-.2,.1,0,900));r(-1.4,-.15,.2);j.js("B.post({});0")
r(-.3,1.0);r(-.3,2.1);print('sillon',r(-1.4,2.27),r(-2.05,2.25,.12,0,900));r(-.6,2.2);r(1.2,2.1);print('planta',r(2.0,2.2,.12,0,600));r(1.0,1.2);r(.2,.3);r(.15,-2.1);print('estante',r(1.6,-2.3),r(2.2,-2.22,.12,0,900));print("faltan",j.js("JSON.stringify(__milo.mundo.galletas.filter(g=>g.visible).map(g=>[g.position.x,g.position.z]))"));print('galletas',j.js("__milo.his.nGalletas"),j.err[1:]);j.fin()
# 1b) galletas del jardin
j=J(320,200);j.g.evaluate("()=>__milo.carga()");j.g.click('#jugar');j.js(B);j.js("__milo.his.salta();__milo.his.ir('j-fin');__milo.his.cap2.t=9;__milo.his.cap2.hecho={a:1,b:1};__milo.hermano().pos.set(6,0,8);__milo.mundo.cPuerta.fuera=true;0")
r(.2,4.6);r(-1.2,5.6);r(-3.2,6.4);r(-3.2,7.1,.15);r(-1.8,7.8);r(-.5,5.5);r(3.2,6.4);r(3.7,6.3);r(5.4,6.6);r(5.95,6.0,.1,0,300);r(3,7);r(2.9,9.3);r(-.3,9.4);r(-1.65,9.5);j.js("B.post({agachar:1});0");print('tunel',r(-1.65,11.2));j.js("B.post({});0");r(-1.0,11.4);r(1.9,11.2);print('banca',r(3.0,11.35,.12,0,500));j.js("B.post({agachar:1});0");r(3.2,11.6,.1,0,300)
print('quedan',j.js("JSON.stringify(__milo.jardin().galletas.filter(g=>g.visible).map(g=>[g.position.x,g.position.z]))"),j.js("JSON.stringify([__milo.R.info.render.triangles,__milo.R.info.render.calls])"),j.err[1:]);j.fin()
# 2) bucle real, teclado
import base
class R(J):pass
def abre(tac):
    j=J.__new__(J);import subprocess,sys
    from playwright.sync_api import sync_playwright
    j.srv=subprocess.Popen([sys.executable,'-m','http.server','8124','-d',base.W],stdout=-3,stderr=-3);time.sleep(.5);j.p=sync_playwright().start();j.b=j.p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader']);j.c=j.b.new_context(viewport=dict(width=300 if not tac else 280,height=200 if not tac else 420),has_touch=tac,is_mobile=tac);j.g=j.c.new_page();j.err=[];j.g.on('pageerror',lambda e:j.err.append(str(e)));j.g.route('**/fonts.g*/**',lambda r:r.abort());j.g.goto('http://localhost:8124/');j.g.wait_for_selector('#jugar:not([hidden])',timeout=90000);return j
j=abre(False);j.g.click('#jugar');k=j.g.keyboard;p0=j.js("[__milo.milo.pos.x,__milo.milo.pos.z]");k.down('w');time.sleep(5);k.up('w');print('teclado',p0,j.js("[__milo.milo.pos.x,__milo.milo.pos.z]"));k.down('c');k.down('q');time.sleep(5);print('sentado',j.js("__milo.milo.S"));k.up('c');k.up('q');k.press('Space');k.press('Escape');time.sleep(.5);print('pausa',j.g.is_visible('#ajustes'));j.g.screenshot(path='/tmp/m1.png');j.g.click('#teclas button >> nth=5');k.press('b');print('tecla',j.g.inner_text('#teclas button >> nth=5'));j.g.click('#seguir');print(j.g.is_visible('#ajustes'),j.err);j.fin()
j=abre(True);j.g.tap('#jugar');time.sleep(1);j.g.tap('[data-p=agachar]');j.g.tap('[data-p=arriba]');time.sleep(6);print('tactil',j.js("[__milo.milo.S,JSON.stringify(__milo.ctl.fijo)]"),j.err);j.fin()
