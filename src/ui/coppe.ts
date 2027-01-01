// Le coppe del menù: per ogni modalità e contrada si ricorda la difficoltà più alta a cui si è vinto contro il computer. Bronzo, argento, oro.
import { CONTRADE } from '../core/dati.ts'; import { MODI, type Difficolta, type Modo, type Partita } from '../core/gioco.ts'; import { tr } from '../lingue/testi.ts';
const CHIAVE = 'mu-coppe', GRADI: Difficolta[] = ['facile', 'normale', 'difficile'];
/** modo > id della contrada > 1 bronzo, 2 argento, 3 oro. Per id e non per numero, così resta giusto se un domani cambia l'ordine. */
type Bacheca = Partial<Record<Modo, Record<string, number>>>;
const leggi = (): Bacheca => { try { const x = JSON.parse(localStorage.getItem(CHIAVE) || '{}'); return x && typeof x === 'object' ? x : {}; } catch { return {}; } };
export const coppa = (m: Modo, p: number): number => { const n = leggi()[m]?.[CONTRADE[p].id]; return n === 1 || n === 2 || n === 3 ? n : 0; };
/** Segna la vittoria. Restituisce la coppa appena presa, o 0 se ce n'era già una uguale o migliore. */
export function segnaVittoria(g: Partita): number {
  const n = GRADI.indexOf(g.diff) + 1, b = leggi(); if (!MODI.includes(g.modo) || n <= coppa(g.modo, g.io)) return 0;
  (b[g.modo] ??= {})[CONTRADE[g.io].id] = n; try { localStorage.setItem(CHIAVE, JSON.stringify(b)); } catch { /* vale solo per questa volta */ } return n;
}
export const nomeCoppa = (n: number) => [tr`Coppa di bronzo`, tr`Coppa d'argento`, tr`Coppa d'oro`][n - 1];
const C = [['#b8693a', '#e6a274', '#7a3f1f'], ['#aeb8c6', '#eef3fa', '#6c7686'], ['#f2b81f', '#ffe98a', '#a86f0c']];
export function disegnoCoppa(n: number, dim: number): string {
  const [a, luce, ombra] = C[n - 1], q = (x: number, y: number, w: number, h: number, c: string) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`, K = '#2b1a26';
  return `<svg class="coppa" viewBox="0 0 16 16" width="${dim}" height="${dim}" shape-rendering="crispEdges" role="img" aria-label="${nomeCoppa(n)}">${q(3, 0, 10, 8, K)}${q(0, 1, 16, 6, K)}${q(1, 7, 14, 1, K)}${q(4, 8, 8, 2, K)}${q(6, 9, 4, 4, K)}${q(3, 12, 10, 4, K)}${q(1, 2, 14, 4, a)}${q(2, 6, 12, 1, a)}${q(2, 3, 12, 2, K)}${q(4, 1, 8, 7, a)}${q(5, 8, 6, 1, a)}${q(4, 1, 8, 1, luce)}${q(5, 2, 2, 5, luce)}${q(10, 2, 2, 6, ombra)}${q(7, 9, 2, 4, a)}${q(4, 13, 8, 2, a)}${q(4, 13, 8, 1, luce)}</svg>`;
}
