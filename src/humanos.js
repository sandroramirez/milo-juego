// Piel, tela y pelo para las personas: detalle calculado en el propio material, sin descargar texturas.
import * as THREE from 'three';
const RUI = `float hu(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}float ru(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hu(i),hu(i+vec3(1,0,0)),f.x),mix(hu(i+vec3(0,1,0)),hu(i+vec3(1,1,0)),f.x),f.y),mix(mix(hu(i+vec3(0,0,1)),hu(i+vec3(1,0,1)),f.x),mix(hu(i+vec3(0,1,1)),hu(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
const ALTO = {
  tejido: 'return 0.;', cabello: 'return 0.;',
  piel: 'return ru(p*900.)*.00010+ru(p*260.)*.00012;',
  tela: 'vec2 q=abs(n.y)>.75?p.xz:abs(n.x)>abs(n.z)?p.zy:p.xy;q*=1150.;return (sin(q.x)*sin(q.y)*.5+sin(q.x+q.y*2.)*.25)*.00030+ru(p*38.)*.0016+ru(p*vec3(120.,14.,120.))*.0011;',
  pelo: 'float a=ru(vec3(p.x*620.,p.y*46.,p.z*620.)),b=ru(vec3(p.x*230.+3.,p.y*22.,p.z*230.));return a*.0009+b*.0022;',
  tierra: 'return ru(p*42.)*.011+ru(p*120.)*.0045+ru(p*330.)*.0014;',
  pluma: 'return ru(vec3(p.x*260.,p.y*180.,p.z*90.))*.0012+ru(p*vec3(80.,60.,30.))*.0020;'
};
const COLOR = {
  tejido: '', cabello: '',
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
        : tipo === 'tierra' ? '#include <opaque_fragment>' : tipo === 'tela' || tipo === 'tejido' ? `{float bo=pow(1.-max(dot(normalize(vNormal),normalize(vViewPosition)),0.),2.5);outgoingLight+=hemisphereLights[0].skyColor*(diffuseColor.rgb*.8+.03)*bo*.30;}\n#include <opaque_fragment>` : `#if NUM_DIR_LIGHTS > 0\n{vec3 T=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz+normal*.3),H=normalize(directionalLights[0].direction+normalize(vViewPosition));float a=dot(T,H);outgoingLight+=directionalLights[0].color*(diffuseColor.rgb*2.+.01)*pow(max(1.-a*a,0.),42.)*max(dot(normalize(vNormal),directionalLights[0].direction),0.)*.22;}\n#endif\n#include <opaque_fragment>`);
  };
}
export const detallaTodo = (raiz, fuerza = null) => raiz.traverse(o => { if (o.isMesh && !o.material.lightMap) detalla(o.material, fuerza || tipoDe(o.material)); });

// la abuela de verdad aparece desde los pies, hilada en luz dorada, dentro de la silueta del recuerdo
export const APARECE = { value: 9 };
export function aparece(raiz) {
  const v = new Set(); raiz.traverse(o => { if (o.isMesh) v.add(o.material); }); for (const m of v) { if (m.userData.apa) continue; m.userData.apa = 1; const antes = m.onBeforeCompile, clave = m.customProgramCacheKey(), propia = m.userData.det; m.customProgramCacheKey = () => 'apa' + (propia ? clave : '');
    m.onBeforeCompile = (s, R) => { antes?.call(m, s, R); s.uniforms.uApa = APARECE; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vApa;').replace('#include <project_vertex>', '#include <project_vertex>\nvApa=(modelMatrix*vec4(transformed,1.)).xyz;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vApa;uniform float uApa;float hA(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}float nA(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hA(i),hA(i+vec3(1,0,0)),f.x),mix(hA(i+vec3(0,1,0)),hA(i+vec3(1,1,0)),f.x),f.y),mix(mix(hA(i+vec3(0,0,1)),hA(i+vec3(1,0,1)),f.x),mix(hA(i+vec3(0,1,1)),hA(i+vec3(1,1,1)),f.x),f.y),f.z);}')
        .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nfloat bA=0.;if(uApa<2.){float q=vApa.y*.62+nA(vApa*15.)*.22+nA(vApa*55.)*.08+fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*.13;if(q>uApa)discard;bA=smoothstep(uApa-.24,uApa,q);}').replace('#include <opaque_fragment>', 'outgoingLight=mix(outgoingLight,vec3(1.5,.86,.34),bA*.8);\n#include <opaque_fragment>'); }; }
}
