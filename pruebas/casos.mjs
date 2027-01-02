// Revisa diez años de casos: una sola respuesta, ninguna pista de sobra, y que no se repitan seguido. node casos.mjs
import { casoDelDia, valido, diaN, HISTORIAS, nivelDe } from '../src/casos.js';
const a = diaN(new Date(2027, 0, 1)); let mal = 0, mismo = 0, hist = 0, dis = new Set(); const cu = {}, ni = {};
for (let i = 0; i < 3650; i++) { const c = casoDelDia(a + i), p = casoDelDia(a + i - 1); if (!valido(c)) { mal++; if (mal < 4) console.log('MAL', JSON.stringify(c)); } if (c.culpable === p.culpable) mismo++; if (c.historia === p.historia) hist++; cu[c.culpable] = (cu[c.culpable] || 0) + 1; ni[c.nivel] = (ni[c.nivel] || 0) + 1; if (i < 365) dis.add(JSON.stringify({ ...c, n: 0 })); }
console.log({ dias: 3650, mal, culpableSeguido: mismo, mismaTravesuraSeguida: hist, culpables: cu, niveles: ni, distintosEnUnAnio: dis.size });
for (let i = 0; i < 8; i++) { const c = casoDelDia(a + i); console.log(i + 1, 'ene', 'nivel', c.nivel, c.historia, c.culpable, c.recuerdos.map(r => r.quien + (r.viejo ? '*' : '') + '@' + r.sitio + ':' + r.acto).join(' '), '| miente:', c.dice[c.culpable].sitio, c.dice[c.culpable].acto); }
process.exit(mal ? 1 : 0);
