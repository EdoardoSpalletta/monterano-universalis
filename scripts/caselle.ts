// Dalla mappa a lettere (mappa/confini.txt) alle caselle del gioco e a chi confina con chi. npm run caselle
import { TERRITORI } from '../src/core/dati.ts'; import { readFileSync, writeFileSync } from 'node:fs';
const righe = readFileSync('mappa/confini.txt', 'utf8').split('\n').filter(r => r && !r.startsWith('#')), chi = new Map<string, number>([['.', -1]]);
for (const r of righe.filter(r => r.includes(' = '))) { const [k, n] = r.split(' = '), i = TERRITORI.findIndex(t => t.nome === n); if (i < 0 || chi.has(k)) throw Error('nome sconosciuto o lettera doppia: ' + r); chi.set(k, i); }
const c = righe.filter(r => !r.includes(' = ')).map(r => [...r].map(k => { const i = chi.get(k); if (i === undefined) throw Error('lettera sconosciuta: ' + k); return i; })), M = c.length, N = c[0].length;
if (c.some(r => r.length !== N)) throw Error('righe di lunghezza diversa'); const at = (x: number, y: number) => c[y]?.[x] ?? -1, D = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const lati = TERRITORI.map(() => new Map<number, number>()), area = TERRITORI.map(() => 0), visto = new Set<number>(), pezzi = TERRITORI.map(() => 0);
for (let y = 0; y < M; y++) for (let x = 0; x < N; x++) {
  const a = at(x, y); if (a < 0) continue; area[a]++; for (const [p, q] of D) { const b = at(x + p, y + q); if (b >= 0 && b !== a) lati[a].set(b, (lati[a].get(b) ?? 0) + 1); }
  if (visto.has(y * N + x)) continue; pezzi[a]++; const l = [[x, y]]; visto.add(y * N + x); for (const [X, Y] of l) for (const [p, q] of D) if (at(X + p, Y + q) === a && !visto.has((Y + q) * N + X + p)) { visto.add((Y + q) * N + X + p); l.push([X + p, Y + q]); }
}
const male = TERRITORI.filter((_, i) => pezzi[i] !== 1).map(t => t.nome); if (male.length) throw Error('mancano o sono spezzati: ' + male);
const nome = (i: number) => TERRITORI[i].nome; console.log(TERRITORI.length, 'territori | contatti di un lato solo:', lati.flatMap((m, a) => [...m].filter(([b, n]) => a < b && n === 1).map(([b]) => nome(a) + '–' + nome(b))).join(', ') || 'nessuno', '| più piccoli:', area.map((a, i) => [a, nome(i)] as const).sort((a, b) => a[0] - b[0]).slice(0, 5).join(' '));
writeFileSync('src/core/caselle.json', '{"N":' + N + ',"M":' + M + ',"v":' + JSON.stringify(lati.map(m => [...m.keys()].sort((a, b) => a - b))) + ',"c":[\n' + c.map(r => JSON.stringify(r)).join(',\n') + '\n]}\n');
