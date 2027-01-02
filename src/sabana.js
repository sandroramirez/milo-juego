// La sábana voladora: el caso del jardín. Los recuerdos están enterrados y hay que excavarlos; el ladrón anda por ahí haciéndose el fantasma.
import * as THREE from 'three';
import { Caso } from './caso.js';
import { encarna } from './recuerdo.js';
import { silla } from './cosas.js';
import { NOMBRE, ACTOS } from './casos.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), suave = (a, b, t) => { t = clamp((t - a) / (b - a)); return t * t * (3 - 2 * t); }, hip = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), ang = a => Math.atan2(Math.sin(a), Math.cos(a));
const AB = V(2.30, 0, 6.20), RA = .72, COJIN = V(3.66, 0, 5.72), SOGA = V(4.62, 0, 8.52);
const JARDIN = {
  milo: COJIN, cama: 'en tu cojín', cerca: 1.0, ini: [3.34, 6.42, .80], ty: [V(-.35, 0, 5.85), 1.9], p: { lucia: [V(-.10, 0, 3.95), .5, .30, .55], mateo: [V(5.30, 0, 7.05), -2.0, -.30, -.45] },
  s: { arbol: { o: V(-1.55, 0, 7.15), f: -1.75, c: [[-2.0, 8.3], [-2.12, 7.4], [-1.95, 6.1]], ry: 1.4, ruta: [[2.7, 5.4], [1.0, 5.9], [-.5, 6.5], [-1.55, 7.15]] }, seto: { o: V(.10, 0, 9.35), f: .05, c: [[1.3, 9.82], [.2, 9.85], [-1.0, 9.80]], ry: 0, ruta: [[3.3, 8.3], [2.4, 9.0], [1.2, 9.25], [.10, 9.35]] }, puerta: { o: V(1.72, 0, 3.55), f: -2.9, c: [[.75, 2.98], [1.7, 2.92], [2.6, 3.0]], ry: 0, ruta: [[3.1, 5.3], [2.6, 4.6], [2.1, 4.0], [1.72, 3.55]] } }
};
// tela que cae desde una cabeza, con pliegues, y dos ojos redondos
function manta(h, rh, R, tex, mat) {
  const N = 84, L = 34, p = [], u = [], ix = []; for (let j = 0; j <= L; j++) { const q = j / L; for (let i = 0; i <= N; i++) { const a = i / N * 6.28318; let y, r; if (q < .28) { const s = q / .28 * Math.PI / 2; y = h - rh + rh * Math.cos(s); r = rh * Math.sin(s); } else { const v = (q - .28) / .72; r = rh + (R - rh) * Math.pow(v, .75); y = (h - rh) * (1 - v); const f = Math.pow(v, 1.25) * R; r += f * (.13 * Math.cos(a * 8 + Math.sin(a * 2) * .8) + .05 * Math.cos(a * 13 + 1)); y += v * v * h * .018 * Math.cos(a * 8 + 1.2); } p.push(Math.sin(a) * r, y, Math.cos(a) * r); u.push(i / N * 2, 1 - q * 1.15); } }
  for (let j = 0; j < L; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, b = a + N + 1; ix.push(a, b, a + 1, b, b + 1, a + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(ix); g.computeVertexNormals();
  const G = new THREE.Group(), o = new THREE.Mesh(g, mat || new THREE.MeshStandardMaterial({ map: tex, roughness: .95, side: THREE.DoubleSide, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: .07 })); o.castShadow = o.receiveShadow = !mat; G.add(o); if (!mat) { const n = new THREE.MeshStandardMaterial({ color: 0x1a1214, roughness: .35 }); for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(rh * .19, 20, 16), n); e.scale.set(.82, 1.25, .35); const a = s * .40, y = h - rh * .88; e.position.set(Math.sin(a) * rh * 1.0, y, Math.cos(a) * rh * 1.0); e.rotation.y = a; G.add(e); } } return G;
}
// lo que comparte cualquier travesura del jardín: la silla de la abuela, el cojín de Milo y los recuerdos enterrados
export class EnJardin extends Caso {
  get plano() { return JARDIN; }
  get donde() { return V(4.7, 1.25, 8.9); }
  cosas() {
    const E = this.e, h = this.h, j = this.j = h.cap2.j; h.cap2.alFinal(); h.cap2 = null;
    const si = silla(); si.position.set(AB.x, 0, AB.z); si.rotation.y = RA; E.add(si); this.W.cajas.push({ x: AB.x, z: AB.z, w: .5, d: .5, h: .6, low: 0, r: .30 }); const r = h.ab.raiz, y = r.position.y; E.add(r); r.position.set(AB.x + Math.sin(RA) * .02, y - .02, AB.z + Math.cos(RA) * .02); r.rotation.set(0, RA, 0);
    const c = new THREE.Mesh(new THREE.SphereGeometry(.30, 40, 20), new THREE.MeshStandardMaterial({ color: 0xe2a02c, roughness: .95 })); { const p = c.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), yy = p.getY(i), z = p.getZ(i), d = Math.hypot(x, z) / .30; p.setY(i, yy * .24 - (yy > 0 ? .030 * Math.exp(-d * d * 22) : 0)); } c.geometry.computeVertexNormals(); } c.scale.set(1.12, 1, 1.0); c.position.copy(COJIN).setY(.06); c.receiveShadow = c.castShadow = true; E.add(c);
    // un montoncito de tierra sobre cada recuerdo
    this.fu.forEach((f, i) => { if (!i) return; f.r = .62; f.tierra = j.montones[0].o.clone(); E.add(f.tierra); });
    for (const q of j.montones) q.listo = true; if (j.salida) j.salida.visible = false; if (j.arco) j.arco.visible = false; j.cuerda.visible = false;
    this.suyo(E, j);
  }
  suyo() { }
  tierras() { for (const f of this.fu) if (f.tierra) { f.k = 0; f.tierra.visible = !f.no; if (!f.no) f.tierra.position.set(f.o.x, .03, f.o.z); } }
  repite() { const m = this.m; this.hall.clear(); this.miraN = null; this.disi = 0; this.dor = undefined; this.fotoC = null; m.siempreSentado = false; m.mirar = null; m.ladeaM = 0; this.entra(); }
  entra() { super.entra(); this.son.tema = 'jardin'; }
  // excavar: oler de cerca y usar la pata a la vez
  listoPara(f, dt) { if (!f.tierra || f.k >= 1) return true; const m = this.m; if (m.quiere.abajo && m.quiere.pata && m.vel < .1) { m.quiereCavar = 1; f.k = Math.min(1, f.k + dt / 1.9); if ((this.tc = (this.tc || 0) - dt) < 0) { this.tc = .17; this.j.tierra(f.o.x, .10, f.o.z, m.rumbo); this.son.cavar(m.pos); } if (f.k >= 1) { this.son.clic(2); m.quiereCavar = 0; } } return false; }
  avisa(f) { return f.tierra && f.k < 1 ? f.k > .05 ? '¡Sigue, ya se asoma algo!' : 'Hay algo enterrado. Excava: [abajo] y [pata]' : ''; }
  actualizar(dt, t) { this.m.quiereCavar = 0; super.actualizar(dt, t); for (const f of this.fu) if (f.tierra && !f.no) { const k = f.k || 0; f.tierra.scale.set(.82 + k * .25, .95 - k * .70, .82 + k * .25); } }
  empieza(dt, T) {
    const h = this.h, m = this.m, una = k => this.una(k); h.bloqueo = true; h.pista(''); h.objetivo(''); m.jadeo = 0; this.duerme(true); const dz = T < 3.7; m.forzado = T < 4.1; m.quiere.agachar = T < 4.1 ? 1 : 0; m.duerme = dz; if (!dz && T < 4) m.cierraOjos = 0; m.alegria = dz ? .05 : .5; if (h.ocio) h.ocio.zz = dz;
    if (T > .5 && una('t')) h.titulo('¿Quién fue?', this.H.titulo); if (T > 1.2 && una('r')) this.son.suspiro(); if (T > 3.7 && una('a')) { h.cola = []; this.son.voz(5, 1.35); this.son.golpe(.8); m.siente('alerta', 1.6); this.di(this.txt.grito, 3.6); Object.assign(h.quiereP, { b: -.35, a: -.9, bz: .2 }); } if (T > 4.3 && T < 7.6) h.mirada = this.donde; m.mirar = T > 3.8 && T < 7.7 ? this.donde : null;
    if (T > 7.5 && una('b')) { Object.assign(h.quiereP, { b: 0, a: 0, bz: 0 }); m.siente('culpa', 3.0); this.di(this.txt.sospecha, 2.6); } if (T > 7.5 && T < 10.6) m.mirar = V(AB.x, 1.1, AB.z); if (T > 10.4 && una('c')) { m.siente('tierno', 2.5); this.encarga(); } m.ladeaM = T > 10.6 && T < 13 ? .28 : 0; if (T > 13.6) { m.ladeaM = 0; m.mirar = null; h.bloqueo = false; this.son.capa = 1; this.ir('f-caso'); }
  }
  tomaPrimera(v) { return { fijo: V(v ? 3.25 : 3.05, v ? 1.05 : .85, v ? 6.15 : 6.45), ve: V(v ? 4.25 : 4.05, v ? .68 : .72, 8.6) }; }
  encuadre(foto) {
    const v = foto || innerWidth < innerHeight, p = this.h.paso, T = this.t, F = (a, b) => ({ fijo: V(...a), ve: V(...b) }); if (this.esc) return super.encuadre(foto);
    if (p === 'f-caso0') { if (T < 4.5) return v ? F([4.35, .45, 7.55], [3.34, .34, 6.35]) : F([4.25, .36, 7.35], [3.34, .20, 6.35]); if (T < 7.5) return v ? F([3.95, .95, 7.75], [2.35, .78, 6.30]) : F([3.75, .85, 7.45], [2.35, .78, 6.30]); if (T > 12) return F([3.02, .74, 5.22], [3.86, .40, 7.5]); return v ? F([4.40, .34, 7.40], [3.44, .22, 6.45]) : F([4.20, .30, 7.20], [3.44, .20, 6.45]); }
    if (p === 'f-caso-fin') { if (T < 15.6) { const J = this.culpable === 'tyrion' ? [JARDIN.ty[0], .75, 0, .55] : JARDIN.p[this.culpable], k = J[0], f = this.fr || V(0, 0, 1), l = v ? 1.9 : 2.05, e = J[3], a = this.culpable === 'tyrion' ? .38 : .62; return { fijo: V(k.x + f.x * l + f.z * e, v ? .80 : .72, k.z + f.z * l - f.x * e), ve: V(k.x + f.x * .25, a, k.z + f.z * .25) }; } if (T < 21.4) return v ? F([4.35, .95, 8.45], [2.40, .58, 6.80]) : F([3.95, .85, 8.05], [2.45, .62, 6.66]); return v ? F([4.50, .66, 8.42], [2.48, foto ? .34 : .44, 6.95]) : F([4.40, .74, 8.50], [2.60, .50, 6.84]); } return null;
  }
}
export class Sabana extends EnJardin {
  get txt() { return { grito: '¡MI SÁBANA! Tendí tres. ¡Tres! Y ahí solo hay dos.', sospecha: 'Miiilo… ¿no la habrás enterrado?' }; }
  get prim() { return { o: SOGA, n: 'Tela', carta: 'La bajaron de muy arriba', ruta: [[2.9, 6.9], [3.4, 7.5], [4.1, 8.0], [SOGA.x, SOGA.z]] }; }
  suyo(E, j) {
    let tx = null; j.e.traverse(o => { if (o.material?.emissiveMap) tx = o.material.map; }); tx = tx.clone(); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.needsUpdate = true;
    this.fa_ = { nino: manta(1.06, .185, .33, tx), tyrion: manta(.74, .150, .27, tx), milo: manta(.37, .108, .175, tx) }; for (const k in this.fa_) { this.fa_[k].visible = false; E.add(this.fa_[k]); } this.gO = manta(.34, .11, .20, null, new THREE.MeshBasicMaterial()).children[0].geometry;
  }
  deOlor(color) { const g = new THREE.Group(), o = new THREE.Mesh(this.gO || new THREE.SphereGeometry(.2, 24, 18), new THREE.MeshBasicMaterial()); o.position.y = -.17; g.add(o); return { raiz: g, u: encarna(g, color) }; }
  coloca() { this.h.cara('seria'); for (const k in this.fa_) this.fa_[k].visible = false; this.fan_ = null; this.ghM = false; for (const n in this.ninos) this.tapa(this.ninos[n], false); this.tierras(); }
  lleva(g, P, u, an, t) { g.position.copy(P); g.rotation.set(.35 * an + Math.sin(t * 5) * .12, this.va.ry + Math.sin(t * 2.4) * .35, Math.sin(t * 6) * .16 * an, 'YXZ'); g.scale.set(1 + .10 * Math.sin(t * 7), 1 - .08 * Math.sin(t * 7), 1 + .10 * Math.cos(t * 6)); }
  primera(T, dt, t, una, vuela, son) {
    const m = this.m; this.pose(4.10, 7.62, .52 - 1.3 * suave(4.6, 7.4, T), dt); if (una('g')) { this.va = this.suelta('#9dffb8'); this.va.ry = .4; this.cv = this.curva([[4.72, 8.98], [4.55, 8.45], [3.75, 8.10], [2.55, 8.60]]); }
    const u = (T - 1.2) / 6.0, p = vuela(u, this.cv, .50); p.y += .95 * (1 - suave(.05, .34, u)); this.va.raiz.position.copy(p); this.va.ve = suave(.3, 1, T); m.mirar = p; m.alzaCab = .30 * suave(.8, 1.6, T) * (1 - suave(3.4, 4.6, T)); m.ladeaM = T > 5 && T < 8 ? .26 : 0; if (T > 1.3 && una('ro')) son.roce(SOGA, 1.4);
    if (T > 1.5 && una('a')) this.di('¡La descolgaron! Tú ahí no llegas ni con escalera.', 3); if (T > 5.2 && una('b')) this.di('Y se fue flotando. Con ese olor tan revuelto no se ve quién iba debajo.', 3.4);
  }
  // el fantasma sigue a quien lo lleva puesto
  sigue(t) {
    const F = this.fan_; if (F) { const g = this.fa_[F.k]; let x, z, r, y = 0; if (F.k === 'nino') { const n = this.ninos[this.culpable]; x = n.pos.x; z = n.pos.z; r = n.rumbo; y = .115 + Math.abs(Math.sin(t * 5)) * .018; } else { const q = this.b.p.punto('head', 0, 0, -.02, this._f ||= V()); x = q.x; z = q.z; r = this.b.p.rumbo + this.b.p.mira.y * .7; y = .05; } const k = suave(0, .45, t - F.t); g.visible = true; g.position.set(x, y, z); g.rotation.set(Math.sin(t * 2.1) * .03, r, Math.sin(t * 2.7) * .05); g.scale.set(1 + .25 * (1 - k), .15 + .85 * k, 1 + .25 * (1 - k)); if (F.k === 'nino') this.tapa(this.ninos[this.culpable], k > .8); }
    if (this.ghM) { const m = this.m, q = m.punto('head', 0, 0, -.012, this._g ||= V()), g = this.fa_.milo; g.visible = true; const a = m.rumbo + m.mira.y; g.position.set(q.x + Math.sin(a) * .028, Math.max(.012, q.y + .105 - .37), q.z + Math.cos(a) * .028); g.rotation.set(0, m.rumbo + m.mira.y * .8, Math.sin(t * 2.4) * .04); }
  }
  // bajo la tela, el torso se encoge para que nada la atraviese
  tapa(n, si) { n.h.torso.scale.setScalar(si ? .02 : 1); }
  disfraza(k) { this.fan_ = { k, t: this.h.t ?? this.reloj }; this.son.roce(this.b.pos, 1.6); this.son.boing(); }
  pillado(dt, T, t) {
    this.reloj = t; const h = this.h, m = this.m, b = this.b, q = this.culpable, una = z => this.una(z), N = NOMBRE[q], ty = q === 'tyrion', k = ty ? null : this.ninos[q], J = ty ? [JARDIN.ty[0], .75, .34, .55] : JARDIN.p[q], C = J[0]; h.bloqueo = true; h.objetivo(''); h.pista(''); m.jadeo = 0;
    if (una('a')) { h.cola = []; this.son.capa = 0; this.K0 = J[1]; this.fr = V(Math.sin(J[1]), 0, Math.cos(J[1])); if (k) k.encara = null; } const f = this.fr, l = J[2], D = ty ? .95 : .78; if (T < 15.6) { const P = V(C.x + f.x * D - f.z * l, 0, C.z + f.z * D + f.x * l); this.pose(P.x, P.z, Math.atan2(C.x - P.x, C.z - P.z), dt); m.mirar = V(C.x, ty ? .5 : .85, C.z); if (k) k.rumbo += ang(J[1] - k.rumbo) * Math.min(1, dt * 5); }
    if (ty) { const B = b.p; if (T < 6.6) { if (una('r')) { this.duerme(true); b.tr = 9; this.son.ronquido(b.pos, 1.6); } if (T > 3.2 && una('r2')) this.son.ronquido(b.pos, 2); } if (T > .9 && una('b')) this.di('Tyrion, mi amor… ¿tú sabes algo de mi sábana?', 3); if (T > 4.3 && una('c')) this.di(this.caso.nivel === 3 ? 'Ese recuerdo suyo era de otro rato…' : 'Donde dicen que estuvo, no estuvo…', 2.4); if (T > 7.0 && una('d')) { this.dor = false; B.almohada = B.alzaCab = 0; B.duerme = false; B.cierraOjos = 0; b.postura({ sentado: 1 }); b.pos.copy(C); B.rumbo = J[1]; this.disfraza('tyrion'); } if (T > 7) { B.alegria = 1; b.mirarA = T % 3 < 1.5 ? 'milo' : V(C.x + 2, .6, C.z + 3); } if (T > 8.0 && una('e')) this.di('¡Ay! ¡Un fantasma!', 2); if (T > 10.4 && una('f')) this.di('Un fantasma… con cola.', 2.2); if (T > 13.0 && una('g')) this.di('Él cree que no se nota.', 2.2); }
    else { if (T > .9 && una('b')) this.habla(N, `¿Yo? ¡Pero si yo ${ACTOS[this.caso.dice[q].acto].yo}!`, 2.8); if (T > 4.0 && una('c')) this.di(this.desmiente(q), 3.6); if (T > 4.4 && T < 9) { this.miraN = { [q]: V(C.x + f.x - f.z, .2, C.z + f.z + f.x) }; if (una('ca')) k.cara('seria'); } if (T > 7.8 && una('d')) this.habla(N, 'Bueno… puede ser.', 1.8); if (T > 9.8 && una('e')) { this.miraN = null; k.cara('feliz'); this.disfraza('nino'); } if (T > 10.4 && una('f')) this.habla(N, '¡Buuuu! ¡Soy un fantasma!', 2.6); if (T > 13.2 && una('g')) this.di('Un fantasma con zapatillas.', 2.2); }
    const gs = ty ? 7.0 : 9.8; if (T > gs + .2 && T < gs + 1.6) m.siente('alerta', .4); if (T > gs + 1.5 && una('lad')) { m.ladrar(); this.son.ladrido(1.15, null, false); h.onda(); } if (T > gs + 2 && T < 15.6) m.ladeaM = Math.floor(T * .8) % 2 ? .28 : -.2;
    // corte: la familia junto a la silla
    if (T > 15.6 && una('i')) { const p = V(1.86, 0, 7.02); if (ty) { b.pos.copy(p); b.p.rumbo = .95; b.p.vel = 0; b.mirarA = null; } else this.pone(k, p, .95); m.pos.set(3.30, 0, 6.78); m.rumbo = -1.2; m.vel = 0; m.ladeaM = 0; m.siempreSentado = true; m.siente('feliz', 2); this.son.capa = 1; h.cara('feliz'); } if (T > 15.6 && T < 20.9) { const g = this.fan_ && this.fa_[this.fan_.k].position; h.mirada = V(g.x, .8, g.z); m.mirar = V(g.x, .6, g.z); }
    if (T > 16.0 && una('j')) { this.di('Está bien. Pero la quiero limpia para la noche.', 2.8); this.di('Total… me queda la funda de la almohada.', 2.4); }
    this.otraMas(dt, T);
  }
  otraMas(dt, T) {
    const h = this.h, m = this.m, una = k => this.una(k);
    if (T > 21.4 && una('l')) { this.son.capa = 0; m.siempreSentado = false; this.ghM = true; m.pos.set(2.92, 0, 6.98); m.rumbo = 1.0; this.son.pata(.8); } if (T > 21.4) { m.siempreSentado = false; m.mirar = null; const v = .30 * (1 - suave(22.3, 22.7, T)); m.pos.x += Math.sin(m.rumbo) * v * dt; m.pos.z += Math.cos(m.rumbo) * v * dt; m.vel = v; h.mirada = m.punto('head', 0, 0, .05); m.alegria = 1; } if (T > 22.6 && una('m')) { h.cola = []; this.di('…¿Milo?', 2.6); }
    if (T > 24.4 && una('n')) { this.son.foto(); this.toma_(); } if (T > 25.3 && una('o')) { this.son.exito(); this.son.capa = 3; this.panel(); }
  }
  get pie() { return [`Hoy fue ${NOMBRE[this.culpable]}.`, 'Yo no vi nada. Buuu.']; }

}
export { V, AB, RA, JARDIN, clamp, suave, ang };
