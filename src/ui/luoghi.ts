// I posti veri del territorio, disegnati guardando le foto: solo grafica, nessun effetto sulle regole.
import { K, telaF, tono, type R } from './sprite.ts';
const caso = (n: number) => { const v = Math.sin(n * 127.1 + 3.7) * 43758.5453; return v - Math.floor(v); };
/** Coppi visti di fronte: file sfalsate, ognuno con la sua luce e la sua ombra. */
const coppi = (r: R, x: number, y: number, w: number, h: number, c = '#c07a50') => { const W = w * 2, H = h * 2; for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const f = (j / 5) | 0, a = i + (f % 2) * 2, t = a % 5, v = caso(f * 13 + ((a / 5) | 0) * 7) < .22 ? .12 : 0; r(x + i / 2, y + j / 2, .5, .5, tono(c, j > H - 2 ? -.5 : j % 5 === 4 ? (t === 4 ? -.46 : -.26) : t === 4 ? -.3 : t === 1 && j % 5 < 3 ? .34 : v)); } r(x, y, w, .5, tono(c, .4)); };
/** Muro a conci: file sfalsate, ogni pietra di un tono, giunti appena scavati e lo spigolo destro in ombra. */
const muro = (r: R, x: number, y: number, w: number, h: number, c: string, n = 1) => { r(x, y, w, h, c); for (let f = 0; f * 2.5 < h; f++) { const Y = y + f * 2.5, b = Math.min(2.5, h - f * 2.5); for (let a = -(f % 2) * 2.5, k = 0; a < w; a += 5, k++) { const q = caso(f * 17 + k * 5 + n * 31), X = Math.max(0, a), l = Math.min(w, a + 5) - X; if (l <= 0) continue; if (q < .5) r(x + X, Y, l, b, tono(c, (q - .25) * .36)); if (q > .4) { r(x + X, Y + b - .5, l, .5, tono(c, -.16)); r(x + X + l - .5, Y, .5, b, tono(c, -.12)); } if (q > .8 && l > 2 && b > 1) r(x + X + .5, Y + .5, 1.5, .5, tono(c, .3)); } } r(x, y, .5, h, tono(c, .3)); r(x + w - 1, y, 1, h, tono(c, -.16)); };
const croce = (r: R, x: number, y: number) => { r(x, y, 1, 7, '#4a3f4c'); r(x - 1.5, y + 2, 4, 1, '#4a3f4c'); r(x, y, .5, 6, '#8a7f8c'); r(x - 1.5, y + 2, 4, .5, '#8a7f8c'); };
const finestra = (r: R, x: number, y: number, w = 2, h = 3) => { r(x - .5, y - .5, w + 1, h + 1, '#f3e6c8'); r(x, y, w, h, '#3a3040'); r(x, y, w, h / 2, '#5a7a92'); r(x, y, .5, 1, '#cfeaf2'); r(x + w / 2 - .25, y, .5, h, '#e6d8b6'); r(x - 1, y + h, w + 2, 1, '#e6d8b6'); r(x - 1, y + h + .5, w + 2, .5, '#a8926f'); };
/** Timpano: triangolo pieno con cornice, punta in (cx, y). */
const timpano = (r: R, cx: number, y: number, m: number, h: number, c: string, bordo: string) => { for (let j = 0; j < h * 2; j++) { const q = Math.round(m * (j + 1) / h) / 2, Y = y + j / 2; r(cx - q, Y, 2 * q + 1, .5, caso(j * 5 + cx) < .3 ? tono(c, -.07) : c); r(cx - q, Y, 1.5, .5, bordo); r(cx + q - .5, Y, 1.5, .5, tono(bordo, -.15)); r(cx - q + 1.5, Y, .5, .5, tono(c, -.25)); } };

/** Eremo dei Carmelitani: il quadrato di ali con i coppi, il chiostro con la vasca, la chiesa in fondo tra le due torri. */
export const eremo = () => telaF(72, 58, (r, e) => {
  const o = '#dcb872', p = '#a8927a';
  for (const [x, y] of [[9, 9], [62, 10], [30, 7]]) { e(x, y, 7, 5.500, '#2f6b3c'); e(x - 1, y - 1, 4.500, 3, '#4f9a48'); }
  timpano(r, 35, 9, 14, 7, o, '#8a6a4a'); muro(r, 22, 16, 27, 7, o); finestra(r, 34, 13); finestra(r, 26, 18); finestra(r, 43, 18);
  muro(r, 16, 9, 6, 14, p, 2); r(15, 8, 8, 2, '#8a7460'); r(18, 12, 2, 4, K); coppi(r, 15, 6, 8, 2);
  muro(r, 49, 10, 6, 13, p, 3); r(48, 9, 8, 2, '#8a7460'); r(51, 13, 2, 3, K); r(48, 6, 1, 3, K); r(55, 6, 1, 3, K); r(49, 4, 1, 2, K); r(54, 4, 1, 2, K); r(50, 3, 4, 1, K); r(51, 5, 2, 3, '#e9bf57'); r(52, 0, 1, 3, K); r(51, 1, 3, 1, K);
  coppi(r, 4, 22, 64, 5); muro(r, 4, 27, 64, 4, o, 4); for (let x = 16; x < 58; x += 7) finestra(r, x, 28, 2, 2);
  r(12, 31, 48, 12, '#7cb850'); for (let i = 0; i < 26; i++) r(13 + (caso(i) * 45 | 0), 31 + (caso(i + 40) * 11 | 0), 1, 2, i % 2 ? '#5d9c3e' : '#a5db60'); r(34, 31, 4, 12, '#e6d29a');
  e(36, 36, 5.500, 3.400, '#a39880'); e(36, 35.500, 4.200, 2.200, '#6fc0d8'); r(35, 35, 2, 1, '#d8f4fa');
  for (const [x, y] of [[18, 34], [24, 39], [51, 34], [46, 39], [55, 39], [17, 40]]) { e(x, y, 2.800, 2.400, '#3a8a3f'); r(x - 1, y - 1, 2, 1, '#8ccf52'); }
  coppi(r, 2, 24, 10, 22); coppi(r, 60, 24, 10, 22); r(11, 27, 1, 16, '#8a5a3c'); r(60, 27, 1, 16, '#8a5a3c');
  coppi(r, 2, 43, 68, 5); muro(r, 2, 48, 68, 9, o, 5); r(2, 55, 68, 2, '#a8926f'); for (let x = 6; x < 66; x += 6) if (Math.abs(x - 34) > 4) finestra(r, x, 50, 2, 3);
  r(32, 49, 8, 8, '#e6d8b6'); r(33, 50, 6, 7, K); r(34, 51, 4, 6, '#7a4a2c'); for (const x of [14, 28, 45, 58]) { r(x, 40, 3, 4, '#d8c4a0'); r(x, 40, 3, 1, '#8a5a3c'); }
});
/** Sant'Egidio Abate a Montevirginio: mattoni chiari, tre rosoni, portale a punta, campanile di lato. */
export const santEgidio = (bandiera?: [string, string]) => telaF(48, 60, (r, e) => {
  const m = '#dcb47e', s = '#b98f5e', g = '#9a9088', c = '#6a6064';
  muro(r, 3, 16, 9, 38, '#c08a58', 2); r(2, 15, 11, 2, g); r(2, 26, 11, 1, g); r(5, 18, 5, 6, K); r(6, 20, 3, 3, '#e9bf57'); r(6, 29, 3, 4, K); for (let j = 0; j < 8; j++) r(7 - (j >> 1), 7 + j, 1 + 2 * (j >> 1), 1, j % 3 === 2 ? tono(g, -.2) : g);
  if (bandiera) { r(7, 0, 1, 7, '#4a3f4c'); r(8, 0, 8, 5, bandiera[0]); r(8, 2, 8, 1, bandiera[1]); } else croce(r, 7, 0);
  muro(r, 8, 32, 37, 25, m, 3); for (let j = 0; j < 5; j++) { r(8 + j * 0, 31 - j, 9, 1, m); r(36, 31 - j, 9 - j * 2, 1, m); } r(7, 30, 10, 2, c); for (let j = 0; j < 4; j++) { r(36 + j * 2, 27 + j, 4, 2, c); r(13 - j * 2, 27 + j, 4, 2, c); }
  muro(r, 16, 21, 21, 36, m, 4); timpano(r, 26, 14, 11, 8, m, c); r(15, 21, 3, 2, c); r(35, 21, 3, 2, c); for (let i = 0; i < 7; i++) r(17 + i * 3, 23, 1, 2, s); croce(r, 26, 7);
  r(16, 25, 1, 32, s); r(36, 25, 1, 32, s); r(8, 44, 37, 1, s); r(25, 18, 2, 4, '#5a4650');
  const rosone = (x: number, y: number, q: number) => { e(x, y, q, q, g); e(x, y, q - 1, q - 1, '#3d4a5e'); r(x - .5, y - q + 1, 1, 2 * q - 2, '#e8e2d4'); r(x - q + 1, y - .5, 2 * q - 2, 1, '#e8e2d4'); }; rosone(26.500, 30.500, 4); rosone(12.500, 37.500, 3); rosone(40.500, 37.500, 3);
  r(10, 47, 4, 8, '#5f86a8'); r(10, 47, 4, 1, s); r(39, 47, 4, 8, '#5f86a8'); r(39, 47, 4, 1, s);
  timpano(r, 26, 37, 8, 7, g, tono(g, .2)); r(19, 44, 15, 13, g); r(21, 44, 11, 13, tono(g, -.25)); r(22, 43, 9, 14, '#e8c89a'); r(23, 46, 7, 11, '#c0202c'); r(26, 47, 2, 10, K); r(23, 46, 7, 1, '#e8485a');
  e(42, 55, 5, 3.500, '#3a7a3a'); e(41, 54, 3, 2, '#62a848'); r(7, 57, 38, 1, '#a8a29a');
});
/** San Bonaventura a Monterano: la facciata scoperchiata, le ali diroccate e la fontana ottagonale. */
export const sanBonaventura = () => telaF(66, 56, (r, e) => {
  const m = '#cbb188', p = '#e0cba4', s = '#a38a66', b = '#b98a64'; e(33, 52, 32, 3.500, '#6fa04c');
  const ala = (x: number, w: number, v: number) => { for (let i = 0; i < w; i++) { const cima = 25 + (caso(i * 2 + v) * 5 | 0) + (i % 5 < 2 ? 3 : 0); for (let j = cima; j < 51; j++) r(x + i, j, 1, 1, caso(i * 7 + (j >> 1) * 13 + v) < .3 ? tono(s, -.2) : caso(i * 3 + j * 5 + v) < .25 ? tono(s, .2) : s); } };
  ala(1, 14, 3); ala(51, 14, 9); for (const x of [4, 9, 54, 60]) { r(x, 33, 3, 4, '#4a3a38'); r(x, 42, 3, 5, '#4a3a38'); } r(60, 30, 3, 4, '#8fcbe6');
  for (const [x, y, w] of [[18, 6, 5], [27, 3, 8], [44, 10, 4]]) { muro(r, x, y, w, 20 - y, b, x); r(x + 1, y - 1, 2, 1, b); }
  e(40, 14, 5, 5, '#4f8a3f'); e(38, 12, 3, 2.500, '#8cc858'); e(46, 17, 4, 3, '#3f7a38');
  muro(r, 14, 20, 38, 31, m, 5); timpano(r, 33, 12, 14, 8, m, p); e(33, 17, 3, 2.500, p); e(33, 17, 1.800, 1.500, s); r(13, 20, 40, 2, p); r(13, 22, 40, 1, s); r(20, 24, 1, 27, s); r(46, 24, 1, 27, s);
  for (const x of [15, 22, 41, 48]) { r(x, 24, 3, 27, p); r(x, 24, 4, 2, '#f0dfb8'); r(x + 2, 26, 1, 25, s); } r(14, 48, 38, 3, s);
  timpano(r, 33, 28, 7, 4, p, '#f0dfb8'); r(27, 32, 13, 19, p); r(29, 34, 9, 17, K); r(30, 35, 7, 16, '#4a3230'); r(31, 37, 1, 10, '#6a4a3c');
  for (const [x, y, q] of [[16, 41, 2.500], [50, 28, 2.500], [3, 48, 3], [62, 47, 3], [25, 21, 2]]) { e(x, y, q, q * .8, '#4f8a3f'); r(x - 1, y - 1, 2, 1, '#9bd05a'); }
  e(17, 51, 9, 4, '#a39880'); e(17, 50, 8, 3, '#d8ccb0'); e(17, 50, 6, 2, '#5f9cb8'); r(16, 43, 2, 7, '#c4b797'); e(17, 43, 4.500, 1.600, '#d8ccb0'); r(16, 40, 2, 2, '#c4b797'); r(14, 43, 6, 1, '#8fd0e0');
});
/** Sant'Antonio, il convento dei Francescani di Oriolo: facciata crema con gli stucchi, colonna con la croce, le ali dei frati. */
export const convento = () => telaF(74, 54, (r, e) => {
  const m = '#efe2b4', b = '#fffaf0', w = '#cda57c';
  for (const [x, l] of [[2, 20], [48, 24]]) { coppi(r, x - 1, 22, l + 2, 7); muro(r, x, 29, l, 22, w, x); r(x, 48, l, 3, '#a8845f'); }
  for (const x of [6, 14, 53, 60, 67]) finestra(r, x, 32, 3, 4); for (const x of [6, 14]) finestra(r, x, 41, 3, 4); r(59, 39, 9, 12, '#e6d8b6'); e(63.500, 41, 3.500, 3, K); r(60, 41, 7, 10, K); r(61, 42, 5, 9, '#5a3a2c'); r(53, 41, 3, 4, '#4a3a44');
  muro(r, 47, 14, 8, 9, '#c08a58', 2); coppi(r, 46, 11, 10, 3); r(49, 16, 4, 5, K); r(50, 17, 2, 2, '#e9bf57');
  muro(r, 20, 21, 29, 30, m, 3); timpano(r, 34, 10, 16, 10, m, b); r(18, 20, 33, 2, b); r(18, 22, 33, 1, '#c9b98a'); r(28, 16, 13, 1, b); r(31, 14, 7, 1, b); croce(r, 34, 3); r(32, 10, 5, 1, '#8a5a4a');
  for (const x of [20, 45]) { r(x, 23, 4, 28, b); r(x + 3, 23, 1, 28, '#d8cba8'); } r(20, 48, 29, 3, '#cfc0a0');
  r(30, 24, 9, 8, b); r(31, 25, 7, 6, '#38506a'); r(34, 25, 1, 6, '#8fb8d0'); r(26, 25, 3, 2, b); r(40, 25, 3, 2, b);
  timpano(r, 34, 33, 6, 3, b, '#d8cba8'); r(29, 36, 11, 15, b); r(31, 38, 7, 13, K); r(32, 39, 5, 12, '#5a3a2c'); for (const x of [25, 41]) { r(x, 39, 3, 6, b); r(x + .5, 40, 2, 4, '#c0604a'); }
  r(20, 50, 12, 3, '#a39880'); r(25, 34, 2, 16, '#a39880'); r(24, 48, 4, 3, '#c4b797'); r(24, 33, 4, 1, '#c4b797'); r(25, 27, 1, 6, K); r(23, 29, 5, 1, K);
  e(6, 51, 4, 2.500, '#3a8a3f'); e(70, 51, 3.500, 2.500, '#3a8a3f');
});
/** La Diosilla: il salto d'acqua sulla parete di tufo macchiata di ruggine, con la pozza lattiginosa. */
export const diosilla = () => telaF(62, 52, (r, e) => {
  const t = '#7d6a55';
  for (let x = 2; x < 60; x++) { const d = Math.abs(x - 31), cima = 10 + (d * d / 90 | 0) + (caso(x) * 3 | 0); for (let y = cima; y < 38 - (d > 22 ? (d - 22) * 1.200 : 0); y++) r(x, y, 1, 1, caso((x >> 2) * 5 + (y >> 1) * 11) < .22 ? tono(t, -.3) : (y + (x >> 3)) % 6 === 0 ? tono(t, -.2) : caso(x * 3 + y) < .14 ? tono(t, .25) : t); r(x, cima - 1, 1, 3, caso(x + 9) < .5 ? '#6fb048' : '#4f8a3f'); }
  for (const [x, y, w, h] of [[23, 13, 5, 11], [35, 12, 7, 9], [9, 16, 6, 8], [47, 18, 5, 7]]) for (let i = 0; i < w * 2; i++) { const l = h * (.45 + caso(i * 3 + x) * .75), t = y + caso(i + x * 5) * 3; r(x + i / 2, t, .5, l, '#c9742f'); r(x + i / 2, t + .5, .5, l * .72, caso(i * 7 + x) < .4 ? '#f2b868' : '#e09040'); }
  r(28, 8, 7, 28, '#cfeaf2'); for (let i = 0; i < 26; i++) r(28 + (caso(i) * 7 | 0), 9 + (caso(i + 30) * 24 | 0), 1, 3, i % 3 ? '#ffffff' : '#8fc4dc'); r(27, 7, 9, 3, '#9fd4e4');
  e(31, 42, 25, 8, '#c9783a'); e(31, 42, 23, 6.500, '#e6b27a'); e(31, 41.500, 20, 5, '#cfe2d2'); e(29, 41, 12, 2.800, '#eaf6ec'); e(31.500, 37, 6, 2.500, '#ffffff'); r(20, 44, 6, 1, '#a9cfc4'); r(38, 43, 7, 1, '#a9cfc4');
  for (const [x, y, q] of [[7, 41, 5], [54, 42, 5], [46, 36, 4], [16, 37, 4], [49, 47, 3.500], [13, 47, 3]]) { e(x, y, q, q * .7, '#6f655f'); e(x - .5, y - .5, q * .86, q * .55, '#8f847c'); e(x - 1, y - 1, q * .6, q * .32, '#b9aea4'); e(x - 1.5, y - 1.5, q * .25, q * .12, '#dcd2c8'); r(x + 1, y - .5, .5, 1.5, '#6f655f'); r(x + 1.5, y + 1, 1.5, .5, '#6f655f'); r(x - 2, y + 1.5, 3, .5, '#c9783a'); }
  for (const x of [5, 19, 42, 57]) { r(x, 33, 1, 5, '#8ccf52'); r(x + 2, 32, 1, 6, '#5fa53e'); r(x - 2, 34, 1, 4, '#5fa53e'); }
});
