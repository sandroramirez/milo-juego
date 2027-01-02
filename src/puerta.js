// La puerta abierta: Milo de verdad se escapa en cuanto ve una abierta. Aquí, al que descubres sale corriendo, y hay que atraparlo.
import * as THREE from 'three';
import { EnJardin, V, JARDIN, clamp, suave, ang } from './sabana.js';
import { encarna } from './recuerdo.js';
import { NOMBRE, ACTOS } from './casos.js';
const GANCHO = V(2.50, 1.02, 2.76), ABIERTA = -1.85, ST = (color, roughness = .6, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
const PLANO = { ...JARDIN, s: { ...JARDIN.s, puerta: { ...JARDIN.s.puerta, c: [[1.42, 3.05], [1.95, 2.98], [2.75, 3.05]] } } };
// por dónde corre: la fuente y después el árbol
const PISTA = [{ x: 1.15, z: 7.7, r: 1.27 }, { x: -2.5, z: 6.6, r: 1.02 }], TYF = [V(4.28, 0, 6.28), -.62];
// llave antigua, grande, con cinta roja. El origen está en el centro del ojo
export function llave(mat) {
  const G = new THREE.Group(), or = mat || ST(0xe0ab45, .26, 1), ro = mat || new THREE.MeshStandardMaterial({ color: 0xc8322b, roughness: .8, side: THREE.DoubleSide }), pon = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = !mat; G.add(o); return o; };
  for (const a of [0, 2.094, -2.094]) pon(new THREE.TorusGeometry(.024, .0078, 12, 30), or, Math.sin(a) * .026, .004 + Math.cos(a) * .026, 0); pon(new THREE.CylinderGeometry(.0085, .0095, .155, 16), or, 0, -.112, 0); for (const y of [-.042, -.056]) pon(new THREE.CylinderGeometry(.0155, .0155, .007, 20), or, 0, y, 0); pon(new THREE.SphereGeometry(.0115, 16, 12), or, 0, -.190, 0);
  for (const [y, w] of [[-.140, .040], [-.158, .030], [-.176, .042]]) pon(new THREE.BoxGeometry(w, .0115, .011), or, w / 2 + .004, y, 0);
  const c = G.cinta = new THREE.Group(); for (const s of [-1, 1]) { const g = new THREE.Shape(); g.moveTo(0, 0); g.bezierCurveTo(s * .018, .034, s * .066, .036, s * .060, .004); g.bezierCurveTo(s * .060, -.022, s * .020, -.014, 0, 0); const q = new THREE.Mesh(new THREE.ExtrudeGeometry(g, { depth: .006, bevelEnabled: true, bevelSize: .002, bevelThickness: .003, bevelSegments: 2, curveSegments: 12 }), ro); c.add(q); const k = new THREE.Shape(); k.moveTo(0, 0); k.lineTo(s * .040, -.070); k.lineTo(s * .026, -.066); k.lineTo(s * .016, -.078); k.closePath(); c.add(new THREE.Mesh(new THREE.ExtrudeGeometry(k, { depth: .003, bevelEnabled: false }), ro)); } c.add(new THREE.Mesh(new THREE.SphereGeometry(.011, 14, 10), ro)); c.traverse(o => { o.castShadow = !mat; }); c.position.set(0, -.030, .010); G.add(c); return G;
}
// donde cuelga: una casita de madera con un gancho
function colgador() { const G = new THREE.Group(), s = new THREE.Shape(); s.moveTo(-.095, -.07); s.lineTo(.095, -.07); s.lineTo(.095, .055); s.lineTo(0, .135); s.lineTo(-.095, .055); s.closePath(); const o = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: .018, bevelEnabled: true, bevelSize: .005, bevelThickness: .005, bevelSegments: 3 }), ST(0x9a683c, .7)); o.castShadow = o.receiveShadow = true; G.add(o); const m = ST(0xe0ab45, .3, 1), g = new THREE.Mesh(new THREE.TorusGeometry(.017, .005, 10, 24, Math.PI * 1.35), m); g.rotation.set(0, Math.PI / 2, 2.4); g.position.set(0, .0, .040); G.add(g); const f = new THREE.Mesh(new THREE.CircleGeometry(.016, 24), ST(0x4a2c1a, .9)); f.position.set(0, .070, .0245); G.add(f); return G; }
// cartel de pie del hotel
function cartel() {
  const G = new THREE.Group(), ma = ST(0x8a5a34, .7), c = document.createElement('canvas'); c.width = 640; c.height = 480; const x = c.getContext('2d'); x.fillStyle = '#1f6f6b'; x.fillRect(0, 0, 640, 480); x.strokeStyle = '#efc15a'; x.lineWidth = 12; x.strokeRect(24, 24, 592, 432); x.textAlign = 'center'; x.fillStyle = '#fbf0da'; x.font = '800 132px Grandstander, system-ui, sans-serif'; x.fillText('HOTEL', 320, 172); x.font = '800 92px Grandstander, system-ui, sans-serif'; x.fillStyle = '#efc15a'; x.fillText('LUCÍA', 320, 272);
  for (let i = 0; i < 5; i++) { const a = 160 + i * 80; x.beginPath(); for (let j = 0; j < 10; j++) { const r = j % 2 ? 12 : 29, q = j * Math.PI / 5 - Math.PI / 2; x.lineTo(a + Math.cos(q) * r, 332 + Math.sin(q) * r); } x.fill(); } x.fillStyle = '#fbf0da'; x.font = '700 50px Grandstander, system-ui, sans-serif'; x.fillText('Perros: gratis', 320, 424); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const pon = (w, h, d, a, b, z, m) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(a, b, z); o.castShadow = o.receiveShadow = true; G.add(o); return o; }, l = new THREE.MeshStandardMaterial({ map: t, roughness: .6 }); pon(.40, .30, .022, 0, .56, 0, [ma, ma, ma, ma, l, ma]); for (const s of [-1, 1]) pon(.022, .72, .022, s * .212, .36, 0, ma); for (const s of [-1, 1]) pon(.03, .022, .20, s * .212, .011, 0, ma); pon(.45, .022, .03, 0, .725, 0, ma); return G;
}
export class Puerta extends EnJardin {
  get plano() { return PLANO; }
  get donde() { return V(1.72, 1.0, 2.7); }
  get prim() { return { o: V(2.78, 0, 3.55), n: 'Metal', carta: 'Estaba en un gancho muy alto', ruta: [[3.1, 5.3], [3.0, 4.7], [2.9, 4.1], [2.78, 3.55]] }; }
  get txt() { return { grito: '¡LA PUERTA! ¡Abierta de par en par! Y mi llave no está.', sospecha: 'Miiilo… tú ves una puerta abierta y te vas corriendo.' }; }
  get pie() { return [super.pie[0], 'Yo solo salí a tomar aire.']; }
  suyo(E) {
    this.lla = llave(); this.col = colgador(); this.col.position.copy(GANCHO); this.ho = cartel(); E.add(this.lla, this.col, this.ho);
    this.hoja = [[1.22, 2.80], [1.12, 3.14]].map(([x, z]) => { const c = { x, z, w: .2, d: .2, h: 2, low: 0, r: .13 }; this.W.cajas.push(c); return c; }); this.borra();
  }
  abre(si) { const W = this.W; W.abre = false; W.abierta = si ? 1 : 0; W.puerta.rotation.y = si ? ABIERTA : 0; W.cPuerta.fuera = false; for (const c of this.hoja) c.fuera = !si; }
  borra() { this.lla.visible = this.ho.visible = false; this.lla.cinta.visible = true; this.lla.scale.setScalar(1); this.modo = null; this.enM = this.cazado = false; }
  coloca() { this.h.cara('seria'); this.borra(); this.abre(true); this.tierras(); for (const n in this.ninos) this.ninos[n].caja.fuera = false; }
  deOlor(color) { const o = llave(new THREE.MeshBasicMaterial()), g = new THREE.Group(); g.add(o); o.position.y = .09; return { raiz: g, u: encarna(g, color) }; }
  lleva(g, P, u, an, t) { g.position.copy(P); g.rotation.set(0, this.va.ry + Math.sin(t * 2.2) * .5, Math.sin(t * 6.5) * .38 * an, 'YXZ'); g.scale.setScalar(1.55); if (Math.sin(t * 6.5) * (this.sg || 1) < 0) { this.sg = -(this.sg || 1); this.son.tintin(P, .5); } }
  primera(T, dt, t, una, vuela, son) {
    const m = this.m; this.pose(2.95, 4.10, Math.PI + .35 - 1.9 * suave(4.6, 7.4, T), dt); if (una('g')) { this.va = this.suelta('#9dffb8'); this.va.ry = .2; this.cv = this.curva([[GANCHO.x, 2.92], [2.35, 3.25], [1.85, 3.9], [.95, 4.9]]); } const u = (T - 1.2) / 6.0, p = vuela(u, this.cv, .50); p.y += .52 * (1 - suave(.06, .36, u)); this.va.raiz.position.copy(p); this.va.ve = suave(.3, 1, T); m.mirar = p; m.alzaCab = .30 * suave(.8, 1.6, T) * (1 - suave(3.4, 4.6, T)); m.ladeaM = T > 5 && T < 8 ? .26 : 0;
    if (T > 1.5 && una('a')) this.di('La descolgaron de su gancho. Tú ahí no llegas ni saltando.', 3); if (T > 5.2 && una('b')) this.di('Abrieron y se la llevaron. Pero no se ve quién.', 3);
  }
  // --- la persecución
  ir(p) { if (p === 'f-caso-fin' && !this.cazado) { this.huir(); return; } super.ir(p); }
  get lejos() { return this.h.paso === 'f-caso-huye' ? 1 : 0; }
  get rumboA() { return this.h.paso === 'f-caso-huye' && this.t > .2 ? this.pos_ : null; }
  get pos_() { return this.culpable === 'tyrion' ? this.b.pos : this.ninos[this.culpable].pos; }
  huir() {
    const q = this.culpable, ty = q === 'tyrion', k = this.ninos[q], P = this.pos_, m = this.m; super.ir('f-caso-huye'); this.calla(); this.pend = null; this.fa_ = 0; this.sus = 0; this.fre = 0; this.cam = 0; this.acel = 1.5; this.toques = 0; const a = Math.atan2(P.x - PISTA[0].x, P.z - PISTA[0].z), am = Math.atan2(m.pos.x - PISTA[0].x, m.pos.z - PISTA[0].z); this.sen = ang(a - am) >= 0 ? 1 : -1;
    this.modo = q; this.lla.visible = true; this.t0 = this.t; if (ty) { this.dor = undefined; this.b.ir([P.clone()], 1.5); this.b.mirarA = null; this.b.p.almohada = this.b.p.alzaCab = 0; this.b.p.alegria = 1; } else { k.encara = null; k.caja.fuera = true; k.cara('feliz'); k.meta = 'parado'; } this.son.boing(); this.son.capa = 3; m.siente('alerta', 1.2); this.di(ty ? '¡Tyrion tiene algo en el collar! ¡Y se va!' : '¡Que se escapa!', 2.2);
  }
  corre(dt, t) {
    const h = this.h, m = this.m, T = this.t, q = this.culpable, ty = q === 'tyrion', k = ty ? this.b : this.ninos[q], P = this.pos_, N = NOMBRE[q], d = Math.hypot(P.x - m.pos.x, P.z - m.pos.z), i = this.fa_ === 1 && P.x < .35 ? 1 : 0, C = PISTA[i], a = Math.atan2(P.x - C.x, P.z - C.z), am = Math.atan2(m.pos.x - C.x, m.pos.z - C.z);
    h.objetivo(q === 'lucia' ? '¡Atrápala!' : '¡Atrápalo!'); h.pista(T < 1 ? '' : T < 9 ? '¡Corre! Da la vuelta y córtale el paso' : 'Si ladras cerca, se asusta y se frena: [ladrar]'); this.cam -= dt; this.sus -= dt; this.fre -= dt; this.acel -= dt;
    // si Milo aparece por delante, frena en seco y cambia de lado
    const del = ang(am - a) * this.sen; if (this.cam < 0 && this.acel < 0 && d < 1.25 && del > .15 && del < 1.5) { this.sen *= -1; this.cam = 1.6; this.fre = .34; this.son.roce(P, 1.4); }
    const v = this.fre > 0 ? .12 : (this.acel > 0 ? 2.7 : (ty ? 1.86 : 1.80) - .75 * clamp((T - 6) / 40)) * (T > 75 ? .7 : 1), b = a + this.sen * (.95 / C.r), M = this._m ||= V(); M.set(C.x + Math.sin(b) * C.r, 0, C.z + Math.cos(b) * C.r); k.ruta = [M]; k.velMax = v; if (ty) k.listo = true;
    if ((this.ti = (this.ti || 0) - dt * v) < 0) { this.ti = .42; this.son.tintin(P); if (!ty) this.son.pata(.9, P, true); } if (T > 14 && this.una('r1')) this.di('¡Dale la vuelta, Milo! ¡Por el otro lado!', 2.6); if (T > 34 && this.una('r2')) this.di('¡Ya se cansa! ¡Un poquito más!', 2.4); m.alegria = 1;
    if (T > .8 && this.acel < 0 && d < (ty ? .66 : .52)) { if (!this.toques++) { this.fa_ = 1; this.acel = ty ? 2.3 : 1.5; this.cam = 1.8; this.son.boing(); this.son.brinco(); this.di('¡Uy! ¡Casi!', 1.6); if (!ty) this.habla(N, '¡No me atrapas!', 1.6); } else this.caza(); }
  }
  caza() {
    const q = this.culpable, ty = q === 'tyrion', h = this.h; this.cazado = true; this.calla(); if (ty) { this.b.para(); this.b.p.vel = 0; this.b.p.giro = 0; this.b.pos.copy(TYF[0]); this.b.p.rumbo = TYF[1]; this.b.postura({ sentado: 1 }); } else { const k = this.ninos[q], J = JARDIN.p[q]; k.ruta = []; k.vel = 0; k.caja.fuera = false; this.pone(k, J[0], J[1]); } this.son.golpe(.8); this.m.quiere.abajo = this.m.quiere.pata = 0; h.corte = true; super.ir('f-caso-fin');
  }
  alLadrar() {
    if (this.h.paso !== 'f-caso-huye') return super.alLadrar(); const P = this.pos_, m = this.m.pos; if (Math.hypot(P.x - m.x, P.z - m.z) < 2.1 && this.sus < 0 && this.acel < 0) { this.sus = 3.6; this.fre = .95; this.son.roce(P, 1.4); if (this.culpable === 'tyrion') this.b.p.siente('alerta', .9); else { const k = this.ninos[this.culpable]; k.cara('seria'); setTimeout(() => k.cara('feliz'), 900); this.habla(NOMBRE[this.culpable], '¡Ay!', 1); } }
  }
  actualizar(dt, t) { super.actualizar(dt, t); if (this.h.paso === 'f-caso-huye') this.corre(dt, t); }
  // --- dónde va la llave
  sigue(t, dt) {
    const L = this.lla, k = this.ninos[this.culpable];
    if (this.enM) { const m = this.m; m.llevando = 'media'; m.punto('head', 0, -.046, .112, L.position); L.scale.setScalar(.92); L.cinta.visible = true; L.rotation.set(Math.sin(t * 4) * .06, m.rumbo, 1.25 + Math.sin(t * 3.1) * .08, 'YXZ'); return; }
    if (this.modo === 'tyrion') { const B = this.b.p; const h = B.punto('head', 0, 0, 0, this._h1 ||= V()), c = B.punto('chest', 0, 0, 0, this._h2 ||= V()), s = B.S || 0, r = B.rumbo, z = .135 + .03 * s; L.position.set(c.x * .55 + h.x * .45 + Math.sin(r) * z, Math.min(c.y * .55 + h.y * .45 - .05, h.y - .10), c.z * .55 + h.z * .45 + Math.cos(r) * z); L.scale.setScalar(1.15); L.cinta.visible = true; L.rotation.set(Math.sin(t * 9) * .22 * clamp(B.vel), B.rumbo, Math.sin(t * 11) * .30 * clamp(B.vel) + Math.sin(t * 1.8) * .04, 'YXZ'); }
    if (this.modo === 'lucia') { const p = k.h.anteR.localToWorld((this._b ||= V()).set(0, -.17, .01)); L.position.set(p.x, p.y - .012, p.z); L.scale.setScalar(1.05); L.rotation.set(Math.sin(t * 8) * .25 * clamp(k.vel), k.rumbo, Math.sin(t * 9) * .3 * clamp(k.vel) + Math.sin(t * 2.2) * .07, 'YXZ'); }
    if (this.modo === 'mateo') { // de cuerda: la llave gira en la espalda y se va parando
const fin = this.h.paso === 'f-caso-fin', w = fin ? this.cu ?? 1 : 1.2 + k.vel, o = k.h.torso; this.gi = (this.gi || 0) + (dt || 1 / 60) * 5 * w; L.cinta.visible = false; L.scale.setScalar(1.75); o.updateWorldMatrix(true, false); o.localToWorld(L.position.set(0, .075, -.36)); o.getWorldQuaternion(L.quaternion).multiply((this._q ||= new THREE.Quaternion()).setFromEuler((this._e ||= new THREE.Euler()).set(-Math.PI / 2, this.gi, 0, 'XYZ'))); }
  }
  pillado(dt, T, t) {
    const h = this.h, m = this.m, b = this.b, B = b.p, q = this.culpable, una = z => this.una(z), N = NOMBRE[q], ty = q === 'tyrion', k = ty ? null : this.ninos[q], J = ty ? [TYF[0], TYF[1], .30, .5] : JARDIN.p[q], C = J[0]; h.bloqueo = true; h.objetivo(''); h.pista(''); m.jadeo = T < 3 ? 1 : 0;
    if (una('a')) { h.cola = []; this.son.capa = 0; this.fr = V(Math.sin(J[1]), 0, Math.cos(J[1])); this.cu = 1; const f = this.fr, l = J[2], D = ty ? 1.05 : .82; m.pos.set(C.x + f.x * D - f.z * l, 0, C.z + f.z * D + f.x * l); m.rumbo = Math.atan2(C.x - m.pos.x, C.z - m.pos.z); m.vel = 0; this.di('¡Atrapado!'.replace('o!', q === 'lucia' ? 'a!' : 'o!'), 1.6); m.siente('feliz', 2); }
    const f = this.fr; if (T < 15.6) { if (k) { const g = q === 'mateo' && T > 5 ? 1.0 + Math.sin(T * 5.2) * .10 * this.cu : 0; k.rumbo += ang(J[1] + g - k.rumbo) * Math.min(1, dt * 5); } m.mirar = T > 9 && ty ? V(3.66, .1, 5.72) : V(C.x, ty ? .5 : .85, C.z); m.ladeaM = T > 4 ? Math.floor(T * .8) % 2 ? .28 : -.2 : 0; }
    if (ty) { // abrió para sacarle el cojín a su hermano
      if (T < 4) B.alegria = .9; if (T > 1.9 && una('b')) this.di('Mi llave… ¿en el collar? ¿Y para qué quieres tú una llave?', 3.2); if (T > 3 && T < 8.4) { B.siente('culpa', .4); b.mirarA = T % 2.8 < 1.4 ? 'milo' : V(3.66, .05, 5.72); } if (T > 5.9 && una('c')) this.di('Espera… el cojín de Milo. Ese cojín estaba adentro.', 3); if (T > 9.2 && una('d')) this.di('¡Abriste para sacarle el cojín a tu hermano!', 2.8); if (T > 9.2 && T < 15.6) { b.mirarA = 'milo'; B.siente('tierno', .4); B.alegria = 1; m.siente('tierno', .4); } if (T > 12.6 && una('e')) this.di('Para que durmieras al sol, Milo.', 2.4);
    } else {
      const L = q === 'lucia'; if (T > 1.9 && una('b')) this.di(`Así que ${ACTOS[this.caso.dice[q].acto].nota}, ¿no? ¡Con mi llave!`, 3); if (T > 2.2 && T < 5) { this.miraN = { [q]: V(C.x + f.x - f.z, .2, C.z + f.z + f.x) }; if (una('ca')) k.cara('seria'); } if (T > 5 && una('cb')) { this.miraN = null; k.cara('feliz'); this.son.boing(); this.t1 = this.t; if (L) { k.meta = 'celebra'; this.ho.visible = true; this.ho.position.set(C.x + f.x * .05 + f.z * .62, 0, C.z + f.z * .05 - f.x * .62); this.ho.rotation.y = J[1] + .30; } else k.meta = 'cuerda'; }
      if (L && this.ho.visible && T < 7) this.ho.scale.setScalar(Math.max(.01, suave(0, .45, T - this.t1) * (1 + .12 * Math.sin(Math.min(1, (T - this.t1) / .8) * 6.28)))); if (L && T > 7.4) k.meta = 'muestra'; if (T > 5.4 && una('d')) this.habla(N, L ? '¡Bienvenidos al Hotel Lucía!' : '¡Soy un muñeco de cuerda!', 2.6); if (T > 8.2 && una('e')) this.di(L ? '¿Y por eso la puerta abierta?' : '¿Y la puerta, mi amor?', 2.2);
      if (T > 10.6 && una('f')) this.habla(N, L ? 'Claro. Un hotel nunca cierra.' : 'También tenía un agujerito. Le di cuerda a la casa.', 2.8); if (L && T > 13.4 && una('g')) this.habla(N, 'La noche cuesta un beso.', 2.2); if (!L) { this.cu = 1 - suave(12.8, 14.4, T); if (T > 13.5 && una('g')) { this.habla(N, 'Se… me… acabó… la… cuer…', 2); k.meta = 'apagado'; } if (T > 13.5 && T < 15.6) this.miraN = { mateo: V(C.x + f.z * .4, .05, C.z - f.x * .4) }; }
    }
    if (T > 15.6 && una('i')) { this.miraN = null; this.abre(false); this.cu = .5; const p = V(1.62, 0, 6.98); if (ty) { b.postura({ sentado: 1 }); b.pos.copy(p); B.rumbo = .95; B.vel = 0; b.mirarA = null; } else { this.pone(k, p, .95); k.meta = 'parado'; if (q === 'lucia') { this.ho.position.set(1.05, 0, 6.55); this.ho.rotation.y = .95; } } m.pos.set(3.30, 0, 6.78); m.rumbo = -1.2; m.vel = 0; m.ladeaM = 0; m.siempreSentado = true; m.siente('feliz', 2); this.son.capa = 1; h.cara('feliz'); }
    if (T > 15.6 && T < 20.9) { const g = ty ? B.punto('head', 0, 0, .05) : k.h.cabeza.getWorldPosition(this._w ||= V()); h.mirada = g; m.mirar = g; if (ty) B.alegria = 1; } if (T > 16 && una('j')) { this.di(ty ? 'Ay, mi grandote. Abre cuando quieras.' : q === 'lucia' ? 'Resérvame una, mi amor. Con vista al jardín.' : 'Ven, que yo te doy cuerda. A punta de besos.', 3); } if (T > 18.9 && una('j2')) this.di('Eso sí: puerta cerrada y llave guardada.', 2.4);
    this.otraMas(dt, T);
  }
  // cerrada, dijo
  otraMas(dt, T) {
    const h = this.h, m = this.m, una = k => this.una(k); if (T > 21.5 && una('l')) { this.son.capa = 0; m.siempreSentado = false; this.modo = null; this.enM = true; this.lla.visible = true; this.abre(true); m.pos.set(2.86, 0, 6.72); m.rumbo = .55; { const p = V(1.56, 0, 5.92); if (this.culpable === 'tyrion') { this.b.pos.copy(p); this.b.p.rumbo = .8; this.b.mirarA = 'milo'; } else this.pone(this.ninos[this.culpable], p, .8); this.ho.position.set(.95, 0, 5.75); if (this.culpable !== 'lucia') this.pone(this.ninos.lucia, V(-1.6, 0, 5.1), .8); } m.vel = 0; this.son.chirrido(); this.son.tintin(m.pos); }
    if (T > 21.5) { const v = .26 * (1 - suave(22.3, 22.7, T)); m.pos.x += Math.sin(m.rumbo) * v * dt; m.pos.z += Math.cos(m.rumbo) * v * dt; m.vel = v; m.mirar = T > 22.7 ? h.camara.position : null; m.alegria = 1; h.mirada = m.punto('head', 0, 0, .05); if (T > 22.8) m.siente('culpa', .3); } if (T > 22.6 && una('m')) { h.cola = []; this.di('…¿Milo?', 2.6); }
    if (T > 24.4 && una('n')) { this.son.foto(); this.toma_(); } if (T > 25.3 && una('o')) { this.son.exito(); this.son.capa = 3; this.panel(); }
  }
  toma() { return this.h.paso === 'f-caso-huye' ? null : super.toma(); }
  tomaPrimera(v) { return { fijo: V(v ? 3.55 : 3.75, v ? .95 : .80, v ? 5.75 : 5.25), ve: V(v ? 2.35 : 2.20, v ? .72 : .66, 3.0) }; }
  encuadre(foto) {
    const v = foto || innerWidth < innerHeight, p = this.h.paso, T = this.t, F = (a, b) => ({ fijo: V(...a), ve: V(...b) }); if (this.esc) return super.encuadre(foto);
    if (p === 'f-caso0' && T > 4.5 && T < 7.4) return v ? F([2.95, .80, 5.55], [1.78, .92, 2.6]) : F([2.75, .70, 5.05], [1.80, .86, 2.6]);
    if (p === 'f-caso-fin') { if (T > 21.4) return v ? F([3.72, .62, 8.55], [2.20, foto ? .46 : .54, 5.72]) : F([3.72, .60, 8.45], [2.30, .36, 6.0]); if (T < 15.6 && this.culpable === 'tyrion') return v ? F([3.25, .85, 8.15], [3.92, .30, 6.0]) : F([3.30, .72, 7.95], [3.98, .34, 6.0]); if (T > 5 && T < 15.6 && this.culpable === 'lucia') { const k = JARDIN.p.lucia[0], f = this.fr, l = v ? 2.25 : 2.1, e = .30; return { fijo: V(k.x + f.x * l + f.z * e, .78, k.z + f.z * l - f.x * e), ve: V(k.x + f.z * .22, v ? .56 : .62, k.z - f.x * .22) }; } } return super.encuadre(foto);
  }
  repite() { const m = this.m; m.llevando = null; this.b.para(); this.abre(true); super.repite(); }
}
