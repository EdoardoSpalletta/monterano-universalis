// Personaggi in pixel art, disegnati con forme piene: il contorno scuro si aggiunge da solo.
import type { UnitaId } from '../core/dati.ts'; import { bigonzoCorsa, leoneBernini, lello, leoneRampante, verolano, ziZampa } from './figure.ts';
export const K = '#2b1a26'; const PELLE = '#f2b98a';
const hex = (h: string) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
export const mescola = (a: string, b: string, k: number) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
/** Schiarisce (k > 0) o scurisce (k < 0) verso toni caldi e viola, come nella pixel art classica. */
export const tono = (a: string, k: number) => (k < 0 ? mescola(a, '#1c1026', -k) : mescola(a, '#fff4c8', k));
export type R = (x: number, y: number, w: number, h: number, c: string) => void; type E = (cx: number, cy: number, rx: number, ry: number, c: string) => void;
export function tela(w: number, h: number, f: (r: R, e: E, x: CanvasRenderingContext2D) => void, contorno = true): HTMLCanvasElement {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true })!;
  const r: R = (a, b, l, t, col) => { x.fillStyle = col; x.fillRect(a, b, l, t); };
  const e: E = (cx, cy, rx, ry, col) => { x.fillStyle = col; for (let j = Math.floor(cy - ry); j <= cy + ry; j++) for (let i = Math.floor(cx - rx); i <= cx + rx; i++) if (((i + .5 - cx) / rx) ** 2 + ((j + .5 - cy) / ry) ** 2 <= 1) x.fillRect(i, j, 1, 1); };
  f(r, e, x); if (!contorno) return c;
  const d = x.getImageData(0, 0, w, h), o = new Uint8ClampedArray(d.data), A = (i: number, j: number) => i >= 0 && j >= 0 && i < w && j < h && o[(j * w + i) * 4 + 3] > 0, k = hex(K);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (!A(i, j) && (A(i - 1, j) || A(i + 1, j) || A(i, j - 1) || A(i, j + 1))) d.data.set([...k, 255], (j * w + i) * 4);
  x.putImageData(d, 0, 0); return c;
}
interface Om { x?: number; y?: number; pelle?: string; calze?: string; capelli?: string; nudo?: boolean }
function omino(r: R, a: string, o: Om = {}) {
  const x = o.x ?? 6, y = o.y ?? 3, p = o.pelle || PELLE, b = tono(a, -.3), c = o.calze || '#5a4a63', m = o.nudo ? p : a, n = o.nudo ? tono(p, -.2) : b;
  r(x + 2, y + 15, 3, 3, c); r(x + 6, y + 15, 3, 3, c); r(x + 1, y + 17, 4, 2, '#4a2c22'); r(x + 6, y + 17, 4, 2, '#4a2c22');
  r(x + 1, y + 9, 9, 7, a); r(x + 1, y + 14, 9, 2, b); r(x + 8, y + 9, 2, 6, b); r(x + 3, y + 9, 5, 1, tono(a, .35));
  r(x - 1, y + 10, 2, 4, m); r(x - 1, y + 14, 2, 1, p); r(x + 10, y + 10, 2, 4, n); r(x + 10, y + 14, 2, 1, p);
  r(x + 1, y + 1, 9, 8, p); r(x + 1, y + 7, 9, 2, tono(p, -.18)); r(x + 3, y + 4, 1, 2, K); r(x + 7, y + 4, 1, 2, K); r(x + 2, y + 6, 1, 1, '#e88878'); r(x + 8, y + 6, 1, 1, '#e88878');
  if (o.capelli) { r(x + 1, y, 9, 3, o.capelli); r(x, y + 1, 2, 5, o.capelli); r(x + 9, y + 1, 2, 5, o.capelli); }
}
const D: Record<UnitaId, (a: string, b: string) => HTMLCanvasElement> = {
  contadino: (a, b) => tela(26, 26, r => { r(20, 3, 1, 21, '#9a6a3a'); r(18, 2, 1, 4, '#c9ced6'); r(20, 1, 1, 5, '#c9ced6'); r(22, 2, 1, 4, '#c9ced6'); r(18, 5, 5, 1, '#8f97a3'); omino(r, a, { capelli: '#7a4a2a' }); r(3, 5, 17, 2, '#e9bf57'); r(3, 6, 17, 1, '#c2923a'); r(7, 1, 9, 4, a); r(7, 1, 9, 1, tono(a, .3)); r(14, 2, 2, 2, tono(a, -.25)); r(7, 4, 9, 1, b); }),
  festaiolo: (a, b) => tela(26, 26, r => { omino(r, a, { capelli: '#c9762f', calze: '#3c5a8a' }); r(10, 8, 3, 2, '#e2483d'); r(9, 11, 5, 1, '#7a1c1c'); r(10, 0, 3, 2, b); r(9, 2, 5, 1, a); r(8, 3, 7, 2, a); r(7, 5, 9, 1, b); r(13, 3, 2, 2, tono(a, -.25)); r(18, 8, 2, 6, a); r(18, 7, 2, 1, PELLE); r(20, 4, 3, 6, '#4fae5c'); r(21, 1, 1, 3, '#4fae5c'); r(20, 6, 3, 2, '#fff6da'); r(22, 4, 1, 6, '#35793f'); }),
  oste: (a, b) => tela(30, 27, (r, e) => { omino(r, a, { x: 6, y: 4, calze: '#4a4d5c' }); e(12, 17, 6.5, 5, a); r(17, 14, 2, 6, tono(a, -.3)); r(8, 15, 8, 8, '#fff6e2'); r(8, 21, 8, 2, '#d9c6a0'); r(9, 13, 1, 2, '#fff6e2'); r(14, 13, 1, 2, '#fff6e2'); r(10, 17, 4, 1, b); r(7, 5, 10, 1, '#5a3520'); r(7, 5, 1, 4, '#5a3520'); r(16, 5, 1, 4, '#5a3520'); r(8, 2, 8, 3, a); r(8, 2, 8, 1, tono(a, .3)); r(7, 4, 10, 1, b); r(16, 5, 3, 1, a); r(17, 6, 2, 2, a); r(9, 10, 7, 1, '#5a3520'); r(8, 11, 2, 1, '#5a3520'); r(15, 11, 2, 1, '#5a3520'); r(11, 9, 2, 1, '#e2583d');
    r(3, 13, 4, 3, a); r(2, 16, 2, 4, '#fff'); r(1, 15, 4, 2, '#fff'); r(18, 13, 4, 3, a); r(21, 12, 2, 2, PELLE); r(18, 10, 11, 2, '#b9763a'); r(18, 11, 11, 1, '#7c4828'); r(19, 4, 4, 6, '#a3213f'); r(20, 2, 2, 2, '#e8dcc0'); r(19, 5, 1, 3, '#d9617d'); r(25, 6, 3, 4, '#f4b942'); r(25, 5, 3, 2, '#fffaf0'); }),
  buttero: (a, b) => tela(34, 30, r => { const h = '#a8683c', d = '#7c4828'; r(6, 21, 3, 7, d); r(11, 22, 3, 6, h); r(20, 22, 3, 6, h); r(24, 21, 3, 7, d); r(5, 15, 22, 8, h); r(5, 21, 22, 2, d); r(6, 15, 18, 1, tono(h, .3)); r(24, 8, 5, 10, h); r(26, 7, 6, 6, h); r(30, 10, 2, 3, d); r(29, 9, 1, 1, K); r(26, 5, 2, 2, h); r(22, 7, 3, 9, '#3a2430'); r(3, 15, 3, 9, '#3a2430');
    r(12, 16, 7, 4, tono(a, -.2)); r(11, 8, 9, 8, a); r(11, 14, 9, 1, b); r(12, 2, 8, 7, PELLE); r(16, 5, 1, 2, K); r(19, 5, 1, 2, K); r(8, 4, 15, 1, tono(a, -.4)); r(8, 3, 15, 1, a); r(12, 0, 8, 2, a); r(12, 0, 8, 1, tono(a, .3)); r(12, 2, 8, 1, b); r(20, 10, 5, 2, a); r(24, 1, 1, 17, '#c79a5a'); }),
  cinghiale: () => tela(28, 20, (r, e) => { const h = '#7a5544', d = '#573a30'; r(6, 14, 3, 5, d); r(11, 15, 3, 4, d); r(17, 15, 3, 4, d); r(21, 14, 3, 5, d); e(13, 10, 10, 6, h); e(20, 10, 6, 5.5, h); r(5, 13, 17, 2, d); for (let i = 0; i < 9; i++) r(6 + i * 2, 3 + (i % 2), 1, 3, '#3b2630'); r(24, 9, 3, 5, '#d99a88'); r(25, 10, 1, 1, K); r(20, 8, 2, 2, '#fff'); r(21, 8, 1, 2, K); r(22, 13, 2, 1, '#fff6da'); r(17, 3, 3, 3, d); r(1, 8, 2, 1, d); }),
  bigonzo: bigonzoCorsa,
  leone: leoneRampante,
  castello: (a, b) => tela(38, 38, r => { const m = '#cdbb98', s = '#a8926f', l = '#e6d8b6'; const muro = (x: number, y: number, w: number, h: number) => { r(x, y, w, h, m); r(x + w - 3, y, 3, h, s); for (let j = 0; j < h; j += 4) for (let i = (j >> 2) % 2 * 3; i < w - 4; i += 7) { r(x + i, y + j + 3, 4, 1, s); r(x + i, y + j, 3, 1, l); } }; muro(5, 22, 28, 15); for (let i = 0; i < 5; i++) r(5 + i * 6, 19, 4, 3, i > 3 ? s : m); muro(12, 10, 14, 14); for (let i = 0; i < 3; i++) r(11 + i * 6, 7, 4, 3, m); r(15, 28, 8, 9, '#5a3324'); r(16, 27, 6, 1, '#5a3324'); r(18, 29, 1, 8, '#8a5232'); r(18, 13, 2, 5, K); r(8, 26, 2, 5, K); r(28, 26, 2, 5, K); r(18, 1, 1, 8, '#6a5f63'); r(19, 1, 8, 5, a); r(19, 3, 8, 1, b); r(29, 14, 7, 1, '#9a6a3a'); r(35, 13, 2, 3, '#c9ced6'); }),
  supercastagnaro: (a, b) => tela(32, 28, (r, e) => { omino(r, a, { x: 10, y: 5, calze: '#4a4d5c' }); r(9, 15, 13, 7, a); r(20, 15, 2, 7, tono(a, -.3)); r(11, 15, 8, 8, '#fff1d6'); r(11, 21, 8, 2, '#d9c6a0'); r(11, 12, 9, 3, '#5a3520'); r(13, 11, 5, 1, '#5a3520'); r(10, 4, 11, 3, b); r(12, 2, 8, 2, b); r(10, 6, 11, 1, tono(b, -.25)); r(5, 12, 4, 3, a); r(4, 11, 3, 2, PELLE); e(4.5, 7, 3.6, 4.6, '#ff8a1f'); e(4.5, 8, 2.2, 3, '#ffd23f'); r(3, 8, 3, 2, '#7a3d1d'); r(22, 16, 3, 3, a); r(24, 18, 7, 2, '#4a4542'); r(25, 16, 2, 2, '#7a3d1d'); r(28, 16, 2, 2, '#9a5426'); }),
  orso: (a, b) => tela(30, 32, (r, e) => { const m = '#8a5a38', d = '#643e28', l = '#b98556'; r(7, 27, 6, 4, d); r(17, 27, 6, 4, d); e(15, 22, 9.5, 8.5, m); e(15, 23, 5.5, 6, l); r(3, 11, 4, 9, m); r(3, 9, 4, 3, d); r(23, 11, 4, 9, m); r(23, 9, 4, 3, d); for (const x of [3, 5, 24, 26]) r(x, 8, 1, 1, '#fff6da'); e(8, 4.500, 2.800, 2.800, m); e(22, 4.500, 2.800, 2.800, m); e(15, 9, 8.500, 7.500, m); e(15, 12, 4, 3, l); r(11, 8, 1, 2, K); r(18, 8, 1, 2, K); r(14, 10, 2, 1, K); r(12, 13, 6, 1, K); r(13, 14, 1, 1, '#fff'); r(16, 14, 1, 1, '#fff'); r(8, 16, 14, 2, a); r(17, 18, 3, 4, b); r(11, 7, 2, 1, d); r(17, 7, 2, 1, d); }),
  aquila: (a, b) => tela(40, 30, (r, e) => { const s = tono(a, -.35), l = tono(a, .25); for (let i = 0; i < 6; i++) { r(2 + i * 2, 4 + i, 13 - i, 3, i % 2 ? s : a); r(25 - i + 0, 4 + i, 13 - i, 3, i % 2 ? s : a); } for (let i = 0; i < 4; i++) { r(3 + i * 3, 10 + i, 2, 5 - i, s); r(35 - i * 3, 10 + i, 2, 5 - i, s); } e(20, 16, 6, 8, a); r(16, 14, 8, 1, l); r(15, 17, 10, 1, b); r(16, 20, 8, 1, b); r(16, 24, 8, 4, s); r(18, 24, 4, 5, a); e(20, 7, 4.500, 4.500, '#fffaf0'); r(18, 6, 1, 2, K); r(22, 6, 1, 2, K); r(19, 8, 3, 2, '#ffc21a'); r(20, 10, 1, 1, '#d88a1a'); r(17, 5, 2, 1, K); r(22, 5, 2, 1, K); r(15, 26, 2, 2, '#ffc21a'); r(23, 26, 2, 2, '#ffc21a'); }),
  spruzzatore: (a, b) => tela(34, 27, r => { omino(r, '#f4f4fb', { x: 6, y: 4, calze: PELLE }); r(10, 13, 2, 7, a); r(7, 17, 9, 1, a); r(7, 4, 9, 3, a); r(6, 5, 2, 4, a); r(15, 5, 2, 4, a); r(8, 3, 7, 2, a); r(10, 1, 3, 2, b); r(18, 13, 4, 2, '#f4f4fb'); r(20, 12, 5, 4, '#c9a13b'); r(25, 13, 1, 2, '#8a6a1f'); for (const [x, y, w] of [[26, 11, 3], [28, 9, 3], [30, 6, 3], [26, 14, 4], [29, 13, 4], [31, 10, 2], [30, 16, 3]]) r(x, y, w, 2, '#58b9e8'); r(28, 9, 1, 1, '#d8f3ff'); r(30, 13, 1, 1, '#d8f3ff'); r(31, 6, 1, 1, '#d8f3ff'); r(14, 24, 7, 1, '#8a6a1f'); }),
  carro: (a, b) => tela(48, 34, (r, e) => { r(21, 13, 25, 10, '#b9763a'); r(21, 17, 25, 1, '#8c5426'); r(21, 22, 25, 2, '#8c5426'); for (let i = 0; i < 5; i++) r(23 + i * 5, 13, 1, 10, '#8c5426'); e(33.500, 11, 11, 7, a); r(21, 13, 25, 1, '#d6a35c'); for (const x of [28, 36]) r(x, 5, 2, 8, b); e(36, 25, 7.500, 7.500, '#8a5232'); e(36, 25, 5.300, 5.300, '#e0b06a'); r(35, 19, 2, 12, '#8a5232'); r(30, 24, 12, 2, '#8a5232'); e(36, 25, 1.800, 1.800, K); const o = '#efe6d6', d = '#c9bba4'; r(6, 27, 3, 6, d); r(11, 28, 3, 5, o); r(18, 28, 3, 5, d); e(13, 21, 9.500, 7, o); r(6, 26, 14, 2, d); e(8, 16, 5.500, 5.500, '#fffaf0'); r(5, 18, 7, 4, '#e3a59a'); r(6, 19, 1, 1, K); r(10, 19, 1, 1, K); r(5, 14, 1, 2, K); r(10, 14, 1, 2, K); for (const [x, y, w, h] of [[1, 10, 3, 2], [1, 5, 2, 6], [2, 2, 1, 3], [12, 10, 4, 2], [15, 5, 2, 6], [15, 2, 1, 3]]) r(x, y, w, h, '#d8c79a'); }),
  porcino: () => tela(32, 32, (r, e) => { e(16, 22, 7.500, 9, '#f6e7c8'); r(20, 17, 3, 12, '#dcc79c'); e(16, 11, 14, 9.500, '#a3592a'); r(3, 13, 26, 5, '#a3592a'); r(4, 17, 24, 2, '#7a3f1d'); e(12, 7, 6, 3, '#c67a40'); r(9, 5, 5, 1, '#e6a46a'); r(12, 21, 2, 3, K); r(19, 21, 2, 3, K); r(11, 20, 3, 1, K); r(19, 20, 3, 1, K); r(14, 27, 5, 1, K); r(13, 28, 1, 1, K); r(19, 28, 1, 1, K); for (const [x, y] of [[3, 22], [6, 27], [27, 24], [25, 29], [2, 28]]) r(x, y, 2, 2, '#b7c94f'); }),
  lillo: lello,
  zampa: ziZampa,
  verolano,
  bernini: leoneBernini,
  umbertino: (a, b) => tela(30, 28, r => { const g = '#8b8f7a'; r(9, 20, 2, 6, '#4a4d5c'); r(15, 19, 2, 5, '#4a4d5c'); r(8, 25, 4, 2, '#4a2c22'); r(16, 23, 4, 2, '#4a2c22'); r(9, 13, 8, 8, g); r(15, 13, 2, 8, tono(g, -.3)); r(12, 13, 2, 7, a); r(5, 10, 5, 2, g); r(4, 7, 2, 4, g); r(17, 13, 5, 2, g); r(21, 9, 2, 5, g); r(21, 8, 2, 1, PELLE); r(10, 5, 9, 8, PELLE); r(10, 11, 9, 2, tono(PELLE, -.18)); r(12, 8, 2, 1, K); r(16, 8, 2, 1, K); r(14, 9, 3, 2, '#e2483d'); r(13, 11, 5, 1, '#d8d8e0'); r(9, 7, 1, 4, '#d8d8e0'); r(19, 7, 1, 4, '#d8d8e0'); r(9, 3, 11, 3, '#6a5844'); r(18, 5, 4, 1, '#4f4133'); r(3, 1, 4, 5, '#8a1a3a'); r(4, 0, 2, 1, '#c9a86a'); r(4, 3, 1, 2, '#d98aa0'); r(20, 1, 6, 4, '#d8f0fa'); r(21, 3, 4, 2, '#a01c3c'); r(22, 5, 2, 1, '#d8f0fa'); r(22, 6, 1, 2, '#d8f0fa'); r(21, 1, 1, 2, '#ffffff'); r(21, 9, 2, 5, g); r(21, 8, 3, 2, PELLE); }),
};
const ORO = '#ffd23f', OMBRA = '#d8962a';
const sposta = (r: R, dx: number, dy: number): R => (x, y, w, h, c) => r(x + dx, y + dy, w, h, c);
/** Gli esperti: stessi mestieri e stessi colori di contrada, ma con l'attrezzo d'oro, il mantello o la gualdrappa, e una medaglia. */
const ESPERTI: Partial<Record<UnitaId, (a: string, b: string) => HTMLCanvasElement>> = {
  contadino: (a, b) => tela(30, 30, r0 => { const r = sposta(r0, 3, 4), s = tono(b, -.25);
    r(3, 12, 14, 9, b); r(2, 16, 2, 6, b); r(3, 20, 4, 2, s); r(15, 14, 2, 8, s); // mantello
    r(21, -1, 2, 24, '#7a4a2a'); r(18, -3, 2, 7, ORO); r(21, -4, 2, 8, ORO); r(24, -3, 2, 7, ORO); r(18, 3, 8, 2, ORO); r(18, 4, 8, 1, OMBRA); r(18, -3, 1, 3, '#fff6da'); r(21, -4, 1, 3, '#fff6da'); r(24, -3, 1, 3, '#fff6da');
    omino(r, a, { capelli: '#d8d2c8' }); r(6, 11, 11, 2, b); r(10, 12, 3, 2, ORO); // collo del mantello e fibbia
    r(9, 9, 6, 1, '#d8d2c8'); r(8, 10, 2, 1, '#d8d2c8'); r(14, 10, 2, 1, '#d8d2c8'); // baffoni bianchi
    r(8, 15, 3, 3, ORO); r(9, 16, 1, 1, '#fff6da'); r(8, 14, 3, 1, '#c8202c'); // medaglia
    r(2, 5, 19, 2, '#e9bf57'); r(2, 6, 19, 1, '#c2923a'); r(6, 0, 11, 5, a); r(6, 0, 11, 1, tono(a, .3)); r(15, 1, 2, 3, tono(a, -.25)); r(6, 3, 11, 2, ORO); r(6, 4, 11, 1, OMBRA); r(4, -3, 2, 6, b); r(3, -4, 2, 4, b); r(5, -3, 1, 5, s); }), // penna
  festaiolo: (a, b) => tela(32, 32, r0 => { const r = sposta(r0, 3, 6);
    omino(r, a, { capelli: '#c9762f', calze: '#3c5a8a' }); for (let i = 0; i < 6; i++) r(6 + i * 2, 12 + (i === 0 || i === 5 ? 0 : i === 1 || i === 4 ? 2 : 3), 2, 2, i % 2 ? ORO : b); // ghirlanda
    r(8, 7, 3, 2, K); r(12, 7, 3, 2, K); r(7, 7, 9, 1, K); r(9, 7, 1, 1, '#7fd8f4'); r(13, 7, 1, 1, '#7fd8f4'); r(9, 10, 5, 2, '#7a1c1c'); r(9, 10, 5, 1, '#ffffff'); // occhiali da sole e sorriso
    r(6, 4, 11, 2, ORO); r(6, 5, 11, 1, OMBRA); r(7, 1, 9, 3, a); r(8, -1, 7, 2, b); r(9, -3, 5, 2, a); r(10, -5, 3, 2, b); r(14, 1, 2, 3, tono(a, -.25)); r(9, -6, 5, 1, ORO); r(11, -6, 1, 2, ORO); // cappello a tre fasce
    r(18, 9, 2, 6, a); r(18, 8, 2, 1, PELLE); r(19, 1, 6, 10, '#2f7a43'); r(19, 1, 1, 10, '#6fcf7c'); r(24, 1, 1, 10, '#1f5a31'); r(21, -2, 2, 3, '#2f7a43'); r(20, -3, 4, 2, ORO); r(19, 4, 6, 3, ORO); r(20, 5, 4, 1, '#fff6da'); // magnum con l'etichetta d'oro
    for (const [x, y, w, h] of [[21, -5, 2, 2], [18, -6, 2, 2], [24, -6, 2, 2], [26, -4, 2, 2], [26, 0, 2, 2], [17, -3, 1, 2]]) r(x, y, w, h, '#fffaf0'); }), // schiuma
  buttero: (a, b) => tela(38, 35, r0 => { const r = sposta(r0, 2, 5), h = '#f1ece4', d = '#c4b8ac';
    r(6, 21, 3, 7, d); r(11, 22, 3, 6, h); r(20, 22, 3, 6, h); r(24, 21, 3, 7, d); for (const x of [6, 24]) r(x, 26, 3, 2, ORO); for (const x of [11, 20]) r(x, 26, 3, 2, ORO); // zoccoli d'oro
    r(5, 15, 22, 8, h); r(24, 8, 5, 10, h); r(26, 7, 6, 6, h); r(30, 10, 2, 3, d); r(29, 9, 1, 1, K); r(26, 5, 2, 2, h); r(22, 6, 3, 10, a); r(23, 4, 3, 3, a); r(3, 15, 3, 9, a); // cavallo bianco, criniera di contrada
    r(5, 15, 9, 9, a); r(17, 15, 8, 9, a); for (const x of [6, 10, 18, 22]) r(x, 15, 2, 9, b); r(5, 23, 9, 1, ORO); r(17, 23, 8, 1, ORO); r(24, 13, 6, 1, ORO); r(27, 7, 1, 6, ORO); // gualdrappa e finimenti
    r(12, 15, 7, 5, tono(a, -.25)); r(8, 9, 3, 9, b); r(7, 12, 2, 7, tono(b, -.25)); r(11, 8, 9, 8, a); r(11, 14, 9, 1, ORO); r(11, 8, 9, 1, b); r(15, 10, 3, 3, ORO); r(16, 11, 1, 1, '#fff6da'); // mantello e medaglia
    r(12, 2, 8, 7, PELLE); r(16, 5, 1, 2, K); r(19, 5, 1, 2, K); r(15, 7, 5, 1, '#5a3520'); r(7, 4, 17, 1, tono(a, -.4)); r(7, 3, 17, 1, a); r(12, -1, 8, 3, a); r(12, -1, 8, 1, tono(a, .3)); r(12, 2, 8, 1, ORO); r(9, -3, 2, 5, b); r(8, -4, 2, 3, b);
    r(20, 10, 5, 2, a); r(25, 0, 1, 18, '#7a4a2a'); r(24, -3, 3, 3, ORO); r(25, -4, 1, 1, '#fff6da'); r(26, 1, 6, 4, b); r(26, 1, 6, 2, a); }), // lancia d'oro con la bandierina
  bigonzo: (a, b) => bigonzoCorsa(a, b, true),
};
const memo = new Map<string, HTMLCanvasElement>(), url = new Map<string, string>();
/** Il disegno alla sua misura vera, per la mappa. */
export function disegno(t: UnitaId, a: string, b: string, liv = 0): HTMLCanvasElement { const F = (liv && ESPERTI[t]) || D[t], k = t + a + b + (liv ? '+' : ''); let c = memo.get(k); if (!c) memo.set(k, (c = F(a, b))); return c; }
export const comeImg = (c: HTMLCanvasElement, k: string) => { let u = url.get(k); if (!u) url.set(k, (u = c.toDataURL())); return u; };
/** Per le schermate: quadrato, appoggiato a terra, pixel netti. */
export function svg(t: UnitaId, a = '#cc9988', b = '#ffffff', dim = 64, liv = 0): string {
  const c = disegno(t, a, b, liv), S = Math.max(30, c.width, c.height); return `<svg viewBox="0 0 ${S} ${S}" width="${dim}" height="${dim}" aria-hidden="true"><ellipse cx="${S / 2}" cy="${S - 2}" rx="${c.width * .4}" ry="2" fill="#2b1a2644"/><image href="${comeImg(c, t + a + b + (liv ? '+' : ''))}" x="${(S - c.width) >> 1}" y="${S - c.height - 1}" width="${c.width}" height="${c.height}" style="image-rendering:pixelated"/></svg>`;
}
/** Simboli delle contrade, dagli stemmi veri del paese: leone rampante, castello, castagno, aquila, orso degli Orsini, fontana delle terme. */
const SIMBOLI: Record<string, [Record<string, string>, string[]]> = {
  '#1f8a4c#111111': [{ g: '#ffd23f', o: '#d8962a', r: '#e2483d' }, [ // Carraiola
    '....ggg.......', '...ggggg...gg.', '..gKggogg...gg', '.gggggoog...gg', 'rggggooog..gg.', '...ggogg..gg..', 'gg.ggggg..g...', '.gggggggg.gg..', '..ggggggggog..', 'gg..gggggggo..', '.ggggogggggo..', '......gggogg..', '.....ggo..gg..', '....ggg..ggg..', '...ggg..gggg..']],
  '#6fc3ea#ffffff': [{ g: '#a39aa8', o: '#7a7088', l: '#cfc8d6', k: '#2b1a26', r: '#e2483d' }, [ // Casenove
    '......r.......', '......rrr.....', '......k.......', '.....l.l.l....', '.....lgggo....', 'l.l..lgkgo.l.l', 'lgo..lgkgo.lgo', 'lggl.lgggollgo', 'lgkggggggggkgo', 'lgggggggggggoo', 'lggggokkkgggoo', 'lgkggkkkkkgkgo', 'lggggkkkkkggoo', 'lggggkkkkkggoo', 'llllllllllllll']],
  '#ffc61a#c8202c': [{ g: '#3a8a3f', o: '#2a6a34', l: '#7cc257', b: '#7a4a2c', c: '#a26a3e' }, [ // Castagno
    '.....gggg.....', '...gglggggg...', '..gllggglggo..', '.gglgggllgggo.', '.gggglggggggo.', 'ggllggggllggoo', 'gglggoggglgggo', 'ggggggggggggoo', '.gglgggglgggo.', '..ggoggbggoo..', '...oobcbboo...', '......cb......', '......cb......', '.....ccbb.....', '...cccbbbbb...']],
  '#23201f#d3202c': [{ g: '#f6e8c8', o: '#cbb892', y: '#ffd23f' }, [ // Centro
    '......gg......', '.....ggKg.....', 'g....yggg....g', 'gg....yg....gg', 'ggg..gggg..ggg', 'gggg.gggg.gggg', 'goggggooggggog', 'gogggoggoggggo', '.gogggooggggo.', '..go.gggg.og..', '...o.goog.o...', '.....gggg.....', '....yy..yy....', '.....gggg.....', '....g.gg.g....']],
  '#ffffff#d3202c': [{ g: '#8a5a38', o: '#5e3a26', l: '#b98050', r: '#e2483d' }, [ // Montevirginio
    '...gg...gg....', '...gggggg.....', '..ggKggggg....', '.llgggggggo...', 'Kllgggggggo...', '.lrggggggo....', '...gggggggo...', 'gg.ggggggggo..', '.ggggggggggo..', '...lllggggggo.', 'gg.lllgggggoo.', '.ggllllggggoo.', '...gglggggggo.', '...ggg..gggoo.', '..gggg.ggggo..']],
  '#c8202c#1f8a4c': [{ g: '#e6dcc4', o: '#a89c84', w: '#8fdcf0', b: '#4f9cc8', x: '#ffffff' }, [ // Stigliano
    '......x.......', '....w.w.w.....', '...w..w..w....', '..w...w...w...', '..w.gggggg.w..', '..w..oggo..w..', '..w...gg...w..', '.xw...go...wx.', '.gwwwwwwwwwwo.', '..gggggggggo..', '....oggggo....', '......go......', '.....gggo.....', '....ggggoo....', '..gggggggooo..']],
};
export function stemma(a: string, b: string, dim = 40): string {
  const k = 's' + a + b, W = 22, H = 25; let c = memo.get(k);
  if (!c) memo.set(k, (c = tela(W, H, (r, _e, x) => {
    for (let j = 0; j < H - 2; j++) { const m = j < 12 ? 0 : Math.round((j - 11) ** 1.7 / 7.6); for (let i = m; i < W - 2 - m; i++) { const f = i < (W - 2) / 2 ? a : b; r(i + 1, j + 1, 1, 1, i === m || !j ? tono(f, .3) : i === W - 3 - m ? tono(f, -.25) : f); } }
    const s = SIMBOLI[a + b]; if (!s) return; const im = tela(16, 17, q => s[1].forEach((l, y) => [...l].forEach((z, i) => { if (z !== '.') q(i + 1, y + 1, 1, 1, z === 'K' ? K : s[0][z]); }))); x.drawImage(im, 3, 3);
  }))); return `<svg viewBox="0 0 ${W} ${H}" width="${dim}" height="${Math.round(dim * H / W)}" aria-hidden="true"><image href="${comeImg(c, k)}" width="${W}" height="${H}" style="image-rendering:pixelated"/></svg>`;
}
/** Bandierine per il tasto della lingua. */
export function bandiera(l: 'it' | 'en', dim = 42): string {
  const k = 'b_' + l, W = 21, H = 14; let c = memo.get(k);
  if (!c) memo.set(k, (c = tela(W, H, r => {
    if (l === 'it') { r(1, 1, 6, 12, '#1f8a4c'); r(7, 1, 7, 12, '#fffaf0'); r(14, 1, 6, 12, '#d3202c'); return; }
    r(1, 1, 19, 12, '#25408f'); for (let i = 0; i < 19; i++) { const y = Math.round(i * 11 / 18); for (const v of [y, 11 - y]) { r(1 + i, Math.max(1, v), 1, 3, '#fffaf0'); } } for (let i = 0; i < 19; i++) { const y = Math.round(i * 11 / 18); for (const v of [y, 11 - y]) r(1 + i, 1 + v, 1, 1, '#d3202c'); }
    r(8, 1, 5, 12, '#fffaf0'); r(1, 5, 19, 4, '#fffaf0'); r(9, 1, 3, 12, '#d3202c'); r(1, 6, 19, 2, '#d3202c');
  }))); return `<svg viewBox="0 0 ${W} ${H}" width="${dim}" height="${Math.round(dim * H / W)}" aria-hidden="true"><image href="${comeImg(c, k)}" width="${W}" height="${H}" style="image-rendering:pixelated"/></svg>`;
}
