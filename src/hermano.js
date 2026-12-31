// El hermano de Milo: mismo esqueleto, otro cuerpo y su propia voluntad.
import * as THREE from 'three';
import { Milo, angulo } from './milo.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), hacia = (v, m, k, dt) => v + (m - v) * (1 - Math.exp(-k * dt)), clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const FORMA = { k: 2.45, sentar: .270, agachar: .215, cab: .60, atras: .10, pieS: .215, corvS: 1.12, anchoS: .035, ojosY: .62, boca: [0, -.035, .165], nariz: [0, -.055, .205], sac: { d: 1.9, w: 31 }, oreja: .16, orejaG: 1, paso: { z: 1.10, v: 1.35, k: 190, p: .80, a: .85, b: 1.3 }, cuelloC: [1.02, .42, -1.18], olerN: [1.25, .62, .98], cola: 1.15, reposo: -.05, panzaY: .112, craneo: [[0, .085, .030], [0, .070, .100], [.085, .005, .040], [-.085, .005, .040], [0, -.055, .205], [0, -.090, .100]] };
export class Hermano {
  constructor(gltf, mundo, son) {
    const nuevo = !(gltf instanceof Milo); this.p = nuevo ? new Milo(gltf, FORMA) : gltf; this.radio = this.p.c.k > 1 ? .17 : .09; this.mundo = mundo; this.son = son; this.ruta = []; this.velMax = 1; this.llego = null; this.mirarA = null; if (nuevo) this.p.alegria = .1; if (nuevo) this.p.alPisar = v => son.pata(v * .7, this.p.pos, true); this._e = {};
  }
  get pos() { return this.p.pos; }
  // camina por los puntos dados y avisa al llegar
  ir(puntos, vel = 1, fin = null) { this.ruta = puntos.map(p => p.isVector3 ? p : V(p[0], 0, p[1])); this.velMax = vel; this.llego = fin; this.postura(); this.p.duerme = false; this.p.cierraOjos = 0; }
  para() { this.ruta = []; this.llego = null; }
  postura(o = {}) { const p = this.p; Object.assign(p.quiere, { agachar: 0, arriba: 0, abajo: 0, pata: 0 }, o.q || {}); p.quiereJuego = o.juego || 0; p.quierePanza = o.panza || 0; p.quiereCavar = o.cava || 0; p.siempreSentado = !!o.sentado; p.duerme = !!o.duerme; p.cierraOjos = o.duerme ? 1 : 0; }
  ladra() { this.p.ladrar(); this.son.ladrido(1, this.p.pos, this.p.c.k > 1); this.alLadrar?.(); }
  actualizar(dt, t, milo) {
    const p = this.p, m = this.ruta[0]; let obj = 0, giro = 0;
    if (m) {
      const dx = m.x - p.pos.x, dz = m.z - p.pos.z, d = Math.hypot(dx, dz), a = angulo(Math.atan2(dx, dz) - p.rumbo); giro = clamp(a * 6, -4, 4); obj = this.velMax * clamp(1.25 - Math.abs(a) * .9, .06, 1) * (this.ruta.length === 1 ? clamp(d / .7 + .15, .2, 1) : 1);
      if (d < (this.ruta.length > 1 ? .45 : .14)) { this.ruta.shift(); if (!this.ruta.length) { const f = this.llego; this.llego = null; f?.(); } }
    } else if (this.encara) { const a = angulo(Math.atan2(this.encara.x - p.pos.x, this.encara.z - p.pos.z) - p.rumbo); giro = Math.abs(a) > .12 ? clamp(a * 4, -2.6, 2.6) : 0; }
    if (p.S > .3 || p.Pz > .3 || p.duerme) giro = 0;
    // antes de arrancar se echa atrás un instante, como quien toma impulso
    if (m && p.vel < .04 && obj > .12 && !this.listo) { this.tPrep = (this.tPrep || 0) + dt; p.prepara = 1; if (this.tPrep > .20) { this.listo = true; } else obj = 0; } else { p.prepara = 0; this.tPrep = 0; if (!m) this.listo = false; }
    p.vel = hacia(p.vel, obj, obj > p.vel ? 3.6 : 7, dt); if (p.vel < .01) p.vel = 0; p.giro = hacia(p.giro, giro, 10, dt); p.rumbo += p.giro * dt; p.pos.x += Math.sin(p.rumbo) * p.vel * dt; p.pos.z += Math.cos(p.rumbo) * p.vel * dt;
    if (!p.duerme && !this.libreDeChoque) { const e = this.mundo.choque(p.pos.x, p.pos.z, this.radio, this.p.c.k > 1 ? .9 : .3, false, this._e, undefined, p.pos); p.pos.x += e.x; p.pos.z += e.z; }
    p.mirar = p.duerme || p.N > .4 ? null : this.mirarA === 'milo' ? milo.punto('head', 0, 0, .05, this._v ||= V()) : this.mirarA; p.actualizar(dt, t);
    if (p.duerme) { this.tr = (this.tr || 0) - dt; if (this.tr < 0) { this.tr = 3.1; this.son.ronquido(p.pos); } }
  }
}
