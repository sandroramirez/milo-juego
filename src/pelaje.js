// Pelo corto: capas finas sobre la piel, con cada pelo peinado hacia atrás y hacia abajo.
import * as THREE from 'three';
import { gestos, nuevos } from './gesto.js';
import { lengua } from './lengua.js';
const comun = E => /* glsl */`
float h13(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
vec3 h33(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
float ruido(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h13(i),h13(i+vec3(1,0,0)),f.x),mix(h13(i+vec3(0,1,0)),h13(i+vec3(1,1,0)),f.x),f.y),mix(mix(h13(i+vec3(0,0,1)),h13(i+vec3(1,0,1)),f.x),mix(h13(i+vec3(0,1,1)),h13(i+vec3(1,1,1)),f.x),f.y),f.z);}
vec3 peine(vec3 n,vec3 p){vec3 d=vec3(0.,-.55-.6*smoothstep(${(.12*E).toFixed(4)},${(.05*E).toFixed(4)},p.y),-1.+1.7*smoothstep(${(.10*E).toFixed(4)},${(.05*E).toFixed(4)},p.y));d=mix(d,vec3(0.,.25,-1.),smoothstep(${(E > 1 ? .33 : .225).toFixed(3)},${(E > 1 ? .45 : .285).toFixed(3)},p.z));d-=n*dot(d,n);return normalize(d+1e-4);}`;
// brillo de pelo corto: el reflejo se estira a lo largo de cada hebra, como en un perro recién cepillado
const BRILLO = `#if NUM_DIR_LIGHTS > 0
{vec3 L=directionalLights[0].direction,V=normalize(vViewPosition),n0=normalize(vNormal),T0=vPeine,T=normalize(vPeine-n0*dot(vPeine,n0)+normal*.0);T=normalize(T+(normal-n0)*.55);vec3 H=normalize(L+V);float a=dot(normalize(T+n0*.10),H),b=dot(normalize(T-n0*.16),H),lz=clamp(dot(reflectedLight.directDiffuse,vec3(.333))/(dot(diffuseColor.rgb,vec3(.333))*dot(directionalLights[0].color,vec3(.333))*.318+1e-4),0.,1.);float s1=pow(max(1.-a*a,0.),70.),s2=pow(max(1.-b*b,0.),16.);
outgoingLight+=directionalLights[0].color*lz*vPelo*smoothstep(.72,.97,length(T0))*(s1*(diffuseColor.rgb*2.+.02)*.55+s2*(diffuseColor.rgb*2.+.003)*.10);float bo=pow(1.-max(dot(V,n0),0.),3.5);outgoingLight+=(diffuseColor.rgb*.9+.012)*hemisphereLights[0].skyColor*bo*.5*vPelo;}
#endif
`;
export function vestir(raiz, { capas = 10, largo = .0042, escala = 1 } = {}) {
  const COMUN = comun(escala), F = (980 / Math.sqrt(escala)).toFixed(1), zc = escala > 1 ? '.46' : '.29', yp = (.05 * escala).toFixed(3);
  let len, men; const nuevas = [], mats = [], U = raiz.userData.gesto = nuevos();
  raiz.traverse(o => {
    if (!o.isSkinnedMesh) return; const m = o.material;
    m.vertexColors = true; o.receiveShadow = true; m.envMapIntensity = .60; if (m.map) m.map.anisotropy = 8;
    if (m.name === 'ojo') { const e = o.material = new THREE.MeshPhysicalMaterial({ map: m.map, roughness: .08, clearcoat: 1, clearcoatRoughness: .02, envMapIntensity: 1.5 });
      e.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb*=1.25;').replace('#include <opaque_fragment>', `vec3 rv=reflect(-normalize(vViewPosition),normalize(vNormal));outgoingLight+=vec3(1.,.96,.9)*(1.2*smoothstep(.950,.970,dot(rv,normalize(vec3(-.42,.68,.60))))+.28*smoothstep(.972,.985,dot(rv,normalize(vec3(.50,-.25,.83)))));\n#include <opaque_fragment>`); }; return; }
    if (m.name === 'lengua') { len = o; return; }
    if (m.name === 'humedo') { m.roughness = .25; return; } if (m.name === 'unas') { m.roughness = .28; return; } if (m.name === 'bigote') { o.castShadow = o.receiveShadow = false; return; }
    if (/^mandib/.test(o.name)) men = o;
    if (!/^pelaje/.test(m.name)) return; const pelo = !/^mandib/.test(o.name);
    const base = m.clone(); base.roughness = .56; base.normalScale.multiplyScalar(.85); o.material = base; base.onBeforeCompile = s => { gestos(s, U, escala);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vPeine;varying float vPelo;' + COMUN).replace('#include <skinnormal_vertex>', '#include <skinnormal_vertex>\nvec3 pn=peine(normalize(normal),position);\n#ifdef USE_SKINNING\npn=(skinMatrix*vec4(pn,0.)).xyz;\n#endif\nvPeine=normalMatrix*pn;vPelo=color.a;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vPeine;varying float vPelo;')
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(.26,roughnessFactor,vPelo);').replace('#include <opaque_fragment>', (escala > 1 ? BRILLO.replace('*.55+s2', '*.24+s2') : BRILLO) + '#include <opaque_fragment>');
    }; base.customProgramCacheKey = () => 'piel' + escala; mats.push(base); // cada perro con su propio peinado
    if (!pelo || !capas) return;
    const g = new THREE.InstancedBufferGeometry(); g.index = o.geometry.index; for (const k in o.geometry.attributes) g.setAttribute(k, o.geometry.attributes[k]);
    const a = new Float32Array(capas); for (let i = 0; i < capas; i++) a[i] = (i + 1) / capas; g.setAttribute('capa', new THREE.InstancedBufferAttribute(a, 1)); g.instanceCount = capas;
    const fm = new THREE.MeshStandardMaterial({ map: m.map, vertexColors: true, roughness: .72, transparent: true, depthWrite: false, envMapIntensity: .45 });
    fm.onBeforeCompile = s => { gestos(s, U, escala);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float capa;varying vec3 vR;varying vec3 vNr;varying float vH;varying float vPelo;' + COMUN)
        .replace('#include <begin_vertex>', `#include <begin_vertex>\nvec3 pc=peine(normal,position);float ln=${largo.toFixed(5)}*color.a*(position.z>${zc}?.45:1.)*(position.y<${yp}?.6:1.);transformed+=normal*ln*(capa-.18*capa*capa)+pc*ln*1.5*capa*capa;vR=position;vNr=normal;vH=capa;vPelo=color.a;`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vR;varying vec3 vNr;varying float vH;varying float vPelo;' + COMUN)
        .replace('#include <color_fragment>', `#include <color_fragment>
        {vec3 p=vR*${F};float px=max(length(dFdx(p)),length(dFdy(p)));vec3 id=floor(p),fr=fract(p)-.5;vec3 r=h33(id);vec3 o=(r-.5)*.55;vec3 q=fr-o;vec3 n=normalize(vNr);q-=n*dot(q,n);float alt=.35+.65*h13(id+7.);float rad=.46*(1.-vH/alt*.85);float d=length(q);float cob=(1.-smoothstep(rad-.12,rad+.12,d))*step(vH,alt);float media=max(0.,1.-vH)*.42;cob=mix(cob,media,smoothstep(.7,2.2,px));
        float bo=1.-abs(dot(normalize(vNormal),normalize(vViewPosition)));diffuseColor.a=cob*(vPelo>.3?1.:0.)*(1.-vH*.35)*smoothstep(.45,.85,bo);if(diffuseColor.a<.03)discard;diffuseColor.rgb*=(.80+.40*vH)*(.86+.28*r.x);}`);
    };
    fm.customProgramCacheKey = () => 'pelo' + escala + '_' + largo;
    const f = new THREE.SkinnedMesh(g, fm); f.name = 'pelo_' + o.name; f.bind(o.skeleton, o.bindMatrix); f.frustumCulled = false; f.receiveShadow = true; f.renderOrder = 2; nuevas.push([o, f]); mats.push(fm);
  });
  if (len) lengua(len, len.material = len.material.clone(), U, escala, men);
  for (const [o, f] of nuevas) { f.position.copy(o.position); f.quaternion.copy(o.quaternion); f.scale.copy(o.scale); o.parent.add(f); }
  return { mallas: nuevas.map(n => n[1]), total: capas, capas(n) { for (const [, f] of nuevas) { f.geometry.instanceCount = n; f.visible = n > 0; } } };
}
