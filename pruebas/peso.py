"""Cuenta triángulos por objeto en cada zona."""
from base import J
j=J(900,540);j.g.click('#jugar')
M="""(()=>{const {E,R,cam}=__milo;const L={};let q=null;const f=[];E.traverse(o=>{if((o.isMesh||o.isPoints)&&!o._h){o._h=1;const v=o.onAfterRender,b=o.onAfterShadow;o.onAfterRender=function(){const g=o.geometry,n=(g.index?g.index.count:g.attributes.position.count)/3*(g.isInstancedBufferGeometry?g.instanceCount:o.isInstancedMesh?o.count:1);let p=o.name||o.parent?.name||o.type+(o.material.type||'');let a=o,c=[];while(a){c.push(a.name||a.type);a=a.parent}const k=(o.name||'?')+'|'+c.slice(1,3).join('<');(window.L||={})[k]=(window.L[k]||0)+n}}});window.L={};R.info.autoReset=false;R.info.reset();__milo.render();const i=R.info.render,t=i.triangles,c=i.calls;R.info.autoReset=true;return [t,c,Object.entries(window.L).sort((a,b)=>b[1]-a[1]).slice(0,14).map(([k,v])=>k+' '+Math.round(v/1000)+'k').join('\\n  ')].join(' ')})()"""
j.pasos(30);print('CASA',j.js(M))
j.g.evaluate("()=>__milo.carga()");j.js("__milo.his.sinTitulo=1;__milo.his.salta();0");j.pasos(40);print('JARDIN',j.js(M))
j.g.evaluate("()=>__milo.entraParque({fase:'inicio'})");j.pasos(40);print('PARQUE',j.js(M));print(j.err[1:4]);j.fin()
