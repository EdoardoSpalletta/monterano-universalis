// Legno, carta e cornici dei bottoni disegnati a pixel fini e passati al foglio di stile come variabili.
import { K, tela, tono, type R } from './sprite.ts';
const caso = (a: number, b = 0) => { let h = (a * 374761393 + b * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
/** Bottone a nove pezzi: spigoli tagliati, doppio filo di luce, ombra a scalini e una borchia per angolo. */
const bottone = (c: string, giù = false) => tela(32, 32, r => {
  const l = tono(c, .55), l2 = tono(c, .28), d = tono(c, -.2), d2 = tono(c, -.38), n = tono(c, -.56);
  r(2, 0, 28, 32, K); r(0, 2, 32, 28, K); r(1, 1, 30, 30, K); r(3, 2, 26, 28, c); r(2, 3, 28, 26, c);
  if (giù) { r(3, 2, 26, 3, d2); r(2, 3, 2, 26, d); r(3, 5, 26, 1, d); r(3, 28, 26, 1, l2); }
  else { r(3, 2, 26, 1, l); r(2, 3, 1, 24, l); r(3, 3, 26, 1, l2); r(3, 4, 1, 22, l2); r(28, 4, 1, 23, d); r(29, 3, 1, 25, d2); r(3, 26, 26, 1, d); r(3, 27, 26, 2, d2); r(3, 29, 26, 1, n); r(2, 27, 1, 2, d2); }
  for (const [x, y] of [[5, 6], [25, 6], [5, 23], [25, 23]]) { r(x, y, 2, 2, d2); r(x, y, 1, 1, l); r(x + 1, y + 1, 1, 1, n); }
}, false);
/** Assi di legno: venature, nodi, giunte con l'ombra e due chiodi per asse. */
const legno = () => tela(96, 48, (r, e) => { const b = '#8a5232'; for (let q = 0; q < 3; q++) { const y = q * 16, c = [b, '#84492c', '#925a37'][q]; r(0, y, 96, 16, c); r(0, y, 96, 1, tono(c, .24)); r(0, y + 14, 96, 1, tono(c, -.22)); r(0, y + 15, 96, 1, tono(c, -.5)); for (let v = 2; v < 14; v += 2) { let x = caso(q, v) * 20 | 0; while (x < 92) { const w = 6 + (caso(x, v + q * 40) * 24 | 0); r(x, y + v + (caso(x + 3, v) < .3 ? 1 : 0), Math.min(w, 96 - x), 1, tono(c, caso(x, v) < .5 ? -.13 : .09)); x += w + 3 + (caso(x, v + 9) * 12 | 0); } } const g = 18 + q * 31; r(g, y, 1, 15, tono(c, -.45)); r(g + 1, y, 1, 15, tono(c, .16)); for (const h of [g - 4, g + 4]) { r(h, y + 4, 2, 2, '#3a2420'); r(h, y + 4, 1, 1, '#c9a48a'); r(h, y + 10, 2, 2, '#3a2420'); r(h, y + 10, 1, 1, '#c9a48a'); } const n = (g + 40) % 96; e(n, y + 8, 4, 2.500, tono(c, -.2)); e(n, y + 8, 2, 1.200, tono(c, -.4)); } }, false);
/** Carta vecchia: fibre e macchie appena accennate, per non disturbare la lettura. */
const carta = (c: string) => tela(96, 96, (r, e) => { r(0, 0, 96, 96, c); for (const [x, y, q] of [[20, 24, 12], [70, 60, 15], [44, 80, 9]]) { e(x, y, q, q * .7, tono(c, .16)); } for (let i = 0; i < 90; i++) r(caso(i, 1) * 95 | 0, caso(i, 2) * 96 | 0, 1 + (i % 3), 1, tono(c, i % 2 ? -.045 : .3)); for (let i = 0; i < 14; i++) r(caso(i, 3) * 95 | 0, caso(i, 4) * 95 | 0, 1, 1, tono(c, -.12)); }, false);
/** Cornice di legno sottile con filo d'oro e cantonali d'ottone. */
const cornice = () => tela(40, 40, r => { const L = '#8a5232', s = '#5a3222', o = '#ffd23f', d = '#b9802a'; r(0, 0, 40, 40, K); r(1, 1, 38, 38, '#d89a5c'); r(2, 2, 37, 37, L); for (let i = 3; i < 37; i += 5) { r(i, 3, 3, 1, s); r(i + 1, 37, 3, 1, s); r(3, i, 1, 3, s); r(37, i + 1, 1, 3, s); } r(5, 5, 30, 30, K); r(6, 6, 28, 28, d); r(6, 6, 28, 1, o); r(6, 6, 1, 28, o);
  const angolo = (x: number, y: number, u: number, v: number) => { const q = (a: number, b: number, w: number, t: number, c: string) => r(u > 0 ? x + a : x - a - w + 1, v > 0 ? y + b : y - b - t + 1, w, t, c); q(0, 0, 11, 7, K); q(0, 0, 7, 11, K); q(1, 1, 9, 5, d); q(1, 1, 5, 9, d); q(1, 1, 9, 1, o); q(1, 1, 1, 9, o); q(2, 2, 3, 3, K); q(2, 2, 2, 2, '#fff0a0'); q(7, 3, 1, 1, K); q(3, 7, 1, 1, K); };
  angolo(0, 0, 1, 1); angolo(39, 0, -1, 1); angolo(0, 39, 1, -1); angolo(39, 39, -1, -1); }, false);
const ICO: Record<string, (r: R) => void> = {
  moneta: r => { r(6, 2, 8, 16, '#d8962a'); r(4, 3, 12, 14, '#d8962a'); r(3, 5, 14, 10, '#d8962a'); r(5, 4, 10, 12, '#ffd23f'); r(4, 6, 12, 8, '#ffd23f'); r(6, 4, 5, 1, '#fff6c0'); r(4, 6, 1, 5, '#fff6c0'); r(8, 6, 5, 1, '#9a5a1c'); r(7, 7, 1, 6, '#9a5a1c'); r(8, 13, 5, 1, '#9a5a1c'); r(6, 9, 5, 1, '#9a5a1c'); r(6, 11, 4, 1, '#9a5a1c'); },
  giornale: r => { r(2, 3, 14, 14, '#fff6da'); r(14, 6, 4, 11, '#e0cfa4'); r(4, 5, 10, 2, '#a3242f'); for (const y of [9, 11, 13, 15]) r(4, y, y > 12 ? 9 : 4, 1, '#8a7a6a'); r(10, 9, 4, 4, '#7fb0c8'); r(10, 11, 4, 2, '#6fae4a'); },
  libro: r => { r(3, 2, 13, 15, '#8f2030'); r(3, 2, 2, 15, '#5a1420'); r(5, 3, 10, 1, '#d8606a'); r(5, 15, 12, 3, '#fff6da'); r(5, 16, 12, 1, '#d8c8a0'); r(8, 6, 5, 5, '#ffd23f'); r(9, 7, 3, 3, '#8f2030'); r(10, 8, 1, 1, '#ffd23f'); },
  bandiera: r => { r(4, 2, 2, 17, '#c98a4b'); r(4, 2, 1, 17, '#e8b878'); r(6, 3, 11, 9, '#fff6da'); for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) if ((i + j) % 2) r(6 + i * 3 - (i > 2 ? 0 : 0), 3 + j * 3, i > 2 ? 2 : 3, 3, K); r(3, 1, 4, 2, '#ffd23f'); },
};
export function vestiMenu() {
  const s = document.documentElement.style, v = (k: string, c: HTMLCanvasElement) => s.setProperty('--' + k, `url(${c.toDataURL()})`);
  v('bt', bottone('#f2d79c')); v('bt-giu', bottone('#e8c888', true)); v('bt-si', bottone('#c0303a')); v('bt-si-giu', bottone('#a82834', true)); v('bt-ok', bottone('#7bb84a')); v('bt-oro', bottone('#ffd95a')); v('t-legno', legno()); v('t-carta', carta('#ffefc4')); v('t-carta2', carta('#f2d79c')); v('cornice', cornice()); for (const k in ICO) v('i-' + k, tela(20, 20, ICO[k]));
  document.documentElement.classList.add('fine');
}
