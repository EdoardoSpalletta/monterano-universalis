// Personaggi in pixel art, disegnati con forme piene: il contorno scuro si aggiunge da solo.
import type { UnitaId } from '../core/dati.ts'; import { bigonzoCorsa, caratelloCorsa, leoneBernini, leoneRampante } from './figure.ts'; import { TRUPPE } from './truppe.ts'; import { STEMMI } from './stemmi.ts';
export const K = '#2b1a26';
const hex = (h: string) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
export const mescola = (a: string, b: string, k: number) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
/** Schiarisce (k > 0) o scurisce (k < 0) verso toni caldi e viola, come nella pixel art classica. */
export const tono = (a: string, k: number) => (k < 0 ? mescola(a, '#1c1026', -k) : mescola(a, '#fff4c8', k));
export type R = (x: number, y: number, w: number, h: number, c: string) => void; export type E = (cx: number, cy: number, rx: number, ry: number, c: string) => void;
export function tela(w: number, h: number, f: (r: R, e: E, x: CanvasRenderingContext2D) => void, contorno = true): HTMLCanvasElement {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true })!;
  const r: R = (a, b, l, t, col) => { x.fillStyle = col; x.fillRect(a, b, l, t); };
  const e: E = (cx, cy, rx, ry, col) => { x.fillStyle = col; for (let j = Math.floor(cy - ry); j <= cy + ry; j++) for (let i = Math.floor(cx - rx); i <= cx + rx; i++) if (((i + .5 - cx) / rx) ** 2 + ((j + .5 - cy) / ry) ** 2 <= 1) x.fillRect(i, j, 1, 1); };
  f(r, e, x); if (!contorno) return c;
  const d = x.getImageData(0, 0, w, h), o = new Uint8ClampedArray(d.data), A = (i: number, j: number) => i >= 0 && j >= 0 && i < w && j < h && o[(j * w + i) * 4 + 3] > 0, k = hex(K);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (!A(i, j) && (A(i - 1, j) || A(i + 1, j) || A(i, j - 1) || A(i, j + 1))) d.data.set([...k, 255], (j * w + i) * 4);
  x.putImageData(d, 0, 0); return c;
}
const VERDE = /^#(4f8a3f|2f6b3c|4f9a48|3a8a3f|3a7a3a|62a848|3f7a38|8cc858|5a9a3c|6fb048|4a8636)$/, sparso = (n: number) => { const v = Math.sin(n * 91.7 + 1.3) * 43758.5453; return v - Math.floor(v); };
/** Come tela, ma con il doppio dei pixel: le misure restano quelle di prima e si può andare di mezzo in mezzo. Le macchie verdi mettono le foglie da sole. */
export const telaF = (w: number, h: number, f: (r: R, e: E, fine: R) => void) => tela(w * 2, h * 2, (r0, e0) => {
  const r: R = (a, b, l, t, c) => r0(Math.round(a * 2), Math.round(b * 2), Math.max(1, Math.round(l * 2)), Math.max(1, Math.round(t * 2)), c);
  f(r, (x, y, a, b, c) => { e0(x * 2 + 1, y * 2 + 1, a * 2, b * 2, c); if (VERDE.test(c)) for (let i = 0; i < a * b * 1.6; i++) { const t = sparso(i + x) * 6.283, d = Math.sqrt(sparso(i * 3 + y)) * .88, su = Math.cos(t) + Math.sin(t) < .2; r(x + Math.cos(t) * a * d, y + Math.sin(t) * b * d, su ? 1 : .5, .5, tono(c, su ? .3 : -.3)); } }, r0);
});
/** Eroi, Bigonzo e Leoni stanno in figure.ts, tutti gli altri in truppe.ts. x = esperto, o coi portatori forestieri. */
const D = (t: UnitaId): (a: string, b: string, x?: boolean) => HTMLCanvasElement => TRUPPE[t] ?? ({ bigonzo: bigonzoCorsa, leone: leoneRampante, bernini: leoneBernini } as Record<string, (a: string, b: string, x?: boolean) => HTMLCanvasElement>)[t];
/** Toglie il vuoto attorno al disegno, così tutti poggiano a terra allo stesso modo. */
function ritaglia(c: HTMLCanvasElement): HTMLCanvasElement {
  const { width: w, height: h } = c, d = c.getContext('2d', { willReadFrequently: true })!.getImageData(0, 0, w, h).data; let x0 = w, y0 = h, x1 = 0, y1 = 0;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (d[(j * w + i) * 4 + 3]) { x0 = Math.min(x0, i); x1 = Math.max(x1, i); y0 = Math.min(y0, j); y1 = Math.max(y1, j); }
  const o = document.createElement('canvas'); o.width = x1 - x0 + 1; o.height = y1 - y0 + 1; o.getContext('2d')!.drawImage(c, -x0, -y0); return o;
}
/** Quanto rimpicciolire una truppa sulla mappa, dove i disegni grandi coprirebbero i vicini. */
export const passoMappa = (t: UnitaId, c: HTMLCanvasElement) => (TRUPPE[t] ? Math.min(.85, 52 / c.width, 44 / c.height) : 1);
const memo = new Map<string, HTMLCanvasElement>(), url = new Map<string, string>();
/** Il disegno alla sua misura vera, per la mappa. */
export function disegno(t: UnitaId, a: string, b: string, liv = 0): HTMLCanvasElement { const k = t + a + b + (liv ? '+' : ''); let c = memo.get(k); if (!c) memo.set(k, (c = TRUPPE[t] ? ritaglia(D(t)(a, b, !!liv)) : D(t)(a, b, !!liv))); return c; }
export const comeImg = (c: HTMLCanvasElement, k: string) => { let u = url.get(k); if (!u) url.set(k, (u = c.toDataURL())); return u; };
/** Per le schermate: quadrato, appoggiato a terra, pixel netti. */
export const svg = (t: UnitaId, a = '#cc9988', b = '#ffffff', dim = 64, liv = 0) => inSvg(disegno(t, a, b, liv), t + a + b + (liv ? '+' : ''), dim);
/** Nell'arena ogni pixel del disegno è grande uguale: chi ha un getto d'acqua o le ali larghe non viene schiacciato. Larghezza in centesimi dell'arena, e quanta parte del quadrato è piena in altezza. */
export const inArena = (t: UnitaId, a: string, b: string, liv = 0) => { const c = disegno(t, a, b, liv), S = Math.max(30, c.width, c.height); return { l: t === 'bigonzo' || t === 'castello' ? 28 : Math.min(27, S * .46), piena: (c.height + 1) / S }; };
/** La squadra dei bambini, con la barella del caratello. */
export const bimbi = (a: string, b: string) => { const k = 'caratello' + a + b; let c = memo.get(k); if (!c) memo.set(k, (c = caratelloCorsa(a, b))); return c; };
export const caratello = (a: string, b: string, dim = 64) => inSvg(bimbi(a, b), 'caratello' + a + b, dim);
function inSvg(c: HTMLCanvasElement, chiave: string, dim: number): string {
  const S = Math.max(30, c.width, c.height); return `<svg viewBox="0 0 ${S} ${S}" width="${dim}" height="${dim}" aria-hidden="true"><ellipse cx="${S / 2}" cy="${S - 2}" rx="${c.width * .4}" ry="2" fill="#2b1a2644"/><image href="${comeImg(c, chiave)}" x="${(S - c.width) >> 1}" y="${S - c.height - 1}" width="${c.width}" height="${c.height}" style="image-rendering:pixelated"/></svg>`;
}
/** Stemma di una contrada, dai suoi due colori. */
export function stemma(a: string, b: string, dim = 40): string {
  const k = 's' + a + b; let c = memo.get(k); if (!c) memo.set(k, (c = STEMMI[a + b]())); const W = c.width, H = c.height;
  return `<svg viewBox="0 0 ${W} ${H}" width="${dim}" height="${Math.round(dim * H / W)}" aria-hidden="true"><image href="${comeImg(c, k)}" width="${W}" height="${H}" style="image-rendering:pixelated"/></svg>`;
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
