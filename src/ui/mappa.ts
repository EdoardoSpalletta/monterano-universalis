import { CONTRADE, TERRITORI, UNITA } from '../core/dati.ts';
import { posti, vitaDi } from '../core/battaglia.ts';
import CASELLE from '../core/caselle.json' with { type: 'json' };
import { SPECIALI, VICINI, èCasa, type Partita } from '../core/gioco.ts';
import { disegno, K, passoMappa, tela, tono } from './sprite.ts'; import { meraviglia } from './figure.ts'; import { convento, diosilla, eremo, sanBonaventura, santEgidio } from './luoghi.ts';
const S = 16, C0 = CASELLE.c as number[][];
/** Il centro del paese è più fitto del resto: le caselle in questo riquadro si allargano di ALLARGA volte, il resto si sposta senza deformarsi. I confini tra territori non cambiano. */
const PAESE = { x: [22, 38], y: [28, 48] }, ALLARGA = 1.5;
const stira = ([a, b]: number[]) => (v: number) => (v <= a ? v : v <= b ? a + (v - a) * ALLARGA : v + (b - a) * (ALLARGA - 1)), fx = stira(PAESE.x), fy = stira(PAESE.y), N = fx(CASELLE.N), M = fy(CASELLE.M), W = N * S, H = M * S;
const daDove = (f: (v: number) => number, n: number, m: number) => Array.from({ length: n }, (_, i) => { let k = 0; while (k < m - 1 && f(k + 1) <= i + .5) k++; return k; }), daX = daDove(fx, N, CASELLE.N), daY = daDove(fy, M, CASELLE.M), C = daY.map(y => daX.map(x => C0[y][x]));
/** Dalle caselle della mappa di partenza a quelle allargate: tutti i punti scritti a mano passano di qui. */
const qui = ([x, y]: number[]): [number, number] => [fx(x), fy(y)], casella = (x: number, y: number): [number, number] => [Math.floor(fx(x + .5)), Math.floor(fy(y + .5))];
const at = (x: number, y: number) => (x < 0 || y < 0 || x >= N || y >= M ? -1 : C[y][x]);
const rnd = (a: number, b: number, s = 0) => { let h = (a * 374761393 + b * 668265263 + s * 1274126177) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const LISTA = TERRITORI.map((_, t) => { const l: [number, number][] = []; for (let y = 0; y < M; y++) for (let x = 0; x < N; x++) if (C[y][x] === t) l.push([x, y]); return l; });
/** La casella più lontana dai confini: lì stanno le truppe e il nome. */
const CENTRO = LISTA.map((l, t) => { let b = l[0], m = -1e9; const mx = l.reduce((a, p) => a + p[0], 0) / l.length, my = l.reduce((a, p) => a + p[1], 0) / l.length; for (const [x, y] of l) { let r = 0; for (let d = 1; d < 7; d++) { let ok = true; for (let a = -d; a <= d && ok; a++) for (let q = -d; q <= d; q++) if (at(x + a, y + q) !== t) { ok = false; break; } if (!ok) break; r = d; } const v = r * 3 - Math.hypot(x - mx, y - my) * .55; if (v > m) { m = v; b = [x, y]; } } return b; });
/** Piazza del Campo: truppe a ovest, municipio a est, fontana davanti. */
const PIAZZA = TERRITORI.findIndex(t => t.nome === 'Piazza del Campo'), MUNICIPIO = [fx(37.3) * S, fy(38.7) * S], FONTANA = [fx(37.75) * S, fy(39.8) * S]; CENTRO[PIAZZA] = casella(34, 38);
/** Le Olmate: le truppe a sinistra, il viale libero a destra. */
const OLMATE = TERRITORI.findIndex(t => t.nome === 'Le Olmate'); CENTRO[OLMATE] = casella(59, 17);
const T_ = (n: string) => TERRITORI.findIndex(t => t.nome === n), EREMO = T_('Eremo'), CONVENTO = T_('Il Convento'), MVIRGINIO = T_('Montevirginio'), ROVINE = T_('Rovine di Monterano'), SOLFATARA = T_('Solfatara'), VALLE = T_('Valle del Mignone');
CENTRO[EREMO] = casella(44, 24); CENTRO[CONVENTO] = casella(57, 13); CENTRO[MVIRGINIO] = casella(58, 22); CENTRO[ROVINE] = casella(12, 39); CENTRO[T_('Palazzo Altieri')] = casella(63, 7); CENTRO[SOLFATARA] = casella(17, 45);
const PX = CENTRO.map(([x, y], t) => [x * S + (t === PIAZZA ? 14 : t === OLMATE ? 13 : 8), y * S + 13] as [number, number]);
/** Curva morbida per i punti dati (in caselle), un punto ogni pochi pixel. */
const curva = (l: number[][]) => { const p = l.map(qui), o: [number, number][] = []; for (let i = 0; i < p.length - 1; i++) { const [a, b, c, d] = [p[i - 1] ?? p[i], p[i], p[i + 1], p[i + 2] ?? p[i + 1]], n = Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) * S / 2); for (let k = 0; k < n; k++) { const t = k / n, f = (q: number) => .5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t ** 3); o.push([f(0) * S, f(1) * S]); } } return o; };
/** Il Mignone: solo grafica. Scende dalla Mola, attraversa la valle e passa a ovest delle Rovine. */
const FIUME = curva([[35, 4], [35.5, 6.5], [34, 9], [35.5, 11.5], [33.5, 14], [29, 14.6], [25.5, 16.8], [21, 16], [17.5, 17.6], [15.6, 21], [12, 22.6], [10.6, 26], [7.4, 28.6], [8.2, 32], [6, 35], [6.8, 38.5], [4.4, 41.4], [2.4, 42.4], [-1, 43.2]]);
/** Le Olmate: il viale da Montevirginio al Convento, due file di olmi e un po' di pianura verso il Poggiaccio. */
const POGGIACCIO = TERRITORI.findIndex(t => t.nome === 'Poggiaccio');
const VIALE = curva([[61.3, 23.8], [61.6, 21.4], [62, 18.6], [62.2, 16], [62.2, 13.4]]);
/** Il Bicione: scende lungo le case di Canale, fa il salto della Diosilla in basso a destra della Solfatara e gira sotto Monterano fino al Mignone. */
const BICIONE = [curva([[19.6, 34], [18.4, 35], [18, 37], [18.8, 39.4], [20, 41.6], [20, 44], [21, 46], [22.8, 47.2], [23.6, 48.6]]), curva([[23.4, 50.9], [21.4, 51.3], [18.8, 50.6], [16, 49.5], [13.6, 49], [11.4, 48.8], [8.8, 48.2], [7.4, 46.2], [6.6, 44.2], [5, 42.4], [4.2, 41.6]])];
/** I posti veri disegnati sulla mappa: centro e base in pixel, misure dello sprite. */
type Posto = { t: number; x: number; y: number; w: number; h: number; f: (casa?: [string, string]) => HTMLCanvasElement };
const POSTI_VERI: Posto[] = [
  { t: EREMO, x: fx(50.6) * S, y: fy(26.4) * S, w: 72, h: 58, f: () => pezzo('eremo', eremo) },
  { t: MVIRGINIO, x: fx(56.3) * S, y: fy(22) * S, w: 48, h: 60, f: c => pezzo('egidio' + (c ?? ''), () => santEgidio(c)) },
  { t: ROVINE, x: fx(11.9) * S, y: fy(47.4) * S, w: 66, h: 56, f: () => pezzo('bonaventura', sanBonaventura) },
  { t: CONVENTO, x: fx(62.6) * S, y: fy(13.4) * S, w: 74, h: 54, f: () => pezzo('convento', convento) },
  { t: SOLFATARA, x: fx(23.6) * S, y: fy(51.2) * S, w: 62, h: 52, f: () => pezzo('diosilla', diosilla) }];
/** Vero se un oggetto con la base in questa casella finirebbe sopra o sotto uno dei posti veri. */
const occupata = (i: number, j: number, m = 8) => { const X = i * S + 8, Y = j * S + 11; return POSTI_VERI.some(p => Math.abs(X - p.x) < p.w / 2 + m && Y > p.y - p.h + 6 && Y < p.y + 26); };
const vicino = (l: [number, number][], i: number, j: number) => { const X = (i + .5) * S, Y = (j + .5) * S; let m = 1e9; for (let k = 0; k < l.length; k += 3) { const a = l[k][0] - X, b = l[k][1] - Y, d = a * a + b * b; if (d < m) m = d; } return Math.sqrt(m) / S; };
const RIVA = C.map((r, j) => r.map((_, i) => vicino(FIUME, i, j))), TUTTO_BICIONE = BICIONE.flat(), TORR = C.map((r, j) => r.map((_, i) => vicino(TUTTO_BICIONE, i, j))), LARGO = C.map((r, j) => r.map((_, i) => vicino(VIALE, i, j)));
const piana = (i: number, j: number) => (at(i, j) === POGGIACCIO && LARGO[j][i] < 4.7 + rnd(i, j, 70) * .9) || (at(i, j) === VALLE && LARGO[j][i] < 6 + rnd(i, j, 70) * 1.6 && j > 12);
/** Dove stanno le case: poche, distanziate e mai addosso alle truppe. */
const POSTI = LISTA.map((l, t) => { const [cx, cy] = CENTRO[t], o: [number, number][] = [], fitto = TERRITORI[t].tipo !== 'agricolo'; for (const [i, j] of [...l].sort((a, b) => rnd(a[0], a[1], 60) - rnd(b[0], b[1], 60))) { if (at(i + 1, j) !== t || at(i, j - 1) !== t || at(i + 1, j - 1) !== t) continue; if (Math.abs(i + .5 - cx) < 3 && j > cy - 2 && j < cy + 4) continue; if (occupata(i, j, 20) || occupata(i + 1, j, 20) || RIVA[j][i] < 2.2 || LARGO[j][i] < 2.2 || LARGO[j][i + 1] < 2.2) continue; if (o.some(q => Math.abs(q[0] - i) < (fitto ? 4 : 7) && Math.abs(q[1] - j) < (fitto ? 3 : 4))) continue; o.push([i, j]); } return new Set(o.map(q => q[1] * N + q[0])); });
const PRATO = { commerciale: '#d9bf8d', urbanizzato: '#8cc860', agricolo: '#a3cb58', selvaggio: '#4f9a48' } as const;
/** Quanto è lontana la pedina più vicina: decide se c'è posto per la figura o solo per il numero. */
const ARIA = PX.map((a, i) => Math.min(...PX.map((b, k) => (k === i ? 1e9 : Math.hypot(a[0] - b[0], (a[1] - b[1]) * 1.15)))));
const coloriDi = (p: number): [string, string] => (p < 0 ? ['#cbb892', '#8c6f50'] : CONTRADE[p].colori);
const tettoDi = (p: number, k: number) => { if (p < 0) return '#b5533f'; const [a, b] = CONTRADE[p].colori; return a === '#ffffff' ? b : a === '#23201f' ? (k < .5 ? '#4a3f4c' : b) : a; };
const ombra = (x: CanvasRenderingContext2D, a: number, b: number, w: number, h: number) => { x.fillStyle = '#1c102648'; for (let j = -h; j < h; j++) { const q = Math.round(w * Math.sqrt(1 - ((j + .5) / h) ** 2)); x.fillRect(Math.round(a) - q, Math.round(b) + j, 2 * q, 1); } };

const AREE = LISTA.map(l => { const p = new Path2D(); for (const [x, y] of l) p.rect(x * S, y * S, S, S); return p; });
const BORDI = LISTA.map((l, t) => { const p = new Path2D(); for (const [x, y] of l) { const X = x * S, Y = y * S; if (at(x, y - 1) !== t) { p.moveTo(X, Y); p.lineTo(X + S, Y); } if (at(x, y + 1) !== t) { p.moveTo(X, Y + S); p.lineTo(X + S, Y + S); } if (at(x - 1, y) !== t) { p.moveTo(X, Y); p.lineTo(X, Y + S); } if (at(x + 1, y) !== t) { p.moveTo(X + S, Y); p.lineTo(X + S, Y + S); } } return p; });
/* pezzi della mappa, disegnati una volta e riusati */
const pezzi = new Map<string, HTMLCanvasElement>(); const pezzo = (k: string, f: () => HTMLCanvasElement) => { let c = pezzi.get(k); if (!c) pezzi.set(k, (c = f())); return c; };
const albero = (k: number) => pezzo('a' + k, () => tela(20, 28, (r, e) => { r(8, 19, 4, 8, '#7a4a2c'); r(8, 19, 1, 8, '#a26a3e'); const c = [['#2f7a4a', '#4aa050', '#83cc5c'], ['#3a8a3f', '#62b248', '#a5db60'], ['#8a7a2c', '#c9a53a', '#f0d060']][k]; e(10, 11, 8.8, 9.2, c[0]); e(9, 9, 6.6, 6.2, c[1]); for (const [a, b] of [[5, 7], [9, 4], [12, 8], [6, 11], [14, 13], [10, 13], [8, 8]]) { r(a, b, 2, 1, c[2]); r(a + 1, b + 1, 2, 1, c[0]); } }));
const olmo = () => pezzo('olmo', () => tela(16, 30, (r, e) => { r(7, 21, 3, 8, '#6a4430'); r(7, 21, 1, 8, '#94664a'); e(8, 12, 6.6, 11, '#2c6b3c'); e(7.4, 10, 5, 8.4, '#3f8f45'); for (const [a, b] of [[5, 4], [8, 2], [9, 7], [4, 9], [7, 12], [11, 11], [5, 16], [9, 17]]) { r(a, b, 2, 1, '#7cc458'); r(a + 1, b + 1, 1, 1, '#2c6b3c'); } }));
const sasso = () => pezzo('sasso', () => tela(16, 13, (r, e) => { e(8, 7.500, 6, 4.500, '#9a94a0'); e(6.500, 5.500, 3, 2, '#c4bfcc'); r(9, 9, 3, 1, '#7a7482'); }));
const casa = (tetto: string, m: number, camino: boolean) => pezzo('c' + tetto + m + camino, () => tela(32, 38, r => { const muro = ['#f6e8c8', '#f3d3a4', '#f2dcc8'][m];
  if (camino) { r(22, 2, 4, 8, '#b98a6a'); r(22, 2, 4, 2, '#8a5a4a'); } r(3, 22, 26, 14, muro); r(3, 34, 26, 2, '#a89078'); for (let i = 0; i < 5; i++) r(4 + (rnd(m, i, 1) * 21 | 0), 24 + (rnd(m, i, 2) * 9 | 0), 3, 1, tono(muro, -.12));
  r(13, 25, 7, 11, K); r(14, 26, 5, 10, '#8a5232'); r(17, 31, 1, 1, '#ffe38a'); for (const a of [5, 22]) { r(a, 25, 6, 6, K); r(a + 1, 26, 4, 4, '#8fd8ea'); r(a + 3, 26, 1, 4, '#fff1c9'); r(a, 31, 6, 2, '#c0603a'); r(a + 1, 30, 1, 1, '#ff8fae'); r(a + 4, 30, 1, 1, '#ffe27a'); }
  for (let j = 0; j < 14; j++) { const q = j < 3 ? 3 - j : 0, a = 1 + q, w = 30 - 2 * q; r(a, 8 + j, w, 1, j % 4 === 3 ? tono(tetto, -.36) : tetto); if (j % 4 !== 3) for (let i = 0; i < w; i++) if ((i + (j >> 2) * 3) % 6 === 0) r(a + i, 8 + j, 1, 1, tono(tetto, -.22)); else if (j % 4 === 0) r(a + i, 8 + j, 1, 1, tono(tetto, .22)); } }));
const banco = (c: string) => pezzo('b' + c, () => tela(22, 24, r => { r(4, 15, 14, 7, '#b9763a'); r(4, 18, 14, 1, '#8c5426'); [['#e2483d', 5], ['#f2a53a', 9], ['#6fb54a', 13]].forEach(([k, a]) => { r(a as number, 13, 3, 2, k as string); }); r(3, 8, 1, 14, '#7a4a2c'); r(18, 8, 1, 14, '#7a4a2c'); for (let i = 0; i < 6; i++) { r(2 + i * 3, 2, 3, 6, i % 2 ? '#fff6e4' : c); r(2 + i * 3, 8, 3, 1, i % 2 ? '#d8cdb8' : tono(c, -.3)); } }));
const campanile = (c: string, b: string) => pezzo('t' + c + b, () => tela(26, 60, r => { r(6, 19, 13, 39, '#f0dfb8'); r(16, 19, 3, 39, '#cdb288'); for (const h of [30, 43]) r(5, h, 15, 2, '#a8794a'); r(10, 21, 5, 7, K); r(11, 22, 3, 5, '#e9bf57'); r(10, 47, 5, 11, K); r(11, 48, 3, 10, '#8a5232'); for (let j = 0; j < 9; j++) r(12 - j, 10 + j, 1 + 2 * j, 1, j > 5 ? tono(c, -.25) : c); r(12, 2, 1, 9, '#6a5f63'); r(13, 2, 8, 5, c); r(13, 4, 8, 1, b); }));
/** Il campanile che segna le case delle contrade, per il manuale. */
export const campanileImg = () => `<img src="${campanile('#1f8a4c', '#111111').toDataURL()}" alt="">`;
const municipio = () => pezzo('municipio', () => tela(44, 40, r => { const m = '#f4ead2', o = '#d8c8a6', f = '#b5302c';
  r(2, 11, 40, 27, m); r(39, 11, 3, 27, o); r(2, 35, 40, 3, '#b8a88c'); r(2, 23, 40, 1, o); r(2, 24, 40, 1, '#fff8e4'); r(4, 7, 36, 1, '#c4664c'); r(1, 8, 42, 3, '#fff8e4'); r(1, 10, 42, 1, '#b8a88c');
  for (const x of [4, 11, 29, 36]) for (const y of [14, 27]) { r(x, y, 5, 7, o); r(x + 1, y - 1, 3, 1, o); r(x + 1, y, 3, 7, f); r(x + 2, y + 1, 1, 5, '#a8e0ee'); }
  r(19, 13, 6, 9, f); r(20, 14, 4, 8, '#5a3a3c'); r(16, 21, 12, 1, '#fff8e4'); r(16, 19, 12, 1, K); for (let i = 0; i < 6; i++) r(16 + i * 2, 20, 1, 1, K); r(18, 28, 8, 10, o); r(19, 27, 6, 11, o); r(19, 29, 6, 9, '#4a2c22'); r(20, 28, 4, 1, '#4a2c22');
  r(17, 12, 1, 8, '#6a5f63'); r(12, 12, 2, 4, '#2f9a4c'); r(14, 12, 1, 4, '#ffffff'); r(15, 12, 2, 4, '#d3302f'); r(26, 12, 1, 8, '#6a5f63'); r(27, 12, 5, 4, '#2a4fae'); r(29, 13, 1, 1, '#ffd23f'); r(28, 14, 3, 1, '#ffd23f'); }));
const fontana = () => pezzo('fontana', () => tela(22, 20, (r, e) => { e(11, 14, 10, 4.500, '#8f8674'); e(11, 13, 9.500, 4, '#c9bfa6'); e(11, 13, 7.500, 2.800, '#4f9cc8'); e(10, 12.500, 5, 1.500, '#9fdcf0'); r(10, 6, 3, 7, '#a39880'); e(11.500, 5.500, 6, 2, '#a39880'); e(11.500, 5, 5, 1.200, '#9fdcf0'); r(11, 1, 1, 4, '#d8f4fa'); r(6, 6, 1, 6, '#d8f4fa'); r(16, 6, 1, 6, '#d8f4fa'); }));
const polla = () => pezzo('polla', () => tela(16, 13, (r, e) => { e(8, 7, 7, 5, '#8a8272'); e(8, 7, 5.600, 3.800, '#4fc0bc'); e(7, 6, 2.800, 1.500, '#c8f2ea'); r(10, 8, 2, 1, '#fff'); }));
const grano = (k: number) => pezzo('g' + k, () => tela(16, 16, r => { r(0, 0, 16, 16, '#8a5838'); for (let q = 0; q < 4; q++) r(0, q * 4 + 3, 16, 1, '#6f4229'); for (let q = 0; q < 4; q++) for (let h = 0; h < 3; h++) { const a = 1 + q * 4, b = 2 + h * 5; r(a, b, 1, 4, '#5fa53e'); r(a + 1, b, 1, 4, '#8ccf52'); r(a, b - 1, 2, 2, ['#f2cf4a', '#e2583d', '#b98ae0'][k]); } }, false));

export class Mappa {
  /** I livelli fissi sono decine di migliaia di rettangolini: li disegna il processore, perché la scheda grafica di un telefono ci si blocca. Alla scheda arriva solo l'immagine finita. */
  private terra = document.createElement('canvas'); private lavoro = document.createElement('canvas'); private base = document.createElement('canvas'); private luce = document.createElement('canvas');
  private chiaveT = ''; private chiaveB = ''; private s = 1; private x = 0; private y = 0; private w = 1; private h = 1; private dpr = 1; private cx: CanvasRenderingContext2D; private attesa = false;
  g: Partita | null = null; scelto = -1; mete = new Set<number>(); private volo: { da: number; a: number; t: number; p: number } | null = null; private lampo = -1; private segni = new Map<number, [number, number]>();
  alTocco: (i: number) => void = () => {};
  constructor(private cv: HTMLCanvasElement) {
    this.cx = cv.getContext('2d')!; for (const c of [this.terra, this.lavoro, this.base, this.luce]) { c.width = W; c.height = H; }
    new ResizeObserver(() => this.misura()).observe(cv.parentElement!); this.gesti(); void document.fonts?.load('20px "Jersey 10"').then(() => this.disegna());
  }
  private misura() {
    const r = this.cv.parentElement!.getBoundingClientRect(); if (!r.width || !r.height) return; const prima = this.w === 1, cx = (this.w / 2 - this.x) / this.s, cy = (this.h / 2 - this.y) / this.s;
    this.dpr = Math.min(3, devicePixelRatio || 1); this.w = r.width; this.h = r.height; this.cv.width = Math.round(r.width * this.dpr); this.cv.height = Math.round(r.height * this.dpr); this.cv.style.width = r.width + 'px'; this.cv.style.height = r.height + 'px';
    if (prima) this.tutta(); else { this.x = this.w / 2 - cx * this.s; this.y = this.h / 2 - cy * this.s; this.limiti(); } this.disegna();
  }
  private min() { return Math.min(this.w / W, this.h / H); }
  tutta() { this.s = this.min(); this.x = (this.w - W * this.s) / 2; this.y = (this.h - H * this.s) / 2; this.disegna(); }
  vaiA(i: number, z = 0) { const c = PX[i]; this.s = Math.max(this.s, z ? Math.max(1.25, this.min() * z) : this.s); this.x = this.w / 2 - c[0] * this.s; this.y = this.h / 2 - c[1] * this.s; this.limiti(); this.disegna(); }
  /** Sposta la vista solo se il territorio è fuori o al margine. */
  mostra(i: number) { const x = PX[i][0] * this.s + this.x, y = PX[i][1] * this.s + this.y; if (x < 30 || y < 44 || x > this.w - 30 || y > this.h - 30) this.vaiA(i); }
  /** Inquadra due territori insieme e dice come tornare alla vista di prima. */
  inquadra(a: number, b: number): () => void {
    const [x0, y0, s0] = [this.x, this.y, this.s], [p, q] = [PX[a], PX[b]]; this.s = Math.min(s0, (this.w - 150) / (Math.abs(p[0] - q[0]) + 1), (this.h - 130) / (Math.abs(p[1] - q[1]) + 1));
    this.s = Math.max(this.min(), Math.min(4, this.s)); this.x = this.w / 2 - (p[0] + q[0]) / 2 * this.s; this.y = this.h / 2 + 14 - (p[1] + q[1]) / 2 * this.s; this.limiti(); this.disegna();
    return () => { this.x = x0; this.y = y0; this.s = s0; this.limiti(); this.disegna(); };
  }
  private limiti() {
    this.s = Math.max(this.min(), Math.min(4, this.s)); const f = (v: number, d: number, t: number) => (t <= d ? (d - t) / 2 : Math.min(40, Math.max(d - t - 40, v)));
    this.x = f(this.x, this.w, W * this.s); this.y = f(this.y, this.h, H * this.s);
  }
  sposta(x: number, y: number) { this.x += x; this.y += y; this.limiti(); this.disegna(); }
  zoom(k: number, x = this.w / 2, y = this.h / 2) { const s0 = this.s; this.s = Math.max(this.min(), Math.min(4, this.s * k)); this.x = x - (x - this.x) * this.s / s0; this.y = y - (y - this.y) * this.s / s0; this.limiti(); this.disegna(); }
  private gesti() {
    const P = new Map<number, { x: number; y: number }>(); let mosso = 0, dist = 0; const c = this.cv, pos = (e: PointerEvent) => { const r = c.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    c.addEventListener('pointerdown', e => { c.setPointerCapture(e.pointerId); P.set(e.pointerId, pos(e)); if (P.size === 1) mosso = 0; else { mosso = 99; const [a, b] = [...P.values()]; dist = Math.hypot(a.x - b.x, a.y - b.y); } });
    c.addEventListener('pointermove', e => {
      const o = P.get(e.pointerId); if (!o) return; const n = pos(e);
      if (P.size === 1) { mosso += Math.hypot(n.x - o.x, n.y - o.y); if (mosso > 9) { this.x += n.x - o.x; this.y += n.y - o.y; this.limiti(); this.disegna(); } P.set(e.pointerId, n); }
      else { P.set(e.pointerId, n); const [a, b] = [...P.values()], d = Math.hypot(a.x - b.x, a.y - b.y); if (dist) this.zoom(d / dist, (a.x + b.x) / 2, (a.y + b.y) / 2); dist = d; }
    });
    const su = (e: PointerEvent) => { const n = P.get(e.pointerId); P.delete(e.pointerId); if (n && mosso <= 9 && e.type === 'pointerup') this.alTocco(this.sotto(n.x, n.y)); };
    c.addEventListener('pointerup', su); c.addEventListener('pointercancel', su); c.addEventListener('wheel', e => { e.preventDefault(); const r = c.getBoundingClientRect(); this.zoom(Math.exp(-e.deltaY / 400), e.clientX - r.left, e.clientY - r.top); }, { passive: false });
  }
  private sotto(x: number, y: number) {
    // prima le pedine, che sporgono dai territori piccoli
    let m = 15, k = -1; this.segni.forEach((c, i) => { const d = Math.max(Math.abs(c[0] - x), Math.abs(c[1] - y)); if (d < m) { m = d; k = i; } }); if (k >= 0) return k; PX.forEach((c, i) => { const d = Math.hypot(c[0] * this.s + this.x - x, (c[1] - 9) * this.s + this.y - y); if (d < m) { m = d; k = i; } }); if (k >= 0) return k;
    return at(Math.floor((x - this.x) / this.s / S), Math.floor((y - this.y) / this.s / S));
  }
  /** Erba, selciato e sentieri: cambia solo quando si colonizza. */
  private faiTerra(g: Partita) {
    const x = this.terra.getContext('2d', { willReadFrequently: true })!, r = (a: number, b: number, w: number, h: number, c: string) => { x.fillStyle = c; x.fillRect(a, b, w, h); }; x.clearRect(0, 0, W, H);
    for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) {
      const t = C[j][i]; if (t < 0) continue; const T = TERRITORI[t], q = g.terr[t].tipo, X = i * S, Y = j * S, b = T.speciale === 'caldara' ? '#cfc8b4' : T.speciale === 'rovine' ? '#8fb56a' : t === PIAZZA ? '#cfc0a4' : piana(i, j) ? PRATO.agricolo : PRATO[q]; r(X, Y, S, S, b);
      if (q === 'commerciale' || t === PIAZZA) for (let k = 0; k < 4; k++) for (let h = 0; h < 4; h++) { r(X + k * 4, Y + h * 4, 3, 3, tono(b, [-.08, .12, .02, -.02][(rnd(i * 4 + k, j * 4 + h, 2) * 4) | 0])); r(X + k * 4 + 3, Y + h * 4, 1, 4, tono(b, -.2)); r(X + k * 4, Y + h * 4 + 3, 4, 1, tono(b, -.2)); }
      else { for (let k = 0; k < 6; k++) { const a = X + (rnd(i, j, k) * 14 | 0), h = Y + (rnd(i, j, k + 20) * 13 | 0); r(a, h + 1, 1, 2, tono(b, -.18)); r(a + 1, h, 1, 3, tono(b, .22)); r(a + 2, h + 1, 1, 2, tono(b, -.18)); }
        if (rnd(i, j, 44) < .13) { const a = X + 5 + (rnd(i, j, 45) * 6 | 0), h = Y + 5 + (rnd(i, j, 46) * 6 | 0), c = ['#ffe27a', '#f59ac0', '#ffffff'][rnd(i, j, 47) * 3 | 0]; r(a - 1, h, 3, 1, c); r(a, h - 1, 1, 3, c); r(a, h, 1, 1, '#d8862f'); } }
    }
    const P: number[][] = []; VICINI.forEach((l, a) => l.forEach(b => { if (b < a || (g.terr[a].tipo === 'selvaggio' && g.terr[b].tipo === 'selvaggio')) return; const [i, j] = PX[a], [u, w] = PX[b], n = Math.hypot(u - i, w - j) / 1.5; for (let k = 0; k <= n; k++) { const q = k / n, X = i + (u - i) * q + Math.sin(q * 6.28 + a) * 5, Y = j - 2 + (w - j) * q + Math.sin(q * 9.42 + b) * 3 * Math.sin(q * 3.14); const o = at(Math.floor(X / S), Math.floor(Y / S)); if (o >= 0 && o !== OLMATE && LARGO[Math.floor(Y / S)][Math.floor(X / S)] > 1.6 && !(o === SOLFATARA || o === ROVINE || piana(Math.floor(X / S), Math.floor(Y / S)))) P.push([X, Y]); } }));
    const e = (cx: number, cy: number, a: number, b: number) => { for (let q = -Math.ceil(b); q <= b; q++) { const l = a * Math.sqrt(Math.max(0, 1 - (q / b) ** 2)); x.fillRect(Math.round(cx - l), Math.round(cy + q), Math.round(2 * l), 1); } };
    const dentro = (p: number[]) => at(Math.floor(p[0] / S), Math.floor(p[1] / S)) >= 0, nastro = (l: [number, number][], a: number, c: string, dx = 0, dy = 0) => { x.fillStyle = c; const salto = a > 7 ? 2 : 1; for (let k = 0; k < l.length; k += salto) e(l[k][0] + dx, l[k][1] + dy, a, a * .8); };
    for (const l of BICIONE) { nastro(l, 9, '#a9b06a'); nastro(l, 7, '#d08244'); nastro(l, 5, '#8fb8a8'); nastro(l, 3.6, '#c4dfd2'); }
    nastro(FIUME, 14, '#8fbf5a'); nastro(FIUME, 11.5, '#c9b184'); nastro(FIUME, 9.5, '#2f6f9c'); nastro(FIUME, 8, '#4a9ccb'); FIUME.forEach((p, k) => { const v = rnd(k, 3, 9); if (v < .16) r(p[0] + (rnd(k, 4) - .5) * 10, p[1] + (rnd(k, 5) - .5) * 7, 4, 1, v < .1 ? '#9fdcf0' : '#3a86b6'); else if (v > .985) { r(p[0] - 1, p[1], 5, 3, '#8a8494'); r(p[0], p[1], 3, 1, '#c4bfcc'); } });
    // il fiume che esce dalla mappa si cancella: niente ritagli, che sui telefoni costano carissimo
    for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) if (C[j][i] < 0) x.clearRect(i * S, j * S, S, S);
    // in campagna sentieri di terra, in paese strade di sampietrini col cordolo
    const paese = (p: number[]) => { const t = at(Math.floor(p[0] / S), Math.floor(p[1] / S)); return t >= 0 && (g.terr[t].tipo === 'urbanizzato' || g.terr[t].tipo === 'commerciale'); }, F = P.filter(p => !paese(p)), V = P.filter(paese);
    x.fillStyle = '#a8794a'; for (const p of F) e(p[0], p[1], 4.4, 3.6); x.fillStyle = '#dcb277'; for (const p of F) e(p[0], p[1], 3.4, 2.6);
    const mask = new Uint8Array(W * H), segna = (l: number[][], a: number, b: number, v: number) => { for (const p of l) for (let q = -Math.ceil(b); q <= b; q++) { const h = a * Math.sqrt(Math.max(0, 1 - (q / b) ** 2)), Y = Math.round(p[1] + q); if (Y >= 0 && Y < H) mask.fill(v, Y * W + Math.max(0, Math.round(p[0] - h)), Y * W + Math.min(W, Math.round(p[0] + h))); } };
    segna(V, 9, 7.6, 1); segna(V, 7.6, 6.2, 2); segna(V, 6.4, 5.2, 3); const SASSI = ['#a9a4ae', '#9a959f', '#b8b3bb', '#8f8a95'];
    if (V.length) for (let Y = 0; Y < H; Y++) for (let X = 0; X < W;) { const v = mask[Y * W + X]; if (!v) { X++; continue; } const riga = Y >> 2, dx = riga % 2 ? 3 : 0, col = (v: number, X: number) => (v === 1 ? '#5d5560' : v === 2 ? '#d8d0c2' : Y % 4 === 3 || (X + dx) % 6 === 5 ? '#76717d' : SASSI[(rnd((X + dx) / 6 | 0, riga, 71) * 4) | 0]), c = col(v, X); let k = 1; while (X + k < W && mask[Y * W + X + k] && col(mask[Y * W + X + k], X + k) === c) k++; r(X, Y, k, 1, c); X += k; }
    for (const p of F) if (rnd(p[0] | 0, p[1] | 0, 5) < .1) r(p[0] | 0, p[1] | 0, 2, 1, '#c0925a');
    // dove un sentiero incontra il fiume c'è un ponticello di legno
    let ponte = [-99, -99]; for (const p of P) { if (!dentro(p) || Math.hypot(p[0] - ponte[0], p[1] - ponte[1]) < 70 || RIVA[Math.floor(p[1] / S)][Math.floor(p[0] / S)] > 1.2 || !FIUME.some(q => Math.hypot(q[0] - p[0], q[1] - p[1]) < 2)) continue; ponte = p; const X = Math.round(p[0]), Y = Math.round(p[1]); r(X - 7, Y - 13, 14, 26, K); for (let k = 0; k < 6; k++) r(X - 6, Y - 12 + k * 4, 12, 3, k % 2 ? '#b98a55' : '#c99c64'); r(X - 7, Y - 13, 2, 26, '#7a4a2c'); r(X + 5, Y - 13, 2, 26, '#7a4a2c'); }
  }
  /** Tinta di chi possiede, confini marcati, case e boschi. */
  private faiBase(g: Partita) {
    const x = this.lavoro.getContext('2d', { willReadFrequently: true })!, r = (a: number, b: number, w: number, h: number, c: string) => { x.fillStyle = c; x.fillRect(a, b, w, h); }; x.clearRect(0, 0, W, H); x.drawImage(this.terra, 0, 0);
    const og: [number, () => void][] = [];
    for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) {
      const t = C[j][i]; if (t < 0) continue; const T = g.terr[t], D = TERRITORI[t], X = i * S, Y = j * S, [c0, c1] = coloriDi(T.di), selv = T.tipo === 'selvaggio';
      if (T.di >= 0) { x.globalAlpha = c0 === '#ffffff' ? .3 : .24; r(X, Y, S, S, c0 === '#23201f' ? '#5a2030' : c0); x.globalAlpha = 1; }
      // confine: linea scura, fascia piena nel colore di chi possiede, filo interno del secondo colore
      const libero = T.di < 0, fascia = libero ? (selv && !D.speciale ? '#1f4a2c' : '#7a5a3c') : c0, filo = libero ? (selv && !D.speciale ? '#2f6b3c' : '#a8845c') : c1;
      const lati: [number, number, number][] = [[0, -1, 0], [0, 1, 1], [-1, 0, 2], [1, 0, 3]];
      for (const [a, b, k] of lati) {
        const n = at(i + a, j + b); if (n === t) continue; const amico = n >= 0 && T.di >= 0 && g.terr[n].di === T.di, z = amico ? [1, 2, 0] : libero ? [2, 2, 1] : [2, 4, 1]; let q = 0;
        for (const [w, c] of [[z[0], K], [z[1], fascia], [z[2], filo]] as [number, string][]) { if (!w) continue; if (k === 0) r(X, Y + q, S, w, c); if (k === 1) r(X, Y + S - q - w, S, w, c); if (k === 2) r(X + q, Y, w, S, c); if (k === 3) r(X + S - q - w, Y, w, S, c); q += w; }
      }
    }
    // gli spigoli: la linea scura gira anche in diagonale
    for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const t = C[j][i]; if (t < 0) continue; const T = g.terr[t], c0 = T.di < 0 ? (T.tipo === 'selvaggio' && !TERRITORI[t].speciale ? '#1f4a2c' : '#7a5a3c') : coloriDi(T.di)[0]; for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const n = at(i + a, j + b); if (n === t || at(i + a, j) !== t || at(i, j + b) !== t) continue; const am = n >= 0 && T.di >= 0 && g.terr[n].di === T.di, w = am ? 3 : T.di < 0 ? 4 : 6, X = i * S + (a > 0 ? S - w : 0), Y = j * S + (b > 0 ? S - w : 0); r(X, Y, w, w, c0); { const k = am ? 1 : 2; r(a > 0 ? i * S + S - k : i * S, b > 0 ? j * S + S - k : j * S, k, k, K); } } }
    for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) {
      const t = C[j][i]; if (t < 0) continue; const T = g.terr[t], D = TERRITORI[t], X = i * S, Y = j * S + 11, R = rnd(i, j, 1), st = (a: number, b: number) => at(i + a, j + b) === t, [cx, cy] = CENTRO[t], vic = Math.abs(cx - i) < 2 && j >= cy - 1 && j <= cy + 1, su = st(0, -1);
      const liscio = TORR[j][i] < 1.05 || RIVA[j][i] < 1.5 || RIVA[Math.max(0, j - 1)][i] < 1.1, metti = (c: HTMLCanvasElement, a: number, b = Y, om = 0) => og.push([b, () => { if (om) ombra(x, a, b, om, 3); x.drawImage(c, Math.round(a - c.width / 2), Math.round(b - c.height + 2)); }]);
      if (t !== MVIRGINIO && èCasa(g, t) && i === CASE[t][0] && j === CASE[t][1]) { metti(campanile(tettoDi(T.di, 1), coloriDi(T.di)[1]), X + 8, Y, 9); continue; }
      if (D.speciale && Math.abs(i - cx) < 4 && j > cy - 6 && j < cy + 3) continue; // qui sta la meraviglia
      if (t !== MVIRGINIO && èCasa(g, t) && Math.abs(i - CASE[t][0]) < 2 && j === CASE[t][1]) continue;
      if (occupata(i, j)) continue;
      if (t === PIAZZA) continue;
      if (vic || liscio || LARGO[j][i] < 1.7 || t === OLMATE) continue;
      if (piana(i, j)) { if (R > .9 && LARGO[j][i] > 3) metti(albero(1), X + 8, Y, 7); continue; }
      if (D.speciale === 'caldara') { if (R < .3) metti(polla(), X + 8); else if (R > .92) metti(sasso(), X + 8); continue; }
      if (D.speciale === 'rovine') { if (R > .82 && su) metti(albero(1), X + 8, Y, 7); continue; }
      if (T.tipo === 'selvaggio') { const rado = t === EREMO ? .42 : t === SOLFATARA ? .5 : .74; if (t === SOLFATARA && R > .82 && R < .9 && TORR[j][i] < 7) { metti(polla(), X + 8); continue; } if (R < rado && su) metti(albero(rnd(i, j, 4) < .55 ? 0 : 1), X + 8 + (st(1, 0) && st(-1, 0) ? (rnd(i, j, 7) * 7 | 0) - 3 : 0), Y, 7); else if (R > .9) metti(sasso(), X + 8); }
      else if (T.tipo === 'agricolo') { if (st(1, 0) && st(-1, 0) && su && st(0, 1) && ((i >> 2) + (j >> 2)) % 2 === 0) og.push([Y - 14, () => x.drawImage(grano(((i >> 2) * 7 + (j >> 2) * 3) % 3), X, j * S)]); else if (R > .82 && su) metti(albero(R > .94 ? 2 : 1), X + 8, Y, 7); else if (POSTI[t].has(j * N + i) && R < .8) metti(casa(tettoDi(T.di, 1), 1, true), X + 16, Y, 15); }
      else if (T.tipo === 'commerciale' && R < .13 && su && (i + j) % 2 === 0 && ![0, 1, 2].some(b => [-2, -1, 0, 1].some(h => POSTI[t].has((j - 1 + b) * N + i + h)))) metti(banco(T.di < 0 ? '#c0303a' : tettoDi(T.di, 1)), X + 8, Y, 9);
      else if (POSTI[t].has(j * N + i)) metti(casa(tettoDi(T.di, rnd(i, j, 8)), rnd(i, j, 3) * 3 | 0, R < .5), X + 16, Y, 15);
      else if (R > .93 && su && !POSTI[t].has(j * N + i - 1) && !POSTI[t].has((j + 1) * N + i) && !POSTI[t].has((j + 1) * N + i - 1)) metti(albero(1), X + 8, Y, 7);
    }
    for (const [f, [a, b], l] of [[municipio(), MUNICIPIO, 20], [fontana(), FONTANA, 10]] as [HTMLCanvasElement, number[], number][]) og.push([b, () => { ombra(x, a, b, l, 3); x.drawImage(f, Math.round(a - f.width / 2), Math.round(b - f.height + 2)); }]);
    // il viale delle Olmate passa sopra i confini: è una strada sola
    const strada = (a: number, c: string) => { x.fillStyle = c; for (const p of VIALE) for (let q = -4; q <= 4; q++) { const l = a * Math.sqrt(1 - (q / 5) ** 2); x.fillRect(Math.round(p[0] - l), Math.round(p[1] + q), Math.round(2 * l), 1); } };
    strada(9, '#a8794a'); strada(7.6, '#e6c78f'); VIALE.forEach((p, k) => { if (k % 5 === 0) { r(Math.round(p[0]) - 4, Math.round(p[1]), 2, 1, '#c79b62'); r(Math.round(p[0]) + 3, Math.round(p[1]) + 2, 2, 1, '#f3dcae'); } });
    for (const p of POSTI_VERI) og.push([p.y - 4, () => { ombra(x, p.x, p.y - 3, p.w * .46, 4); const c = p.f(p.t === MVIRGINIO && èCasa(g, p.t) ? coloriDi(g.terr[p.t].di) : undefined); x.drawImage(c, Math.round(p.x - c.width / 2), Math.round(p.y - c.height)); }]);
    // gli olmi del viale, in due file
    for (let k = 4; k < VIALE.length - 4; k += 9) { const p = VIALE[k], q = VIALE[k + 3], n = Math.hypot(q[0] - p[0], q[1] - p[1]); for (const v of [-1, 1]) { const a = p[0] - v * (q[1] - p[1]) / n * 17, b = p[1] + v * (q[0] - p[0]) / n * 17; og.push([b, () => { ombra(x, a, b, 6, 2); x.drawImage(olmo(), Math.round(a - 8), Math.round(b - 28)); }]); } }
    og.sort((a, b) => a[0] - b[0]).forEach(o => o[1]()); const y = this.base.getContext('2d')!; y.clearRect(0, 0, W, H); y.drawImage(this.lavoro, 0, 0);
  }
  aggiorna() {
    const g = this.g; if (!g) return; const a = g.terr.map(t => t.tipo[0]).join(''), b = a + g.terr.map(t => t.di).join(); if (a !== this.chiaveT) { this.chiaveT = a; this.faiTerra(g); } if (b !== this.chiaveB) { this.chiaveB = b; this.faiBase(g); } this.disegna();
  }
  evidenzia(scelto: number, mete: number[]) {
    this.scelto = scelto; this.mete = new Set(mete); const x = this.luce.getContext('2d')!; x.clearRect(0, 0, W, H);
    const zona = (t: number, vel: string, c: string) => { for (const [i, j] of LISTA[t]) { x.fillStyle = vel; x.fillRect(i * S, j * S, S, S); } for (const [i, j] of LISTA[t]) { const X = i * S, Y = j * S; for (const [w, k] of [[5, K], [4, c]] as [number, string][]) { x.fillStyle = k; if (at(i, j - 1) !== t) x.fillRect(X, Y, S, w); if (at(i, j + 1) !== t) x.fillRect(X, Y + S - w, S, w); if (at(i - 1, j) !== t) x.fillRect(X, Y, w, S); if (at(i + 1, j) !== t) x.fillRect(X + S - w, Y, w, S); } } };
    for (const t of this.mete) if (this.g?.terr[t].di === this.g?.io) zona(t, '#7be04a30', '#7be04a'); else zona(t, '#ffe27a48', '#ffd23f'); if (scelto >= 0) zona(scelto, '#ffffff38', '#ffffff'); this.disegna();
  }
  async anima(da: number, a: number, p: number, ms = 320) { const t0 = performance.now(); await new Promise<void>(ok => { const f = (t: number) => { const k = Math.max(0, Math.min(1, (t - t0) / ms)); this.volo = { da, a, t: k, p }; this.disegna(); if (k < 1) requestAnimationFrame(f); else { this.volo = null; ok(); } }; requestAnimationFrame(f); }); }
  private pietra: { da: number; a: number; t: number } | null = null;
  /** La pietra del Castello: parte dall'alto, fa l'arco e scoppia. */
  async tiro(da: number, a: number, ms = 900) { const t0 = performance.now(); await new Promise<void>(ok => { const f = (t: number) => { const k = Math.max(0, Math.min(1, (t - t0) / ms)); this.pietra = { da, a, t: k }; this.disegna(); if (k < 1) requestAnimationFrame(f); else { this.pietra = null; ok(); } }; requestAnimationFrame(f); }); }
  lampeggia(i: number) { this.lampo = i; this.disegna(); setTimeout(() => { this.lampo = -1; this.disegna(); }, 260); }
  disegna = () => { if (this.attesa) return; this.attesa = true; requestAnimationFrame(() => { this.attesa = false; this.ora(); }); };
  private ora() {
    const c = this.cx, g = this.g, s = this.s; c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0); c.clearRect(0, 0, this.w, this.h); if (!g) return;
    c.imageSmoothingEnabled = s * this.dpr < 1; c.imageSmoothingQuality = 'high'; const X0 = Math.round(this.x * this.dpr) / this.dpr, Y0 = Math.round(this.y * this.dpr) / this.dpr; c.drawImage(this.base, X0, Y0, W * s, H * s); c.drawImage(this.luce, X0, Y0, W * s, H * s); c.imageSmoothingEnabled = false;
    if (s < 1.15) { // da lontano: ogni territorio prende il colore di chi lo tiene, con un bordo di spessore fisso
      c.save(); c.translate(X0, Y0); c.scale(s, s); g.terr.forEach((t, i) => { if (t.di < 0) return; const k = coloriDi(t.di)[0]; c.globalAlpha = .42; c.fillStyle = k === '#23201f' ? '#3a1c2c' : k; c.fill(AREE[i]); }); c.globalAlpha = 1; c.strokeStyle = K; c.lineWidth = 2.6 / s; c.lineCap = 'square'; for (const q of BORDI) c.stroke(q);
      for (const i of this.mete) { c.strokeStyle = g.terr[i].di === g.io ? '#7be04a' : '#ffd23f'; c.lineWidth = 2.6 / s; c.stroke(BORDI[i]); } if (this.scelto >= 0) { c.strokeStyle = '#ffffff'; c.lineWidth = 3.2 / s; c.stroke(BORDI[this.scelto]); } c.restore();
    }
    const U = Math.max(1, Math.min(s, 3)), scatole: number[][] = [], F = Math.round(Math.max(16, Math.min(26, 13 + 5 * s))), usati: number[][] = [], nomi: (() => void)[] = []; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    const testo = (t: string, x: number, y: number, f: number, col = '#ffffff', b = 4) => { c.font = f + 'px "Jersey 10",monospace'; c.lineWidth = b; c.strokeStyle = K; c.strokeText(t, x, y); c.fillStyle = col; c.fillText(t, x, y); };
    for (const i of SPECIALI) { // le meraviglie: si vedono anche da lontano
const im = meraviglia(TERRITORI[i].speciale!, s >= 1.15 && g.terr[i].u.some(v => v.t === 'bernini')), k = Math.max(.75, Math.min(s, 3)), w = im.width * k, h = im.height * k, x = Math.round(PX[i][0] * s + X0 - w / 2), y = Math.round(Math.max(Y0 + 3, PX[i][1] * s + Y0 - (s < 1.150 ? -4 : 8 * k) - h)); // da lontano prende il posto della pedina
      c.fillStyle = '#ffd23f66'; c.beginPath(); c.ellipse(x + w / 2, y + h - 5 * k, w * .56, 9 * k, 0, 0, 7); c.fill(); c.imageSmoothingEnabled = k * this.dpr < 2; c.drawImage(im, x, y, w, h); c.imageSmoothingEnabled = false;
    }
    // i segnalini troppo vicini si scostano finché si leggono tutti
    const segni = this.segni = new Map(); g.terr.forEach((t, i) => { if (t.u.length && ARIA[i] * s < 34 && i !== this.scelto && !(TERRITORI[i].speciale && s < 1.15)) segni.set(i, [Math.round(PX[i][0] * s + X0), Math.round(PX[i][1] * s + Y0) - 11]); });
    { const l = [...segni.values()] as [number, number][]; for (let n = 0; n < 30; n++) { let ok = true; for (let i = 0; i < l.length; i++) for (let j = 0; j < i; j++) { const dx = l[i][0] - l[j][0], dy = l[i][1] - l[j][1], ox = 21 - Math.abs(dx), oy = 21 - Math.abs(dy); if (ox <= 0 || oy <= 0) continue; ok = false; if (ox < oy) { const v = (dx < 0 ? -1 : 1) * Math.ceil(ox / 2); l[i][0] += v; l[j][0] -= v; } else { const v = (dy < 0 ? -1 : 1) * Math.ceil(oy / 2); l[i][1] += v; l[j][1] -= v; } } if (ok) break; } }
    for (const i of TERRITORI.map((_, i) => i).sort((a, b) => PX[a][1] - PX[b][1])) {
      const t = g.terr[i], x = Math.round(PX[i][0] * s + X0), y = Math.round(PX[i][1] * s + Y0); if (x < -70 || y < -60 || x > this.w + 70 || y > this.h + 70) continue; const [a, b] = coloriDi(t.di), aria = ARIA[i] * s, u = Math.max(.85, Math.min(U, aria / 36));
      if (this.lampo === i) { c.fillStyle = '#ffd23f'; c.fillRect(x - 20 * u, y - 26 * u, 40 * u, 32 * u); }
      if (t.u.length) {
        const f = [...t.u].sort((p, q) => UNITA[q.t].posti * vitaDi(q) - UNITA[p.t].posti * vitaDi(p))[0], im = disegno(f.t, a, b, f.liv), z0 = passoMappa(f.t, im), w = im.width * u * z0, h = im.height * u * z0;
        const mer = !!TERRITORI[i].speciale && s < 1.15, figura = !mer && !segni.has(i), segno = segni.get(i), solo = !!segno, pronte = t.di === g.io && t.u.some(v => !v.mossa && v.ferma <= 0 && v.t !== 'castello');
        if (figura) { c.fillStyle = '#1c102655'; c.beginPath(); c.ellipse(x, y - u, w * .42, 3 * u, 0, 0, 7); c.fill(); c.drawImage(im, Math.round(x - w / 2), Math.round(y - h + u), w, h); }
        // se non c'è posto per la figura resta il segnalino con il numero
        const q = solo ? 8 : Math.max(7, 5.500 * u), bx = segno ? segno[0] : Math.round(x + w / 2 - 1), by = segno ? segno[1] : Math.round(y - h * .68); if (solo && pronte) { c.fillStyle = K; c.fillRect(bx - q - 4, by - q - 4, 2 * q + 8, 2 * q + 8); c.fillStyle = '#7be04a'; c.fillRect(bx - q - 3, by - q - 3, 2 * q + 6, 2 * q + 6); } c.fillStyle = K; c.fillRect(bx - q - 2, by - q - 2, 2 * q + 4, 2 * q + 4); c.fillStyle = a; c.fillRect(bx - q, by - q, 2 * q, 2 * q); c.fillStyle = b; c.fillRect(bx - q, by + q - 3, 2 * q, 3); testo(String(posti(t.u)), bx, by - 1, Math.round(q * 2.300), '#ffffff', 3);
        scatole.push(solo ? [i, bx - q, by - q, bx + q, by + q] : [i, x - w / 2, y - h, bx + q, y]);
        if (!solo && pronte) { const z = Math.round(x - w / 2 - 1), k = Math.round(y - h * .72); c.fillStyle = K; c.fillRect(z - 5, k - 5, 10, 10); c.fillStyle = '#7be04a'; c.fillRect(z - 3, k - 3, 6, 6); }
      } else if (t.di >= 0) { c.fillStyle = K; c.fillRect(x - 1, y - 18, 2, 18); c.fillStyle = K; c.fillRect(x, y - 19, 14, 11); c.fillStyle = a; c.fillRect(x + 1, y - 18, 12, 5); c.fillStyle = b; c.fillRect(x + 1, y - 13, 12, 4); }
      if (t.sagra) { const v = y - 34 * u; c.fillStyle = K; c.fillRect(x - 25, v - 10, 50, 19); c.fillStyle = '#c0303a'; c.fillRect(x - 23, v - 8, 46, 15); testo('Sagra', x, v - 1, 17, '#ffe38a', 0.01); }
      if (LISTA[i].length * s * s < 13 && i !== this.scelto) continue; const T = TERRITORI[i], nome = (T.speciale ? '★ ' : '') + (s < 2.2 && i !== this.scelto ? T.nome.replace(' della Repubblica', '').replace(' del Campo', '').replace(' di Monterano', '') : T.nome);
      c.font = F + 'px "Jersey 10",monospace'; const l = c.measureText(nome).width / 2, ly = y + F * .52; if (i !== this.scelto && usati.some(q => Math.abs(q[0] - x) < q[2] + l && Math.abs(q[1] - ly) < F * .8)) continue; usati.push([x, ly, l]); nomi.push(() => (i === this.scelto || !scatole.some(q => q[0] !== i && q[1] < x + l - 3 && q[3] > x - l + 3 && q[2] < ly + F * .3 && q[4] > ly - F * .3)) && testo(nome, x, ly, F, i === this.scelto ? '#ffe38a' : '#ffffff', 4.5));
    }
    nomi.forEach(f => f());
    if (this.pietra) {
      const { da, a, t } = this.pietra, A = PX[da], B = PX[a], q = Math.min(1, t / .88), x = (A[0] + (B[0] - A[0]) * q) * s + X0, y = (A[1] - 26 + (B[1] - 8 - A[1] + 26) * q) * s + Y0 - Math.sin(q * Math.PI) * 60, r = Math.max(8, 7 * U);
      if (t < .88) { c.fillStyle = '#1c102640'; c.fillRect(Math.round(x - r), Math.round((A[1] + (B[1] - A[1]) * q) * s + Y0), Math.round(2 * r), 4); c.fillStyle = K; c.fillRect(Math.round(x - r - 2), Math.round(y - r - 2), Math.round(2 * r + 4), Math.round(2 * r + 4)); c.fillStyle = '#a39880'; c.fillRect(Math.round(x - r), Math.round(y - r), Math.round(2 * r), Math.round(2 * r)); c.fillStyle = '#d8cdb8'; c.fillRect(Math.round(x - r), Math.round(y - r), Math.round(r), Math.round(r)); }
      else for (let i = 0; i < 10; i++) { const k = (t - .88) / .12, w = i / 10 * 6.283, d = 8 + k * 26; c.fillStyle = ['#ffe27a', '#ff8a1f', '#fff6da'][i % 3]; c.fillRect(Math.round(x + Math.cos(w) * d - 4), Math.round(y + Math.sin(w) * d * .7 - 4), 8, 8); }
    }
    if (this.volo) { const { da, a, t, p } = this.volo, A = PX[da], B = PX[a], [k0, k1] = coloriDi(p), x = Math.round((A[0] + (B[0] - A[0]) * t) * s + X0), y = Math.round((A[1] + (B[1] - A[1]) * t) * s + Y0 - Math.abs(Math.sin(t * 12)) * 7); const im = disegno('contadino', k0, k1), z = passoMappa('contadino', im), w = im.width * U * z, h = im.height * U * z; c.drawImage(im, x - w / 2, y - h, w, h); }
  }
}
/** Dove va il campanile (o il palazzo): vicino al centro ma non addosso alle truppe. */
const CASE = CENTRO.map(([x, y], t) => { const g = TERRITORI[t].speciale === 'altieri', o = g ? [[0, -3], [-3, -2], [3, -2], [-4, 0], [4, 0], [0, 3]] : [[-2, 0], [2, 0], [-2, -1], [2, -1], [-1, -1], [1, -1], [-2, 1], [2, 1], [-1, 1]]; const v = o.find(([a, b]) => at(x + a, y + b) === t && at(x + a, y + b - 1) === t && (!g || (at(x + a + 1, y + b) === t && at(x + a - 1, y + b) === t))) ?? o.find(([a, b]) => at(x + a, y + b) === t) ?? [0, 0]; return [x + v[0], y + v[1]]; });
