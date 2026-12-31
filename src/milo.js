// Milo: esqueleto movido por código (patas con cinemática inversa, lomo, orejas, cola y gestos).
import * as THREE from 'three';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), Q = () => new THREE.Quaternion();
const X = V(1), Y = V(0, 1), Z = V(0, 0, 1);
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t;
const suave = (a, b, t) => { t = clamp((t - a) / (b - a)); return t * t * (3 - 2 * t); };
const hacia = (v, m, k, dt) => lerp(v, m, 1 - Math.exp(-k * dt));
export const angulo = a => Math.atan2(Math.sin(a), Math.cos(a));
const t1 = V(), t2 = V(), t3 = V(), t4 = V(), q1 = Q(), q2 = Q(), q3 = Q(), q4 = Q();

export class Milo {
  constructor(gltf, forma = {}) {
    this.c = { k: 1, sentar: .098, agachar: .066, cab: .335, atras: .055, pieS: .105, corvS: 1.18, anchoS: .022, ojosY: .30, boca: [0, -.026, .128], nariz: [0, -.036, .150], sac: { d: 1.45, w: 41 }, oreja: 1, orejaG: 0, paso: { z: .88, v: .85, k: 420, p: .55, a: 1.05, b: 1.1 }, cuelloC: [.62, .30, -.72], olerN: [.82, .30, .66], craneo: [[0, .040, .020], [0, .030, .070], [.040, .005, .030], [-.040, .005, .030], [0, -.036, .150], [0, -.050, .070]], cola: 1, reposo: 0, panzaY: .070, ...forma };
    this.grupo = new THREE.Group();
    this.modelo = gltf.scene; this.grupo.add(this.modelo);
    this.modelo.updateMatrixWorld(true);
    this.H = {}; this.lista = [];
    const inv = this.modelo.matrixWorld.clone().invert();
    this.modelo.traverse(o => {
      if (o.isSkinnedMesh) { o.frustumCulled = false; o.castShadow = true; }
      if (!o.isBone) return;
      const m = inv.clone().multiply(o.matrixWorld), b = { o, n: o.name, p: V(), q: Q(), w: Q(), wp: V(), d: Q(), abs: null, off: null };
      m.decompose(b.p, b.q, t1); b.padre = this.H[o.parent.name] || null;
      if (!b.padre) { o.parent.updateWorldMatrix(true, false); b.base = inv.clone().multiply(o.parent.matrixWorld).invert(); b.baseQ = Q().setFromRotationMatrix(b.base); }
      this.H[o.name] = b; this.lista.push(b);
    });
    // estado que decide el juego
    this.pos = V(); this.rumbo = 0; this.vel = 0; this.giro = 0; this.alegria = .25;
    this.quiere = { agachar: 0, arriba: 0, abajo: 0, pata: 0 };
    this.sentado = 0; this.agachado = 0; this.arriba = 0; this.abajo = 0; this.pata = 0; this.fase = 0; this.juego = 0; this.quiereJuego = 0; this.cava = 0; this.quiereCavar = 0; this.panza = 0; this.quierePanza = 0; this.t = 0;
    this.mirar = null; this.mira = { y: 0, p: 0 }; this.ladrido = 9; this.mastica = 0; this.jadeo = 0; this.parpadeo = 2; this.cierra = 0; this.cierraOjos = 0;
    this.orejas = { L: [0, 0, 0, 0], R: [0, 0, 0, 0] }; this.cabV = V(); this.cabP = V(); this.cola = 0; this.sacada = V(); this.lomo = 0; this.boca = V(); this.pisadas = [0, 0, 0, 0]; this.alPisar = null; this.sacude = 9;
    // peso, cansancio y ánimo de la cara
    this.velA = 0; this.ace = 0; this.inc = 0; this.incV = 0; this.asi = 0; this.asiV = 0; this.res = 0; this.resV = 0; this.apoyo = 0; this.apoyoM = 0; this.tApoyo = 2; this.prepara = 0; this.prep = 0; this.desf = []; this.pasos = [0, 1, 2, 3].map(() => ({ h: 1, x: 0, x0: 0 }));
    this.lentoP = 1; this.perL = 1; this.calma = 0; this.husmea = 0; this.alzaCab = 0; this.costado = this.persigue = this.tarasca = this.mareo = 0; this.cosE = this.perE = this.marE = 0; this.alza = 0; this.modoP = 0; this.mez = 0; this.bosteza = this.ranita = this.enrosca = this.bizco = this.patalea = this.almohada = this.huelito = 0; this.ranE = this.enrE = this.almE = this.patE = 0; this.tiraM = 0; /* alzado: cuerpo levantado desde la cadera; pies: patas apoyadas en puntos del mundo { nombre: { p, w } } */ this.alzado = 0; this.cuelloA = 0; this.pies = null; this.tirE = 0; this.fz = 0; this.fzE = 0; this.plan = null; this.cansancio = 0; this.faseR = 0; this.pausaJ = 4; this.calla = 0; this.sentir = {}; this.emo = { feliz: 0, tierno: 0, culpa: 0, alerta: 0, busca: 0, duda: 0 }; this.bel = [0, 0]; this.teMiraba = false; this.tic = 0; this.ticL = 0;
  }
  // una emoción que dura unos segundos: feliz, tierno, culpa, alerta
  siente(n, seg = 2.4) { this.sentir[n] = Math.max(this.sentir[n] || 0, this.t + seg); }
  ladrar() { this.ladrido = 0; this.siente('alerta', .7); }
  sacudir() { this.sacude = 0; this.alSacudir?.(this); }
  gira(n, eje, a) { this.H[n].d.multiply(q1.setFromAxisAngle(eje, a)); }
  // dos huesos: a->codo->objetivo
  dosHuesos(n1, n2, objetivo, polo, fin) {
    const A = this.H[n1], Bn = this.H[n2], P = A.padre;
    const L1 = t1.copy(Bn.p).sub(A.p).length(), L2 = t1.copy(fin.p).sub(Bn.p).length();
    const a = A.wp.copy(P.wp).add(t1.copy(A.p).sub(P.p).applyQuaternion(P.w)).clone();
    const dir = objetivo.clone().sub(a); let d = dir.length(); dir.normalize(); d = clamp(d, Math.abs(L1 - L2) + .002, L1 + L2 - .0008);
    const x = (L1 * L1 - L2 * L2 + d * d) / (2 * d), y = Math.sqrt(Math.max(0, L1 * L1 - x * x));
    const p = polo.clone().addScaledVector(dir, -polo.dot(dir)).normalize();
    const codo = a.clone().addScaledVector(dir, x).addScaledVector(p, y), pie = a.clone().addScaledVector(dir, d);
    this.apunta(A, P, Bn.p, codo.clone().sub(a)); this.coloca(Bn, codo); this.apunta(Bn, A, fin.p, pie.clone().sub(codo));
    return pie;
  }
  apunta(b, base, finReposo, dir) { // rota b para que su hueso siga dir
    const r = t2.copy(finReposo).sub(b.p).applyQuaternion(base.w).normalize();
    b.w.copy(q1.setFromUnitVectors(r, t3.copy(dir).normalize())).multiply(base.w); b.abs = true;
  }
  coloca(b, p) { b.wp.copy(p); }
  actualizar(dt, T) {
    dt = Math.min(dt, .05); this.t += dt; const t = this.t, H = this.H, q = this.quiere, v = Math.abs(this.vel), K = this.c.k, vr = v / Math.sqrt(K), quieto = v < .12 && Math.abs(this.giro) < 1.2;
    // posturas
    const quiereSentar = quieto && q.agachar && q.arriba && !this.forzado; this.juego = hacia(this.juego, this.quiereJuego && quieto ? 1 : 0, 9 * this.lentoP, dt); this.cava = hacia(this.cava, this.quiereCavar ? 1 : 0, 10, dt); this.panza = hacia(this.panza, this.quierePanza ? 1 : 0, 4.5 * this.lentoP, dt); const Rv = suave(0, 1, this.juego), Cv = this.cava, Pz = suave(0, 1, this.panza);
    this.sentado = hacia(this.sentado, quiereSentar || this.siempreSentado ? 1 : 0, 9 * this.lentoP, dt);
    this.agachado = hacia(this.agachado, (q.agachar || this.forzado) && !quiereSentar && !this.quiereJuego ? 1 : 0, 11 * this.lentoP, dt);
    this.arriba = hacia(this.arriba, q.arriba && !q.abajo ? 1 : 0, 9, dt); this.abajo = hacia(this.abajo, Math.max(this.husmea, q.abajo ? 1 : 0), 8, dt);
    this.pata = hacia(this.pata, q.pata && quieto && !this.agachado > .5 || (q.pata && quieto) ? 1 : 0, 10, dt);
    this.ladrido += dt; this.sacude += dt;
    // tirar de la soga: patas clavadas en el suelo, cuerpo echado atrás y cabezazos a los lados
    this.tirE = hacia(this.tirE, this.tiraM, this.tiraM ? 6 : 8, dt); if (this.tirE < .01 && !this.tiraM) { this.tirE = 0; this.plan = null; } this.fzE = hacia(this.fzE, this.fz, 11, dt); const Tv = suave(0, 1, this.tirE), Fz = this.fzE, cbz = Tv * suave(.45, .95, Fz) * Math.sin(t * (K > 1 ? 12.5 : 17)) * (.55 + .45 * Math.sin(t * 2.7)); this.tiraM = 0;
    const S = suave(0, 1, this.sentado), C = suave(0, 1, this.agachado) * (1 - S), N = suave(0, 1, this.abajo), U = suave(0, 1, this.arriba), Pt = suave(0, 1, this.pata);
    const tw0 = suave(.35, .7, vr), corre = this.corE = hacia(this.corE || 0, suave(.75, 1.5, vr), 12, dt), anda = this.andE = hacia(this.andE || 0, suave(.03, .25, Math.max(v, Math.abs(this.giro) * .10)), 16, dt);
    const lad = this.ladrido < .34 ? Math.sin(Math.PI * clamp(this.ladrido / .30)) : 0, cs = this.c.sac, onda = (del, des = 0) => { const u = (this.sacude - del) / (cs.d - .40); return u > 0 && u < 1 ? Math.sin((this.sacude - del) * cs.w - des) * Math.pow(Math.sin(Math.PI * Math.pow(u, .8)), .75) : 0; };
    // la sacudida nace en la cabeza y corre hasta la cola: cada parte gira un poco después que la anterior
    const sC = onda(0), sT = onda(.11), sP = onda(.25), sE = this.sacude < cs.d ? suave(0, .16, this.sacude) * suave(cs.d, cs.d - .3, this.sacude) : 0;
    // poses de descanso: ranita (patas de atrás estiradas), enroscado, mentón apoyado y patitas que sueñan
    this.ranE = hacia(this.ranE, this.ranita, 5 * lerp(this.lentoP, 1, .3), dt); this.enrE = hacia(this.enrE, this.enrosca, 3, dt); this.almE = hacia(this.almE, this.almohada, 3, dt); this.patE = hacia(this.patE, this.patalea, 6, dt); const Rn = suave(0, 1, this.ranE) * C, enr = this.enrE, bz = this.bosteza, sna = this.patE;
    // de costado (dormido), persiguiendo la cola (el cuerpo se dobla en C) y mareo
    this.cosE = hacia(this.cosE, this.costado, 3.2 * lerp(this.lentoP, 1, .25), dt); this.perE = hacia(this.perE, this.persigue, 9 * this.perL, dt); this.calE = hacia(this.calE || 0, this.calma, 1.1, dt); this.marE = hacia(this.marE, this.mareo, 5, dt); const Cs = suave(0, 1, Math.abs(this.cosE)), dC = this.cosE < 0 ? -1 : 1, Pq = this.perE, aP = Math.abs(Pq), tum = Math.max(Pz, Cs);
    // ritmo del paso
    const cp = this.c.paso, zancada = lerp((.155 + vr * .10) * cp.z, .47, corre) * K, duty = lerp(.62, .40, corre);
    this.fase = (this.fase + (this.vel < -.02 ? -1 : 1) * Math.max(v, Math.abs(this.giro) * .07 * K) / zancada * dt + 1) % 1; const f = this.fase, dosPi = Math.PI * 2;
    // peso: el cuerpo se adelanta o se frena, se asienta al cambiar de postura y descansa en una pata y luego en otra
    const mu = cp.k, ce = 1.1 * Math.sqrt(mu); this.ace = hacia(this.ace, clamp((this.vel - this.velA) / Math.max(dt, .004), -9, 9), 14, dt); this.velA = this.vel; this.prep = hacia(this.prep, this.prepara, 14, dt);
    const asiento = -S * this.c.sentar - C * this.c.agachar, incM = clamp(this.ace * .013, -.095, .080) * (1 - S) * (1 - Pz) - this.prep * .035;
    if (this.asi === 0) this.asi = asiento;
    for (let i = 0; i < 3; i++) { const h = dt / 3; this.incV += ((incM - this.inc) * mu * .6 - this.incV * ce * .72) * h; this.inc += this.incV * h; this.asiV += ((asiento - this.asi) * mu * 1.7 - this.asiV * ce * 1.75) * h; this.asi += this.asiV * h; this.resV += (-this.res * mu - this.resV * ce) * h; this.res += this.resV * h; }
    this.tApoyo -= dt; if (!quieto || S > .5 || C > .5) { this.apoyoM = 0; this.tApoyo = Math.max(this.tApoyo, 1.2); } else if (this.tApoyo < 0) { this.tApoyo = 2.6 + Math.random() * 4.5; this.apoyoM = (this.apoyoM > 0 ? -1 : 1) * (.55 + Math.random() * .45); } this.apoyo = hacia(this.apoyo, this.apoyoM, 2.6, dt);
    const lento = anda * (1 - tw0), ondaP = Math.sin((f - .06) * dosPi), ondaD = Math.cos((f - .06) * dosPi), ladoP = (this.apoyo * .0105 * (1 - anda) + ondaP * .0065 * lento * cp.v) * K * (1 - Pz), empZ = (clamp(this.ace * .0016, -.010, .010) - this.prep * .016) * K * (1 - S) * (1 - Pz);
    // cansancio y aire: el pecho se llena, la panza lo sigue
    this.cansancio = clamp(this.cansancio + (corre > .2 ? .11 * corre : this.duerme ? -.2 : -.055) * dt); if (this.jadeo > .3 && quieto && this.cansancio < .55) { this.pausaJ -= dt; if (this.pausaJ < 0) { this.calla = this.calla ? 0 : 1; this.pausaJ = this.calla ? 1.3 + Math.random() * 1.6 : 4 + Math.random() * 5; } } else this.calla = 0;
    const jadeo = this.duerme || this.llevando || N > .4 ? 0 : Math.max(this.jadeo * (1 - this.calla), K > 1 && this.mastica < 0 ? suave(.18, .5, this.cansancio) : 0); this.jadE = hacia(this.jadE || 0, jadeo, 6, dt);
    this.faseR += dt * (this.duerme ? 1.55 : lerp(2.2, 4.4, this.cansancio)) / Math.pow(K, .25); const honda = Math.sin(this.faseR + .45 * Math.sin(this.faseR)), corta = Math.sin(t * 13 / Math.pow(K, .2)), fuerza = (this.duerme ? 1.35 + Cs * .75 : lerp(.80, 1.45, this.cansancio)) * (1 - N * .5), huele = N * (Math.sin(t * 19) * .30);
    this.aire = [honda * fuerza * (1 - this.jadE * .45) + corta * this.jadE * .55 + huele, Math.sin(this.faseR - .5) * fuerza * (1 - this.jadE * .4) + Math.sin(t * 13 / Math.pow(K, .2) - .9) * this.jadE * .75 + huele];
    // cuerpo
    for (const b of this.lista) { b.d.identity(); b.abs = false; }
    const resp = this.aire[0] * .0008 * K + this.res - Math.abs(this.apoyo) * .0022 * K * (1 - anda) - this.prep * .012 * K - sE * .009 * K - Math.abs(this.inc) * .05 * K;
    const bote = anda * lerp((.5 - .5 * Math.cos(f * dosPi * 2)) * .0085 * cp.b, Math.sin(f * dosPi + .6) * .020 + .010, corre) * K;
    const lomoFlex = corre * Math.sin(f * dosPi + 1.9) * .17;
    let pelvisY = lerp(lerp(H.hips.p.y + bote + resp + this.asi - N * (1 - S) * .012 * K + Rv * .006 * K, this.c.panzaY, Pz), this.c.panzaY * (K > 1 ? 1.08 : 1.02), Cs), cabeceo = (S * this.c.cab - Rv * .40 - Cv * .10) * (1 - Pz) + corre * Math.sin(f * dosPi + 1.2) * .055 - N * (1 - C) * (1 - S) * .085 + lad * .03 + this.inc - Tv * (.15 - .07 * Fz); pelvisY -= (Tv * (.012 + .026 * Fz) + Rn * .024) * K;
    const rolAnda = lento * ondaP * .030 * cp.v + anda * tw0 * (1 - corre) * Math.sin(f * dosPi) * .030 + sP * .25 - clamp(this.giro * v * .045, -.12, .12);
    const raiz = H.root, pel = H.hips;
    raiz.w.setFromAxisAngle(X, -cabeceo - this.alzado).multiply(q2.setFromAxisAngle(Z, rolAnda + Pt * .05 + Pz * (2.75 + Math.sin(t * 5) * .16) + Cv * Math.sin(t * 23) * .035 + Cs * dC * 1.40 + this.marE * Math.sin(t * 4.6) * .10));
    const pelvis = V(ladoP, pelvisY, H.hips.p.z + S * this.c.atras + Rv * .02 * K + empZ - Tv * (.004 + .040 * Fz) * K); raiz.wp.copy(pelvis).sub(t1.copy(pel.p).sub(raiz.p).applyQuaternion(raiz.w)); raiz.abs = true;
    this.lomo = hacia(this.lomo, clamp(this.giro * .11, -.34, .34), 7, dt); const lb = this.lomo * (1 - aP) + enr * .36 + Pq * .66;
    this.gira('hips', Y, -lb * .9 + Math.sin(t * this.colaF) * this.colaA * .10); this.gira('spine1', Y, -lb * .25); this.gira('spine2', Y, lb * .55); this.gira('chest', Y, lb * .75);
    this.gira('spine1', X, lomoFlex * .5 + S * .12); this.gira('spine2', X, -lomoFlex + S * .02 ); this.gira('chest', X, lomoFlex * .4 - S * .16 + C * .03);
    const giP = lento * ondaD * .045 * cp.v, giD = -lento * Math.sin((f + .19) * dosPi) * .030 * cp.v; { const rh = lento * ondaP * .040 * cp.v + this.apoyo * .055 * (1 - anda) * (1 - S), rc = lento * (ondaD - ondaP * .6) * .034 * cp.v - this.apoyo * .022 * (1 - anda); this.gira('hips', Z, rh); if (Tv > 0) { this.gira('neck1', Y, cbz * .20); this.gira('neck2', Y, cbz * .18); this.gira('head', Y, cbz * .16); this.gira('head', Z, -cbz * .22); this.gira('chest', Y, cbz * .07); this.gira('hips', Y, -cbz * .08); this.gira('neck1', X, Tv * (.20 - .10 * Fz)); } if (sE > 0) { const d = sT * .42 - sP * .25; this.gira('spine1', Z, d * .30); this.gira('spine2', Z, d * .40); this.gira('chest', Z, d * .30); this.gira('neck1', Z, sC * .34 - sT * .21); this.gira('neck2', Z, sC * .20 - sT * .10); this.gira('neck1', X, sE * .16); } this.gira('chest', Z, rc); this.gira('neck1', Z, -rc * .8 - rolAnda * .6); this.gira('hips', Y, giP); this.gira('chest', Y, giD); }
    // hacia donde mira
    let my = lb * 1.1 * (1 - aP) + enr * .7, mp = 0;
    if (this.mirar && N < .5 && aP < .3 && Cs < .3) {
      t1.copy(this.mirar).sub(this.grupo.position); const a = angulo(Math.atan2(t1.x, t1.z) - this.rumbo), d = Math.hypot(t1.x, t1.z);
      if (Math.abs(a) < 2.0) { my = clamp(a, -1.05, 1.05); mp = clamp(Math.atan2(t1.y - this.c.ojosY, d), -.5, .75); }
    } else if (quieto && !this.duerme) { my = Math.sin(t * .37) * .28 + Math.sin(t * .83 + 1) * .14; mp = Math.sin(t * .51) * .06; }
    this.mira.y = hacia(this.mira.y, my, 6, dt); this.mira.p = hacia(this.mira.p, mp, 6, dt);
    // ánimo de la cara: sale de lo que hace y de lo que siente en la escena
    const em = this.emo, sv = n => (this.sentir[n] || 0) > t ? 1 : 0, veo = !!this.mirar && !this.duerme; if (veo && !this.teMiraba) this.siente('alerta', .9); this.teMiraba = veo; const vela = this.duerme ? 0 : 1;
    em.culpa = hacia(em.culpa, sv('culpa') * vela, 4, dt); em.tierno = hacia(em.tierno, Math.max(sv('tierno'), S * U * .9, Pt * .55) * vela * (1 - em.culpa), 4.5, dt); em.alerta = hacia(em.alerta, sv('alerta') * vela * (1 - em.culpa) * (1 - N), 12, dt); em.busca = hacia(em.busca, Math.max(N, this.huelito * .8), 8, dt); em.duda = hacia(em.duda, clamp((this.ladeaM || 0) / .24, -1, 1) * vela, 5, dt); em.feliz = hacia(em.feliz, Math.max(sv('feliz'), suave(.55, .95, this.alegria) * (this.jadE > .3 || Rv > .3 ? 1 : .45)) * vela * (1 - em.culpa) * (1 - N * .7), 4, dt);
    if (Math.random() < dt * .45 && vela) { this.tic = .9; this.ticL = Math.random() < .5 ? 0 : 1; } this.tic = Math.max(0, this.tic - dt); const ti = Math.sin(Math.PI * clamp(this.tic / .9)) * .38;
    const olf = N * Math.sin(t * 9.5) * .035, sube = bz * .55 + Rn * .62 + (this.alzE = hacia(this.alzE || 0, this.alzaCab, 13, dt)) - em.culpa * .30 * (1 - N) + U * .50 + this.mira.p * .75 * (1 - N) + lad * .16, comp = cabeceo * (1 - N) * .9;
    if (this.alzado) { const k = this.alzado * .5 + this.cuelloA; this.gira('neck1', X, k * .42); this.gira('neck2', X, k * .30); this.gira('head', X, k * .28); }
    // cuello: + baja, - sube
    const CN = C * (1 - .62 * clamp(this.almE / .236)), cC = this.c.cuelloC, oN = this.c.olerN, fC = (1 - Cs) * (1 - Pz), n1 = Pz * (.62 + this.alza * .5) + CN * fC * cC[0] + N * oN[0] * (1 - C * .86) - Rv * .42 + Cv * .30 - sube * .30 + S * .02 + comp * .15 + corre * .22, n2 = Pz * (.40 + this.alza * .4) + CN * fC * cC[1] + N * oN[1] * (1 - C * .9) - Rv * .22 - sube * .26 + comp * .30 + corre * .06, hd = em.culpa * .10 * (1 - N) + CN * fC * cC[2] + Pz * this.alza * .3 - N * oN[2] * (1 - C) + Rv * .10 + Pz * .25 - (this.guarda || 0) - sube * .52 + comp * .55 - corre * .14 + olf + Math.sin(f * dosPi * 2) * anda * .03;
    const my2 = this.mira.y * (1 - N * .5) + N * Math.sin(t * 2.3) * .16, lado = this.ladea = hacia(this.ladea || 0, this.ladeaM || 0, 5, dt);
    if (aP > .01) { this.gira('neck1', Y, Pq * .55); this.gira('neck2', Y, Pq * .55); this.gira('head', Y, Pq * .45); this.gira('neck1', X, aP * .30); this.gira('head', Z, Pq * .25); } if (Cs > .01) { const y = -dC * Cs * (.10 + this.alza); this.gira('neck1', Y, y * .5); this.gira('neck2', Y, y * .3); this.gira('head', Y, y * .2); this.gira('neck1', X, Cs * .30); } this.gira('neck1', Y, my2 * .30); this.gira('neck1', X, n1); this.gira('neck2', Y, my2 * .30); this.gira('neck2', X, n2);
    this.gira('head', Y, my2 * .40); this.gira('head', X, hd); this.gira('head', Z, lado + sC * .40 - sT * .11 + this.mira.y * .10);
    // boca, ojos
    if (this.duerme) this.cierraOjos = 1; const jad = this.jadE * (.62 + .38 * corta), mas = this.mastica > 0 ? .5 + .5 * Math.sin(t * 22) : 0; this.mastica -= dt;
    const abre = Math.max(lad * .62, jad * .34, mas * .22, this.llevando ? .13 : 0, Tv * .15, bz * .66, this.tarasca * .52, suave(.05, .5, this.saca ?? 0) * (K > 1 ? .23 : .10)); this.gira('jaw', X, abre); { const l = this.saca = (this.saca ?? 0) + (Math.min(1, Math.max(this.jadE * 1.15, bz * .42, lad * .26, this.tarasca * .28)) - (this.saca ?? 0)) * Math.min(1, dt * 7), h = this.H.tongue.o; h.scale.set(1, 1, 1); if (this.modelo.userData.gesto) this.modelo.userData.gesto.uLengua.value = K > 1 ? clamp((l - .30) / .70) : clamp((l - .12) / .88); this.gira('tongue', X, l * (.02 + .04 * Math.sin(t * 13 + 1))); }
    this.parpadeo -= dt; if (this.parpadeo < 0) this.parpadeo = 1.6 + Math.random() * 3.6; const pk = this.parpadeo < .16 ? Math.sin(Math.PI * this.parpadeo / .16) : 0; this.cierra = hacia(this.cierra, this.cierraOjos, 7, dt);
    const lid = Math.max(pk, this.cierra, lad * .35, mas ? .25 : 0, em.feliz * .15, sE * .92, bz * .97) - (U * .10 + em.alerta * .13 + em.tierno * .08 + em.culpa * .16) * (1 - this.cierra), lidB = Math.max(lid, 0) * .34 + em.feliz * .17 + em.culpa * .04;
    if (Math.random() < dt * .8) this.sacada.set((Math.random() - .5) * .25, (Math.random() - .5) * .12, 0);
    for (const s of ['L', 'R']) { const sg = s === 'L' ? 1 : -1; const ej = t1.set(.80, 0, -sg * .57).normalize(), gr = 1 + .075 * clamp(lid * 1.6); this.gira('lidU' + s, ej, lid * 1.04); this.gira('lidD' + s, ej, -lidB); H['lidU' + s].o.scale.setScalar(gr); H['lidD' + s].o.scale.setScalar(gr); this.gira('eye' + s, Y, clamp(this.sacada.x + (my - this.mira.y) * .5, -.28, .28) - sg * this.bizco * .42); this.gira('eye' + s, X, -clamp(this.sacada.y + U * .16 + mp * .15 + em.culpa * .30, -.2, .34)); }
    const ge = this.modelo.userData.gesto; if (ge) {
      const du = i => clamp(em.duda * (i ? -1 : 1)) * 1.05, tc = i => this.ticL === i ? ti : ti * .25, baja = em.busca * .55 + this.cierra * .25 + lad * .5;
      ge.uCI.value.set(...[0, 1].map(i => em.tierno * 1.15 + em.culpa * 1.05 + em.alerta * .75 + du(i) + tc(i) + em.feliz * .15 - baja)); ge.uCE.value.set(...[0, 1].map(i => em.alerta * .8 + du(i) * .8 + tc(i) * .5 + em.feliz * .25 - em.tierno * .35 - em.culpa * .75 - baja * .7));
      const so = em.feliz * (.55 + .45 * this.jadE) - em.culpa * .45 - lad * .3; ge.uLabio.value.set(so, so); const oz = Math.max(N, this.huelito, em.alerta * .4 + (Math.sin(t * .73) > .82 ? .55 : 0)) * vela; ge.uNariz.value.set(Math.sin(t * 11) * .45 * oz, (.5 + .5 * Math.sin(t * 21)) * oz); ge.uAire.value.set(this.aire[0], this.aire[1]); ge.uPiel.value.set(onda(.11, 1.25) * .30, onda(.25, 1.25) * .26);
    }
    // cola
    const animo = this.alegria * (1 - em.culpa * .92) * (1 - this.calE * .97); this.colaF = lerp(lerp(5, 2.2, this.calE), 21, animo); this.colaA = hacia(this.colaA ?? .2, lerp(lerp(.05, .03, this.calE), .62, animo) * (1 - corre * .45) * (this.duerme ? .05 : 1) * this.c.cola, 3, dt); this.cola += dt * this.colaF;
    this.gira('tail1', X, (lerp(.10, .62, animo) + this.c.reposo) * (1 - tum) * (1 - aP * .75) + Rv * .35 + S * -.05 - (S > .5 ? .30 * S : 0));
    for (let i = 1; i < 6; i++) { this.gira('tail' + i, Y, Math.sin(this.cola - i * .55) * this.colaA * (.55 + i * .10) * (1 - sE * .7) + onda(.34 + i * .025) * .34); if (i > 1) this.gira('tail' + i, X, lerp(-.02, .16, animo) * (1 - aP) * (1 - Cs)); if (aP > .01) this.gira('tail' + i, Y, -Pq * .30); if (Cs > .01) this.gira('tail' + i, Y, dC * Cs * .07); }
    // cadena principal
    const calc = n => { const b = H[n]; if (b.abs || b.hecho === t) return; calc2(b); }, calc2 = b => { b.w.copy(b.padre.w).multiply(b.d); b.wp.copy(b.p).sub(b.padre.p).applyQuaternion(b.padre.w).add(b.padre.wp); };
    for (const b of this.lista) if (!b.abs && !/^(farm|fleg|fpaw|thigh|shin|hock|hpaw|ear)/.test(b.n)) calc2(b);
    // acostado, la cabeza descansa sobre el piso sin hundirse
    if (tum >= .2) { let y = 9; for (const q of this.c.craneo) y = Math.min(y, t1.set(...q).applyQuaternion(H.head.w).y + H.head.wp.y); this.alza = clamp(this.alza + clamp((.024 * K - y) * 14 / K, -1, 2) * (Cs > Pz ? -1 : 1) * dt * 3.5, -.9, 1.5); this.guarda = 0; } else this.alza = hacia(this.alza, 0, 6, dt);
    if (tum < .2) { const y = t1.set(...this.c.nariz).applyQuaternion(H.head.w).y + H.head.wp.y; const min = Math.max(.016 * K, this.almE); this.guarda = clamp((this.guarda || 0) + ((min - y) * 9 / K - (this.guarda || 0) * .4 * (y > min + .014 * K ? 1 : 0)) * dt * 4, 0, 1.1); }
    // orejas: péndulo con inercia
    const cab = H.head, inv = q2.copy(cab.w).invert(), abajo = t1.set(0, -1, 0).applyQuaternion(inv);
    t2.copy(cab.wp).applyQuaternion(this.grupo.quaternion).add(this.grupo.position); const vel = t3.copy(t2).sub(this.cabP).divideScalar(Math.max(dt, .001)); if (vel.length() > 6) vel.setLength(6); this.cabP.copy(t2);
    const ac = t4.copy(vel).sub(this.cabV).divideScalar(Math.max(dt, .001)); this.cabV.lerp(vel, .5); ac.applyQuaternion(q3.copy(this.grupo.quaternion).invert()).applyQuaternion(inv); if (ac.length() > 30) ac.setLength(30);
    { const B = this.bel, h = Math.min(dt, .02); B[1] += (-B[0] * 260 - B[1] * 13 - ac.y * 9) * h; B[0] = clamp(B[0] + B[1] * h, -1, 1); ge?.uBelfo.value.set(clamp(B[0] + onda(0, 1.1) * .9, -1.2, 1.2), clamp(-ac.z * .08, -1, 1)); }
    const px = clamp(Math.atan2(-abajo.z, -abajo.y) * .85, -1.1, 1.25), pz = Math.atan2(abajo.x, -abajo.y);
    for (const s of ['L', 'R']) {
      const e = this.orejas[s], sg = s === 'L' ? 1 : -1, pasos = 2, h = dt / pasos;
      for (let i = 0; i < pasos; i++) {
        e[2] += ((px - e[0]) * 150 - e[2] * 9 + ac.z * 5.5) * h; e[0] += e[2] * h;
        let zz = clamp(pz * .8, sg > 0 ? -.05 : -1.2, sg > 0 ? 1.2 : .05); e[3] += ((zz - e[1]) * 150 - e[3] * 9 - ac.x * 5 + sg * Math.max(0, -ac.y) * 5 + sg * Math.abs(sC) * 330) * h; e[1] += e[3] * h;
        e[0] = clamp(e[0], -1.2, 1.35); e[1] = sg > 0 ? clamp(e[1], -.06, 1.5) : clamp(e[1], -1.5, .06);
      }
      const O = this.c.oreja, atr = em.culpa * 1.1 + em.tierno * .45 + em.feliz * .35 + corre * .5, og = this.c.orejaG; this.gira('ear1' + s, X, (em.alerta * .16 - atr * .30) * og); this.gira('ear1' + s, Z, sg * (em.alerta * .20 * (1 - og) - atr * .34 * og)); this.gira('ear1' + s, X, e[0] * .7 * O); this.gira('ear1' + s, Z, e[1] * .75 * O); this.gira('ear2' + s, X, (e[0] * .35 + e[2] * .012) * O); this.gira('ear2' + s, Z, (e[1] * .3 + e[3] * .012) * O); calc2(H['ear1' + s]); calc2(H['ear2' + s]);
    }
    // patas clavadas: cada una se queda en su sitio del suelo y da un pasito solo cuando el cuerpo se aleja demasiado
    if (Tv > 0) {
      const se = Math.sin(this.rumbo), co = Math.cos(this.rumbo), P = this.plan ||= {}, F = [], dura = K > 1 ? .21 : .15;
      for (const n of ['fpawL', 'hpawL', 'fpawR', 'hpawR']) { const w = H[n].p, del = n[0] === 'f', sg = n[4] === 'L' ? 1 : -1, x = w.x + sg * .010 * K, z = w.z + (del ? .026 + .012 * Fz : .012 * Fz) * K, rx = this.pos.x + co * x + se * z, rz = this.pos.z - se * x + co * z, p = P[n] ||= { x: this.pos.x + co * w.x + se * w.z, z: this.pos.z - se * w.x + co * w.z, u: 1, y: 0 };
        if (p.u < 1) { p.u = Math.min(1, p.u + dt / dura); const e = p.u * p.u * (3 - 2 * p.u); p.x = lerp(p.x0, rx + p.jx, e); p.z = lerp(p.z0, rz + p.jz, e); p.y = Math.sin(Math.PI * p.u) * .017 * K; if (p.u >= 1) { p.y = 0; this.resV -= .022 * K; this.alPisar?.(.55 + Fz * .5, this); this.alClavar?.(p.x, p.z, Fz, del); } }
        else { p.x += (rx - p.x) * dt * .5; p.z += (rz - p.z) * dt * .5; } const ex = rx - p.x, ez = rz - p.z; F.push([n, Math.hypot(ex, ez), p]); const dx = p.x - this.pos.x, dz = p.z - this.pos.z; p.lx = co * dx - se * dz; p.lz = se * dx + co * dz; }
      F.sort((a, b) => b[1] - a[1]); for (const [n, e, p] of F) { const otra = P[n[0] === 'f' ? (n[4] === 'L' ? 'fpawR' : 'fpawL') : (n[4] === 'L' ? 'hpawR' : 'hpawL')]; if (p.u >= 1 && otra.u >= 1 && e > (.030 + (n[0] === 'h' ? .004 : 0)) * K && F.filter(q => q[2].u < 1).length < 2) { p.u = 0; p.x0 = p.x; p.z0 = p.z; p.jx = (Math.random() - .5) * .012 * K; p.jz = (Math.random() - .5) * .012 * K; } }
    }
    // patas
    const FA = { hL: [0, 0], fL: [.25, .5], hR: [.5, .10], fR: [.75, .60] }; let k = 0;
    for (const s of ['L', 'R']) for (const d of ['f', 'h']) {
      const sg = s === 'L' ? 1 : -1, del = d === 'f', of = FA[d + s], trote = del ? (s === 'L' ? 0 : .5) : (s === 'L' ? .5 : 0), tw = suave(.35, .7, vr);
      const om = corre > .5 ? of[1] : tw > .5 ? trote : of[0]; let oa = this.desf[k] ?? om, od = ((om - oa) % 1 + 1.5) % 1 - .5; oa = this.desf[k] = (oa + clamp(od, -dt * 2.2, dt * 2.2) + 1) % 1; let ph = (f + oa) % 1; /* el cambio de paso a trote y galope es gradual */
      const pz_ = this.pasos[k]; let xp = pz_.x, zz, alto; const recorrido = Math.min(zancada * duty, .19 * K) * anda * clamp(vr / .35 + .25);
      if (ph < duty) { const u = ph / duty; zz = lerp(.5, -.5, u) * recorrido; alto = 0; if (this.pisadas[k] === 1) { this.pisadas[k] = 0; this.resV -= (.012 + .026 * vr) * K * anda * cp.p; this.alPisar && anda > .4 && this.alPisar(v, this); } } else { const u = (ph - duty) / (1 - duty); zz = lerp(-.5, .5, u * u * (3 - 2 * u)) * recorrido; if (!this.pisadas[k]) { pz_.h = .72 + Math.random() * .55; pz_.x0 = pz_.x; pz_.x = (Math.random() - .5) * .009 * K; } alto = Math.sin(Math.PI * Math.pow(u, .85)) * lerp(.024 * cp.a * pz_.h, .042, corre) * anda * K; this.pisadas[k] = 1; xp = lerp(pz_.x0, pz_.x, u); }
      k++; const xg = xp * anda - this.giro * .012 * K * anda * (del ? 1 : -1) * (zz / (.1 * K));
      if (Cs > .3) { // de costado: patas flojas hacia un lado; al soñar, corren
        const arr = sg === dC ? 1 : 0, w = t * 10.5 + k * 1.7, u = sna; for (const n of del ? ['farm', 'fleg', 'fpaw'] : ['thigh', 'shin', 'hock', 'hpaw']) { const b = H[n + s]; if (n === 'farm') { this.gira(n + s, X, -.42 + arr * .30 + Math.sin(w) * .30 * u); this.gira(n + s, Z, -dC * arr * .16); } else if (n === 'fleg') this.gira(n + s, X, .30 + Math.max(0, Math.cos(w)) * .55 * u); else if (n === 'fpaw') this.gira(n + s, X, .45 + Math.sin(w - 1) * .4 * u); else if (n === 'thigh') { this.gira(n + s, X, .06 + arr * .10 + Math.sin(w + 2) * .20 * u); this.gira(n + s, Z, dC * (arr ? -.14 : .10)); } else if (n === 'hock') this.gira(n + s, X, .20 + Math.sin(w + 1) * .3 * u); else if (n === 'hpaw') this.gira(n + s, X, .35); calc2(b); } continue; }
      if (Pz > .25) { for (const n of del ? ['farm', 'fleg', 'fpaw'] : ['thigh', 'shin', 'hock', 'hpaw']) { const b = H[n + s]; if (n === 'farm' || n === 'thigh') this.gira(n + s, X, -.5 + Math.sin(t * 7 + k * 1.9) * .28); if (n === 'fleg') this.gira(n + s, X, .9 + Math.sin(t * 9 + k) * .2); calc2(b); } continue; }
      if (del) {
        const A = H['farm' + s], W = H['fpaw' + s]; A.wp.copy(A.p).sub(A.padre.p).applyQuaternion(A.padre.w).add(A.padre.wp);
        const obj = V(lerp((A.wp.x - ladoP) * .25 + W.p.x * .75, W.p.x + sg * .013 * K, sE) + xg, W.p.y + alto, A.wp.z - empZ + A.p.x * giD + (W.p.z - A.p.z) + zz + (C * .035 - S * .012 + Rv * .075) * K); if (aP > .01) obj.x += (A.wp.x - A.p.x) * .75 * aP;
        if (C > .01) { obj.x += sg * C * .012 * K; obj.z += Rn * .035 * K; } if (sna > .01) { const w = t * 10.5 + sg * 1.1; obj.z += Math.sin(w) * .016 * K * sna; obj.y += Math.max(0, Math.cos(w)) * .010 * K * sna; }
        if (Cv > .01) { const w = t * 23 + (sg > 0 ? 0 : Math.PI); obj.z += Cv * (.045 + .050 * Math.sin(w)) * K; obj.y += Cv * Math.max(0, Math.cos(w)) * .045 * K; }
        if (Pt > .01 && s === 'R') { obj.lerp(V(W.p.x * .85, (.165 + S * .045 + Math.sin(t * 5) * .006) * (K > 1 ? K * .8 : 1), A.wp.z + .105 * K), Pt); }
        const pf = Tv > 0 && this.plan['fpaw' + s]; if (pf) { obj.x = lerp(obj.x, pf.lx, Tv); obj.z = lerp(obj.z, pf.lz, Tv); obj.y += pf.y * Tv; alto += pf.y * Tv; }
        this.apoya('fpaw' + s, obj); const pie = this.dosHuesos('farm' + s, 'fleg' + s, obj, V(0, .15, -1), W); W.wp.copy(pie); W.w.setFromAxisAngle(X, alto / K * 26 + (Pt > .01 && s === 'R' ? Pt * .55 : 0)); W.abs = true;
      } else {
        const A = H['thigh' + s], Hk = H['hock' + s], W = H['hpaw' + s]; A.wp.copy(A.p).sub(A.padre.p).applyQuaternion(A.padre.w).add(A.padre.wp);
        const obj = V(W.p.x + xg + sg * sE * .008 * K + sg * S * this.c.anchoS + sg * C * .012 * K, W.p.y + alto, A.wp.z - empZ + A.p.x * giP + (W.p.z - A.p.z) + zz + S * this.c.pieS + C * .02 * K); if (aP > .01) obj.x += (A.wp.x - A.p.x) * aP;
        if (Rn > 0) { obj.z -= Rn * .125 * K; obj.x += sg * Rn * .020 * K; obj.y += Rn * .006 * K; } if (sna > .01) { const w = t * 10.5 + 2 + sg * 1.4; obj.z += Math.sin(w) * .014 * K * sna; obj.y += Math.max(0, Math.cos(w)) * .009 * K * sna; }
        const ph_ = Tv > 0 && this.plan['hpaw' + s]; if (ph_) { obj.x = lerp(obj.x, ph_.lx, Tv); obj.z = lerp(obj.z, ph_.lz, Tv); obj.y += ph_.y * Tv; alto += ph_.y * Tv; }
        this.apoya('hpaw' + s, obj); const r = Hk.p.clone().sub(W.p), L = r.length(); r.applyAxisAngle(X, -(alto / K * 14) + zz / K * 2.2 - Tv * (.12 + .30 * Fz) - S * this.c.corvS - C * .55 * (1 - Rn) + Rn * 1.35); r.setLength(L); const corv = obj.clone().add(r);
        const p2 = this.dosHuesos('thigh' + s, 'shin' + s, corv, V(sg * (.12 + S * .30), .25 + S * .5, 1), Hk); Hk.wp.copy(p2); this.apunta(Hk, H['shin' + s], W.p, obj.clone().sub(p2)); Hk.w.copy(q3.setFromUnitVectors(t2.copy(W.p).sub(Hk.p).normalize(), t3.copy(obj).sub(p2).normalize())); W.wp.copy(obj); W.w.setFromAxisAngle(X, alto / K * 22 + Rn * 2.5); W.abs = true;
      }
    }
    // a los huesos (al echarse o levantarse, las patas pasan de una pose a otra sin saltos)
    const mo = Cs > .3 ? 2 : Pz > .25 ? 1 : 0; if (mo !== this.modoP) { this.modoP = mo; this.mez = 1; } this.mez = Math.max(0, this.mez - dt * 1.8);
    for (const b of this.lista) {
      const R = b.w, pata = this.mez > 0 && /^(farm|fleg|fpaw|thigh|shin|hock|hpaw)/.test(b.n); if (pata) q4.copy(b.o.quaternion); if (b.padre) { b.o.quaternion.copy(q1.copy(b.padre.w).multiply(b.padre.q).invert()).multiply(q2.copy(R).multiply(b.q)); b.o.position.copy(b.wp).sub(b.padre.wp).applyQuaternion(q1.copy(b.padre.w).multiply(b.padre.q).invert()); }
      if (pata) { b.o.quaternion.copy(q4.slerp(b.o.quaternion, 1 - Math.exp(-dt * lerp(30, 7, this.mez)))); } if (!b.padre) { b.o.quaternion.copy(b.baseQ).multiply(q2.copy(R).multiply(b.q)); b.o.position.copy(b.wp).applyMatrix4(b.base); }
    }
    if (this.alt && !this.enAire) this.pos.y = this.alt(this.pos.x, this.pos.z) + (this.sube || 0);
    this.grupo.position.copy(this.pos); this.grupo.quaternion.setFromAxisAngle(Y, this.rumbo); if (this.voltea) this.grupo.quaternion.multiply(q1.setFromAxisAngle(X, this.voltea));
    if (this.alt && !this.enAire) { const e = .16 * this.c.k, x = this.pos.x, z = this.pos.z; t1.set(this.alt(x - e, z) - this.alt(x + e, z), 2 * e, this.alt(x, z - e) - this.alt(x, z + e)).normalize(); (this.pend ||= V(0, 1, 0)).lerp(t1, 1 - Math.exp(-10 * dt)).normalize(); this.grupo.quaternion.premultiply(q1.setFromUnitVectors(Y, this.pend)); } this.grupo.updateMatrixWorld(true);
    this.boca.set(...this.c.boca).applyQuaternion(cab.w).add(cab.wp); this.grupo.localToWorld(this.boca);
    this.Rv = Rv; this.Cv = Cv; this.Pz = Pz; this.S = S; this.C = C; this.N = N; this.U = U; this.Pt = Pt;
  }
  apoya(n, obj) { const q = this.pies?.[n]; if (!q || q.w <= 0) return; const se = Math.sin(this.rumbo), co = Math.cos(this.rumbo), x = q.p.x - this.pos.x, z = q.p.z - this.pos.z; obj.lerp(t4.set(co * x - se * z, q.p.y - this.pos.y + this.H[n].p.y, se * x + co * z), Math.min(1, q.w)); }
  punto(n, x, y, z, out = V()) { const b = this.H[n]; return this.grupo.localToWorld(out.set(x, y, z).applyQuaternion(b.w).add(b.wp)); }
}
