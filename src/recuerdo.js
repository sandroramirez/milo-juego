// Recuerdos hechos de olor: un cuerpo de luz y humo del que solo se ve la parte que cuenta la pista.
import * as THREE from 'three';
import { clone as clona } from '../lib/SkeletonUtils.js';
import { Milo } from './milo.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const RUIDO = `float hR(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}float nR(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hR(i),hR(i+vec3(1,0,0)),f.x),mix(hR(i+vec3(0,1,0)),hR(i+vec3(1,1,0)),f.x),f.y),mix(mix(hR(i+vec3(0,0,1)),hR(i+vec3(1,0,1)),f.x),mix(hR(i+vec3(0,1,1)),hR(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
// u.ver: centro del pedazo visible (xyz) y su radio (w); si w < 0 se ve todo lo que esté por debajo de -w
export function esencia(color, previo, u = { k: { value: 0 }, ver: { value: new THREE.Vector4(0, 0, 0, 99) }, hora: { value: 0 }, tinta: { value: new THREE.Color(color) } }) {
  const m = new THREE.MeshBasicMaterial({ transparent: true, toneMapped: false, ...(previo ? { colorWrite: false, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 2 } : { blending: THREE.AdditiveBlending, depthWrite: false, depthFunc: THREE.LessEqualDepth }) }); m.userData.u = u; m.customProgramCacheKey = () => 'esencia' + (previo ? 1 : 0);
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uK: u.k, uVer: u.ver, uHora: u.hora, uTinta: u.tinta });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vRn,vRv,vRm;').replace('#include <fog_vertex>', '#include <fog_vertex>\nvRv=mvPosition.xyz;vRm=(modelMatrix*vec4(transformed,1.)).xyz;\n#ifdef USE_SKINNING\nvRn=transformedNormal;\n#else\nvRn=normalMatrix*normal;\n#endif');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vRn,vRv,vRm;uniform float uK,uHora;uniform vec4 uVer;uniform vec3 uTinta;' + RUIDO)
      .replace('#include <opaque_fragment>', `vec3 q=vRm*9.;q.y-=uHora*.9;float n=nR(q)*.65+nR(q*2.7+4.)*.35;float d=uVer.w<0.?vRm.y/-uVer.w:distance(vRm,uVer.xyz)/uVer.w;float ma=1.-smoothstep(.62,1.,d+(n-.5)*.30);if(ma<.10||uK<.01)discard;
      float bo=1.-abs(dot(normalize(vRn),normalize(vRv)));float orilla=smoothstep(.10,.36,ma)*(1.-smoothstep(.36,.80,ma));outgoingLight=uTinta*(.30+1.9*pow(bo,1.8)+.55*n*n+1.3*orilla)+vec3(1.)*pow(bo,5.)*.55;diffuseColor.a=uK*smoothstep(.10,.55,ma);\n#include <opaque_fragment>`);
  }; return m;
}
// viste un modelo de esencia: primero su profundidad, para que no se vean las capas de adentro
export function encarna(raiz, color) {
  const A = esencia(color), P = esencia(color, true, A.userData.u), v = new Set(), L = []; raiz.traverse(o => { if (o.isMesh) L.push(o); });
  for (const o of L) { o.castShadow = o.receiveShadow = false; if (v.has(o.geometry)) { o.visible = false; continue; } v.add(o.geometry); o.material = A; o.renderOrder = 6; o.frustumCulled = false; const p = o.clone(false); p.material = P; p.renderOrder = 5; o.parent.add(p); } return A.userData.u;
}
export function perroDeOlor(molde, forma, color, p, r) { const g = clona(molde), u = encarna(g, color), k = forma ? new Milo({ scene: g }, forma) : new Milo({ scene: g }); g.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = false; }); /* sin sombra: delataría al culpable */ k.pos.copy(p); k.rumbo = r; return { k, raiz: k.grupo, u }; }
// motas que se desprenden del recuerdo y suben despacio
export class Humo {
  constructor(e, n = 220) {
    this.n = n; this.i = 0; const g = this.g = new THREE.BufferGeometry(); this.p = new Float32Array(n * 3).fill(-9); this.c = new Float32Array(n * 4); this.v = Array.from({ length: n }, () => ({ t: 9, d: 1, x: 0, y: 0, z: 0 })); g.setAttribute('position', new THREE.BufferAttribute(this.p, 3)); g.setAttribute('color', new THREE.BufferAttribute(this.c, 4));
    this.o = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { px: { value: 1 } }, vertexShader: 'attribute vec4 color;varying vec4 c;uniform float px;void main(){c=color;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=px*(10.+34.*(1.-color.a))/max(.35,-p.z);}', fragmentShader: 'varying vec4 c;void main(){float d=length(gl_PointCoord-.5)*2.;float a=exp(-d*d*3.6)*(1.-smoothstep(.8,1.,d));gl_FragColor=vec4(c.rgb*1.5,a*c.a*.55);}' })); this.o.frustumCulled = false; this.o.renderOrder = 7; this.o.visible = false; e.add(this.o);
  }
  suelta(p, r, color, f = 1) { const i = this.i++ % this.n, q = this.v[i], a = Math.random() * 6.283, b = Math.random() * 2 - 1, s = Math.sqrt(1 - b * b) * r * Math.cbrt(Math.random()); this.p[i * 3] = p.x + Math.cos(a) * s; this.p[i * 3 + 1] = Math.max(.01, p.y + b * r * .8); this.p[i * 3 + 2] = p.z + Math.sin(a) * s; Object.assign(q, { t: 0, d: 1.1 + Math.random() * 1.2, x: (Math.random() - .5) * .08, y: .05 + Math.random() * .13 * f, z: (Math.random() - .5) * .08, f: Math.random() * 6 }); this.c.set([color.r, color.g, color.b, 0], i * 4); this.o.visible = true; }
  actualizar(dt, t, px) { if (!this.o.visible) return; this.o.material.uniforms.px.value = px; let n = 0; for (let i = 0; i < this.n; i++) { const q = this.v[i]; if (q.t >= q.d) { this.c[i * 4 + 3] = 0; continue; } n++; q.t += dt; const u = Math.min(1, q.t / q.d); this.p[i * 3] += (q.x + Math.sin(t * 1.7 + q.f) * .05) * dt; this.p[i * 3 + 1] += q.y * dt; this.p[i * 3 + 2] += (q.z + Math.cos(t * 1.4 + q.f) * .05) * dt; this.c[i * 4 + 3] = Math.min(1, u * 6) * (1 - u) ** 1.3; } this.g.attributes.position.needsUpdate = this.g.attributes.color.needsUpdate = true; if (!n) this.o.visible = false; }
}
