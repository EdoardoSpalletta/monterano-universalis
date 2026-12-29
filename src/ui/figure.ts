// Le figure più elaborate: leone rampante, bigonzo con i portatori, eroi del paese e le tre "meraviglie" della mappa.
import { K, tela, tono, type R } from './sprite.ts'; import { scolpisci } from './leone.ts';
const PELLE = '#f2b98a'; type E = (cx: number, cy: number, rx: number, ry: number, c: string) => void;
/** Un arto: cerchi in fila lungo una linea spezzata [x, y, raggio]. */
const arto = (e: E, p: number[][], c: string) => { for (let i = 0; i + 1 < p.length; i++) { const [a, b, r] = p[i], [u, v, s] = p[i + 1], n = Math.max(2, Math.ceil(Math.hypot(u - a, v - b) * 1.5)); for (let k = 0; k <= n; k++) { const q = k / n; e(a + (u - a) * q, b + (v - b) * q, r + (s - r) * q, r + (s - r) * q, c); } } };

/** Il leone dello stemma, in piedi: oro su verde e nero, lingua rossa. */
export const leoneRampante = (a: string, b: string) => tela(44, 48, (r, e) => {
  const g = '#ffd23f', o = '#e0982a', l = '#fff0a0', n = '#9a5a1c', cr = '#c8741e', rs = '#e2483d';
  arto(e, [[13, 35, 1.7], [7, 35, 1.6], [3.500, 30, 1.5], [5.500, 24, 1.4], [8.500, 20, 1.4], [6, 15, 1.4]], o); e(5.500, 12, 3, 4, cr); e(5, 11, 1.600, 2.400, g); r(2, 8, 1, 3, cr); r(8, 8, 1, 3, cr); r(5, 6, 1, 3, cr); // coda con il ciuffo
  arto(e, [[14, 35, 4], [11, 40, 2.700], [13, 44, 2.200]], o); r(11, 44, 7, 3, o); for (const x of [13, 15, 17]) r(x, 46, 1, 1, n); // zampa dietro, lontana
  arto(e, [[22, 26, 2.800], [29, 29, 2.200], [32, 33, 2]], o); r(31, 33, 4, 3, o); for (const [x, y] of [[31, 36], [33, 36], [35, 34]]) r(x, y, 1, 1, '#ffffff'); // zampa davanti, bassa
  arto(e, [[16, 35, 5.500], [16, 30, 4.600], [19, 24, 5.500]], g); e(12, 32, 1.500, 5, o); e(21, 27, 2, 4, l);
  arto(e, [[18, 35, 4.600], [24, 37, 3], [23, 42, 2.300]], g); r(21, 43, 8, 3, g); for (const x of [23, 25, 27]) r(x, 45, 1, 1, n);
  for (let i = 0; i < 15; i++) { const y = 26 + (i * .55 | 0); r(10 + i, y, 1, 4, a); r(10 + i, y + 3, 1, 2, b); } // fascia di contrada
  // criniera a fiamme, più scura della faccia
  for (const [x, y, q, w] of [[18, 12, 9, 9.500], [13, 8, 3.500, 3], [10.500, 13, 3.500, 3], [11, 18, 3.500, 3], [14, 22, 3.500, 3.500], [19, 4, 3.500, 3], [24, 3.500, 3, 2.500], [20, 23, 3.500, 3.500]]) e(x, y, q, w, cr);
  for (const [x, y] of [[8, 12], [8, 18], [10, 6], [16, 1], [12, 24], [19, 26]]) r(x, y, 3, 1, cr); for (const [x, y, h] of [[12, 9, 3], [11, 15, 3], [14, 19, 3], [16, 5, 3], [15, 13, 4]]) { r(x, y, 1, h, n); r(x + 1, y, 1, h, o); }
  r(16, 4, 4, 4, o); r(17, 5, 2, 2, n); // orecchio
  e(22.500, 11, 5.500, 6, g); r(25, 11, 7, 5, g); r(25, 11, 6, 1, l); r(21, 7, 4, 1, l); r(23, 9, 3, 2, '#ffffff'); r(25, 9, 1, 2, K); r(22, 7, 5, 1, n); r(30, 10, 3, 2, K); r(24, 16, 7, 1, K); r(24, 17, 6, 2, rs); r(28, 18, 4, 2, rs); r(29, 16, 1, 1, '#ffffff'); r(25, 16, 1, 1, '#ffffff'); r(22, 19, 6, 2, o);
  arto(e, [[23, 25, 3], [30, 25, 2.400], [35, 21, 2.200]], g); e(36.500, 20, 2.600, 2.400, g); for (const [x, y] of [[38, 17], [40, 19], [39, 22]]) r(x, y, 2, 1, '#ffffff'); // zampa davanti, alzata
});

/** Il Leone del Bernini, di travertino, sceso dalla fontana con un pezzo di scoglio. */
export const leoneBernini = (a: string, b: string) => tela(62, 52, (r, e) => {
  for (const [x, y, u, v, c] of [[31, 47, 29, 4, '#7d6a55'], [15, 45, 13, 4, '#a48e70'], [42, 45, 16, 3.600, '#94805f'], [50, 46, 9, 3, '#a48e70']] as [number, number, number, number, string][]) e(x, y, u, v, c);
  r(9, 42, 12, 1, '#c4ad8a'); r(34, 42, 14, 1, '#c4ad8a'); r(5, 48, 52, 2, a); r(5, 50, 52, 1, b); scolpisci(r, 2, 3, .53, true);
});

/** Quattro portatori, la tinozza e un bambino con il caschetto da bici che punta la lancia. */
export const bigonzoCorsa = (a: string, b: string, forestieri = false) => tela(68, 50, (r0, e0) => {
  const r: R = (x, y, w, h, c) => r0(x + 4, y, w, h, c), e: E = (x, y, u, v, c) => e0(x + 4, y, u, v, c);
  // i portatori di fuori: due africani e due sudamericani, ognuno con la sua pelle, i suoi capelli e la sua faccia
  const om = (x: number, y: number, dietro: boolean, passo: number, chi: number) => {
    const k = dietro ? -.22 : 0, c = tono(forestieri ? '#3a3440' : a, k), p = tono(forestieri ? ['#7a4a2e', '#b87a4c', '#5f3a26', '#c98d5c'][chi] : PELLE, k * .7), cz = tono('#4d5a80', k);
    r(x + 1, y + 16, 3, passo ? 5 : 3, cz); r(x + 6, y + 16, 3, passo ? 3 : 5, cz); r(x, y + (passo ? 21 : 19), 5, 2, '#3a2430'); r(x + 6, y + (passo ? 19 : 21), 5, 2, '#3a2430');
    r(x, y + 8, 10, 9, c); r(x, y + 14, 10, 3, tono(c, -.28)); r(x + 1, y + 8, 7, 1, tono(c, .3)); r(x + 1, y, 8, 8, p); r(x + 1, y + 6, 8, 2, tono(p, -.18)); r(x + 5, y + 3, 1, 2, K); r(x + 8, y + 3, 1, 2, K); r(x, y - 1, 10, 3, tono(b, k)); r(x - 2, y, 2, 3, tono(b, k - .15)); r(x + 6, y + 6, 2, 1, K);
    r(x + 7, y + 7, 3, 4, p); if (forestieri) { r(x, y + 14, 10, 2, a); const H = '#241a1e', oc = tono('#fffaf0', k); r(x + 4, y + 3, 1, 2, oc); r(x + 7, y + 3, 1, 2, oc); r(x + 1, y + 1, 1, 1, tono(p, .25));
      if (chi === 0) { r(x - 1, y + 1, 3, 6, H); r(x, y + 7, 2, 1, H); r(x - 2, y + 3, 1, 3, H); r(x - 1, y + 5, 1, 1, '#ffd23f'); } // treccine con la perlina
      if (chi === 1) { r(x, y + 1, 2, 5, H); r(x + 2, y + 1, 1, 2, H); r(x + 5, y + 5, 4, 1, H); } // capelli lisci e baffetti
      if (chi === 2) { r(x, y + 1, 1, 3, H); r(x + 1, y + 1, 1, 2, H); r(x + 3, y + 7, 5, 1, H); r(x + 7, y + 6, 1, 1, oc); } // rasato, pizzetto e sorriso
      if (chi === 3) { r(x - 1, y + 1, 3, 4, H); r(x - 2, y + 4, 2, 6, H); r(x - 2, y + 6, 2, 1, b); } // coda lunga legata
    } // canottiera nera e fascia di contrada: la divisa non cambia
  };
  om(6, 19, true, 0, 3); om(45, 19, true, 1, 2); r(3, 27, 54, 2, '#b07c3c');
  // tinozza a doghe
  const D = ['#c98a4a', '#b9763a', '#a5642f', '#c17f41']; for (let i = 0; i < 22; i++) { const g = Math.round(i * .13); for (let x = 18 + g; x < 42 - g; x++) r(x, 18 + i, 1, 1, i < 2 ? '#e0a860' : tono(D[(x >> 2) % 4], x > 36 ? -.28 : x < 21 ? .12 : 0)); }
  for (const y of [22, 34]) { const g = Math.round((y - 18) * .13); r(18 + g, y, 24 - 2 * g, 2, forestieri ? '#ffd23f' : '#6f6872'); r(20 + g, y, 6, 1, forestieri ? '#fff6da' : '#b8b2c0'); } r(19, 18, 22, 2, '#5a3520');
  // bambino: maglietta di contrada, caschetto dello stesso colore, lancia
  r(25, 11, 9, 8, a); r(32, 11, 2, 8, tono(a, -.3)); r(26, 14, 7, 1, b); r(25, 4, 9, 8, PELLE); r(25, 10, 9, 1, tono(PELLE, -.18)); r(29, 6, 1, 2, K); r(32, 6, 1, 2, K); r(30, 9, 3, 1, K); r(27, 8, 1, 1, '#e88878');
  e(29, 3.500, 6, 3.500, a); r(23, 4, 12, 1, tono(a, -.4)); r(34, 4, 2, 1, tono(a, -.4)); for (const x of [26, 29, 32]) r(x, 1, 1, 3, b); r(24, 2, 1, 1, tono(a, .5)); r(27, 0, 2, 1, tono(a, .5)); r(26, 5, 1, 6, tono(b, -.35)); r(26, 11, 3, 1, tono(b, -.35));
  for (let i = 0; i < 38; i++) { const x = 17 + i, y = 17 - Math.round(i * .2); r(x, y, 1, 2, '#e0b878'); r(x, y + 1, 1, 1, '#94632f'); } r(55, 8, 3, 3, '#dfe5ee'); r(58, 8, 1, 2, '#ffffff'); r(47, 12, 2, 5, a); r(49, 12, 3, 4, b); r(52, 12, 2, 2, a);
  r(33, 13, 4, 3, PELLE); r(22, 14, 3, 3, PELLE);
  om(0, 23, false, 1, 0); om(49, 23, false, 0, 1); r(0, 31, 60, 2, '#e0ae66'); r(0, 33, 60, 1, '#94632f'); r(7, 30, 3, 3, forestieri ? '#7a4a2e' : PELLE); r(56, 30, 3, 3, forestieri ? '#b87a4c' : PELLE);
});

/** Lello: canottiera, muscoli e una balestra grande che si riconosce. */
export const lello = (a: string, b: string) => tela(46, 38, (r, e) => {
  r(11, 27, 4, 7, '#2f3d55'); r(18, 27, 4, 7, '#2f3d55'); r(9, 34, 6, 2, '#3a2430'); r(18, 34, 6, 2, '#3a2430');
  r(10, 16, 13, 12, '#ffffff'); r(20, 16, 3, 12, '#d4d4e2'); r(10, 25, 13, 3, a); r(10, 27, 13, 1, b); r(11, 14, 2, 3, '#ffffff'); r(19, 14, 2, 3, '#ffffff'); r(13, 14, 6, 3, PELLE);
  e(8.500, 18, 3.500, 3.500, PELLE); r(6, 19, 4, 5, PELLE); r(7, 23, 5, 3, PELLE); r(6, 17, 2, 1, '#ffdcb8');
  r(11, 4, 11, 10, PELLE); r(11, 12, 11, 2, tono(PELLE, -.18)); r(15, 7, 2, 2, K); r(20, 7, 2, 2, K); r(14, 5, 3, 1, '#5a3a2a'); r(19, 5, 3, 1, '#5a3a2a'); r(16, 11, 5, 1, '#a85a4a'); r(12, 5, 2, 1, '#ffe2c4'); r(10, 8, 1, 3, PELLE);
  // balestra di profilo, puntata a destra: calcio largo, fusto, arco corto e grosso, corda tirata, dardo, staffa e grilletto
  const L = '#a8622e', S = '#6b3a1e', M = '#dfe5ee'; r(8, 20, 5, 9, L); r(8, 20, 1, 9, S); r(12, 21, 4, 6, L); r(8, 28, 5, 1, S); r(15, 21, 22, 4, L); r(15, 21, 22, 1, '#d0925a'); r(15, 24, 22, 1, S);
  r(22, 25, 1, 4, '#4a4d5c'); r(20, 28, 2, 1, '#4a4d5c'); r(18, 25, 1, 3, '#4a4d5c'); r(26, 18, 3, 3, '#4a4d5c'); r(27, 17, 1, 1, '#4a4d5c');
  arto(e, [[37, 23, 2.200], [36, 17, 1.800], [32, 13, 1.300]], '#8a93a6'); arto(e, [[37, 23, 2.200], [36, 29, 1.800], [32, 33, 1.300]], '#69718a'); r(36, 16, 1, 6, '#eef2fa'); r(35, 21, 5, 5, '#4a4d5c'); r(36, 22, 3, 1, '#8a93a6');
  for (let i = 0; i <= 7; i++) { r(31 - Math.round(i * .5), 13 + i, 1, 1, '#fff6da'); r(31 - Math.round(i * .5), 33 - i, 1, 1, '#fff6da'); }
  r(28, 19, 12, 2, '#f0cf8a'); r(40, 18, 2, 4, M); r(42, 19, 1, 2, '#ffffff'); r(28, 18, 3, 1, a); r(28, 21, 3, 1, a); r(40, 24, 3, 1, '#4a4d5c'); r(43, 21, 1, 4, '#4a4d5c');
  r(17, 23, 4, 4, PELLE); r(22, 17, 3, 4, PELLE); r(29, 22, 4, 4, PELLE); // mani
});

/** Zi Zampa: cappello, baffi bianchi, organetto e note in aria. */
export const ziZampa = (a: string, b: string) => tela(38, 35, (r0, e0) => {
  const r: R = (x, y, w, h, c) => r0(x + 2, y + 1, w, h, c); void e0;
  r(11, 25, 3, 6, '#5a4a3c'); r(17, 25, 3, 6, '#5a4a3c'); r(9, 30, 5, 2, '#3a2430'); r(17, 30, 5, 2, '#3a2430'); r(10, 15, 12, 11, '#fff1d6'); r(10, 15, 3, 11, '#6a4a34'); r(19, 15, 3, 11, '#4f3526'); r(14, 14, 4, 2, a); r(15, 16, 2, 2, b);
  r(11, 6, 10, 9, PELLE); r(11, 13, 10, 2, tono(PELLE, -.18)); r(14, 8, 1, 2, K); r(18, 8, 1, 2, K); r(15, 10, 2, 1, '#d98a6a'); r(12, 11, 8, 2, '#f4f4f8'); r(15, 13, 3, 1, '#7a2430'); r(10, 7, 2, 4, '#e4e4ee'); r(20, 7, 2, 4, '#e4e4ee');
  r(8, 5, 16, 2, '#4a3a30'); r(11, 1, 10, 4, '#5f4a3a'); r(11, 4, 10, 1, a); r(20, 0, 2, 4, b);
  // organetto aperto
  const m = '#c0303a'; r(4, 17, 5, 9, m); r(4, 17, 5, 1, '#f08070'); r(5, 19, 1, 1, '#ffe38a'); r(5, 21, 1, 1, '#ffe38a'); r(5, 23, 1, 1, '#ffe38a'); r(23, 17, 5, 9, m); r(23, 17, 5, 1, '#f08070'); for (const y of [19, 21, 23]) r(26, y, 1, 1, '#ffe38a'); for (let i = 0; i < 14; i++) r(9 + i, 18 + (i % 2), 1, 7, i % 2 ? '#2f2636' : '#f6e8c8'); r(9, 18, 14, 1, '#ffd23f');
  r(2, 19, 3, 4, PELLE); r(27, 20, 3, 4, PELLE);
  for (const [x, y, c] of [[25, 9, a], [29, 3, b], [2, 8, a]] as [number, number, string][]) { r(x + 2, y - 3, 1, 5, c); r(x + 3, y - 3, 2, 1, c); r(x, y + 1, 3, 2, c); }
});

/** Il Verolano: barba, camicia di flanella aperta sulla canottiera, ascia in spalla. */
export const verolano = (a: string, b: string) => tela(42, 38, (r, e) => {
  const F = '#b52a30', f = '#6f1a26', B = '#7a4222', H = '#54301c';
  for (let i = 0; i < 24; i++) r(33 - Math.round(i * .38), 7 + i, 2, 1, i % 6 ? '#b9824a' : '#8a5a30'); // manico
  r(11, 28, 5, 6, '#3f5a86'); r(18, 28, 5, 6, '#35496e'); r(9, 33, 7, 3, '#5a3a24'); r(18, 33, 7, 3, '#5a3a24');
  r(9, 16, 16, 13, '#ffffff'); r(14, 26, 6, 2, '#dcdce8'); r(9, 28, 16, 1, '#3a2430'); r(16, 28, 2, 1, '#ffd23f');
  for (const x0 of [5, 21]) for (let y = 0; y < 13; y++) for (let x = 0; x < 8; x++) { if (x0 === 5 ? x > 6 : x < 1) continue; const q = (x % 4 === 1 ? 1 : 0) + (y % 4 === 1 ? 1 : 0); r(x0 + x, 16 + y, 1, 1, q === 2 ? '#2b1a26' : q ? f : F); } r(11, 16, 1, 12, '#e8606a'); r(22, 16, 1, 12, '#8a2030');
  r(3, 18, 4, 7, F); r(3, 20, 4, 1, f); r(3, 24, 4, 4, PELLE); r(26, 18, 4, 5, F); r(26, 20, 4, 1, f); r(24, 22, 5, 4, PELLE);
  r(11, 5, 12, 11, PELLE); r(14, 8, 2, 2, K); r(19, 8, 2, 2, K); r(13, 6, 3, 1, H); r(19, 6, 3, 1, H); r(16, 9, 2, 2, '#e09a6c');
  r(10, 11, 14, 5, B); r(11, 15, 12, 3, B); r(13, 18, 8, 2, B); r(15, 20, 4, 1, B); r(10, 7, 2, 5, B); r(22, 7, 2, 5, B); r(14, 11, 6, 1, H); r(15, 13, 4, 1, '#8a3a34'); for (const [x, y] of [[12, 14], [20, 15], [14, 17], [18, 18]]) r(x, y, 2, 1, '#a8683c');
  r(10, 2, 14, 4, a); r(10, 5, 14, 2, b); r(12, 1, 10, 1, a); r(10, 3, 14, 1, tono(a, .2)); // berretto di contrada
  // ascia
  r(31, 2, 5, 8, '#aab4c4'); r(36, 1, 3, 11, '#dfe6f0'); r(39, 2, 1, 9, '#ffffff'); r(28, 4, 3, 4, '#7a8496'); r(32, 3, 3, 1, '#dfe6f0');
});

/* ---------- le meraviglie ---------- */
export type Luogo = 'rovine' | 'caldara' | 'altieri';
const rnd = (n: number) => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); };
const muro = (r: R, x: number, y: number, w: number, h: number, c: string, dentro: (a: number, b: number) => boolean) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { if (!dentro(x + i, y + j)) continue; const f = (j / 3 | 0), s = (i + f * 3) % 6 === 0 || j % 3 === 2; r(x + i, y + j, 1, 1, s ? tono(c, -.22) : tono(c, (rnd(f * 31 + ((i + f * 3) / 6 | 0) * 7) - .5) * .22)); } };
const D: Record<Luogo, (vuota?: boolean) => HTMLCanvasElement> = {
  // il palazzo diroccato con gli archi, la torre e la fontana del Leone
  rovine: vuota => tela(84, 72, (r, e) => {
    const c = '#c99c64', archi = [18, 32, 46]; e(42, 64, 40, 6, '#6fa04c');
    muro(r, 6, 8, 74, 56, c, (x, y) => { const cima = x < 12 ? 26 - (x - 6) + (x % 3) : x < 54 ? ((x % 8) < 4 ? 14 : 18) : x < 68 ? 8 + (x > 64 ? (x - 64) * 2 : 0) + (x % 4 > 2 ? 1 : 0) : 30 + (x - 68) * 1.200 + (x % 3); if (y < cima) return false; return !archi.some(q => Math.abs(x - q) < 5 && y > 24 + (1 - Math.sqrt(1 - ((x - q) / 5) ** 2)) * 5 && y < 40) && !(Math.abs(x - 61) < 2.500 && y > 14 && y < 21) && !(Math.abs(x - 73) < 4 && y > 44 && y < 63); });
    for (const q of archi) { for (let j = 25; j < 40; j++) for (let i = -4; i < 5; i++) if (j > 24 + (1 - Math.sqrt(1 - (i / 5) ** 2)) * 5) r(q + i, j, 1, 1, i < -2 ? '#7a5636' : '#3a2824'); r(q - 5, 39, 11, 2, '#e0bd88'); } r(59, 15, 5, 6, '#8fcbe6'); r(70, 45, 7, 18, '#3a2824'); r(54, 9, 1, 50, '#7d5a3c'); r(66, 16, 2, 44, '#9d7450');
    for (const [x, y, u] of [[9, 30, 3], [26, 20, 3], [52, 46, 4], [76, 36, 3], [40, 17, 2.500], [64, 28, 3]]) { e(x, y, u, u * .7, '#4f8a3f'); r(x - 1, y - 1, 2, 1, '#9bd05a'); }
    for (const [x, y, u, v, q] of [[26, 62, 22, 7, '#6d6154'], [20, 60, 9, 5, '#a99a80'], [36, 60, 10, 5, '#94805f'], [28, 56, 11, 4, '#b7a688']] as [number, number, number, number, string][]) e(x, y, u, v, q);
    e(26, 67, 23, 4, '#b3a489'); e(26, 67, 20, 2.800, '#4f9cc8'); r(14, 66, 8, 1, '#d8f4fa'); r(28, 67, 9, 1, '#d8f4fa'); r(13, 55, 3, 11, '#9fdcf0'); r(14, 57, 1, 8, '#ffffff'); if (!vuota) scolpisci(r, 7, 26, .42);
  }),
  // la conca di zolfo che ribolle tra le betulle
  caldara: () => tela(84, 66, (r, e) => {
    e(42, 48, 41, 16, '#9a9276'); e(42, 48, 38, 14, '#d8d0b4'); e(42, 48, 33, 11.500, '#8fb8a4'); e(42, 48, 30, 9.500, '#5fc4bc'); e(40, 47, 20, 5.500, '#9fe6d8'); for (let i = 0; i < 26; i++) { const t = i * .7, x = 42 + Math.cos(t) * (35 + rnd(i) * 3), y = 48 + Math.sin(t) * (13 + rnd(i + 9)); r(x | 0, y | 0, 3, 1, i % 2 ? '#f2e24a' : '#fffbe0'); }
    for (const [x, y, q] of [[30, 46, 4], [48, 50, 5], [58, 45, 3], [38, 53, 3], [22, 50, 2.500]]) { e(x, y, q, q * .7, '#e8fff8'); e(x, y + .5, q - 1.300, q * .45, '#7fd8cc'); r(x - 1, y - 2, 2, 1, '#ffffff'); }
    const betulla = (x: number, y: number, h: number) => { r(x, y - h, 3, h, '#f6f4ea'); r(x + 2, y - h, 1, h, '#c9c6b8'); for (let j = 3; j < h; j += 5) r(x + (j % 2), y - j, 2, 1, '#3a2f36'); for (const [a, b, q, c] of [[0, 0, 7, '#5a9a3c'], [-4, 4, 5, '#6fb048'], [5, 4, 5, '#4a8636'], [0, -4, 5, '#8cc858']] as [number, number, number, string][]) e(x + 1.500 + a, y - h + b, q, q * .85, c); for (let i = 0; i < 9; i++) r(x - 5 + (rnd(i + x) * 13 | 0), y - h - 6 + (rnd(i * 3 + x) * 12 | 0), 2, 1, '#c4e878'); };
    betulla(9, 40, 24); betulla(68, 38, 26); betulla(19, 35, 21); betulla(77, 48, 22); betulla(3, 53, 18);
    for (const [x, y, q] of [[36, 30, 5], [42, 24, 6], [38, 16, 5], [46, 11, 4], [54, 30, 4], [57, 22, 4]]) { e(x, y, q, q * .8, '#f4f6e4'); e(x + 1, y + 1, q * .6, q * .4, '#dfe6c4'); }
    e(12, 58, 6, 3.500, '#a8a29a'); e(11, 57, 4, 2, '#cfc9c0'); e(70, 60, 5, 3, '#a8a29a');
  }),
  // la facciata grande, la torre dell'orologio, lo stemma e la scalinata
  altieri: () => tela(84, 72, (r, e) => {
    const m = '#f0c98f', o = '#d3a56c', p = '#fff1d0', t = '#b5533f', V = '#8fd8ea'; e(42, 66, 41, 5, '#b9a888');
    r(4, 24, 76, 42, m); r(72, 24, 8, 42, o); r(2, 20, 80, 5, t); r(2, 24, 80, 1, '#7a3329'); for (let i = 0; i < 20; i++) r(3 + i * 4, 20, 2, 1, '#d8775c'); r(4, 26, 76, 2, p); r(4, 45, 76, 2, p); r(4, 47, 76, 1, o); r(4, 62, 76, 4, '#a8866a');
    r(31, 6, 22, 60, tono(m, .12)); r(48, 6, 5, 60, o); r(29, 4, 26, 4, t); r(33, 1, 18, 3, t); r(29, 7, 26, 1, '#7a3329'); r(41, 0, 2, 2, '#ffd23f');
    e(42, 16, 5.500, 5.500, K); e(42, 16, 4.500, 4.500, '#fffaf0'); r(42, 13, 1, 4, K); r(42, 16, 3, 1, K);
    r(37, 25, 10, 9, '#fffaf0'); r(38, 26, 8, 6, '#2a4fae'); r(39, 32, 6, 1, '#2a4fae'); for (const [x, y] of [[39, 27], [42, 27], [44, 27], [40, 29], [43, 29], [41, 31]]) r(x, y, 1, 1, '#ffffff'); r(39, 23, 6, 2, '#ffd23f'); r(41, 22, 2, 1, '#ffd23f');
    for (const x of [8, 16, 24, 56, 64, 73]) for (const y of [31, 50]) { r(x - 1, y - 1, 6, 10, p); r(x, y, 4, 8, K); r(x + 1, y + 1, 2, 6, V); r(x - 1, y - 2, 6, 1, o); }
    r(35, 46, 14, 20, p); r(37, 49, 10, 17, K); e(42, 49, 5, 3, K); r(38, 50, 8, 16, '#8a5232'); r(41, 49, 2, 17, '#5a3324'); r(33, 43, 18, 2, p); r(33, 40, 18, 1, K); for (let i = 0; i < 9; i++) r(33 + i * 2, 41, 1, 2, '#8a7a68');
    r(33, 66, 18, 2, '#e6d8b6'); r(30, 68, 24, 2, '#cdbb98'); r(9, 60, 6, 5, '#4f9a48'); r(66, 60, 6, 5, '#4f9a48'); r(10, 59, 4, 1, '#8ccf52'); r(67, 59, 4, 1, '#8ccf52'); r(20, 13, 1, 8, '#6a5f63'); r(21, 13, 7, 2, '#fffaf0'); r(21, 15, 7, 2, '#ffd23f');
  }),
};
const memo = new Map<string, HTMLCanvasElement>();
/** vuota: le Rovine senza il Leone sulla fontana, quando è sceso a fare la guardia. */
export const meraviglia = (l: Luogo, vuota = false) => { const k = l + vuota; let c = memo.get(k); if (!c) memo.set(k, (c = D[l](vuota))); return c; };
const url = new Map<Luogo, string>();
export function meravigliaSvg(l: Luogo, dim = 84): string { const c = meraviglia(l); let u = url.get(l); if (!u) url.set(l, (u = c.toDataURL())); return `<svg viewBox="0 0 84 72" width="${dim}" height="${Math.round(dim * 72 / 84)}" aria-hidden="true"><image href="${u}" x="0" y="${72 - c.height}" width="${c.width}" height="${c.height}" style="image-rendering:pixelated"/></svg>`; }
