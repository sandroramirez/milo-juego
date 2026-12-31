"""Año Nuevo con la palanca de verdad, chocando con todo: cuánto tarda cada paso y si alguna galletita no se alcanza."""
import sys;sys.path.insert(0,'/home/claude/milo-juego/pruebas')
from base import J
j=J(390,780,True);j.g.click('#jugar');j.g.evaluate("()=>__milo.entraAnio(2027)")
j.js("""(()=>{const M=__milo,m=M.milo,F=M.his.fase,o=M.ctl.leer;window.S={n:{}};for(const k of ['brote','campana','clic','exito','luces','crujido','notita']){const q=M.his.son[k];if(q)M.his.son[k]=function(...a){(S.n[k]||=[]).push(+S.t.toFixed(1));return q.apply(this,a)}}S.t=0;const p=M.paso;S.p=d=>{S.t+=d;p(d)};
window.IR=(f,seg)=>{let i=0;while(i++<seg*60){const q=f();if(!q)break;const a=Math.atan2(q.x-m.pos.x,q.z-m.pos.z)-M.yaw();M.ctl.jx=-Math.sin(a);M.ctl.jy=-Math.cos(a);S.p(1/60)}M.ctl.jx=M.ctl.jy=0;return +(i/60).toFixed(1)}})()""")
j.js("(()=>{let i=0;while(__milo.his.paso==='f-anio0'&&i++<1200)S.p(1/60)})()")
print('maleta',j.js("IR(()=>__milo.his.paso==='f-anio1'&&__milo.his.fase.maleta.position,20)"),'vuelta',j.js("IR(()=>__milo.his.paso==='f-anio2'&&__milo.his.fase.guia.p,60)"),'abuela',j.js("IR(()=>__milo.his.paso==='f-anio3'&&({x:2.1,z:5.4}),20)"),j.js("__milo.his.paso"))
j.js("(()=>{for(let i=0;i<30;i++)S.p(1/60)})()")
for n in range(12):
    if n in(1,3,5,8,10):j.js('(()=>{const F=__milo.his.fase;let i=0;while(!F.gru[F.comidas].listo&&i++<200)S.p(1/60);IR(()=>F.gru[F.comidas].p,.45)})()');j.foto(f'aa{n}')
    print(n+1,j.js("""(()=>{const F=__milo.his.fase,m=__milo.milo,c=F.comidas,q=F.meta?.o?.position;const t=IR(()=>F.comidas===c&&(F.gru[c].listo?F.gru[c].p:({x:m.pos.x+.001,z:m.pos.z})),18);const r=[t+' s',F.comidas>c?'ok':'NO SE ALCANZA',q&&[+q.x.toFixed(2),+q.z.toFixed(2)],[+m.pos.x.toFixed(2),+m.pos.z.toFixed(2)]];return r})()"""),flush=True)
print(j.js("JSON.stringify(S.n)"));print(j.err[:2]);j.fin()
