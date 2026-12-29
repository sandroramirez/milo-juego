// Todo el sonido se genera aquí: ladridos, clic, pasos y una canción que crece con la alegría.
export class Sonido {
  constructor() { this.vol = .8; this.capa = 0; this.listo = false; }
  iniciar() {
    if (this.listo) { this.ctx.resume?.(); return; }
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    const c = this.ctx = new A(); this.sal = c.createGain(); this.sal.gain.value = this.vol; const lim = c.createDynamicsCompressor(); lim.threshold.value = -14; lim.ratio.value = 6; this.sal.connect(lim).connect(c.destination);
    // eco de habitación
    const n = c.sampleRate * .7, ir = c.createBuffer(2, n, c.sampleRate); for (let k = 0; k < 2; k++) { const d = ir.getChannelData(k); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3.6); }
    this.eco = c.createConvolver(); this.eco.buffer = ir; const ge = c.createGain(); ge.gain.value = .22; this.eco.connect(ge).connect(this.sal);
    this.fx = c.createGain(); this.fx.connect(this.sal); this.fx.connect(this.eco); this.mus = c.createGain(); this.mus.gain.value = .5; this.mus.connect(this.sal); this.mus.connect(this.eco);
    const r = c.createBuffer(1, c.sampleRate, c.sampleRate), d = r.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; this.ruido = r;
    this.cuerdas = {}; this.paso = 0; this.prox = c.currentTime + .1; this.listo = true; c.resume?.(); this.reloj = setInterval(() => this.agenda(), 60);
  }
  volumen(v) { this.vol = v; if (this.listo) this.sal.gain.setTargetAtTime(v, this.ctx.currentTime, .03); }
  env(t, a, p, d, dest = this.fx) { const g = this.ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(p, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); g.connect(dest); return g; }
  osc(tipo, f, t, dur, dest) { const o = this.ctx.createOscillator(); o.type = tipo; o.frequency.setValueAtTime(f, t); o.connect(dest); o.start(t); o.stop(t + dur); return o; }
  soplo(t, dur, tipo, f, q, dest) { const s = this.ctx.createBufferSource(); s.buffer = this.ruido; const b = this.ctx.createBiquadFilter(); b.type = tipo; b.frequency.value = f; b.Q.value = q; s.connect(b).connect(dest); s.start(t, Math.random() * .7, dur); return b; }
  ladrido(fuerza = 1) {
    if (!this.listo) return; const c = this.ctx, t = c.currentTime, k = .94 + Math.random() * .14, g = this.env(t, .012, .75 * fuerza, .17), mez = c.createGain();
    for (const [f, q, a] of [[720, 5, 1], [1350, 6, .8], [2700, 7, .35]]) { const b = c.createBiquadFilter(); b.type = 'bandpass'; b.Q.value = q; b.frequency.setValueAtTime(f * .8 * k, t); b.frequency.linearRampToValueAtTime(f * 1.18 * k, t + .05); b.frequency.linearRampToValueAtTime(f * .75 * k, t + .18); const ga = c.createGain(); ga.gain.value = a * 2.4; mez.connect(b).connect(ga).connect(g); }
    for (const [ty, m, a] of [['sawtooth', 1, .7], ['square', .5, .35]]) { const ga = c.createGain(); ga.gain.value = a; ga.connect(mez); const o = this.osc(ty, 340 * k * m, t, .24, ga); o.frequency.linearRampToValueAtTime(560 * k * m, t + .045); o.frequency.exponentialRampToValueAtTime(230 * k * m, t + .2); }
    const gr = c.createGain(); gr.gain.value = .55; gr.connect(mez); this.soplo(t, .2, 'bandpass', 1500, .7, gr);
  }
  clic(n = 0) { if (!this.listo) return; const t = this.ctx.currentTime; for (const d of [0, .055]) { this.soplo(t + d, .02, 'bandpass', 3300 + n * 500, 3, this.env(t + d, .001, .8, .016)); this.osc('sine', 1900 + n * 330, t + d, .04, this.env(t + d, .001, .22, .03)); } if (n) this.nota(659 * Math.pow(2, n * 2 / 12), t + .05, .16); }
  pata(v) { if (!this.listo) return; const t = this.ctx.currentTime; this.soplo(t, .03, 'bandpass', 2200 + Math.random() * 1500, 2.5, this.env(t, .001, .035 + v * .035, .022)); this.osc('sine', 130 + Math.random() * 40, t, .05, this.env(t, .002, .04 + v * .03, .04)); }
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
    const c = this.ctx, neg = 60 / 104, sem = neg / 2; if (document.hidden) { this.prox = c.currentTime + .2; return; } if (this.prox < c.currentTime - .4) this.prox = c.currentTime + .1;
    while (this.prox < c.currentTime + .22) {
      const p = this.paso++, t = this.prox + (p % 2 ? sem * .14 : 0); this.prox += sem; const comp = Math.floor(p / 8) % 8, i = p % 8, cp = this.capa;
      const ac = [[196, 247, 294, 392], [147, 220, 294, 370], [165, 247, 330, 392], [131, 262, 330, 392], [196, 247, 294, 392], [147, 220, 294, 370], [131, 262, 330, 392], [147, 220, 294, 440]][comp];
      const pat = cp < 1 ? [0, -1, -1, 2, -1, -1, 1, -1] : [0, 2, 1, 3, 2, 1, 3, 2]; if (pat[i] >= 0) this.nota(ac[pat[i]], t, cp < 1 ? .13 : .17, this.mus);
      if (cp >= 2 && (i === 0 || i === 3 || i === 6)) this.osc('triangle', ac[0] / 2, t, .42, this.env(t, .008, .26, .32, this.mus));
      if (cp >= 3) { this.soplo(t, .04, 'highpass', 6500, .7, this.env(t, .004, i % 2 ? .035 : .06, .03, this.mus)); if (i === 2 || i === 6) this.soplo(t, .09, 'bandpass', 1700, 1.1, this.env(t, .001, .16, .07, this.mus)); }
      if (cp >= 4) { const mel = [[7, 0, 9, 11, 0, 9, 7, 0], [6, 0, 9, 0, 6, 0, 2, 0], [7, 0, 11, 0, 9, 7, 4, 0], [4, 0, 7, 0, 12, 0, 11, 9], [11, 0, 11, 14, 0, 11, 9, 7], [9, 0, 6, 0, 2, 0, 6, 9], [12, 0, 11, 0, 9, 7, 4, 0], [6, 0, 9, 0, 14, 0, 0, 0]][comp][i]; if (mel) { const f = 392 * Math.pow(2, (mel - 0) / 12) ; const g = this.env(t, .03, .085, .30, this.mus), o = this.osc('sine', f, t, .4, g); const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = 5.5; lg.gain.value = f * .008; l.connect(lg).connect(o.frequency); l.start(t); l.stop(t + .4); } }
    }
  }
}
