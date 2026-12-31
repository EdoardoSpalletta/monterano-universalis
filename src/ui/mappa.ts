import { CONTRADE, TERRITORI, UNITA } from '../core/dati.ts';
import { posti, vitaDi } from '../core/battaglia.ts';
import CASELLE from '../core/caselle.json' with { type: 'json' };
import { SPECIALI, VICINI, èCasa, type Partita } from '../core/gioco.ts'; import { aperto } from '../core/torneo.ts';
import { disegno, K, passoMappa, tono, tela } from './sprite.ts'; import { meraviglia } from './figure.ts'; import { alberoF, bancoF, bottegaF, negozioF, campanileF, casaF, fontanaF, granoF, municipioF, olmoF, pollaF, sassoF } from './dettagli.ts'; import { convento, diosilla, eremo, sanBonaventura, madonnella, santEgidio, campoSportivo, mola, castelletto, chiesaCorso, stagno } from './luoghi.ts';
/** Quanti pixel veri per ogni pixel della mappa: 2 = terreno, case e alberi col doppio del dettaglio. */
const Q = 2, f2 = (v: number) => Math.round(v * Q) / Q;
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
const PIAZZA = TERRITORI.findIndex(t => t.nome === 'Piazza del Campo'), MUNICIPIO = [fx(37.3) * S, fy(38.7) * S], FONTANA = [fx(37.75) * S, fy(39.8) * S]; CENTRO[PIAZZA] = casella(35, 38); const CORSO = TERRITORI.findIndex(t => t.nome === 'Corso della Repubblica'); CENTRO[CORSO] = casella(33, 41);
/** Le Olmate: le truppe a sinistra, il viale libero a destra. */
const OLMATE = TERRITORI.findIndex(t => t.nome === 'Le Olmate'); CENTRO[OLMATE] = casella(59, 17);
const T_ = (n: string) => TERRITORI.findIndex(t => t.nome === n), EREMO = T_('Eremo'), CONVENTO = T_('Il Convento'), MVIRGINIO = T_('Montevirginio'), ROVINE = T_('Rovine di Monterano'), SOLFATARA = T_('Solfatara'), VALLE = T_('Valle del Mignone'), MADONNELLA = T_('Madonnella');
CENTRO[EREMO] = casella(44, 24); CENTRO[CONVENTO] = casella(57, 13); CENTRO[MVIRGINIO] = casella(58, 22); CENTRO[ROVINE] = casella(12, 39); CENTRO[T_('Palazzo Altieri')] = casella(63, 7); CENTRO[SOLFATARA] = casella(17, 45); CENTRO[MADONNELLA] = casella(13, 60); CENTRO[T_("Laghetto dell'Americana")] = casella(50, 52); CENTRO[T_('La Mola')] = casella(41, 8); CENTRO[T_('Ghetto')] = [CENTRO[T_('Ghetto')][0], CENTRO[T_('Ghetto')][1] - 1];
const PX = CENTRO.map(([x, y], t) => [t === CORSO ? fx(33.5) * S : x * S + (t === PIAZZA ? 14 : t === OLMATE ? 13 : 8), y * S + 13] as [number, number]);
/** Curva morbida per i punti dati (in caselle), un punto ogni pochi pixel. */
const curva = (l: number[][]) => liscia(l.map(qui)), liscia = (p: number[][]) => { const o: [number, number][] = []; for (let i = 0; i < p.length - 1; i++) { const [a, b, c, d] = [p[i - 1] ?? p[i], p[i], p[i + 1], p[i + 2] ?? p[i + 1]], n = Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) * S / 2); for (let k = 0; k < n; k++) { const t = k / n, f = (q: number) => .5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t ** 3); o.push([f(0) * S, f(1) * S]); } } return o; };
/** La strada principale: dritta sul Corso, a nord per la Carraiola fino a Montevirginio, a sud dal Frantoio al Vicinato. */
const STRADONE = [curva([[33.5, 34.9], [33.5, 33.6], [34.4, 32.7], [36.6, 32.2], [39.6, 32], [43, 31.4], [48, 29.6], [53, 27.6], [56, 26.4], [58.2, 24.6], [59.6, 22.6]]), Array.from({ length: 161 }, (_, k) => [fx(33.5) * S, (fy(34.9) + (fy(46.1) - fy(34.9)) * k / 160) * S] as [number, number]), curva([[33.5, 46.1], [33.9, 46.9], [35.4, 47.7], [38, 48], [42, 48.2], [46.5, 47.4], [51, 46.2], [55, 45], [58, 43.6]])];
/** Il Mignone: solo grafica. Scende dalla Mola, attraversa la valle e passa a ovest delle Rovine. */
const FIUME = curva([[35, 10.3], [35.2, 11], [35, 12], [33.5, 14], [29, 14.6], [25.5, 16.8], [21, 16], [17.5, 17.6], [15.6, 21], [12, 22.6], [10.6, 26], [7.4, 28.6], [8.2, 32], [6, 35], [6.8, 38.5], [4.4, 41.4], [2.4, 42.4], [-1, 43.2]]);
/** Dalla Mola alla valle: gira dietro il mulino, scende a ovest della cascata e passa il Mignone sul ponte, ad angolo retto. */
const MOLA = T_('La Mola'), SENTIERO_MOLA = [[39.4, 6.9], [37, 5.8], [34, 5.6], [31.6, 6.6], [30.4, 9], [30, 12], [29.8, 14.5], [29.2, 17], [26.8, 19.6]];
/** Le Olmate: il viale da Montevirginio al Convento, due file di olmi e un po' di pianura verso il Poggiaccio. */
const POGGIACCIO = TERRITORI.findIndex(t => t.nome === 'Poggiaccio');
const VIALE = curva([[61.5, 22.6], [61.7, 21], [62, 18.6], [62.2, 16], [62.2, 13.4]]);
/** Il Bicione: scende lungo le case di Canale, fa il salto della Diosilla in basso a destra della Solfatara e gira sotto Monterano fino al Mignone. */
const BICIONE = [curva([[19.6, 34], [18.4, 35], [18, 37], [18.8, 39.4], [20, 41.6], [20, 44], [21, 46], [22.8, 47.2], [23.6, 48.6]]), curva([[23.4, 50.9], [21.4, 51.3], [18.8, 50.6], [16, 49.5], [13.6, 49], [11.4, 48.8], [8.8, 48.2], [7.4, 46.2], [6.6, 44.2], [5, 42.4], [4.2, 41.6]])];
/** Quale versione del castelletto del Ghetto si vede. */
export let GHETTO = 3;
/** I posti veri disegnati sulla mappa: centro e base in pixel, misure dello sprite. */
type Posto = { t: number; x: number; y: number; w: number; h: number; f: (casa?: [string, string]) => HTMLCanvasElement };
const POSTI_VERI: Posto[] = [
  { t: EREMO, x: fx(50.6) * S, y: fy(26.4) * S, w: 72, h: 58, f: () => pezzo('eremo', eremo) },
  { t: MVIRGINIO, x: fx(56.3) * S, y: fy(22) * S, w: 48, h: 60, f: c => pezzo('egidio' + (c ?? ''), () => santEgidio(c)) },
  { t: ROVINE, x: fx(11.9) * S, y: fy(47.4) * S, w: 66, h: 56, f: () => pezzo('bonaventura', sanBonaventura) },
  { t: CONVENTO, x: fx(62.6) * S, y: fy(13.4) * S, w: 74, h: 54, f: () => pezzo('convento', convento) },
  { t: SOLFATARA, x: fx(23.6) * S, y: fy(51.2) * S, w: 62, h: 52, f: () => pezzo('diosilla', diosilla) },
  { t: T_('Ghetto'), x: PX[T_('Ghetto')][0] + 3, y: PX[T_('Ghetto')][1] + 83, w: 66, h: 60, f: () => pezzo('castelletto' + GHETTO, castelletto(GHETTO)) },
  { t: T_('Campo Sportivo'), x: PX[T_('Campo Sportivo')][0] - 39, y: PX[T_('Campo Sportivo')][1] + 60, w: 50, h: 38, f: () => pezzo('campo', campoSportivo) },
  { t: T_('La Mola'), x: fx(35) * S, y: fy(11.05) * S, w: 76, h: 70, f: () => pezzo('mola', mola) },
  { t: T_("Laghetto dell'Americana"), x: fx(48.8) * S, y: fy(56.8) * S, w: 56, h: 30, f: () => pezzo('stagno', stagno) },
  { t: MADONNELLA, x: fx(17.9) * S, y: fy(63.9) * S, w: 60, h: 52, f: () => pezzo('madonnella', madonnella) }];
/** Vero se un oggetto con la base in questa casella finirebbe sopra o sotto uno dei posti veri. */
const occupata = (i: number, j: number, m = 8) => { const X = i * S + 8, Y = j * S + 11; return POSTI_VERI.some(p => Math.abs(X - p.x) < p.w / 2 + m && Y > p.y - p.h + 6 && Y < p.y + 26); };
const vicino = (l: [number, number][], i: number, j: number) => { const X = (i + .5) * S, Y = (j + .5) * S; let m = 1e9; for (let k = 0; k < l.length; k += 3) { const a = l[k][0] - X, b = l[k][1] - Y, d = a * a + b * b; if (d < m) m = d; } return Math.sqrt(m) / S; };
const RIVA = C.map((r, j) => r.map((_, i) => vicino(FIUME, i, j))), TUTTO_BICIONE = BICIONE.flat(), VIA = C.map((r, j) => r.map((_, i) => vicino(STRADONE.flat(), i, j))), TORR = C.map((r, j) => r.map((_, i) => vicino(TUTTO_BICIONE, i, j))), LARGO = C.map((r, j) => r.map((_, i) => vicino(VIALE, i, j)));
const piana = (i: number, j: number) => (at(i, j) === POGGIACCIO && LARGO[j][i] < 4.7 + rnd(i, j, 70) * .9) || (at(i, j) === VALLE && LARGO[j][i] < 6 + rnd(i, j, 70) * 1.6 && j > 12);
/** Dove stanno le case: poche, distanziate e mai addosso alle truppe. */
const POSTI = LISTA.map((l, t) => { const [cx, cy] = CENTRO[t], o: [number, number][] = [], fitto = TERRITORI[t].tipo !== 'agricolo'; for (const [i, j] of [...l].sort((a, b) => rnd(a[0], a[1], 60) - rnd(b[0], b[1], 60))) { if (at(i + 1, j) !== t || at(i, j - 1) !== t || at(i + 1, j - 1) !== t) continue; if (Math.abs(i + .5 - cx) < 3 && j > cy - 2 && j < cy + 4) continue; if (occupata(i, j, 20) || occupata(i + 1, j, 20) || VIA[j][i] < 1.5 || VIA[j][i + 1] < 1.5 || VIA[Math.max(0, j - 1)][i] < 1.2 || VIA[Math.max(0, j - 1)][i + 1] < 1.2 || RIVA[j][i] < 2.2 || LARGO[j][i] < 2.2 || LARGO[j][i + 1] < 2.2) continue; if (o.some(q => Math.abs(q[0] - i) < (fitto ? 4 : 7) && Math.abs(q[1] - j) < (fitto ? 3 : 4))) continue; o.push([i, j]); } return new Set(o.map(q => q[1] * N + q[0])); });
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
const albero = (k: number, v = 0) => pezzo('a' + k + v, () => alberoF(k, v)), olmo = () => pezzo('olmo', olmoF), sasso = () => pezzo('sasso', sassoF), polla = () => pezzo('polla', pollaF), fontana = () => pezzo('fontana', fontanaF), municipio = () => pezzo('municipio', municipioF);
/** Che faccia hanno le case dei territori commerciali: vedi bottegaF. */
export let BOTTEGA = 1; export const cambiaBottega = (s: number) => { BOTTEGA = s; };
const bottega = (tetto: string, m: number) => pezzo('n' + BOTTEGA + tetto + m, () => bottegaF(BOTTEGA, tetto, m));
const negozio = (tetto: string, m: number) => pezzo('c' + tetto + m, () => negozioF(tetto, m));
const casa = (tetto: string, m: number, camino: boolean) => pezzo('c' + tetto + m + camino, () => casaF(tetto, m, camino)), banco = (c: string) => pezzo('b' + c, () => bancoF(c)), campanile = (c: string, b: string) => pezzo('t' + c + b, () => campanileF(c, b)), grano = (k: number) => pezzo('g' + k, () => granoF(k));
/** Il campanile che segna le case delle contrade, per il manuale. */
export const campanileImg = () => `<img src="${campanile('#1f8a4c', '#111111').toDataURL()}" alt="">`;

export class Mappa {
  /** I livelli fissi sono decine di migliaia di rettangolini: li disegna il processore, perché la scheda grafica di un telefono ci si blocca. Alla scheda arriva solo l'immagine finita. */
  private terra = document.createElement('canvas'); private lavoro = document.createElement('canvas'); private base = document.createElement('canvas'); private luce = document.createElement('canvas');
  /** Le caselle dove passa una strada: lì niente grano né alberi. */
  private vie = new Set<number>();
  private chiaveT = ''; private chiaveB = ''; private s = 1; private x = 0; private y = 0; private w = 1; private h = 1; private dpr = 1; private cx: CanvasRenderingContext2D; private attesa = false;
  g: Partita | null = null; scelto = -1; mete = new Set<number>(); private volo: { da: number; a: number; t: number; p: number } | null = null; private lampo = -1; private segni = new Map<number, [number, number]>();
  alTocco: (i: number) => void = () => {}; indica = -1; /** Dove si vede un territorio, in pixel dello schermo. */ punto(i: number): [number, number] { return [PX[i][0] * this.s + this.x, PX[i][1] * this.s + this.y]; } private battito = 0;
  /** Una freccia rossa che dondola su un territorio; -1 la toglie. */
  freccia(i: number) { if (i !== this.indica) { this.indica = i; clearInterval(this.battito); if (i >= 0) this.battito = window.setInterval(() => this.disegna(), 350); } this.inVista(); this.disegna(); }
  /** La freccia deve vedersi tutta, anche se lo schermo è piccolo o la mappa si è spostata. */
  private inVista() { if (this.indica < 0 || this.w < 2) return; const m = document.getElementById('maestro'), q = this.cv.getBoundingClientRect(), r = m && !m.hidden ? m.getBoundingClientRect() : null, giù = r && r.top < q.bottom - 1 && r.left < q.right && r.right > q.left ? r.top - q.top : this.h; /* in orizzontale il maestro sta sopra la mappa */ const [x, y] = this.punto(this.indica), su = Math.min(100, giù * .6), dx = x < 40 ? 40 - x : x > this.w - 96 ? this.w - 96 - x : 0, dy = y < su ? su - y : y > giù - 30 ? giù - 30 - y : 0; if (dx || dy) this.sposta(dx, dy); }
  constructor(private cv: HTMLCanvasElement) {
    this.cx = cv.getContext('2d')!; for (const c of [this.terra, this.lavoro, this.base]) { c.width = W * Q; c.height = H * Q; } this.luce.width = W; this.luce.height = H;
    new ResizeObserver(() => this.misura()).observe(cv.parentElement!); this.gesti(); void document.fonts?.load('20px "Jersey 10"').then(() => this.disegna());
  }
  private misura() {
    const r = this.cv.parentElement!.getBoundingClientRect(); if (!r.width || !r.height) return; const prima = this.w === 1, cx = (this.w / 2 - this.x) / this.s, cy = (this.h / 2 - this.y) / this.s;
    this.dpr = Math.min(3, devicePixelRatio || 1); this.w = r.width; this.h = r.height; this.cv.width = Math.round(r.width * this.dpr); this.cv.height = Math.round(r.height * this.dpr); this.cv.style.width = r.width + 'px'; this.cv.style.height = r.height + 'px';
    if (prima) this.tutta(); else { this.x = this.w / 2 - cx * this.s; this.y = this.h / 2 - cy * this.s; this.limiti(); } this.inVista(); this.disegna();
  }
  /** Il riquadro della mappa che si gioca, in pixel: tutto, oppure solo il paese. */
  private box = { x: 0, y: 0, w: W, h: H, torneo: false };
  private riquadro() {
    const g = this.g, si = !!g?.torneo; if (!g || si === this.box.torneo) return this.box; if (!si) return (this.box = { x: 0, y: 0, w: W, h: H, torneo: false });
    const l = LISTA.flatMap((l, t) => (aperto(g, t) ? l : [])), X = l.map(p => p[0]), Y = l.map(p => p[1]), a = Math.min(...X) - 1, b = Math.min(...Y) - 1; return (this.box = { x: a * S, y: b * S, w: (Math.max(...X) + 2 - a) * S, h: (Math.max(...Y) + 2 - b) * S, torneo: true });
  }
  private min() { const b = this.riquadro(); return Math.min(this.w / b.w, this.h / b.h); }
  tutta() { this.s = this.min(); const b = this.box; this.x = (this.w - b.w * this.s) / 2 - b.x * this.s; this.y = (this.h - b.h * this.s) / 2 - b.y * this.s; this.disegna(); }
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
    const b = this.box; this.x = f(this.x + b.x * this.s, this.w, b.w * this.s) - b.x * this.s; this.y = f(this.y + b.y * this.s, this.h, b.h * this.s) - b.y * this.s;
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
  private sotto(x: number, y: number) { const i = this.toccato(x, y); return this.g && i >= 0 && !aperto(this.g, i) ? -1 : i; }
  private toccato(x: number, y: number) {
    // prima le pedine, che sporgono dai territori piccoli
    let m = 15, k = -1; this.segni.forEach((c, i) => { const d = Math.max(Math.abs(c[0] - x), Math.abs(c[1] - y)); if (d < m) { m = d; k = i; } }); if (k >= 0) return k; PX.forEach((c, i) => { if (this.g && !aperto(this.g, i)) return; const d = Math.hypot(c[0] * this.s + this.x - x, (c[1] - 9) * this.s + this.y - y); if (d < m) { m = d; k = i; } }); if (k >= 0) return k;
    return at(Math.floor((x - this.x) / this.s / S), Math.floor((y - this.y) / this.s / S));
  }
  /** Erba, selciato e sentieri: cambia solo quando si colonizza. */
  private faiTerra(g: Partita) {
    const x = this.terra.getContext('2d', { willReadFrequently: true })!, r = (a: number, b: number, w: number, h: number, c: string) => { x.fillStyle = c; x.fillRect(a, b, w, h); }, u = 1 / Q; x.setTransform(Q, 0, 0, Q, 0, 0); x.clearRect(0, 0, W, H);
    for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) {
      const t = C[j][i]; if (t < 0) continue; const T = TERRITORI[t], q = g.terr[t].tipo, X = i * S, Y = j * S, b = T.speciale === 'caldara' ? '#cfc8b4' : T.speciale === 'rovine' ? '#8fb56a' : t === PIAZZA ? '#cfc0a4' : piana(i, j) ? PRATO.agricolo : PRATO[q]; r(X, Y, S, S, b);
      if (q === 'commerciale' || t === PIAZZA) for (let k = 0; k < 4; k++) for (let h = 0; h < 4; h++) { r(X + k * 4, Y + h * 4, 3, 3, tono(b, [-.08, .12, .02, -.02][(rnd(i * 4 + k, j * 4 + h, 2) * 4) | 0])); r(X + k * 4, Y + h * 4, 3, u, tono(b, .3)); r(X + k * 4, Y + h * 4, u, 3, tono(b, .22)); r(X + k * 4 + 3, Y + h * 4, 1, 4, tono(b, -.2)); r(X + k * 4 + 3 + u, Y + h * 4, u, 4, tono(b, -.3)); r(X + k * 4, Y + h * 4 + 3, 4, 1, tono(b, -.2)); r(X + k * 4, Y + h * 4 + 3 + u, 4, u, tono(b, -.3)); if (rnd(i * 4 + k, j * 4 + h, 6) < .12) r(X + k * 4 + 1, Y + h * 4 + 1, 1, u, tono(b, -.18)); }
      else {
        // macchie di tono, fili d'erba sottili a ciuffi, qualche fiorellino
        for (let k = 0; k < 5; k++) { const a = X + f2(rnd(i, j, k + 50) * 12), h = Y + f2(rnd(i, j, k + 60) * 13), w = 2 + (rnd(i, j, k + 70) * 3 | 0); r(a, h, w, 1, tono(b, k % 2 ? .07 : -.05)); r(a + u, h + 1, w - 1, u, tono(b, k % 2 ? .07 : -.05)); }
        for (let k = 0; k < 11; k++) { const a = X + f2(rnd(i, j, k) * 14), h = Y + f2(rnd(i, j, k + 20) * 13), l = 1 + f2(rnd(i, j, k + 30) * 1.2); r(a, h + 1, u, l, tono(b, -.24)); r(a + u, h + .5, u, l + .5, tono(b, .1)); r(a + 1, h, u, l + 1, tono(b, .34)); r(a + 1.5, h + 1, u, l, tono(b, -.12)); }
        if (rnd(i, j, 44) < .2) { const a = X + 4 + f2(rnd(i, j, 45) * 7), h = Y + 4 + f2(rnd(i, j, 46) * 7), c = ['#ffe27a', '#f59ac0', '#ffffff'][rnd(i, j, 47) * 3 | 0]; for (const [p, q] of [[0, 0], [3, 1.5], [1, 3]]) { r(a + p, h + q + 1, u, 1.5, tono(b, -.3)); r(a + p - u, h + q, 1.5, u, c); r(a + p, h + q - u, u, 1.5, c); r(a + p, h + q, u, u, '#d8862f'); } }
      }
    }
    // le strade: ogni punto sa quanto è di pietra (1 in paese, 0 in campagna, a metà vicino al passaggio) e quanto è larga la via
    type Punto = { x: number; y: number; s: number; l: number }; const paese = (X: number, Y: number) => { const t = at(Math.floor(X / S), Math.floor(Y / S)); return t >= 0 && (g.terr[t].tipo === 'urbanizzato' || g.terr[t].tipo === 'commerciale'); };
    const P: Punto[] = [], via = (l: number[][], larga: number) => { const v = l.map(p => +paese(p[0], p[1])), n = v.length, somma = [0]; for (const q of v) somma.push(somma[somma.length - 1] + q); const d = Math.round(46 / Math.max(.5, Math.hypot(l[1][0] - l[0][0], l[1][1] - l[0][1]))); l.forEach(([X, Y], k) => { const a = Math.max(0, k - d), b = Math.min(n, k + d + 1), o = at(Math.floor(X / S), Math.floor(Y / S)); if (o < 0 || o === OLMATE || LARGO[Math.floor(Y / S)][Math.floor(X / S)] <= 1.6 || o === SOLFATARA || o === ROVINE || piana(Math.floor(X / S), Math.floor(Y / S))) return; P.push({ x: X, y: Y, s: (somma[b] - somma[a]) / (b - a), l: larga }); }); };
    const grande = new Set([[CORSO, T_('Carraiola')], [CORSO, T_('Frantoio Comunale')], [T_('Carraiola'), T_('Monte Calvario')], [T_('Monte Calvario'), MVIRGINIO], [T_('Frantoio Comunale'), T_('La Poledrara')], [T_('La Poledrara'), T_('Il Vicinato')]].flatMap(([a, b]) => [a * 100 + b, b * 100 + a]));
    VICINI.forEach((l, a) => l.forEach(b => { if (b < a || grande.has(a * 100 + b) || (g.terr[a].tipo === 'selvaggio' && g.terr[b].tipo === 'selvaggio')) return; let [i, j] = PX[a], [u, w] = PX[b]; const corso = a === CORSO || b === CORSO, gira = (a === SOLFATARA && b === T_('Campo Sportivo')) || (b === SOLFATARA && a === T_('Campo Sportivo')); // il sentiero gira attorno al campo
      if ((a === VALLE && b === MOLA) || (a === MOLA && b === VALLE)) { via(liscia([PX[MOLA].map((v, k) => (v - 2 * k) / S), ...SENTIERO_MOLA.map(qui), PX[VALLE].map((v, k) => (v - 2 * k) / S)]), 1); return; } // passa dietro il mulino e scavalca il fiume dove scorre dritto
      if (corso) { if (a === CORSO) [i, j, u, w] = [u, w, i, j]; w = Math.max(fy(36) * S, Math.min(fy(45.3) * S, j + (w - j) * .25)); } const n = Math.max(2, Math.hypot(u - i, w - j) / 1.5), o: number[][] = []; for (let k = 0; k <= n; k++) { const q = k / n, z = corso ? 1 - q : 1, giro = gira ? 19 * Math.sin(Math.min(1, (a === SOLFATARA ? 1 - q : q) / .45) * Math.PI) : 0; o.push([i + giro + (u - i) * q + Math.sin(q * 6.28 + a) * 5 * z, j - 2 + (w - j) * q + Math.sin(q * 9.42 + b) * 3 * Math.sin(q * 3.14)]); } via(o, 1); }));
    via(STRADONE.flat(), 1.25); this.vie = new Set(P.map(p => Math.floor(p.y / S) * N + Math.floor(p.x / S)));
    const e = (cx: number, cy: number, a: number, b: number) => { for (let q = -Math.ceil(b); q <= b; q += u) { const l = a * Math.sqrt(Math.max(0, 1 - (q / b) ** 2)); x.fillRect(f2(cx - l), f2(cy + q), f2(2 * l), u); } };
    const dentro = (p: number[]) => at(Math.floor(p[0] / S), Math.floor(p[1] / S)) >= 0, nastro = (l: [number, number][], a: number, c: string, dx = 0, dy = 0) => { x.fillStyle = c; const salto = a > 7 ? 2 : 1; for (let k = 0; k < l.length; k += salto) e(l[k][0] + dx, l[k][1] + dy, a, a * .8); };
    for (const l of BICIONE) { nastro(l, 9, '#a9b06a'); nastro(l, 7, '#d08244'); nastro(l, 5, '#8fb8a8'); nastro(l, 3.6, '#c4dfd2'); }
    nastro(FIUME, 14, '#8fbf5a'); nastro(FIUME, 11.5, '#c9b184'); nastro(FIUME, 9.5, '#2f6f9c'); nastro(FIUME, 8, '#4a9ccb'); FIUME.forEach((p, k) => { const v = rnd(k, 3, 9); if (v < .34) { const a = f2(p[0] + (rnd(k, 4) - .5) * 11), h = f2(p[1] + (rnd(k, 5) - .5) * 8), c = v < .2 ? '#a8e2f4' : '#3a86b6'; r(a, h, 3, u, c); r(a + 1, h + u, 3.5, u, c); if (v < .06) r(a + .5, h - u, 1.5, u, '#ffffff'); } else if (v > .985) { r(p[0] - 1, p[1], 5, 3, '#8a8494'); r(p[0], p[1], 3, 1, '#c4bfcc'); } });
    // il fiume che esce dalla mappa si cancella: niente ritagli, che sui telefoni costano carissimo
    for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) if (C[j][i] < 0) x.clearRect(i * S, j * S, S, S);
    // in campagna sentieri di terra, in paese sampietrini col cordolo: dove si incontrano le pietre si diradano poco a poco
    const T = P.filter(p => p.s < .999), V = P.filter(p => p.s > .02), mezza = (p: Punto) => (4.4 + 4.2 * p.s) * p.l;
    x.fillStyle = '#a8794a'; for (const p of T) e(p.x, p.y, mezza(p), mezza(p) * .82); x.fillStyle = '#dcb277'; for (const p of T) e(p.x, p.y, mezza(p) - 1, mezza(p) * .82 - 1);
    const w = W * Q, h = H * Q, mask = new Uint8Array(w * h), quanto = new Uint8Array(w * h), segna = (b: number, v: number) => { for (const p of V) { const L = (mezza(p) + .4 - b) * Q, A = L * .84; for (let q = -Math.ceil(A); q <= A; q++) { const k = L * Math.sqrt(Math.max(0, 1 - (q / A) ** 2)), Y = Math.round(p.y * Q + q); if (Y < 0 || Y >= h) continue; const da = Y * w + Math.max(0, Math.round(p.x * Q - k)), a = Y * w + Math.min(w, Math.round(p.x * Q + k)); mask.fill(v, da, a); if (v === 1) for (let z = da, s = Math.round(p.s * 255); z < a; z++) if (quanto[z] < s) quanto[z] = s; } } };
    segna(0, 1); segna(1.2, 2); segna(2.4, 3); const SASSI = ['#a9a4ae', '#9a959f', '#b8b3bb', '#8f8a95'], SL = SASSI.map(c => tono(c, .32)), SD = SASSI.map(c => tono(c, -.16));
    // ogni pietra ha un filo di luce sopra e uno d'ombra sotto; nel passaggio c'è o non c'è, a caso, sempre meno verso la terra
    if (V.length) { x.setTransform(1, 0, 0, 1, 0, 0); for (let Y = 0; Y < h; Y++) for (let X = 0; X < w;) { if (!mask[Y * w + X]) { X++; continue; } const riga = (Y / 7) | 0, dx = riga % 2 ? 5 : 0, fy = Y % 7;
      const col = (v: number, X: number) => { const c = (X + dx) / 10 | 0, fx = (X + dx) % 10, i = riga * 7 + 3, k = Math.min(w - 1, Math.max(0, c * 10 - dx + 4)), q = i < h && mask[i * w + k] ? quanto[i * w + k] : quanto[Y * w + X], c0 = q >= 250 || rnd(c, riga, 93) * 250 < q * (.45 + .55 * q / 250); if (!c0) return ''; if (v === 1) return q < 200 ? '#8a6a4c' : '#5d5560'; if (v === 2 && q >= 200) return (X + Y) % 11 < 1 ? '#a89f92' : '#d8d0c2'; if (fy === 6 || fx === 9) return q < 250 ? '#8f7458' : '#6c6773'; const s = (rnd(c, riga, 71) * 4) | 0; return fy === 0 || fx === 0 ? SL[s] : fy === 5 || fx === 8 ? SD[s] : SASSI[s]; };
      const c = col(mask[Y * w + X], X); let k = 1; while (X + k < w && mask[Y * w + X + k] && col(mask[Y * w + X + k], X + k) === c) k++; if (c) r(X, Y, k, 1, c); X += k; } x.setTransform(Q, 0, 0, Q, 0, 0); }
    for (const p of T) if (p.s < .5 && rnd(p.x | 0, p.y | 0, 5) < .2) { r(f2(p.x), f2(p.y), 1.5, u, '#b98a52'); r(f2(p.x) + 1, f2(p.y) - 1, 1, u, '#f0cf98'); }
    // dove un sentiero incontra il fiume c'è un ponticello di legno
    let ponte = [-99, -99]; for (const { x: a, y: b } of P) { const p = [a, b]; if (!dentro(p) || Math.hypot(p[0] - ponte[0], p[1] - ponte[1]) < 70 || RIVA[Math.floor(p[1] / S)][Math.floor(p[0] / S)] > 1.2 || !FIUME.some(q => Math.hypot(q[0] - p[0], q[1] - p[1]) < 2)) continue; ponte = p; const X = Math.round(p[0]), Y = Math.round(p[1]); r(X - 7, Y - 13, 14, 26, K); for (let k = 0; k < 6; k++) r(X - 6, Y - 12 + k * 4, 12, 3, k % 2 ? '#b98a55' : '#c99c64'); r(X - 7, Y - 13, 2, 26, '#7a4a2c'); r(X + 5, Y - 13, 2, 26, '#7a4a2c'); }
  }
  /** Tinta di chi possiede, confini marcati, case e boschi. */
  private faiBase(g: Partita) {
    const x = this.lavoro.getContext('2d', { willReadFrequently: true })!, r = (a: number, b: number, w: number, h: number, c: string) => { x.fillStyle = c; x.fillRect(a, b, w, h); }; x.setTransform(Q, 0, 0, Q, 0, 0); x.clearRect(0, 0, W, H); x.imageSmoothingEnabled = false; x.drawImage(this.terra, 0, 0, W, H); const L = (c: HTMLCanvasElement) => c.width / Q, A = (c: HTMLCanvasElement) => c.height / Q;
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
      const liscio = TORR[j][i] < 1.05 || RIVA[j][i] < 1.5 || RIVA[Math.max(0, j - 1)][i] < 1.1 || VIA[j][i] < 1.25 || (T.tipo !== 'selvaggio' && !POSTI[t].has(j * N + i) && this.vie.has(j * N + i)), metti = (c: HTMLCanvasElement, a: number, b = Y, om = 0) => og.push([b, () => { if (om) ombra(x, a, b, om, 3); x.drawImage(c, Math.round(a - L(c) / 2), Math.round(b - A(c) + 2), L(c), A(c)); }]);
      if (t !== MVIRGINIO && t !== CORSO && èCasa(g, t) && i === CASE[t][0] && j === CASE[t][1]) { metti(campanile(tettoDi(T.di, 1), coloriDi(T.di)[1]), X + 8, Y, 9); continue; }
      if (D.speciale && Math.abs(i - cx) < 4 && j > cy - 6 && j < cy + 3) continue; // qui sta la meraviglia
      if (t !== MVIRGINIO && t !== CORSO && èCasa(g, t) && Math.abs(i - CASE[t][0]) < 2 && j === CASE[t][1]) continue;
      if (occupata(i, j)) continue;
      if (t === PIAZZA || t === CORSO) continue;
      if (vic || liscio || LARGO[j][i] < 1.7 || t === OLMATE) continue;
      if (piana(i, j)) { if (R > .9 && LARGO[j][i] > 3) metti(albero(1, (i + j) % 3), X + 8, Y, 7); continue; }
      if (D.speciale === 'caldara') { if (R < .3) metti(polla(), X + 8); else if (R > .92) metti(sasso(), X + 8); continue; }
      if (D.speciale === 'rovine') { if (R > .82 && su) metti(albero(1, (i + j) % 3), X + 8, Y, 7); continue; }
      if (T.tipo === 'selvaggio') { const rado = t === EREMO ? .42 : t === SOLFATARA ? .5 : .74; if (t === SOLFATARA && R > .82 && R < .9 && TORR[j][i] < 7) { metti(polla(), X + 8); continue; } if (R < rado && su) metti(albero(rnd(i, j, 4) < .55 ? 0 : 1, rnd(i, j, 12) * 3 | 0), X + 8 + (st(1, 0) && st(-1, 0) ? (rnd(i, j, 7) * 7 | 0) - 3 : 0), Y, 7); else if (R > .9) metti(sasso(), X + 8); }
      else if (T.tipo === 'agricolo') { if (st(1, 0) && st(-1, 0) && su && st(0, 1) && ((i >> 2) + (j >> 2)) % 2 === 0) og.push([Y - 14, () => x.drawImage(grano(((i >> 2) * 7 + (j >> 2) * 3) % 3), X, j * S, S, S)]); else if (R > .82 && su && ![-1, 0, 1].some(d => [-1, 0, 1, 2].some(q => { const k = (j + d) * N + i - q; return POSTI[t].has(k) && rnd(i - q, j + d) < .8; }))) metti(albero(R > .94 ? 2 : 1, (i + j) % 3), X + 8, Y, 7); else if (POSTI[t].has(j * N + i) && R < .8) metti(casa(tettoDi(T.di, 1), 1, true), X + 16, Y, 15); }
      else if (T.tipo === 'commerciale' && R < .13 && su && (i + j) % 2 === 0 && ![0, 1, 2].some(b => [-2, -1, 0, 1].some(h => POSTI[t].has((j - 1 + b) * N + i + h)))) metti(banco(T.di < 0 ? '#c0303a' : tettoDi(T.di, 1)), X + 8, Y, 9);
      else if (POSTI[t].has(j * N + i) && T.tipo === 'commerciale') metti(bottega(tettoDi(T.di, rnd(i, j, 8)), rnd(i, j, 3) * 4 | 0), X + 16, Y, 15);
      else if (POSTI[t].has(j * N + i)) metti(casa(tettoDi(T.di, rnd(i, j, 8)), rnd(i, j, 3) * 3 | 0, R < .5), X + 16, Y, 15);
      else if (R > .93 && su && !POSTI[t].has(j * N + i - 1) && !POSTI[t].has((j + 1) * N + i) && !POSTI[t].has((j + 1) * N + i - 1)) metti(albero(1, (i + j) % 3), X + 8, Y, 7);
    }
    for (const [f, [a, b], l] of [[municipio(), MUNICIPIO, 20], [fontana(), FONTANA, 10]] as [HTMLCanvasElement, number[], number][]) og.push([b, () => { ombra(x, a, b, l, 3); x.drawImage(f, Math.round(a - L(f) / 2), Math.round(b - A(f) + 2), L(f), A(f)); }]);
    // i negozi del Corso, in fila ai due lati della strada; a metà, a sinistra, c'è il campanile
    for (const v of [-1, 1]) for (let k = 0; k < 7; k++) { const T = g.terr[CORSO], X = fx(33.5) * S + v * 23, Y = fy(35) * S + 39 + k * 37; if (v < 0 && k === 1) continue; if (v < 0 && k === 2) { og.push([Y, () => { const b = èCasa(g, CORSO) ? coloriDi(T.di) : undefined, c = pezzo('chiesa' + (b ?? ''), () => chiesaCorso(b)); ombra(x, X - 1, Y, 16, 3); x.drawImage(c, Math.round(X - 1 - L(c) / 2), Math.round(Y - A(c) + 2), L(c), A(c)); }]); continue; } og.push([Y, () => { const c = negozio(tettoDi(T.di, rnd(k, v + 3, 8)), (k * 2 + (v > 0 ? 1 : 0)) % 4); ombra(x, X, Y, 11, 3); x.drawImage(c, Math.round(X - L(c) / 2), Math.round(Y - A(c) + 2), L(c), A(c)); }]); }
    // il viale delle Olmate passa sopra i confini: è una strada sola
    const strada = (a: number, c: string) => { x.fillStyle = c; for (const p of VIALE) for (let q = -4; q <= 4; q++) { const l = a * Math.sqrt(1 - (q / 5) ** 2); x.fillRect(Math.round(p[0] - l), Math.round(p[1] + q), Math.round(2 * l), 1); } };
    strada(9, '#a8794a'); strada(7.6, '#e6c78f'); VIALE.forEach((p, k) => { if (k % 5 === 0) { r(Math.round(p[0]) - 4, Math.round(p[1]), 2, 1, '#c79b62'); r(Math.round(p[0]) + 3, Math.round(p[1]) + 2, 2, 1, '#f3dcae'); } });
    for (const p of POSTI_VERI) og.push([p.y - 4, () => { ombra(x, p.x, p.y - 3, p.w * .46, 4); const c = p.f(p.t === MVIRGINIO && èCasa(g, p.t) ? coloriDi(g.terr[p.t].di) : undefined); x.drawImage(c, Math.round(p.x - L(c) / 2), Math.round(p.y - A(c)), L(c), A(c)); }]);
    // gli olmi del viale, in due file
    for (let k = 4; k < VIALE.length - 4; k += 9) { const p = VIALE[k], q = VIALE[k + 3], n = Math.hypot(q[0] - p[0], q[1] - p[1]); for (const v of [-1, 1]) { const a = p[0] - v * (q[1] - p[1]) / n * 17, b = p[1] + v * (q[0] - p[0]) / n * 17; og.push([b, () => { ombra(x, a, b, 6, 2); x.drawImage(olmo(), Math.round(a - 8), Math.round(b - 28), 16, 30); }]); } }
    og.sort((a, b) => a[0] - b[0]).forEach(o => o[1]()); if (g.torneo) for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) if (C[j][i] >= 0 && !aperto(g, C[j][i])) x.clearRect(i * S, j * S, S, S); /* fuori dal paese non c'è niente */ const y = this.base.getContext('2d')!; y.clearRect(0, 0, W * Q, H * Q); y.drawImage(this.lavoro, 0, 0);
  }
  aggiorna() {
    const g = this.g; if (!g) return; const a = (g.torneo ? 'T' : '') + g.terr.map(t => t.tipo[0]).join(''), b = a + g.terr.map(t => t.di).join(); if (a !== this.chiaveT) { this.chiaveT = a; this.faiTerra(g); } if (b !== this.chiaveB) { this.chiaveB = b; this.faiBase(g); } this.disegna();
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
    c.imageSmoothingEnabled = s * this.dpr < Q; c.imageSmoothingQuality = 'high'; const X0 = Math.round(this.x * this.dpr) / this.dpr, Y0 = Math.round(this.y * this.dpr) / this.dpr; c.drawImage(this.base, X0, Y0, W * s, H * s); c.drawImage(this.luce, X0, Y0, W * s, H * s); c.imageSmoothingEnabled = false;
    if (s < 1.15) { // da lontano: ogni territorio prende il colore di chi lo tiene, con un bordo di spessore fisso
      c.save(); c.translate(X0, Y0); c.scale(s, s); g.terr.forEach((t, i) => { if (t.di < 0) return; const k = coloriDi(t.di)[0]; c.globalAlpha = .42; c.fillStyle = k === '#23201f' ? '#3a1c2c' : k; c.fill(AREE[i]); }); c.globalAlpha = 1; c.strokeStyle = K; c.lineWidth = 2.6 / s; c.lineCap = 'square'; BORDI.forEach((q, i) => { if (aperto(g, i)) c.stroke(q); });
      for (const i of this.mete) { c.strokeStyle = g.terr[i].di === g.io ? '#7be04a' : '#ffd23f'; c.lineWidth = 2.6 / s; c.stroke(BORDI[i]); } if (this.scelto >= 0) { c.strokeStyle = '#ffffff'; c.lineWidth = 3.2 / s; c.stroke(BORDI[this.scelto]); } c.restore();
    }
    const U = Math.max(1, Math.min(s, 3)), scatole: number[][] = [], F = Math.round(Math.max(16, Math.min(26, 13 + 5 * s))), usati: number[][] = [], nomi: (() => void)[] = []; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    const testo = (t: string, x: number, y: number, f: number, col = '#ffffff', b = 4) => { c.font = f + 'px "Jersey 10",monospace'; c.lineWidth = b; c.strokeStyle = K; c.strokeText(t, x, y); c.fillStyle = col; c.fillText(t, x, y); };
    for (const i of SPECIALI) { if (!aperto(g, i)) continue; // le meraviglie: si vedono anche da lontano
const im = meraviglia(TERRITORI[i].speciale!, s >= 1.15 && g.terr[i].u.some(v => v.t === 'bernini')), k = Math.max(.75, Math.min(s, 3)), w = im.width / 2 * k, h = im.height / 2 * k, x = Math.round(PX[i][0] * s + X0 - w / 2), y = Math.round(Math.max(Y0 + 3, PX[i][1] * s + Y0 - (s < 1.150 ? -4 : 8 * k) - h)); // da lontano prende il posto della pedina
      c.fillStyle = '#ffd23f66'; c.beginPath(); c.ellipse(x + w / 2, y + h - 5 * k, w * .56, 9 * k, 0, 0, 7); c.fill(); c.imageSmoothingEnabled = k * this.dpr < 4; c.drawImage(im, x, y, w, h); c.imageSmoothingEnabled = false;
    }
    // i segnalini troppo vicini si scostano finché si leggono tutti
    const segni = this.segni = new Map(); g.terr.forEach((t, i) => { if (t.u.length && ARIA[i] * s < 34 && i !== this.scelto && !(TERRITORI[i].speciale && s < 1.15)) segni.set(i, [Math.round(PX[i][0] * s + X0), Math.round(PX[i][1] * s + Y0) - 11]); });
    { const l = [...segni.values()] as [number, number][]; for (let n = 0; n < 30; n++) { let ok = true; for (let i = 0; i < l.length; i++) for (let j = 0; j < i; j++) { const dx = l[i][0] - l[j][0], dy = l[i][1] - l[j][1], ox = 21 - Math.abs(dx), oy = 21 - Math.abs(dy); if (ox <= 0 || oy <= 0) continue; ok = false; if (ox < oy) { const v = (dx < 0 ? -1 : 1) * Math.ceil(ox / 2); l[i][0] += v; l[j][0] -= v; } else { const v = (dy < 0 ? -1 : 1) * Math.ceil(oy / 2); l[i][1] += v; l[j][1] -= v; } } if (ok) break; } }
    for (const i of TERRITORI.map((_, i) => i).filter(i => aperto(g, i)).sort((a, b) => PX[a][1] - PX[b][1])) {
      const t = g.terr[i], x = Math.round(PX[i][0] * s + X0), y = Math.round(PX[i][1] * s + Y0); if (x < -70 || y < -60 || x > this.w + 70 || y > this.h + 70) continue; const [a, b] = coloriDi(t.di), aria = ARIA[i] * s, u = Math.max(.85, Math.min(U, aria / 36));
      if (this.lampo === i) { c.fillStyle = '#ffd23f'; c.fillRect(x - 20 * u, y - 26 * u, 40 * u, 32 * u); }
      if (t.u.length) {
        const f = [...t.u].sort((p, q) => UNITA[q.t].posti * vitaDi(q) - UNITA[p.t].posti * vitaDi(p))[0], im = disegno(f.t, a, b, f.liv), z0 = passoMappa(f.t, im), w = im.width * u * z0, h = im.height * u * z0;
        const mer = !!TERRITORI[i].speciale && s < 1.15, figura = !mer && !segni.has(i), segno = segni.get(i), solo = !!segno, pronte = t.di === g.io && t.u.some(v => !v.mossa && v.ferma <= 0 && v.t !== 'castello' && v.t !== 'torretta');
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
    for (const [a, b] of g.sensi ?? []) { const [px, py, d] = varco(a, b), im = freccia(d), w = im.width * U * .8, x = Math.round(px * s + X0 - w / 2), y = Math.round(py * s + Y0 - w / 2); c.drawImage(im, x, y, Math.round(w), Math.round(w)); }
    nomi.forEach(f => f());
    if (this.indica >= 0) { // la freccia del maestro: dondola sopra il territorio da toccare
      const i = this.indica, k = Math.max(3, Math.round(3 * Math.min(U, 1.6))), x = Math.round(PX[i][0] * s + X0), y = Math.round(PX[i][1] * s + Y0 - Math.max(26, 34 * Math.min(U, ARIA[i] * s / 36)) - (Math.floor(performance.now() / 350) % 2 ? 5 : 0)), riga = (w: number, h: number, c2: string) => { c.fillStyle = c2; c.fillRect(x - w * k / 2, y - h * k, w * k, k); };
      const F2 = [1, 3, 5, 7, 9, 3, 3, 3, 3]; F2.forEach((w, h) => riga(w + 2, h, K)); riga(5, F2.length, K); c.fillStyle = K; c.fillRect(x - k / 2, y + k, k, k); F2.forEach((w, h) => riga(w, h, h > 6 ? '#ff8a70' : '#e2383d'));
    }
    if (this.pietra) {
      const { da, a, t } = this.pietra, A = PX[da], B = PX[a], q = Math.min(1, t / .88), x = (A[0] + (B[0] - A[0]) * q) * s + X0, y = (A[1] - 26 + (B[1] - 8 - A[1] + 26) * q) * s + Y0 - Math.sin(q * Math.PI) * 60, r = Math.max(8, 7 * U);
      if (t < .88) { c.fillStyle = '#1c102640'; c.fillRect(Math.round(x - r), Math.round((A[1] + (B[1] - A[1]) * q) * s + Y0), Math.round(2 * r), 4); c.fillStyle = K; c.fillRect(Math.round(x - r - 2), Math.round(y - r - 2), Math.round(2 * r + 4), Math.round(2 * r + 4)); c.fillStyle = '#a39880'; c.fillRect(Math.round(x - r), Math.round(y - r), Math.round(2 * r), Math.round(2 * r)); c.fillStyle = '#d8cdb8'; c.fillRect(Math.round(x - r), Math.round(y - r), Math.round(r), Math.round(r)); }
      else for (let i = 0; i < 10; i++) { const k = (t - .88) / .12, w = i / 10 * 6.283, d = 8 + k * 26; c.fillStyle = ['#ffe27a', '#ff8a1f', '#fff6da'][i % 3]; c.fillRect(Math.round(x + Math.cos(w) * d - 4), Math.round(y + Math.sin(w) * d * .7 - 4), 8, 8); }
    }
    if (this.volo) { const { da, a, t, p } = this.volo, A = PX[da], B = PX[a], [k0, k1] = coloriDi(p), x = Math.round((A[0] + (B[0] - A[0]) * t) * s + X0), y = Math.round((A[1] + (B[1] - A[1]) * t) * s + Y0 - Math.abs(Math.sin(t * 12)) * 7); const im = disegno('contadino', k0, k1), z = passoMappa('contadino', im), w = im.width * U * z, h = im.height * U * z; c.drawImage(im, x - w / 2, y - h, w, h); }
  }
}
/** Dove si passa da un territorio all'altro: la coppia di caselle più a metà del confine, e da che parte si va (0 su, 1 destra, 2 giù, 3 sinistra). */
const VARCHI = new Map<number, [number, number, number]>();
function varco(a: number, b: number): [number, number, number] {
  const k = a * 100 + b; let v = VARCHI.get(k); if (v) return v; const l: [number, number, number][] = [];
  for (const [x, y] of LISTA[a]) [[0, -1], [1, 0], [0, 1], [-1, 0]].forEach(([u, w], d) => { if (at(x + u, y + w) === b) l.push([(x + .5 + u / 2) * S, (y + .5 + w / 2) * S, d]); });
  const mx = l.reduce((n, q) => n + q[0], 0) / l.length, my = l.reduce((n, q) => n + q[1], 0) / l.length; v = l.sort((p, q) => Math.hypot(p[0] - mx, p[1] - my) - Math.hypot(q[0] - mx, q[1] - my))[0] ?? [(PX[a][0] + PX[b][0]) / 2, (PX[a][1] + PX[b][1]) / 2, 1]; VARCHI.set(k, v); return v;
}
/** Cartello del senso unico: quadrato blu con la freccia bianca. */
const freccia = (d: number) => pezzo('senso' + d, () => tela(34, 34, r => { const p = (x: number, y: number, w: number, h: number, c: string) => { const [X, Y, W2, H2] = d === 1 ? [x, y, w, h] : d === 3 ? [34 - x - w, y, w, h] : d === 2 ? [y, x, h, w] : [y, 34 - x - w, h, w]; r(X, Y, W2, H2, c); }; r(2, 2, 30, 30, '#ffffff'); r(4, 4, 26, 26, '#1f5fc8'); r(4, 4, 26, 2, '#5a92ea'); r(4, 28, 26, 2, '#143f8a'); p(8, 14, 11, 6, '#ffffff'); for (let i = 0; i < 9; i++) p(17 + i, 8 + i, 1, 18 - 2 * i, '#ffffff'); }));
/** Dove va il campanile (o il palazzo): vicino al centro ma non addosso alle truppe. */
const CASE = CENTRO.map(([x, y], t) => { const g = TERRITORI[t].speciale === 'altieri', o = g ? [[0, -3], [-3, -2], [3, -2], [-4, 0], [4, 0], [0, 3]] : [[-2, 0], [2, 0], [-2, -1], [2, -1], [-1, -1], [1, -1], [-2, 1], [2, 1], [-1, 1]]; const v = o.find(([a, b]) => at(x + a, y + b) === t && at(x + a, y + b - 1) === t && VIA[y + b][x + a] > 1.4 && (!g || (at(x + a + 1, y + b) === t && at(x + a - 1, y + b) === t))) ?? o.find(([a, b]) => at(x + a, y + b) === t) ?? [0, 0]; return [x + v[0], y + v[1]]; });
