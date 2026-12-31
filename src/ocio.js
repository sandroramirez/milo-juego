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
  fin() {
    if (!this.activo) { this.t = 0; return; } const m = this.yo, h = this.his; m.siempreSentado = false; m.quierePanza = 0; m.duerme = false; m.cierraOjos = 0; m.bosteza = m.ranita = m.enrosca = m.bizco = m.patalea = m.costado = m.persigue = m.tarasca = m.mareo = 0; m.forzado = false; m.mirar = null; m.ladeaM = 0; if (this.g?.id === 'cola') m.giro = 0;
    if (h.siesta) { const o = h.siesta; h.siesta = null; o.p.almohada = 0; o.p.patalea = 0; o.para(); o.encara = null; o.postura(); o.p.siente('alerta', 1); } this.mari.o.visible = false; this.g = null; this.anda = false; this.activo = false; this.t = 0; this.sig = 0; this.yaw = null;
  }
  actualizar(dt, t, juega) {
    this.subeZ(dt);
    const m = this.his.yo; if (this.yo && this.yo !== m) this.fin(); const h_ = this.his; if (h_.paso !== this.paso) { this.paso = h_.paso; this.fin(); } if (!this.activo && (h_.hablando > 0 || h_.cola.length)) this.t = Math.min(this.t, 4); if (!juega || !this.libre()) { this.yo = m; this.fin(); this.k += (0 - this.k) * Math.min(1, dt * 4); return; } this.yo = m; this.t += dt; if (this.t < 8) { this.k += (0 - this.k) * Math.min(1, dt * 4); return; }
    if (!this.activo) { this.activo = true; this.empieza('mira'); this.sig = 19 + Math.random() * 3; } this.k += (1 - this.k) * Math.min(1, dt * .9); m.mirar = null; m.ladeaM = 0;
    if (!this.g || this.g.id === 'espera') { if (this.t > 60) this.empieza('siesta'); else if (this.t > this.sig) this.empieza(this.elige()); else if (!this.g) this.empieza('espera'); }
    const g = this.g; g.t += dt; this[g.id](g.t, dt, t, m, g);
  }
  empieza(id) { const m = this.yo; this.plano = PLANO[id] || PLANO.mira; this.yaw = null; if (id === 'siesta' && this.despeje) { const y = this.yawAhora(); let mejor = -1; for (const e of [0, .45, -.45, .9, -.9, 1.4, -1.4, 2, -2, 2.7]) { const d = this.despeje(y + e, 1.7) - Math.abs(e) * .06; if (d > mejor + .12) { mejor = d; this.yaw = y + e; } } } if (this.g && this.g.id !== 'mira' && this.g.id !== 'espera') { m.quierePanza = 0; m.bosteza = m.ranita = m.bizco = m.persigue = m.tarasca = m.mareo = 0; this.anda = false; } this.g = { id, t: 0, u: {} }; }
  una(g, k) { return g.u[k] ? false : (g.u[k] = 1); }
  acaba(g, seg = 9) { this.g = null; this.sig = this.t + seg + Math.random() * 4; }
  elige() {
    const h = this.his, m = this.yo, G = m.c.k > 1, fuera = h.enParque || m.pos.z > 3, L = ['cola', 'ranita', 'estira', 'panza', 'invita']; if (fuera && !G) L.push('sigue', 'sigue'); if (fuera && !h.enParque && this.flor(m)) L.push('huele', 'huele');
    const op = L.filter(x => !this.ult.includes(x)), e = op[Math.random() * op.length | 0]; this.ult.push(e); if (this.ult.length > 3) this.ult.shift(); return e;
  }
  hacia(m, r, dt, v = 3.2) { const a = angulo(r - m.rumbo); m.giro = clamp(a * 5, -v, v); m.rumbo += m.giro * dt; if (Math.abs(a) < .06) m.giro = 0; return Math.abs(a) < .12; }
  camara(m) { return this.yaw !== null ? this.yaw + Math.PI : Math.atan2(this.cam.position.x - m.pos.x, this.cam.position.z - m.pos.z); }
  // --- te busca
  mira(T, dt, t, m, g) { if (!g.ok) { m.siempreSentado = false; g.ok = this.hacia(m, this.camara(m) + .25, dt); g.t = 0; return; } m.siempreSentado = true; m.mirar = this.cam.position; m.ladeaM = T < 1.2 ? 0 : T < 3.4 ? .27 : T < 5.4 ? -.25 : 0; m.siente('tierno', .3); if (T > 1.3 && this.una(g, 'a')) this.son.gemido?.(m.pos); if (T > 7) this.g = null; }
  espera(T, dt, t, m) { m.siempreSentado = true; if (Math.sin(t * .45) > -.2) m.mirar = this.cam.position; }
  // --- gracias
  // se la ve de reojo, le tira un mordisco, la persigue a la carrera, se le escapa, prueba al revés… y queda mareado
  cola(T, dt, t, m, g) {
    m.siempreSentado = false; m.jadeo = 0; const L = g.L ||= Math.random() < .5 ? 1 : -1, corre = (a, b) => suave(a, a + .45, T) * suave(b, b - .25, T), pasa = (d, dir) => { const v = d * (.62 + .10 * Math.sin(T * 5.3)); this.anda = true; m.vel += (v - m.vel) * Math.min(1, dt * 14); m.giro = dir * d * (5.6 + 1.3 * Math.sin(T * 5.3)); m.rumbo += m.giro * dt; };
    let per = 0; const muerde = q => { const u = (T - q) / .22; if (u > 0 && u < 1) m.tarasca = Math.max(m.tarasca, Math.sin(Math.PI * u)); if (T > q + .15 && this.una(g, 'm' + q)) this.son.roce?.(m.pos, .5); }; m.tarasca = 0;
    if (T < 1.5) { per = L * .85 * suave(.15, .8, T); m.siente('alerta', .2); if (T > 1.15) per = L * (.85 + .25 * suave(1.15, 1.35, T)); muerde(1.2); m.giro = 0; }
    else if (T < 4.3) { per = L * (1 + .10 * Math.sin(T * 5.3)); pasa(corre(1.5, 4.3), L); for (const q of [2.0, 2.6, 3.15, 3.8]) muerde(q); if (T > 2.3 && this.una(g, 'a')) { m.ladrar(); this.son.ladrido(.6, null, m.c.k > 1); } }
    else if (T < 5.5) { per = L * .9 * suave(4.8, 4.3, T) - L * .95 * suave(4.95, 5.4, T); m.vel *= Math.exp(-dt * 10); m.giro *= Math.exp(-dt * 10); m.siente('alerta', .2); m.ladeaM = -L * .2; muerde(5.3); }
    else if (T < 7.9) { per = -L * (1 + .10 * Math.sin(T * 5.9)); pasa(corre(5.5, 7.9) * 1.08, -L); for (const q of [6.0, 6.55, 7.1, 7.6]) muerde(q); }
    else { this.anda = m.vel > .03; m.vel *= Math.exp(-dt * 9); m.giro *= Math.exp(-dt * 7); const u = suave(7.9, 8.3, T) * suave(11.2, 10.2, T); m.mareo = u; m.bizco = u; m.ladeaM = Math.sin(T * 4.6) * .30 * u; m.siempreSentado = T > 8.9; if (T > 10.9 && this.una(g, 'b')) m.sacudir(); }
    m.persigue = per; if (T > 12.8) { this.acaba(g); }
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
    const h = this.his; m.siempreSentado = false; m.jadeo = 0;
    // da vueltas y termina atravesado frente a la cámara, con la panza hacia ti, para que se lo vea dormir
    if (!g.listo) { if (T < 2.6) { const v = 4.0 * suave(0, .6, T); m.giro = g.dir ? v * g.dir : v; m.rumbo += m.giro * dt; return; } if (!g.lado) { const c = this.camara(m), A = [[1, c - 1.25], [-1, c + 1.25]].map(([l, r]) => [l, r, ((r - m.rumbo) % 6.2832 + 6.2832) % 6.2832]).sort((a, b) => a[2] - b[2]); [g.lado, g.r0] = A[0]; } const falta = angulo(g.r0 - m.rumbo); m.giro = falta < -.4 ? 4 : clamp(falta * 5, -4, 4); m.rumbo += m.giro * dt; if (Math.abs(falta) < .05 || T > 6) { g.listo = T; m.giro = 0; } return; }
    const S = T - g.listo, casa = !h.enParque && m.pos.z < 2.5; m.quiere.agachar = 1; m.giro = 0; m.bosteza = suave(.5, .95, S) * suave(1.7, 1.2, S); if (S > .5 && this.una(g, 'y')) this.son.bostezo?.(m.pos, m.c.k > 1);
    m.costado = S > 1.9 ? g.lado : 0; if (S > 2.3 && this.una(g, 's')) this.son.suspiro?.(); if (S > 2.6) m.duerme = true;
    if (S > 6 && casa && !this.dijo && !h.cola.length && !(h.hablando > 0) && !/^f-/.test(h.paso) && h.alegria > .15) { this.dijo = true; h.di('¿Te dormiste, mi salchichita? Shhh…', 3.2); }
    if (S > 3.6) { g.r = (g.r || 0) - dt; if (g.r < 0) { g.r = 4.2; this.son.ronquido(m.pos, .5); this.zetas(m); } const s = (S - 3.6) % 12; m.patalea = s > 5 && s < 9 ? suave(5, 5.6, s) * suave(9, 8.2, s) : 0; m.tarasca = m.patalea * Math.max(0, Math.sin(t * 5.1)) * .22; }
    if (S > 2.8 && this.una(g, 'v')) this.llama(m, g.lado); const o = h.siesta; if (o) { const q = this.sitio; if (!q.ya && !o.ruta.length) { const d = Math.hypot(o.pos.x - q.x, o.pos.z - q.z), a = angulo(q.r - o.p.rumbo); if (d < .5) { o.pos.x += (q.x - o.pos.x) * Math.min(1, dt * 3); o.pos.z += (q.z - o.pos.z) * Math.min(1, dt * 3); } if (Math.abs(a) > .10) o.encara = this.mirA.set(o.pos.x + Math.sin(q.r) * 3, 0, o.pos.z + Math.cos(q.r) * 3); else if (d < .04) { q.ya = T; o.encara = null; o.p.rumbo = q.r; o.p.almohada = q.al; o.postura({ q: { agachar: 1 } }); } } else if (q.ya && T > q.ya + 2.2 && !o.p.duerme) o.postura({ q: { agachar: 1 }, duerme: true }); }
  }
  // letras Z que suben despacio desde la cabeza
  zetas(m) { this.zs.forEach((z, i) => { z.t = -i * .75; z.p.copy(m.punto('head', 0, 0, .04 * m.c.k, this.v)); }); }
  subeZ(dt) { for (const z of this.zs) { if (z.t === null) continue; if (!this.activo || this.g?.id !== 'siesta') { z.t = null; z.s.visible = false; continue; } z.t += dt; const u = z.t / 2.6; z.s.visible = u > 0 && u < 1; if (u >= 1) z.t = null; else if (u > 0) { z.s.position.set(z.p.x + Math.sin(z.t * 2.2) * .03, z.p.y + .10 + u * .34, z.p.z); z.s.scale.setScalar(.045 + u * .055); z.s.material.opacity = suave(0, .15, u) * suave(1, .6, u) * .9; } } }
  mirA = V();
  llama(m, cara) {
    const h = this.his, G = m.c.k > 1; if (/^f-/.test(h.paso)) return; let o = null; if (h.enParque) { const c = h.cap3; if (c.puede && !c.modo && !c.espera) o = c.wo; } else if (h.paso === 'j-fin' && m.pos.z > 3) o = h.cap2.b; if (!o || o.p === m || o.p.enAire || Math.hypot(o.pos.x - m.pos.x, o.pos.z - m.pos.z) > 7) return;
    const s = Math.sin(m.rumbo), c = Math.cos(m.rumbo), L = []; for (const [lado, z, D] of G ? [[-cara, 0, .44]] : [[-cara, .02, .60], [-cara, -.12, .60], [-cara, .13, .60]]) { if (L.length) break; const x = m.pos.x + c * lado * D + s * z, y = m.pos.z - s * lado * D + c * z; const e = h.mundo.choque(x, y, G ? .12 : .20, .5, false, {}, undefined, { x, y: m.pos.y, z: y }); if (Math.hypot(e.x || 0, e.z || 0) < .02) L.push({ x, z: y, r: G ? m.rumbo : Math.atan2(m.pos.x + s * z - x, m.pos.z + c * z - y), d: -Math.hypot(this.cam.position.x - x, this.cam.position.z - y) }); } if (!L.length) return; L.sort((a, b) => a.d - b.d); this.sitio = L[0]; this.sitio.al = G ? 0 : .205; h.siesta = o; o.encara = null; o.libreDeChoque = false; o.ir([[L[0].x - Math.sin(L[0].r) * .3, L[0].z - Math.cos(L[0].r) * .3], [L[0].x, L[0].z]], .75);
  }
}
