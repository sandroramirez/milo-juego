// Cuando nadie toca nada: primero te busca con la mirada, luego hace alguna gracia y al final se duerme.
import * as THREE from 'three';
import { angulo } from './milo.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), suave = (a, b, t) => { t = clamp((t - a) / (b - a)); return t * t * (3 - 2 * t); };
const NO = /^(sentar|atender|pedir|fiesta|entrega|j-foto|j-despierta|j-vuelve|j-reverencia|j-tira|j-tumba|j-corre|j-florece|p-vuelo|f-llama|f-sorpresa|f-disparado|f-canta|f-velas|f-regalo|f-panuelo|f-comparte|f-abrazo|f-foto|f-sueno|f-nana|f-falda)$/;
export class Ocio {
  constructor(his, ctl, son, cam, escena) { Object.assign(this, { his, ctl, son, cam }); this.t = 0; this.g = null; this.k = 0; this.ult = []; this.v = V(); this.w = V(); this.sig = 0; this.mari = this.mariposa(); escena.add(this.mari.o); }
  mariposa() { const s = new THREE.Shape(); s.moveTo(0, 0); s.bezierCurveTo(.02, .03, .05, .035, .045, .008); s.bezierCurveTo(.045, -.005, .03, -.004, .03, -.006); s.bezierCurveTo(.036, -.03, .012, -.03, 0, -.004); const g = new THREE.ShapeGeometry(s, 8), m = new THREE.MeshBasicMaterial({ color: 0xffc24a, side: THREE.DoubleSide }), o = new THREE.Group(), A = new THREE.Group(), B = new THREE.Group(); for (const q of [A, B]) { const h = new THREE.Mesh(g, m); h.rotation.x = -Math.PI / 2; q.add(h); o.add(q); } B.scale.x = -1; o.scale.setScalar(.72); o.visible = false; return { o, A, B, p: V() }; }
  // ¿se puede? solo con el perro libre, sin escena, sin nada en la boca y sin tocar controles
  libre() {
    const h = this.his, c = this.ctl, m = h.yo, q = c.post; if (h.bloqueo || NO.test(h.paso) || Math.hypot(c.x, c.y) > .08 || q.agachar || q.arriba || q.abajo || q.pata || m.llevando || m.enAire || m.forzado && !this.g || h.lento) return false;
    if (Math.abs(m.vel) > .06 && !this.anda || h.cap2?.moviendo && !h.enParque && !/^p-|^f-/.test(h.paso) || h.cap3?.modo && h.enParque || h.fase && /^f-/.test(h.paso) && (h.fase.g || h.fase.esc)) return false; return true;
  }
  fin() {
    if (!this.activo) { this.t = 0; return; } const m = this.yo, h = this.his; m.siempreSentado = false; m.quierePanza = 0; m.duerme = false; m.cierraOjos = 0; m.bosteza = m.ranita = m.enrosca = m.bizco = m.patalea = 0; m.forzado = false; m.mirar = null; m.ladeaM = 0; if (this.g?.id === 'cola') m.giro = 0;
    if (h.siesta) { const o = h.siesta; h.siesta = null; o.p.almohada = 0; o.p.patalea = 0; o.para(); o.encara = null; o.postura(); o.p.siente('alerta', 1); } this.mari.o.visible = false; this.g = null; this.anda = false; this.activo = false; this.t = 0; this.sig = 0;
  }
  actualizar(dt, t, juega) {
    const m = this.his.yo; if (this.yo && this.yo !== m) this.fin(); const h_ = this.his; if (h_.paso !== this.paso) { this.paso = h_.paso; this.fin(); } if (!this.activo && (h_.hablando > 0 || h_.cola.length)) this.t = Math.min(this.t, 4); if (!juega || !this.libre()) { this.yo = m; this.fin(); this.k += (0 - this.k) * Math.min(1, dt * 4); return; } this.yo = m; this.t += dt; if (this.t < 8) { this.k += (0 - this.k) * Math.min(1, dt * 4); return; }
    if (!this.activo) { this.activo = true; this.empieza('mira'); this.sig = 19 + Math.random() * 3; } this.k += (1 - this.k) * Math.min(1, dt * .9); m.mirar = null; m.ladeaM = 0;
    if (!this.g || this.g.id === 'espera') { if (this.t > 60) this.empieza('siesta'); else if (this.t > this.sig) this.empieza(this.elige()); else if (!this.g) this.empieza('espera'); }
    const g = this.g; g.t += dt; this[g.id](g.t, dt, t, m, g);
  }
  empieza(id) { const m = this.yo; if (this.g && this.g.id !== 'mira' && this.g.id !== 'espera') { m.quierePanza = 0; m.bosteza = m.ranita = m.bizco = 0; } this.g = { id, t: 0, u: {} }; }
  una(g, k) { return g.u[k] ? false : (g.u[k] = 1); }
  acaba(g, seg = 9) { this.g = null; this.sig = this.t + seg + Math.random() * 4; }
  elige() {
    const h = this.his, m = this.yo, G = m.c.k > 1, fuera = h.enParque || m.pos.z > 3, L = ['cola', 'ranita', 'estira', 'panza', 'invita']; if (fuera && !G) L.push('sigue', 'sigue'); if (fuera && !h.enParque && this.flor(m)) L.push('huele', 'huele');
    const op = L.filter(x => !this.ult.includes(x)), e = op[Math.random() * op.length | 0]; this.ult.push(e); if (this.ult.length > 3) this.ult.shift(); return e;
  }
  hacia(m, r, dt, v = 3.2) { const a = angulo(r - m.rumbo); m.giro = clamp(a * 5, -v, v); m.rumbo += m.giro * dt; if (Math.abs(a) < .06) m.giro = 0; return Math.abs(a) < .12; }
  camara(m) { return Math.atan2(this.cam.position.x - m.pos.x, this.cam.position.z - m.pos.z); }
  // --- te busca
  mira(T, dt, t, m, g) { if (!g.ok) { m.siempreSentado = false; g.ok = this.hacia(m, this.camara(m) + .25, dt); g.t = 0; return; } m.siempreSentado = true; m.mirar = this.cam.position; m.ladeaM = T < 1.2 ? 0 : T < 3.4 ? .27 : T < 5.4 ? -.25 : 0; m.siente('tierno', .3); if (T > 1.3 && this.una(g, 'a')) this.son.gemido?.(m.pos); if (T > 7) this.g = null; }
  espera(T, dt, t, m) { m.siempreSentado = true; if (Math.sin(t * .45) > -.2) m.mirar = this.cam.position; }
  // --- gracias
  cola(T, dt, t, m, g) {
    m.siempreSentado = false; if (T < 3.4) { const v = 7.4 * suave(0, .7, T) * suave(3.4, 2.9, T); m.giro = v; m.rumbo += v * dt; if (T > 1 && this.una(g, 'a')) { m.ladrar(); this.son.ladrido(.7, null, m.c.k > 1); } return; }
    m.giro *= Math.exp(-dt * 8); m.siempreSentado = true; const u = suave(6.6, 4.6, T); m.ladeaM = Math.sin(T * 5.2) * .34 * u; m.bizco = u; if (T > 5.8 && this.una(g, 'b')) m.sacudir(); if (T > 7.6) { m.bizco = 0; this.acaba(g); }
  }
  ranita(T, dt, t, m, g) { m.siempreSentado = false; if (T > .3 && T < 8.4) { m.quiere.agachar = 1; m.ranita = 1; m.mirar = T > 1.4 ? this.cam.position : null; m.siente('feliz', .3); if (T > 2 && T < 7) m.jadeo = 1; m.ladeaM = T > 4.6 && T < 6.4 ? .22 : 0; } else m.ranita = 0; if (T > 9.4) this.acaba(g); }
  estira(T, dt, t, m, g) { m.siempreSentado = false; m.quiereJuego = T > .3 && T < 3.4 ? 1 : 0; m.jadeo = 0; m.bosteza = suave(.9, 1.6, T) * suave(3.1, 2.6, T); if (T > 1.0 && this.una(g, 'a')) this.son.bostezo?.(m.pos, m.c.k > 1); if (T > 3.7 && this.una(g, 'b')) m.sacudir(); if (T > 5.6) this.acaba(g); }
  panza(T, dt, t, m, g) { m.siempreSentado = false; m.quierePanza = T < 6 ? 1 : 0; if (T < 6) m.siente('feliz', .3); if (T > 7 && this.una(g, 'a')) m.sacudir(); if (T > 9) this.acaba(g); }
  invita(T, dt, t, m, g) { m.siempreSentado = false; m.quiereJuego = T > .3 && T < 4.4 ? 1 : 0; m.mirar = this.cam.position; m.siente('feliz', .3); for (const [k, q] of [['a', 1.3], ['b', 1.75], ['c', 3.4]]) if (T > q && this.una(g, k)) { m.ladrar(); this.son.ladrido(.8, null, m.c.k > 1); } if (T > 5.4) this.acaba(g); }
  // una mariposa da vueltas, se le posa en la nariz y… achís
  sigue(T, dt, t, m, g) {
    const M = this.mari, n = m.punto('head', 0, m.c.nariz[1] + .014 * m.c.k, m.c.nariz[2] - .004, this.v), q = this.w, a = t * 1.5; m.siempreSentado = true; const aire = suave(7.4, 6.2, T) + suave(9.6, 10.6, T); q.set(m.pos.x + Math.sin(m.rumbo + Math.sin(a) * .9) * .46, m.pos.y + .34 + Math.sin(t * 2.3) * .07 + suave(9.6, 12, T) * .9, m.pos.z + Math.cos(m.rumbo + Math.sin(a) * .9) * .46);
    if (this.una(g, 'a')) { M.p.copy(q).add(V(1.2, .9, .4)); M.o.visible = true; } const quieta = T > 7.4 && T < 9.6; if (quieta) M.p.copy(n); else M.p.lerp(q.lerp(n, 1 - clamp(aire)), 1 - Math.exp(-dt * (T > 6 ? 7 : 3))); M.o.position.copy(M.p); M.o.rotation.y = quieta ? m.rumbo + Math.PI : a + Math.sin(t * 3); const al = quieta ? .9 + Math.sin(t * 2.2) * .35 : Math.sin(t * 27) * 1.05; M.A.rotation.z = al; M.B.rotation.z = -al;
    m.jadeo = 0; if (T > .6 && T < 11.4) m.mirar = M.p; m.bizco = quieta ? suave(7.5, 7.9, T) : 0; if (T > 9.45 && this.una(g, 'b')) this.achis(m); if (T > 12) { M.o.visible = false; this.acaba(g); }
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
    const h = this.his; m.siempreSentado = false; if (T < 3.6) { const v = 3.9 * suave(0, .6, T) * suave(3.6, 3.0, T); m.giro = v; m.rumbo += v * dt; return; } m.giro = 0; m.quiere.agachar = 1; const casa = !h.enParque && m.pos.z < 2.5; m.jadeo = 0; if (T > 4.4 && T < 5.4) m.bosteza = suave(4.4, 4.8, T) * suave(5.4, 5.0, T); else m.bosteza = 0; if (T > 4.4 && this.una(g, 'y')) this.son.bostezo?.(m.pos, m.c.k > 1);
    if (casa) m.enrosca = suave(4, 6, T); if (T > 6) { m.duerme = true; m.ladeaM = casa ? 0 : .10; } if (T > 9 && casa && !this.dijo && !h.cola.length && !(h.hablando > 0) && !/^f-/.test(h.paso) && h.alegria > .15) { this.dijo = true; h.di('¿Te dormiste, mi salchichita? Shhh…', 3.2); }
    if (T > 7) { g.r = (g.r || 0) - dt; if (g.r < 0) { g.r = 4.2; this.son.ronquido(m.pos, .5); } const s = (T - 7) % 13; m.patalea = s > 7 && s < 10.5 ? suave(7, 7.5, s) * suave(10.5, 9.8, s) : 0; }
    if (T > 6.5 && this.una(g, 'v')) this.llama(m); const o = h.siesta; if (o) { const q = this.sitio; if (!q.ya && !o.ruta.length) { const d = Math.hypot(o.pos.x - q.x, o.pos.z - q.z), a = angulo(q.r - o.p.rumbo); if (d < .5) { o.pos.x += (q.x - o.pos.x) * Math.min(1, dt * 3); o.pos.z += (q.z - o.pos.z) * Math.min(1, dt * 3); } if (Math.abs(a) > .10) o.encara = this.mirA.set(o.pos.x + Math.sin(q.r) * 3, 0, o.pos.z + Math.cos(q.r) * 3); else if (d < .04) { q.ya = T; o.encara = null; o.p.rumbo = q.r; o.p.almohada = q.al; o.postura({ q: { agachar: 1 } }); } } else if (q.ya && T > q.ya + 2.2 && !o.p.duerme) o.postura({ q: { agachar: 1 }, duerme: true }); }
  }
  mirA = V();
  llama(m) {
    const h = this.his, G = m.c.k > 1; if (/^f-/.test(h.paso)) return; let o = null; if (h.enParque) { const c = h.cap3; if (c.puede && !c.modo && !c.espera) o = c.wo; } else if (h.paso === 'j-fin' && m.pos.z > 3) o = h.cap2.b; if (!o || o.p === m || o.p.enAire || Math.hypot(o.pos.x - m.pos.x, o.pos.z - m.pos.z) > 7) return;
    const s = Math.sin(m.rumbo), c = Math.cos(m.rumbo), L = []; for (const lado of [1, -1]) { const D = G ? .40 : .64, z = G ? 0 : .02, x = m.pos.x + c * lado * D + s * z, y = m.pos.z - s * lado * D + c * z; const e = h.mundo.choque(x, y, G ? .12 : .20, .5, false, {}, undefined, { x, y: m.pos.y, z: y }); if (Math.hypot(e.x || 0, e.z || 0) < .02) L.push({ x, z: y, r: G ? m.rumbo : Math.atan2(m.pos.x + s * z - x, m.pos.z + c * z - y), d: -Math.hypot(this.cam.position.x - x, this.cam.position.z - y) }); } if (!L.length) return; L.sort((a, b) => a.d - b.d); this.sitio = L[0]; this.sitio.al = G ? 0 : .236; h.siesta = o; o.encara = null; o.libreDeChoque = false; o.ir([[L[0].x - Math.sin(L[0].r) * .3, L[0].z - Math.cos(L[0].r) * .3], [L[0].x, L[0].z]], .75);
  }
}
