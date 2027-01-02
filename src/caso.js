// ¿Quién fue?: un misterio corto por día. Aquí está el motor común (preguntar, oler, recordar, acusar) y la travesura de la media; la del jardín está en sabana.js.
import * as THREE from 'three';
import { angulo } from './milo.js';
import { FORMA } from './hermano.js';
import { encarna, perroDeOlor, Humo } from './recuerdo.js';
import { etiqueta } from './cosas.js';
import { Nino } from './ninos.js';
import { casoDelDia, diaN, apunta, libro, ACTOS, MAPAS, HISTORIAS, NOMBRE, SOSPECHOSOS } from './casos.js';
import { clone as clona } from '../lib/SkeletonUtils.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), $ = id => document.getElementById(id), hacia = (v, m, k, dt) => v + (m - v) * (1 - Math.exp(-k * dt)), clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), suave = (a, b, t) => { t = clamp((t - a) / (b - a)); return t * t * (3 - 2 * t); }, hip = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
// la copia de prueba lo enseña siempre; en el juego, solo con ?caso=media
export const casoDeHoy = () => document.documentElement.dataset.caso || new URLSearchParams(location.search).get('caso') || '';
const CAMA = V(2.42, 0, .35), MEDIA = V(-.72, 0, 1.22), TY = V(-.95, 0, -1.05), RT = 1.15, llano = () => 0;
// sitio: o = dónde, f = hacia dónde mira la cámara, c = por dónde pasa el objeto al fondo, ruta = el rastro
const CASA = {
  milo: CAMA, cama: 'en tu cama', cerca: 1.0, ini: [1.86, .62, -1.15], ty: [TY, RT], p: { lucia: [V(1.78, 0, 1.98), -2.5, .30, .55], mateo: [V(.20, 0, -1.90), .05, -.24, -.45] },
  s: { mesa: { o: V(.60, 0, .20), f: 2.38, c: [[1.85, 1.05], [1.45, .45], [1.15, .02]], ry: 2.2, ruta: [[1.7, 1.15], [1.35, .8], [1.0, .45], [.60, .20]] }, alfombra: { o: V(.45, 0, 1.88), f: .52, c: [[1.25, 2.28], [.5, 2.30], [-.45, 2.28]], ry: 0, ruta: [[1.7, 1.0], [1.2, 1.25], [.8, 1.55], [.45, 1.88]] }, sofa: { o: V(-1.45, 0, -.08), f: -1.80, c: [[-1.95, .85], [-1.96, 0], [-1.95, -.9]], ry: 1.4, ruta: [[1.3, .95], [.3, .75], [-.7, .35], [-1.45, -.08]] } }
};
// media tejida a rayas, acostada en el piso: caña, talón y punta
export function media(mat) {
  const s = new THREE.Shape(); s.moveTo(-.033, .135); s.lineTo(.033, .135); s.lineTo(.030, .010); s.bezierCurveTo(.030, -.010, .050, -.018, .085, -.022); s.bezierCurveTo(.128, -.028, .128, -.088, .085, -.088); s.lineTo(.005, -.088); s.bezierCurveTo(-.040, -.088, -.042, -.040, -.034, 0); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: .006, bevelEnabled: true, bevelSize: .010, bevelThickness: .012, bevelSegments: 5, curveSegments: 14 }); g.translate(0, 0, .012); { const u = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < u.count; i++) { const x = p.getX(i), y = p.getY(i), pie = clamp((x - .015) / .05); u.setXY(i, .5, clamp(y > -.01 && !pie ? .42 + (y + .01) * 3.6 : .42 - (x + .03) * 2.6)); } }
  let m = mat; if (!m) { const c = document.createElement('canvas'); c.width = 64; c.height = 256; const x = c.getContext('2d'); for (let i = 0; i < 12; i++) { x.fillStyle = i % 2 ? '#fbf0da' : '#2f9a64'; x.fillRect(0, i * 21.4, 64, 22); } x.fillStyle = 'rgba(20,40,20,.10)'; for (let i = 0; i < 64; i++) x.fillRect(0, i * 4, 64, 1); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; m = new THREE.MeshStandardMaterial({ map: t, roughness: .97, envMapIntensity: .5 }); }
  const o = new THREE.Mesh(g, m), q = new THREE.Group(); o.rotation.x = -Math.PI / 2; o.castShadow = o.receiveShadow = !mat; q.add(o); return q;
}
function pisada(color) { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#fff'; for (const [a, b, r, s] of [[64, 82, 27, 22], [24, 54, 11, 16], [48, 28, 11, 17], [80, 28, 11, 17], [104, 54, 11, 16]]) { x.beginPath(); x.ellipse(a, b, r, s, 0, 0, 7); x.fill(); } const t = new THREE.CanvasTexture(c), m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: t, color, transparent: true, opacity: 0, depthWrite: false, toneMapped: false })); m.geometry.rotateX(-Math.PI / 2); m.geometry.rotateY(Math.PI); return m; }
export class Caso {
  get plano() { return CASA; }
  constructor(his, { hermano, molde, moldeH, movil, lucia, mateo, caso }) {
    Object.assign(this, { h: his, m: his.miloR, b: hermano, W: his.mundo, son: his.son, e: his.escena, molde, moldeH, movil, caso, H: HISTORIAS[caso.historia], M: MAPAS[caso.mapa], t: 0, hecho: {}, hall: new Set(), foco: 0, tarde: 0, dentro: caso.mapa === 'casa', esc: null, g: null, fan: [], quieto: 0, disi: 0 });
    const E = this.e;
    const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 2, 32, 32, 32); g.addColorStop(0, 'rgba(24,14,10,.62)'); g.addColorStop(.55, 'rgba(24,14,10,.34)'); g.addColorStop(1, 'rgba(24,14,10,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); const sombra = this.sombra = new THREE.CanvasTexture(c); this.raices = { lucia, mateo }; this.som = new THREE.Mesh(new THREE.PlaneGeometry(.62, 1.25), new THREE.MeshBasicMaterial({ map: sombra, transparent: true, depthWrite: false })); this.som.geometry.rotateX(-Math.PI / 2); this.som.position.y = .004; E.add(this.som);
    this.fu = [['lana', this.prim.n, '#6fe08e'], ['a', 'Alguien', '#5cc8ff'], ['b', 'Alguien', '#ffb13d'], ['c', 'Alguien', '#d9a0ff']].map(([id, n, c]) => { const f = { id, c, rgb: new THREE.Color(c), e: etiqueta(n, c), r: .55 }; E.add(f.e); return f; }); this.humo = new Humo(E, movil ? 200 : 300);
    // moldes de los niños para los recuerdos, antes de vestirlos
    this.moldeN = { lucia: clona(lucia), mateo: clona(mateo) }; this.ninos = {}; for (const n of ['lucia', 'mateo']) { const k = this.ninos[n] = new Nino(this.raices[n], n, sombra); E.add(k.g); k.meta = 'parado'; k.pose.y = 0; for (const q of ['ml', 'mr', 'pl', 'pr']) k.pose[q] = 0; k.cara('feliz'); k.caja = { x: 0, z: 0, w: .3, d: .3, h: 1, low: 0, r: .15 }; this.W.cajas.push(k.caja); }
    this.cosas(); { const g = new THREE.Group(); g.add(perroDeOlor(moldeH, FORMA, '#fff', V(), 0).raiz, this.deOlor('#fff').raiz); for (const n in this.moldeN) { const q = clona(this.moldeN[n]); encarna(q, '#fff'); g.add(q); } his.calienta?.(g); }
  }
  // lo propio de esta travesura
  cosas() {
    const E = this.e; this.izq = media(); this.izq.position.copy(MEDIA); this.izq.rotation.y = .7; this.der = media(); E.add(this.izq, this.der);
    // el títere: la misma media, con ojos
    { const o = this.der.children[0], b = new THREE.MeshStandardMaterial({ color: 0xfffdf4, roughness: .4 }), n = new THREE.MeshStandardMaterial({ color: 0x1a1210, roughness: .2 }); this.ojos = new THREE.Group(); for (const s of [-1, 1]) { const a = new THREE.Mesh(new THREE.SphereGeometry(.017, 18, 14), b), p = new THREE.Mesh(new THREE.SphereGeometry(.0085, 14, 10), n); a.position.set(.060, -.098, .015 + s * .016); p.position.set(.073, -.104, .015 + s * .018); this.ojos.add(a, p); } const l = new THREE.Mesh(new THREE.SphereGeometry(.011, 14, 10), n); l.position.set(.124, -.062, .015); this.ojos.add(l); o.add(this.ojos); }
  }
  deOlor(color) { const o = media(); return { raiz: o, u: encarna(o, color) }; }
  una(k) { if (this.hecho[k]) return false; this.hecho[k] = 1; return true; }
  ir(p) { this.h.ir(p); this.t = 0; this.hecho = {}; this.quieto = 0; }
  di(t, s = 3.4) { this.h.di(t, s); }
  calla() { this.h.cola = []; this.h.hablando = 0; }
  // lo que dice cada uno, según el caso de hoy
  dicho(k) {
    const c = this.caso, d = c.dice[k]; if (k === 'milo') return { voz: 'Abuela', dice: `Tú dormías ${this.plano.cama}. Eso dices tú, claro.`, otra: 'Esa cara no me ayuda, Milo.', no: '¿Te entregas? ¡Pero si no llegas tan alto! Esa cara de culpa la traes de fábrica.', nota: 'dormía', lugar: '' };
    const A = ACTOS[d.acto], L = this.M.sitios[d.sitio], base = { nota: A.nota, lugar: L[1] }; if (k === 'tyrion') return { ...base, voz: 'Abuela', dice: `¿Tyrion? Dicen que estuvo ${A.yo} ${L[0]}.`, otra: `Ya te dije: ${A.yo} ${L[0]}.`, no: 'Tyrion ni levanta la cabeza. Él no fue.' }; const N = NOMBRE[k];
    return { ...base, voz: N, dice: k === 'lucia' ? `¿Yo? Yo ${A.yo} ${L[0]}.` : `Yo ${A.yo} ${L[0]}. Te lo juro.`, otra: `Ya te dije: ${A.yo} ${L[0]}.`, no: `¡Oye! Que yo ${A.yo}. Huele mejor.` };
  }
  carta(a, b) { $('t-nombre').textContent = a; $('t-nivel').textContent = b; const c = $('truco'); c.querySelectorAll('i').forEach((q, i) => q.classList.toggle('on', i < this.hall.size)); c.classList.remove('on'); void c.offsetWidth; c.classList.add('on'); document.body.classList.add('carta'); clearTimeout(this.h.tCarta); this.h.tCarta = setTimeout(() => document.body.classList.remove('carta'), 3300); this.son.clic(1 + this.hall.size); this.h.anuncia(`${a}. ${b}.`); }
  habla(q, txt, s = 3.6) { this.h.di(txt, s, q); const n = { 'Lucía': 'lucia', Mateo: 'mateo' }[q]; if (n) this.ninos[n].habla = s; }
  // la libreta: un nombre por sospechoso, con lo que dijo; se toca para tacharlo
  libreta() {
    $('sosp')?.remove(); const d = this.lib = document.createElement('div'); d.id = 'sosp'; this.ch = {}; for (const k of SOSPECHOSOS) { const b = this.ch[k] = document.createElement('button'); b.type = 'button'; const a = document.createElement('b'), c = document.createElement('span'), e = document.createElement('span'); a.textContent = k === 'milo' && this.txt.cuarto || NOMBRE[k]; c.textContent = '¿…?'; b.append(a, c, e); b.setAttribute('aria-pressed', 'false'); b.onclick = () => { if (b.classList.contains('libre')) return; const x = b.classList.toggle('no'); b.setAttribute('aria-pressed', x); this.son.clic(0); $('juego').focus(); }; d.append(b); } $('guia').append(d); d.hidden = true;
  }
  entra() {
    const h = this.h, m = this.m, b = this.b, W = this.W; h.alGuardar = null; h.alPremiar = null; h.salta(false, true); h.terminado = true; h.premio.visible = false; W.abre = false; W.abierta = 0; W.puerta.rotation.y = 0; W.cPuerta.fuera = false; for (const g of W.galletas) g.visible = false; $('galletas').style.visibility = 'hidden';
    const K = this.plano, c = this.caso; this.culpable = c.culpable; this.fu[0].o = this.prim.o; this.fu[0].ruta = this.curva(this.prim.ruta); this.fu.forEach((f, i) => { if (!i) return; const q = c.recuerdos[i - 1]; f.no = !q; if (q) Object.assign(f, { q, quien: q.quien, o: K.s[q.sitio].o, ruta: this.curva(K.s[q.sitio].ruta) }); }); this.nRec = c.recuerdos.length + 1; this.oido = {}; this.vacio = {}; this.tAy = 0; this.fallos = 0; this.pend = null; this.libreta(); for (const n in this.ninos) { const k = this.ninos[n], q = K.p[n]; this.pone(k, q[0], q[1]); k.meta = 'parado'; k.cara('feliz'); k.encara = null; }
    m.pos.set(K.ini[0], 0, K.ini[1]); m.rumbo = K.ini[2]; b.para(); b.encara = null; b.libreDeChoque = true; b.pos.copy(K.ty[0]); b.p.rumbo = K.ty[1]; b.p.alegria = .1; this.duerme(true); this.coloca();
    h.bloqueo = true; h.objetivo(''); h.pista(''); h.cola = []; this.son.tema = 'casa'; this.son.pista = ''; this.son.capa = 0; Object.assign(h.quiereP, { b: 0, a: 0, bz: 0 }); h.corte = true; this.ir('f-caso0');
  }
  get prim() { return { o: MEDIA, n: 'Lana', carta: 'La media iba más arriba que Milo', ruta: [[1.5, 1.35], [.7, 1.55], [0, 1.5], [MEDIA.x + .1, MEDIA.z]] }; }
  // las palabras de esta travesura
  get txt() { return { grito: '¡MI MEDIA! Tejí dos. ¡Dos! Y aquí hay una sola.', sospecha: 'Miiilo… ¿otra vez?', es: ['¡Es un títere! Se llama Milo Segundo.', 'Es largo, como tú. Era una sorpresa.'], perdon: ['Ay, mi cielo. Haberlo dicho. Quédatela, pues.', 'Total… me queda la otra.'] }; }
  // lo que aparece cuando confiesa, y dónde está
  revela(k) { k.meta = 'choca'; this.titere = true; this.der.visible = this.ojos.visible = true; }
  get prueba() { return this.der.position; }
  coloca() { this.ojos.visible = false; this.der.visible = this.culpable === 'tyrion'; this.der.scale.setScalar(1); this.der.position.set(TY.x + Math.sin(RT) * .06, .002, TY.z + Math.cos(RT) * .06); this.der.rotation.set(0, RT + 2.0, 0); }
  curva(l) { return new THREE.CatmullRomCurve3(l.map(p => V(p[0], .05, p[1]))); }
  pone(k, p, r) { k.pos.set(p.x, 0, p.z); k.rumbo = r; k.caja.x = p.x; k.caja.z = p.z; }
  // Tyrion: dormido de verdad, o haciéndose el dormido
  duerme(si) { if (this.dor === si) return; this.dor = si; this.b.postura({ q: { agachar: 1 }, duerme: si }); this.b.p.almohada = si ? .05 : 0; this.b.p.alzaCab = si ? 0 : .22; }
  // espía cuando Milo no lo mira; en cuanto Milo se vuelve hacia él, cabeza al piso y a roncar
  disimula(dt) { const m = this.m, b = this.b, d = hip(m.pos, b.pos), a = Math.abs(angulo(Math.atan2(b.pos.x - m.pos.x, b.pos.z - m.pos.z) - m.rumbo)), visto = a < .75 || d < .8; this.disi = clamp(this.disi + (visto ? dt : -dt * .8), 0, 1.3); if (this.disi > .75 && !this.dor) { this.duerme(true); b.tr = .25; } else if (this.disi < .05 && this.dor && this.t > 4) this.duerme(false); b.mirarA = this.dor ? null : 'milo'; }
  // --- recuerdos: cada uno deja ver solo un pedazo de alguien
  nadie(k, color, p, acto) { let f; if (k === 'tyrion') { f = perroDeOlor(this.moldeH, FORMA, color, p, 0); if (acto === 'echado') f.k.quiere.agachar = 1; else { f.k.siempreSentado = true; f.k.sentado = 1; } f.k.alegria = .8; if (this.alt) f.k.alt = this.alt; } else { const g = clona(this.moldeN[k]), u = encarna(g, color), n = new Nino(g, k, this.sombra); n.som.visible = false; g.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = false; }); n.pos.copy(p); n.meta = 'parado'; for (const q of ['y', 'ml', 'mr', 'pl', 'pr']) n.pose[q] = 0; n.mando = true; f = { n, raiz: g, u }; } f.quien = k; f.u.ver.value.set(0, 0, 0, acto === 'echado' ? -.15 : this.dentro ? -.33 : -.38); this.e.add(f.raiz); this.fan.push(f); return f; }
  suelta(color) { const f = this.deOlor(color); this.e.add(f.raiz); this.fan.push(f); return f; }
  echaHumo(dt, p, r, c, n = 40, f = 1) { this.nh = (this.nh || 0) + dt * n * (this.movil ? .7 : 1) * this.kf; while (this.nh > 1) { this.nh--; this.humo.suelta(p, r, c, f); } }
  // --- la nariz
  olor(P, C, N, t) {
    const F = this.fu.filter(f => !f.no && !this.hall.has(f.id)), p = V(), n = F.length && this.h.paso === 'f-caso'; for (let i = 0; i < N; i++) { const f = F[i % (F.length || 1)]; if (!n) { C[i * 4 + 3] = 0; continue; } const h = (i * .61803) % 1, h2 = (i * .7548) % 1, o = f.o; let a; if (i % 5) { const u = (h + t * .05) % 1; f.ruta.getPointAt(u, p); p.x += Math.sin(t * 1.3 + i) * .035 + (h2 - .5) * .07; p.z += Math.cos(t * 1.1 + i * 2) * .035; p.y = .03 + .06 * h2; a = Math.min(1, u * 7) * (.75 + .6 * u); } else { const u = (h + t * .22) % 1, an = i * 2.4 + t * .4; p.set(o.x + Math.cos(an) * .17 * (1 - u * .4), .05 + u * .34, o.z + Math.sin(an) * .17 * (1 - u * .4)); a = (1 - u) * 1.2; } P[i * 3] = p.x; P[i * 3 + 1] = p.y; P[i * 3 + 2] = p.z; C[i * 4] = f.rgb.r; C[i * 4 + 1] = f.rgb.g; C[i * 4 + 2] = f.rgb.b; C[i * 4 + 3] = a; }
    this.guia(P, C, N, t);
  }
  husmea(dt) {
    const m = this.m, libre = this.h.paso === 'f-caso' && !this.esc; let cerca = null; for (const f of this.fu) { if (f.no) continue; const o = f.o, d = hip(o, m.boca), v = libre && !this.hall.has(f.id) ? clamp((2.1 - d) / .7) * m.N : 0; f.e.position.set(o.x, .38, o.z); f.e.material.opacity = hacia(f.e.material.opacity, v, 8, dt); if (libre && !this.hall.has(f.id) && d < f.r && (!cerca || d < cerca.d)) cerca = { f, d }; }
    if (cerca && this.listoPara(cerca.f, dt) && (m.N > .6 || cerca.f.alto)) { this.th = (this.th || 0) + dt; if (this.th > .5) { this.th = 0; this.escena(cerca.f.id); } } else this.th = 0; return cerca;
  }
  // que nadie se quede buscando: un hilo de olor apunta al que falta, la abuela avisa dónde, y un sitio vacío se dice
  guia(P, C, N, t) {
    this.guiado = false; if (this.h.paso !== 'f-caso' || this.esc) return; const F = this.fu.filter(f => !f.no && !this.hall.has(f.id)), b = this.m.boca, q = this._g ||= V(); let c = null, dc = 1e9; for (const f of F) for (let i = 0; i <= 6; i++) { f.ruta.getPointAt(i / 6, q); const d = Math.hypot(q.x - b.x, q.z - b.z); if (d < dc) { dc = d; c = f; } } if (!c || hip(c.o, b) < 1.3) return; this.guiado = true; this.haciaO = c.o; const o = c.o, dx = o.x - b.x, dz = o.z - b.z, D = Math.hypot(dx, dz), L = Math.min(2.6, D - .4);
    for (let i = 3; i < N; i += 6) { const u = ((i * .61803) % 1 + t * .30) % 1, h = (i * .7548) % 1, l = .12 + u * L, s = (h - .5) * .10 * (.4 + u) + Math.sin(t * 2 + u * 5) * .05 * u, x = b.x + dx / D * l - dz / D * s, z = b.z + dz / D * l + dx / D * s; P[i * 3] = x; P[i * 3 + 1] = (this.alt ? this.alt(x, z) : 0) + .05 + .09 * u + .04 * h; P[i * 3 + 2] = z; C[i * 4] = c.rgb.r; C[i * 4 + 1] = c.rgb.g; C[i * 4 + 2] = c.rgb.b; C[i * 4 + 3] = Math.min(1, u * 8) * (1 - u) * 1.5; }
  }
  get guiaA() { return this.h.paso === 'f-caso' && !this.esc && this.guiado && this.m.N > .6 ? this.haciaO : null; }
  ayuda(dt) {
    const m = this.m, B = m.boca; this.tAy = (this.tAy || 0) + dt; const S = this.M.sitios; let v = null; for (const s in this.plano.s) if (!this.fu.some(f => !f.no && f.q?.sitio === s) && hip(this.plano.s[s].o, B) < .95) v = s; this.tVa = v && m.N > .6 ? (this.tVa || 0) + dt : 0; if (v && this.tVa > .7 && !(this.vacio ||= {})[v]) { this.vacio[v] = 1; this.calla(); this.m.siente('tierno', 1.6); this.di('Aquí no huele a nadie. Qué raro…', 3); }
    if (this.tAy > (this.caso.nivel === 1 ? 28 : 42)) { this.tAy = 8; const f = this.fu.find(f => !f.no && !this.hall.has(f.id)); if (f) this.di(f.id === 'lana' ? `Huele donde estaba ${this.H.obj}.` : `Todavía falta un olor, ${S[f.q.sitio][0]}.`, 3.4); }
  }
  listoPara() { return true; }
  avisa() { return ''; }
  escena(id) { const h = this.h; this.tAy = 0; this.esc = { id, t: 0, u: {}, f: this.fu.find(q => q.id === id), d: id === 'lana' ? 9 : 9.4 }; h.bloqueo = true; h.pista(''); h.objetivo(''); h.cola = []; h.control.fijo.abajo = h.control.fijo.pata = h.control.fijo.agachar = 0; this.kf = 0; this.son.clic(2); }
  pose(x, z, r, dt, k = 4) { const m = this.m; m.pos.x = hacia(m.pos.x, x, k, dt); m.pos.z = hacia(m.pos.z, z, k, dt); m.rumbo += angulo(r - m.rumbo) * (1 - Math.exp(-5 * dt)); }
  rueda(dt, t) {
    const s = this.esc, m = this.m, T = s.t += dt, una = k => s.u[k] ? false : (s.u[k] = 1), son = this.son; m.quiere.abajo = 0; m.quiere.pata = 0; m.jadeo = 0;
    const P = this._p ||= V(), verde = this.fu[0].rgb; if (una('so')) son.luces(3.5);
    // la media se va en medio de una nube: se ve qué tan alto, pero no quién
    const vuela = (u, cv, alto, n = 95) => { cv.getPoint(clamp(u), P); const an = clamp(u * 8) * clamp((1 - u) * 8), g = this.va.raiz; P.y = .03 + alto * suave(0, .16, u) + Math.abs(Math.sin(t * 5.5)) * .025 * an; this.lleva(g, P, u, an, t); const C_ = this._c ||= V(); C_.copy(P); C_.y = Math.max(.12, P.y * .72); this.echaHumo(dt, C_, .24, verde, n * an, 1.2); return P; };
    if (s.id === 'lana') this.primera(T, dt, t, una, vuela, son);
    else {
      const q = s.f.q, k = q.quien, A = q.acto, E = this.plano.s[q.sitio], o = s.f.o, sf = Math.sin(E.f), cf = Math.cos(E.f), mx = o.x - sf * 1.03 + cf * .26, mz = o.z - cf * 1.03 - sf * .26; this.pose(mx, mz, Math.atan2(o.x - mx, o.z - mz), dt); if (una('g')) { this.fa = this.nadie(k, s.f.c, o, A); if (!q.viejo) { this.va = this.suelta('#9dffb8'); this.va.ry = E.ry; } this.cv = this.curva(E.c); this.yr = E.f + Math.PI; }
      const f = this.fa, n = f.n; f.ve = suave(.2, 1.2, T); if (k === 'tyrion') { f.k.rumbo = this.yr - 1.1; if (una('ja')) son.olfateo(); } else {
        n.pose.ml = n.pose.mr = n.pose.pl = n.pose.pr = n.pose.y = 0; n.sube = 0; n.pos.x = o.x; if (A === 'bailar') { n.rumbo = this.yr + Math.sin(t * 2.1) * 2.2; n.pos.x = o.x + Math.sin(t * 4.2) * .05; n.sube = Math.max(0, Math.sin(t * 8.4)) * .035; n.pose.ml = .25 * Math.max(0, Math.sin(t * 4.2)); n.pose.mr = .25 * Math.max(0, -Math.sin(t * 4.2)); } if (A === 'saltar') { const u = Math.max(0, Math.sin(t * 5.2)), d = 1 - Math.min(1, u * 3); n.rumbo = this.yr + .5; n.sube = u * .16; n.pose.y = -.05 * d; n.pose.ml = n.pose.mr = .55 * d; n.pose.pl = n.pose.pr = -.9 * d; } if (A === 'pie') { n.rumbo = this.yr + .9 + Math.sin(t * 1.3) * .12; n.pose.mr = .95 + .12 * Math.sin(t * 2.3); n.pose.pr = -1.75; n.pos.x = o.x + Math.sin(t * 1.9) * .012; }
        if (A !== 'pie' && T > .6 && T < 7.8 && (this.tp_ = (this.tp_ || 0) - dt) < 0) { this.tp_ = A === 'saltar' ? 1.208 : .374; son.pata(A === 'saltar' ? 1 : .6, o, true); } }
      this._k ||= V(); this.echaHumo(dt, this._k.set(o.x, .14, o.z), .24, s.f.rgb, 26);
      if (q.viejo) { m.mirar = this._k; m.ladeaM = T > .8 && T < 6 ? .26 : 0; if (T > 1.0 && una('a')) this.di('Aquí también había alguien.', 2.6); if (T > 4.6 && una('b')) this.di('Mmm… y ya. No pasó nada más.', 2.8); }
      else { const u = (T - 3.4) / 3.6, p = vuela(.14 + .86 * clamp(u), this.cv, .47, T > 3.2 && T < 7.2 ? 70 : 0); this.va.ve = suave(0, .1, u) * (1 - suave(.85, 1, u)); m.mirar = T < 3.4 || T > 7 ? this._k : p; m.ladeaM = T > .8 && T < 3.2 ? .26 : 0; if (T > 1.0 && una('a')) this.di('Aquí había alguien. Solo se ve un pedacito.', 2.6); if (T > 4.2 && una('b')) this.di(this.caso.nivel === 1 ? `Y ${this.H.obj} pasó por detrás. Así que ese no fue.` : `Y ${this.H.obj} pasó por detrás.`, 3); }
    }
    if (T > s.d) { for (const k of this.fan) k.raiz.removeFromParent(); this.fan = []; m.quiere.pata = 0; m.mirar = null; m.ladeaM = 0; m.alzaCab = 0; this.esc = null; this.hall.add(s.id); this.h.bloqueo = false; if (s.id === 'lana') this.carta('Por lo alto', this.prim.carta); else this.carta('Alguien estaba aquí', '¿De quién es ese pedacito?'); this.quieto = 0; this.son.capa = 1 + this.hall.size; if (this.hall.size === this.nRec) { this.ir('f-caso-acusa'); } }
  }
  lleva(g, P, u, an, t) { g.position.copy(P); g.rotation.set(-Math.PI / 2 * suave(0, .14, u), (this.va.ry || 0) + Math.sin(t * 2) * .2 * an, Math.sin(t * 8) * .14 * an, 'YXZ'); }
  primera(T, dt, t, una, vuela, son) { const m = this.m; this.pose(.14, 1.46, -1.95 - .9 * suave(4.4, 7.6, T), dt); if (una('g')) { this.va = this.suelta('#9dffb8'); this.va.ry = .4; this.cv = this.curva([[MEDIA.x, MEDIA.z], [-.66, .80], [-.15, .55], [1.02, .88]]); }
      const p = vuela((T - 1.0) / 6.2, this.cv, .47); this.va.ve = suave(.4, 1, T); this.sig = (this.sig || V()).lerp(p, T < .1 ? 1 : 1 - Math.exp(-3 * dt)); m.mirar = p; m.alzaCab = .24 * suave(1.8, 2.8, T) * (1 - suave(7.2, 8, T)); m.ladeaM = T > 5 && T < 8 ? .26 : 0; if (T > 1.1 && una('ro')) son.roce(MEDIA, 1.2);
      if (T > 1.6 && una('a')) this.di(this.txt.aire?.[0] || '¡Se va por el aire! Mira qué alto, tú ahí no llegas.', 3); if (T > 5.2 && una('b')) this.di(this.txt.aire?.[1] || 'Pero ese olor está muy revuelto. No se ve quién la lleva.', 3.2); 
  }
  // --- ladrar: primero se pregunta; con los tres recuerdos, se acusa
  frente() { const m = this.m.pos; let q = null; for (const [k, p, r] of [['tyrion', this.b.pos, 1.5], ['lucia', this.ninos.lucia.pos, 1.4], ['mateo', this.ninos.mateo.pos, 1.5], ['milo', this.plano.milo, this.plano.cerca]]) { const d = hip(m, p), e = d + (k === 'milo' ? .3 : .9 * Math.abs(angulo(Math.atan2(p.x - m.x, p.z - m.z) - this.m.rumbo))); const e2 = e + (this.ch[k].classList.contains('libre') ? 2 : 0); /* a quien ya se descartó, al final */ if (d < r && (!q || e2 < q.e)) q = { k, e: e2 }; } return q?.k; }
  alLadrar() {
    const p = this.h.paso; if (this.esc || this.h.bloqueo || !/^f-caso(-acusa)?$/.test(p)) return; const k = this.frente(), G = k && this.dicho(k); if (!k) { if (p === 'f-caso-acusa') { this.calla(); this.di(this.txt.nadie || this.dentro ? this.txt.nadie || '¿A quién acusas? ¿Al sofá?' : '¿A quién acusas? ¿A la fuente?', 2.4); } return; } this.calla(); this.quieto = 0; const n = this.ninos[k]; if (n) n.encara = this.m.pos;
    if (!this.oido[k]) { this.oido[k] = 1; this.habla(G.voz, G.dice, 4); const c = this.ch[k]; c.children[1].textContent = G.nota; c.children[2].textContent = G.lugar; c.classList.remove('oye'); void c.offsetWidth; c.classList.add('oye'); this.son.clic(1); if (k === 'milo' && !this.txt.cuarto) this.m.siente('culpa', 2.6); this.pend = null; return; }
    if (p === 'f-caso') return this.habla(G.voz, G.otra, 2.4); if (this.ch[k].classList.contains('libre')) return this.habla(G.voz, 'Ya sabemos que no.', 2);
    if (this.pend?.k === k && this.pend.t > 0) { this.pend = null; if (k === this.culpable) { h_(this); return; } this.falla(k); return; } this.pend = { k, t: 8 }; this.di(k === 'milo' ? this.txt.propio || '¿Te acusas a ti mismo? Ladra otra vez si estás seguro.' : `¿Acusas a ${NOMBRE[k]}? Ladra otra vez si estás seguro.`, 4);
    function h_(c) { c.ir('f-caso-fin'); }
  }
  falla(k) { const G = this.dicho(k), c = this.ch[k], v = this.caso.nivel; this.fallos++; c.classList.add('no', 'libre'); c.children[1].textContent = 'no fue'; c.children[2].textContent = ''; this.son.boing(); this.habla(G.voz, G.no, 3.4); if (k === 'milo' && !this.txt.cuarto) this.m.siente('culpa', 3); else this.m.siente('tierno', 2.5); this.di(v === 1 ? this.fallos === 1 ? 'Uno dice que estuvo en un sitio… y ahí no quedó ningún recuerdo.' : 'Piensa, Milo: ¿quién no dejó recuerdo donde dice que estuvo?' : v === 2 ? 'Dos dicen que estaban en el mismo sitio. ¿De quién era ese pedacito?' : `Fíjate bien: ¿en qué recuerdo no pasó ${this.H.obj}?`, 4.2); }
  actualizar(dt, t) {
    this.noche = hacia(this.noche || 0, this.esc && this.esc.t < this.esc.d - .9 ? .50 : 0, 3, dt);
    this.t += dt; const h = this.h, m = this.m, b = this.b, T = this.t, p = h.paso; h.mirada = null; if (this.esc) this.rueda(dt, t); this.kf = hacia(this.kf || 0, this.esc && this.esc.t < this.esc.d - 1 ? 1 : 0, 4, dt); this.gris = .78 * this.kf; for (const f of this.fan) { f.k?.actualizar(dt, t); f.n?.actualizar(dt, this.alt || llano); if (f.n) f.raiz.position.y = (f.n.sube || 0) + (this.alt ? this.alt(f.n.pos.x, f.n.pos.z) : 0); f.u.k.value = this.kf * (f.ve ?? 1); f.u.hora.value = t; } this.humo.actualizar(dt, t, (this.h.camara.userData.px ||= 1) * innerHeight / 620 * Math.min(devicePixelRatio, 1.7)); const cerca = this.husmea(dt);
    switch (p) {
      case 'f-caso0': this.empieza(dt, T); break;
      case 'f-caso': { const n = this.hall.size, o = Object.keys(this.oido).length; this.quieto += dt; this.disimula(dt); if (!this.esc) { this.ayuda(dt); h.objetivo(`Recuerdos: ${n} de ${this.nRec}`); h.pista(T < 1 ? '' : cerca && this.avisa(cerca.f) ? this.avisa(cerca.f) : this.guiaA ? 'Sigue el hilo de olor' : m.N < .4 && cerca ? 'Huele de cerca con [abajo]' : n < 1 && !o ? 'Pregunta con [ladrar] y busca olores con [abajo]' : o && o < 4 && T < 60 ? 'Toca un nombre para tacharlo' : ''); } break; }
      case 'f-caso-acusa': { this.disimula(dt); this.quieto += dt; if (T > 1.6 && this.una('a')) this.di(this.caso.nivel === 3 ? 'Cuatro recuerdos… y uno es de otro rato. Piensa bien, Milo.' : this.caso.nivel === 2 ? 'Dos dicen que estaban en el mismo sitio. Uno miente.' : 'Tres recuerdos. Alguien no estaba donde dijo.', 3.6); if (this.pend) this.pend.t -= dt; const o = Object.keys(this.oido).length; h.objetivo('¿Quién fue? Acusa con un ladrido'); h.pista(T < 4 ? '' : o < 4 ? 'Te falta preguntarle a alguien' : ''); if (this.quieto > 60) { this.quieto = 0; this.di('Compara lo que dijo cada uno con lo que viste.', 3.2); } break; }
      case 'f-caso-fin': this.pillado(dt, T, t); break;
    }
    this.lib.hidden = !/^f-caso(-acusa)?$/.test(p); for (const n in this.ninos) { const k = this.ninos[n]; k.mira = this.miraN?.[n] || m.punto('head', 0, 0, .05, k._v ||= V()); k.actualizar(dt, this.alt || llano); if (k.encara === m.pos && hip(m.pos, k.pos) > 2) k.encara = null; }
    b.actualizar(dt, t, m); { const q = b.p.punto('spine1', 0, 0, .04, this._s ||= V()); this.som.position.set(q.x, .004, q.z); this.som.rotation.y = b.p.rumbo; this.som.scale.set(1, b.p.S > .5 ? .72 : 1, b.p.S > .5 ? .72 : 1); }
    this.som.visible = this.dentro; this.sigue(t, dt);
  }
  sigue(t) { if (this.enB) this.cuelga(this.der, this.b.p, 1); if (this.titere) this.maneja(t); if (this.enM) this.cuelga(this.izq, this.m, 0); }
  cuelga(o, p, G) { p.llevando = 'media'; p.punto('head', 0, G ? -.115 : -.046, G ? .175 : .112, o.position); o.rotation.set(-Math.PI / 2 + .1, p.rumbo + (G ? 1.2 : 0), 0, 'YXZ'); o.children[0].rotation.z = G ? 0 : 1.38; if (!G) { const a = p.rumbo; o.position.x -= Math.cos(a) * .02; o.position.z += Math.sin(a) * .02; } }
  // la media puesta en la mano, hecha títere: mueve la boca y mira a Milo
  maneja(t) { const k = this.ninos[this.culpable], p = k.h.anteR.localToWorld((this._h ||= V()).set(0, -.16, 0)), cm = this.h.camara.position, a = Math.atan2(cm.x - p.x, cm.z - p.z) + .8; this.der.position.set(p.x, p.y + .125, p.z); this.der.rotation.set(-Math.PI / 2, a - Math.PI / 2 + Math.sin(t * 3.1) * .25, Math.sin(t * 7) * .10 * (k.habla > 0 ? 1 : .3), 'YXZ'); }
  empieza(dt, T) {
    const h = this.h, m = this.m, una = k => this.una(k); h.bloqueo = true; h.pista(''); h.objetivo(''); m.jadeo = 0; this.duerme(true); const dz = T < 3.7; m.forzado = T < 4.1; m.quiere.agachar = T < 4.1 ? 1 : 0; m.duerme = dz; if (!dz && T < 4) m.cierraOjos = 0; m.alegria = dz ? .05 : .5; if (h.ocio) h.ocio.zz = dz; if (!dz) m.duerme = false;
    if (T > .5 && una('t')) h.titulo('¿Quién fue?', this.H.titulo); if (T > 1.2 && una('r')) this.son.suspiro(); if (T > 3.7 && una('a')) { m.cierraOjos = 0; h.cola = []; this.son.voz(5, 1.35); this.son.golpe(.8); m.siente('alerta', 1.6); this.di(this.txt.grito, 3.6); Object.assign(h.quiereP, { b: -.35, a: -.9, bz: .2 }); } if (T > 4.3 && T < 7.6) h.mirada = V(MEDIA.x, .1, MEDIA.z); m.mirar = T > 3.8 && T < 7.7 ? V(-1.5, .9, 1.4) : null;
    if (T > 7.5 && una('b')) { Object.assign(h.quiereP, { b: 0, a: 0, bz: 0 }); m.siente('culpa', 3.0); this.di(this.txt.sospecha, 2.6); } if (T > 7.5) m.mirar = T < 10.6 ? V(.5, 1.0, 1.3) : null; if (T > 10.4 && una('c')) { m.siente('tierno', 2.5); this.encarga(); } m.ladeaM = T > 10.6 && T < 13 ? .28 : 0;
    if (T > 13.6) { m.ladeaM = 0; m.mirar = null; h.bloqueo = false; this.son.capa = 1; this.ir('f-caso'); }
  }
  encarga() { const v = this.caso.nivel; this.di(v === 3 ? `¿No fuiste tú? Entonces averigua quién. Y ojo: si en un recuerdo no pasa ${this.H.obj}, es de otro rato.` : '¿Esta vez no fuiste tú? Entonces pregúntales a todos, huele bien y dime quién miente.', v === 3 ? 5.2 : 4); }
  // por qué no le cree la abuela
  desmiente(k) { const d = this.caso.dice[k], A = ACTOS[d.acto], L = this.M.sitios[d.sitio][0], v = this.caso.nivel; return v === 3 ? `Eso fue en otro rato, mi amor. ${this.H.obj[0].toUpperCase() + this.H.obj.slice(1)} ni pasó por ahí.` : v === 2 ? `Ahí había alguien, sí. Pero no eras tú, mi amor.` : `${L[0].toUpperCase() + L.slice(1)} no ${A.nadie} nadie, mi amor. Milo no encontró nada.`; }
  // el gran ladrón: ronca más fuerte, abre un ojo, y se levanta con la prueba debajo
  pillado(dt, T, t) {
    if (this.culpable !== 'tyrion') return this.pilladoN(dt, T, t);
    const h = this.h, m = this.m, b = this.b, B = b.p, una = k => this.una(k), P = V(TY.x + Math.sin(RT + .25) * 1.15, 0, TY.z + Math.cos(RT + .25) * 1.15); h.bloqueo = true; h.objetivo(''); h.pista(''); m.jadeo = 0;
    if (T < 11.4) this.pose(P.x, P.z, Math.atan2(TY.x + Math.sin(RT) * .4 - P.x, TY.z + Math.cos(RT) * .4 - P.z), dt);
    if (una('a')) { h.cola = []; this.son.capa = 0; this.duerme(true); b.mirarA = null; b.tr = 9; this.son.ronquido(b.pos, 1.7); } if (T > 1.5 && una('b')) this.son.ronquido(b.pos, 2.1); if (T > 1.2 && una('c')) this.di('Ronca fuerte. Demasiado fuerte.', 2.4); if (T < 8) m.ladeaM = T > 1.4 && T < 6 ? .26 : 0;
    // abre los ojos apenas, te ve, y los cierra de golpe
    if (T > 3.8 && T < 7) { B.duerme = false; B.cierraOjos = T > 4.0 && T < 5.5 ? .42 : 1; B.almohada = .05; if (T > 4.0 && T < 5.5) b.mirarA = 'milo'; else b.mirarA = null; } if (T > 4.1 && una('d')) this.son.clic(1); if (T > 5.7 && una('e')) this.son.ronquido(b.pos, .7);
    if (T > 6.9 && una('f')) { m.ladrar(); this.son.ladrido(1, null, false); h.onda(); } if (T > 7.25 && una('g')) { this.dor = false; B.almohada = B.alzaCab = 0; B.siente('culpa', 9); b.postura({ sentado: 1 }); B.cierraOjos = 0; this.son.boing(); this.der.position.set(TY.x + Math.sin(RT) * .50, .002, TY.z + Math.cos(RT) * .50); this.der.rotation.y = RT + 1.5; } if (T > 7.2 && T < 11.4) { B.siente('culpa', .5); b.mirarA = T < 8.4 || T > 9.6 && T < 10.3 ? 'milo' : V(TY.x + 1.2, .9, TY.z - 1.6); }
    if (T > 8.0 && una('h')) this.di('¡Tyrion! ¡Mi media!', 2.6); if (T > 8.4 && T < 11) m.siente('feliz', .4);
    // corte: junto al sillón, con la media en la boca
    if (T > 11.4 && una('i')) { this.enB = true; b.pos.set(-.86, 0, 2.02); B.rumbo = 1.75; B.vel = m.vel = 0; b.mirarA = V(-1.62, 1.1, 1.35); m.pos.set(-.30, 0, .72); m.rumbo = -.35; m.siempreSentado = true; this.son.capa = 1; h.cara('feliz'); this.izq.visible = true; }
    if (T > 11.4 && T < 20.4) { B.siente(T < 13.2 ? 'culpa' : 'tierno', .4); h.mirada = B.punto('head', 0, 0, .05); m.mirar = B.punto('head', 0, 0, .05); B.alegria = T > 16 ? .9 : .15; } if (T > 11.9 && una('j')) this.di('A ver… ¿dormías con ella porque huele a mí?', 3.4); if (T > 13.4 && una('j2')) this.son.gemido(b.pos); if (T > 15.8 && una('k')) { this.di('Ay, mi grandote. Quédatela, pues.', 2.6); this.di('Total… me queda la otra.', 2.2); }
    this.otraMas(dt, T);
  }
  // la otra ya no está donde estaba
  otraMas(dt, T) {
    const h = this.h, m = this.m, b = this.b, B = b.p, una = k => this.una(k);
    if (T > 20.9 && una('l')) { this.son.capa = 0; m.siempreSentado = false; this.enM = true; m.pos.set(-.32, 0, 1.30); m.rumbo = 1.45; this.son.pata(.8); } if (T > 20.9) { m.mirar = T > 22.3 ? h.camara.position : null; if (T > 22.3) { m.siente('culpa', .4); } else { m.pos.x += .30 * dt * (1 - suave(21.9, 22.3, T)); m.vel = .30 * (1 - suave(21.9, 22.3, T)); } h.mirada = m.punto('head', 0, 0, .05); if (this.enB) { b.mirarA = 'milo'; B.siente('alerta', .4); } } if (T > 22.2 && una('m')) { h.cola = []; this.di('…¿Milo?', 2.6); }
    if (T > 24.0 && una('n')) { this.son.foto(); this.toma_(); } if (T > 24.9 && una('o')) { this.son.exito(); this.son.capa = 3; this.panel(); }
  }
  // Lucía o Mateo: la coartada se cae, y la media aparece convertida en títere
  pilladoN(dt, T, t) {
    const h = this.h, m = this.m, q = this.culpable, k = this.ninos[q], una = z => this.una(z), N = NOMBRE[q], J = this.plano.p[q]; h.bloqueo = true; h.objetivo(''); h.pista(''); m.jadeo = 0; if (this.b.p.duerme) this.b.tr = 9;
    if (una('a')) { h.cola = []; this.son.capa = 0; this.K0 = J[1]; k.encara = null; this.fr = V(Math.sin(this.K0), 0, Math.cos(this.K0)); } const f = this.fr, l = J[2]; if (T < 15.6) { const P = V(k.pos.x + f.x * .78 - f.z * l, 0, k.pos.z + f.z * .78 + f.x * l); this.pose(P.x, P.z, Math.atan2(k.pos.x - P.x, k.pos.z - P.z), dt); k.rumbo += angulo(this.K0 - k.rumbo) * Math.min(1, dt * 5); m.mirar = T > 9.9 ? this.prueba : k.h.cabeza.getWorldPosition(this._w ||= V()); }
    if (T > .9 && una('b')) this.habla(N, `¿Yo? ¡Pero si yo ${ACTOS[this.caso.dice[q].acto].yo}!`, 2.8); if (T > 4.0 && una('c')) this.di(this.desmiente(q), 3.6); if (T > 4.4 && T < 9) { this.miraN = { [q]: V(k.pos.x + f.x - f.z, .2, k.pos.z + f.z + f.x) }; if (una('ca')) k.cara('seria'); } if (T > 7.8 && una('d')) this.habla(N, 'Bueno… puede ser.', 2);
    if (T > 9.8 && una('e')) { this.miraN = null; k.cara('feliz'); this.revela(k); this.son.boing(); } if (this.titere) this.der.scale.setScalar(1.15 * suave(9.9, 10.4, T)); if (T > 10.5 && una('f')) this.habla(N, this.txt.es[0], 3); if (T > 10.4 && T < 15.6) { m.ladeaM = Math.floor(T * .8) % 2 ? .28 : -.2; m.siente('alerta', .3); } if (T > 13.5 && una('g')) this.habla(N, this.txt.es[1], 2.4);
    if (T > 15.6 && una('i')) { this.pone(k, V(-.80, 0, 2.02), 1.45); m.pos.set(-.30, 0, .72); m.rumbo = -.35; m.vel = 0; m.ladeaM = 0; m.siempreSentado = true; this.son.capa = 1; h.cara('feliz'); } if (T > 15.6 && T < 20.9) { h.mirada = this.prueba; m.mirar = this.prueba; this.miraN = { [q]: h.ab.cab.getWorldPosition(this._w2 ||= V()) }; } if (T > 16.0 && una('j')) { this.di(this.txt.perdon[0], 3); this.di(this.txt.perdon[1], 2.2); } if (T > 21) this.miraN = null;
    this.otraMas(dt, T);
  }
  get pie() { return [`Hoy fue ${NOMBRE[this.culpable]}.`, 'Yo solo miraba.']; }
  toma_() { this.h.fotoGrande?.(1080, 1350, this.encuadre(true)).then(c => { const x = c.getContext('2d'), g = x.createLinearGradient(0, 1040, 0, 1350); g.addColorStop(0, 'rgba(30,16,10,0)'); g.addColorStop(1, 'rgba(30,16,10,.82)'); x.fillStyle = g; x.fillRect(0, 1040, 1080, 310); x.textAlign = 'center'; x.fillStyle = '#fbf0da'; x.font = '800 78px Grandstander, system-ui, sans-serif'; x.fillText(this.pie[0], 540, 1225); x.font = '600 46px Nunito, system-ui, sans-serif'; x.fillText(this.pie[1], 540, 1290); this.fotoC = c; }).catch(e => console.error(e)); }
  panel() {
    const nh = Math.max(1, 3 - this.fallos); apunta(this.caso.n, { h: nh, t: this.caso.historia, q: this.culpable }); const nc = Object.keys(libro()).length, d = document.createElement('div'); d.className = 'panel caso'; d.id = 'anio'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Caso resuelto'); d.innerHTML = `<div><figure><img alt="Milo con una media en la boca; detrás, quien se llevó la otra"></figure><h2>Caso resuelto</h2><div id="huellitas" role="img" aria-label="${nh} de 3 huellitas">${[0, 1, 2].map(i => `<svg viewBox="0 0 34 34" class="${i < nh ? 'on' : ''}"><ellipse cx="17" cy="23" rx="8.5" ry="7"/><ellipse cx="6.5" cy="15" rx="3.4" ry="4.6"/><ellipse cx="13" cy="8.5" rx="3.4" ry="4.8"/><ellipse cx="21" cy="8.5" rx="3.4" ry="4.8"/><ellipse cx="27.5" cy="15" rx="3.4" ry="4.6"/></svg>`).join('')}</div><p>${nh === 3 ? 'A la primera. Nadie engaña a esa nariz.' : nh === 2 ? 'Casi a la primera. Solo un susto.' : 'Costó, pero la nariz no se rinde.'} ${nc === 1 ? 'Es tu primer caso resuelto.' : `Ya llevas ${nc} casos resueltos.`}</p><div class="fila"><button class="gran">Compartir la foto</button><button class="suave" data-a="otra">Repetir el caso de hoy</button><button class="suave" data-a="portada">Volver a la portada</button></div></div>`; if (this.fotoC) d.querySelector('img').src = this.fotoC.toDataURL('image/jpeg', .92); else { d.querySelector('figure').remove(); d.querySelector('.gran').hidden = true; } if (document.documentElement.dataset.caso) { d.querySelector('.gran').hidden = true; } document.body.append(d);
    d.querySelector('.gran').onclick = () => this.fotoC.toBlob(async q => { const f = new File([q], 'Milo_caso_media.jpg', { type: 'image/jpeg' }); if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); return; } catch (e) { if (e.name === 'AbortError') return; } } const a = document.createElement('a'); a.href = URL.createObjectURL(q); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 9000); }, 'image/jpeg', .92);
    d.querySelector('[data-a=portada]').onclick = () => location.reload(); d.querySelector('[data-a=otra]').onclick = () => { d.remove(); this.repite(); $('juego').focus(); };
  }
  repite() { const m = this.m, b = this.b; this.enB = this.enM = false; m.llevando = b.p.llevando = null; this.hall.clear(); this.titere = false; this.miraN = null; this.disi = 0; this.dor = undefined; this.fotoC = null; m.siempreSentado = false; m.mirar = null; m.ladeaM = 0; this.limpia(); this.entra(); }
  limpia() { this.izq.position.copy(MEDIA); this.izq.rotation.set(0, .7, 0); this.izq.children[0].rotation.z = 0; this.der.rotation.set(0, 0, 0); this.der.children[0].rotation.z = 0; }
  toma() { return this.encuadre(); }
  encuadre(foto) {
    const v = foto || innerWidth < innerHeight, p = this.h.paso, T = this.t, s = this.esc, F = (a, b) => ({ fijo: V(...a), ve: V(...b) });
    if (s) { if (s.id === 'lana') { if (this.tomaPrimera) return this.tomaPrimera(v, s.t); const q = this.sig || V(-.5, .3, 1), z = (v ? .85 : .55) * suave(2.6, 4.8, s.t), x = v ? -.38 : -.35; return { fijo: V(v ? 1.05 : .95, v ? .66 : .60, v ? 2.15 : 1.95), ve: V(x + (q.x - x) * z, .24 + .10 * z, .80 + (q.z - .80) * z) }; } const E = this.plano.s[s.f.q.sitio], o = E.o, sf = Math.sin(E.f), cf = Math.cos(E.f), d = v ? 1.84 : 1.68; return F([o.x - sf * d, v ? .98 : .74, o.z - cf * d], [o.x, v ? .17 : .21, o.z]); }
    if (p === 'f-caso0') { if (T < 4.5) return v ? F([.85, .38, 1.35], [1.95, .36, .50]) : F([1.0, .32, 1.25], [1.95, .16, .48]); if (T < 7.5) return v ? F([.55, .75, 2.15], [-1.25, .58, 1.3]) : F([.35, .62, 2.05], [-1.35, .55, 1.25]); if (T > 12) return F([2.78, .62, .20], [.9, .22, 1.04]); return v ? F([.75, .30, .95], [1.95, .20, .55]) : F([.95, .28, .95], [1.95, .18, .55]); }
    if (p === 'f-caso-fin' && this.culpable !== 'tyrion' && T < 15.6) { const k = this.ninos[this.culpable].pos, f = this.fr || V(0, 0, 1), z = T > 9.7 && v ? .88 : 1, l = v ? 1.75 : 2.0, e = this.plano.p[this.culpable][3]; return { fijo: V(k.x + (f.x * l + f.z * e) * z, v ? .78 : .66, k.z + (f.z * l - f.x * e) * z), ve: V(k.x + f.x * .25, v ? .58 : .70, k.z + f.z * .25) }; }
    if (p === 'f-caso-fin') { if (T < 11.4) return T > 3.7 && T < 6.8 ? v ? F([-.12, .22, -.10], [-.60, .19, -.88]) : F([-.10, .17, -.22], [-.58, .17, -.86]) : v ? F([.75, .62, .55], [-.45, .22, -.80]) : F([.55, .55, .50], [-.45, .22, -.80]); if (T < 20.9 && this.culpable !== 'tyrion') return v ? F([.95, .80, 2.1], [-1.10, .64, 1.60]) : F([1.25, .78, 2.0], [-1.0, .74, 1.58]); if (T < 20.9) return v ? F([.75, .72, 2.1], [-1.10, .55, 1.50]) : F([.65, .62, 1.95], [-1.15, .55, 1.50]); if (this.culpable !== 'tyrion') return v ? F([1.50, .48, 2.0], [-.42, .47, 1.66]) : F([1.45, .46, 1.95], [-.50, .60, 1.56]); return v ? F([1.54, .46, 1.98], [-.42, .40, 1.50]) : F([.85, .34, 1.70], [-.55, .36, 1.58]); }
    return null;
  }
}
