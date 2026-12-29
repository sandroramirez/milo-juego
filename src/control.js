// Teclado (reasignable), ratón, táctil y mando.
const INI = { adelante: 'KeyW', atras: 'KeyS', izquierda: 'KeyA', derecha: 'KeyD', correr: 'ShiftLeft', ladrar: 'Space', agachar: 'KeyC', arriba: 'KeyQ', abajo: 'KeyE', pata: 'KeyF', vista: 'KeyV', cambiar: 'KeyR' };
export const NOMBRES = { adelante: 'Adelante', atras: 'Atrás', izquierda: 'Izquierda', derecha: 'Derecha', correr: 'Correr', vista: 'Cambiar la vista', cambiar: 'Cambiar de perro', ladrar: 'Ladrar', agachar: 'Agacharse', arriba: 'Hocico arriba', abajo: 'Oler (hocico abajo)', pata: 'Dar la pata' };
export const tecla = c => ({ Space: 'Espacio', ShiftLeft: 'Mayús', ShiftRight: 'Mayús der.', ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→', ControlLeft: 'Ctrl' }[c] || c.replace(/^(Key|Digit)/, ''));
export class Control {
  constructor(lienzo) {
    this.teclas = new Set(); this.x = 0; this.y = 0; this.camX = 0; this.camY = 0; this.post = { agachar: 0, arriba: 0, abajo: 0, pata: 0 }; this.fijo = { agachar: 0, arriba: 0, abajo: 0, pata: 0 }; this.alLadrar = () => { }; this.activo = false; this.captura = null;
    this.tactil = matchMedia('(pointer:coarse)').matches; this.alternar = this.tactil; this.sens = 1; this.zoom = 0; this.ultimoArrastre = -9;
    let g = {}; try { g = JSON.parse(localStorage.getItem('milo.teclas') || '{}'); } catch { } this.mapa = { ...INI, ...g };
    addEventListener('keydown', e => {
      if (this.captura) { e.preventDefault(); if (e.code !== 'Escape') { for (const k in this.mapa) if (this.mapa[k] === e.code) this.mapa[k] = this.mapa[this.captura.k]; this.mapa[this.captura.k] = e.code; try { localStorage.setItem('milo.teclas', JSON.stringify(this.mapa)); } catch { } } const f = this.captura.fin; this.captura = null; f(); return; }
      if (!this.activo || e.ctrlKey || e.metaKey) return; if (/^(Space|Arrow)/.test(e.code) || Object.values(this.mapa).includes(e.code)) e.preventDefault(); if (e.repeat) return; this.teclas.add(e.code); const m = this.mapa;
      if (e.code === m.ladrar) this.alLadrar(); if (e.code === m.vista) this.vista(); if (e.code === m.cambiar) this.alCambiar?.(); for (const k in this.post) if (e.code === m[k] && this.alternar) this.toca(k);
    });
    addEventListener('keyup', e => this.teclas.delete(e.code)); addEventListener('blur', () => this.soltar());
    // arrastrar: a la izquierda palanca (táctil), en el resto cámara
    const P = new Map(), aro = document.getElementById('palanca'), bola = aro.firstElementChild;
    lienzo.addEventListener('pointerdown', e => { if (!this.activo) return; const pal = e.pointerType !== 'mouse' && e.clientX < innerWidth * .45 && ![...P.values()].some(p => p.pal); P.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, pal }); try { lienzo.setPointerCapture(e.pointerId); } catch { } if (pal) { aro.style.left = e.clientX + 'px'; aro.style.top = e.clientY + 'px'; aro.classList.add('on'); } });
    lienzo.addEventListener('pointermove', e => { const p = P.get(e.pointerId); if (!p) return; const dos = [...P.values()].filter(q => !q.pal); if (!p.pal && dos.length === 2) { const o = dos.find(q => q !== p), a = Math.hypot(p.x - o.x, p.y - o.y), b = Math.hypot(e.clientX - o.x, e.clientY - o.y); this.zoom = Math.max(0, Math.min(1, this.zoom + (a - b) * .0042)); this.alVista?.(); p.x = e.clientX; p.y = e.clientY; return; } if (p.pal) { let dx = (e.clientX - p.x0) / 52, dy = (e.clientY - p.y0) / 52; const l = Math.hypot(dx, dy); if (l > 1) { dx /= l; dy /= l; } this.jx = dx; this.jy = dy; bola.style.transform = `translate(${dx * 34}px,${dy * 34}px)`; } else { this.camX += (e.clientX - p.x) * .0052 * this.sens; this.camY += (e.clientY - p.y) * .0040 * this.sens; this.ultimoArrastre = performance.now() / 1000; } p.x = e.clientX; p.y = e.clientY; });
    lienzo.addEventListener('wheel', e => { if (!this.activo) return; e.preventDefault(); this.zoom = Math.max(0, Math.min(1, this.zoom + Math.max(-60, Math.min(60, e.deltaY)) * .0022)); this.alVista?.(); }, { passive: false });
    const fin = e => { const p = P.get(e.pointerId); P.delete(e.pointerId); if (p?.pal) { this.jx = this.jy = 0; bola.style.transform = ''; aro.classList.remove('on'); } }; for (const n of ['pointerup', 'pointercancel']) lienzo.addEventListener(n, fin); lienzo.addEventListener('contextmenu', e => e.preventDefault()); this.jx = this.jy = 0; this.bot = {};
    document.querySelectorAll('[data-p]').forEach(b => {
      const k = b.dataset.p; b.addEventListener('contextmenu', e => e.preventDefault());
      b.addEventListener('pointerdown', e => { e.preventDefault(); if (k === 'ladrar') this.alLadrar(); else if (k === 'cambiar') this.alCambiar?.(); else if (this.alternar) this.toca(k); else this.bot[k] = 1; b.classList.add('toque'); });
      for (const n of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(n, () => { this.bot[k] = 0; b.classList.remove('toque'); });
      b.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); k === 'ladrar' ? this.alLadrar() : k === 'cambiar' ? this.alCambiar?.() : this.toca(k); } });
    });
  }
  vista() { this.zoom = this.zoom < .3 ? .45 : this.zoom < .75 ? 1 : 0; this.alVista?.(); }
  toca(k) { const f = this.fijo; f[k] = f[k] ? 0 : 1; if (f[k] && k === 'arriba') f.abajo = 0; if (f[k] && k === 'abajo') f.arriba = f.pata = 0; }
  soltar() { this.teclas.clear(); this.bot = {}; this.jx = this.jy = 0; }
  leer() {
    const T = this.teclas, m = this.mapa, k = c => T.has(m[c]) ? 1 : 0; let x = k('derecha') - k('izquierda') + (T.has('ArrowRight') ? 1 : 0) - (T.has('ArrowLeft') ? 1 : 0), y = k('adelante') - k('atras') + (T.has('ArrowUp') ? 1 : 0) - (T.has('ArrowDown') ? 1 : 0); let l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } this.corre = k('correr');
    if (Math.hypot(this.jx, this.jy) > .12) { x = this.jx; y = -this.jy; this.corre = Math.hypot(x, y) > .88 ? 1 : 0; }
    const mando = navigator.getGamepads?.()?.[0], b = i => mando?.buttons[i]?.pressed ? 1 : 0; if (mando) { const z = v => Math.abs(v) > .16 ? v : 0; if (z(mando.axes[0]) || z(mando.axes[1])) { x = mando.axes[0]; y = -mando.axes[1]; } this.camX += z(mando.axes[2]) * .035; this.camY += z(mando.axes[3]) * .022; if (z(mando.axes[2]) || z(mando.axes[3])) this.ultimoArrastre = performance.now() / 1000; this.corre |= b(7) | b(10); if (b(0) && !this._b0) this.alLadrar(); this._b0 = b(0); if (b(3) && !this._b3) this.alCambiar?.(); this._b3 = b(3); }
    if (Math.hypot(x, y) > .2 && this.alternar) { if (this.fijo.arriba && this.fijo.agachar) this.fijo.agachar = 0; this.fijo.arriba = 0; this.fijo.pata = 0; }
    const g = { agachar: b(1), arriba: b(4), abajo: b(5), pata: b(2) }; for (const q in this.post) this.post[q] = (this.alternar ? this.fijo[q] : k(q)) || this.bot[q] || g[q] ? 1 : 0;
    this.x = x; this.y = y; return this;
  }
}
