// Il Leone del Bernini della fontana di Monterano: di profilo, criniera a riccioli, zampa che batte la roccia, coda arricciata a terra.
// È "scolpito" una volta sola con volumi tondi e luce dall'alto; la stessa scultura serve per la schermata iniziale e per la fontana delle Rovine.
import { K, type R } from './sprite.ts';
type Volume = [x: number, y: number, z: number, rx: number, ry: number, tinta?: number];
const V: Volume[] = [];
/** Un arto o una coda: volumi in fila lungo una linea spezzata, con spessore che cambia. */
const tubo = (z: number, p: number[][], tinta = 0) => { for (let i = 0; i + 1 < p.length; i++) { const [a, b, r] = p[i], [c, d, s] = p[i + 1], n = Math.max(2, Math.ceil(Math.hypot(c - a, d - b) / 1.2)); for (let k = 0; k <= n; k++) { const q = k / n, m = r + (s - r) * q; V.push([a + (c - a) * q, b + (d - b) * q, z, m, m, tinta]); } } };
// lato lontano, più in ombra
tubo(-9, [[40, 46, 6], [42, 57, 4.4], [41, 68, 3.6], [38, 71, 3.6], [35, 71.500, 3]], -1);
tubo(-9, [[74, 42, 8], [69, 52, 6], [72, 61, 3.6], [68, 70, 3.4], [64, 71.500, 3]], -1);
// tronco, groppa e pancia
tubo(0, [[36, 34, 13], [48, 35, 11.5], [60, 33.500, 11], [72, 31.500, 11.5], [79, 33, 12]]);
tubo(1, [[41, 41, 10], [54, 42, 7.5], [66, 40, 6]]);
// zampa davanti vicina, tesa a battere la roccia
tubo(8, [[32, 42, 8.5], [28, 52, 6], [25, 61, 4.6], [22.500, 68, 4.4], [18, 71, 4.2], [14.500, 71.800, 3.2]]);
// zampa dietro vicina: coscia, garretto, piede
tubo(8, [[80, 38, 10.5], [79, 47, 8], [83, 55, 4.8], [87, 61, 4], [84, 69, 3.8], [79, 71.500, 3.6], [75, 72, 2.8]]);
// coda: scende lungo la coscia e si arriccia a terra
tubo(12, [[89, 29, 2.8], [94, 37, 2.6], [95, 47, 2.4], [92.500, 56, 2.4], [93, 64, 2.6], [97, 69, 3], [102, 70, 3.4], [106, 66, 3.6], [104, 61.500, 2.6]]);
// testa: muso, ciglia, mento
V.push([20, 22, 9, 11, 11.5], [10.500, 25, 13, 6.5, 5], [8, 23.500, 15, 3.4, 2.8], [12, 32, 10, 5, 3], [15, 17.500, 16, 4.6, 2.6], [21, 26, 15, 4, 4]);
// criniera: riccioli in giri concentrici dietro la faccia, poi sul collo e sul petto
for (const [cx, cy, a0, a1, r, n, m] of [[21, 21, -2.6, 1.9, 12, 11, 4], [23, 23, -2.3, 2, 17.500, 15, 4.3], [26, 28, -1.7, 2.1, 21.500, 15, 4.4]] as number[][]) for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * i / (n - 1), k = i % 2 ? 1.3 : 0; V.push([cx + Math.cos(a) * (r + k), cy + Math.sin(a) * (r + k), 13 - r * .28 + (i % 3) * .8, m, m * .86, 1]); }
for (const [x, y] of [[20, 37], [25, 40], [18, 42], [23, 46], [29, 45], [27, 51], [17, 9], [23, 6.500]]) V.push([x, y, 11, 4, 3.6, 1]);
export const LEONE = { w: 111, h: 77 };
const PIETRA = ['#4f4a52', '#746c69', '#978d82', '#b7ad9c', '#d3c9b6', '#ece4d0'], BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
/** Disegna la scultura: x, y angolo in alto a sinistra, s pixel per unità. destra = guarda a destra. */
export function scolpisci(r: R, x0: number, y0: number, s: number, destra = false) {
  const W = Math.ceil(LEONE.w * s), H = Math.ceil(LEONE.h * s), Z = new Float32Array(W * H).fill(-99), C = new Uint8Array(W * H);
  const L = [-.5, -.68, .54];
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const x = (i + .5) / s, y = (j + .5) / s; let z = -99, luce = 0;
    for (const [cx, cy, cz, rx, ry, t = 0] of V) { const u = (x - cx) / rx, v = (y - cy) / ry, q = 1 - u * u - v * v; if (q <= 0) continue; const m = Math.sqrt(q), h = cz + m * Math.min(rx, ry); if (h > z) { z = h; luce = u * L[0] + v * L[1] + m * L[2] + t * (t < 0 ? .3 : .02); } }
    if (z > -99) { Z[j * W + i] = z; const g = 2.250 + luce * 2.900 + (s > .6 ? (BAYER[(i & 3) + (j & 3) * 4] / 16 - .5) * .7 : 0); C[j * W + i] = 1 + Math.max(0, Math.min(5, Math.round(g))); }
  }
  // dove un volume sta davanti a un altro, una riga d'ombra: stacca riccioli e zampe
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const k = j * W + i; if (!C[k]) continue; const v = [i ? k - 1 : k, i < W - 1 ? k + 1 : k, j ? k - W : k]; const salto = Math.max(...v.map(n => (C[n] ? Z[n] - Z[k] : 0))); let c = C[k] - 1; if (salto > 6) c = 0; else if (salto > 2.2) c = Math.max(0, c - 2); r(x0 + (destra ? W - 1 - i : i), y0 + j, 1, 1, PIETRA[c]); }
  const p = (x: number, y: number, w: number, h: number, c: string) => { const a = Math.round(w * s), X = Math.round(x * s); r(x0 + (destra ? W - X - Math.max(1, a) : X), y0 + Math.round(y * s), Math.max(1, a), Math.max(1, Math.round(h * s)), c); };
  p(13.500, 20.500, 3.4, 2.2, K); p(4.800, 22, 2.6, 2.2, K); p(6, 28.800, 8, 1.8, K); if (s > .6) { p(12, 19.300, 6, 1, PIETRA[1]); for (const [x, y] of [[16, 71], [19, 72], [76, 72], [79, 73]]) p(x, y, 1, 2.6, PIETRA[0]); }
}
