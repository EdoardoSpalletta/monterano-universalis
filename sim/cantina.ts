// PROTOTIPO. metà <miglioria>: gratis a tre contrade a caso su sei. unica <0-5>: gratis solo alla sua contrada. nulla: nessuno. tutto: tutti comprano, scegliendo a caso.
import { CONTRADE, UNITA } from '../src/core/dati.ts'; import { CANTINA, livelloDi, type MigliorieId } from '../src/core/cantina.ts';
import { chiudiAsta, chiudiTurno, classifica, corri, iniziaGiocatore, iniziaTurno, installa, miei, nuovaPartita, type Modo } from '../src/core/gioco.ts'; import { offertaIA, turnoIA } from '../src/core/ia.ts';
const [tipo, m, N0, S0] = process.argv.slice(2), N = +N0, S = +S0; if (process.env.TT) Object.assign(UNITA.torretta, JSON.parse(process.env.TT)); if (process.env.C) Object.assign(CANTINA, JSON.parse(process.env.C));
let s0 = S; Math.random = () => { let t = (s0 = (s0 + 0x6d2b79f5) | 0); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const v = Array(6).fill(0), con = Array(6).fill(0), scelte: Record<string, [number, number]> = {}; let chi = 0, capo = 0, resti = 0, prese = 0, terr = 0;
for (let n = 0; n < N; n++) {
  s0 = S + n * 104729; const g = nuovaPartita(-1, 'normale', S + n * 7919, 'palio' as Modo), o = [0, 1, 2, 3, 4, 5].map(p => ({ p, k: Math.random() })).sort((a, b) => a.k - b.k).map(x => x.p), H = tipo === 'meta' ? o.slice(0, 3) : tipo === 'unica' ? [+m] : [], id = (tipo === 'unica' ? 'unica' : m) as MigliorieId; g.cantina = tipo === 'tutto'; let c10 = -1;
  while (!g.finita) {
    const { aste } = iniziaTurno(g); if (H.length && g.turno === CANTINA.turni[livelloDi(id)]) for (const p of H) installa(g, p, id);
    for (const e of aste) chiudiAsta(g, e, g.gioc.map((_, p) => offertaIA(g, p))); if (g.evento === 'corsa' || g.evento === 'caratello') for (const c of g.coppie) corri(g, c);
    for (const p of [0, 1, 2, 3, 4, 5].map(p => ({ p, k: Math.random() })).sort((a, b) => a.k - b.k).map(x => x.p)) if (!g.gioc[p].fuori) { iniziaGiocatore(g, p); for (const _ of turnoIA(g, p)) void _; }
    chiudiTurno(g); if (g.turno === 10) c10 = classifica(g)[0];
  }
  const w = g.finita!.chi; v[w]++; if (H.includes(w)) chi++; if (w === c10) capo++; resti += g.gioc.reduce((s, x) => s + x.euro, 0) / 6; g.gioc.forEach((x, p) => { if (H.includes(p)) terr += miei(g, p).length / H.length; for (const k of x.mig ?? []) { prese++; const y = (scelte[k] ??= [0, 0]); y[0]++; if (p === w) y[1]++; } }); void con;
}
const pc = (a: number, b = N) => (100 * a / b).toFixed(1) + '%';
console.log(tipo, m, 'N', N, H0(), '|', CONTRADE.map((c, i) => c.nome.slice(0, 5) + ' ' + pc(v[i])).join(' '), '| primo al 10 vince', pc(capo), '| euro finali', (resti / N).toFixed(0), tipo === 'tutto' ? '| migliorie a testa ' + (prese / N / 6).toFixed(2) + ' ' + Object.entries(scelte).map(([k, [a, b]]) => `${k} presa ${pc(a, N * 6)} vince ${pc(b, a)}`).join(', ') : '');
function H0() { return tipo === 'meta' ? 'vince chi ce l\'ha ' + pc(chi) + ' (pari 50%)' : tipo === 'unica' ? 'la contrada vince ' + pc(chi) : ''; }
