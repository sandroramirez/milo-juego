// Pelo corto: capas finas sobre la piel, con cada pelo peinado hacia atrás y hacia abajo.
import * as THREE from 'three';
const comun = E => /* glsl */`
float h13(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
vec3 h33(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
float ruido(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h13(i),h13(i+vec3(1,0,0)),f.x),mix(h13(i+vec3(0,1,0)),h13(i+vec3(1,1,0)),f.x),f.y),mix(mix(h13(i+vec3(0,0,1)),h13(i+vec3(1,0,1)),f.x),mix(h13(i+vec3(0,1,1)),h13(i+vec3(1,1,1)),f.x),f.y),f.z);}
vec3 peine(vec3 n,vec3 p){vec3 d=vec3(0.,-.55-.6*smoothstep(${(.12*E).toFixed(4)},${(.05*E).toFixed(4)},p.y),-1.+.9*smoothstep(${(.10*E).toFixed(4)},${(.05*E).toFixed(4)},p.y));if(p.z>${(E > 1 ? .40 : .255).toFixed(3)})d=vec3(0.,.25,-1.);d-=n*dot(d,n);return normalize(d+1e-4);}`;
export function vestir(raiz, { capas = 10, largo = .0042, escala = 1 } = {}) {
  const COMUN = comun(escala), F = (820 / Math.sqrt(escala)).toFixed(1), zc = escala > 1 ? '.46' : '.29', yp = (.05 * escala).toFixed(3);
  const nuevas = [], mats = [];
  raiz.traverse(o => {
    if (!o.isSkinnedMesh) return; const m = o.material;
    m.vertexColors = true; o.receiveShadow = true; m.envMapIntensity = .6;
    if (m.name === 'ojo') { const e = o.material = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .10, clearcoat: 1, clearcoatRoughness: .02, envMapIntensity: 1.7 });
      e.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb*=1.9;').replace('#include <opaque_fragment>', `vec3 rv=reflect(-normalize(vViewPosition),normalize(vNormal));outgoingLight+=vec3(1.,.96,.9)*(1.3*smoothstep(.945,.965,dot(rv,normalize(vec3(-.42,.68,.60))))+.35*smoothstep(.972,.985,dot(rv,normalize(vec3(.50,-.25,.83)))));\n#include <opaque_fragment>`); }; return; }
    if (m.name === 'humedo') { m.roughness = .25; return; }
    if (m.name !== 'pelaje') return;
    const pelo = !/^(lid|mandib)/.test(o.name);
    // piel base, con vetas de pelo
    const base = m.clone(); base.roughness = .56; o.material = base; base.onBeforeCompile = s => {
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vR;varying vec3 vNr;varying float vPelo;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvR=position;vNr=normal;vPelo=color.a;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vR;varying vec3 vNr;varying float vPelo;' + COMUN)
        .replace('#include <color_fragment>', `#include <color_fragment>
        {vec3 n=normalize(vNr);vec3 c=peine(n,vR);vec3 l=cross(n,c);vec3 u=vec3(dot(vR,l)*620.,dot(vR,c)*95.,dot(vR,n)*60.);float a=ruido(u)*.6+ruido(u*2.1)*.4;float w=1.-smoothstep(.4,1.6,fwidth(u.x)*.6);diffuseColor.rgb*=mix(1.,.62+.72*a,vPelo*w);diffuseColor.rgb*=1.-.22*(1.-vPelo)*ruido(vR*900.);}`)
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(.30,roughnessFactor,vPelo);');
    }; mats.push(base);
    if (!pelo || !capas) return;
    const g = new THREE.InstancedBufferGeometry(); g.index = o.geometry.index; for (const k in o.geometry.attributes) g.setAttribute(k, o.geometry.attributes[k]);
    const a = new Float32Array(capas); for (let i = 0; i < capas; i++) a[i] = (i + 1) / capas; g.setAttribute('capa', new THREE.InstancedBufferAttribute(a, 1)); g.instanceCount = capas;
    const fm = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .68, transparent: true, depthWrite: false, envMapIntensity: .45 });
    fm.onBeforeCompile = s => {
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float capa;varying vec3 vR;varying vec3 vNr;varying float vH;varying float vPelo;' + COMUN)
        .replace('#include <begin_vertex>', `#include <begin_vertex>\nvec3 pc=peine(normal,position);float ln=${largo.toFixed(5)}*color.a*(position.z>${zc}?.45:1.)*(position.y<${yp}?.6:1.);transformed+=normal*ln*(capa-.18*capa*capa)+pc*ln*1.5*capa*capa;vR=position;vNr=normal;vH=capa;vPelo=color.a;`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vR;varying vec3 vNr;varying float vH;varying float vPelo;' + COMUN)
        .replace('#include <color_fragment>', `#include <color_fragment>
        {vec3 p=vR*${F};float px=max(length(dFdx(p)),length(dFdy(p)));vec3 id=floor(p),fr=fract(p)-.5;vec3 r=h33(id);vec3 o=(r-.5)*.55;vec3 q=fr-o;vec3 n=normalize(vNr);q-=n*dot(q,n);float alt=.35+.65*h13(id+7.);float rad=.46*(1.-vH/alt*.85);float d=length(q);float cob=(1.-smoothstep(rad-.12,rad+.12,d))*step(vH,alt);float media=max(0.,1.-vH)*.42;cob=mix(cob,media,smoothstep(.7,2.2,px));
        diffuseColor.a=cob*(vPelo>.3?1.:0.)*(1.-vH*.35);if(diffuseColor.a<.03)discard;diffuseColor.rgb*=(.55+.48*vH)*(.82+.36*r.x);}`);
    };
    const f = new THREE.SkinnedMesh(g, fm); f.name = 'pelo_' + o.name; f.bind(o.skeleton, o.bindMatrix); f.frustumCulled = false; f.receiveShadow = true; f.renderOrder = 2; nuevas.push([o, f]); mats.push(fm);
  });
  for (const [o, f] of nuevas) { f.position.copy(o.position); f.quaternion.copy(o.quaternion); f.scale.copy(o.scale); o.parent.add(f); }
  return { mallas: nuevas.map(n => n[1]), total: capas, capas(n) { for (const [, f] of nuevas) { f.geometry.instanceCount = n; f.visible = n > 0; } } };
}
