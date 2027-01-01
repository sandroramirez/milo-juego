// ¿Quién fue?: un misterio corto en la casa. Hoy falta una media; Milo junta tres pistas con la nariz y señala al culpable con un ladrido.
import * as THREE from 'three';
import { clone as clona } from '../lib/SkeletonUtils.js';
import { Milo, angulo } from './milo.js';
import { espectro } from './fase2.js';
import { etiqueta } from './cosas.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), $ = id => document.getElementById(id), hacia = (v, m, k, dt) => v + (m - v) * (1 - Math.exp(-k * dt)), clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), suave = (a, b, t) => { t = clamp((t - a) / (b - a)); return t * t * (3 - 2 * t); }, hip = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
// la copia de prueba lo enseña siempre; en el juego, solo con ?caso=media
export const casoDeHoy = () => document.documentElement.dataset.caso || new URLSearchParams(location.search).get('caso') || '';
const CAMA = V(2.42, 0, .35), MEDIA = V(-.72, 0, 1.22), TY = V(-.95, 0, -1.05), RT = 1.15, HUELLA = V(.62, 0, .28);
const CARTA = { lana: ['Volaba alto', 'El ladrón es más alto que Milo'], baba: ['Pata grande', 'Su huella es el doble de la tuya'], siesta: ['Coartada', 'Milo estaba dormido'] };
// media tejida a rayas, acostada en el piso: caña, talón y punta
export function media(mat) {
  const s = new THREE.Shape(); s.moveTo(-.033, .135); s.lineTo(.033, .135); s.lineTo(.030, .010); s.bezierCurveTo(.030, -.010, .050, -.018, .085, -.022); s.bezierCurveTo(.128, -.028, .128, -.088, .085, -.088); s.lineTo(.005, -.088); s.bezierCurveTo(-.040, -.088, -.042, -.040, -.034, 0); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: .006, bevelEnabled: true, bevelSize: .010, bevelThickness: .012, bevelSegments: 5, curveSegments: 14 }); g.translate(0, 0, .012); { const u = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < u.count; i++) { const x = p.getX(i), y = p.getY(i), pie = clamp((x - .015) / .05); u.setXY(i, .5, clamp(y > -.01 && !pie ? .42 + (y + .01) * 3.6 : .42 - (x + .03) * 2.6)); } }
  let m = mat; if (!m) { const c = document.createElement('canvas'); c.width = 64; c.height = 256; const x = c.getContext('2d'); for (let i = 0; i < 12; i++) { x.fillStyle = i % 2 ? '#fbf0da' : '#2f9a64'; x.fillRect(0, i * 21.4, 64, 22); } x.fillStyle = 'rgba(20,40,20,.10)'; for (let i = 0; i < 64; i++) x.fillRect(0, i * 4, 64, 1); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; m = new THREE.MeshStandardMaterial({ map: t, roughness: .97, envMapIntensity: .5 }); }
  const o = new THREE.Mesh(g, m), q = new THREE.Group(); o.rotation.x = -Math.PI / 2; o.castShadow = o.receiveShadow = !mat; q.add(o); return q;
}
function pisada(color) { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#fff'; for (const [a, b, r, s] of [[64, 82, 27, 22], [24, 54, 11, 16], [48, 28, 11, 17], [80, 28, 11, 17], [104, 54, 11, 16]]) { x.beginPath(); x.ellipse(a, b, r, s, 0, 0, 7); x.fill(); } const t = new THREE.CanvasTexture(c), m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: t, color, transparent: true, opacity: 0, depthWrite: false, toneMapped: false })); m.geometry.rotateX(-Math.PI / 2); m.geometry.rotateY(Math.PI); return m; }
export class Caso {
  constructor(his, { hermano, molde, movil }) {
    Object.assign(this, { h: his, m: his.miloR, b: hermano, W: his.mundo, son: his.son, e: his.escena, molde, movil, t: 0, hecho: {}, hall: new Set(), foco: 0, tarde: 0, dentro: true, esc: null, g: null, fan: [], quieto: 0, disi: 0 });
    const E = this.e; this.izq = media(); this.izq.position.copy(MEDIA); this.izq.rotation.y = .7; this.der = media(); E.add(this.izq, this.der);
    const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 2, 32, 32, 32); g.addColorStop(0, 'rgba(24,14,10,.62)'); g.addColorStop(.55, 'rgba(24,14,10,.34)'); g.addColorStop(1, 'rgba(24,14,10,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); this.som = new THREE.Mesh(new THREE.PlaneGeometry(.62, 1.25), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false })); this.som.geometry.rotateX(-Math.PI / 2); this.som.position.y = .004; E.add(this.som);
    const cu = l => new THREE.CatmullRomCurve3(l.map(p => V(p[0], .05, p[1])));
    this.fu = [
      { id: 'lana', n: 'Lana', c: '#6fe08e', o: MEDIA, r: .55, ruta: cu([[1.5, 1.35], [.7, 1.55], [0, 1.5], [MEDIA.x + .1, MEDIA.z]]) },
      { id: 'baba', n: 'Baba', c: '#5cc8ff', o: HUELLA, r: .50, ruta: cu([[1.7, .95], [1.35, .55], [1.0, .35], [HUELLA.x, HUELLA.z]]) },
      { id: 'siesta', n: 'Siesta', c: '#ffb13d', o: CAMA, r: .66, ruta: cu([[.9, 1.1], [1.5, 1.0], [1.95, .75], [CAMA.x - .1, CAMA.z + .05]]) }
    ]; for (const f of this.fu) { f.rgb = new THREE.Color(f.c); f.e = etiqueta(f.n, f.c); E.add(f.e); }
    // las huellas del ladrón: cruzan la sala; la última queda junto a la de Milo para comparar
    this.hu = Array.from({ length: 9 }, (_, i) => { const u = i / 8, p = pisada('#1e8fe0'); p.position.set(1.02 - 1.25 * u, .008, .62 - 1.05 * u); const a = Math.atan2(-1.25, -1.05); p.position.x += Math.cos(a) * (i % 2 ? .075 : -.075); p.position.z -= Math.sin(a) * (i % 2 ? .075 : -.075); p.rotation.y = a; p.scale.setScalar(.135); E.add(p); return p; }); this.hm = pisada('#f09a10'); this.hm.scale.setScalar(.050); E.add(this.hm);
  }
  una(k) { if (this.hecho[k]) return false; this.hecho[k] = 1; return true; }
  ir(p) { this.h.ir(p); this.t = 0; this.hecho = {}; this.quieto = 0; }
  di(t, s = 3.4) { this.h.di(t, s); }
  calla() { this.h.cola = []; this.h.hablando = 0; }
  carta(k) { const [a, b] = CARTA[k]; $('t-nombre').textContent = a; $('t-nivel').textContent = b; const c = $('truco'); c.querySelectorAll('i').forEach((q, i) => q.classList.toggle('on', i < this.hall.size)); c.classList.remove('on'); void c.offsetWidth; c.classList.add('on'); document.body.classList.add('carta'); clearTimeout(this.h.tCarta); this.h.tCarta = setTimeout(() => document.body.classList.remove('carta'), 3300); this.son.exito(); this.h.anuncia(`${a}. ${b}.`); }
  entra() {
    const h = this.h, m = this.m, b = this.b, W = this.W; h.alGuardar = null; h.alPremiar = null; h.salta(false, true); h.terminado = true; h.premio.visible = false; W.abre = false; W.abierta = 0; W.puerta.rotation.y = 0; W.cPuerta.fuera = false; for (const g of W.galletas) g.visible = false; $('galletas').style.visibility = 'hidden';
    m.pos.set(1.86, 0, .62); m.rumbo = -1.15; b.para(); b.encara = null; b.libreDeChoque = true; b.pos.copy(TY); b.p.rumbo = RT; b.p.alegria = .1; this.duerme(true); { const s = Math.sin(RT), c = Math.cos(RT); this.der.position.set(TY.x + c * .17 - s * .02, .002, TY.z - s * .17 - c * .02); this.der.rotation.y = RT + 2.0; }
    h.bloqueo = true; h.objetivo(''); h.pista(''); h.cola = []; this.son.tema = 'casa'; this.son.pista = ''; this.son.capa = 0; Object.assign(h.quiereP, { b: 0, a: 0, bz: 0 }); h.corte = true; this.ir('f-caso0');
  }
  // Tyrion: dormido de verdad, o haciéndose el dormido
  duerme(si) { if (this.dor === si) return; this.dor = si; this.b.postura({ q: { agachar: 1 }, duerme: si }); this.b.p.almohada = si ? .05 : 0; this.b.p.alzaCab = si ? 0 : .22; }
  // espía cuando Milo no lo mira; en cuanto Milo se vuelve hacia él, cabeza al piso y a roncar
  disimula(dt) { const m = this.m, b = this.b, d = hip(m.pos, b.pos), a = Math.abs(angulo(Math.atan2(b.pos.x - m.pos.x, b.pos.z - m.pos.z) - m.rumbo)), visto = a < .75 || d < .8; this.disi = clamp(this.disi + (visto ? dt : -dt * .8), 0, 1.3); if (this.disi > .75 && !this.dor) { this.duerme(true); b.tr = .25; } else if (this.disi < .05 && this.dor && this.t > 4) this.duerme(false); b.mirarA = this.dor ? null : 'milo'; }
  perro(color, p, r) { const g = clona(this.molde), M = espectro(color), v = new Set(); g.traverse(o => { if (o.isMesh) { if (v.has(o.geometry)) o.visible = false; v.add(o.geometry); o.material = M; o.castShadow = o.receiveShadow = false; } }); M.color.multiplyScalar(1.9); const k = new Milo({ scene: g }); k.pos.copy(p); k.rumbo = r; this.e.add(k.grupo); const f = { k, raiz: k.grupo, m: M.userData.k, M }; this.fan.push(f); return f; }
  sombraMedia(color) { const M = espectro(color), o = media(M); M.color.multiplyScalar(1.9); this.e.add(o); const f = { raiz: o, m: M.userData.k, media: true, M }; this.fan.push(f); return f; }
  // --- la nariz
  olor(P, C, N, t) {
    const F = this.fu.filter(f => !this.hall.has(f.id)), p = V(), n = F.length && this.h.paso === 'f-caso'; for (let i = 0; i < N; i++) { const f = F[i % (F.length || 1)]; if (!n) { C[i * 4 + 3] = 0; continue; } const h = (i * .61803) % 1, h2 = (i * .7548) % 1, o = f.o; let a; if (i % 5) { const u = (h + t * .05) % 1; f.ruta.getPointAt(u, p); p.x += Math.sin(t * 1.3 + i) * .035 + (h2 - .5) * .07; p.z += Math.cos(t * 1.1 + i * 2) * .035; p.y = .03 + .06 * h2; a = Math.min(1, u * 7) * (.75 + .6 * u); } else { const u = (h + t * .22) % 1, an = i * 2.4 + t * .4; p.set(o.x + Math.cos(an) * .17 * (1 - u * .4), .05 + u * .34, o.z + Math.sin(an) * .17 * (1 - u * .4)); a = (1 - u) * 1.2; } P[i * 3] = p.x; P[i * 3 + 1] = p.y; P[i * 3 + 2] = p.z; C[i * 4] = f.rgb.r; C[i * 4 + 1] = f.rgb.g; C[i * 4 + 2] = f.rgb.b; C[i * 4 + 3] = a; }
  }
  husmea(dt) {
    const m = this.m, libre = this.h.paso === 'f-caso' && !this.esc; let cerca = null; for (const f of this.fu) { const o = f.o, d = hip(o, m.boca), v = libre && !this.hall.has(f.id) ? clamp((2.1 - d) / .7) * m.N : 0; f.e.position.set(o.x, .38, o.z); f.e.material.opacity = hacia(f.e.material.opacity, v, 8, dt); if (libre && !this.hall.has(f.id) && d < f.r && (!cerca || d < cerca.d)) cerca = { f, d }; }
    if (cerca && m.N > .6) { this.th = (this.th || 0) + dt; if (this.th > .5) { this.th = 0; this.escena(cerca.f.id); } } else this.th = 0; return cerca;
  }
  escena(id) { const h = this.h; this.esc = { id, t: 0, u: {}, d: { lana: 8.6, baba: 8.4, siesta: 9.2 }[id] }; h.bloqueo = true; h.pista(''); h.objetivo(''); h.cola = []; h.control.fijo.abajo = h.control.fijo.pata = h.control.fijo.agachar = 0; this.kf = 0; this.son.clic(2); }
  pose(x, z, r, dt, k = 4) { const m = this.m; m.pos.x = hacia(m.pos.x, x, k, dt); m.pos.z = hacia(m.pos.z, z, k, dt); m.rumbo += angulo(r - m.rumbo) * (1 - Math.exp(-5 * dt)); }
  rueda(dt, t) {
    const s = this.esc, m = this.m, T = s.t += dt, una = k => s.u[k] ? false : (s.u[k] = 1), son = this.son; m.quiere.abajo = 0; m.quiere.pata = 0; m.jadeo = 0;
    const vuela = (f, pts, u, alto) => { const p = V(); pts.getPoint(clamp(u), p); const an = clamp(u * 8) * clamp((1 - u) * 8); f.raiz.position.set(p.x, .03 + alto * suave(0, .16, u) + Math.sin(t * 9) * .018 * an, p.z); f.raiz.rotation.set(1.25 * suave(0, .14, u) + Math.sin(t * 9 + 1) * .10 * an, f.ry, 0); return f.raiz.position; };
    if (s.id === 'lana') { this.pose(-.20, 1.02, -.9, dt); if (una('g')) { this.va = this.sombraMedia('#6fe08e'); this.va.ry = 1.9; this.cv = new THREE.CatmullRomCurve3([V(-.98, 0, 1.02), V(-.80, 0, .72), V(-.30, 0, .30), V(.15, 0, -.30)]); }
      const p = vuela(this.va, this.cv, (T - 1.0) / 5.4, .43); m.mirar = p; m.alzaCab = .26 * suave(1.6, 2.6, T) * (1 - suave(7, 8, T)); if (T > 1.2 && una('r')) son.roce(MEDIA, 1.2); if (T > 2.0 && una('a')) this.di('¡Mírala, cómo se iba! Por el aire, bien arriba.', 3); if (T > 5.0 && una('b')) { m.ladeaM = .26; this.di('Tú ahí no llegas ni en puntitas, mi amor.', 3); } if (T > 5 && T < 8) m.ladeaM = .26; }
    if (s.id === 'baba') { this.pose(.92, .10, -.62, dt); this.hu.forEach((p, i) => { const k = suave(.8 + i * .34, 1.1 + i * .34, T); p.material.opacity = .95 * k * (1 - suave(7.6, 8.4, T)); p.scale.setScalar(.135 * (1 + .5 * (1 - k))); if (k > .3 && una('p' + i)) son.pata(.9, p.position, true); }); if (T > 3.9 && T < 7.4) m.quiere.pata = T < 4.7 || T > 5.2 && T < 6.0 ? 1 : 0; if (T > 4.7 && una('m')) { const f = m.punto('fpawR', 0, 0, .02, V()); this.hm.position.set(f.x, .009, f.z); this.hm.rotation.y = m.rumbo; son.pata(.6); } this.hm.material.opacity = suave(4.7, 5.0, T) * (1 - suave(7.6, 8.4, T)); m.mirar = T < 4 ? this.hu[Math.min(8, Math.max(0, (T - .8) / .34 | 0))].position : null;
      if (T > 2.2 && una('a')) this.di('Patas grandotas. Y babosas, además.', 2.8); if (T > 5.2 && una('b')) this.di('La tuya, al lado, parece un botoncito.', 2.8); }
    if (s.id === 'siesta') { this.pose(1.98, 1.42, 2.72, dt); if (una('g')) { const d = this.dz = this.perro('#ffb13d', V(CAMA.x, .075, CAMA.z - .06), .12); Object.assign(d.k, { duerme: true, cierraOjos: 1, costado: 0, almohada: .03, alegria: .1 }); d.k.quiere.agachar = 1; this.va = this.sombraMedia('#6fe08e'); this.va.ry = -.3; this.cv = new THREE.CatmullRomCurve3([V(1.9, 0, -.55), V(2.2, 0, -.52), V(2.55, 0, -.50), V(2.85, 0, -.5)]); }
      const u = (T - 3.2) / 3.4; vuela(this.va, this.cv, .12 + .88 * clamp(u), .43); this.va.ve = suave(0, .1, u) * (1 - suave(.85, 1, u)); this.dz.k.patalea = T > 4 && T < 6 ? .8 : 0; m.mirar = T < 3.2 ? this.dz.k.pos : this.va.raiz.position; m.ladeaM = T > 1 && T < 4 ? .24 : 0; if (T > .8 && una('r')) son.ronquido(CAMA, .5); if (T > 3.6 && una('r2')) son.ronquido(CAMA, .5);
      if (T > 1.2 && una('a')) this.di('Ese eres tú: dormido como una piedra.', 2.6); if (T > 4.2 && una('b')) this.di('Y la media pasó por detrás. ¡Tienes coartada, Milo!', 3.4); if (T > 7 && una('f')) m.siente('feliz', 3); }
    if (T > s.d) { for (const k of this.fan) k.raiz.removeFromParent(); this.fan = []; m.quiere.pata = 0; m.mirar = null; m.ladeaM = 0; m.alzaCab = 0; for (const p of this.hu) p.material.opacity = 0; this.hm.material.opacity = 0; this.esc = null; this.hall.add(s.id); this.h.bloqueo = false; this.carta(s.id); this.quieto = 0; this.son.capa = 1 + this.hall.size; if (this.hall.size === 3) { this.ir('f-caso-acusa'); } }
  }
  // --- ladrar es acusar
  alLadrar() {
    const p = this.h.paso, m = this.m, dT = hip(m.pos, this.b.pos), h = this.h; if (this.esc || this.h.bloqueo) return;
    if (p === 'f-caso') { if (dT < 1.7) { this.duerme(true); this.disi = 1.3; this.b.tr = 9; this.son.ronquido(this.b.pos, 1.5); this.calla(); const n = 3 - this.hall.size; this.di(this.nb ? `Con pruebas, detective. Te ${n > 1 ? 'faltan ' + n + ' pistas' : 'falta una pista'}.` : 'Shhh, déjalo. Pobrecito, lleva toda la tarde durmiendo.', 3.2); this.nb = 1; } return; }
    if (p !== 'f-caso-acusa') return; this.calla(); const dA = h.dist(), dC = hip(m.pos, CAMA);
    if (dT < 1.7 && dT < dA) return this.ir('f-caso-fin'); if (dC < 1.35) { m.siente('culpa', 3.4); this.di('¿Te entregas? ¡Pero si estabas dormido! Esa cara de culpa la traes de fábrica.', 4); return; }
    if (dA < 2.0) { m.ladeaM = .2; this.di(this.ya ? 'Sigo diciendo que no fui.' : '¿Yo? ¿Robarme mi propia media? Bueno… una vez pasó. Pero hoy no.', 4); this.ya = 1; return; } this.di('¿A quién acusas? ¿Al sofá?', 2.6);
  }
  actualizar(dt, t) {
    this.noche = hacia(this.noche || 0, this.esc && this.esc.t < this.esc.d - .9 ? .62 : 0, 3, dt);
    this.t += dt; const h = this.h, m = this.m, b = this.b, T = this.t, p = h.paso; h.mirada = null; if (this.esc) this.rueda(dt, t); this.kf = hacia(this.kf || 0, this.esc && this.esc.t < this.esc.d - 1 ? 1 : 0, 4, dt); for (const f of this.fan) { f.k?.actualizar(dt, t); f.m.value = this.kf * (f.ve ?? 1) * (f.media ? 1 : .8); } const cerca = this.husmea(dt);
    switch (p) {
      case 'f-caso0': this.empieza(dt, T); break;
      case 'f-caso': { const n = this.hall.size; this.quieto += dt; this.disimula(dt); if (!this.esc) { h.objetivo(`Busca pistas con la nariz: ${n} de 3`); h.pista(T < 1 ? '' : m.N < .4 ? cerca ? 'Huele de cerca con [abajo]' : n < 1 ? 'Baja el hocico con [abajo] y sigue un color' : '' : ''); const f = this.fu.find(q => !this.hall.has(q.id)); if (f && this.quieto > 30 && this.quieto % 9 < 4 && m.vel < .3) m.mirar = V(f.o.x, .12, f.o.z); if (this.quieto > 55 && f) { this.quieto = 20; this.di({ lana: 'La media que quedó debe oler a algo, ¿no?', baba: 'Alguien dejó el piso mojado junto a la alfombra.', siesta: '¿Y tú dónde estabas, Milo? ¿En tu cama?' }[f.id], 3.4); } } else if (this.dor && this.esc.id !== 'siesta') this.duerme(false); break; }
      case 'f-caso-acusa': this.disimula(dt); this.quieto += dt; if (T > 1.4 && this.una('a')) this.di('Más alto que tú, pata grande y baba. Mmm… ¿Quién será?', 3.8); h.objetivo('¿Quién fue? Ladra delante del culpable'); h.pista(T > 5 && !this.acerca && T < 30 ? 'Acércate a un sospechoso y usa [ladrar]' : ''); if (this.quieto > 40) { this.quieto = 0; this.di('Alguien ronca demasiado fuerte para estar dormido…', 3.4); } break;
      case 'f-caso-fin': this.pillado(dt, T, t); break;
    }
    b.actualizar(dt, t, m); { const q = b.p.punto('spine1', 0, 0, .04, this._s ||= V()); this.som.position.set(q.x, .004, q.z); this.som.rotation.y = b.p.rumbo; this.som.scale.set(1, b.p.S > .5 ? .72 : 1, b.p.S > .5 ? .72 : 1); }
    if (this.enB) this.cuelga(this.der, b.p, 1); if (this.enM) this.cuelga(this.izq, m, 0);
  }
  cuelga(o, p, G) { p.llevando = 'media'; p.punto('head', 0, G ? -.115 : -.046, G ? .175 : .112, o.position); o.rotation.set(-Math.PI / 2 + .1, p.rumbo + (G ? 1.2 : 0), 0, 'YXZ'); o.children[0].rotation.z = G ? 0 : 1.38; if (!G) { const a = p.rumbo; o.position.x -= Math.cos(a) * .02; o.position.z += Math.sin(a) * .02; } }
  empieza(dt, T) {
    const h = this.h, m = this.m, una = k => this.una(k); h.bloqueo = true; h.pista(''); h.objetivo(''); m.jadeo = 0; this.duerme(true); const dz = T < 3.7; m.forzado = T < 4.1; m.quiere.agachar = T < 4.1 ? 1 : 0; m.duerme = dz; if (!dz && T < 4) m.cierraOjos = 0; m.alegria = dz ? .05 : .5; if (h.ocio) h.ocio.zz = dz; if (!dz) m.duerme = false;
    if (T > .5 && una('t')) h.titulo('¿Quién fue?', 'La media perdida'); if (T > 1.2 && una('r')) this.son.suspiro(); if (T > 3.7 && una('a')) { m.cierraOjos = 0; h.cola = []; this.son.sorpresa(); m.siente('alerta', 1.6); this.di('¡MI MEDIA! Tejí dos. ¡Dos! Y aquí hay una sola.', 3.6); Object.assign(h.quiereP, { b: -.35, a: -.9, bz: .2 }); } if (T > 4.3 && T < 7.6) h.mirada = V(MEDIA.x, .1, MEDIA.z); m.mirar = T > 3.8 && T < 7.7 ? V(-1.5, .9, 1.4) : null;
    if (T > 7.5 && una('b')) { Object.assign(h.quiereP, { b: 0, a: 0, bz: 0 }); m.siente('culpa', 3.0); this.di('Miiilo… ¿otra vez?', 2.4); } if (T > 7.5) m.mirar = T < 10.6 ? V(.5, 1.0, 1.3) : null; if (T > 10.4 && una('c')) { m.siente('tierno', 2.5); this.di('¿Esta vez no fuiste tú? Bueno. Entonces usa esa nariz y dime quién.', 3.8); } m.ladeaM = T > 10.6 && T < 13 ? .28 : 0;
    if (T > 13.6) { m.ladeaM = 0; m.mirar = null; h.bloqueo = false; this.son.capa = 1; this.ir('f-caso'); }
  }
  // el gran ladrón: ronca más fuerte, abre un ojo, y se levanta con la prueba debajo
  pillado(dt, T, t) {
    const h = this.h, m = this.m, b = this.b, B = b.p, una = k => this.una(k), P = V(TY.x + Math.sin(RT + .25) * 1.15, 0, TY.z + Math.cos(RT + .25) * 1.15); h.bloqueo = true; h.objetivo(''); h.pista(''); m.jadeo = 0;
    if (T < 11.4) this.pose(P.x, P.z, Math.atan2(TY.x + Math.sin(RT) * .4 - P.x, TY.z + Math.cos(RT) * .4 - P.z), dt);
    if (una('a')) { h.cola = []; this.son.capa = 0; this.duerme(true); b.mirarA = null; b.tr = 9; this.son.ronquido(b.pos, 1.7); } if (T > 1.5 && una('b')) this.son.ronquido(b.pos, 2.1); if (T > 1.2 && una('c')) this.di('Ronca fuerte. Demasiado fuerte.', 2.4); if (T < 8) m.ladeaM = T > 1.4 && T < 6 ? .26 : 0;
    // abre los ojos apenas, te ve, y los cierra de golpe
    if (T > 3.8 && T < 7) { B.duerme = false; B.cierraOjos = T > 4.0 && T < 5.5 ? .42 : 1; B.almohada = .05; if (T > 4.0 && T < 5.5) b.mirarA = 'milo'; else b.mirarA = null; } if (T > 4.1 && una('d')) this.son.clic(1); if (T > 5.7 && una('e')) this.son.ronquido(b.pos, .7);
    if (T > 6.9 && una('f')) { m.ladrar(); this.son.ladrido(1, null, false); h.onda(); } if (T > 7.25 && una('g')) { this.dor = false; B.almohada = B.alzaCab = 0; B.siente('culpa', 9); b.postura({ sentado: 1 }); B.cierraOjos = 0; this.son.sorpresa(); this.der.position.set(TY.x + Math.sin(RT) * .50, .002, TY.z + Math.cos(RT) * .50); this.der.rotation.y = RT + 1.5; } if (T > 7.2 && T < 11.4) { B.siente('culpa', .5); b.mirarA = T < 8.4 || T > 9.6 && T < 10.3 ? 'milo' : V(TY.x + 1.2, .9, TY.z - 1.6); }
    if (T > 8.0 && una('h')) this.di('¡Tyrion! ¡Mi media!', 2.6); if (T > 8.4 && T < 11) m.siente('feliz', .4);
    // corte: junto al sillón, con la media en la boca
    if (T > 11.4 && una('i')) { this.enB = true; b.pos.set(-.86, 0, 2.02); B.rumbo = 1.75; B.vel = m.vel = 0; b.mirarA = V(-1.62, 1.1, 1.35); m.pos.set(-.30, 0, .72); m.rumbo = -.35; m.siempreSentado = true; this.son.capa = 1; h.cara('feliz'); this.izq.visible = true; }
    if (T > 11.4 && T < 20.4) { B.siente(T < 13.2 ? 'culpa' : 'tierno', .4); h.mirada = B.punto('head', 0, 0, .05); m.mirar = B.punto('head', 0, 0, .05); B.alegria = T > 16 ? .9 : .15; } if (T > 11.9 && una('j')) this.di('A ver… ¿dormías con ella porque huele a mí?', 3.4); if (T > 13.4 && una('j2')) this.son.gemido(b.pos); if (T > 15.8 && una('k')) { this.di('Ay, mi grandote. Quédatela, pues.', 2.6); this.di('Total… me queda la otra.', 2.2); }
    // la otra ya no está donde estaba
    if (T > 20.9 && una('l')) { this.son.capa = 0; m.siempreSentado = false; this.enM = true; m.pos.set(-.32, 0, 1.30); m.rumbo = 1.45; this.son.pata(.8); } if (T > 20.9) { m.mirar = T > 22.3 ? h.camara.position : null; if (T > 22.3) { m.siente('culpa', .4); } else { m.pos.x += .30 * dt * (1 - suave(21.9, 22.3, T)); m.vel = .30 * (1 - suave(21.9, 22.3, T)); } h.mirada = m.punto('head', 0, 0, .05); b.mirarA = 'milo'; B.siente('alerta', .4); } if (T > 22.2 && una('m')) { h.cola = []; this.di('…¿Milo?', 2.6); }
    if (T > 24.0 && una('n')) { this.son.foto(); this.toma_(); } if (T > 24.9 && una('o')) { this.son.exito(); this.son.capa = 3; this.panel(); }
  }
  toma_() { this.h.fotoGrande?.(1080, 1350, this.encuadre(true)).then(c => { const x = c.getContext('2d'), g = x.createLinearGradient(0, 1040, 0, 1350); g.addColorStop(0, 'rgba(30,16,10,0)'); g.addColorStop(1, 'rgba(30,16,10,.82)'); x.fillStyle = g; x.fillRect(0, 1040, 1080, 310); x.textAlign = 'center'; x.fillStyle = '#fbf0da'; x.font = '800 78px Grandstander, system-ui, sans-serif'; x.fillText('Hoy fue Tyrion.', 540, 1225); x.font = '600 46px Nunito, system-ui, sans-serif'; x.fillText('Yo solo miraba.', 540, 1290); this.fotoC = c; }).catch(e => console.error(e)); }
  panel() {
    const d = document.createElement('div'); d.className = 'panel caso'; d.id = 'anio'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Caso resuelto'); d.innerHTML = '<div><figure><img alt="Milo con una media en la boca; detrás, Tyrion con la otra"></figure><h2>Caso resuelto</h2><p>Hoy fue Tyrion. Milo solo miraba. Eso dice él.</p><div class="fila"><button class="gran">Compartir la foto</button><button class="suave" data-a="otra">Repetir el caso</button><button class="suave" data-a="portada">Volver a la portada</button></div></div>'; if (this.fotoC) d.querySelector('img').src = this.fotoC.toDataURL('image/jpeg', .92); else { d.querySelector('figure').remove(); d.querySelector('.gran').hidden = true; } if (document.documentElement.dataset.caso) { d.querySelector('.gran').hidden = true; } document.body.append(d);
    d.querySelector('.gran').onclick = () => this.fotoC.toBlob(async q => { const f = new File([q], 'Milo_caso_media.jpg', { type: 'image/jpeg' }); if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); return; } catch (e) { if (e.name === 'AbortError') return; } } const a = document.createElement('a'); a.href = URL.createObjectURL(q); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 9000); }, 'image/jpeg', .92);
    d.querySelector('[data-a=portada]').onclick = () => location.reload(); d.querySelector('[data-a=otra]').onclick = () => { d.remove(); this.repite(); $('juego').focus(); };
  }
  repite() { const m = this.m, b = this.b; this.enB = this.enM = false; m.llevando = b.p.llevando = null; this.hall.clear(); this.ya = this.nb = 0; this.disi = 0; this.dor = undefined; this.fotoC = null; m.siempreSentado = false; m.mirar = null; m.ladeaM = 0; this.izq.position.copy(MEDIA); this.izq.rotation.set(0, .7, 0); this.izq.children[0].rotation.z = 0; this.der.rotation.set(0, 0, 0); this.entra(); }
  toma() { return this.encuadre(); }
  encuadre(foto) {
    const v = foto || innerWidth < innerHeight, p = this.h.paso, T = this.t, s = this.esc, F = (a, b) => ({ fijo: V(...a), ve: V(...b) });
    if (s) { if (s.id === 'lana') return v ? F([1.35, .62, 2.1], [-.35, .24, .75]) : F([1.05, .55, 1.95], [-.35, .24, .75]); if (s.id === 'baba') return v ? F([-.55, 1.0, 1.32], [.50, 0, .14]) : F([-.28, .62, .88], [.58, .02, .12]); return v ? F([.62, .80, 1.15], [2.25, .24, .62]) : F([.95, .68, .95], [2.25, .22, .42]); }
    if (p === 'f-caso0') { if (T < 4.5) return v ? F([.85, .38, 1.35], [1.95, .36, .50]) : F([1.0, .32, 1.25], [1.95, .16, .48]); if (T < 7.5) return v ? F([.55, .75, 2.15], [-1.25, .58, 1.3]) : F([.35, .62, 2.05], [-1.35, .55, 1.25]); if (T > 12) return F([2.78, .62, .20], [.9, .22, 1.04]); return v ? F([.75, .30, .95], [1.95, .20, .55]) : F([.95, .28, .95], [1.95, .18, .55]); }
    if (p === 'f-caso-fin') { if (T < 11.4) return T > 3.7 && T < 6.8 ? v ? F([-.12, .22, -.10], [-.60, .19, -.88]) : F([-.10, .17, -.22], [-.58, .17, -.86]) : v ? F([.75, .62, .55], [-.45, .22, -.80]) : F([.55, .55, .50], [-.45, .22, -.80]); if (T < 20.9) return v ? F([.75, .72, 2.1], [-1.10, .55, 1.50]) : F([.65, .62, 1.95], [-1.15, .55, 1.50]); return v ? F([1.35, .42, 1.95], [-.42, .38, 1.58]) : F([.85, .34, 1.70], [-.55, .36, 1.58]); }
    return null;
  }
}
