// Lo que comparte cualquier travesura del parque: el rincón de la abuela, los patos como sospechosos y el viento que levanta los olores.
import * as THREE from 'three';
import { EnJardin, V, AB as AJ, RA, JARDIN, clamp, suave, ang } from './sabana.js';
import { silla } from './cosas.js';
// el rincón es el mismo del jardín, corrido hasta un claro del parque: así las tomas ya probadas sirven igual
export const O = V(-8.7, 0, 46.4), P = (x, z, y = 0) => V(x + O.x, y, z + O.z), AB = P(AJ.x, AJ.z), PATOS = V(2.35, 0, 59.25);
const MANTA = P(3.66, 5.72);
export const PARQUE = {
  milo: PATOS, cama: '', cerca: 1.35, ini: [3.34 + O.x, 6.42 + O.z, .80], ty: [P(.35, 5.95), 1.9], p: { lucia: [P(-.10, 3.95), .5, .30, .55], mateo: [P(5.30, 7.05), -2.0, -.30, -.45] },
  s: {
    subebaja: { o: V(-6.9, 0, 58.35), f: .0, c: [[-5.7, 59.0], [-6.9, 59.05], [-8.1, 59.0]], ry: 0, ruta: [[-5.2, 54.6], [-5.6, 55.8], [-6.3, 57.1], [-6.9, 58.35]] },
    farol: { o: V(-1.42, 0, 54.55), f: .98, c: [[-1.05, 53.55], [-.62, 54.35], [-.95, 55.45]], ry: 1.2, ruta: [[-4.3, 53.2], [-3.3, 53.9], [-2.4, 54.2], [-1.42, 54.55]] },
    estanque: { o: V(4.62, 0, 59.9), f: 1.62, c: [[5.45, 58.8], [5.5, 59.9], [5.4, 61.0]], ry: 1.5, ruta: [[.9, 57.9], [2.2, 58.4], [3.5, 59.2], [4.62, 59.9]] }
  }
};
function manta() { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#fbf0da'; x.fillRect(0, 0, 256, 256); x.fillStyle = 'rgba(200,58,46,.55)'; for (let i = 0; i < 4; i++) { x.fillRect(i * 64, 0, 32, 256); x.fillRect(0, i * 64, 256, 32); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 2); t.anisotropy = 4; const g = new THREE.PlaneGeometry(1.25, 1.05, 30, 26); g.rotateX(-Math.PI / 2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = p.getX(i), b = p.getZ(i), e = Math.max(Math.abs(a) / .625, Math.abs(b) / .525); p.setY(i, .052 + .010 * Math.sin(a * 9 + b * 4) * Math.sin(b * 8) - .040 * Math.pow(e, 9)); } g.computeVertexNormals(); const o = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: t, roughness: .95, side: THREE.DoubleSide })); o.receiveShadow = true; return o; }
export class EnParque extends EnJardin {
  get plano() { return PARQUE; }
  get donde() { return V(-11.5, 1.35, 50.4); }
  cosas() {
    const E = this.e, h = this.h, c = h.cap3, K = this.k = c.k, W = this.W; this.alt = K.alt; this.m.alt = this.b.p.alt = K.alt; this.m.enAire = this.b.p.enAire = false; for (const o of [c.lu.g, c.ma.g, c.ab, c.vela, c.car, c.cinta.e]) o.visible = false; c.co.ver(false); W.pelota.position.set(-2.4, .06, 57.8); W.vp.set(0, 0, 0);
    const si = silla(); si.position.copy(AB); si.rotation.y = RA; E.add(si); W.cajas.push({ x: AB.x, z: AB.z, w: .5, d: .5, h: .6, low: 0, r: .30 }); const r = h.ab.raiz, y = r.position.y; E.add(r); r.position.set(AB.x + Math.sin(RA) * .02, y - .02, AB.z + Math.cos(RA) * .02); r.rotation.set(0, RA, 0); r.visible = true;
    const q = manta(); q.position.copy(MANTA); q.rotation.y = .5; E.add(q); this.fu.forEach((f, i) => { if (i) { f.r = 1.05; f.alto = true; } }); this.pat = c.pat; this.mama = c.mama; this.mama.nada = false; K.viento = -2.2; this.suyo(E, K);
  }
  tierras() { for (const f of this.fu) f.k = 0; }
  // --- los patos: pasean juntos por la orilla y se apartan de Milo
  nido(p = PATOS, r = .42, mira = null) { this.pn = { p, r, mira }; }
  ponPatos(p = PATOS, r, mira) { this.nido(p, r, mira); const L = [this.mama, ...this.pat]; L.forEach((q, i) => { const a = i * 1.256; q.pos.set(p.x + (i ? Math.cos(a) * this.pn.r : 0), 0, p.z + (i ? Math.sin(a) * this.pn.r : 0)); q.nada = false; q.v.set(0, 0, 0); q.salto = 0; }); }
  patos(dt, t) {
    const { p, r, mira } = this.pn, m = this.m.pos; [this.mama, ...this.pat].forEach((q, i) => {
      const a = i * 1.256 + Math.sin(t * .21) * .8, x = mira ? mira(i).x : p.x + (i ? Math.cos(a) * r * (1 + .25 * Math.sin(t * .4 + i * 2)) : Math.sin(t * .3) * .12), z = mira ? mira(i).z : p.z + (i ? Math.sin(a) * r * (1 + .25 * Math.cos(t * .5 + i)) : Math.cos(t * .25) * .12); let fx = (x - q.pos.x) * 1.5, fz = (z - q.pos.z) * 1.5; const dx = q.pos.x - m.x, dz = q.pos.z - m.z, d = Math.hypot(dx, dz) || .01; if (d < .62 && !mira) { fx += dx / d * (.62 - d) * 9; fz += dz / d * (.62 - d) * 9; }
      const l = Math.hypot(fx, fz), v = mira ? 1.2 : .55 + (d < .62 ? .6 : 0); if (l > v) { fx *= v / l; fz *= v / l; } q.v.x += (fx - q.v.x) * Math.min(1, dt * 5); q.v.z += (fz - q.v.z) * Math.min(1, dt * 5); q.pos.x += q.v.x * dt; q.pos.z += q.v.z * dt; if (mira && Math.hypot(q.v.x, q.v.z) < .06) { const w = mira(i).r; q.rumbo += ang(w - q.rumbo) * Math.min(1, dt * 5); } q.salto_ = Math.max(0, (q.salto_ || 0) - dt); q.salto = Math.sin(Math.PI * q.salto_ / .25) * .07; q.dibuja(dt, this.alt(q.pos.x, q.pos.z));
    }); this.cua_ = (this.cua_ ?? 3) - dt; if (this.cua_ < 0) { this.cua_ = 5 + Math.random() * 5; if (Math.hypot(p.x - m.x, p.z - m.z) < 7) this.son.cua(p, Math.random() < .6); }
  }
  cuac() { [this.mama, ...this.pat].forEach((q, i) => { q.salto_ = .25; }); this.son.cua(this.mama.pos, false); this.son.cua(this.pat[0].pos, true); }
  dicho(k) { if (k !== 'milo') return super.dicho(k); return { voz: 'Mamá pata', dice: '¡Cua, cua! (Nadábamos. Los seis.)', otra: '¡Cua! (Ya te dijimos: nadábamos.)', no: '¡Cuaaa! (¡Si no te llegamos ni a la oreja!)', nota: 'nadaban', lugar: 'el estanque' }; }
  alLadrar() { const a = Object.keys(this.oido || {}).length, p = this.h.paso, d = Math.hypot(this.m.pos.x - this.pn.p.x, this.m.pos.z - this.pn.p.z); super.alLadrar(); void a; if (/^f-caso(-acusa)?$/.test(p) && !this.esc && d < 1.5) this.cuac(); }
  // --- el viento: sopla por rachas, dobla los rastros y levanta los olores
  viento(dt, t) { const K = this.k, r = this.rf = Math.pow(Math.max(0, Math.sin(t * .62)), 2.5); if (!this.manda) { K.fuerza += (.30 + .55 * r - K.fuerza) * Math.min(1, dt * 3); K.viento += Math.sin(t * .13) * .08 * dt; } }
  olor(Q, C, N, t) {
    this.guiado = false; super.olor(Q, C, N, t); const F = this.fu.filter(f => !f.no && !this.hall.has(f.id)); if (!F.length) return; const K = this.k, vx = Math.sin(K.viento), vz = Math.cos(K.viento), r = this.rf || 0;
    for (let i = 0; i < N; i++) { if (i % 6 === 3 && this.guiado) continue; const f = F[i % F.length], h2 = (i * .7548) % 1, a = f.alto ? 1 - (f.k || 0) : 0, j = i * 3, s = (i % 5 ? .16 + .60 * h2 : .10) * r; if (!(i % 5) && a) Q[j + 1] += .50 * a + .05 * Math.sin(t * 2 + i); Q[j] += vx * s; Q[j + 2] += vz * s; Q[j + 1] += this.alt(clamp(Q[j], -12.9, 12.9), clamp(Q[j + 2], 48.1, 71.9)) * .9; }
  }
  // primero hocico arriba, para atrapar el olor que anda en el aire; después, abajo
  listoPara(f, dt) { if (!f.alto || f.k >= 1) return true; const m = this.m; if (m.quiere.arriba && m.vel < .15) { f.k = Math.min(1, (f.k || 0) + dt / 1.3); if ((this.tc = (this.tc || 0) - dt) < 0) { this.tc = .30; this.son.olfateo(); } if (f.k >= 1) this.son.clic(2); } return false; }
  // lo que flota se ve sin bajar el hocico
  get nMin() { if (this.h.paso !== 'f-caso' || this.esc) return 0; let d = 9; for (const f of this.fu) if (f.alto && !f.no && !this.hall.has(f.id)) d = Math.min(d, Math.hypot(f.o.x - this.m.pos.x, f.o.z - this.m.pos.z)); return .75 * clamp((3.6 - d) / 1.2); }
  avisa(f) { return f.alto && !(f.k >= 1) ? f.k > .05 ? '¡Eso! Ya lo atrapas…' : 'El viento levantó el olor. Hocico [arriba]' : ''; }
  actualizar(dt, t) { this.viento(dt, t); super.actualizar(dt, t); this.patos(dt, t); }
  entra() { super.entra(); this.son.tema = 'parque'; this.ponPatos(); this.manda = false; }
  encarga() { this.di(this.caso.nivel === 3 ? `¿Tú viste algo, Milo? Averigua quién fue. Y ojo: si en un recuerdo no pasa ${this.H.obj}, es de otro rato.` : '¿Tú viste algo, Milo? Pregúntales a todos, huele bien y dime quién miente.', this.caso.nivel === 3 ? 5.2 : 4); }
  empieza(dt, T) {
    const h = this.h, m = this.m, una = k => this.una(k), D = this.donde; h.bloqueo = true; h.pista(''); h.objetivo(''); m.jadeo = 0; this.duerme(true); const dz = T < 3.7; m.forzado = T < 4.1; m.quiere.agachar = T < 4.1 ? 1 : 0; m.duerme = dz; if (!dz && T < 4) m.cierraOjos = 0; m.alegria = dz ? .05 : .5; if (h.ocio) h.ocio.zz = dz;
    if (T > .5 && una('t')) h.titulo('¿Quién fue?', this.H.titulo); if (T > 1.2 && una('r')) this.son.suspiro(); if (T > 3.7 && una('a')) { h.cola = []; this.son.voz(5, 1.35); this.son.golpe(.8); m.siente('alerta', 1.6); this.di(this.txt.grito, 3.6); Object.assign(h.quiereP, { b: -.35, a: -.9, bz: .2 }); } if (T > 4.3 && T < 7.6) h.mirada = D; m.mirar = T > 3.8 && T < 7.7 ? D : null;
    if (T > 7.5 && una('b')) { Object.assign(h.quiereP, { b: 0, a: 0, bz: 0 }); this.di(this.txt.sospecha, 2.6); } if (T > 8.4 && una('b2')) this.cuac(); if (T > 7.5 && T < 10.6) m.mirar = V(PATOS.x, .2, PATOS.z); if (T > 10.4 && una('c')) { m.siente('tierno', 2.5); this.encarga(); } m.ladeaM = T > 10.6 && T < 13 ? .28 : 0; if (T > 13.6) { m.ladeaM = 0; m.mirar = null; h.bloqueo = false; this.son.capa = 1; this.ir('f-caso'); }
  }
  encuadre(foto) { const v = foto || innerWidth < innerHeight, p = this.h.paso, T = this.t, F = (a, b) => ({ fijo: V(...a), ve: V(...b) }); if (this.esc) return super.encuadre(foto); if (p === 'f-caso0' && T > 7.5 && T < 10.3) return v ? F([.55, .62, 57.6], [2.5, .22, 59.4]) : F([.75, .50, 57.8], [2.5, .18, 59.3]); const q = super.encuadre(foto); if (q) { q.fijo.add(O); q.ve.add(O); } return q; }
  repite() { this.m.enAire = false; this.m.voltea = 0; this.m.pos.y = 0; super.repite(); }
}
