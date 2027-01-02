// El chocolate gigante: Milo de verdad se comió uno de un kilo. Aquí ningún perro lo prueba, porque les hace daño: eso es parte del cuento.
import * as THREE from 'three';
import { clone as clona } from '../lib/SkeletonUtils.js';
import { EnJardin, V, JARDIN, suave, ang } from './sabana.js';
import { encarna } from './recuerdo.js';
import { Milo } from './milo.js';
import { NOMBRE, ACTOS } from './casos.js';
const MESA = V(4.46, 0, 8.46), ST = (color, roughness = .6, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness }), CHO = () => new THREE.MeshPhysicalMaterial({ color: 0x5b2c15, roughness: .36, clearcoat: .35, clearcoatRoughness: .35, envMapIntensity: .9 });
// letrero de la tableta y de la caja
function letrero(w, h, fondo, tx, sub) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.fillStyle = fondo; x.fillRect(0, 0, w, h); x.strokeStyle = '#efc15a'; x.lineWidth = h * .045; x.strokeRect(h * .09, h * .09, w - h * .18, h * .82 - 0); x.textAlign = 'center'; x.fillStyle = '#fbf0da'; x.font = `800 ${h * .34}px Grandstander, system-ui, sans-serif`; x.fillText(tx, w / 2, h * .54, w * .84); x.fillStyle = '#efc15a'; x.font = `800 ${h * .22}px Grandstander, system-ui, sans-serif`; x.fillText(sub, w / 2, h * .80, w * .8); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
// tableta de un kilo: cuadritos, papel dorado y envoltura. mordida: se le quitan cuadritos de la punta
function tableta(mat, mordida = 0) {
  const G = new THREE.Group(), ch = mat || CHO(), or = mat || ST(0xe7bd5e, .3, 1), pon = (g, m, x, y, z) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = !mat; G.add(o); return o; };
  const s = new THREE.Shape(), a = .024, r = .004; s.moveTo(-a + r, -a); s.lineTo(a - r, -a); s.quadraticCurveTo(a, -a, a, -a + r); s.lineTo(a, a - r); s.quadraticCurveTo(a, a, a - r, a); s.lineTo(-a + r, a); s.quadraticCurveTo(-a, a, -a, a - r); s.lineTo(-a, -a + r); s.quadraticCurveTo(-a, -a, -a + r, -a); const q = new THREE.ExtrudeGeometry(s, { depth: .010, bevelEnabled: true, bevelSize: .0035, bevelThickness: .006, bevelSegments: 3, curveSegments: 4 }); q.translate(0, 0, -.005);
  for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) { if (mordida && (j === 3 && i > 0 || j === 2 && i === 2)) continue; pon(q, ch, (i - 1) * .055, .032 + j * .055, 0); } if (!mordida) pon(new THREE.BoxGeometry(.160, .215, .010), ch, 0, .113, 0);
  pon(new THREE.BoxGeometry(.176, .030, .026), or, 0, .004, 0); const e = pon(new THREE.BoxGeometry(.180, .150, .030), mat || ST(0xa83226, .55), 0, -.080, 0); if (!mat) { const t = letrero(512, 420, '#a83226', 'Chocolate', '1 KILO'), m = new THREE.MeshStandardMaterial({ map: t, roughness: .5 }); for (const k of [-1, 1]) { const p = pon(new THREE.PlaneGeometry(.176, .146), m, 0, -.080, k * .0155); if (k < 0) p.rotation.y = Math.PI; p.castShadow = false; } } void e; return G;
}
// la caja donde venía: larga y sin tapa. Cabe un salchicha
function caja() {
  const G = new THREE.Group(), t = letrero(1024, 300, '#a83226', 'Chocolate gigante', '1 KILO'), m = ST(0xa83226, .7), l = new THREE.MeshStandardMaterial({ map: t, roughness: .6 }), k = ST(0xc99a62, .9), L = .46, W = .235, H = .125, pon = (w, h, d, x, y, z, q) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), q); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; G.add(o); };
  for (const s of [-1, 1]) { pon(.007, H, L, s * W / 2, H / 2, 0, [l, l, m, m, m, m]); pon(W, H * .62, .007, 0, H * .31, s * L / 2, m); } pon(W, .006, L, 0, .003, 0, k); return G;
}
function mesita() { const G = new THREE.Group(), m = ST(0x8a5a34, .65), pon = (g, x, y, z, q = m) => { const o = new THREE.Mesh(g, q); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; G.add(o); return o; }; pon(new THREE.CylinderGeometry(.25, .245, .026, 44), 0, .49, 0); for (let i = 0; i < 3; i++) { const a = i * 2.094 + .4, p = pon(new THREE.CylinderGeometry(.014, .018, .49, 12), Math.cos(a) * .17, .245, Math.sin(a) * .17); p.rotation.set(Math.sin(a) * .14, 0, -Math.cos(a) * .14); } const pl = pon(new THREE.CylinderGeometry(.155, .12, .012, 44), 0, .510, 0, ST(0xfbf3e2, .3)); void pl; const c = ST(0x3d1c0d, .5); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = .03 + (i * 37 % 10) * .009, o = pon(new THREE.IcosahedronGeometry(.005 + (i % 3) * .002, 0), Math.cos(a) * r, .519, Math.sin(a) * r, c); o.rotation.set(i, i * 2, 0); } return G; }
export class Chocolate extends EnJardin {
  get prim() { return { o: V(MESA.x - .22, 0, MESA.z - .42), n: 'Cacao', carta: 'Estaba sobre la mesita', ruta: [[2.9, 6.9], [3.3, 7.3], [3.8, 7.7], [MESA.x - .22, MESA.z - .42]] }; }
  get txt() { return { grito: '¡MI CHOCOLATE! ¡Un kilo entero! Y a los perros les hace daño…', sospecha: 'Miiilo… dime que esta vez no fuiste tú.' }; }
  get pie() { return [super.pie[0], 'Yo solo probé la caja.']; }
  suyo(E) {
    const M = this.mesa = mesita(); M.position.copy(MESA); E.add(M); this.W.cajas.push({ x: MESA.x, z: MESA.z, w: .4, d: .4, h: .5, low: 0, r: .22 }); this.cho = tableta(null, 1); this.apl = tableta(); this.caj = caja(); E.add(this.cho, this.apl, this.caj);
    // Tyrion tuvo la tableta debajo toda la tarde
    { const g = new THREE.CircleGeometry(.24, 40), p = g.attributes.position; for (let i = 1; i < p.count; i++) { const a = i / 40 * 6.283, k = .78 + .18 * Math.sin(a * 3 + 1) + .09 * Math.sin(a * 7); p.setXY(i, p.getX(i) * k, p.getY(i) * k * .8); } g.rotateX(-Math.PI / 2); this.man = new THREE.Mesh(g, CHO()); this.man.receiveShadow = true; E.add(this.man); }
    // la estatua: el mismo Milo, sentado y de chocolate
    { const g = clona(this.molde), m = CHO(), v = new Set(); g.traverse(o => { if (o.isMesh) { if (v.has(o.geometry)) o.visible = false; v.add(o.geometry); o.material = m; } }); const k = this.est = new Milo({ scene: g }); k.siempreSentado = true; k.sentado = 1; k.alegria = .2; const b = new THREE.Mesh(new THREE.CylinderGeometry(.25, .27, .05, 44), CHO()); b.castShadow = b.receiveShadow = true; this.ped = b; for (let i = 0; i < 90; i++) k.actualizar(1 / 30, i / 30); E.add(k.grupo, b); }
    // bigote de chocolate
    { const m = CHO(), g = this.big = new THREE.Group(); for (const [x, y, s, q] of [[0, .004, 1, .62], [-.020, .000, .72, .7], [.021, .001, .74, .66], [-.034, -.014, .5, .8], [.033, -.016, .46, .8], [.006, -.030, .55, .6]]) { const o = new THREE.Mesh(new THREE.SphereGeometry(.0165 * s, 16, 12), m); o.scale.set(1.25, q, .34); o.position.set(x, y, -Math.abs(x) * .35); g.add(o); } }
    this.borra();
  }
  borra() { if (this.mesa) this.mesa.visible = true; for (const o of [this.cho, this.apl, this.caj, this.man, this.ped, this.est?.grupo, this.big]) if (o) o.visible = false; this.come = this.esta = this.enCaja = false; }
  coloca() { this.h.cara('seria'); this.borra(); this.tierras(); }
  deOlor(color) { const o = tableta(new THREE.MeshBasicMaterial()), g = new THREE.Group(); g.add(o); return { raiz: g, u: encarna(g, color) }; }
  lleva(g, P, u, an, t) { g.position.copy(P); g.rotation.set(Math.sin(t * 5) * .16, this.va.ry + Math.sin(t * 1.8) * .5, .35 * an + Math.sin(t * 6) * .12 * an, 'YXZ'); g.scale.setScalar(1.25); }
  primera(T, dt, t, una, vuela, son) {
    const m = this.m; this.pose(3.95, 7.55, .52 - 1.2 * suave(4.6, 7.4, T), dt); if (una('g')) { this.va = this.suelta('#9dffb8'); this.va.ry = 3.5; this.cv = this.curva([[MESA.x, MESA.z], [4.25, 8.15], [3.55, 8.15], [2.45, 8.65]]); } const u = (T - 1.2) / 6.0, p = vuela(u, this.cv, .50); p.y = Math.max(p.y, .68 - .15 * suave(.1, .4, u)); this.va.raiz.position.copy(p); this.va.ve = suave(.3, 1, T); m.mirar = p; m.alzaCab = .28 * suave(.8, 1.6, T) * (1 - suave(3.4, 4.6, T)); m.ladeaM = T > 5 && T < 8 ? .26 : 0; if (T > 1.3 && una('ro')) son.roce(MESA, 1.1);
    if (T > 1.5 && una('a')) this.di('¡De encima de la mesita! Tú ahí no llegas… por suerte.', 3); if (T > 5.2 && una('b')) this.di('Ay, ese olor está muy revuelto. No se ve quién lo lleva.', 3.2);
  }
  sigue(t) {
    const k = this.ninos[this.culpable];
    if (this.come) { const p = k.h.anteR.localToWorld((this._b ||= V()).set(0, -.15, .0)), c = this.cho; c.position.set(p.x, p.y + .035, p.z); c.rotation.set(-.15, k.rumbo + .15, .28, 'YXZ'); c.scale.setScalar(.92 * suave(0, .35, this.t - this.t0)); if (this.h.paso === 'f-caso-fin') { const u = this.t - this.t0; k.meta = this.t < 15.6 && (u < .9 || u > 1.9 && u < 2.8) ? 'come' : 'muestra'; } }
    if (this.esta && this.h.paso === 'f-caso-fin') { const e = suave(0, .4, this.t - this.t0); this.est.grupo.scale.setScalar(this.est.escala_ * e); this.ped.scale.setScalar(Math.max(.01, e)); }
    if (this.enCaja) { const m = this.m, q = m.punto('spine1', 0, 0, 0, this._f ||= V()), T = this.t, x = T < 22.5 ? Math.sin(t * 34) * .05 * (1 - suave(22.1, 22.5, T)) : 0; this.caj.position.set(q.x + Math.sin(m.rumbo) * .11, 0, q.z + Math.cos(m.rumbo) * .11); this.caj.rotation.set(0, m.rumbo + x, x * .4); }
  }
  // pone la estatua de Milo en un sitio, mirando a r
  estatua(x, z, r) { const e = this.est, g = e.grupo; e.pos.set(x, .05, z); e.rumbo = r; e.actualizar(1 / 60, 1); e.escala_ ||= g.scale.x; g.position.y += 0; g.visible = true; this.ped.visible = true; this.ped.position.set(x + Math.sin(r) * .02, .028, z + Math.cos(r) * .02); this.esta = true; }
  pillado(dt, T, t) {
    const h = this.h, m = this.m, b = this.b, B = b.p, q = this.culpable, una = z => this.una(z), N = NOMBRE[q], ty = q === 'tyrion', k = ty ? null : this.ninos[q], J = ty ? [JARDIN.ty[0], .75, .34, .55] : JARDIN.p[q], C = J[0]; h.bloqueo = true; h.objetivo(''); h.pista(''); m.jadeo = 0;
    if (una('a')) { h.cola = []; this.son.capa = 0; this.fr = V(Math.sin(J[1]), 0, Math.cos(J[1])); if (k) k.encara = null; } const f = this.fr, l = J[2], D = ty ? 1.0 : .78; if (T < 15.6) { const P = V(C.x + f.x * D - f.z * l, 0, C.z + f.z * D + f.x * l); this.pose(P.x, P.z, Math.atan2(C.x - P.x, C.z - P.z), dt); m.mirar = V(C.x, ty ? .45 : .85, C.z); if (k) k.rumbo += ang(J[1] - k.rumbo) * Math.min(1, dt * 5); }
    if (ty) { // no se lo llevó: lo estaba cuidando
      if (una('z')) { this.duerme(false); b.pos.copy(C); B.rumbo = J[1] + .85; b.mirarA = 'milo'; } if (T > .9 && una('b')) this.di('Tyrion, mi amor… ¿por qué no te levantas de ahí?', 3); if (T > 1.5 && T < 6) { B.siente('culpa', .4); b.mirarA = T % 2.6 < 1.3 ? 'milo' : V(C.x + 2, .8, C.z - 1); } if (T > 4.3 && una('c')) this.di('A ver. Arriba.', 1.6);
      if (T > 6.0 && una('d')) { this.dor = null; b.postura(); B.almohada = B.alzaCab = 0; this.son.roce(b.pos, 1.3); const s = Math.sin(B.rumbo), c = Math.cos(B.rumbo); this.man.visible = this.apl.visible = true; this.man.position.set(C.x - s * .02, .035, C.z - c * .02); this.man.rotation.y = B.rumbo; this.apl.position.set(C.x - s * .02, .050, C.z - c * .02); this.apl.rotation.set(-Math.PI / 2, 0, B.rumbo + .5); this.apl.scale.set(1.35, 1.25, .35); } if (T > 6 && T < 7.4) { b.pos.x -= Math.sin(B.rumbo) * .42 * dt; b.pos.z -= Math.cos(B.rumbo) * .42 * dt; } if (T > 6.8 && una('e')) { this.son.boing(); this.di('¡Mi chocolate! …Mi tortilla de chocolate.', 2.6); } if (T > 7.4 && una('s')) b.postura({ sentado: 1 }); if (T > 7.4 && T < 10) { B.siente('culpa', .4); b.mirarA = V(C.x + f.x, .1, C.z + f.z); }
      if (T > 10.2 && una('f')) this.di('Espera… ¿lo tapaste para que Milo no se lo comiera?', 3); if (T > 11 && T < 15.6) { b.mirarA = 'milo'; B.siente('tierno', .4); B.alegria = .9; m.siente('tierno', .4); } if (T > 13.6 && una('g')) this.di('Eso hace un buen hermano.', 2);
    } else {
      if (T > .9 && una('b')) this.habla(N, `¿Yo? ¡Pero si yo ${ACTOS[this.caso.dice[q].acto].yo}!`, 2.8); if (T > 4.0 && una('c')) this.di(this.desmiente(q), 3.6); if (T > 4.4 && T < 9) { this.miraN = { [q]: V(C.x + f.x - f.z, .2, C.z + f.z + f.x) }; if (una('ca')) k.cara('seria'); } if (T > 7.8 && una('d')) this.habla(N, 'Bueno… puede ser.', 1.8);
      if (T > 9.8 && una('e')) { this.miraN = null; k.cara('feliz'); this.t0 = this.t; this.son.boing(); if (q === 'mateo') { this.come = true; this.cho.visible = this.big.visible = true; const c = k.h.cabeza, a = k.h.ojoL.position, o = k.h.ojoR.position; c.add(this.big); this.big.position.set((a.x + o.x) / 2, (a.y + o.y) / 2 - .066, (a.z + o.z) / 2 + .040); } else { k.meta = 'muestra'; this.estatua(C.x + f.x * .42 + f.z * .30, C.z + f.z * .42 - f.x * .30, J[1] + .35); } }
      const L = q === 'lucia'; if (T > 10.4 && una('f')) this.habla(N, L ? '¡Es una estatua! Es Milo, de puro chocolate.' : 'Solo fue un pedacito. Así de chiquito.', 2.8); if (T > 13.2 && una('g')) { if (L) this.habla(N, '¡Hasta le hice la nariz!', 2.2); else this.di('¿Y ese bigote?', 2); } if (T > 10.4 && T < 15.6) { if (L) m.mirar = V(this.est.pos.x, .28, this.est.pos.z); m.ladeaM = Math.floor(T * .8) % 2 ? .28 : -.2; m.siente('alerta', .3); }
    }
    if (T > 15.6 && una('i')) { this.mesa.visible = false; const p = V(1.86, 0, 7.02); if (ty) { b.postura({ sentado: 1 }); b.pos.copy(p); B.rumbo = .95; B.vel = 0; b.mirarA = null; } else { this.pone(k, p, .95); if (q === 'lucia') { k.meta = 'parado'; this.estatua(2.72, 7.15, .80); this.est.grupo.scale.setScalar(this.est.escala_); } } m.pos.set(3.30, 0, 6.78); m.rumbo = -1.2; m.vel = 0; m.ladeaM = 0; m.siempreSentado = true; m.siente('feliz', 2); this.son.capa = 1; h.cara('feliz'); }
    if (T > 15.6 && T < 20.9) { const g = ty ? B.punto('head', 0, 0, .05) : q === 'lucia' ? V(2.72, .3, 7.15) : k.h.cabeza.getWorldPosition(this._w ||= V()); h.mirada = g; m.mirar = g; if (ty) B.alegria = 1; } if (T > 16 && una('j')) { this.di(ty ? 'El mejor guardián del barrio. Chocolate nunca, pero un abrazo sí.' : q === 'lucia' ? 'Está tan bonito que ya nadie se lo va a poder comer.' : 'Tienes chocolate hasta en las orejas, mi cielo.', 3.2); this.di('Total… me queda la caja.', 2); }
    this.otraMas(dt, T);
  }
  // un perro largo en una caja larga
  otraMas(dt, T) {
    const h = this.h, m = this.m, una = k => this.una(k); if (T > 21.4 && una('l')) { this.son.capa = 0; m.siempreSentado = false; this.enCaja = true; this.caj.visible = true; if (this.culpable === 'lucia') this.estatua(2.56, 7.56, .9); m.pos.set(3.22, 0, 7.10); m.rumbo = 1.35; m.vel = 0; this.son.roce(m.pos, 1.2); }
    if (T > 21.4) { m.siempreSentado = false; m.forzado = true; m.quiere.agachar = 1; m.mirar = T > 22.7 ? h.camara.position : null; m.alzaCab = .42 * suave(22.3, 22.8, T); m.alegria = 1; h.mirada = m.punto('head', 0, 0, .05); if (T > 22.8) m.siente('culpa', .3); } if (T > 22.6 && una('m')) { h.cola = []; this.di('…¿Milo?', 2.6); }
    if (T > 24.4 && una('n')) { this.son.foto(); this.toma_(); } if (T > 25.3 && una('o')) { this.son.exito(); this.son.capa = 3; this.panel(); }
  }
  encuadre(foto) {
    const v = foto || innerWidth < innerHeight, T = this.t, F = (a, b) => ({ fijo: V(...a), ve: V(...b) }); if (!this.esc && this.h.paso === 'f-caso-fin') { if (T > 21.4) return v ? F([4.28, .58, 8.02], [2.62, foto ? .36 : .44, 6.98]) : F([4.20, .60, 8.10], [2.70, .30, 6.86]); if (!v && T > 15.6) return F([4.15, .85, 8.20], [2.45, .46, 6.70]); if (this.culpable === 'lucia' && T > 9.7 && T < 15.6) { const k = JARDIN.p.lucia[0], f = this.fr; return v ? { fijo: V(k.x + f.x * 1.95 + f.z * .42, .72, k.z + f.z * 1.95 - f.x * .42), ve: V(k.x + f.x * .2 + f.z * .10, .44, k.z + f.z * .2 - f.x * .10) } : { fijo: V(k.x + f.x * 1.95 + f.z * .5, .62, k.z + f.z * 1.95 - f.x * .5), ve: V(k.x + f.x * .2, .44, k.z + f.z * .2) }; } }
    return super.encuadre(foto);
  }
  repite() { this.m.forzado = false; this.m.quiere.agachar = 0; this.m.alzaCab = 0; super.repite(); }
}
