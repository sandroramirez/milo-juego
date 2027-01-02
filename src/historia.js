// La primera tarde: la abuela no te ha visto, aprendes a sentarte, hueles la correa y la casa revive.
import * as THREE from 'three';
import { tecla } from './control.js';
import { angulo } from './milo.js';
import { Cara } from './gente.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), hacia = (v, m, k, dt) => v + (m - v) * (1 - Math.exp(-k * dt)), $ = id => document.getElementById(id);
export class Historia {
  constructor(m) {
    Object.assign(this, m); this.paso = 'inicio'; this.t = 0; this.tp = 0; this.alegria = 0; this.meta = 0; this.nGalletas = 0; this.senales = [0, 0, 0]; this.bien = 0; this.veces = 0; this.suelta = true; this.trucos = {}; this.cola = []; this.fin = false; this.olio = 0; this.halladas = new Set();
    const g = n => this.mundo.g.getObjectByName(n); this.ab = { cab: g('a_cabeza'), bra: g('a_brazo'), ant: g('a_antebrazo'), tel: g('a_telefono'), raiz: g('abuela') }; this.rostro = new Cara(this.ab.raiz); this.cara('seria');
    this.pose = { b: 0, a: 0, bz: 0, cy: 0, cp: .42 }; this.quiereP = { b: 0, a: 0, bz: 0 }; this.atiende = false; this.brillo = new THREE.PointLight(0x9cc4ff, .5, 1.1, 2); this.escena.add(this.brillo); this.ab.tel.updateWorldMatrix(true, false); this.ab.tel.localToWorld(this.brillo.position.set(0, .06, -.02));
    this.premio = new THREE.Mesh(this.mundo.gGalleta, this.mundo.mGalleta); this.premio.visible = false; this.ab.ant.add(this.premio); this.premio.position.set(-.036, .020, .278); this.vuelo = null;
    this.frente = this.mundo.silla.clone().addScaledVector(this.mundo.frente, 1.35);
    this.rastros = []; this.olores(); this.control.alLadrar = () => this.ladrar();
  }
  get milo() { return this.yo; }
  cara(q) { this.rostro.pone(q); }
  // --- textos en pantalla
  di(txt, seg = 3.6, quien = 'Abuela') { this.cola.push([txt, seg, quien]); } 
  objetivo(t) { const e = $('objetivo'); if (e.textContent === t) return; e.classList.remove('nuevo'); void e.offsetWidth; e.textContent = t; e.classList.toggle('nuevo', !!t); }
  pista(t) { const e = $('pista'); if (e.dataset.t === t) return; e.dataset.t = t || ''; e.replaceChildren(); (t || '').split(/(\[\w+\])/).forEach(p => { const m = p.match(/^\[(\w+)\]$/); if (m) { const k = document.createElement('kbd'); k.textContent = this.control.tactil ? { agachar: 'Agacharse', arriba: 'Arriba', abajo: 'Oler', pata: 'Pata', ladrar: 'Ladrar', cambiar: 'Cambiar', mover: 'la palanca' }[m[1]] : m[1] === 'mover' ? ['adelante', 'izquierda', 'atras', 'derecha'].map(q => tecla(this.control.mapa[q])).join(' ') : tecla(this.control.mapa[m[1]]); e.append(k); } else e.append(p); }); e.classList.toggle('on', !!t); }
  truco(nombre, nivel) { this.trucos[nombre] = nivel; $('t-nombre').textContent = nombre; $('t-nivel').textContent = ['', 'Lo entiendo', 'Me sale', 'Lo hago mío'][nivel]; const c = $('truco'); c.querySelectorAll('i').forEach((q, i) => q.classList.toggle('on', i < nivel)); c.classList.remove('on'); void c.offsetWidth; c.classList.add('on'); document.body.classList.add('carta'); clearTimeout(this.tCarta); this.tCarta = setTimeout(() => document.body.classList.remove('carta'), 3300); this.son.exito(); this.anuncia(`Truco: ${nombre}. ${$('t-nivel').textContent}.`); }
  // señales de huellas: suenan al acertar cada parte de una postura
  senalVer(si) { $('senales').classList.toggle('on', !!si); if (!si) this.senales = [0, 0, 0]; }
  senalPon(l) { l.forEach((v, i) => $('senales').children[i].classList.toggle('on', !!v)); }
  senal(dt, l, bien, aguanta, fin) { this.senalVer(1); const n = l.filter(Boolean).length; l.forEach((v, i) => { if (v && !this.senales[i] && l[0]) this.son.clic(n); }); this.senalPon(l); this.senales = l; this.bien = n === l.length && bien ? this.bien + dt : 0; if (this.bien > aguanta) { this.bien = 0; fin(); } }
  senalFin() { this.senalVer(0); }
  anuncia(t) { $('voz').textContent = t; }
  ir(p) { this.paso = p; this.tp = 0; }
  dist() { return Math.hypot(this.milo.pos.x - this.mundo.silla.x, this.milo.pos.z - this.mundo.silla.z); }
  mirandola() { const m = this.milo.pos, s = this.mundo.silla; return Math.abs(angulo(Math.atan2(s.x - m.x, s.z - m.z) - this.milo.rumbo)) < .85; }
  ladrar() {
    const M = this.milo; if (M.ladrido < .24) return; M.ladrar(); this.son.ladrido(1, null, M.c.k > 1); this.onda(); if (this.paso.startsWith('p-')) return this.cap3.alLadrar(); if (this.paso.startsWith('f-')) return this.fase.alLadrar(); if (M.llevando) { const c = M.llevando === 'cuerda' ? this.cap2.j.cuerda : this.mundo.correa; M.llevando = null; c.position.y = .002; c.rotation.set(0, M.rumbo, 0); const e = this.mundo.choque(c.position.x, c.position.z, .08, .05, true, {}); c.position.x += e.x; c.position.z += e.z; this.espera = .8; this.son.golpe(.7); }
    if (this.paso.startsWith('j-')) return this.cap2.alLadrar();
    if (this.paso === 'llamar') { if (this.dist() < 2.4) { this.ir('atender'); this.atiende = true; } else this.pista('Acércate más a la abuela y ladra con [ladrar]'); }
    else if (this.paso === 'libre' && this.dist() < 2.2 && Math.random() < .5) this.di(['¡Ja, ja! Sí, sí, ya te oí.', '¡Qué vozarrón para tan poca altura!', '¿Quién es el perro más guapo?'][Math.random() * 3 | 0], 2.4);
  }
  onda() { const e = $('onda'); const p = this.milo.boca.clone().project(this.camara); if (p.z > 1) return; e.style.left = (p.x * .5 + .5) * 100 + '%'; e.style.top = (-p.y * .5 + .5) * 100 + '%'; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); }
  lanza() { const a = this.premio.getWorldPosition(V()); const m = this.vuelo = { o: new THREE.Mesh(this.premio.geometry, this.premio.material), a, t: 0 }; m.o.castShadow = true; m.o.position.copy(a); this.escena.add(m.o); this.premio.visible = false; }
  come() { this.milo.mastica = .95; this.milo.siente('feliz', 2); this.son.crujido(); this.meta = Math.min(1, this.meta + .04); }
  // --- olores
  olores() {
    const N = this.nOl = 260, g = new THREE.BufferGeometry(); this.olP = new Float32Array(N * 3); this.olC = new Float32Array(N * 4); g.setAttribute('position', new THREE.BufferAttribute(this.olP, 3)); g.setAttribute('color', new THREE.BufferAttribute(this.olC, 4));
    this.mOl = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { k: { value: 0 }, px: { value: 1 } }, vertexShader: 'attribute vec4 color;varying vec4 c;uniform float px;void main(){c=color;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=px*(26.+30.*color.a)/max(.3,-p.z);}', fragmentShader: 'varying vec4 c;uniform float k;void main(){float d=length(gl_PointCoord-.5)*2.;float a=pow(max(0.,1.-d),1.7)*c.a*k;gl_FragColor=vec4(c.rgb*a*1.2,a);}' }); const p = new THREE.Points(g, this.mOl); p.frustumCulled = false; p.renderOrder = 5; this.escena.add(p); this.pOl = p;
    const c = this.mundo.correa.position; this.ruta = new THREE.CatmullRomCurve3([this.frente.clone().setY(.05), V(.15, .05, .35), V(.05, .05, -.75), V(-.45, .05, -1.45), V(-.85, .05, -1.85), c.clone().setY(.03)]);
  }
  olibles() { const G = this.mundo.galletas.filter(g => g.visible); if (this.cap2 && !this.enParque) for (const m of this.cap2.j.montones) if (!m.listo && m.que === 'galleta') G.push(m.o); return G; }
  pintaOlor(dt, N) {
    if (this.paso === 'f-fin' && this.fase && !this.fase.hall.has('primera') && !this.fase.esc) N = Math.max(N, .9); if (this.fase?.nMin) N = Math.max(N, this.fase.nMin); this.mOl.uniforms.k.value = N; if (N < .01) return; if (this.fase && this.paso.startsWith('f-')) { this.fase.olor(this.olP, this.olC, this.nOl, this.t); const ge = this.pOl.geometry; ge.attributes.position.needsUpdate = ge.attributes.color.needsUpdate = true; return; } const P = this.olP, C = this.olC, M = this.milo.pos, ruta = this.paso === 'oler' ? this.ruta : this.rutaActiva, cr = this.paso === 'oler' ? [1, .34, .30] : this.colorOlor || [.25, .62, 1], correa = !!ruta, nr = correa ? 150 : 0, p = V();
    for (let i = 0; i < this.nOl; i++) { let r, g, b, a; const h = (i * .61803) % 1, h2 = (i * .7548) % 1; if (i < nr) { const u = (h + this.t * .045) % 1; ruta.getPointAt(u, p); if (this.enParque) p.y = 0; p.x += Math.sin(this.t * 1.3 + i) * .05 + (h2 - .5) * .08; p.z += Math.cos(this.t * 1.1 + i * 2) * .05; p.y = .03 + .05 * h2 + .02 * Math.sin(this.t * 2 + i) + (this.enParque ? this.cap3.k.alt(p.x, p.z) : 0); [r, g, b] = cr; a = (.5 + .5 * Math.sin(i + this.t * 3)) * Math.min(1, u * 8) * .8 + .2; }
      else { const G = this.olibles(), q = G[i % G.length]; if (!q) { C[i * 4 + 3] = 0; continue; } const u = (h + this.t * .16) % 1, d = Math.hypot(M.x - q.position.x, M.z - q.position.z), L = Math.min(d * .75, 1.5), an = Math.atan2(M.x - q.position.x, M.z - q.position.z) + (h2 - .5) * .9; p.set(q.position.x + Math.sin(an) * L * u, .03 + u * .16 + .02 * Math.sin(i), q.position.z + Math.cos(an) * L * u); if (this.enParque) p.y += Math.max(this.cap3.k.alt(p.x, p.z), (q.position.y - .03) * (1 - u)); r = 1; g = .74; b = .26; a = (1 - u) * (d < 2.6 ? .8 : .22); }
      P[i * 3] = p.x; P[i * 3 + 1] = p.y; P[i * 3 + 2] = p.z; C[i * 4] = r; C[i * 4 + 1] = g; C[i * 4 + 2] = b; C[i * 4 + 3] = a; }
    const G = this.mOl; this.escena.children; const ge = this.escena.children.find(o => o.material === G).geometry; ge.attributes.position.needsUpdate = ge.attributes.color.needsUpdate = true;
  }
  actualizar(dt, t) {
    this.t = t; this.tp += dt; const M = this.milo, W = this.mundo, d = this.dist(), post = M.quiere, sentado = M.S > .82;
    // subtítulos
    if (this.hablando > 0) { this.hablando -= dt; if (this.hablando <= 0) $('dialogo').classList.remove('on'); } else if (this.cola.length) { const [x, s, q] = this.cola.shift(); $('d-texto').textContent = x; $('d-quien').textContent = q; $('dialogo').classList.add('on'); this.hablando = s; if (/Abuela|Lucía|Mateo/.test(q) && !x.includes('🎵')) this.son.voz(Math.min(13, 2 + x.length / 6 | 0), q === 'Lucía' ? 1.75 : q === 'Mateo' ? 1.5 : 1); }
    const enF = this.paso.startsWith('f-'), mirando = this.atiende && (d < 6 || enF); if (this.enParque) this.cap3.actualizar(dt, t); else this.cap2?.actualizar(dt, t);
    switch (this.paso) {
      case 'inicio': this.objetivo('Llama la atención de la abuela'); this.pista('Muévete con [mover]'); if (Math.hypot(M.pos.x - this.x0, M.pos.z - this.z0) > .7) { this.ir('llamar'); } break;
      case 'llamar': if (this.tp < .1) this.pista('Acércate a la abuela y ladra con [ladrar]'); break;
      case 'atender': if (this.tp > .1 && !this.dicho) { this.dicho = 1; this.pista(''); this.di('¿Milo? Uy, mi amor, no te había visto.', 3); this.di('A ver si te acuerdas… ¡siéntate!', 3); this.objetivo('Descubre qué te pide la abuela'); } if (this.tp > 3.4) { this.ir('sentar'); this.gesto(true); } break;
      case 'sentar': this.aprende(dt, d, post, sentado); break;
      case 'pedir': if (!this.dicho2) { this.dicho2 = 1; this.di('¡Qué mirada! Con esa cara, ¿quién te dice que no?', 3.4); this.di('Te sacaría a pasear, pero… ¿dónde dejé tu correa?', 3.8); } if (this.tp > 6.6) { this.ir('oler'); this.objetivo('Encuentra la correa por el olor'); this.meta = Math.max(this.meta, .22); this.son.capa = 1; } break;
      case 'oler': this.rastrea(dt); break;
      case 'llevar': if (!M.llevando) { this.pista('Recoge la correa: acércale el hocico'); this.recoger(); } else if (d < 1.75) { this.pista(this.control.tactil || this.tp > 5 ? 'Siéntate para entregarla: [agachar] y [arriba]' : 'Ya sabes cómo pedir las cosas…'); if (sentado && this.mirandola()) this.entrega(); } else this.pista(''); break;
      case 'fiesta': if (this.tp > 2.2 && !this.dicho3) { this.dicho3 = 1; this.di('¡Mi correa! ¡Encontraste tu correa, Milo!', 3.2); this.di('Ya basta de teléfono. ¡Nos vamos a pasear!', 3.4); } if (this.tp > 4.5 && !W.abre) { W.abre = true; this.son.puerta(); } if (this.tp > 8.5) { this.ir('libre'); this.objetivo('Sal al jardín cuando quieras'); this.di('Antes de salir… ¿me das la pata?', 3.4); this.mano = true; } break;
      case 'libre': this.pideP(dt, d, sentado); if (M.pos.z > 2.95 && this.cap2) { this.mano = false; this.capitulo(); } break;
    }
    // galletas escondidas
    for (const g of W.galletas) if (g.visible && Math.abs(g.position.y - M.pos.y - (g.userData.solo ? .55 : 0)) < .32 && !(g.userData.solo && M.c.k < 1.5) && Math.min(Math.hypot(g.position.x - M.boca.x, g.position.z - M.boca.z), Math.hypot(g.position.x - M.pos.x - Math.sin(M.rumbo) * .30 * (M.c.k > 1 ? 1.6 : 1), g.position.z - M.pos.z - Math.cos(M.rumbo) * .30 * (M.c.k > 1 ? 1.6 : 1))) < (M.c.k > 1 ? .26 : M.N > .4 || M.C > .4 ? .17 : .125)) this.gana(g);
    if (this.vuelo) { const q = this.vuelo; q.t += dt * 1.9; const u = Math.min(1, q.t); q.o.position.lerpVectors(q.a, M.boca, u); q.o.position.y += Math.sin(Math.PI * u) * .22; q.o.rotation.x += dt * 9; if (u >= 1) { this.escena.remove(q.o); this.vuelo = null; this.come(); } }
    // olfato
    this.olio -= dt; if (M.N > .6 && this.olio < 0) { this.olio = .62; this.son.olfateo(); } this.pintaOlor(dt, M.N);
    // abuela
    const p = this.pose, q = this.quiereP; const ra = this.rapidez = Math.min(5, (this.rapidez ?? 5) + dt * 4); /* al soltar, el brazo arranca despacio */ if (ra >= 5) this.quieta = false; p.b = hacia(p.b, q.b, ra, dt); p.a = hacia(p.a, q.a, ra, dt); p.bz = hacia(p.bz, q.bz, ra, dt); p.az = hacia(p.az || 0, q.az || 0, ra, dt); const vaiven = q.a < -.2 && !this.quieta ? Math.sin(t * 5) * .05 : 0; this.ab.bra.rotation.set(p.b, 0, p.bz); p.ay = hacia(p.ay || 0, q.a < -.9 ? q.ay || 0 : 0, 5, dt); this.ab.ant.rotation.set(p.a + vaiven, p.ay + (p.ay > .3 ? Math.sin(t * 9) * .16 : 0), p.az);
    let cy = 0, cp = .46 + Math.sin(t * .6) * .02; if (mirando) { const l = this.ab.raiz.worldToLocal(this.mirada ? this.mirada.clone() : M.punto('head', 0, 0, .04)); cy = Math.max(-1, Math.min(1, Math.atan2(l.x, l.z))); cp = Math.max(.05, Math.min(.62, Math.atan2(1.15 - l.y, Math.hypot(l.x, l.z)) * .75)); if (Math.hypot(l.x, l.z) < .3) cy = 0; } p.cy = hacia(p.cy, cy, 4, dt); p.cp = hacia(p.cp, cp, 4, dt); this.ab.cab.rotation.set(p.cp + (this.hablando > 0 ? Math.sin(t * 9) * .018 : 0), p.cy, this.alegria > .5 ? Math.sin(t * 1.7) * .04 : 0, 'YXZ'); if (!this.ab3) this.rostro.actualizar(dt, this.hablando > .25 && $('d-quien').textContent === 'Abuela');
    this.alegria = hacia(this.alegria, Math.max(this.meta, /^[jp]-/.test(this.paso) ? 1 : 0), this.paso === 'fiesta' ? .9 : 1.4, dt);
    M.alegria = Math.min(1, .28 + this.alegria * .8 + (mirando ? .18 : 0) + (M.mastica > 0 ? .4 : 0)); M.jadeo = hacia(M.jadeo, (this.alegria > .5 || M.vel > 1.4) && !M.llevando && M.mastica < 0 && M.N < .3 && M.ladrido > .5 ? 1 : 0, 3, dt);
    const br = this.cap2 && this.paso.startsWith('j-') && this.cap2.d(this.cap2.b.pos) < 3 && M.N < .3 ? this.cap2.b.p : null;
    M.mirar = br ? br.punto('head', 0, 0, .08, this._v ||= V()) : (enF ? M.pos.z < 2.4 && d < 2.2 && M.N < .3 : d < 2.6) && !/^[jp]-/.test(this.paso) && this.paso !== 'oler' && this.paso !== 'inicio' ? (this.premio.visible ? this.premio.getWorldPosition(this._v ||= V()) : this.ab.cab.getWorldPosition(this._v ||= V())) : null; M.ladeaM = this.hablando > 0 && d < 2.6 ? Math.sin(t * .8) > .2 ? .26 : -.20 : 0;
    if (this.brillo.intensity > 0) { this.ab.tel.updateWorldMatrix(true, false); this.ab.tel.localToWorld(this.brillo.position.set(0, .06, -.02)); }
    if (enF) this.fase.actualizar(dt, t);
    if (M.llevando === 'correa') { const c = W.correa; c.position.copy(M.punto('head', 0, -.052, .100)); c.rotation.set(.2, M.rumbo + 1.57, .15); }
  }
  capitulo() { this.ir('j-dormido'); this.cap2.t = 0; this.cap2.hecho = {}; this.objetivo(''); this.pista(''); this.son.tema = 'jardin'; this.son.capa = 1; if (!this.sinTitulo) this.titulo('Capítulo 2', 'El jardín'); this.alGuardar?.(); }
  titulo(n, t) { const e = $('capitulo'); e.firstElementChild.textContent = n; e.lastChild.textContent = t; e.classList.add('on'); setTimeout(() => e.classList.remove('on'), 3600); }
  get enParque() { return !!this.cap3 && this.paso.startsWith('p-'); }
  // retomar directamente en el jardín
  salta(final, solo) { const M = this.milo; this.alegria = this.meta = 1; this.trucos = { 'Sentarse y mirar': 2, Rastrear: 2 }; this.cara('feliz'); this.ab.tel.scale.setScalar(.001); this.brillo.intensity = 0; this.guardaCorrea(); this.gesto(false); this.atiende = true; this.mundo.abre = true; this.mundo.abierta = .99; if (solo) return; M.pos.set(1.7, 0, 3.3); M.rumbo = 0; this.capitulo(); if (final) this.cap2.alFinal(); }
  // galletas: contar, guardar y premiar
  gana(g) { g.visible = false; this.halladas.add(g.userData.id); this.come(); this.son.clic(1); this.cuenta(); const e = $('galletas'); e.classList.remove('nuevo'); void e.offsetWidth; e.classList.add('nuevo'); this.alGuardar?.(); if (this.nGalletas === 10) this.premioFinal(); else if (this.nGalletas === 5 && !this.enParque && !this.fase) this.di('¿Quién se comió las galletas de la visita?', 3); }
  cuenta() { this.nGalletas = [...this.halladas].filter(i => (i > 9) === !!this.ab3).length; $('n-galletas').textContent = this.nGalletas; }
  premioFinal() { if (this.ab3) { this.son.exito(); this.son.brote(); this.di('¡Las diez del parque! Esto merece uniforme de pilotos.', 3.6); setTimeout(() => { this.truco('Exploradores', 3); delete this.trucos.Exploradores; $('t-nivel').textContent = '10 de 10 en el parque'; this.alPremiar?.(); }, 1200); return; } this.premiado = true; this.son.exito(); this.son.brote(); this.di('¡Las diez galletas! Ustedes sí que son exploradores.', 3.4); this.di('Tomen, un pañuelo para cada uno. Los van a necesitar en el parque.', 4); setTimeout(() => { this.truco('Exploradores', 3); delete this.trucos.Exploradores; $('t-nivel').textContent = '10 de 10 galletas'; this.alPremiar?.(); }, 1200); }
  gesto(si) { if (si) { Object.assign(this.quiereP, { b: -.30, a: -.30, bz: .10 }); this.premio.visible = true; } else { Object.assign(this.quiereP, { b: 0, a: 0, bz: 0 }); this.premio.visible = false; } }
  aprende(dt, d, post, sentado) { // primer truco

    const s = [d < 1.95 && this.mirandola() ? 1 : 0, post.agachar, post.arriba], n = s[0] + s[1] + s[2], M = this.milo; if (!this.premio.visible && !this.vuelo && this.tp > 1.2) this.gesto(true);
    $('senales').classList.toggle('on', true); s.forEach((v, i) => { if (v && !this.senales[i] && s[0]) { this.son.clic(n); } $('senales').children[i].classList.toggle('on', !!v); }); this.senales = s;
    if (!sentado) this.suelta = true; if (n === 3 && sentado && this.suelta) this.bien += dt; else this.bien = 0;
    if (this.tp > (this.veces ? 7 : 2.5)) this.pista(d > 1.95 ? 'Ponte delante de la abuela' : !this.mirandola() ? 'Mira a la abuela' : this.veces && this.tp < 12 ? 'Otra vez, tú puedes' : this.tp < 7 ? 'Prueba posturas: escucha el clic' : 'Quieto, usa [agachar] y [arriba] a la vez'); else this.pista(this.veces ? 'Levántate y hazlo otra vez' : 'Prueba posturas: escucha el clic');
    if (this.bien > .65) { this.bien = 0; this.suelta = false; this.veces++; this.tp = 0; this.lanza(); this.gesto(false); this.meta = .10 * this.veces; this.truco('Sentarse y mirar', this.veces); if (this.control.alternar) { this.control.fijo.agachar = this.control.fijo.arriba = 0; } if (this.veces === 1) this.di('¡Muy bien! ¿Y otra vez?', 2.4); else { $('senales').classList.remove('on'); this.pista(''); this.objetivo(''); this.ir('pedir'); this.alPedirJardin?.(); } }
  }
  recoger() { const c = this.mundo.correa.position, M = this.milo; this.espera = (this.espera || 0) - .016; if (this.espera < 0 && Math.hypot(c.x - M.boca.x, c.z - M.boca.z) < .17 && M.boca.y < .24) { M.llevando = 'correa'; this.son.clic(2); return true; } return false; }
  rastrea(dt) {
    const M = this.milo, c = this.mundo.correa.position, d = Math.hypot(c.x - M.pos.x, c.z - M.pos.z); if (M.N > .7) { this.olfateado = (this.olfateado || 0) + dt; if (this.olfateado > 1.2 && !this.trucos.Rastrear) this.truco('Rastrear', 1); }
    this.pista(d < 1.15 && M.C < .5 ? 'Está ahí abajo: pasa agachado con [agachar]' : M.N < .4 ? 'Baja el hocico con [abajo] y sigue el rastro rojo' : ''); if (this.recoger()) { this.truco('Rastrear', 2); this.ir('llevar'); this.objetivo('Llévale la correa a la abuela'); this.meta = .34; this.son.capa = 2; M.sacudir(); if (this.control.alternar) this.control.fijo.abajo = 0; }
  }
  // entregada la correa, la abuela la guarda: ya no vuelve a mostrarse
  guardaCorrea() { const c = this.mundo.correa; c.visible = false; c.userData.v = false; }
  entrega() { const M = this.milo; M.llevando = null; this.guardaCorrea(); this.pista(''); this.objetivo(''); this.ir('fiesta'); this.meta = 1; this.son.capa = 4; this.truco('Sentarse y mirar', 3); this.cara('feliz'); this.ab.tel.scale.setScalar(.001); this.brillo.intensity = 0; Object.assign(this.quiereP, { b: -.2, a: -1.15, bz: .15, ay: .75 }); setTimeout(() => { if (!this.mano) Object.assign(this.quiereP, { b: 0, a: 0, bz: 0 }); }, 4200); }
  pideP(dt, d, sentado) {
    if (this.finMano && this.t > this.finMano) this.mano = false;
    const M = this.milo, listo = this.trucos['Dar la pata']; if (this.mano && !listo) { Object.assign(this.quiereP, { b: -.12, a: .42, bz: 0 }); if (d < 2) this.pista('Frente a la abuela, dale la pata con [pata]'); else this.pista(''); if (d < 1.75 && this.mirandola() && M.Pt > .85) { this.dp = (this.dp || 0) + dt; if (this.dp > .5) { this.truco('Dar la pata', 1); this.finMano = this.t + 3.2; this.di('¡Qué caballero! Sal tú primero, que yo busco mi sombrero.', 3); this.pista(''); this.come(); Object.assign(this.quiereP, { b: 0, a: 0, bz: 0 }); this.objetivo('Sal por la puerta hacia el jardín'); } } else this.dp = 0; }
  }
}
