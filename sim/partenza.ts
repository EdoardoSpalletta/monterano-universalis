// Due domande: Montevirginio è debole all'inizio? Chi tiene un certo territorio vince di più, a parità di territori?
import { CONTRADE, TERRITORI } from '../src/core/dati.ts'; import { chiudiAsta, chiudiTurno, corri, iniziaGiocatore, iniziaTurno, miei, nuovaPartita, rendita, VICINI, èCasa } from '../src/core/gioco.ts'; import { posti } from '../src/core/battaglia.ts'; import { offertaIA, turnoIA } from '../src/core/ia.ts'; import { writeFileSync } from 'node:fs';
const N = +process.argv[2], S = +process.argv[3], out: unknown[] = []; if (process.env.MV) Object.assign(CONTRADE[4], JSON.parse(process.env.MV));
let s0 = S; Math.random = () => { let t = (s0 = (s0 + 0x6d2b79f5) | 0); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
for (let n = 0; n < N; n++) {
  s0 = S + n * 104729; const g = nuovaPartita(-1, 'normale', S + n * 7919), foto: Record<number, { t: number[]; f: number[]; r: number[]; e: number[] }> = {}; let fuori: number[] = Array(6).fill(0);
  while (!g.finita) {
    const { aste } = iniziaTurno(g); for (const e of aste) chiudiAsta(g, e, g.gioc.map((_, p) => offertaIA(g, p))); if (g.evento === 'corsa' || g.evento === 'caratello') for (const c of g.coppie) corri(g, c);
    for (const p of [0, 1, 2, 3, 4, 5].map(p => ({ p, k: Math.random() })).sort((a, b) => a.k - b.k).map(x => x.p)) if (!g.gioc[p].fuori) { iniziaGiocatore(g, p); for (const _ of turnoIA(g, p)) void _; }
    chiudiTurno(g); g.gioc.forEach((x, p) => { if (x.fuori && !fuori[p]) fuori[p] = g.turno; }); if ([1, 3, 5, 8, 10, 15].includes(g.turno)) foto[g.turno] = { t: g.terr.map(t => t.di), f: g.gioc.map((_, p) => miei(g, p).reduce((s, i) => s + posti(g.terr[i].u), 0)), r: g.gioc.map((_, p) => rendita(g, p)), e: g.gioc.map(x => x.euro) };
  }
  out.push({ w: g.finita!.chi, foto, fuori, fine: g.gioc.map((_, p) => miei(g, p).length) }); void èCasa;
}
writeFileSync(process.argv[4], JSON.stringify({ nomi: TERRITORI.map(t => t.nome), v: VICINI, out }));
