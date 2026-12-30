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
/** La chiesetta della Madonnella: muro bianco a capanna, portone rosso, oblò e finestre di peperino, le rose che si arrampicano. */
export const madonnella = () => telaF(60, 52, (r, e) => {
  const m = '#f4f0e6', p = '#6b615c', alto = (x: number) => 14 + Math.abs(x - 29) * .6;
  for (const [x, y, a, b] of [[44, 15, 9, 7], [50, 24, 7, 8], [52, 36, 6, 7]]) { e(x, y, a, b, '#4a8636'); e(x - 1, y - 1.5, a * .7, b * .6, '#6fb048'); e(x - 2, y - 3, a * .35, b * .3, '#8cc858'); }
  e(30, 48, 29, 3.500, '#6fb048');
  for (let i = 0; i < 23; i++) { const x = 34 + i, y = 50.5 - i * i * .004; r(x, y - .5, 1, 1.5, i % 4 ? '#e6dcc4' : '#cfc2a4'); }
  for (let i = 0; i < 72; i++) { const x = 11 + i / 2, y = Math.round(alto(x) * 2) / 2; r(x, y, .5, 47 - y, m); r(x, y + 2, .5, 1.5, '#b9b2ad'); }
  for (let i = 0; i < 34; i++) { const x = 12 + caso(i * 3 + 1) * 33, y = 28 + caso(i * 7 + 2) * 17; r(x, y, 1 + caso(i) * 2, .5, caso(i * 5) < .6 ? '#dcd6c8' : '#ffffff'); }
  r(46, 25, 1, 22, '#cdc6ba'); r(11, 45, 36, 2, '#a39a8e'); r(11, 45, 36, .5, '#c4bbae'); for (let i = 0; i < 7; i++) r(13 + i * 5, 45.5, .5, 1.5, '#857c72');
  // tetto: travetti scuri sotto, coppi chiari sopra, sporge ai lati
  for (let i = 0; i < 88; i++) { const x = 7 + i / 2, y = Math.round((alto(x) - 1.5) * 2) / 2, t = i % 5; r(x, y, .5, 2, t === 4 ? '#8d6a52' : t === 1 ? '#e6c3a0' : caso((i / 5 | 0) * 9) < .4 ? '#c99a78' : '#b98a6c'); r(x, y + 2, .5, .5, '#4f3d3a'); if (i % 14 < 4) r(x, y + 2.5, .5, 1.5, '#4f3d3a'); }
  r(28, 11, 2.5, 2.5, '#a39a8e'); r(29, 4.5, .5, 7, '#3a3040'); r(27.5, 6.5, 3.5, .5, '#3a3040');
  const pietra = (x: number, y: number, w: number, h: number) => { r(x, y, w, h, p); for (let i = 0; i < w * h / 4; i++) r(x + caso(i * 3 + x) * (w - 1), y + caso(i * 5 + y) * (h - .5), 1, .5, i % 2 ? '#857a74' : '#554b48'); r(x, y, w, .5, '#92877f'); };
  // oblò
  e(28.500, 22.500, 3.200, 3.200, p); e(28.500, 22.500, 2.200, 2.200, '#2f2a38'); r(28.5, 20.5, .5, 4.5, '#857a74'); r(26.5, 22.5, 4.5, .5, '#857a74');
  // finestre con la grata
  for (const x of [15, 37]) { pietra(x, 31, 6, 8); r(x + 1.5, 33, 3, 4, '#241f2c'); r(x + 2.75, 33, .5, 4, '#7b7f8c'); r(x + 1.5, 34.75, 3, .5, '#7b7f8c'); r(x + .5, 39, 5.5, .5, '#cdc6ba'); }
  // portone
  pietra(23.5, 28.5, 12, 17.500); r(25.5, 31, 8, 15, '#b0503c'); r(29.25, 31, .5, 15, '#6e2c24'); for (let y = 32.5; y < 45; y += 2) { r(25.5, y, 8, .5, '#8a3a2c'); r(26, y + .5, 3, .5, '#cf6e54'); r(30, y + .5, 3, .5, '#cf6e54'); } r(25.5, 31, 8, .5, '#6e2c24'); r(30.25, 38, .5, 1, '#f0d060'); r(24, 45.5, 11, 1.500, '#c4bbae');
  // rose rampicanti: due ceppi ai lati della porta, si incontrano sopra
  const ramo = (l: number[][], n: number) => { for (let k = 0; k < l.length - 1; k++) for (let i = 0; i < 24; i++) { const t = i / 24, x = l[k][0] + (l[k + 1][0] - l[k][0]) * t, y = l[k][1] + (l[k + 1][1] - l[k][1]) * t; r(x, y, .5, .5, '#6a4a34'); const q = caso(i * 7 + k * 31 + n * 97); if (k && q < .62) { const a = (caso(i * 11 + n + k * 5) - .5) * 5, b = (caso(i * 13 + n * 3 + k) - .5) * 4; r(x + a, y + b, q < .3 ? 1.5 : 1, 1, q < .2 ? '#6fb048' : q < .42 ? '#4a8636' : '#35682c'); if (q < .06) r(x + a + 1, y + b, 1, 1, '#f08aa0'); } } };
  ramo([[21, 46], [20.5, 39], [20.5, 30], [22, 24], [25, 19.5], [29, 18]], 1); ramo([[20, 46], [17.5, 41], [21.5, 29], [18, 25.5]], 2); ramo([[37, 46], [36, 38], [36, 30], [36.5, 24], [33, 20], [30, 18.5]], 3); ramo([[38, 46], [40.5, 41], [37, 30], [41, 27], [45, 29.5]], 4);
  // il lauro a sinistra, davanti alla facciata, e i pali a destra
  r(7, 34, 2, 14, '#5f4430'); r(7, 34, .5, 14, '#8a6648'); for (const [x, y, a, b] of [[8, 22, 6.500, 10], [12, 17, 6, 6], [7, 31, 6, 5], [13, 25, 4, 4]]) { e(x, y, a, b, '#2f6b3c'); e(x - .5, y - 1.5, a * .72, b * .66, '#3f7a38'); e(x - 1.5, y - 3, a * .4, b * .34, '#5a9a3c'); }
  for (const [x, y] of [[50.5, 35], [56, 33]]) { r(x, y, 1.5, 48 - y, '#8d8378'); r(x, y, .5, 48 - y, '#b9afa2'); r(x, y, 1.5, .5, '#c9c0b4'); } r(52, 37, 4, 1, '#8d8378'); r(52, 42, 4, 1, '#8d8378'); r(52, 37, 4, .5, '#b9afa2');
  for (let i = 0; i < 22; i++) r(5 + caso(i * 9) * 46, 46.5 + caso(i * 4) * 2, .5, 1, i % 2 ? '#4a8636' : '#a6d860');
});
/* ---------- il castelletto del Ghetto: il gruppetto di case della piazza ---------- */
type E = (x: number, y: number, a: number, b: number, c: string) => void;
/** Finestra con le persiane aperte, o chiuse. */
const persiane = (r: R, x: number, y: number, c: string, chiuse = false, h = 5) => { r(x - .5, y - 1, 4, 1, '#d8cbb0'); if (chiuse) { r(x - .5, y, 4, h, tono(c, -.3)); r(x, y, 1.500, h, c); r(x + 1.500, y, 1.500, h, tono(c, -.1)); for (let j = 1; j < h; j++) r(x, y + j, 3, .5, tono(c, -.36)); } else { r(x, y, 3, h, '#3a4a60'); r(x, y, 3, h / 2, '#8fc4dc'); r(x + 1.250, y, .5, h, '#f4ecd8'); r(x, y, .5, 1, '#ffffff'); for (const a of [x - 2, x + 3]) { r(a, y, 2, h, c); r(a, y, .5, h, tono(c, .25)); for (let j = 1; j < h; j++) r(a, y + j, 2, .5, tono(c, -.3)); } } r(x - 1, y + h, 5, .5, '#efe4cc'); r(x - 1, y + h + .5, 5, .5, '#8f8068'); };
/** Vaso di fiori. */
const vaso = (r: R, e: E, x: number, y: number, c: string) => { r(x, y - 2, 3, 2, '#b5603a'); r(x, y - 2, 3, .5, '#d88a5c'); e(x + 1.500, y - 3, 2, 1.500, '#4f8a3f'); r(x, y - 4, 1, 1, c); r(x + 1.500, y - 4.500, 1, 1, c); r(x + 2.500, y - 3, .5, .5, '#ffffff'); };
/** La casa di pietra: due finestre, il cornicione di coppi, il portone ad arco. base in y. */
const torreG = (r: R, e: E, x: number, y: number, w: number, h: number) => {
  const t = y - h, c = '#b9a27c', m = Math.round(h * .58); muro(r, x, t + 3, w, h - 3, c, 7); for (let i = 0; i < w * h / 7; i++) { const a = x + caso(i * 3 + 5) * (w - 2), b = t + 4 + caso(i * 7 + 1) * (h - 6), k = caso(i * 11); r(a, b, 1 + (i % 3) * .5, 1, k < .3 ? '#8f7a5a' : k < .5 ? '#d8c6a0' : k < .62 ? '#a8794a' : '#a8946e'); r(a, b + 1, 1.500, .5, '#83704f'); }
  coppi(r, x - 1.500, t, w + 3, 3.500); r(x - 1, t + 3.500, w + 2, .5, '#6a5440'); for (let a = x + 1; a < x + w - 1; a += 3) r(a, t + 5, 1.500, .5, '#7a5a40');
  const f = x + w * .5 - 1.500; r(f - 1.500, t + 6.500, 6, 7.500, '#d0c4ac'); persiane(r, f, t + 8, '#6a5a4c', true, 4.500); if (h > 38) { r(f - 1.500, t + 16.500, 6, 7.500, '#d0c4ac'); persiane(r, f, t + 18, '#6a5a4c', true, 4.500); }
  coppi(r, x - 1.500, t + m, w + 3, 2); r(x - 1, t + m + 2, w + 2, 1, '#cfc4b0'); r(x - 1, t + m + 3, w + 2, .5, '#7a6a54');
  const px = x + w * .5 - 3.500, ph = 10; e(px + 3.500, y - ph + 3, 4.500, 4.500, '#a8603c'); r(px - 1, y - ph + 3, 9, ph - 3, '#a8603c'); for (let i = 0; i < 6; i++) r(px - 1, y - ph + 4 + i * 1.500, 9, .5, '#8a4a30'); e(px + 3.500, y - ph + 3.500, 3.500, 3.500, '#4a4650'); r(px, y - ph + 3.500, 7, ph - 3.500, '#8d93a4'); r(px + 3.250, y - ph + 3, .5, ph - 3, '#5a5f70'); for (let i = -2; i < 4; i++) r(px + 1 + i + 1.500, y - ph + 1.500, .5, 2, '#b8bcc6'); r(px, y - ph + 4, .5, ph - 4, '#c0c5d2');
  r(x + .5, t + 4, .5, h - 4, '#8a5a3c'); e(x + w - 3, y - 7, 1.500, 1.200, '#6fb048'); r(x + w - 3.500, y - 8, 1, 1, '#ff8a4a');
};
/** La casetta gialla stretta, col comignolo. */
const giallaG = (r: R, x: number, y: number, w: number, h: number) => { const t = y - h; r(x + w - 4, t - 4, 3, 5, '#c8784c'); r(x + w - 4.500, t - 5, 4, 1, '#8a4a30'); r(x, t + 3, w, h - 3, '#e6b84e'); r(x, t + 3, .5, h - 3, '#f8d880'); r(x + w - 1, t + 3, 1, h - 3, '#c09238'); for (let i = 0; i < 12; i++) r(x + 1 + caso(i) * (w - 3), t + 5 + caso(i + 9) * (h - 7), 1.500, .5, i % 2 ? '#d2a240' : '#f4cc6a'); coppi(r, x - .5, t, w + 1, 3.500); if (w > 6) { persiane(r, x + w / 2 - 1.500, t + 7, '#7a4a34', true, 4); r(x + w / 2 - 1.500, y - 7, 4, 7, '#5a3a2c'); r(x + w / 2 - 1.500, y - 7, 4, .5, '#d8cbb0'); } };
/** La casa grigia col balcone fiorito. */
const balconeG = (r: R, e: E, x: number, y: number, w: number, h: number) => { const t = y - h, c = '#b8ac96'; r(x, t + 3, w, h - 3, c); r(x, t + 3, .5, h - 3, tono(c, .3)); r(x + w - 1, t + 3, 1, h - 3, tono(c, -.2)); for (let i = 0; i < w * h / 16; i++) { const k = caso(i * 5); r(x + 1 + caso(i) * (w - 4), t + 5 + caso(i + 31) * (h - 7), 1 + k * 2.500, .5 + (i % 2) * .5, k < .5 ? '#a39680' : k < .8 ? '#c8beaa' : '#8f8068'); }
  coppi(r, x - 1, t, w + 2, 3.500); r(x - .5, t + 3.500, w + 1, .5, '#6a4a34'); const b = t + 13; for (let a = x + 3; a < x + w - 5; a += 8) persiane(r, a, t + 6, '#8a4a34', true, 7);
  r(x + .5, b, w - 1, 1.500, '#e0d8c8'); r(x + .5, b + 1.500, w - 1, .5, '#7a6e5c'); r(x + .5, b - 4, w - 1, .5, '#2f5a4a'); for (let a = x + 1; a < x + w - 1; a += 1) r(a, b - 3.500, .5, 3.500, '#3f7a62'); for (let a = x + 2, i = 0; a < x + w - 4; a += 4.500, i++) { e(a + 1, b - 4, 1.800, 1.200, '#5f9a48'); r(a, b - 5, 1, 1, ['#ff5a7a', '#ffffff', '#c88af0'][i % 3]); r(a + 1.500, b - 4.500, 1, 1, ['#ff8fae', '#ffd23f', '#ff5a7a'][i % 3]); }
  r(x + 2.500, y - 9, 4, 9, '#4a3a3a'); r(x + 2, y - 9.500, 5, 1, '#8f8068'); r(x + 3, y - 8, .5, 7, '#6a5450'); persiane(r, x + w - 6, y - 9, '#3a3040', true, 4); vaso(r, e, x + w - 6, y - 3, '#c88af0'); vaso(r, e, x + 8, y, '#ff5a4a'); };
/** La casa crema a capanna, con la scala di fuori e le persiane verdi. */
const scalaG = (r: R, e: E, x: number, y: number, w: number, h: number) => { const c = '#f0e2c0', cx = w * .5, alto = (a: number) => y - h + 1 + Math.abs(a - cx) * .32; for (let i = 0; i < w * 2; i++) { const a = i / 2, t = Math.round(alto(a) * 2) / 2; r(x + a, t, .5, y - t, a > w - 1.500 ? tono(c, -.16) : a < .5 ? '#fffaf0' : c); } for (let i = 0; i < 26; i++) r(x + 1 + caso(i) * (w - 4), y - h * .7 + caso(i + 5) * h * .66, 1.500, .5, i % 2 ? '#dccba4' : '#fbf2da');
  for (let i = -4; i < w * 2 + 4; i++) { const a = i / 2, t = Math.round((alto(a) - 1.500) * 2) / 2, k = (i + 40) % 5; r(x + a, t, .5, 2, k === 4 ? '#8a4a30' : k === 1 ? '#e09a70' : '#c07a50'); r(x + a, t + 2, .5, .5, '#6a3a28'); if ((i + 40) % 12 < 2) r(x + a, t + 2.500, .5, 1, '#7a4a2c'); }
  const g = '#2f7a52'; persiane(r, x + 6, y - h + 9, g); r(x + w - 9, y - h + 9, 5, 9, '#d8cbb0'); r(x + w - 8.500, y - h + 9.500, 4, 8.500, g); r(x + w - 8.500, y - h + 9.500, .5, 8.500, tono(g, .3)); r(x + w - 5.500, y - h + 14, .5, 1, '#ffd23f'); coppi(r, x + w - 11, y - h + 6.500, 9, 2);
  const cima = y - h + 18, n = Math.max(4, Math.round((y - cima) / 1.500)); for (let k = 0; k < n; k++) { const b = cima + k * (y - cima) / n, a = x + w - 10 - k * 1.500; r(a, b, 3, y - b, k % 2 ? '#c4b490' : '#ccbc98'); r(a, b, 3, .5, '#fff6da'); r(a, b - 3, .5, 3, '#8a6a4a'); } r(x + w - 9, cima, 7, 1, '#fff6da'); r(x + w - 7, cima + 1, 5, y - cima - 1, tono(c, -.08)); r(x + w - 6, y - 6, 3, 6, g); r(x + w - 6, y - 6, 3, .5, tono(g, .3));
  coppi(r, x + 2.500, y - 10.500, 8, 1.500); r(x + 3.500, y - 8.500, 6, 4, '#fffaf0'); r(x + 4, y - 8, 5, 3, '#6fa8c4'); r(x + 6.250, y - 8, .5, 3, '#fffaf0'); r(x + 4, y - 8, 1, 1, '#e4fbff'); e(x + 2, y - .5, 2, 1.200, '#5f9a48'); };
const lampione = (r: R, x: number, y: number, h = 22) => { r(x, y - h + 5, 1, h - 5, '#2f2a35'); r(x, y - h + 5, .5, h - 5, '#6a6478'); r(x - .5, y - 1, 2, 1, '#2f2a35'); r(x - 1.500, y - h, 4, 1, '#2f2a35'); r(x - 1, y - h + 1, 3, 3.500, '#ffe38a'); r(x - 1, y - h + 1, 1, 2, '#fffbe0'); r(x - .5, y - h - 1, 2, 1, '#2f2a35'); r(x - 1, y - h + 4.500, 3, .5, '#2f2a35'); };
/** Lo spiazzo di sampietrini davanti alle case. */
const spiazzo = (r: R, x: number, y: number, w: number, h: number) => { for (let j = 0; j < h; j += 1.500) { const m = Math.max(0, 3 - Math.min(j, h - 1.500 - j) * 1.500); for (let a = m - (j % 3 ? 1 : 0); a < w - m; a += 2) { const X = Math.max(m, a), l = Math.min(a + 2, w - m) - X; if (l <= 0) continue; const k = caso(a * 3 + j * 17); r(x + X, y + j, l, 1.500, '#6c6773'); r(x + X, y + j, Math.max(.5, l - .5), 1, ['#a9a4ae', '#9a959f', '#b8b3bb', '#8f8a95'][k * 4 | 0]); } } };
/** Cinque versioni del castelletto: 1 la casa di pietra da sola, 2 pietra, gialla e balcone, 3 la scala davanti e la pietra dietro, 4 tutta la piazzetta, 5 il castelletto chiuso dal muro con la ringhiera. */
export const castelletto = (v: number) => () => telaF(66, 60, (r, e) => {
  if (v === 1) { spiazzo(r, 8, 50, 50, 9); torreG(r, e, 18, 54, 28, 48); vaso(r, e, 47, 56, '#c88af0'); lampione(r, 54, 57, 26); r(8, 49, 10, 5, '#a8946e'); r(8, 49, 10, .5, '#d8c6a0'); e(12, 48, 4, 2, '#5f9a48'); r(10, 47, 1, 1, '#ff8fae'); r(13, 46.500, 1, 1, '#ffd23f'); }
  if (v === 2) { spiazzo(r, 1, 50, 64, 9); balconeG(r, e, 37, 53, 26, 30); giallaG(r, 29, 53, 9, 32); torreG(r, e, 4, 55, 25, 46); vaso(r, e, 31, 57, '#ffd23f'); lampione(r, 63, 59, 22); }
  if (v === 3) { spiazzo(r, 1, 50, 64, 9); torreG(r, e, 38, 50, 22, 44); balconeG(r, e, 53, 53, 11, 28); scalaG(r, e, 3, 56, 36, 32); vaso(r, e, 42, 55, '#ff5a7a'); vaso(r, e, 47, 56, '#c88af0'); lampione(r, 60, 59, 20); }
  if (v === 4) { spiazzo(r, 1, 38, 64, 21); torreG(r, e, 3, 40, 22, 39); giallaG(r, 25, 39, 9, 26); balconeG(r, e, 34, 40, 29, 27); scalaG(r, e, 2, 58, 30, 26); lampione(r, 38, 55, 19); vaso(r, e, 43, 45, '#ff5a7a'); vaso(r, e, 57, 47, '#c88af0'); r(48, 52, 16, 6, '#a8946e'); r(48, 52, 16, .5, '#d8c6a0'); for (let i = 0; i < 7; i++) r(48 + i * 2.500, 54 + (i % 2) * 1.500, 2, .5, '#83704f'); e(54, 51, 5, 2.500, '#6fae5a'); e(60, 51, 3, 2, '#4f8a3f'); for (const a of [51, 54, 58, 61]) r(a, 49.500, 1, 1, '#ff8fae'); }
  if (v === 5) { spiazzo(r, 2, 44, 62, 12); balconeG(r, e, 42, 48, 21, 27); giallaG(r, 35, 47, 8, 30); scalaG(r, e, 1, 49, 24, 26); torreG(r, e, 20, 50, 20, 47); vaso(r, e, 41, 51, '#c88af0'); muro(r, 1, 53, 25, 6, '#9a8468', 4); muro(r, 40, 53, 25, 6, '#9a8468', 5); for (const m of [1, 40]) { r(m, 52.500, 25, .5, '#cbb898'); r(m, 48.500, 25, .5, '#2f2a35'); for (let a = 0; a < 25; a += 1.500) r(m + a, 48, .5, 4.500, '#3a3542'); } e(10, 52, 4, 2, '#5f9a48'); e(54, 52, 5, 2, '#6fae5a'); for (const a of [8, 11, 51, 55, 57]) r(a, 50.500, 1, 1, '#ff8fae'); lampione(r, 25, 59, 20); lampione(r, 40, 59, 20); }
});
/** Il campo sportivo visto dall'alto: erba a strisce, righe bianche, porte, panchine e la tribunetta. */
export const campoSportivo = () => telaF(50, 38, (r, e) => {
  r(1, 6, 48, 31, '#b98a5a'); for (let i = 0; i < 70; i++) r(1.500 + caso(i) * 46, 6.500 + caso(i + 60) * 29.500, 1, .5, i % 2 ? '#a87848' : '#cfa070');
  const X = 3, Y = 9, L = 44, A = 25; for (let k = 0; k < 11; k++) { const c = k % 2 ? '#5fae4a' : '#74c45a'; r(X + k * 4, Y, 4, A, c); for (let i = 0; i < 9; i++) r(X + k * 4 + caso(i + k * 31) * 3.500, Y + caso(i * 3 + k * 7) * (A - 1), .5, 1, tono(c, i % 2 ? .2 : -.18)); }
  const b = '#fbfff4', x0 = X + 1.500, y0 = Y + 1.500, l = L - 3, a = A - 3, cy = Y + A / 2, cx = X + L / 2, quadro = (p: number, q: number, u: number, v: number) => { r(p, q, u, .5, b); r(p, q + v - .5, u, .5, b); r(p, q, .5, v, b); r(p + u - .5, q, .5, v, b); };
  quadro(x0, y0, l, a); r(cx - .25, y0, .5, a, b); for (let i = 0; i < 60; i++) r(Math.round((cx + Math.cos(i / 60 * 6.283) * 4) * 2) / 2 - .25, Math.round((cy + Math.sin(i / 60 * 6.283) * 4) * 2) / 2 - .25, .5, .5, b); quadro(x0, cy - 6, 6.500, 12); quadro(x0, cy - 3, 2.500, 6); quadro(x0 + l - 6.500, cy - 6, 6.500, 12); quadro(x0 + l - 2.500, cy - 3, 2.500, 6);
  for (const p of [x0 - 1.500, x0 + l]) { r(p, cy - 2.500, 1.500, 5, '#dfe8e4'); r(p, cy - 2.500, 1.500, .5, '#ffffff'); r(p, cy + 2, 1.500, .5, '#ffffff'); r(p + .5, cy - 2, .5, 4, '#a8b4b0'); }
  r(12, 1.500, 26, 6, '#8f97a3'); for (let j = 0; j < 3; j++) { r(12, 2.500 + j * 1.700, 26, 1.700, j % 2 ? '#aab2be' : '#c4cad4'); for (let i = 0; i < 12; i++) if (caso(i * 5 + j * 11) < .55) r(12.500 + i * 2.100, 2.500 + j * 1.700, 1, 1, ['#6fc3ea', '#ffffff', '#1f8a4c', '#ffc61a', '#d3202c'][(i + j) % 5]); } r(11, 0, 28, 2, '#b5533f'); r(11, 0, 28, .5, '#e08a6a');
  for (const p of [16, 28]) { r(p, 34.500, 6, 2, '#5a7aa8'); r(p, 34.500, 6, .5, '#a8c4e4'); }
  for (const [p, q, c] of [[14, 17, '#6fc3ea'], [19, 26, '#6fc3ea'], [29, 15, '#6fc3ea'], [33, 26, '#d3202c'], [22, 19, '#d3202c'], [38, 20, '#d3202c']] as [number, number, string][]) { r(p, q, 1.500, 1.500, c); r(p + .5, q - .5, .5, .5, '#5a3520'); r(p, q + 1.500, 2, .5, '#3a7a3488'); } e(27, 23, .7, .7, '#ffffff');
});
/** La Mola di Oriolo: il mulino alto di pietra sullo sperone di tufo, la cascata di traverso e il laghetto verde da cui parte il Mignone. */
export const mola = () => telaF(76, 70, (r, e) => {
  for (const [x, y, a, b, c] of [[8, 26, 8, 9, '#3a7a3a'], [66, 24, 9, 10, '#3a7a3a'], [58, 18, 7, 7, '#4a8a3f'], [16, 20, 6, 7, '#4a8a3f'], [70, 36, 6, 7, '#2f6a34']] as [number, number, number, number, string][]) { r(x - 1, y + b - 2, 2, 10, '#6a4a34'); e(x, y, a, b, c); e(x - 1.500, y - 2, a * .7, b * .6, tono(c, .22)); for (let i = 0; i < 16; i++) r(x + (caso(i * 3 + x) - .5) * a * 1.500, y + (caso(i * 7 + y) - .5) * b * 1.400, 1, .5, tono(c, i % 2 ? .45 : -.3)); }
  // lo sperone di tufo
  for (let i = 0; i < 136; i++) { const x = 4 + i / 2, cima = 35 + Math.abs(caso((x / 3 | 0) * 5)) * 3 + (x < 12 ? (12 - x) * .8 : 0) + (x > 62 ? (x - 62) * .9 : 0); for (let y = cima; y < 58; y += .5) { const k = caso((x / 3 | 0) * 7 + (y / 2 | 0) * 13), g = y - cima; r(x, y, .5, .5, g < 1 ? '#8a7a58' : k < .2 ? '#8f7a55' : k < .4 ? '#c8ac78' : k < .5 ? '#a8794a' : (y * 2 | 0) % 7 === 0 ? '#96805a' : '#b59a68'); } r(x, cima - 1, .5, 2, caso(i) < .5 ? '#6fb048' : '#4f8a3f'); if (caso(i * 3) < .12) for (let k = 0; k < 7; k++) r(x + Math.sin(k) * .5, cima + 1 + k, .5, 1, k % 2 ? '#4f8a3f' : '#7fb85a'); }
  // il mulino: facciata a capanna e fianco lungo
  const m = '#c0a67c', ruvido = (x: number, y: number, w: number, h: number, c: string, n: number) => { muro(r, x, y, w, h, c, n); for (let i = 0; i < w * h / 7; i++) r(x + caso(i * 3 + n) * (w - 2), y + caso(i * 7 + n) * (h - 1), 1 + (i % 3) * .5, .5 + (i % 2) * .5, ['#94805c', '#dcc8a0', '#a8855a'][i % 3]); };
  ruvido(20, 14, 20, 24, tono(m, -.12), 3); for (let j = 0; j < 8; j++) r(40 + j, 14 - j, 16 - 2 * j, 1, j % 3 ? m : tono(m, -.1)); ruvido(40, 14, 16, 24, m, 5); r(55, 14, 1, 24, tono(m, -.25)); r(39.500, 13, .5, 25, tono(m, -.3));
  for (let j = 0; j < 9; j++) { const c = ['#c98a5c', '#b5744a', '#d49a6c'][j % 3]; r(18 + j, 13.500 - j, 22.500, 1, c); for (let i = 0; i < 9; i++) r(18 + j + i * 2.500 + (j % 2), 13.500 - j, .5, 1, tono(c, -.35)); } r(17.500, 14, 23, 1, '#7a4a34'); for (let j = 0; j < 9; j++) { r(47 + j * 1.150, 5 + j * 1.050, 2.500, 1.500, '#b5744a'); r(47 - j * 1.050, 5 + j * 1.050, 1.500, 1.500, '#d49a6c'); }
  r(46.500, 27, 5, 11, '#a08560'); e(49, 28, 3, 3, '#a08560'); r(47, 28.500, 4, 9.500, '#3a2c28'); e(49, 28.800, 2, 2, '#3a2c28'); r(47.500, 29, 3, 9, '#6a4430'); r(49, 29, .5, 9, '#4a2e22'); for (const [x, y] of [[43, 17], [51, 17], [47.500, 9.500], [23, 18], [29, 18], [35, 18], [23, 27], [34, 27]]) { r(x - .5, y - .5, 3.500, 4.500, '#dcc8a0'); r(x, y, 2.500, 3.500, '#3a3440'); r(x, y, 2.500, 1, '#5a6a80'); r(x + 1, y, .5, 3.500, '#6a5648'); }
  // la ruota sul fianco
  e(25, 38, 7, 7, '#5a3a26'); e(25, 38, 6, 6, '#9c6a40'); e(25, 38, 4.300, 4.300, '#6f7a68'); for (let i = 0; i < 8; i++) { const c = Math.cos(i * .785), s = Math.sin(i * .785); for (let k = 0; k < 14; k++) r(25 + c * k / 2 - .25, 38 + s * k / 2 - .25, 1, 1, k > 11 ? '#5a3a26' : '#a8744a'); } e(25, 38, 1.500, 1.500, '#4a2e20');
  // la cascata di traverso e il laghetto
  e(36, 60, 32, 8, '#8a7a5a'); e(36, 60, 30.500, 7, '#2f8a7a'); e(36, 60, 27, 5.500, '#4aa892'); e(34, 60.500, 19, 3.500, '#6fc4ac'); for (let i = 0; i < 44; i++) { const y = 37 + i / 2, x = 45 - i * .21, w = 3 + i * .07; r(x, y, w, 1, '#d4eef0'); r(x + .5, y, 1, 1, '#ffffff'); r(x + w - 1, y, .5, 1, '#9ccfd8'); if (i % 5 === 0) r(x + 1.500, y, .5, 2, '#a8d8e0'); } e(37, 59.500, 6, 2, '#eafaf6'); e(36, 60, 3.500, 1.200, '#ffffff'); for (let i = 0; i < 16; i++) r(12 + caso(i) * 46, 56.500 + caso(i + 9) * 7, 3, .5, i % 2 ? '#a8e0d0' : '#3a9684');
  for (const [x, y, q] of [[7, 60, 3.500], [66, 59, 4], [62, 64, 2.500], [13, 65, 2.500]]) { e(x, y, q, q * .7, '#7d7468'); e(x - .5, y - .7, q * .7, q * .4, '#b0a698'); } for (const x of [4, 10, 60, 70]) for (let k = 0; k < 3; k++) r(x + k * 1.500, 62 - k % 2 * 2, .5, 6, k % 2 ? '#8ccf52' : '#5fa53e');
});

const erba = (r: R, e: (x: number, y: number, a: number, b: number, c: string) => void, cx: number, y: number, a: number, b = 3.5) => { e(cx, y, a, b, '#6fb048'); for (let i = 0; i < a * 1.4; i++) { const q = caso(i * 7 + cx) * 2 - 1; r(cx + q * a * .92, y + (caso(i * 3 + 1) - .4) * b, .5, 1.5, i % 3 ? '#4a8636' : '#a4d468'); } };
const chioma = (e: (x: number, y: number, a: number, b: number, c: string) => void, x: number, y: number, a: number, b: number) => { e(x, y, a, b, '#35682c'); e(x - .5, y - 1, a * .85, b * .8, '#4a8636'); e(x - 1.5, y - 2, a * .6, b * .5, '#6fb048'); e(x - 2.5, y - 3, a * .28, b * .25, '#8cc858'); };
const colombo = (r: R, x: number, y: number, v = 0) => { const c = v ? '#c9cdd8' : '#ffffff'; r(x, y, 2.5, 1.5, c); r(x + (v ? -.5 : 2), y - 1, 1, 1.5, c); r(x + (v ? -1 : 3), y - .5, .5, .5, '#e08a3a'); r(x + .5, y + 1, 1.5, .5, '#a9afbf'); };
/** Casale Palombara: il casale di pietra con la torre dei colombi. */
export const casalePalombara = () => telaF(68, 62, (r, e) => {
  chioma(e, 60, 36, 8, 10); r(59.5, 44, 2, 9, '#6a4a34'); erba(r, e, 34, 56, 33, 4);
  // il corpo del casale, con la scala esterna e la stalla
  muro(r, 24, 34, 32, 21, '#d8b98a', 3); coppi(r, 22, 26, 36, 9, '#c07a50'); r(22, 35, 36, 1, '#00000040');
  for (const x of [29, 38, 47]) finestra(r, x, 38, 3, 3.5);
  e(50, 49, 4, 4, '#8a6a4a'); r(46, 49, 8, 6, '#8a6a4a'); e(50, 49, 3, 3, '#33262c'); r(47, 49, 6, 6, '#33262c'); r(47, 52, 6, .5, '#7a5638'); r(47, 53.5, 6, .5, '#7a5638');
  r(37, 47, 5, 8, '#7a4a2c'); r(37.5, 47.5, 4, 7.5, '#96603a'); r(39.25, 47.5, .5, 7.5, '#5e3820'); r(36.5, 46.5, 6, 1, '#efdcb4'); r(40.5, 51, .5, .5, '#f0d060');
  r(51, 21.5, 4, 6, '#b99566'); r(50.5, 20.5, 5, 1.5, '#8d6a52'); r(51, 22, 1, 5, '#d8b98a');
  // la torre: buche dei colombi in fila sotto il tetto a punta
  muro(r, 7, 17, 17, 38, '#cfa878', 8); r(6, 29, 19, 1.5, '#efdcb4'); r(6, 30.5, 19, .5, '#8a6a4a');
  for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) { r(9 + i * 3.5, 18.5 + j * 3.5, 2, 2, '#3a2a30'); r(9 + i * 3.5, 20.5 + j * 3.5, 2.5, .5, '#efdcb4'); }
  for (let j = 0; j < 20; j++) { const q = 1 + j * .52; for (let i = -q * 2; i < q * 2; i++) { const X = Math.round(i) / 2, t = Math.abs(Math.round(i + j * .3)) % 5; r(15.5 + X, 7 + j / 2, .5, .5, tono('#b5533f', j % 5 === 4 ? -.3 : t === 4 ? -.24 : X < -q * .3 ? .24 : .02)); } } r(5, 17, 21, .5, '#5e2c24');
  r(15, 2, .5, 5.5, '#3a3040'); r(13, 3, 4, 1, '#3a3040'); r(16.5, 2, 1.5, 1, '#3a3040');
  finestra(r, 14, 34, 3, 4); r(12.5, 45, 6, 10, '#7a4a2c'); r(13, 45.5, 5, 9.5, '#96603a'); r(15.25, 45.5, .5, 9.5, '#5e3820'); r(12, 44, 7, 1, '#efdcb4');
  // i colombi
  colombo(r, 26, 24.5); colombo(r, 32, 24.5, 1); colombo(r, 41, 24.5); colombo(r, 9.5, 15.5, 1); colombo(r, 28, 57); colombo(r, 33, 58.5, 1); colombo(r, 24, 59);
  for (const [x, y] of [[29, 10], [36, 5], [41, 13]]) { r(x, y, 2, 1, '#ffffff'); r(x - 1.5, y - 1, 2, 1, '#ffffff'); r(x + 1.5, y - 1.5, 2, 1, '#e4e7ef'); r(x + 2, y + .5, 1, .5, '#a9afbf'); }
  // balla di fieno
  e(60, 54, 4.5, 4, '#b98a2c'); e(60, 53.5, 4, 3.5, '#e2b84a'); e(60, 53.5, 2.5, 2, '#c99c34'); e(60, 53.5, 1.2, 1, '#f0d078');
});
/** Monte Cavallo: la salita a scalini tra le case, con il cavallo legato alla fontanella. */
export const monteCavallo = () => telaF(56, 60, (r, e) => {
  erba(r, e, 28, 55, 27, 4);
  // il poggio di tufo su cui sta il vicolo
  for (let j = 0; j < 36; j++) { const q = 12 + j * .4; r(28 - q, 36 + j / 2, q * 2, .5, tono('#b98d5c', (caso(j * 3) - .5) * .18)); } for (let i = 0; i < 40; i++) r(6 + caso(i * 3) * 44, 40 + caso(i * 5 + 1) * 13, 1.5, .5, i % 2 ? '#94683e' : '#dcb888');
  // due case alte ai lati dell'arco
  muro(r, 8, 17, 15, 27, '#e0a878', 2); coppi(r, 6.5, 11, 18, 6.5, '#b86a48'); finestra(r, 11, 21, 3, 4); finestra(r, 17, 21, 3, 4); finestra(r, 11, 31, 3, 4);
  muro(r, 34, 13, 15, 31, '#e8d0a0', 5); coppi(r, 32.5, 7, 18, 6.5, '#c07a50'); finestra(r, 37, 17, 3, 4); finestra(r, 43, 17, 3, 4); finestra(r, 43, 28, 3, 4);
  for (const x of [37, 43]) for (let i = 0; i < 5; i++) r(x - .5 + i, 20.5, 1, 1, ['#e0405a', '#f59ac0', '#ffffff', '#e0405a', '#ffd23f'][i]);
  muro(r, 23, 21, 11, 9, '#cfa878', 4); coppi(r, 22.5, 18, 12, 3, '#b86a48'); e(28.5, 31, 4.5, 5, '#6b4a3a'); r(24, 31, 9, 6, '#6b4a3a'); e(28.5, 31.5, 3.5, 4, '#f2dfae'); r(25, 31, 7, 7, '#f2dfae'); r(25, 34, 7, 4, '#c8b48a');
  // gli scalini, sempre più larghi verso il basso
  for (let k = 0; k < 9; k++) { const y = 37 + k * 2, q = 4.5 + k * .85; r(28.5 - q, y, q * 2, 2, '#b8b0ac'); r(28.5 - q, y, q * 2, .5, '#e4ded8'); r(28.5 - q, y + 1.5, q * 2, .5, '#7c7478'); for (let i = 0; i < 3; i++) r(28.5 - q + caso(k * 7 + i) * q * 2, y + .5, .5, 1, '#948c90'); }
  // la fontanella con l'abbeveratoio
  r(6, 44, 4, 9, '#8f8a95'); r(6, 44, 4, 1, '#c4bfcc'); r(6.5, 45, .5, 7, '#b8b3bb'); r(10, 46, 2, .5, '#4a4450'); r(11.5, 46.5, .5, 3.5, '#9adcf4'); r(9, 50, 9, 4, '#7f7a86'); r(9, 50, 9, .5, '#c4bfcc'); r(9.5, 50.5, 8, 1, '#58b4d8'); r(11, 50.5, 2, .5, '#d8f4fc');
  // il cavallo, di profilo, col muso verso l'acqua
  const c = '#8a5230', s = '#5e3420', l = '#b0744a'; e(41.5, 46, 6.5, 3.6, s); e(41.5, 45.6, 6.2, 3.2, c); r(37, 43, 8, 1, l); e(46.5, 45.5, 2.6, 3, c);
  for (let i = 0; i < 9; i++) { const x = 37.5 - i * .5, y = 44 - i * .75; r(x - 1.5, y, 4, 2, c); r(x + 1.5, y - .5, 1.5, 2, '#2f1c18'); } r(29.5, 37, 5, 2.5, c); r(28.5, 38.5, 2.5, 2, c); r(28.5, 40, 2.5, .5, '#e8c8a8'); r(33, 35.5, 1, 2, c); r(34.5, 35.5, 1, 2, s); r(32, 37.5, .5, .5, '#160c14'); r(30.5, 37, .5, 3.5, '#c0303a'); r(29, 38, 5, .5, '#c0303a'); r(30, 37, 3, .5, l);
  for (const [x, h] of [[37, 0], [39.5, .5], [44.5, .5], [46.5, 0]]) { r(x, 48, 1.5, 6 - h, h ? s : c); r(x, 53.5 - h, 1.5, 1, '#241824'); } for (let i = 0; i < 14; i++) r(48.5 + Math.sin(i * .3) * .9, 43.5 + i * .5, 1.5, .5, i % 3 ? '#2f1c18' : '#4e3028');
});
/** Casalini: tre casette basse attorno all'aia, il pozzo e il pagliaio. */
export const casalini = () => telaF(74, 50, (r, e) => {
  chioma(e, 8, 17, 7, 9); r(7.5, 24, 2, 9, '#6a4a34'); chioma(e, 66, 16, 7, 9); r(65.5, 23, 2, 8, '#6a4a34'); erba(r, e, 37, 44, 36, 4.5); e(38, 43.5, 21, 4, '#d9bf8d'); e(37, 43, 17, 2.8, '#e8d2a4');
  const casetta = (x: number, y: number, w: number, h: number, m: string, t: string, n: number, d: number) => { muro(r, x, y, w, h, m, n); coppi(r, x - 1.5, y - 6, w + 3, 6.5, t); r(x, y + .5, w, .5, '#00000038'); r(x + w * d, y + h - 7, 4, 7, '#6a3c24'); r(x + w * d + .5, y + h - 6.5, 3, 6.5, '#8e5834'); r(x + w * d - .5, y + h - 7.5, 5, .5, '#efdcb4'); finestra(r, x + (d < .5 ? w - 5.5 : 2.5), y + 4, 3, 3); };
  r(20, 9, 3, 6, '#b99566'); r(19.5, 8.5, 4, 1, '#8d6a52'); for (const [x, y, q] of [[21, 6, 1.5], [22.5, 3.5, 2], [25, 1.5, 1.5]]) e(x, y, q, q * .8, '#e4e2e8c0');
  casetta(12, 20, 18, 14, '#d8b98a', '#c07a50', 2, .55); casetta(44, 19, 19, 14, '#e4c79a', '#b86a48', 6, .2); casetta(30, 17, 15, 14, '#cfa878', '#c98a5c', 9, .36);
  // panni stesi
  r(28, 33, .5, 7, '#6a4a34'); r(14, 35, .5, 6, '#6a4a34'); r(14, 35, 14, .5, '#efe6d4'); for (const [x, c, h] of [[16, '#ffffff', 4], [20, '#e0405a', 3], [24, '#6fc3ea', 3.5]] as [number, string, number][]) { r(x, 35.5, 3, h, c); r(x + 2.5, 35.5, .5, h, tono(c, -.2)); }
  // il pozzo
  r(35, 33, 1, 7, '#6a4a34'); r(43, 33, 1, 7, '#6a4a34'); for (let j = 0; j < 6; j++) r(39.5 - 2 - j, 30 + j / 2, 4 + j * 2, .5, tono('#b5533f', j % 2 ? -.12 : .12)); r(36, 34.5, 7, .5, '#4a3424'); r(39, 35, .5, 3, '#cfc2a4'); r(38.5, 37.5, 1.5, 1.5, '#8a8494');
  e(39.5, 43, 5, 2.5, '#7c7478'); r(34.5, 39.5, 10, 3.5, '#a39aa0'); for (let i = 0; i < 9; i++) r(35 + i * 1.1, 40 + (i % 3), .5, 1, '#7c7478'); e(39.5, 39.5, 5, 1.8, '#c8c0c4'); e(39.5, 39.5, 3.6, 1.1, '#2a2432');
  // il pagliaio
  for (let j = 0; j < 26; j++) { const q = Math.min(6, .8 + j * .42); r(60 - q, 29 + j / 2, q * 2, .5, tono('#e2b84a', (caso(j * 5) - .5) * .2)); } for (let i = 0; i < 34; i++) { const j = 4 + caso(i * 3) * 21, q = Math.min(5.5, .8 + j * .42); r(60 + (caso(i * 7) * 2 - 1) * q, 29 + j / 2, .5, 1.5, i % 2 ? '#b98a2c' : '#f6dc8c'); } r(59.75, 26, .5, 4, '#6a4a34');
  // due galline
  for (const [x, y, c] of [[27, 44, '#ffffff'], [49, 45, '#b5653a']] as [number, number, string][]) { r(x, y, 3, 2, c); r(x + 2.5, y - 1, 1, 1.5, c); r(x + 2.5, y - 1.5, 1, .5, '#e0303a'); r(x + 3.5, y - .5, .5, .5, '#f0b030'); r(x - .5, y - .5, 1, 1, tono(c, -.15)); r(x + 1, y + 2, .5, 1, '#d8902c'); }
});
