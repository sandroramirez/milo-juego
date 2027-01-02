// El libro de casos: qué toca cada día. Todo sale de la fecha, así que es igual para todos y no hace falta servidor.
// Cada caso se comprueba con resuelve(): una sola respuesta posible, y ninguna pista sobra.
const azar = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const baraja = (l, r) => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = r() * (i + 1) | 0; [l[i], l[j]] = [l[j], l[i]]; } return l; };
export const SOSPECHOSOS = ['tyrion', 'lucia', 'mateo', 'milo'], CULPABLES = ['tyrion', 'lucia', 'mateo'], NOMBRE = { tyrion: 'Tyrion', lucia: 'Lucía', mateo: 'Mateo', milo: 'Milo' };
// lo que alguien pudo estar haciendo. yo: lo dice; nota: va a la libreta; nadie: lo desmiente la abuela
export const ACTOS = {
  bailar: { yo: 'bailaba', nota: 'bailaba', nadie: 'bailó' }, saltar: { yo: 'saltaba como un canguro', nota: 'saltaba', nadie: 'saltó' }, pie: { yo: 'hacía equilibrio en un pie', nota: 'en un pie', nadie: 'hizo equilibrio' },
  sentado: { yo: 'sentado', nota: 'sentado', nadie: 'se sentó' }, echado: { yo: 'echado', nota: 'echado', nadie: 'se echó' }
};
const DE = { tyrion: ['sentado', 'echado'], lucia: ['bailar', 'saltar', 'pie'], mateo: ['bailar', 'saltar', 'pie'] };
export const MAPAS = {
  casa: { lugar: 'La casa', sitios: { mesa: ['junto a la mesa', 'la mesa'], alfombra: ['al borde de la alfombra', 'la alfombra'], sofa: ['delante del sofá', 'el sofá'] } },
  jardin: { lugar: 'El jardín', sitios: { arbol: ['bajo el árbol', 'el árbol'], seto: ['junto al seto', 'el seto'], puerta: ['frente a la puerta', 'la puerta'] } },
  parque: { lugar: 'El parque', sitios: { subebaja: ['junto al sube y baja', 'el sube y baja'], farol: ['al pie del farol', 'el farol'], estanque: ['a la orilla del estanque', 'el estanque'] } }
};
export const HISTORIAS = { media: { mapa: 'casa', titulo: 'La media perdida', obj: 'la media' }, sabana: { mapa: 'jardin', titulo: 'La sábana voladora', obj: 'la sábana' }, bolso: { mapa: 'casa', titulo: 'El bolso de la abuela', obj: 'el bolso' }, chocolate: { mapa: 'jardin', titulo: 'El chocolate gigante', obj: 'el chocolate' }, puerta: { mapa: 'jardin', titulo: 'La puerta abierta', obj: 'la llave' }, juguetes: { mapa: 'casa', titulo: 'Los juguetes escondidos', obj: 'la canasta' }, cometa: { mapa: 'parque', titulo: 'La cometa perdida', obj: 'la cometa' }, picnic: { mapa: 'parque', titulo: 'El picnic desaparecido', obj: 'el picnic' }, zapato: { mapa: 'casa', titulo: 'El zapato de la abuela', obj: 'el zapato' } };
// días contados en el calendario de quien juega: cambia a su medianoche
export const diaN = (d = new Date()) => Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
export const fechaDe = n => { const d = new Date(n * 864e5); return new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()); };
export const nivelDe = n => [3, 1, 1, 2, 2, 2, 3][fechaDe(n).getDay()]; // lunes fácil, fin de semana difícil
export const faltan = (d = new Date()) => { const m = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1); return Math.max(0, m - d); };
const PAREJAS = Object.keys(HISTORIAS).flatMap(h => CULPABLES.map(c => [h, c]));
// cada vuelta recorre todas las parejas travesura + culpable; el mismo culpable nunca sale dos días seguidos
const pega = l => l.reduce((p, x, i) => p + (i && l[i - 1][1] === x[1] ? 9 : 0) + (i && l[i - 1][0] === x[0] ? 1 : 0), 0);
const BASES = {};
function base(v) { // se arma eligiendo al azar entre las que no repiten culpable ni travesura con la anterior
  if (BASES[v]) return BASES[v]; const r = azar(v * 7919 + 17); let mejor, men = 99; for (let k = 0; k < 300 && men > 0; k++) { const q = baraja(PAREJAS, r), l = []; while (q.length) { const u = l.at(-1); let i = u ? q.findIndex(x => x[1] !== u[1] && x[0] !== u[0]) : 0; if (i < 0) i = q.findIndex(x => x[1] !== u[1]); l.push(q.splice(Math.max(0, i), 1)[0]); } const p = pega(l); if (p < men) { men = p; mejor = l; } } return BASES[v] = mejor;
}
function vuelta(v) { const l = base(v), u = base(v - 1).at(-1); if (l[0][1] !== u[1]) return l; let mejor = l, men = 99; for (let i = 1; i < l.length - 1; i++) { const q = [...l]; [q[0], q[i]] = [q[i], q[0]]; const p = pega(q) + (q[0][1] === u[1] ? 9 : 0); if (p < men) { men = p; mejor = q; } } return mejor; }
export function casoDelDia(n, nivel = nivelDe(n)) {
  const N = PAREJAS.length, [historia, culpable] = vuelta(Math.floor(n / N))[((n % N) + N) % N], r = azar(n * 2654435761 | 0), H = HISTORIAS[historia], S = baraja(Object.keys(MAPAS[H.mapa].sitios), r), ino = baraja(CULPABLES.filter(k => k !== culpable), r), dice = {};
  const acto = (q, no) => { const l = DE[q].filter(a => a !== no); return l[r() * l.length | 0]; };
  ino.forEach((q, i) => dice[q] = { sitio: S[i], acto: acto(q) });
  // de miércoles a viernes, el que miente dice estar donde sí había otro: hay que mirar de quién es el pedacito
  dice[culpable] = nivel === 2 ? { sitio: S[0], acto: acto(culpable, dice[ino[0]].acto) } : { sitio: S[2], acto: acto(culpable) };
  const rec = ino.map(q => ({ quien: q, ...dice[q] })); if (nivel === 3) rec.push({ quien: culpable, ...dice[culpable], viejo: true }); // un recuerdo de otro rato: el objeto no pasa
  return { n, historia, mapa: H.mapa, nivel, culpable, dice, recuerdos: baraja(rec, r) };
}
// lo que puede concluir quien juega con esas pistas
export function resuelve(c, alto = true, rec = c.recuerdos) { const q = new Set(SOSPECHOSOS); if (alto) q.delete('milo'); for (const p of rec) { if (p.viejo) continue; const de = CULPABLES.filter(k => c.dice[k].sitio === p.sitio && c.dice[k].acto === p.acto); if (de.length === 1) q.delete(de[0]); } return [...q]; }
export function valido(c) { const s = resuelve(c); if (s.length !== 1 || s[0] !== c.culpable || resuelve(c, false).length < 2) return false; const v = c.recuerdos.filter(p => !p.viejo); return v.every(p => resuelve(c, true, v.filter(x => x !== p)).length > 1); }
// --- lo que se guarda en este aparato
const LL = 'milo.casos';
export const libro = () => { try { return JSON.parse(localStorage.getItem(LL) || '{}'); } catch { return libro.m || {}; } };
export const apunta = (n, d) => { const l = libro(); if (!l[n]) l[n] = d; /* cuenta el primer intento */ libro.m = l; try { localStorage.setItem(LL, JSON.stringify(l)); } catch { } };
