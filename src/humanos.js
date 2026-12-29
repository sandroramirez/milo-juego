// Piel, tela y pelo para las personas: detalle calculado en el propio material, sin descargar texturas.
import * as THREE from 'three';
const RUI = `float hu(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}float ru(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hu(i),hu(i+vec3(1,0,0)),f.x),mix(hu(i+vec3(0,1,0)),hu(i+vec3(1,1,0)),f.x),f.y),mix(mix(hu(i+vec3(0,0,1)),hu(i+vec3(1,0,1)),f.x),mix(hu(i+vec3(0,1,1)),hu(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
const ALTO = {
  piel: 'return ru(p*900.)*.00010+ru(p*260.)*.00012;',
  tela: 'vec2 q=abs(n.y)>.75?p.xz:abs(n.x)>abs(n.z)?p.zy:p.xy;q*=1150.;return (sin(q.x)*sin(q.y)*.5+sin(q.x+q.y*2.)*.25)*.00030+ru(p*38.)*.0016+ru(p*vec3(120.,14.,120.))*.0011;',
  pelo: 'float a=ru(vec3(p.x*620.,p.y*46.,p.z*620.)),b=ru(vec3(p.x*230.+3.,p.y*22.,p.z*230.));return a*.0009+b*.0022;',
  tierra: 'return ru(p*42.)*.011+ru(p*120.)*.0045+ru(p*330.)*.0014;',
  pluma: 'return ru(vec3(p.x*260.,p.y*180.,p.z*90.))*.0012+ru(p*vec3(80.,60.,30.))*.0020;'
};
const COLOR = {
  piel: 'float m=ru(vL*34.);diffuseColor.rgb*=mix(vec3(.93,.90,.90),vec3(1.05,1.0,.98),m);diffuseColor.rgb*=.96+.08*ru(vL*420.);',
  tela: 'diffuseColor.rgb*=.82+.26*ru(vL*46.)+.10*ru(vL*700.);',
  pelo: 'float h=ru(vec3(vL.x*620.,vL.y*46.,vL.z*620.));diffuseColor.rgb*=.62+.85*h;',
  tierra: 'float q=ru(vL*30.)*.6+ru(vL*140.)*.4;diffuseColor.rgb*=.42+.95*q;',
  pluma: 'diffuseColor.rgb*=.86+.24*ru(vec3(vL.x*200.,vL.y*140.,vL.z*70.));'
};
export function tipoDe(m) { const c = m.color, r = m.roughness; if (m.map || r < .5) return null; const h = {}; c.getHSL(h, THREE.SRGBColorSpace); if (r >= .53 && r <= .63 && h.h > .02 && h.h < .12 && h.s > .18 && h.l > .28) return 'piel'; if ((r >= .68 && r <= .76 || Math.abs(r - .8) < .001) && h.l < .32 && (h.h < .14 || h.h > .92 || h.s < .12)) return 'pelo'; return r >= .64 ? 'tela' : null; }
export function detalla(m, tipo) {
  if (!tipo || m.userData.det) return; m.userData.det = tipo; if (tipo === 'piel') m.roughness = .52; if (tipo === 'pelo') m.roughness = .46; m.customProgramCacheKey = () => 'hum' + tipo;
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vL,vNl;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvL=position;vNl=normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vL,vNl;${RUI}float altoH(vec3 p,vec3 n){${ALTO[tipo]}}`)
      .replace('#include <color_fragment>', '#include <color_fragment>\n{' + COLOR[tipo] + '}')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n{vec3 n=normalize(vNl);float e=.0007,h=altoH(vL,n);vec3 g=vec3(altoH(vL+vec3(e,0,0),n)-h,altoH(vL+vec3(0,e,0),n)-h,altoH(vL+vec3(0,0,e),n)-h)/e;vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition),lx=dFdx(vL),ly=dFdy(vL);float px=max(length(lx),length(ly)),k=1.-smoothstep(.0008,.0040,px);vec3 N=normal,R1=cross(dy,N),R2=cross(N,dx);float det=dot(dx,R1);vec3 gr=sign(det)*(dot(g,lx)*R1+dot(g,ly)*R2);normal=normalize(abs(det)*N-gr*k);}`)
      .replace('#include <opaque_fragment>', tipo === 'piel' ? `#if NUM_DIR_LIGHTS > 0\n{vec3 L=directionalLights[0].direction;float d=dot(normalize(vNormal),L);outgoingLight+=diffuseColor.rgb*vec3(1.,.30,.16)*directionalLights[0].color*smoothstep(-.45,.10,d)*smoothstep(.55,.0,d)*.055;float bo=pow(1.-max(dot(normalize(vNormal),normalize(vViewPosition)),0.),3.);outgoingLight+=hemisphereLights[0].skyColor*diffuseColor.rgb*bo*.35;}\n#endif\n#include <opaque_fragment>`
        : tipo === 'tierra' ? '#include <opaque_fragment>' : tipo === 'tela' ? `{float bo=pow(1.-max(dot(normalize(vNormal),normalize(vViewPosition)),0.),2.5);outgoingLight+=hemisphereLights[0].skyColor*(diffuseColor.rgb*.8+.03)*bo*.30;}\n#include <opaque_fragment>` : `#if NUM_DIR_LIGHTS > 0\n{vec3 T=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz+normal*.3),H=normalize(directionalLights[0].direction+normalize(vViewPosition));float a=dot(T,H);outgoingLight+=directionalLights[0].color*(diffuseColor.rgb*2.+.01)*pow(max(1.-a*a,0.),42.)*max(dot(normalize(vNormal),directionalLights[0].direction),0.)*.22;}\n#endif\n#include <opaque_fragment>`);
  };
}
export const detallaTodo = (raiz, fuerza = null) => raiz.traverse(o => { if (o.isMesh && !o.material.lightMap) detalla(o.material, fuerza || tipoDe(o.material)); });
// rellena rodillas y codos con una pieza redonda para que no se vea el corte al doblar
export function articula(h) {
  for (const [baja, alta] of [['piernaL', 'musloL'], ['piernaR', 'musloR'], ['anteL', 'brazoL'], ['anteR', 'brazoR']]) { const G = h[baja], A = h[alta]; if (!G || !A) continue; const m = G.children.find(o => o.isMesh), q = A.children.filter(o => o.isMesh).at(-1); if (!m || !q) continue; const p = m.geometry.attributes.position; let r = 0, n = 0, cx = 0, cz = 0; for (let i = 0; i < p.count; i++) if (Math.abs(p.getY(i)) < .028) { cx += p.getX(i); cz += p.getZ(i); n++; } if (!n) continue; cx /= n; cz /= n; for (let i = 0; i < p.count; i++) if (Math.abs(p.getY(i)) < .028) r = Math.max(r, Math.hypot(p.getX(i) - cx, p.getZ(i) - cz)); const e = new THREE.Mesh(new THREE.SphereGeometry(r * .985, 22, 16), q.material); e.position.set(cx, 0, cz); e.castShadow = e.receiveShadow = true; G.add(e); }
}
