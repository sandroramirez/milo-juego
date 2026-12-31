// Lo que los perros dejan al pasar: pasto y flores que se apartan y vuelven despacio, pétalos, pelitos y briznas.
import * as THREE from 'three';
import { U } from './mundo.js';
const N = 128, S = 9, CEL = S / N, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), V = () => new THREE.Vector3();
const dat = new Uint8Array(N * N * 4); for (let i = 0; i < N * N; i++) dat[i * 4] = dat[i * 4 + 1] = 128;
const tex = new THREE.DataTexture(dat, N, N, THREE.RGBAFormat); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.minFilter = tex.magFilter = THREE.LinearFilter; tex.needsUpdate = true;
export const PISO = { huella: { value: tex }, hCentro: { value: new THREE.Vector2(0, -99) }, uSombraJ: U.uSombraJ };
// pisado(): xy hacia dónde se inclina, z cuánto está aplastado, w cuánto se mece todavía. tapaSol(): sombra del cuerpo de los perros sobre las plantas
export const PISADO = `uniform sampler2D huella;uniform vec2 hCentro;
vec4 pisado(vec2 q){vec2 e=abs(q-hCentro);if(max(e.x,e.y)>4.3)return vec4(0.);vec4 h=texture2D(huella,q/${S.toFixed(1)});return vec4(h.xy*2.-1.,h.zw);}
`, TAPASOL = `uniform vec4 uSombraJ[14];
float tapaSol(vec3 p,vec3 s){float o=0.;if(max(abs(p.x-hCentro.x),abs(p.z-hCentro.y))>4.3)return 1.;for(int i=0;i<2;i++){for(int j=0;j<5;j++){vec4 C=j==4?uSombraJ[i*7+2]:mix(uSombraJ[i*7],uSombraJ[i*7+1],float(j)/3.);vec3 d=C.xyz-p;float t=dot(d,s);if(t>0.)o=max(o,smoothstep(C.w*1.25,C.w*.70,length(d-s*t)));}}return 1.-o*.66;}
`;
class Huellas {
  constructor() { this.dx = new Float32Array(N * N); this.dz = new Float32Array(N * N); this.am = new Float32Array(N * N); this.en = new Float32Array(N * N); this.sello = new Int32Array(N * N); this.vivas = new Set(); this.f = 0; this.v = V(); this.w = V(); this.ant = new Map(); this.tFl = 0; }
  // marca un trazo entre dos puntos: ancho r, fuerza k y velocidad de quien pasa
  traza(ax, az, bx, bz, r, k, vx, vz, dt, ener) {
    const ex = bx - ax, ez = bz - az, l2 = ex * ex + ez * ez || 1e-6, i0 = Math.floor((Math.min(ax, bx) - r) / CEL), i1 = Math.ceil((Math.max(ax, bx) + r) / CEL), k0 = Math.floor((Math.min(az, bz) - r) / CEL), k1 = Math.ceil((Math.max(az, bz) + r) / CEL), sube = Math.min(1, dt * 16);
    for (let b = k0; b <= k1; b++) for (let a = i0; a <= i1; a++) {
      const x = (a + .5) * CEL, z = (b + .5) * CEL, u = clamp(((x - ax) * ex + (z - az) * ez) / l2), px = x - ax - ex * u, pz = z - az - ez * u, l = Math.hypot(px, pz); if (l >= r) continue;
      let f = 1 - l / r; f = Math.min(1, f * f * (3 - 2 * f) * 1.35) * k; const c = ((b % N + N) % N) * N + (a % N + N) % N; this.sello[c] = this.f; this.vivas.add(c); if (ener) this.en[c] = Math.max(this.en[c], f * ener); if (f <= this.am[c]) continue;
      let ux = px / (l + .012) + vx * .55, uz = pz / (l + .012) + vz * .55; const m = Math.max(1, Math.hypot(ux, uz)); this.am[c] += (f - this.am[c]) * sube; this.dx[c] += (ux / m - this.dx[c]) * sube; this.dz[c] += (uz / m - this.dz[c]) * sube;
    }
  }
  perro(p, dt, alt) {
    const K = p.c.k, v = this.v, w = this.w, piso = alt ? alt(p.pos.x, p.pos.z) : 0; if (p.enAire || p.pos.y - piso > .12 * K || !p.H.hips.wp) return; const vx = Math.sin(p.rumbo) * p.vel, vz = Math.cos(p.rumbo) * p.vel, en = clamp(Math.abs(p.vel) * .75 + (p.sacude < 1.4 ? .5 : 0) + Math.abs(p.giro) * .06);
    const echado = Math.max(p.C || 0, p.Pz || 0), g = K > 1; p.punto('hips', 0, 0, 0, v); p.punto('chest', 0, 0, g ? .10 : .05, w); this.traza(v.x, v.z, w.x, w.z, g ? .27 : .17, (g ? .42 : .74) + echado * (g ? .55 : .26), vx, vz, dt, en * (g ? .7 : 1));
    if ((p.S || 0) > .5) this.traza(v.x, v.z, v.x, v.z, g ? .22 : .12, .95, 0, 0, dt, 0);
    if (echado < .6) for (const n of ['fpawL', 'fpawR', 'hpawL', 'hpawR']) { p.punto(n, 0, 0, g ? .03 : .015, v); if (v.y - piso < .055 * (g ? 1.8 : 1)) this.traza(v.x, v.z, v.x, v.z, g ? .13 : .085, 1, vx * .5, vz * .5, dt, en); }
    p.punto('head', 0, 0, p.c.boca[2] * .8, v); if (v.y - piso < .15) this.traza(v.x, v.z, v.x, v.z, g ? .16 : .11, .75, 0, 0, dt, .25 + .2 * (p.N || 0));
  }
  actualizar(dt, perros, pelota, lugar, alt) {
    this.f++; briznas.actualizar(dt, lugar ? alt : null); for (const p of perros) this.pelitos(p, dt, !!lugar); if (!lugar) { if (!this.vivas.size) return; } else {
      PISO.hCentro.value.set(perros[0].pos.x, perros[0].pos.z); for (const p of perros) this.perro(p, dt, alt); if (pelota && pelota.position.y - (alt ? alt(pelota.position.x, pelota.position.z) : 0) < .12) { const q = pelota.position; this.traza(q.x, q.z, q.x, q.z, .10, .85, 0, 0, dt, .3); }
      this.petalos(perros, lugar, dt, alt);
    }
    const lento = Math.exp(-dt * .30), quieta = Math.exp(-dt * 1.7); for (const c of this.vivas) {
      if (this.sello[c] !== this.f) { this.am[c] = this.am[c] * lento - dt * .05; this.en[c] *= quieta; if (this.am[c] < .012) { this.am[c] = this.en[c] = this.dx[c] = this.dz[c] = 0; this.vivas.delete(c); } } else this.en[c] *= Math.exp(-dt * .8);
      const i = c * 4, a = this.am[c]; dat[i] = 128 + this.dx[c] * a * 126; dat[i + 1] = 128 + this.dz[c] * a * 126; dat[i + 2] = a * 255; dat[i + 3] = this.en[c] * 255;
    } tex.needsUpdate = true;
  }
  // al correr entre flores abiertas se sueltan algunos pétalos
  petalos(perros, lugar, dt, alt) {
    if ((this.tFl -= dt) > 0 || !lugar.fl) return; this.tFl = .09; for (const p of perros) { if (p.vel < .75 || p.enAire) continue; const g = p.c.k > 1, w = p.punto('chest', 0, 0, .05, this.w), R = g ? .24 : .16, F = U.uFuente.value; for (const f of lugar.fl) if (Math.abs(f[0] - w.x) < R && Math.abs(f[1] - w.z) < R && (f.t || 0) < this.f && U.uOnda.value - Math.hypot(f[0] - F.x, f[1] - F.y) > 1.8) { f.t = this.f + 400; const h = .2 * f[2] + (alt ? alt(f[0], f[1]) : 0); for (let i = 0; i < (Math.random() < .5 ? 1 : 2); i++) briznas.suelta(f[0], h, f[1], f[3], .015, 1, p.vel * Math.sin(p.rumbo) * .5, .55 + Math.random() * .5, p.vel * Math.cos(p.rumbo) * .5); } }
  }
  // al sacudirse vuelan pelitos y, afuera, alguna brizna
  pelitos(p, dt, fuera) {
    const D = p.c.sac.d; if (p.sacude > D * .72 || p.sacude < .14) return; p.tPel = (p.tPel || 0) - dt; if (p.tPel > 0) return; p.tPel = .035; const g = p.c.k > 1, a = Math.random() * 3.14, r = g ? .15 : .075, w = p.punto(Math.random() < .5 ? 'chest' : 'spine1', Math.cos(a) * r, Math.sin(a) * r, (Math.random() - .5) * .1, this.w), s = Math.cos(a) * (1 + Math.random()), hoja = fuera && Math.random() < .3; briznas.suelta(w.x, w.y, w.z, hoja ? [.20, .34, .07] : g ? [.42, .28, .22] : [.30, .17, .11], hoja ? .013 : .010, hoja ? .30 : .14, Math.cos(p.rumbo) * s, .7 + Math.random() * .7, -Math.sin(p.rumbo) * s);
  }
}
class Briznas {
  constructor() { this.n = 56; const g = new THREE.PlaneGeometry(1, 1, 2, 1), q = g.attributes.position; for (let i = 0; i < q.count; i++) q.setZ(i, -Math.abs(q.getX(i)) * .35); this.m = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), this.n); this.m.frustumCulled = false; this.m.setColorAt(0, new THREE.Color(1, 1, 1)); this.l = []; this.i = 0; this.o = new THREE.Object3D(); this.c = new THREE.Color(); this.vacio(); }
  vacio() { this.o.scale.setScalar(0); this.o.updateMatrix(); for (let i = 0; i < this.n; i++) this.m.setMatrixAt(i, this.o.matrix); this.m.instanceMatrix.needsUpdate = true; this.m.visible = false; }
  suelta(x, y, z, c, t, an, vx, vy, vz) { const i = this.i++ % this.n; this.l[i] = { x, y, z, vx, vy, vz, t, an, e: 0, f: Math.random() * 6.28, r: 3 + Math.random() * 4 }; this.m.setColorAt(i, this.c.setRGB(...c)); this.m.instanceColor.needsUpdate = true; this.m.visible = true; }
  actualizar(dt, alt) {
    if (!this.m.visible) return; let vivas = 0; const o = this.o; for (let i = 0; i < this.n; i++) { const b = this.l[i]; if (!b) continue; b.e += dt; const piso = (alt ? alt(b.x, b.z) : 0) + .006, k = Math.exp(-dt * 2.6); b.vx *= k; b.vz *= k; b.vy = Math.max(-.42, b.vy - dt * 2.4); if (b.y > piso) { b.x += (b.vx + Math.sin(b.e * b.r + b.f) * .16) * dt; b.z += (b.vz + Math.cos(b.e * b.r * .8 + b.f) * .16) * dt; b.y = Math.max(piso, b.y + b.vy * dt); o.rotation.set(b.f + b.e * b.r, b.f * 2 + b.e * 2, b.e * b.r * .6); } else o.rotation.set(-1.5, 0, b.f); const s = b.t * clamp((5 - b.e) * 1.2); if (b.e > 5) this.l[i] = null; else vivas++; o.position.set(b.x, b.y, b.z); o.scale.set(s, s * b.an, s); o.updateMatrix(); this.m.setMatrixAt(i, o.matrix); }
    this.m.instanceMatrix.needsUpdate = true; if (!vivas) this.vacio();
  }
}
export const briznas = new Briznas(), huellas = new Huellas();
