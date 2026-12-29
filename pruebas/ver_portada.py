"""Las tres portadas tal como se ven en celular y computadora."""
from base import J
import os
F=[]
for t,w,h in((True,390,844),(False,1280,720)):
    j=J(w,h,t)
    for n,g in(('casa',{}),('jardin',{'milo.avance':'jardin-fin'}),('parque',{'milo.avance':'parque-fin','milo.foto':'1','milo.abierto':'3'})):
        j.g.evaluate("g=>{localStorage.clear();for(const k in g)localStorage[k]=g[k]}",g);j.g.reload();j.g.wait_for_selector('#jugar:not([hidden])',timeout=120000);j.g.wait_for_timeout(700);j.g.screenshot(path=f'/tmp/vp_{n}_{h}.png');F.append(f'/tmp/vp_{n}_{h}.png');print(n,j.js("getComputedStyle(document.getElementById('arte')).backgroundImage"),j.err[1:3])
    j.fin()
os.system(f"ffmpeg -v error -y {' '.join('-i '+f for f in F)} -filter_complex '[0]scale=-1:640[a];[1]scale=-1:640[b];[2]scale=-1:640[c];[3]scale=-1:640[d];[a][b][c][d]hstack=4' /tmp/vp.png")
