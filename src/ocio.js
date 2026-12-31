// Cuando nadie toca nada: primero te busca con la mirada, luego hace alguna gracia y al final se duerme.
import * as THREE from 'three';
import { angulo } from './milo.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), suave = (a, b, t) => { t = clamp((t - a) / (b - a)); return t * t * (3 - 2 * t); };
const NO = /^(sentar|atender|pedir|fiesta|entrega|j-foto|j-despierta|j-vuelve|j-reverencia|j-tira|j-tumba|j-corre|j-florece|p-vuelo|f-llama|f-sorpresa|f-disparado|f-canta|f-velas|f-regalo|f-panuelo|f-comparte|f-abrazo|f-foto|f-sueno|f-nana|f-falda)$/;
// encuadre de cada gesto: ancho en metros que debe entrar en pantalla y cuánto mira desde arriba
const PLANO = { mira: [.60, .20], espera: [.60, .20], cola: [1.0, .42], ranita: [.95, .42], estira: [.95, .26], panza: [.95, .52], invita: [.85, .24], sigue: [.70, .20], huele: [.80, .26], siesta: [1.12, .56] };
export class Ocio {
  constructor(his, ctl, son, cam, escena) { Object.assign(this, { his, ctl, son, cam }); this.t = 0; this.g = null; this.k = 0; this.plano = [.6, .2]; this.yaw = null; this.ult = []; this.v = V(); this.w = V(); this.sig = 0; this.mari = this.mariposa(); escena.add(this.mari.o); const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); x.font = '900 58px system-ui, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 9; x.lineJoin = 'round'; x.strokeStyle = 'rgba(60,40,80,.55)'; x.strokeText('z', 32, 30); x.fillStyle = '#fff'; x.fillText('z', 32, 30); const tx = new THREE.CanvasTexture(c); this.zs = [0, 1, 2].map(() => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, transparent: true, depthWrite: false, toneMapped: false })); s.visible = false; escena.add(s); return { s, t: null, p: V() }; }); }
  mariposa() { const s = new THREE.Shape(); s.moveTo(0, 0); s.bezierCurveTo(.02, .03, .05, .035, .045, .008); s.bezierCurveTo(.045, -.005, .03, -.004, .03, -.006); s.bezierCurveTo(.036, -.03, .012, -.03, 0, -.004); const g = new THREE.ShapeGeometry(s, 8), m = new THREE.MeshBasicMaterial({ color: 0xffc24a, side: THREE.DoubleSide }), o = new THREE.Group(), A = new THREE.Group(), B = new THREE.Group(); for (const q of [A, B]) { const h = new THREE.Mesh(g, m); h.rotation.x = -Math.PI / 2; q.add(h); o.add(q); } B.scale.x = -1; o.scale.setScalar(.72); o.visible = false; return { o, A, B, p: V() }; }
  // ¿se puede? solo con el perro libre, sin escena, sin nada en la boca y sin tocar controles
  libre() {
    const h = this.his, c = this.ctl, m = h.yo, q = c.post; if (h.bloqueo || NO.test(h.paso) || Math.hypot(c.x, c.y) > .08 || q.agachar || q.arriba || q.abajo || q.pata || m.llevando || m.enAire || m.forzado && !this.g || h.lento) return false;
    if (Math.abs(m.vel) > .06 && !this.anda || h.cap2?.moviendo && !h.enParque && !/^p-|^f-/.test(h.paso) || h.cap3?.modo && h.enParque || h.fase && /^f-/.test(h.paso) && (h.fase.g || h.fase.esc)) return false; return true;
  }
  // despertar: abre los ojos, levanta la cabeza, se pone de panza y recién ahí se para
  despierta(dt) {
    const d = this.desp, m = d.m; d.t += dt; if (this.his.bloqueo || this.his.yo !== m) { m.lentoP = 1; this.desp = null; return; } const u = d.t / d.D; m.lentoP = u < .6 ? .8 : .75; m.costado = 0; m.quiere.arriba = m.quiere.pata = m.quiere.abajo = 0; m.quiere.agachar = u < .58 ? 1 : 0; m.cierraOjos = u < .22 ? .7 : u < .34 ? .25 : u < .42 ? .6 : 0; m.ladeaM = u > .3 && u < .75 ? .14 : 0; m.vel = 0; m.giro = 0; if (d.gira !== undefined) { m.cierraOjos = 0; m.ladeaM = 0; m.lentoP = u < .55 ? 1 : .6; m.quierePanza = 0; m.quiere.agachar = u < (d.gira ? .62 : .1) ? 1 : 0; } if (u >= 1) { m.lentoP = 1; m.ladeaM = 0; this.desp = null; if (d.lado && Math.hypot(this.ctl.x, this.ctl.y) < .1) m.sacudir(); }
  }
  fin() {
    const y_ = this.yo, dormia = this.activo && this.g?.id === 'siesta' && this.g.listo && y_.C > .3 && !this.his.bloqueo && this.his.yo === y_; if (this.activo && !dormia && !this.his.bloqueo && this.his.yo === y_ && (y_.Pz > .15 || y_.C > .45)) this.desp = { t: 0, D: y_.Pz > .15 ? 1.05 : .60, m: y_, lado: false, gira: y_.Pz > .15 }; if (dormia) { const lado = Math.abs(this.yo.cosE) > .3; this.desp = { t: 0, D: lado ? 1.15 : .85, m: this.yo, lado }; }
    if (!this.activo) { this.t = 0; return; } const m = this.yo, h = this.his; m.siempreSentado = false; m.quierePanza = 0; m.duerme = false; m.cierraOjos = 0; m.bosteza = m.ranita = m.enrosca = m.bizco = m.patalea = m.costado = m.persigue = m.tarasca = m.mareo = m.husmea = m.huelito = m.alzaCab = m.calma = 0; m.lentoP = .55; m.perL = .5; this.suelta = { m, t: .7 }; m.forzado = false; m.mirar = null; m.ladeaM = 0; if (this.g?.id === 'cola') m.giro = 0;
    if (h.siesta) { const o = h.siesta; h.siesta = null; o.p.almohada = 0; o.p.patalea = 0; o.para(); o.encara = null; if (dormia && o.p.duerme) { o.p.duerme = false; o.p.cierraOjos = .5; this.tarda = { o, t: .9 }; } else { o.postura(); } } this.mari.o.visible = false; this.g = null; this.anda = false; this.activo = false; this.his.quietud = false; this.t = 0; this.sig = 0; this.yaw = null;
  }
  actualizar(dt, t, juega) {
    this.subeZ(dt); if (this.suelta && !this.desp && (this.suelta.t -= dt) < 0) { if (!this.activo) this.suelta.m.lentoP = this.suelta.m.perL = 1; this.suelta = null; } if (this.tarda && (this.tarda.t -= dt) < 0) { const o = this.tarda.o; this.tarda = null; if (!this.his.bloqueo && !o.ruta.length) { o.postura(); o.p.sacudir(); this.vaA = null; this.aparta(this.his.yo, true); } o.p.cierraOjos = 0; } if (this.desp) this.despierta(dt);
    const m = this.his.yo; if (this.yo && this.yo !== m) this.fin(); const h_ = this.his; if (h_.paso !== this.paso) { this.paso = h_.paso; this.fin(); } if (!this.activo && (h_.hablando > 0 || h_.cola.length)) this.t = Math.min(this.t, 5); if (!juega || !this.libre()) { this.yo = m; this.fin(); this.k += (0 - this.k) * Math.min(1, dt * 1.7); return; } this.yo = m; this.t += dt; if (this.t < 9.6) { this.k += (0 - this.k) * Math.min(1, dt * 1.7); return; }
    if (!this.activo) { this.activo = true; this.vaA = null; this.empieza('mira'); this.sig = 23 + Math.random() * 3.5; } this.k += (1 - this.k) * Math.min(1, dt * .9); m.mirar = null; m.ladeaM = 0; m.lentoP = .38; m.perL = 1; this.his.quietud = true; this.aparta(m);
    if (!this.g || this.g.id === 'espera') { if (this.t > 72) this.empieza('siesta'); else if (this.t > this.sig) this.empieza(this.elige()); else if (!this.g) this.empieza('espera'); }
    const g = this.g; g.t += dt; this[g.id](g.t, dt, t, m, g);
  }
  empieza(id) { const m = this.yo; this.plano = PLANO[id] || PLANO.mira; this.yaw = null; if (id === 'siesta' && this.despeje) { const y = this.yawAhora(); let mejor = -1; for (const e of [0, .45, -.45, .9, -.9, 1.4, -1.4, 2, -2, 2.7]) { const d = this.despeje(y + e, 1.7) - Math.abs(e) * .06; if (d > mejor + .12) { mejor = d; this.yaw = y + e; } } } if (this.g && this.g.id !== 'mira' && this.g.id !== 'espera') { m.quierePanza = 0; m.bosteza = m.ranita = m.bizco = m.persigue = m.tarasca = m.mareo = 0; this.anda = false; } this.g = { id, t: 0, u: {} }; }
  una(g, k) { return g.u[k] ? false : (g.u[k] = 1); }
  acaba(g, seg = 10.8) { this.g = null; this.sig = this.t + seg + Math.random() * 4.8; }
  elige() {
    const h = this.his, m = this.yo, G = m.c.k > 1, fuera = h.enParque || m.pos.z > 3, L = ['cola', 'ranita', 'estira', 'panza', 'invita']; if (fuera && !G) L.push('sigue', 'sigue'); if (fuera && !h.enParque && this.flor(m)) L.push('huele', 'huele');
    const op = L.filter(x => !this.ult.includes(x)), e = op[Math.random() * op.length | 0]; this.ult.push(e); if (this.ult.length > 3) this.ult.shift(); return e;
  }
  hacia(m, r, dt, v = 2.6) { const a = angulo(r - m.rumbo); m.giro = clamp(a * 5, -v, v); m.rumbo += m.giro * dt; if (Math.abs(a) < .06) m.giro = 0; return Math.abs(a) < .12; }
  camara(m) { return this.yaw !== null ? this.yaw + Math.PI : Math.atan2(this.cam.position.x - m.pos.x, this.cam.position.z - m.pos.z); }
  // --- te busca
  mira(T, dt, t, m, g) { if (!g.ok) { m.siempreSentado = false; g.ok = this.hacia(m, this.camara(m) + .25, dt); g.t = 0; return; } m.siempreSentado = true; m.mirar = this.cam.position; m.ladeaM = T < 1.2 ? 0 : T < 3.4 ? .27 : T < 5.4 ? -.25 : 0; m.siente('tierno', .3); if (T > 1.3 && this.una(g, 'a')) this.son.gemido?.(m.pos); if (T > 7) this.g = null; }
  espera(T, dt, t, m) { m.siempreSentado = true; if (Math.sin(t * .45) > -.2) m.mirar = this.cam.position; }
  // --- gracias
  // se la ve de reojo, le tira un mordisco, la persigue a la carrera, se le escapa, prueba al revés… y queda mareado
  cola(T, dt, t, m, g) {
    m.lentoP = T < 1 ? .45 : T < 8 ? 1 : .38; m.perL = T < 7.9 ? 1 : .35;
    m.siempreSentado = false; m.jadeo = 0; const L = g.L ||= Math.random() < .5 ? 1 : -1, corre = (a, b) => suave(a, a + .45, T) * suave(b, b - .25, T), pasa = (d, dir) => { const v = d * (.62 + .10 * Math.sin(T * 5.3)); this.anda = true; m.vel += (v - m.vel) * Math.min(1, dt * 14); m.giro = dir * d * (5.6 + 1.3 * Math.sin(T * 5.3)); m.rumbo += m.giro * dt; };
    let per = 0; const muerde = q => { const u = (T - q) / .22; if (u > 0 && u < 1) m.tarasca = Math.max(m.tarasca, Math.sin(Math.PI * u)); if (T > q + .15 && this.una(g, 'm' + q)) this.son.roce?.(m.pos, .5); }; m.tarasca = 0;
    if (T < 1.5) { per = L * .85 * suave(.15, .8, T); m.siente('alerta', .2); if (T > 1.15) per = L * (.85 + .25 * suave(1.15, 1.35, T)); muerde(1.2); m.giro = 0; }
    else if (T < 4.3) { per = L * (1 + .10 * Math.sin(T * 5.3)); pasa(corre(1.5, 4.3), L); for (const q of [2.0, 2.6, 3.15, 3.8]) muerde(q); if (T > 2.3 && this.una(g, 'a')) { m.ladrar(); this.son.ladrido(.6, null, m.c.k > 1); } }
    else if (T < 5.5) { per = L * .9 * suave(4.8, 4.3, T) - L * .95 * suave(4.95, 5.4, T); m.vel *= Math.exp(-dt * 10); m.giro *= Math.exp(-dt * 10); m.siente('alerta', .2); m.ladeaM = -L * .2; muerde(5.3); }
    else if (T < 7.9) { per = -L * (1 + .10 * Math.sin(T * 5.9)); pasa(corre(5.5, 7.9) * 1.08, -L); for (const q of [6.0, 6.55, 7.1, 7.6]) muerde(q); }
    else { this.anda = m.vel > .03; m.vel *= Math.exp(-dt * 9); m.giro *= Math.exp(-dt * 7); const u = suave(7.9, 8.3, T) * suave(11.2, 10.2, T); m.mareo = u; m.bizco = u; m.ladeaM = Math.sin(T * 4.6) * .30 * u; m.siempreSentado = T > 8.9; if (T > 10.9 && this.una(g, 'b')) m.sacudir(); }
    m.persigue = per; if (T > 12.8) { this.acaba(g); }
  }
  ranita(T, dt, t, m, g) { // primero se echa, después estira las patas de atrás; al terminar, al revés
    m.siempreSentado = false; m.lentoP = .30; m.quiere.agachar = T > .3 && T < 9.6 ? 1 : 0; m.ranita = T > 1.3 && T < 8.6 ? 1 : 0; if (T > 1.3 && T < 9) { m.mirar = T > 2.4 ? this.cam.position : null; m.siente('feliz', .3); if (T > 3 && T < 8) m.jadeo = 1; m.ladeaM = T > 5.4 && T < 7.2 ? .22 : 0; } if (T > 11.4) this.acaba(g); }
  estira(T, dt, t, m, g) { m.siempreSentado = false; m.lentoP = .34; m.quiereJuego = T > .4 && T < 4.6 ? 1 : 0; m.jadeo = 0; m.bosteza = suave(1.5, 2.4, T) * suave(4.2, 3.4, T); if (T > 1.7 && this.una(g, 'a')) this.son.bostezo?.(m.pos, m.c.k > 1); if (T > 6.0 && this.una(g, 'b')) m.sacudir(); if (T > 8.2) this.acaba(g); }
  panza(T, dt, t, m, g) { // se echa, rueda de lado hasta quedar panza arriba, y vuelve por el mismo camino
    m.siempreSentado = false; m.lentoP = .30; m.quiere.agachar = T > .3 && T < 11.2 ? 1 : 0; m.quierePanza = T > 1.5 && T < 8.4 ? 1 : 0; if (T > 2 && T < 8.4) m.siente('feliz', .3); else if (T < 1.6) m.mirar = this.cam.position; m.jadeo = T > 3 && T < 8 ? 1 : 0; if (T > 13 && this.una(g, 'a')) m.sacudir(); if (T > 15) this.acaba(g); }
  invita(T, dt, t, m, g) { m.siempreSentado = false; m.lentoP = .5; m.quiereJuego = T > .4 && T < 5.2 ? 1 : 0; m.mirar = this.cam.position; m.siente('feliz', .3); for (const [k, q] of [['a', 1.7], ['b', 2.15], ['c', 3.9]]) if (T > q && this.una(g, k)) { m.ladrar(); this.son.ladrido(.8, null, m.c.k > 1); } if (T > 6.8) this.acaba(g); }
  // una mariposa da vueltas, se le posa en la nariz y… achís
  sigue(T, dt, t, m, g) {
    const M = this.mari, K = m.c.k, n = m.punto('head', 0, .0165, .126, this.v)/* arriba del hocico, justo detrás de la trufa */, q = this.w, a = t * 1.5, fx = Math.sin(m.rumbo), fz = Math.cos(m.rumbo); m.siempreSentado = true; m.jadeo = 0;
    q.set(m.pos.x + Math.sin(m.rumbo + Math.sin(a) * .9) * .46, m.pos.y + .36 + Math.sin(t * 2.3) * .07, m.pos.z + Math.cos(m.rumbo + Math.sin(a) * .9) * .46); if (this.una(g, 'a')) { M.p.copy(q).add(V(1.2, .9, .4)); M.o.visible = true; }
    const quieta = T > 7.4 && T < 9.7; let vel = 3; m.tarasca = 0; m.alzaCab = 0;
    if (T > 6.2 && T < 7.4) { q.lerp(n, suave(6.2, 7.4, T)); vel = 8; }
    // se le escapa hacia arriba y él estira el cuello para atraparla: dos mordiscos al aire
    if (T >= 9.7 && T < 13.0) { const huye = suave(10.95, 11.1, T) * suave(11.7, 11.4, T) + suave(12.25, 12.4, T); q.set(n.x + fx * .045 + Math.sin(t * 5) * .015, n.y + .055 + huye * .15, n.z + fz * .045 + Math.cos(t * 4.3) * .015); vel = huye > .1 ? 16 : 7; }
    if (T >= 13.0) { q.set(m.pos.x + fx * (.5 + (T - 13) * .5), m.pos.y + .55 + (T - 13) * .42, m.pos.z + fz * (.5 + (T - 13) * .5)); vel = 3; }
    if (quieta) M.p.copy(n); else M.p.lerp(q, 1 - Math.exp(-dt * vel)); M.o.position.copy(M.p); M.o.rotation.y = quieta ? m.rumbo + Math.PI : a + Math.sin(t * 3); const al = quieta ? .9 + Math.sin(t * 2.2) * .35 : Math.sin(t * 27) * 1.05; M.A.rotation.z = al; M.B.rotation.z = -al;
    if (T > .6 && T < 15.2) m.mirar = M.p; m.bizco = quieta ? suave(7.5, 7.9, T) : 0; if (T > 9.55 && this.una(g, 'b')) this.achis(m);
    for (const [c, alto] of [[10.6, .55], [11.9, .85]]) { const u = (T - c) / .5; if (u > -.6 && u < 1.5) m.alzaCab = Math.max(m.alzaCab, alto * suave(-.6, .4, u) * suave(1.5, .95, u)); if (u > 0 && u < .92) m.tarasca = u < .7 ? suave(0, .55, u) : 1 - (u - .7) / .22; if (u > .9 && this.una(g, 'q' + c)) this.son.clac?.(); }
    if (T > 13.4 && T < 15) m.ladeaM = .25; if (T > 15.6) { M.o.visible = false; this.acaba(g); }
  }
  achis(m) { this.son.estornudo(); m.ladrido = 0; m.cierra = 1; m.incV -= .5; }
  flor(m) { const j = this.his.cap2?.j; if (!j?.fl || j.onda < 8) return null; let b = null, d = 1; for (const f of j.fl) { const e = Math.hypot(f[0] - m.pos.x, f[1] - m.pos.z); if (f[2] < 1.0 && e > .42 && e < d) { d = e; b = f; } } return b; }
  huele(T, dt, t, m, g) {
    m.siempreSentado = false; const f = g.f ||= this.flor(m); if (!f) return this.acaba(g, 1); const p = this.w.set(f[0], .19 * f[2], f[1]), r = Math.atan2(f[0] - m.pos.x, f[1] - m.pos.z), d = Math.hypot(f[0] - m.pos.x, f[1] - m.pos.z) - .30 * Math.sqrt(m.c.k);
    if (!g.ya) { const ok = this.hacia(m, r, dt); this.anda = true; m.vel += ((ok && d > .015 ? .28 : 0) - m.vel) * Math.min(1, dt * 8); if (ok && d <= .02 || T > 4.5) g.ya = T; return; }
    const S = T - g.ya; m.vel *= Math.exp(-dt * 10); if (m.vel < .02) { m.vel = 0; this.anda = false; } m.mirar = p; m.jadeo = 0; m.huelito = S < 2.4 ? 1 : 0; if (S > .4 && this.una(g, 'a')) this.son.olfateo(); if (S > 1.3 && this.una(g, 'c')) this.son.olfateo(); if (S > 2.5 && this.una(g, 'b')) { this.achis(m); m.sacude = 9; } if (S > 3.3) m.ladeaM = .25; if (S > 5) { m.huelito = 0; this.acaba(g); }
  }
  // --- la siesta: da vueltas, se echa y sueña; si Tyrion anda cerca, viene a dormir con él
  siesta(T, dt, t, m, g) {
    const h = this.his; m.siempreSentado = false; m.jadeo = 0;
    // elige el lado para terminar atravesado frente a la cámara, con la panza hacia ti, dando al menos una vuelta entera
    if (!g.lado) { const c = this.camara(m), A = [[1, c - 1.25], [-1, c + 1.25]].map(([l, r]) => [l, 6.2832 + ((l * (r - m.rumbo)) % 6.2832 + 6.2832) % 6.2832]).sort((a, b) => a[1] - b[1]); [g.lado, g.falta] = A[0]; g.r0 = m.rumbo + g.lado * g.falta; g.rA = m.rumbo; } const L = g.lado;
    m.calma = suave(0, 5, T); m.perL = .22;
    // 1. huele el lugar · 2. da vueltas despacio, enroscado y con el hocico al piso
    if (!g.listo) {
      m.husmea = T < 1.5 ? .5 : .40; m.huelito = .6; if (T > .3 && this.una(g, 'o')) this.son.olfateo?.(); m.persigue = L * .62 * suave(1.0, 2.2, T); m.lentoP = .5;
      if (T > 1.4) { const v = Math.min(2.35 * suave(1.4, 2.2, T), .35 + g.falta * 2.2), d = L * angulo(m.rumbo - g.rA); g.rA = m.rumbo; g.falta -= d; this.anda = true; m.giro = L * v; m.rumbo += L * Math.min(Math.max(0, g.falta), v * dt * .5); m.vel += (.20 * Math.min(1, v / 1.6) - m.vel) * Math.min(1, dt * 14); if (g.falta < .02 || T > 12) { g.listo = T; m.giro = 0; } } return; }
    // 3. se acomoda hecho un ovillo y pelea con el sueño · 4. ya dormido, suspira, se estira y queda de costado
    const S = T - g.listo, casa = !h.enParque && m.pos.z < 2.5; m.vel *= Math.exp(-dt * 8); this.anda = m.vel > .03; m.giro = 0; if (S < 2) m.rumbo += angulo(g.r0 - m.rumbo) * Math.min(1, dt * 3); m.husmea = 0; m.huelito = 0; m.quiere.agachar = S > .25 ? 1 : 0; m.lentoP = .26; m.persigue = S < 11 ? L * (.80 + .05 * Math.sin(S * 1.1)) : 0; m.costado = S > 11.3 ? L : 0;
    m.bosteza = suave(2.0, 2.6, S) * suave(3.7, 3.0, S); if (S > 2.0 && this.una(g, 'y')) this.son.bostezo?.(m.pos, m.c.k > 1); m.cierraOjos = S < 3.8 ? 0 : S < 4.8 ? .75 : S < 5.4 ? .30 : 1; if (S > 6.2) m.duerme = true; if (S > 10.7 && this.una(g, 's')) this.son.suspiro?.();
    if (S > 8 && casa && !this.dijo && !h.cola.length && !(h.hablando > 0) && !/^f-/.test(h.paso) && h.alegria > .15) { this.dijo = true; h.di('¿Te dormiste, mi salchichita? Shhh…', 3.2); }
    if (S > 7) { g.r = (g.r || 0) - dt; if (g.r < 0) { g.r = 4.2; this.son.ronquido(m.pos, .5); this.zetas(m); } } const s = (S - 13) % 12; m.patalea = S < 13 ? .30 * suave(11.8, 12.3, S) * suave(13, 12.6, S) : s > 6 && s < 10 ? suave(6, 6.6, s) * suave(10, 9.2, s) : 0; m.tarasca = S > 13 ? m.patalea * Math.max(0, Math.sin(t * 5.1)) * .22 : 0;
    if (S > 12.5 && this.una(g, 'v')) this.llama(m, g.lado); const o = h.siesta; if (o) { const q = this.sitio; if (!q.ya && !o.ruta.length) { const d = Math.hypot(o.pos.x - q.x, o.pos.z - q.z), a = angulo(q.r - o.p.rumbo); if (d < .5) { o.pos.x += (q.x - o.pos.x) * Math.min(1, dt * 3); o.pos.z += (q.z - o.pos.z) * Math.min(1, dt * 3); } if (Math.abs(a) > .10) o.encara = this.mirA.set(o.pos.x + Math.sin(q.r) * 3, 0, o.pos.z + Math.cos(q.r) * 3); else if (d < .04) { q.ya = T; o.encara = null; o.p.rumbo = q.r; o.p.almohada = q.al; o.postura({ q: { agachar: 1 } }); } } else if (q.ya && T > q.ya + 2.2 && !o.p.duerme) o.postura({ q: { agachar: 1 }, duerme: true }); }
  }
  // letras Z que suben despacio desde la cabeza
  zetas(m) { this.zs.forEach((z, i) => { z.t = -i * .75; z.p.copy(m.punto('head', 0, 0, .04 * m.c.k, this.v)); }); }
  subeZ(dt) { for (const z of this.zs) { if (z.t === null) continue; if (!this.zz && (!this.activo || this.g?.id !== 'siesta')) { z.t = null; z.s.visible = false; continue; } z.t += dt; const u = z.t / 2.6; z.s.visible = u > 0 && u < 1; if (u >= 1) z.t = null; else if (u > 0) { z.s.position.set(z.p.x + Math.sin(z.t * 2.2) * .03, z.p.y + .10 + u * .34, z.p.z); z.s.scale.setScalar(.045 + u * .055); z.s.material.opacity = suave(0, .15, u) * suave(1, .6, u) * .9; } } }
  mirA = V();
  // el hermano que puedes mover sin romper nada
  socio(m) { const h = this.his; let o = null; if (/^f-/.test(h.paso)) return null; if (h.enParque) { const c = h.cap3; if (c.puede && !c.modo && !c.espera) o = c.wo; } else if (h.paso === 'j-fin' && m.pos.z > 3) o = h.cap2.b; return !o || o.p === m || o.p.enAire ? null : o; }
  // si quedó entre la cámara y el que descansa, se corre a un costado, un poco más atrás
  aparta(m, siempre) {
    const o = this.socio(m); if (!o || this.his.siesta || o.p.duerme) return; const c = this.cam.position, ux = c.x - m.pos.x, uz = c.z - m.pos.z, n = Math.hypot(ux, uz) || 1, x = ux / n, z = uz / n, px = o.pos.x - m.pos.x, pz = o.pos.z - m.pos.z, al = px * x + pz * z, la = px * z - pz * x; if (!siempre && (al < .05 || al > n + .6 || Math.abs(la) > .85)) return; if (o.ruta.length && this.vaA && Math.hypot(this.vaA.x - o.pos.x, this.vaA.z - o.pos.z) > .1) return;
    const s0 = la < 0 ? -1 : 1; for (const s of [s0, -s0]) for (const [a, l] of [[-.55, 1.15], [-.9, .8], [-.2, 1.4]]) { const X = m.pos.x + x * a + z * l * s, Z = m.pos.z + z * a - x * l * s, e = this.his.mundo.choque(X, Z, .22, .5, false, {}, undefined, { x: X, y: m.pos.y, z: Z }); if (Math.hypot(e.x || 0, e.z || 0) < .02) { this.vaA = { x: X, z: Z }; o.encara = null; o.ir(al > .1 ? [[m.pos.x + x * al * .5 + z * 1.25 * s, m.pos.z + z * al * .5 - x * 1.25 * s], [X, Z]] : [[X, Z]], .9); return; } }
  }
  llama(m, cara) {
    const h = this.his, G = m.c.k > 1, o = this.socio(m); if (!o || Math.hypot(o.pos.x - m.pos.x, o.pos.z - m.pos.z) > 7) return;
    const s = Math.sin(m.rumbo), c = Math.cos(m.rumbo), L = []; for (const [lado, z, D] of G ? [[-cara, 0, .44]] : [[-cara, .02, .60], [-cara, -.12, .60], [-cara, .13, .60]]) { if (L.length) break; const x = m.pos.x + c * lado * D + s * z, y = m.pos.z - s * lado * D + c * z; const e = h.mundo.choque(x, y, G ? .12 : .20, .5, false, {}, undefined, { x, y: m.pos.y, z: y }); if (Math.hypot(e.x || 0, e.z || 0) < .02) L.push({ x, z: y, r: G ? m.rumbo : Math.atan2(m.pos.x + s * z - x, m.pos.z + c * z - y), d: -Math.hypot(this.cam.position.x - x, this.cam.position.z - y) }); } if (!L.length) return; L.sort((a, b) => a.d - b.d); this.sitio = L[0]; this.sitio.al = G ? 0 : .205; h.siesta = o; o.encara = null; o.libreDeChoque = false; o.ir([[L[0].x - Math.sin(L[0].r) * .3, L[0].z - Math.cos(L[0].r) * .3], [L[0].x, L[0].z]], .75);
  }
}
