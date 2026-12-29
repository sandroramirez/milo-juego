import * as THREE from 'three';
import { GLTFLoader } from '../lib/GLTFLoader.js';
import { Milo, angulo } from './milo.js';
import { vestir } from './pelaje.js';
import { Mundo, U } from './mundo.js';
import { Historia } from './historia.js';
import { Control, NOMBRES, tecla } from './control.js';
import { Sonido } from './sonido.js';
const $ = id => document.getElementById(id), V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), lerp = (a, b, t) => a + (b - a) * t, hacia = (v, m, k, dt) => lerp(v, m, 1 - Math.exp(-k * dt)), clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const A = 'assets/', movil = matchMedia('(pointer:coarse)').matches, calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;

// carga con avance real
const PESO = JSON.parse($('pesos').textContent), total = Object.values(PESO).reduce((a, b) => a + b, 0); const bajado = {};
async function baja(n) { const r = await fetch(A + n); if (!r.ok) throw new Error(`${n}: ${r.status}`); const lector = r.body?.getReader(); if (!lector) return r.arrayBuffer(); const p = []; let k = 0; for (;;) { const { done, value } = await lector.read(); if (done) break; p.push(value); k += value.length; bajado[n] = k; const t = Math.min(1, Object.values(bajado).reduce((a, b) => a + b, 0) / total); $('barra').style.transform = `scaleX(${t})`; $('carga').firstElementChild.textContent = `Cargando la casa… ${Math.round(t * 100)} %`; } const o = new Uint8Array(k); k = 0; for (const q of p) { o.set(q, k); k += q.length; } return o.buffer; }
const textura = async n => { const b = await baja(n), u = URL.createObjectURL(new Blob([b], { type: 'image/jpeg' })); const t = await new THREE.TextureLoader().loadAsync(u); URL.revokeObjectURL(u); return t; };

async function arranca() {
  const lienzo = $('juego'), R = new THREE.WebGLRenderer({ canvas: lienzo, antialias: true, powerPreference: 'high-performance' }); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; R.toneMapping = THREE.NeutralToneMapping; R.toneMappingExposure = 1;
  const E = new THREE.Scene(); E.background = new THREE.Color(0x20283a); const cam = new THREE.PerspectiveCamera(46, 1, .03, 30);
  const L = new GLTFLoader().register(p => { p.textureLoader = new THREE.TextureLoader(p.options.manager); return { name: 'imagenes_simples' }; }), glb = async n => L.parseAsync(await baja(n), '');
  const [gm, gc, datos, luza, luzb, afuera, puerta] = await Promise.all([glb('milo.glb'), glb('casa.glb'), fetch(A + 'casa.json').then(r => r.json()), textura('luz_apagada.jpg'), textura('luz_feliz.jpg'), textura('afuera.jpg'), textura('puerta.jpg')]);
  const mundo = new Mundo(E, gc, datos, { luza, luzb, afuera, puerta }), milo = new Milo(gm), pelo = vestir(gm.scene, { capas: 12 }); E.add(milo.grupo);
  // luces vivas: solo para Milo, la abuela y los objetos
  const sol = new THREE.DirectionalLight(0xffffff, 1), cielo = new THREE.HemisphereLight(0xffffff, 0x8a7a68, .5), relleno = new THREE.DirectionalLight(0xffffff, .5); E.add(relleno, relleno.target); sol.castShadow = true; sol.shadow.mapSize.set(1024, 1024); Object.assign(sol.shadow.camera, { left: -.75, right: .75, top: .75, bottom: -.75, near: .3, far: 5 }); sol.shadow.bias = -.0006; sol.shadow.normalBias = .004; sol.shadow.radius = 5; E.add(sol, sol.target, cielo);
  // reflejos tomados de la propia casa
  const pm = new THREE.PMREMGenerator(R), entorno = j => { mundo.luz(j); milo.grupo.visible = false; const cr = new THREE.WebGLCubeRenderTarget(128, { type: THREE.HalfFloatType }), cc = new THREE.CubeCamera(.05, 20, cr); cc.position.set(-.3, .75, .4); const tm = R.toneMapping; R.toneMapping = THREE.NoToneMapping; cc.update(R, E); R.toneMapping = tm; const t = pm.fromCubemap(cr.texture).texture; cr.dispose(); milo.grupo.visible = true; return t; };
  const envA = entorno(0), envB = entorno(1); mundo.luz(0); E.environment = envA;
  const ctl = new Control(lienzo), son = new Sonido(); milo.pos.set(datos.cama[0] - .55, 0, datos.cama[1]); milo.rumbo = -Math.PI / 2 - .25; milo.alPisar = v => son.pata(v);
  const his = new Historia({ milo, mundo, son, control: ctl, camara: cam, escena: E }); his.x0 = milo.pos.x; his.z0 = milo.pos.z;
  his.objetivo('');

  let jugando = false, pausa = false, yaw = milo.rumbo + .5, pit = .20, dCam = 1.25, dReal = 1.25, t = 0, foco = milo.pos.clone().setY(.2), velX = 0, velZ = 0, calidad = 1, media = 16, cuadros = 0, inicio = 0; const camP = V(), aux = V(), aux2 = V();
  const ajusta = () => { const w = innerWidth, h = innerHeight; R.setPixelRatio(Math.min(devicePixelRatio, movil ? 1.6 : 2) * calidad); R.setSize(w, h, false); cam.aspect = w / h; cam.fov = w < h ? 58 : 46; cam.setViewOffset(w, h, 0, h * (w < h ? .11 : .02), w, h); cam.updateProjectionMatrix(); his.mOl.uniforms.px.value = h / 900 * R.getPixelRatio(); }; addEventListener('resize', ajusta); ajusta(); if (movil) pelo.capas(7);
  const e1 = {}, e2 = {};
  function mueve(dt) {
    const c = ctl.leer(); Object.assign(milo.quiere, c.post); const fuerza = Math.min(1, Math.hypot(c.x, c.y)); if (milo.quiere.agachar && milo.quiere.arriba && fuerza > .2) milo.quiere.arriba = 0;
    camara.dx = ctl.camX; yaw -= ctl.camX; pit = clamp(pit + ctl.camY, -.02, .85); ctl.camX = ctl.camY = 0;
    const lento = Math.max(milo.C, milo.N * .85), vmax = lerp(c.corre ? 1.95 : .85, .50, lento), objetivo = fuerza > .12 && milo.S < .4 ? vmax * fuerza : 0; milo.vel = hacia(milo.vel, objetivo, objetivo > milo.vel ? 9 : 12, dt); if (milo.vel < .004) milo.vel = 0;
    if (fuerza > .12 && milo.S < .4) { const deseo = yaw + Math.atan2(-c.x, c.y), d = angulo(deseo - milo.rumbo), g = clamp(d * 9, -5.2, 5.2) * (milo.vel > 1.3 ? .75 : 1); milo.giro = hacia(milo.giro, g, 14, dt); if (Math.abs(d) > 1.6) milo.vel *= Math.exp(-6 * dt); } else milo.giro = hacia(milo.giro, 0, 14, dt);
    milo.rumbo += milo.giro * dt; const s = Math.sin(milo.rumbo), k = Math.cos(milo.rumbo), ag = milo.C > .55 || milo.forzado; milo.pos.x += s * milo.vel * dt; milo.pos.z += k * milo.vel * dt;
    // cuerpo largo: cabeza, pecho y cadera chocan por separado
    let bajo = false; for (let i = 0; i < 2; i++) for (const [f, r] of [[.30, .055], [.13, .085], [-.16, .080]]) { const e = mundo.choque(milo.pos.x + s * f, milo.pos.z + k * f, r, .30, ag, e1); bajo ||= e.bajo; if (e.x || e.z) { milo.pos.x += e.x; milo.pos.z += e.z; const giro = (e.x * k - e.z * s) * f * 14; milo.rumbo += clamp(giro, -.05, .05); if (f > .2) milo.vel *= Math.exp(-5 * dt); } } milo.forzado = bajo && ag; milo.bajo = bajo;
    if (milo.pos.z > 2.4) milo.pos.z = Math.min(milo.pos.z, 4.6);
  }
  function camara(dt) {
    if (!jugando) { const a = t * (calmo ? 0 : .10) + .5; foco.lerp(aux.copy(milo.pos).setY(.21), .1); const vert = innerWidth < innerHeight, d = vert ? 1.45 : 1.02; const y = milo.rumbo + Math.sin(a) * .55 + .35; camP.set(foco.x + Math.sin(y) * d, .30, foco.z + Math.cos(y) * d); cam.position.copy(camP); if (vert) cam.lookAt(foco.x, foco.y - .02, foco.z); else { aux.set(Math.cos(y), 0, -Math.sin(y)).multiplyScalar(-.26); cam.lookAt(foco.x + aux.x, foco.y, foco.z + aux.z); } return; }
    if (milo.vel > .15 && performance.now() / 1000 - ctl.ultimoArrastre > 1.4) yaw += angulo(milo.rumbo - yaw) * (1 - Math.exp(-dt * 1.15 * Math.min(1, milo.vel) * (Math.abs(angulo(milo.rumbo - yaw)) > 2.5 ? .15 : 1)));
    const vert = innerWidth < innerHeight, bajoM = milo.bajo ? 1 : 0, dAb = his.dist(), fiesta = his.paso === 'fiesta' ? 1 : 0, cerca = !bajoM && dAb < 2.1 && (/sentar|atender|pedir|fiesta/.test(his.paso) || his.paso === 'llevar' && milo.llevando || his.paso === 'libre' && his.mano) ? 1 : 0;
    dCam = hacia(dCam, bajoM ? 1.0 : lerp(1.12, 1.5, clamp(milo.vel / 2, 0, 1)), 2.2, dt); const pp = bajoM ? Math.min(pit, .04) : pit; camara.p = hacia(camara.p ?? pp, pp, 6, dt);
    aux.set(milo.pos.x + Math.sin(milo.rumbo) * .06, lerp(.26, .15, Math.max(milo.C, bajoM)), milo.pos.z + Math.cos(milo.rumbo) * .06); foco.x = hacia(foco.x, aux.x, 11, dt); foco.y = hacia(foco.y, aux.y, 5, dt); foco.z = hacia(foco.z, aux.z, 11, dt);
    const cp = Math.cos(camara.p), dx = -Math.sin(yaw) * cp, dy = Math.sin(camara.p) + .03, dz = -Math.cos(yaw) * cp; let d = .16; for (; d < dCam; d += .04) { aux.set(foco.x + dx * d, foco.y + dy * d, foco.z + dz * d); if (mundo.tapa(aux)) break; } d = Math.max(.24, Math.min(dCam, d) - .05); dReal = d < dReal ? hacia(dReal, d, 22, dt) : hacia(dReal, d, 3, dt); cam.position.set(foco.x + dx * dReal, Math.max(.07, foco.y + dy * dReal), foco.z + dz * dReal); aux2.set(foco.x, foco.y + .05, foco.z);
    // junto a la abuela: encuadre fijo que muestra a los dos
    const kc = camara.k = hacia(camara.k ?? 0, cerca, 2.6, dt); camara.des = clamp((camara.des || 0) + (cerca ? camara.dx || 0 : 0), -.8, .5); if (!cerca) camara.des = 0;
    if (kc > .001) { const a = mundo.d.sillon[2] + 1.12 - camara.des, D = vert ? 2.75 : 2.35, m = kc * kc * (3 - 2 * kc); aux.set(mundo.silla.x + Math.sin(a) * D, vert ? .85 : .62, mundo.silla.z + Math.cos(a) * D); cam.position.lerp(aux, m); aux.lerpVectors(milo.pos, mundo.silla, .5).setY(vert ? .70 : .46); aux2.lerp(aux, m); if (cerca && kc > .6) yaw = Math.atan2(aux2.x - cam.position.x, aux2.z - cam.position.z); }
    camara.dx = 0; cam.lookAt(aux2);
  }
  function luces() {
    const j = his.alegria; mundo.luz(j); E.background.setRGB(lerp(.03, .16, j), lerp(.05, .30, j), lerp(.07, .08, j)); E.environment = j > .5 ? envB : envA; E.environmentIntensity = j > .5 ? lerp(.45, 1, (j - .5) * 2) : lerp(1.5, 2.4, j * 2); sol.color.setRGB(lerp(.72, 1, j), lerp(.82, .90, j), lerp(1, .74, j)); sol.intensity = lerp(.95, 2.1, j); cielo.color.setRGB(lerp(.66, 1, j), lerp(.76, .95, j), lerp(1, .88, j)); cielo.intensity = lerp(.42, .95, j); R.toneMappingExposure = lerp(1.75, 1.22, j);
    const p = milo.pos; sol.position.set(p.x - 1.5, 2.3, p.z - .55); sol.target.position.set(p.x, .1, p.z); relleno.intensity = lerp(.55, 1.15, j); relleno.position.copy(cam.position).add(aux.set(0, .5, 0)); relleno.target.position.set(p.x, .2, p.z);
    const S = U.uSombra.value; const q = (i, n, x, y, z, r) => { milo.punto(n, x, y, z, aux); S[i].set(aux.x, aux.y, aux.z, r); }; q(0, 'chest', 0, -.02, .02, .078); q(1, 'spine1', 0, -.01, .02, .072); q(2, 'head', 0, 0, .04, .04); q(3, 'fpawL', 0, -.018, .02, .023); q(4, 'fpawR', 0, -.018, .02, .023); q(5, 'hpawL', 0, -.008, .014, .023); q(6, 'hpawR', 0, -.008, .014, .023); U.uOlfato.value = milo.N;
  }
  const bot = [...document.querySelectorAll('[data-p]')]; let ant = performance.now();
  function paso(dt) { t += dt; if (jugando) mueve(dt); milo.actualizar(dt, t); mundo.actualizar(dt, t, milo, son); if (jugando) his.actualizar(dt, t); else his.pintaOlor(dt, 0); camara(dt); luces(); }
  function cuadro(ahora) {
    const ms = ahora - ant; ant = ahora; if (!pausa) paso(clamp(ms / 1000, .001, .05)); R.render(E, cam); for (const b of bot) b.classList.toggle('on', !!milo.quiere[b.dataset.p]);
    // calidad automática
    if (ms < 200) media = lerp(media, ms, .04); if (++cuadros % 90 === 0 && !window.__prueba) { if (media > 24 && calidad > .55) { calidad = Math.max(.55, calidad - .12); if (calidad < .8) pelo.capas(movil ? 4 : 7); ajusta(); } else if (media < 13 && calidad < 1) { calidad = Math.min(1, calidad + .06); ajusta(); } }
  }
  R.compile(E, cam); $('carga').hidden = true; $('jugar').hidden = false; $('jugar').focus?.(); if (!window.__prueba) R.setAnimationLoop(cuadro);

  // --- menús
  const abre = (id, si) => { $(id).hidden = !si; if (si) $(id).querySelector('button')?.focus(); };
  $('jugar').onclick = () => { son.iniciar(); document.body.classList.add('jugando'); $('portada').inert = true; jugando = true; ctl.activo = true; yaw = milo.rumbo; foco.y = .22; his.tp = 0; lienzo.focus(); milo.sacudir(); };
  const pausar = si => { pausa = si; ctl.activo = !si && jugando; ctl.soltar(); abre('ajustes', si); if (son.listo) si ? son.ctx.suspend() : son.ctx.resume(); if (!si) lienzo.focus(); };
  $('menu').onclick = () => pausar(true); $('seguir').onclick = () => pausar(false); addEventListener('keydown', e => { if (e.code === 'Escape' && jugando && !ctl.captura && $('final').hidden) pausar(!pausa); }); document.addEventListener('visibilitychange', () => { if (document.hidden && jugando && !pausa && $('final').hidden) pausar(true); });
  $('vol').oninput = e => son.volumen(e.target.value / 100); $('sens').oninput = e => ctl.sens = e.target.value / 100; $('alternar').checked = ctl.alternar; $('alternar').onchange = e => { ctl.alternar = e.target.checked; for (const k in ctl.fijo) ctl.fijo[k] = 0; rotulos(); };
  const rotulos = () => { document.querySelectorAll('[data-p] kbd').forEach(k => k.textContent = tecla(ctl.mapa[k.closest('[data-p]').dataset.p])); const L = $('teclas'); L.replaceChildren(...Object.keys(NOMBRES).map(k => { const b = document.createElement('button'); b.type = 'button'; const s = document.createElement('span'), q = document.createElement('kbd'); s.textContent = NOMBRES[k]; q.textContent = tecla(ctl.mapa[k]); b.append(s, q); b.onclick = () => { q.textContent = 'pulsa…'; ctl.captura = { k, fin: rotulos }; }; return b; })); }; rotulos();
  his.alTerminar = () => { pausa = true; ctl.activo = false; ctl.soltar(); $('f-galletas').textContent = his.nGalletas; $('f-trucos').textContent = Object.keys(his.trucos).length; abre('final', true); };
  $('otra').onclick = () => { $('final').hidden = true; pausa = false; ctl.activo = true; milo.pos.z = 2.2; milo.rumbo = Math.PI; yaw = Math.PI; lienzo.focus(); }; $('reiniciar').onclick = () => location.reload();
  window.__milo = { milo, mundo, his, ctl, paso, R, E, cam, render: () => R.render(E, cam), yaw: () => yaw, jugando: () => jugando, pon: (o) => { if (o.yaw !== undefined) yaw = o.yaw; if (o.pit !== undefined) pit = o.pit; }, pelo };
}
arranca().catch(e => { console.error(e); $('carga').firstElementChild.textContent = location.protocol === 'file:' ? 'Ábrelo desde GitHub Pages o un servidor local: el navegador bloquea archivos sueltos.' : 'No se pudo cargar el juego. Recarga la página para intentarlo de nuevo.'; });
