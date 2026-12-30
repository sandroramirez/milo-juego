// Milo: esqueleto movido por código (patas con cinemática inversa, lomo, orejas, cola y gestos).
import * as THREE from 'three';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), Q = () => new THREE.Quaternion();
const X = V(1), Y = V(0, 1), Z = V(0, 0, 1);
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t;
const suave = (a, b, t) => { t = clamp((t - a) / (b - a)); return t * t * (3 - 2 * t); };
const hacia = (v, m, k, dt) => lerp(v, m, 1 - Math.exp(-k * dt));
export const angulo = a => Math.atan2(Math.sin(a), Math.cos(a));
const t1 = V(), t2 = V(), t3 = V(), t4 = V(), q1 = Q(), q2 = Q(), q3 = Q();

export class Milo {
  constructor(gltf, forma = {}) {
    this.c = { k: 1, sentar: .098, agachar: .066, cab: .335, atras: .055, pieS: .105, corvS: 1.18, anchoS: .022, ojosY: .30, boca: [0, -.026, .128], nariz: [0, -.036, .150], oreja: 1, cuelloC: [.62, .30, -.72], olerN: [.82, .30, .66], cola: 1, reposo: 0, panzaY: .070, ...forma };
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
  }
  ladrar() { this.ladrido = 0; }
  sacudir() { this.sacude = 0; }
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
    const quiereSentar = quieto && q.agachar && q.arriba && !this.forzado; this.juego = hacia(this.juego, this.quiereJuego && quieto ? 1 : 0, 9, dt); this.cava = hacia(this.cava, this.quiereCavar ? 1 : 0, 10, dt); this.panza = hacia(this.panza, this.quierePanza ? 1 : 0, 4.5, dt); const Rv = suave(0, 1, this.juego), Cv = this.cava, Pz = suave(0, 1, this.panza);
    this.sentado = hacia(this.sentado, quiereSentar || this.siempreSentado ? 1 : 0, 9, dt);
    this.agachado = hacia(this.agachado, (q.agachar || this.forzado) && !quiereSentar && !this.quiereJuego ? 1 : 0, 11, dt);
    this.arriba = hacia(this.arriba, q.arriba && !q.abajo ? 1 : 0, 9, dt); this.abajo = hacia(this.abajo, q.abajo ? 1 : 0, 8, dt);
    this.pata = hacia(this.pata, q.pata && quieto && !this.agachado > .5 || (q.pata && quieto) ? 1 : 0, 10, dt);
    this.ladrido += dt; this.sacude += dt;
    const S = suave(0, 1, this.sentado), C = suave(0, 1, this.agachado) * (1 - S), N = suave(0, 1, this.abajo), U = suave(0, 1, this.arriba), Pt = suave(0, 1, this.pata);
    const corre = suave(.75, 1.5, vr), anda = suave(.03, .25, Math.max(v, Math.abs(this.giro) * .10));
    const lad = this.ladrido < .34 ? Math.sin(Math.PI * clamp(this.ladrido / .30)) : 0, sac = this.sacude < .95 ? Math.sin(this.sacude * 48) * Math.sin(Math.PI * this.sacude / .95) : 0;
    // ritmo del paso
    const zancada = lerp(.155 + vr * .10, .52, corre) * K, duty = lerp(.62, .40, corre);
    this.fase = (this.fase + (this.vel < -.02 ? -1 : 1) * Math.max(v, Math.abs(this.giro) * .07 * K) / zancada * dt + 1) % 1; const f = this.fase, dosPi = Math.PI * 2;
    // cuerpo
    for (const b of this.lista) { b.d.identity(); b.abs = false; }
    const resp = Math.sin(t * (this.jadeo > .3 ? 13 : 2.1)) * (this.jadeo > .3 ? .0011 : .0014) * K * (this.duerme ? 2.2 : 1);
    const bote = anda * lerp(Math.abs(Math.sin(f * dosPi * 1)) * .006, Math.sin(f * dosPi + .6) * .020 + .010, corre) * K;
    const lomoFlex = corre * Math.sin(f * dosPi + 1.9) * .17;
    let pelvisY = lerp(H.hips.p.y + bote + resp - S * this.c.sentar - C * this.c.agachar - N * (1 - S) * .012 * K + Rv * .006 * K, this.c.panzaY, Pz), cabeceo = (S * this.c.cab - Rv * .40 - Cv * .10) * (1 - Pz) + corre * Math.sin(f * dosPi + 1.2) * .055 - N * (1 - C) * (1 - S) * .085 + lad * .03;
    const rolAnda = anda * (1 - corre) * Math.sin(f * dosPi) * .035 + sac * .30 - clamp(this.giro * v * .045, -.12, .12);
    const raiz = H.root, pel = H.hips;
    raiz.w.setFromAxisAngle(X, -cabeceo).multiply(q2.setFromAxisAngle(Z, rolAnda + Pt * .05 + Pz * (2.75 + Math.sin(t * 5) * .16) + Cv * Math.sin(t * 23) * .035));
    const pelvis = V(0, pelvisY, H.hips.p.z + S * this.c.atras + Rv * .02 * K); raiz.wp.copy(pelvis).sub(t1.copy(pel.p).sub(raiz.p).applyQuaternion(raiz.w)); raiz.abs = true;
    this.lomo = hacia(this.lomo, clamp(this.giro * .11, -.34, .34), 7, dt); const lb = this.lomo;
    this.gira('hips', Y, -lb * .9 + Math.sin(t * this.colaF) * this.colaA * .10); this.gira('spine1', Y, -lb * .25); this.gira('spine2', Y, lb * .55); this.gira('chest', Y, lb * .75);
    this.gira('spine1', X, lomoFlex * .5 + S * .12); this.gira('spine2', X, -lomoFlex + S * .02 ); this.gira('chest', X, lomoFlex * .4 - S * .16 + C * .03);
    // hacia donde mira
    let my = lb * 1.1, mp = 0;
    if (this.mirar && N < .5) {
      t1.copy(this.mirar).sub(this.grupo.position); const a = angulo(Math.atan2(t1.x, t1.z) - this.rumbo), d = Math.hypot(t1.x, t1.z);
      if (Math.abs(a) < 2.0) { my = clamp(a, -1.05, 1.05); mp = clamp(Math.atan2(t1.y - this.c.ojosY, d), -.5, .75); }
    } else if (quieto) { my = Math.sin(t * .37) * .28 + Math.sin(t * .83 + 1) * .14; mp = Math.sin(t * .51) * .06; }
    this.mira.y = hacia(this.mira.y, my, 6, dt); this.mira.p = hacia(this.mira.p, mp, 6, dt);
    const olf = N * Math.sin(t * 9.5) * .035, sube = U * .50 + this.mira.p * .75 * (1 - N) + lad * .16, comp = cabeceo * (1 - N) * .9;
    // cuello: + baja, - sube
    const cC = this.c.cuelloC, oN = this.c.olerN, n1 = C * cC[0] + N * oN[0] * (1 - C * .86) - Rv * .42 + Cv * .30 - sube * .30 + S * .02 + comp * .15 + corre * .22, n2 = C * cC[1] + N * oN[1] * (1 - C * .9) - Rv * .22 - sube * .26 + comp * .30 + corre * .06, hd = C * cC[2] - N * oN[2] * (1 - C) + Rv * .10 + Pz * .25 - (this.guarda || 0) - sube * .52 + comp * .55 - corre * .14 + olf + Math.sin(f * dosPi * 2) * anda * .03;
    const my2 = this.mira.y * (1 - N * .5) + N * Math.sin(t * 2.3) * .16, lado = this.ladea = hacia(this.ladea || 0, this.ladeaM || 0, 5, dt);
    this.gira('neck1', Y, my2 * .30); this.gira('neck1', X, n1); this.gira('neck2', Y, my2 * .30); this.gira('neck2', X, n2);
    this.gira('head', Y, my2 * .40); this.gira('head', X, hd); this.gira('head', Z, lado + sac * .55 + this.mira.y * .10);
    // boca, ojos
    if (this.duerme) this.cierraOjos = 1; const jad = this.jadeo * (.62 + .38 * Math.sin(t * 13)), mas = this.mastica > 0 ? .5 + .5 * Math.sin(t * 22) : 0; this.mastica -= dt;
    const abre = Math.max(lad * .62, jad * .34, mas * .22, this.llevando ? .13 : 0); this.gira('jaw', X, abre); { const l = this.saca = (this.saca ?? 0) + (Math.min(1, this.jadeo * 1.15) - (this.saca ?? 0)) * Math.min(1, dt * 7), h = this.H.tongue.o; h.scale.set(.86 + .14 * l, .56 + .36 * l + .03 * l * Math.sin(t * 13), .22 + .56 * l); this.gira('tongue', X, l * (.02 + .04 * Math.sin(t * 13 + 1))); }
    this.parpadeo -= dt; if (this.parpadeo < 0) this.parpadeo = 1.6 + Math.random() * 3.6; const pk = this.parpadeo < .16 ? Math.sin(Math.PI * this.parpadeo / .16) : 0; this.cierra = hacia(this.cierra, this.cierraOjos, 7, dt);
    const lid = Math.max(pk, this.cierra, lad * .35, mas ? .25 : 0) - U * .10;
    if (Math.random() < dt * .8) this.sacada.set((Math.random() - .5) * .25, (Math.random() - .5) * .12, 0);
    for (const s of ['L', 'R']) { const sg = s === 'L' ? 1 : -1; const ej = t1.set(.80, 0, -sg * .57).normalize(), gr = 1 + .075 * clamp(lid * 1.6); this.gira('lidU' + s, ej, lid * 1.04); this.gira('lidD' + s, ej, -lid * .34); H['lidU' + s].o.scale.setScalar(gr); H['lidD' + s].o.scale.setScalar(gr); this.gira('eye' + s, Y, clamp(this.sacada.x + (my - this.mira.y) * .5, -.28, .28)); this.gira('eye' + s, X, -clamp(this.sacada.y + U * .16 + mp * .15, -.2, .24)); }
    // cola
    const animo = this.alegria; this.colaF = lerp(5, 21, animo); this.colaA = hacia(this.colaA ?? .2, lerp(.05, .62, animo) * (1 - corre * .45) * (this.duerme ? .05 : 1) * this.c.cola, 3, dt); this.cola += dt * this.colaF;
    this.gira('tail1', X, (lerp(.10, .62, animo) + this.c.reposo) * (1 - Pz) + Rv * .35 + S * -.05 - (S > .5 ? .30 * S : 0));
    for (let i = 1; i < 6; i++) { this.gira('tail' + i, Y, Math.sin(this.cola - i * .55) * this.colaA * (.55 + i * .10)); if (i > 1) this.gira('tail' + i, X, lerp(-.02, .16, animo)); }
    // cadena principal
    const calc = n => { const b = H[n]; if (b.abs || b.hecho === t) return; calc2(b); }, calc2 = b => { b.w.copy(b.padre.w).multiply(b.d); b.wp.copy(b.p).sub(b.padre.p).applyQuaternion(b.padre.w).add(b.padre.wp); };
    for (const b of this.lista) if (!b.abs && !/^(farm|fleg|fpaw|thigh|shin|hock|hpaw|ear)/.test(b.n)) calc2(b);
    if (Pz < .2) { const y = t1.set(...this.c.nariz).applyQuaternion(H.head.w).y + H.head.wp.y; this.guarda = clamp((this.guarda || 0) + ((.016 * K - y) * 9 / K - (this.guarda || 0) * .4 * (y > .03 * K ? 1 : 0)) * dt * 4, 0, 1.1); }
    // orejas: péndulo con inercia
    const cab = H.head, inv = q2.copy(cab.w).invert(), abajo = t1.set(0, -1, 0).applyQuaternion(inv);
    t2.copy(cab.wp).applyQuaternion(this.grupo.quaternion).add(this.grupo.position); const vel = t3.copy(t2).sub(this.cabP).divideScalar(Math.max(dt, .001)); if (vel.length() > 6) vel.setLength(6); this.cabP.copy(t2);
    const ac = t4.copy(vel).sub(this.cabV).divideScalar(Math.max(dt, .001)); this.cabV.lerp(vel, .5); ac.applyQuaternion(q3.copy(this.grupo.quaternion).invert()).applyQuaternion(inv); if (ac.length() > 30) ac.setLength(30);
    const px = clamp(Math.atan2(-abajo.z, -abajo.y) * .85, -1.1, 1.25), pz = Math.atan2(abajo.x, -abajo.y);
    for (const s of ['L', 'R']) {
      const e = this.orejas[s], sg = s === 'L' ? 1 : -1, pasos = 2, h = dt / pasos;
      for (let i = 0; i < pasos; i++) {
        e[2] += ((px - e[0]) * 150 - e[2] * 9 + ac.z * 5.5) * h; e[0] += e[2] * h;
        let zz = clamp(pz * .8, sg > 0 ? -.05 : -1.2, sg > 0 ? 1.2 : .05); e[3] += ((zz - e[1]) * 150 - e[3] * 9 - ac.x * 5 + sg * Math.max(0, -ac.y) * 5 + sg * Math.abs(sac) * 260) * h; e[1] += e[3] * h;
        e[0] = clamp(e[0], -1.2, 1.35); e[1] = sg > 0 ? clamp(e[1], -.06, 1.5) : clamp(e[1], -1.5, .06);
      }
      const O = this.c.oreja; this.gira('ear1' + s, X, e[0] * .7 * O); this.gira('ear1' + s, Z, e[1] * .75 * O); this.gira('ear2' + s, X, (e[0] * .35 + e[2] * .012) * O); this.gira('ear2' + s, Z, (e[1] * .3 + e[3] * .012) * O); calc2(H['ear1' + s]); calc2(H['ear2' + s]);
    }
    // patas
    const FA = { hL: [0, 0], fL: [.25, .5], hR: [.5, .10], fR: [.75, .60] }; let k = 0;
    for (const s of ['L', 'R']) for (const d of ['f', 'h']) {
      const sg = s === 'L' ? 1 : -1, del = d === 'f', of = FA[d + s], trote = del ? (s === 'L' ? 0 : .5) : (s === 'L' ? .5 : 0), tw = suave(.35, .7, vr);
      let o = lerp(of[0], trote, 0); let ph = (f + (corre > .5 ? of[1] : tw > .5 ? trote : of[0])) % 1;
      let zz, alto; const recorrido = Math.min(zancada * duty, .19 * K) * anda * clamp(vr / .35 + .25);
      if (ph < duty) { const u = ph / duty; zz = lerp(.5, -.5, u) * recorrido; alto = 0; if (this.pisadas[k] === 1) { this.pisadas[k] = 0; this.alPisar && anda > .4 && this.alPisar(v, this); } } else { const u = (ph - duty) / (1 - duty); zz = lerp(-.5, .5, u * u * (3 - 2 * u)) * recorrido; alto = Math.sin(Math.PI * u) * lerp(.024, .042, corre) * anda * K; this.pisadas[k] = 1; }
      k++; const xg = -this.giro * .012 * K * anda * (del ? 1 : -1) * (zz / (.1 * K));
      if (Pz > .25) { for (const n of del ? ['farm', 'fleg', 'fpaw'] : ['thigh', 'shin', 'hock', 'hpaw']) { const b = H[n + s]; if (n === 'farm' || n === 'thigh') this.gira(n + s, X, -.5 + Math.sin(t * 7 + k * 1.9) * .28); if (n === 'fleg') this.gira(n + s, X, .9 + Math.sin(t * 9 + k) * .2); calc2(b); } continue; }
      if (del) {
        const A = H['farm' + s], W = H['fpaw' + s]; A.wp.copy(A.p).sub(A.padre.p).applyQuaternion(A.padre.w).add(A.padre.wp);
        const obj = V(A.wp.x * .25 + W.p.x * .75 + xg, W.p.y + alto, A.wp.z + (W.p.z - A.p.z) + zz + (C * .035 - S * .012 + Rv * .075) * K);
        if (C > .01) { obj.x += sg * C * .012 * K; }
        if (Cv > .01) { const w = t * 23 + (sg > 0 ? 0 : Math.PI); obj.z += Cv * (.045 + .050 * Math.sin(w)) * K; obj.y += Cv * Math.max(0, Math.cos(w)) * .045 * K; }
        if (Pt > .01 && s === 'R') { obj.lerp(V(W.p.x * .85, (.165 + S * .045 + Math.sin(t * 5) * .006) * (K > 1 ? K * .8 : 1), A.wp.z + .105 * K), Pt); }
        const pie = this.dosHuesos('farm' + s, 'fleg' + s, obj, V(0, .15, -1), W); W.wp.copy(pie); W.w.setFromAxisAngle(X, alto / K * 26 + (Pt > .01 && s === 'R' ? Pt * .55 : 0)); W.abs = true;
      } else {
        const A = H['thigh' + s], Hk = H['hock' + s], W = H['hpaw' + s]; A.wp.copy(A.p).sub(A.padre.p).applyQuaternion(A.padre.w).add(A.padre.wp);
        const obj = V(W.p.x + xg + sg * S * this.c.anchoS + sg * C * .012 * K, W.p.y + alto, A.wp.z + (W.p.z - A.p.z) + zz + S * this.c.pieS + C * .02 * K);
        const r = Hk.p.clone().sub(W.p), L = r.length(); r.applyAxisAngle(X, -(alto / K * 14) + zz / K * 2.2 - S * this.c.corvS - C * .55); r.setLength(L); const corv = obj.clone().add(r);
        const p2 = this.dosHuesos('thigh' + s, 'shin' + s, corv, V(sg * (.12 + S * .30), .25 + S * .5, 1), Hk); Hk.wp.copy(p2); this.apunta(Hk, H['shin' + s], W.p, obj.clone().sub(p2)); Hk.w.copy(q3.setFromUnitVectors(t2.copy(W.p).sub(Hk.p).normalize(), t3.copy(obj).sub(p2).normalize())); W.wp.copy(obj); W.w.setFromAxisAngle(X, alto / K * 22); W.abs = true;
      }
    }
    // a los huesos
    for (const b of this.lista) {
      const R = b.w; if (b.padre) { b.o.quaternion.copy(q1.copy(b.padre.w).multiply(b.padre.q).invert()).multiply(q2.copy(R).multiply(b.q)); b.o.position.copy(b.wp).sub(b.padre.wp).applyQuaternion(q1.copy(b.padre.w).multiply(b.padre.q).invert()); }
      else { b.o.quaternion.copy(b.baseQ).multiply(q2.copy(R).multiply(b.q)); b.o.position.copy(b.wp).applyMatrix4(b.base); }
    }
    if (this.alt && !this.enAire) this.pos.y = this.alt(this.pos.x, this.pos.z) + (this.sube || 0);
    this.grupo.position.copy(this.pos); this.grupo.quaternion.setFromAxisAngle(Y, this.rumbo); if (this.voltea) this.grupo.quaternion.multiply(q1.setFromAxisAngle(X, this.voltea));
    if (this.alt && !this.enAire) { const e = .16 * this.c.k, x = this.pos.x, z = this.pos.z; t1.set(this.alt(x - e, z) - this.alt(x + e, z), 2 * e, this.alt(x, z - e) - this.alt(x, z + e)).normalize(); (this.pend ||= V(0, 1, 0)).lerp(t1, 1 - Math.exp(-10 * dt)).normalize(); this.grupo.quaternion.premultiply(q1.setFromUnitVectors(Y, this.pend)); } this.grupo.updateMatrixWorld(true);
    this.boca.set(...this.c.boca).applyQuaternion(cab.w).add(cab.wp); this.grupo.localToWorld(this.boca);
    this.Rv = Rv; this.Cv = Cv; this.Pz = Pz; this.S = S; this.C = C; this.N = N; this.U = U; this.Pt = Pt;
  }
  punto(n, x, y, z, out = V()) { const b = this.H[n]; return this.grupo.localToWorld(out.set(x, y, z).applyQuaternion(b.w).add(b.wp)); }
}
