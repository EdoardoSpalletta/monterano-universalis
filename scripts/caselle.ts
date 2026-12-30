// Dalla mappa disegnata a mano alle caselle da 16 pixel. Ingresso: mappa/gioco.json (caselle grezze + chi confina con chi).
// Corregge le caselle finché i confini disegnati sono identici a quelli delle regole. npm run caselle
import { TERRITORI } from '../src/core/dati.ts'; import D0 from '../mappa/gioco.json' with { type: 'json' }; import { writeFileSync } from 'node:fs';
const { N, M, nomi } = D0, D = [[1, 0], [-1, 0], [0, 1], [0, -1]], MIN = 9;
const id = nomi.map(n => TERRITORI.findIndex(t => t.nome === n)); const AGGIUNTI = ['Madonnella']; // disegnati in fondo, a mano: non passano dal calcolo
if (id.includes(-1) || nomi.length + AGGIUNTI.length !== TERRITORI.length) throw Error('nomi diversi: ' + nomi.filter((_, i) => id[i] < 0));
const VICINI: number[][] = TERRITORI.map(() => []); D0.v.forEach((l, i) => { VICINI[id[i]] = l.map(j => id[j]).sort((a, b) => a - b); });
const c = D0.c.map(r => r.map(t => (t < 0 ? -1 : id[t]))), at = (x: number, y: number) => c[y]?.[x] ?? -1, K = (a: number, b: number) => (a < b ? a * 100 + b : b * 100 + a);
const voluti = new Set<number>(); VICINI.forEach((l, a) => l.forEach(b => voluti.add(K(a, b))));
const lati = new Map<number, number>(), area = TERRITORI.map(() => 0);
const conta = (x: number, y: number, s: number) => { const a = at(x, y); for (const d of D) { const b = at(x + d[0], y + d[1]); if (a >= 0 && b >= 0 && a !== b) lati.set(K(a, b), (lati.get(K(a, b)) ?? 0) + s); } };
const metti = (x: number, y: number, t: number) => { const a = at(x, y); conta(x, y, -1); if (a >= 0) area[a]--; c[y][x] = t; if (t >= 0) area[t]++; conta(x, y, 1); };
function pezzi(t: number) { const v = new Set<number>(), g: number[][][] = []; for (let y = 0; y < M; y++) for (let x = 0; x < N; x++) if (at(x, y) === t && !v.has(y * N + x)) { const l = [[x, y]]; v.add(y * N + x); for (const [a, b] of l) for (const d of D) { const X = a + d[0], Y = b + d[1]; if (at(X, Y) === t && !v.has(Y * N + X)) { v.add(Y * N + X); l.push([X, Y]); } } g.push(l); } return g.sort((a, b) => b.length - a.length); }
for (let t = 0; t < TERRITORI.length; t++) for (const l of pezzi(t).slice(1)) for (const [x, y] of l) c[y][x] = D.map(d => at(x + d[0], y + d[1])).find(q => q >= 0 && q !== t) ?? -1;
for (let y = 0; y < M; y++) for (let x = 0; x < N; x++) { const a = at(x, y); if (a >= 0) area[a]++; for (const b of [at(x + 1, y), at(x, y + 1)]) if (a >= 0 && b >= 0 && a !== b) lati.set(K(a, b), (lati.get(K(a, b)) ?? 0) + 1); }
const inizio = c.map(r => [...r]), meta = area.map(a => Math.max(a, 13)); let diverse = 0;
const muta = (x: number, y: number, t: number) => { diverse += +(t !== inizio[y][x]) - +(at(x, y) !== inizio[y][x]); metti(x, y, t); };
/** Costo: confini mancanti o di troppo, territori troppo piccoli, bordi frastagliati. */
const costo = () => { let e = 0; for (const k of voluti) if (!lati.get(k)) e += 60; for (const [k, n] of lati) { if (n > 0 && !voluti.has(k)) e += 25 + 5 * n; e += n * .22; } area.forEach((a, i) => { if (i >= nomi.length) return; e += Math.abs(a - meta[i]) * .5; if (a < MIN) e += (MIN - a) * 6; }); return e + diverse * .3; };
const resta = (x: number, y: number) => { const t = at(x, y), v = [[0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1]].map(d => at(x + d[0], y + d[1]) === t); let n = 0; for (let i = 0; i < 8; i += 2) if (v[i] && !(v[(i + 1) % 8] && v[(i + 2) % 8])) n++; return n === 1; };
let s = 7; const caso = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
let e = costo(), best = e, tieni = c.map(r => [...r]); const giri = 1500000; console.log('costo iniziale', e.toFixed(1));
for (let k = 0; k < giri; k++) { const x = (caso() * N) | 0, y = (caso() * M) | 0, a = at(x, y), d = D[(caso() * 4) | 0], b = at(x + d[0], y + d[1]); if (a < 0 || b < 0 || a === b || !resta(x, y)) continue; muta(x, y, b); const q = costo(), T = 3 * (1 - k / giri) ** 2 + .02; if (q <= e || caso() < Math.exp((e - q) / T)) { e = q; if (e < best) { best = e; tieni = c.map(r => [...r]); } } else muta(x, y, a); }
tieni.forEach((r, y) => r.forEach((t, x) => { if (at(x, y) !== t) muta(x, y, t); }));
// ritocco a mano: Piazza del Campo più larga verso est, per farci stare il municipio; I Bravi recupera spazio dal Castagno
const TT = (n: string) => TERRITORI.findIndex(t => t.nome === n);
for (const [x, y] of [[37, 37], [38, 37], [37, 38], [38, 38], [37, 39], [38, 39]]) metti(x, y, TT('Piazza del Campo'));
for (const [x, y] of [[40, 37], [40, 38], [39, 39], [39, 40]]) metti(x, y, TT('I Bravi'));
// seconda mano: strisce [riga, da x, a x, territorio] per far posto a sprite e viale
const riga = (y: number, a: number, b: number, t: string) => { for (let x = a; x <= b; x++) metti(x, y, TT(t)); };
for (let y = 27; y < 35; y++) for (let x = 11; x < 14; x++) if (at(x, y) === TT('Rovine di Monterano')) metti(x, y, TT('Valle del Mignone'));
riga(11, 59, 66, 'Il Convento'); riga(12, 53, 66, 'Il Convento'); riga(13, 54, 66, 'Il Convento'); riga(14, 55, 66, 'Il Convento');
riga(15, 60, 63, 'Le Olmate'); riga(16, 60, 63, 'Le Olmate'); riga(17, 59, 62, 'Le Olmate'); riga(18, 60, 62, 'Le Olmate'); riga(19, 61, 62, 'Le Olmate'); riga(20, 61, 62, 'Le Olmate');
for (let y = 12; y < 15; y++) riga(y, 67, 70, 'Monte Raschio'); riga(15, 66, 70, 'Poggiaccio'); riga(16, 66, 70, 'Poggiaccio'); riga(17, 66, 69, 'Poggiaccio');
// terza mano: Madonnella tra Stigliano e Caldara, e la valle dietro il palazzo delle Rovine
for (let y = 58; y <= 64; y++) for (let x = 10; x <= (y < 60 ? 21 : y < 63 ? 20 : 19); x++) if (['Macchia Grande', 'Caldara'].includes(TERRITORI[at(x, y)]?.nome)) metti(x, y, TT('Madonnella'));
for (let y = 35; y <= 37; y++) for (let x = 11; x <= 13; x++) if (at(x, y) === TT('Rovine di Monterano')) metti(x, y, TT('Valle del Mignone'));
// quarta mano: il Corso dritto e largo tre caselle, la piazza spostata a est, I Bravi attorno
for (let y = 35; y <= 45; y++) riga(y, 32, 34, 'Corso della Repubblica'); riga(35, 35, 37, 'I Bravi'); riga(36, 35, 40, 'I Bravi');
for (let y = 37; y <= 39; y++) { riga(y, 35, 39, 'Piazza del Campo'); riga(y, 40, 40, 'I Bravi'); } riga(40, 40, 40, 'I Bravi');
// quinta mano: Quadroni più largo, Il Vicinato fin dove finisce Monte Calvario, Monte Raschio più a sud, Macchia Grande tra Caldara e Manziana
for (let y = 35; y <= 44; y++) for (let x = 50; x <= 55; x++) if (at(x, y) === TT('Il Vicinato')) metti(x, y, TT('Quadroni'));
for (let y = 20; y <= 34; y++) { const l = [...Array(N).keys()].filter(x => at(x, y) === TT('Il Vicinato')); l.forEach((x, i) => metti(x, y, TT(i < l.length / 2 ? 'Monte Calvario' : 'Poggiaccio'))); }
for (let y = 15; y <= 19; y++) for (let x = 65; x <= 71; x++) if (at(x, y) === TT('Poggiaccio')) metti(x, y, TT('Monte Raschio'));
for (let y = 60; y < M; y++) for (let x = 47; x < N; x++) if (at(x, y) === TT('Caldara')) metti(x, y, TT('Macchia Grande'));
const lega = (a: string, b: string, sì: boolean) => { const p = TT(a), q = TT(b); for (const [u, w] of [[p, q], [q, p]]) VICINI[u] = VICINI[u].filter(v => v !== w).concat(sì ? w : []).sort((m, n) => m - n); if (sì) voluti.add(K(p, q)); else voluti.delete(K(p, q)); };
for (const n of ['Stigliano', 'Prati Lunghi', 'Macchia Grande', 'Caldara']) lega('Madonnella', n, true); lega('Stigliano', 'Macchia Grande', false); lega('Corso della Repubblica', 'Frantoio Comunale', true); lega('Manziana Centro', 'Caldara', false);
const manca = [...voluti].filter(k => !lati.get(k)), troppi = [...lati].filter(([k, n]) => n > 0 && !voluti.has(k)).map(q => q[0]), nome = (k: number) => TERRITORI[(k / 100) | 0].nome + '–' + TERRITORI[k % 100].nome;
console.log('costo finale', costo().toFixed(1), '| mancano', manca.map(nome), '| di troppo', troppi.map(nome), '| spezzati', TERRITORI.filter((_, i) => pezzi(i).length !== 1).map(t => t.nome), '| più piccoli', area.map((a, i) => [a, TERRITORI[i].nome] as const).sort((a, b) => a[0] - b[0]).slice(0, 5).join(' '));
writeFileSync('src/core/caselle.json', '{"N":' + N + ',"M":' + M + ',"v":' + JSON.stringify(VICINI) + ',"c":[\n' + c.map(r => JSON.stringify(r)).join(',\n') + '\n]}\n');
