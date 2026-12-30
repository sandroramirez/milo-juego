// Capítulo 2, el jardín: despertar al hermano, jugar, pasar el túnel, excavar, tirar de la cuerda y devolver el agua.
import * as THREE from 'three';
import { angulo } from './milo.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), $ = id => document.getElementById(id);
export class Capitulo2 {
  constructor(his, jardin, hermano) {
    this.h = his; this.j = jardin; this.b = hermano; this.m = his.milo; this.son = his.son; this.t = 0; const [kx, kz, ka] = jardin.d.casita; this.cama = V(kx + Math.sin(ka) * 1.35, 0, kz + Math.cos(ka) * 1.35); hermano.pos.copy(this.cama); hermano.p.rumbo = ka + .5; hermano.postura({ q: { agachar: 1 }, duerme: true });
    const [fx, fz] = jardin.d.fuente; this.f = V(fx, 0, fz); this.puntos = [[-.9, 5.0], [-1.1, 9.0], [2.9, 9.1], [3.0, 6.3], [-.4, 5.6]]; this.sitio = V(fx - .2, 0, fz - 1.75); this.boca = V(jardin.d.seto.hueco[0] / 2 + jardin.d.seto.hueco[1] / 2, 0, jardin.d.seto.z[0]); this.mont = jardin.montones[0]; this.ladridos = 0;
    this.rutaOlor = new THREE.CatmullRomCurve3([V(kx - 1.6, .05, kz + .7), V(1.9, .05, 9.1), V(-.4, .05, 9.4), V(this.boca.x, .05, 9.75), V(this.boca.x, .05, 10.95), V(-.3, .05, 11.5), V(this.mont.x, .06, this.mont.z)]);
  }
  enSalida() { const g = this.j.salida.position; return this.t > 3 && Math.hypot(this.m.pos.x - g.x, this.m.pos.z - g.z) < 1.15; }
  // detrás de la carretilla: ahí quedaría encerrado
  enEsquina() { const x0 = this.kx0 ??= this.j.carretilla.position.x, m = this.m.pos; return m.x < x0 - .35 && m.z < this.j.carretilla.position.z + .40; }
  d(p, q = this.m.pos) { return Math.hypot(p.x - q.x, p.z - q.z); }
  ve(p, tol = .8) { const m = this.m; return Math.abs(angulo(Math.atan2(p.x - m.pos.x, p.z - m.pos.z) - m.rumbo)) < tol; }
  // rodea la fuente si está en medio
  camino(a, b) { const f = this.f, u = Math.max(0, Math.min(1, ((f.x - a.x) * (b.x - a.x) + (f.z - a.z) * (b.z - a.z)) / (((b.x - a.x) ** 2 + (b.z - a.z) ** 2) || 1))), cx = a.x + (b.x - a.x) * u, cz = a.z + (b.z - a.z) * u, l = Math.hypot(cx - f.x, cz - f.z); if (l > 1.05) return [b]; const n = l > .02 ? V((cx - f.x) / l, 0, (cz - f.z) / l) : V(-(b.z - a.z), 0, b.x - a.x).normalize(); return [V(f.x + n.x * 1.45, 0, f.z + n.z * 1.45), b]; }
  va(p, vel, fin) { this.b.ir(this.camino(this.b.pos, p), vel, fin); }
  ir(p) { this.h.ir(p); this.t = 0; this.hecho = {}; }
  una(k) { if (this.hecho?.[k]) return false; (this.hecho ||= {})[k] = 1; return true; }
  alLadrar() {
    const p = this.h.paso, b = this.b, d = this.d(b.pos);
    if (p === 'j-dormido') { if (d < 2.3) { this.ir('j-despierta'); } else this.h.pista('Acércate más a tu hermano y ladra con [ladrar]'); }
    else if (p === 'j-empuja') { if (this.d(this.j.carretilla.position) > 2.6) this.h.pista('Ladra junto a la carretilla para que sepa qué mover'); else if (!this.moviendo) { this.moviendo = 1; const k = this.j.carretilla.position; b.para(); b.libreDeChoque = false; const lado = V(k.x + 1.42, 0, k.z); const f = this.empuja = () => { b.encara = k; b.postura(); if (this.enEsquina()) { this.moviendo = 3; return; } this.moviendo = 2; this.tm = 0; this.son.arrastre(k); b.p.ladrido = 9; this.son.grunido(b.pos); }; this.lado = lado; this.tv = 0; if (this.d(lado, b.pos) < .3) f(); else this.va(lado, 1.7, f); } }
    else if (p === 'j-fin' && this.enSalida() && !this.yendo) { this.yendo = 1; this.h.alParque?.(); }
    else if (/^j-(libre|fin)/.test(p) && d < 4 && Math.random() < .7) setTimeout(() => b.ladra(), 420);
  }
  actualizar(dt, t) {
    this.t += dt; const h = this.h, m = this.m, b = this.b, j = this.j, db = this.d(b.pos), T = this.t; b.mirarA = db < 3.4 ? 'milo' : null; b.p.jadeo += ((b.p.vel > 1.2 || b.reposa ? 1 : 0) - b.p.jadeo) * dt * 2; b.p.mastica = 0;
    switch (h.paso) {
      case 'j-dormido': h.objetivo('Despierta a tu hermano'); if (T > 1 && this.una('a')) h.di('Ve saliendo, mi amor. ¡Y despierta a ese dormilón!', 3.6); if (db < 2.2) h.pista('Ladra con [ladrar]'); else h.pista(T > 6 ? 'Duerme junto a la casita azul, a la derecha' : ''); break;
      case 'j-despierta':
        if (this.una('a')) { h.pista(''); h.objetivo(''); b.postura({ q: { agachar: 1 } }); b.p.duerme = false; b.p.alegria = .35; this.son.exito(); }
        if (T > 1.1 && this.una('b')) { b.postura(); b.p.sacudir(); b.p.alegria = .7; }
        if (T > 2.2 && this.una('c')) { b.ladra(); }
        if (T > 2.9 && this.una('d')) { const v = V(b.pos.x - m.pos.x, 0, b.pos.z - m.pos.z).normalize(); b.encara = m.pos; b.ir([m.pos.clone().addScaledVector(v, 1.0)], .8, () => { b.postura({ q: { abajo: 1 } }); this.huele = T; this.son.olfateo(); }); }
        if (T > 5.4 && this.una('e')) { b.postura(); b.p.alegria = 1; h.di('¡Es tu hermano! Hoy no mueve la cola: mueve el cuerpo entero.', 3.8, 'Milo'); }
        if (T > 8.4) this.ir('j-reverencia'); break;
      case 'j-reverencia': {
        b.encara = m.pos; b.postura({ juego: 1 }); h.objetivo('Contesta a tu hermano'); const ok = [db < 2.1 && this.ve(b.pos, 1), m.quiere.agachar, m.quiereJuego || m.quiere.pata];
        h.senal(dt, ok, m.Rv > .8, .55, () => { h.truco('Invitar a jugar', 1); h.senalFin(); if (h.control.alternar) h.control.fijo.agachar = h.control.fijo.pata = 0; m.quiereJuego = 0; h.meta = Math.max(h.meta, .5); this.vueltas = 0; this.ir('j-corre'); });
        if (h.paso === 'j-reverencia') h.pista(db > 2.1 ? 'Ponte frente a tu hermano' : T < 5 ? 'Imita su postura: escucha el clic' : 'Baja el pecho y mueve las patas: [agachar] y [pata]'); break; }
      case 'j-corre': {
        if (this.una('a')) { b.postura(); b.encara = null; b.ladra(); this.son.capa = 3; this.i = 0; this.va(V(...[this.puntos[0][0], 0, this.puntos[0][1]]), 2.3); }
        h.objetivo(`¡Atrápalo! ${this.vueltas} de 4`); h.pista(T < 6 ? (h.control.tactil ? 'Lleva la palanca al tope para correr' : 'Corre: mantén pulsado Mayús') : ''); if (!b.ruta.length && !b.p.quiereJuego) { b.encara = m.pos; b.postura({ juego: 1 }); } if (b.ruta.length) b.velMax = db > 4 ? 1.1 : 2.25;
        if (db < 1.05 && T > 1 && (this.ultimo || 0) < t - .9) { this.ultimo = t; this.vueltas++; this.son.clic(Math.min(3, this.vueltas)); b.ladra(); if (this.vueltas >= 4) { b.para(); this.ir('j-risa'); break; } this.i = (this.i + 1) % 5; b.encara = null; this.va(V(this.puntos[this.i][0], 0, this.puntos[this.i][1]), 2.4); } break; }
      case 'j-risa':
        if (this.una('a')) { h.objetivo(''); h.pista(''); b.encara = null; b.postura({ panza: 1 }); this.son.exito(); h.truco('Invitar a jugar', 2); } if (T > 1 && this.una('b')) h.di('¡Ay, qué par de locos! Me hacen reír desde la ventana.', 3.4);
        if (T > 4.8 && this.una('c')) { b.postura(); b.p.sacudir(); } if (T > 6 && this.una('d')) { this.son.capa = 1; b.p.alegria = .2; h.di('Oye, ¿y su cuerda azul? Desde que la perdió anda triste.', 3.6); b.postura({ sentado: 1 }); } if (T > 9.6) { this.ir('j-busca'); } break;
      case 'j-busca': {
        h.objetivo('Encuentra la cuerda de tu hermano'); h.rutaActiva = this.rutaOlor; h.colorOlor = [.25, .62, 1];
        const pas = m.pos.z > 10.75; if (this.una('a')) { b.postura(); this.va(V(this.boca.x + .95, 0, 9.45), 1.0, () => { b.encara = V(this.boca.x, 0, 11); b.postura({ q: { abajo: 1 } }); }); }
        const cerca = this.d(this.boca) < 1.1; if (cerca && !pas && this.una('b') ) h.di('Él no cabe por ahí. Pero alguien largo y bajito, sí…', 3.4);
        h.pista(pas ? '' : cerca ? 'Pasa por debajo del seto: [agachar] y avanza' : m.N < .4 ? 'Busca el rastro azul con [abajo]' : ''); if (m.pos.z > 10.1 && m.pos.z < 10.6 && m.bajo) { this.tr = (this.tr || 0) - dt; if (this.tr < 0) { this.tr = .35; this.son.roce(m.pos, 1.3); } }
        if (pas) { h.truco('Reptar', 1); if (h.control.alternar) h.control.fijo.agachar = 0; this.ir('j-cava'); } break; }
      case 'j-cava': {
        h.rutaActiva = this.rutaOlor; h.objetivo('Hay algo enterrado detrás del seto'); const M = this.mont, dm = this.d(M); h.pista(dm > .95 ? (T > 5 ? 'Sigue el rastro hasta el montón de tierra' : '') : !this.ve(M, 1.1) ? 'Mira hacia el montón de tierra' : this.mont.k > .02 ? '¡Sigue, ya se asoma algo!' : 'Excava: [abajo] y [pata] a la vez'); h.senalVer(dm < .95); h.senalPon([this.mont.k > .05, this.mont.k > .40, this.mont.k > .75]); break; }
      case 'j-vuelve': {
        if (this.una('a')) { h.objetivo('Llévale la cuerda a tu hermano'); b.postura({ sentado: 1 }); b.p.alegria = .6; } if (m.llevando !== 'cuerda') { h.pista('Recoge la cuerda: acércale el hocico'); this.recoge(); break; } h.pista(m.pos.z > 10.7 ? 'Vuelve por el túnel con [agachar]' : ''); if (m.pos.z < 9.9 && this.una('b')) { b.postura(); b.p.alegria = 1; b.ladra(); b.encara = m.pos; }
        if (m.pos.z < 9.9 && db < 1.55) this.ir('j-tira'); break; }
      case 'j-tira': this.tirar(dt, t); break;
      case 'j-tumba':
        if (this.una('a')) { m.quierePanza = 1; b.postura({ panza: 1 }); this.son.exito(); h.objetivo(''); h.pista(''); h.truco('Jugar en equipo', 1); const c = j.cuerda; c.position.set((m.pos.x + b.pos.x) / 2, .03, (m.pos.z + b.pos.z) / 2); } if (T > 3.2 && this.una('b')) { m.quierePanza = 0; b.postura(); m.sacudir(); b.p.sacudir(); } if (T > 4.3 && this.una('c')) h.di('¡Eso, así los quiero ver! Ay, pero este jardín está tan seco…', 3.6); if (T > 8 && this.una('d')) h.di('La llave del agua está detrás de la carretilla, junto a la pared.', 3.8); if (T > 9.5) { h.bloqueo = false; this.ir('j-empuja'); } break;
      case 'j-empuja': {
        const k = j.carretilla.position, d = this.d(k); h.objetivo('Aparta la carretilla para abrir el agua'); if (this.una('a')) { b.para(); b.encara = null; } if (!this.moviendo) { if (db > 1.9 && !b.ruta.length && d > 2.2) this.va(m.pos.clone().addScaledVector(V(b.pos.x - m.pos.x, 0, b.pos.z - m.pos.z).normalize(), 1.1), Math.min(2, .7 + db * .35)); h.pista(d < 2.6 ? 'Pesa demasiado para ti. Pide ayuda: [ladrar]' : 'La carretilla está junto a la pared de la casa'); }
        else if (this.moviendo === 1) { h.pista('¡Ahí viene!'); if ((this.tv += dt) > 5) { this.tv = 0; b.para(); b.pos.set(this.lado.x, 0, this.lado.z); b.p.rumbo = -Math.PI / 2; this.empuja(); } }
        else if (this.moviendo === 3) { h.pista('Sal de la esquina para que pueda empujar'); if (!this.enEsquina()) this.empuja(); }
        else if (this.enEsquina() && this.tm < .95) { h.pista('Sal de la esquina para que pueda empujar'); b.p.vel = 0; } else { this.tm += dt; h.pista(''); const v = .62 * Math.sin(Math.PI * Math.min(1, this.tm / .95)); if (this.tm < .95) { k.x -= v * dt; b.pos.x -= v * dt; b.p.vel = v; b.p.rumbo += angulo(-Math.PI / 2 - b.p.rumbo) * dt * 8; } j.cCarretilla.x = k.x; if (this.tm > 1.15) { this.moviendo = 0; this.ladridos++; if (this.ladridos >= 3) { h.truco('Jugar en equipo', 2); b.encara = m.pos; b.ir([V(k.x + 2.1, 0, k.z + .9)], .8, () => b.postura({ sentado: 1 })); this.ir('j-llave'); } else h.pista(this.ladridos === 1 ? '¡Se mueve! Ladra otra vez' : '¡Ya casi! Una vez más'); this.espera = 1; } } break; }
      case 'j-llave': { const l = V(j.d.llave[0], 0, j.d.llave[1]), d = this.d(l); h.objetivo('Abre la llave del agua'); h.pista(d < 1.0 ? 'Gira la llave roja con [pata]' : 'Acércate a la llave roja de la pared'); if (d < .85 && this.ve(l, 1) && m.Pt > .8) { this.g = (this.g || 0) + dt; if (this.una('c')) this.son.chirrido(); j.volante.rotation.z += dt * 5; if (this.g > .8) { h.truco('Dar la pata', 2); this.ir('j-florece'); } } break; }
      case 'j-florece':
        if (this.una('a')) { h.objetivo(''); h.pista(''); this.ondaT = 0; } if (T > .7 && this.una('b')) { j.abreAgua(); this.son.brote(); this.son.capa = 5; h.meta = 1; b.p.alegria = 1; b.ladra(); } if (T > 3.4 && this.una('c')) h.di('¡Miren cuántas flores! Hacía años que no se veía así.', 3.6); if (T > 7.2 && this.una('d')) h.di('Quietos los dos junto a la fuente… ¡que les tomo una foto!', 3.6); if (T > 8.5) this.ir('j-foto'); break;
      case 'j-foto': {
        const s = this.sitio; if (this.sienta && T > this.sienta) { this.sienta = 0; b.postura({ sentado: 1 }); } if (this.una('a')) { b.encara = null; this.va(V(s.x + .55, 0, s.z), 1.3, () => { b.encara = V(s.x + .55, 0, s.z - 4); this.sienta = this.t + .7; }); } h.objetivo('Siéntate junto a tu hermano para la foto'); const d = this.d(V(s.x - .30, 0, s.z)), cam = V(s.x, 0, s.z - 4), listo = d < .95 && db < 1.6 && m.S > .85; h.pista(d > .95 ? 'Ve frente a la fuente, a su lado' : m.S < .5 ? 'Siéntate: [agachar] y [arriba]' : ''); if (listo && b.p.S > .8) { this.fq = (this.fq || 0) + dt; if (this.fq > .7) { h.pista(''); h.tomaFoto(); h.terminado = true; h.alGuardar?.(); h.trucos['Sentarse y mirar'] = 3; h.objetivo(''); this.ir('j-fin'); } } else this.fq = 0; void cam; if (d < 1.1 && m.S > .3) { m.rumbo += angulo(Math.PI - m.rumbo) * dt * 3; m.pos.x += (s.x - .30 - m.pos.x) * dt * 2; m.pos.z += (s.z - m.pos.z) * dt * 2; } break; }
      case 'j-fin': if (T > 1.6 && this.una('a')) h.alTerminar(); if (T > 3 && this.una('b')) { b.postura(); b.encara = null; } if (T > 3) { const n = 10 - h.nGalletas; if (this.una('s')) { j.abreSalida = 1; this.son.chirrido(); h.di('¿Vamos al parque? El portón azul ya está abierto.', 3.8); } h.objetivo(n ? `Ve al portón azul, o busca ${n} ${n > 1 ? 'galletas' : 'galleta'}` : 'Ve al parque por el portón azul'); const e = j.montones.find(M => !M.listo && this.d(M) < .95); h.pista(this.enSalida() ? 'Ladra para salir al parque: [ladrar]' : e ? 'Huele a galleta enterrada. Excava: [abajo] y [pata]' : n && T < 16 ? 'Baja el hocico con [abajo]: el olor dorado te guía' : ''); } if (T > 6 && !b.ruta.length && (this.pas || 0) < t) { this.pas = t + 5 + Math.random() * 5; const p = this.puntos[Math.random() * 5 | 0]; b.postura(Math.random() < .3 ? { sentado: 1 } : {}); if (Math.random() < .75) this.va(db < 4 && Math.random() < .5 ? m.pos.clone().add(V(.9, 0, .5)) : V(p[0], 0, p[1]), .9); } break;
    }
    // excavar funciona en cualquier montón
    const cava = m.quiere.abajo && m.quiere.pata && m.vel < .1; m.quiereCavar = cava ? 1 : 0; if (cava) { this.tc = (this.tc || 0) - dt; const p = m.boca; for (const M of j.montones) if (!M.listo && this.d(M) < .95 && this.ve(M, 1.1) && (M !== this.mont || h.paso === 'j-cava')) { M.k = Math.min(1, M.k + dt / 2.6); if (this.tc < 0) { j.tierra(M.x, .10, M.z, m.rumbo); this.son.cavar(m.pos); const q = Math.floor(M.k * 4); if (q !== M.q) { M.q = q; this.son.clic(q); } } if (M.k >= 1) { M.listo = true; if (!h.trucos.Excavar || h.trucos.Excavar < 3) h.truco('Excavar', (h.trucos.Excavar || 0) + 1); if (M.que === 'cuerda') { j.cuerda.visible = true; j.cuerda.position.set(M.x, .08, M.z); j.cuerda.rotation.set(0, .6, .2); h.rutaActiva = null; h.senalFin(); if (h.control.alternar) h.control.fijo.abajo = h.control.fijo.pata = 0; this.ir('j-vuelve'); this.son.exito(); } else { const dx = m.pos.x - M.x, dz = m.pos.z - M.z, l = Math.hypot(dx, dz) || 1; j.suelta(M.x + dx / l * .26, M.z + dz / l * .26, M.id); } } } if (this.tc < 0) this.tc = .13; void p; }
    if (m.llevando === 'cuerda') { const c = j.cuerda; c.position.copy(m.punto('head', 0, -.045, .10)); c.rotation.set(0, m.rumbo, Math.sin(t * 9) * m.vel * .06); }
    b.actualizar(dt, t, m);
  }
  recoge() { const c = this.j.cuerda.position, m = this.m; if (this.h.paso === 'j-vuelve' && this.t > .7 && Math.min(this.d(c, m.boca), this.d(c, V(m.pos.x + Math.sin(m.rumbo) * .3, 0, m.pos.z + Math.cos(m.rumbo) * .3))) < .20) { m.llevando = 'cuerda'; this.son.clic(2); } }
  tirar(dt, t) { // vaivén: él tira y afloja; tú tiras cuando afloja
    const h = this.h, m = this.m, b = this.b, c = this.j.cuerda; if (this.una('a')) { h.bloqueo = true; b.para(); b.encara = null; this.v = 0; this.eje = Math.atan2(b.pos.x - m.pos.x, b.pos.z - m.pos.z); this.cen = m.pos.clone().add(b.pos).multiplyScalar(.5); this.cen.z = Math.min(this.cen.z, 9.0); this.gan = 0; m.llevando = null; h.objetivo('Tira de la cuerda con tu hermano'); h.senalVer(1); }
    const ci = this.t % 2.5, floja = ci > 1.35, empuja = Math.hypot(h.control.x, h.control.y) > .3 || m.quiere.agachar; if (floja && !this.fl) this.son.clic(1); if (!floja && this.fl !== 0) { this.son.grunido(b.pos); } this.fl = floja ? 1 : 0; h.senalPon([floja, floja && empuja, this.gan > .5]); h.pista(floja ? '¡Ahora! Tira con [mover]' : 'Aguanta… espera a que afloje');
    this.gan += dt * (floja ? (empuja ? .30 : .035) : 0); const meta = (this.gan - .5) * .5 + (floja ? 0 : -.10) + Math.sin(t * 17) * (floja ? .004 : .014); this.v += (meta - this.v) * dt * 5; const s = Math.sin(this.eje), k = Math.cos(this.eje), ps = (o, d) => { o.pos.x += (this.cen.x - s * d - o.pos.x) * dt * 7; o.pos.z += (this.cen.z - k * d - o.pos.z) * dt * 7; };
    ps(m, .60 + this.v); ps(b.p, -.86 + this.v); m.rumbo += angulo(this.eje - m.rumbo) * dt * 8; b.p.rumbo += angulo(this.eje + Math.PI - b.p.rumbo) * dt * 8; b.p.vel = m.vel = 0; b.p.quiere.abajo = 0; b.p.quiere.agachar = 0; b.postura({ juego: 1 }); m.quiereJuego = 1; b.p.alegria = m.alegria = 1; b.p.mastica = .1;
    const A = m.punto('head', 0, -.045, .115), B = b.p.punto('head', 0, -.05, .16); c.position.copy(A).add(B).multiplyScalar(.5); const D = B.clone().sub(A), L = D.length(); c.quaternion.setFromUnitVectors(V(1, 0, 0), D.normalize()); c.scale.x = Math.max(.7, Math.min(1.7, L / .44)); if (this.gan >= 1) { c.scale.x = 1; m.quiereJuego = 0; h.senalFin(); this.ir('j-tumba'); }
  }
  // deja el jardín como queda al terminar el capítulo
  alFinal() { const j = this.j, h = this.h, b = this.b; this.ir('j-fin'); this.t = 9; this.hecho = { a: 1, b: 1 }; j.abreAgua(); j.onda = 12; j.montones[0].k = 1; j.montones[0].listo = true; j.carretilla.position.x -= 1.18; j.cCarretilla.x = j.carretilla.position.x; j.cuerda.visible = true; j.cuerda.position.set(2.4, .03, 5.2); b.postura(); b.p.alegria = 1; h.trucos = { 'Sentarse y mirar': 3, Rastrear: 2, 'Dar la pata': 2, 'Invitar a jugar': 2, Reptar: 1, Excavar: 1, 'Jugar en equipo': 2 }; h.son.capa = 5; h.rutaActiva = null; }
  toma() { // encuadres para dos
    const p = this.h.paso, b = this.b.pos, m = this.m.pos, s = this.sitio; if (/j-(despierta|reverencia|risa)/.test(p) && this.d(b) < 3) return { con: b, y: .30, D: 2.3, lado: 1.35 }; if (/j-(tira|tumba)/.test(p)) return { con: b, y: .28, D: 2.25, lado: 1.5 }; if (p === 'j-foto' && this.d(s) < 1.9) return { fijo: V(s.x + .12, .42, s.z - 2.22), ve: V(s.x + .12, .44, s.z) }; if (p === 'j-fin' && this.t < 3.2) return { fijo: V(s.x + .12, .42, s.z - 2.22), ve: V(s.x + .12, .44, s.z) }; if (p === 'j-florece' && this.t > .7) return { fijo: V(this.f.x - 3.6, 1.15 + this.t * .07, this.f.z - 4.0 + this.t * .10), ve: V(this.f.x, .55, this.f.z) }; if (p === 'j-empuja' && this.moviendo) return { con: this.j.carretilla.position, y: .35, D: 2.7, lado: 1.2 }; void m; return null;
  }
}
