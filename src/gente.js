// La cara de cada persona: sonrisa, pena, parpadeo, mirada y boca que se mueve al hablar.
import { detalla } from './humanos.js';
const hacia = (v, m, k, dt) => v + (m - v) * (1 - Math.exp(-k * dt));
const ANIMO = { normal: { sonrie: .30, triste: 0, ojo: 0 }, seria: { sonrie: 0, triste: .12, ojo: .16 }, triste: { sonrie: 0, triste: 1, ojo: .12 }, feliz: { sonrie: 1, triste: 0, ojo: .04 } };
const TIPO = { gente_piel: 'piel', gente_ropa: 'tejido', gente_pelo: 'cabello' };
export function viste(raiz, brillo = .5) {
  raiz.traverse(o => { if (!o.isMesh) return; o.frustumCulled = false; o.castShadow = o.receiveShadow = true; const m = o.material, t = TIPO[m.name.replace(/\.\d+$/, '')]; m.envMapIntensity = /ojo/.test(m.name) ? 1.1 : brillo; for (const x of [m.map, m.normalMap]) if (x) x.anisotropy = 4; if (/lentes|pestL|pestR|cejas|dientes|ojo/.test(o.name)) o.castShadow = false; if (t) detalla(m, t); });
}
export class Cara {
  constructor(raiz) {
    this.m = []; this.parp = []; this.ojo = []; raiz.traverse(o => { if (o.morphTargetDictionary) this.m.push(o); else if (o.isBone && /parp[LR]$/.test(o.name)) this.parp.push(o); else if (o.isBone && /ojo[LR]$/.test(o.name)) this.ojo.push(o); });
    this.v = { sonrie: 0, triste: 0, abre: 0, ojo: 0 }; this.t = Math.random() * 9; this.cierra = 2; this.salto = 1; this.mx = this.my = this.ox = this.oy = 0; this.pone('normal'); this.actualizar(9);
  }
  pone(q) { this.meta = ANIMO[q] || ANIMO.normal; }
  actualizar(dt, habla = false) {
    this.t += dt; const v = this.v, q = this.meta, t = this.t; for (const k of ['sonrie', 'triste', 'ojo']) v[k] = hacia(v[k], q[k], 5, dt);
    v.abre = hacia(v.abre, habla ? Math.max(0, .34 + .30 * Math.sin(t * 13) + .22 * Math.sin(t * 7.7 + 1)) : q === ANIMO.feliz ? .22 : 0, 18, dt);
    this.cierra -= dt; if (this.cierra < -.16) this.cierra = 2 + Math.random() * 3.2; const p = this.cierra < 0 ? Math.sin(-this.cierra / .16 * Math.PI) : 0;
    this.salto -= dt; if (this.salto < 0) { this.salto = .6 + Math.random() * 2; this.mx = (Math.random() - .5) * .16; this.my = (Math.random() - .5) * .07; } this.ox = hacia(this.ox, this.mx, 22, dt); this.oy = hacia(this.oy, this.my, 22, dt);
    for (const o of this.m) for (const k of ['sonrie', 'triste', 'abre']) { const i = o.morphTargetDictionary[k]; if (i !== undefined) o.morphTargetInfluences[i] = v[k]; }
    for (const o of this.parp) o.rotation.x = Math.max(v.ojo, p) * 1.04; for (const o of this.ojo) o.rotation.set(this.oy, this.ox, 0);
  }
}
