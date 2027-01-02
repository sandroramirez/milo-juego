// Lucía y Mateo: cuerpos con huesos, movidos por código con posturas que se mezclan.
import * as THREE from 'three';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), hacia = (v, m, k, dt) => v + (m - v) * (1 - Math.exp(-k * dt)), clamp = (v, a, b) => Math.min(b, Math.max(a, v)), ang = a => Math.atan2(Math.sin(a), Math.cos(a));
// ángulos: + en x inclina hacia delante; brazos: a = adelante/arriba, o = abre
const POSES = {
  parado: { y: 0, ml: 0, mr: 0, pl: 0, pr: 0, bl: .05, br: .05, ol: .12, or: .12, al: .18, ar: .18, t: 0, c: 0 },
  sentado: { y: -.155, ml: 1.45, mr: 1.45, pl: -1.35, pr: -1.35, bl: .42, br: .42, ol: .10, or: .10, al: .75, ar: .75, t: .05, c: .12 },
  triste: { y: -.155, ml: 1.45, mr: 1.45, pl: -1.35, pr: -1.35, bl: .75, br: .75, ol: -.05, or: -.05, al: 1.35, ar: 1.35, t: .22, c: .34 },
  celebra: { y: 0, ml: 0, mr: 0, pl: 0, pr: 0, bl: 2.75, br: 2.75, ol: .35, or: .35, al: .25, ar: .25, t: -.05, c: -.18 },
  choca: { y: 0, ml: 0, mr: 0, pl: 0, pr: 0, bl: .05, br: 1.95, ol: .12, or: -.10, al: .2, ar: .30, t: .05, c: 0 },
  sujeta: { y: 0, ml: 0, mr: 0, pl: 0, pr: 0, bl: 1.25, br: 1.45, ol: .02, or: .02, al: .85, ar: .85, t: -.06, c: -.42 },
  senora: { y: 0, ml: 0, mr: 0, pl: 0, pr: 0, bl: .35, br: 1.15, ol: .16, or: .02, al: 1.35, ar: 1.05, t: .20, c: -.06 }, // imita a la abuela: bolso al brazo y dedito
  come: { y: 0, ml: 0, mr: 0, pl: 0, pr: 0, bl: .05, br: 1.32, ol: .14, or: -.22, al: .25, ar: 1.62, t: .03, c: .06 },
  muestra: { y: 0, ml: 0, mr: 0, pl: 0, pr: 0, bl: .95, br: .95, ol: .24, or: .24, al: .35, ar: .35, t: -.03, c: 0 },
  vuela: { y: 0, ml: .30, mr: -.10, pl: -.55, pr: -.35, bl: .25, br: .25, ol: 1.45, or: 1.45, al: .12, ar: .12, t: .06, c: -.16 },
  cuerda: { y: 0, ml: .10, mr: -.10, pl: -.08, pr: -.08, bl: .55, br: .55, ol: .20, or: .20, al: 1.05, ar: 1.05, t: 0, c: 0 },
  apagado: { y: -.01, ml: .05, mr: .05, pl: -.12, pr: -.12, bl: .62, br: .62, ol: .05, or: .05, al: .05, ar: .05, t: .62, c: .50 },
  cuclillas: { y: -.255, ml: 2.05, mr: 2.05, pl: -2.15, pr: -2.15, bl: 1.05, br: 1.25, ol: .12, or: .02, al: .35, ar: .10, t: .26, c: .20 },
  puntas: { y: -.01, ml: -.12, mr: -.12, pl: 0, pr: 0, bl: 1.35, br: 1.35, ol: .06, or: .06, al: .05, ar: .05, t: 1.02, c: .25 },
  flamenco: { y: 0, ml: 0, mr: 1.05, pl: 0, pr: -1.85, bl: .15, br: .15, ol: 1.15, or: 1.15, al: .15, ar: .15, t: 0, c: 0 },
  telefono: { y: 0, ml: 0, mr: 0, pl: 0, pr: 0, bl: .10, br: 1.35, ol: .14, or: .42, al: .30, ar: 2.15, t: 0, c: 0 },
  mano: { y: -.155, ml: 1.45, mr: 1.45, pl: -1.35, pr: -1.35, bl: .35, br: .80, ol: .1, or: .0, al: .5, ar: .05, t: .32, c: .30 }
};
import { Cara, viste } from './gente.js';
export class Nino {
  constructor(raiz, nombre, sombra) {
    this.g = raiz; this.n = nombre; this.h = {}; raiz.traverse(o => { if (!o.isMesh) this.h[o.name.replace(nombre + '_', '')] = o; }); viste(raiz); this.rostro = new Cara(raiz); this.rep = this.h.cadera.position.y; this.pose = { ...POSES.sentado }; this.meta = 'triste'; this.pos = raiz.position; this.rumbo = 0; this.ruta = []; this.vel = 0; this.fase = 0; this.t = Math.random() * 9; this.pis = 0; this.cara('triste');
    const s = this.som = new THREE.Mesh(new THREE.PlaneGeometry(.62, .62), new THREE.MeshBasicMaterial({ map: sombra, transparent: true, depthWrite: false, opacity: .55 })); s.rotation.x = -Math.PI / 2; s.position.y = .018; raiz.add(s);
  }
  cara(q) { this.animo = q; this.rostro.pone(q); }
  ir(p, vel = 1.1, fin = null) { this.ruta = p.map(q => q.isVector3 ? q : V(q[0], 0, q[1])); this.velMax = vel; this.fin = fin; this.meta = 'parado'; }
  actualizar(dt, alt) {
    this.t += dt; const t = this.t, m = this.ruta[0]; let obj = 0;
    if (m) { const dx = m.x - this.pos.x, dz = m.z - this.pos.z, d = Math.hypot(dx, dz), a = ang(Math.atan2(dx, dz) - this.rumbo); this.rumbo += clamp(a * 7, -6, 6) * dt; obj = this.velMax * clamp(1.2 - Math.abs(a), .1, 1); if (d < (this.ruta.length > 1 ? .35 : .10)) { this.ruta.shift(); if (!this.ruta.length) { const f = this.fin; this.fin = null; f?.(); } } }
    else if (this.encara) { const a = ang(Math.atan2(this.encara.x - this.pos.x, this.encara.z - this.pos.z) - this.rumbo); this.rumbo += clamp(a * 5, -4, 4) * dt; }
    this.vel = hacia(this.vel, obj, 7, dt); this.pos.x += Math.sin(this.rumbo) * this.vel * dt; this.pos.z += Math.cos(this.rumbo) * this.vel * dt; this.pos.y = alt(this.pos.x, this.pos.z) + (this.sube || 0); this.g.rotation.y = this.rumbo;
    const P = this.pose, Q = POSES[this.meta]; for (const k in P) if (!this.mando || !/^(y|m[lr]|p[lr])$/.test(k)) P[k] = hacia(P[k], Q[k], 6, dt); const and = clamp(this.vel / .5, 0, 1), cor = clamp((this.vel - 1.2) / 1.2, 0, 1); this.fase += dt * (4.6 + this.vel * 2.7) * and; const s = Math.sin(this.fase), c = Math.cos(this.fase), am = (.42 + .38 * cor) * and, H = this.h;
    const fe = this.meta === 'celebra' ? Math.abs(Math.sin(t * 7)) : 0, res = Math.sin(t * 1.9) * .012; H.cadera.position.y = this.rep + P.y + Math.abs(c) * .03 * and + fe * .055; this.som.material.opacity = .55 - fe * .2;
    H.musloL.rotation.x = -P.ml - s * am + fe * .12; H.musloR.rotation.x = -P.mr + s * am + fe * .12; H.piernaL.rotation.x = -P.pl + Math.max(0, c) * am * 1.5; H.piernaR.rotation.x = -P.pr + Math.max(0, -c) * am * 1.5;
    H.torso.rotation.set(P.t + res + cor * .16, s * .10 * and, Math.sin(t * 1.1) * .015); H.brazoL.rotation.set(-P.bl + s * am * 1.0 + fe * .2, 0, P.ol); H.brazoR.rotation.set(-P.br - s * am * 1.0 - fe * .2, 0, -P.or); H.anteL.rotation.x = -P.al - cor * 1.0; H.anteR.rotation.x = -P.ar - cor * 1.0;
    let cy = Math.sin(t * .4) * .12, cp = P.c; if (this.mira) { const l = this.g.worldToLocal(V().copy(this.mira)); cy = clamp(Math.atan2(l.x, l.z), -1.1, 1.1); cp = clamp(Math.atan2(.98 + P.y - l.y, Math.hypot(l.x, l.z)), -.75, .7) - P.t; } this.cy = hacia(this.cy || 0, cy, 5, dt); this.cp = hacia(this.cp || 0, cp, 5, dt); H.cabeza.rotation.set(this.cp + (this.habla > 0 ? Math.sin(t * 11) * .035 : 0), this.cy, this.habla > 0 ? Math.sin(t * 5) * .05 : Math.sin(t * .7) * .03, 'YXZ'); this.habla = (this.habla || 0) - dt;
    this.rostro.actualizar(dt, this.habla > 0);
  }
}
// Patitos: huyen de los perros, se buscan entre ellos y nadan con su mamá
export class Pato {
  constructor(raiz, nombre, esc = 1) { this.g = raiz; this.h = {}; raiz.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; else this.h[o.name.replace(/^.*?_/, '').replace(/_\d+$/, '')] = o; }); this.esc = esc; raiz.scale.setScalar(esc); this.pos = raiz.position; this.v = V(); this.rumbo = Math.random() * 6; this.t = Math.random() * 9; this.nada = false; void nombre; }
  dibuja(dt, y) { this.t += dt; const vel = Math.hypot(this.v.x, this.v.z), t = this.t; if (vel > .04) this.rumbo += clamp(ang(Math.atan2(this.v.x, this.v.z) - this.rumbo) * 9, -9, 9) * dt; const pr = clamp(vel / .8, 0, 1); this.pos.y = y + (this.nada ? Math.sin(t * 2.2) * .006 : Math.abs(Math.sin(t * 15)) * .018 * pr) + (this.salto || 0); this.g.rotation.set(0, this.rumbo, this.nada ? 0 : Math.sin(t * 15) * .16 * pr); const a = this.nada ? .06 : pr * pr * (.5 + .5 * Math.sin(t * 34)); if (this.h.alaL) { this.h.alaL.rotation.z = a * 1.3; this.h.alaR.rotation.z = -a * 1.3; } if (this.h.cabeza) this.h.cabeza.rotation.set(Math.sin(t * 3) * .08, Math.sin(t * .9) * .4 * (1 - pr), 0); }
}
