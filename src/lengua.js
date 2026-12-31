// Lengua que se desliza por su propio camino: sale por encima del labio, dobla y cuelga por delante del mentón, sin atravesarlo.
import * as THREE from 'three';
const MILO = [[.2860, .300], [.2835, .340], [.2795, .380], [.2765, .400], [.2690, .4115], [.2560, .4150], [.2400, .4135]], TYR = [[.5880, .495], [.5860, .540], [.5830, .580], [.5790, .602], [.5680, .617], [.5480, .621], [.5250, .618]]; // [alto, adelante]
const N = 22;
const camino = P => { const c = new THREE.CatmullRomCurve3(P.map(p => new THREE.Vector3(0, p[0], p[1])), false, 'centripetal'), C = []; for (let i = 0; i < N; i++) { const p = c.getPointAt(i / (N - 1)); C.push([p.y, p.z]); } return [C, c.getLength()]; };
export function lengua(malla, m, U, escala, menton) {
  const [O, L0] = camino(escala > 1 ? TYR : MILO), E = escala > 1 ? 2.1 : 1, gro = .0034 * (escala > 1 ? 1.95 : 1), aire = .0016 * E, p0 = L0 / (N - 1);
  // contorno del mentón en el centro: la lengua pasa siempre por fuera, a un grosor de distancia
  let C = O.map(c => [...c]); if (menton) { const q = menton.geometry.attributes.position, V = []; for (let i = 0; i < q.count; i++) if (Math.abs(q.getX(i)) < .0085 * E && q.getZ(i) > O[3][1]) V.push([q.getY(i), q.getZ(i)]);
    let zf = -9, yf = 0; for (const [y, z] of V) if (z > zf) { zf = z; yf = y; } const r = gro + aire;
    for (let v = 0; v < 6; v++) { C = C.map(([y, z], i) => { if (i < 3) return [y, z]; for (const [a, b] of V) { const dy = y - a, dz = z - b, d = Math.hypot(dy, dz); if (z > zf - .006 * E && y < yf + .004 * E) { if (Math.abs(dy) < r && z < b + r) z = b + r; } else if (Math.abs(dz) < r * .8 && y < a + r && a - y < .012 * E) y = a + r; else if (d < r) { y += dy / (d || 1) * (r - d); z += dz / (d || 1) * (r - d); } } return [y, z]; }); C = C.map((c, i) => i < 3 || i > N - 2 ? c : [(C[i - 1][0] + c[0] * 2 + C[i + 1][0]) / 4, (C[i - 1][1] + c[1] * 2 + C[i + 1][1]) / 4]); } }
  const [C2, L] = camino(C); C = C2; const paso = L / (N - 1), g = malla.geometry, p = g.attributes.position, a = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) { const y = p.getY(i), z = p.getZ(i); let b = 9; for (let k = 0; k < N - 1; k++) { const [y0, z0] = O[k], [y1, z1] = O[k + 1], ty = (y1 - y0) / p0, tz = (z1 - z0) / p0; let u = (y - y0) * ty + (z - z0) * tz; u = Math.min(k === N - 2 ? 1 : p0, Math.max(k === 0 ? -1 : 0, u)); const dy = y - y0 - ty * u, dz = z - z0 - tz * u, d = Math.hypot(dy, dz); if (d < b) { b = d; a[i * 2] = (k * p0 + u) * L / L0; a[i * 2 + 1] = dy * tz - dz * ty; } } }
  g.setAttribute('lg', new THREE.BufferAttribute(a, 2)); const f = v => v.toFixed(5);
  m.onBeforeCompile = s => { s.uniforms.uLengua = U.uLengua; s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
attribute vec2 lg;uniform float uLengua;const vec2 LC[${N}]=vec2[${N}](${C.map(c => `vec2(${f(c[0])},${f(c[1])})`).join(',')});
vec2 lenT(float s){int k=int(clamp(floor(s/${f(paso)}),0.,${N - 2}.));return normalize(LC[k+1]-LC[k]);}
vec2 lenP(float s){float q=clamp(floor(s/${f(paso)}),0.,${N - 2}.);int k=int(q);return LC[k]+normalize(LC[k+1]-LC[k])*(s-q*${f(paso)});}`)
    .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
float lsS=lg.x-(1.-uLengua)*${f(L * .62)};vec2 lt0=lenT(lg.x),lt1=lenT(lsS);objectNormal=vec3(normal.x,lt1*dot(normal.yz,lt0)+vec2(lt1.y,-lt1.x)*dot(normal.yz,vec2(lt0.y,-lt0.x)));`)
    .replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed=vec3(position.x*(.88+.12*uLengua),lenP(lsS)+vec2(lt1.y,-lt1.x)*lg.y);'); };
  m.customProgramCacheKey = () => 'lengua' + escala;
}
