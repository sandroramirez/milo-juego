// Todo el sonido se genera aquí: ladridos, clic, pasos y una canción que crece con la alegría.
export class Sonido {
  constructor() { this.vol = .8; this.capa = 0; this.listo = false; this.tema = 'casa'; this.fuera = 0; }
  iniciar() {
    if (this.listo) { this.ctx.resume?.(); return; }
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    const c = this.ctx = new A(); this.sal = c.createGain(); this.sal.gain.value = this.vol; const lim = c.createDynamicsCompressor(); lim.threshold.value = -14; lim.ratio.value = 6; this.sal.connect(lim).connect(c.destination);
    // eco de habitación
    const n = c.sampleRate * .7, ir = c.createBuffer(2, n, c.sampleRate); for (let k = 0; k < 2; k++) { const d = ir.getChannelData(k); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3.6); }
    this.eco = c.createConvolver(); this.eco.buffer = ir; const ge = c.createGain(); ge.gain.value = .22; this.eco.connect(ge).connect(this.sal);
    this.fx = c.createGain(); this.fx.connect(this.sal); this.fx.connect(this.eco); this.mus = c.createGain(); this.mus.gain.value = .5; this.mus.connect(this.sal); this.mus.connect(this.eco);
    const r = c.createBuffer(1, c.sampleRate, c.sampleRate), d = r.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; this.ruido = r;
    this.ambientes();
    this.cuerdas = {}; this.paso = 0; this.prox = c.currentTime + .1; this.listo = true; c.resume?.(); this.reloj = setInterval(() => this.agenda(), 60);
  }
  // --- ambiente: reloj y cuarto dentro; viento, pájaros y fuente fuera
  ambientes() {
    const c = this.ctx, capa = (tipo, f, q, g) => { const s = c.createBufferSource(); s.buffer = this.ruido; s.loop = true; const b = c.createBiquadFilter(); b.type = tipo; b.frequency.value = f; b.Q.value = q; const a = c.createGain(); a.gain.value = 0; s.connect(b).connect(a).connect(this.sal); s.start(0, Math.random()); return { a, b, g }; };
    this.amb = { cuarto: capa('lowpass', 220, .3, .05), viento: capa('bandpass', 420, .5, .085), hojas: capa('highpass', 4200, .4, .016), agua: capa('bandpass', 1500, .35, 0), agua2: capa('highpass', 3300, .3, 0) }; this.pajaro = c.currentTime + 2; this.tic = c.currentTime + 1; this.oido = { x: 0, z: 0, a: 0 };
  }
  oye(pos, rumbo, fuera, fuente) { // se llama en cada cuadro
    if (!this.listo) return; const c = this.ctx, t = c.currentTime; Object.assign(this.oido, { x: pos.x, z: pos.z, a: rumbo }); this.fuera = fuera; const A = this.amb, v = 1 + .5 * Math.sin(t * .31) + .3 * Math.sin(t * .83), pon = (k, g) => A[k].a.gain.setTargetAtTime(g, t, .25); pon('cuarto', .05 * (1 - fuera)); pon('viento', (.012 + .075 * fuera) * v); pon('hojas', .017 * fuera * v); A.viento.b.frequency.setTargetAtTime(330 + 170 * v, t, .4); const f = fuente ? fuente.k / (1 + fuente.d * fuente.d * .55) : 0; pon('agua', f * .20); pon('agua2', f * .085);
    if (t > this.pajaro) { this.pajaro = t + 1.4 + Math.random() * 5; if (fuera > .15) this.trino(fuera); } if (t > this.tic) { this.tic = t + 1; if (fuera < .6) this.soplo(t, .02, 'bandpass', this.toc ? 2600 : 2100, 9, this.env(t, .001, .035 * (1 - fuera), .02)); this.toc = !this.toc; }
  }
  trino(g) { const c = this.ctx; let t = c.currentTime; const p = c.createStereoPanner(); p.pan.value = Math.random() * 1.8 - .9; const s = c.createGain(); s.gain.value = .10 * g * (.35 + Math.random() * .65); s.connect(p); p.connect(this.sal); p.connect(this.eco); const f = 2600 + Math.random() * 2200, n = 2 + Math.random() * 5 | 0, m = Math.random() < .5; for (let i = 0; i < n; i++) { const d = .05 + Math.random() * .09, o = this.osc('sine', f * (1 + (m ? i * .05 : (i % 2) * .16)), t, d + .06, this.env(t, .008, .5, d, s)); o.frequency.linearRampToValueAtTime(f * (m ? 1.25 : .82) * (1 + Math.random() * .1), t + d); t += d + .04 + Math.random() * .05; } }
  lugar(pos, g = 1) { // sonido situado en el mundo
    const c = this.ctx, o = this.oido, dx = pos.x - o.x, dz = pos.z - o.z, d = Math.hypot(dx, dz), a = Math.atan2(dx, dz) - o.a, p = c.createStereoPanner(); p.pan.value = Math.max(-.85, Math.min(.85, -Math.sin(a) * Math.min(1, d / 1.5))); const q = c.createGain(); q.gain.value = g / (1 + d * d * .09); p.connect(q); q.connect(this.fx); return p; }
  ronquido(pos) { if (!this.listo) return; const t = this.ctx.currentTime, l = this.lugar(pos, 1.3); const g = this.env(t, .7, .16, .5, l); this.soplo(t, 1.3, 'bandpass', 230, 2.4, g); const o = this.osc('sawtooth', 62, t, 1.3, this.env(t, .6, .035, .5, l)); o.frequency.linearRampToValueAtTime(78, t + .7); this.soplo(t + 1.55, 1, 'bandpass', 620, 1, this.env(t + 1.55, .2, .045, .7, l)); }
  grunido(pos) { if (!this.listo) return; const c = this.ctx, t = c.currentTime, l = this.lugar(pos), g = this.env(t, .08, .16, .5, l), a = c.createGain(); a.gain.value = .5; a.connect(g); const o = this.osc('sawtooth', 95 + Math.random() * 25, t, .7, a), m = c.createOscillator(), mg = c.createGain(); m.frequency.value = 27; mg.gain.value = .5; m.connect(mg).connect(a.gain); m.start(t); m.stop(t + .7); o.frequency.linearRampToValueAtTime(120, t + .5); }
  cavar(pos) { if (!this.listo) return; const t = this.ctx.currentTime, l = this.lugar(pos); this.soplo(t, .11, 'bandpass', 700 + Math.random() * 700, .8, this.env(t, .012, .30, .07, l)); this.soplo(t + .05, .16, 'highpass', 2600, .5, this.env(t + .05, .01, .07, .12, l)); }
  roce(pos, g = 1) { if (!this.listo) return; const t = this.ctx.currentTime; this.soplo(t, .25, 'bandpass', 2600 + Math.random() * 1400, .6, this.env(t, .04, .10 * g, .16, this.lugar(pos))); }
  chirrido() { if (!this.listo) return; const t = this.ctx.currentTime; for (let i = 0; i < 4; i++) { const o = this.osc('sawtooth', 640 + i * 60, t + i * .2, .18, this.env(t + i * .2, .03, .035, .12)); o.frequency.linearRampToValueAtTime(860 + i * 70, t + i * .2 + .14); } }
  arrastre(pos) { if (!this.listo) return; const t = this.ctx.currentTime, l = this.lugar(pos, 1.4); this.soplo(t, .8, 'lowpass', 420, .7, this.env(t, .06, .5, .6, l)); for (let i = 0; i < 5; i++) this.golpe(.4 + Math.random() * .4); }
  brote() { if (!this.listo) return; const t = this.ctx.currentTime; for (let i = 0; i < 26; i++) { const n = [0, 2, 4, 7, 9][i % 5] + 12 * (i / 9 | 0); this.nota(261.6 * Math.pow(2, n / 12), t + .3 + i * .16 + Math.random() * .04, .10); this.osc('sine', 1046 * Math.pow(2, (n % 12) / 12), t + .3 + i * .16, .5, this.env(t + .3 + i * .16, .005, .035, .4)); } }
  foto() { if (!this.listo) return; const t = this.ctx.currentTime; for (const [d, f] of [[0, 2600], [.07, 1700]]) this.soplo(t + d, .05, 'bandpass', f, 1.6, this.env(t + d, .002, .5, .035)); }
  marimba(f, t, p) { this.osc('sine', f, t, .5, this.env(t, .003, p, .34, this.mus)); this.osc('sine', f * 3.93, t, .12, this.env(t, .002, p * .32, .07, this.mus)); }
  cuerdaLarga(f, t, d, p) { const c = this.ctx, b = c.createBiquadFilter(); b.type = 'lowpass'; b.frequency.value = 900; const g = c.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(p, t + d * .35); g.gain.linearRampToValueAtTime(.0001, t + d * 1.12); b.connect(g).connect(this.mus); for (const k of [-4, 3]) { const o = this.osc('sawtooth', f, t, d * 1.15, b); o.detune.value = k; } }
  volumen(v) { this.vol = v; if (this.listo) this.sal.gain.setTargetAtTime(v, this.ctx.currentTime, .03); }
  env(t, a, p, d, dest = this.fx) { const g = this.ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(p, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); g.connect(dest); return g; }
  osc(tipo, f, t, dur, dest) { const o = this.ctx.createOscillator(); o.type = tipo; o.frequency.setValueAtTime(f, t); o.connect(dest); o.start(t); o.stop(t + dur); return o; }
  soplo(t, dur, tipo, f, q, dest) { const s = this.ctx.createBufferSource(); s.buffer = this.ruido; const b = this.ctx.createBiquadFilter(); b.type = tipo; b.frequency.value = f; b.Q.value = q; s.connect(b).connect(dest); s.start(t, Math.random() * .7, dur); return b; }
  ladrido(fuerza = 1, pos = null, grande = false) {
    if (!this.listo) return; const c = this.ctx, t = c.currentTime, k = (grande ? .50 : 1) * (.94 + Math.random() * .14), g = this.env(t, .012, (grande ? 1.05 : .75) * fuerza, grande ? .24 : .17, pos ? this.lugar(pos, 1.4) : this.fx), mez = c.createGain();
    for (const [f, q, a] of [[720, 5, 1], [1350, 6, .8], [2700, 7, .35]]) { const b = c.createBiquadFilter(); b.type = 'bandpass'; b.Q.value = q; b.frequency.setValueAtTime(f * .8 * k, t); b.frequency.linearRampToValueAtTime(f * 1.18 * k, t + .05); b.frequency.linearRampToValueAtTime(f * .75 * k, t + .18); const ga = c.createGain(); ga.gain.value = a * 2.4; mez.connect(b).connect(ga).connect(g); }
    for (const [ty, m, a] of [['sawtooth', 1, .7], ['square', .5, .35]]) { const ga = c.createGain(); ga.gain.value = a; ga.connect(mez); const o = this.osc(ty, 340 * k * m, t, .24, ga); o.frequency.linearRampToValueAtTime(560 * k * m, t + .045); o.frequency.exponentialRampToValueAtTime(230 * k * m, t + .2); }
    const gr = c.createGain(); gr.gain.value = .55; gr.connect(mez); this.soplo(t, .2, 'bandpass', 1500, .7, gr);
  }
  clic(n = 0) { if (!this.listo) return; const t = this.ctx.currentTime; for (const d of [0, .055]) { this.soplo(t + d, .02, 'bandpass', 3300 + n * 500, 3, this.env(t + d, .001, .8, .016)); this.osc('sine', 1900 + n * 330, t + d, .04, this.env(t + d, .001, .22, .03)); } if (n) this.nota(659 * Math.pow(2, n * 2 / 12), t + .05, .16); }
  pata(v, pos, grande) { if (!this.listo) return; const t = this.ctx.currentTime; if (this.fuera > .5) { const l = pos ? this.lugar(pos) : this.fx; this.soplo(t, .09, 'bandpass', 1500 + Math.random() * 900, .7, this.env(t, .010, (.020 + v * .022) * (grande ? 1.6 : 1), .055, l)); this.osc('sine', (grande ? 62 : 105) + Math.random() * 20, t, .07, this.env(t, .003, (.05 + v * .04) * (grande ? 1.7 : 1), .05, l)); return; } this.soplo(t, .03, 'bandpass', 2200 + Math.random() * 1500, 2.5, this.env(t, .001, .035 + v * .035, .022)); this.osc('sine', 130 + Math.random() * 40, t, .05, this.env(t, .002, .04 + v * .03, .04)); }
  olfateo() { if (!this.listo) return; const t = this.ctx.currentTime; this.soplo(t, .09, 'bandpass', 2300, 1.3, this.env(t, .02, .13, .055)); this.soplo(t + .13, .08, 'bandpass', 1500, 1.2, this.env(t + .13, .02, .08, .05)); }
  crujido() { if (!this.listo) return; const t = this.ctx.currentTime; for (let i = 0; i < 6; i++) { const d = i * .11 + Math.random() * .03; this.soplo(t + d, .05, 'bandpass', 1100 + Math.random() * 1700, 2, this.env(t + d, .003, .32, .035)); } }
  golpe(f = 1) { if (!this.listo) return; const t = this.ctx.currentTime; const o = this.osc('sine', 260, t, .12, this.env(t, .002, .18 * f, .09)); o.frequency.exponentialRampToValueAtTime(110, t + .1); }
  puerta() { if (!this.listo) return; const t = this.ctx.currentTime; this.golpe(1.6); const g = this.env(t + .15, .3, .05, 1.1); const o = this.osc('sawtooth', 210, t + .15, 1.5, g); o.frequency.linearRampToValueAtTime(330, t + 1.3); }
  voz(largo = 5) { if (!this.listo) return; const c = this.ctx; let t = c.currentTime; for (let i = 0; i < largo; i++) { const f = 235 + Math.random() * 90, g = this.env(t, .025, .13, .10), b = c.createBiquadFilter(); b.type = 'bandpass'; b.Q.value = 2.6; b.frequency.setValueAtTime(600 + Math.random() * 900, t); b.connect(g); const o = this.osc('triangle', f, t, .16, b); o.frequency.linearRampToValueAtTime(f * (.9 + Math.random() * .25), t + .12); this.osc('sawtooth', f, t, .16, b); t += .105 + Math.random() * .05; } }
  nota(f, t, p = .3, dest = this.fx) { // cuerda pulsada
    const c = this.ctx, k = Math.round(f * 2); if (!this.cuerdas[k]) { const sr = c.sampleRate, N = Math.round(sr / f), n = Math.floor(sr * 1.5), b = c.createBuffer(1, n, sr), d = b.getChannelData(0), l = new Float32Array(N); let u = 0; for (let i = 0; i < N; i++) { u = u * .45 + (Math.random() * 2 - 1) * .55; l[i] = u; } for (let i = 0, j = 0; i < n; i++, j = (j + 1) % N) { d[i] = l[j] * (1 - i / n); l[j] = (l[j] + l[(j + 1) % N]) * .4978; } this.cuerdas[k] = b; }
    const s = c.createBufferSource(); s.buffer = this.cuerdas[k]; const g = c.createGain(); g.gain.value = p * 2; s.connect(g).connect(dest); s.start(t);
  }
  exito() { if (!this.listo) return; const t = this.ctx.currentTime; [392, 494, 587, 784, 988].forEach((f, i) => this.nota(f, t + i * .075, .34)); }
  agenda() {
    const c = this.ctx, jar = this.tema === 'jardin', sem = 60 / (jar ? 116 : 104) / 2; if (document.hidden) { this.prox = c.currentTime + .2; return; } if (this.prox < c.currentTime - .4) this.prox = c.currentTime + .1;
    while (this.prox < c.currentTime + .22) {
      const p = this.paso++, t = this.prox + (p % 2 ? sem * .14 : 0); this.prox += sem; const comp = Math.floor(p / 8) % 8, i = p % 8, cp = this.capa, vuelta = Math.floor(p / 64) % 4;
      // casa: sol mayor. jardín: re mayor, más abierto
      const ac = (jar ? [[147, 220, 294, 370], [185, 220, 277, 330], [196, 247, 294, 392], [220, 277, 330, 440], [147, 220, 294, 370], [123, 185, 247, 294], [196, 247, 294, 392], [220, 277, 330, 440]] : [[196, 247, 294, 392], [147, 220, 294, 370], [165, 247, 330, 392], [131, 262, 330, 392], [196, 247, 294, 392], [147, 220, 294, 370], [131, 262, 330, 392], [147, 220, 294, 440]])[comp];
      const pat = cp < 1 ? [0, -1, -1, 2, -1, -1, 1, -1] : jar ? [0, 2, 3, 1, 2, 3, 1, 3] : [0, 2, 1, 3, 2, 1, 3, 2]; if (pat[i] >= 0) this.nota(ac[pat[i]], t, (cp < 1 ? .13 : .16) * (.85 + Math.random() * .3), this.mus);
      if (i === 0 && cp >= 1) for (const n of [1, 2, 3]) this.cuerdaLarga(ac[n], t, sem * 8, cp >= 3 ? .020 : .012);
      if (cp >= 2 && (i === 0 || i === 3 || i === 6)) this.osc('triangle', ac[0] / 2 * (jar && i === 6 ? 1.5 : 1), t, .42, this.env(t, .008, .26, .32, this.mus));
      if (cp >= 3) { this.soplo(t, .04, 'highpass', 6500, .7, this.env(t, .004, i % 2 ? .032 : .055, .03, this.mus)); if (i === 2 || i === 6) this.soplo(t, .09, 'bandpass', 1700, 1.1, this.env(t, .001, .15, .07, this.mus)); if (i === 0 || (jar && i === 5)) { const o = this.osc('sine', 120, t, .16, this.env(t, .002, .34, .11, this.mus)); o.frequency.exponentialRampToValueAtTime(48, t + .11); } }
      const canta = cp >= 4 || (jar && cp >= 2 && vuelta % 2 === 1);
      if (canta) {
        const m1 = jar ? [[12, 0, 9, 0, 7, 9, 0, 4], [6, 0, 9, 0, 13, 0, 9, 0], [11, 0, 14, 0, 11, 9, 7, 0], [9, 0, 0, 7, 4, 0, 1, 0], [2, 0, 6, 9, 0, 14, 0, 12], [11, 0, 9, 0, 6, 0, 2, 0], [7, 9, 11, 0, 14, 0, 16, 0], [13, 0, 0, 0, 9, 0, 0, 0]] : [[7, 0, 9, 11, 0, 9, 7, 0], [6, 0, 9, 0, 6, 0, 2, 0], [7, 0, 11, 0, 9, 7, 4, 0], [4, 0, 7, 0, 12, 0, 11, 9], [11, 0, 11, 14, 0, 11, 9, 7], [9, 0, 6, 0, 2, 0, 6, 9], [12, 0, 11, 0, 9, 7, 4, 0], [6, 0, 9, 0, 14, 0, 0, 0]], mel = m1[comp][i];
        if (mel) { const f = (jar ? 293.7 : 392) * Math.pow(2, mel / 12); if (vuelta % 2 && cp >= 4) this.marimba(f * 2, t, .10); else { const g = this.env(t, .03, .08, .30, this.mus), o = this.osc('sine', f * (jar ? 2 : 1), t, .4, g), l = c.createOscillator(), lg = c.createGain(); l.frequency.value = 5.5; lg.gain.value = f * .012; l.connect(lg).connect(o.frequency); l.start(t); l.stop(t + .4); } if (cp >= 5) this.marimba(f * 1.5, t + sem * .5, .035); }
      }
    }
  }
}
