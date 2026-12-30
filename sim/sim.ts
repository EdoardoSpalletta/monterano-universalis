// Fa giocare il computer contro se stesso. npm run sim -- 500      npm run sim -- 300 tara
import { CONTRADE } from '../src/core/dati.ts';
import { chiudiAsta, chiudiTurno, corri, iniziaGiocatore, iniziaTurno, nuovaPartita, type Partita } from '../src/core/gioco.ts';
import { offertaIA, turnoIA } from '../src/core/ia.ts';
export function partita(seme: number): Partita {
  const g = nuovaPartita(-1, 'normale', seme);
  while (!g.finita) {
    const { aste } = iniziaTurno(g); for (const e of aste) chiudiAsta(g, e, g.gioc.map((_, p) => offertaIA(g, p)));
    if (g.evento === 'corsa' || g.evento === 'caratello') for (const c of g.coppie) corri(g, c);
    for (const p of [0, 1, 2, 3, 4, 5].map(p => ({ p, k: Math.random() })).sort((a, b) => a.k - b.k).map(x => x.p)) { if (g.gioc[p].fuori) continue; iniziaGiocatore(g, p); for (const _ of turnoIA(g, p)) void _; }
    chiudiTurno(g);
  }
  return g;
}
function giro(n: number, base: number) {
  const w = Array(6).fill(0), terr = Array(6).fill(0); let fuori = 0, luoghi = 0, eur = 0;
  for (let i = 0; i < n; i++) { const g = partita(base + i * 7919); w[g.finita!.chi]++; if (g.finita!.come === 'luoghi') luoghi++; fuori += g.gioc.filter(x => x.fuori).length; eur += Math.max(...g.gioc.map(x => x.euro)); g.terr.forEach(t => t.di >= 0 && terr[t.di]++); }
  console.log(CONTRADE.map((c, i) => `${c.nome.slice(0, 5)} ${(100 * w[i] / n).toFixed(0)}% (${(terr[i] / n).toFixed(1)}t)`).join('  '), '| fuori', (fuori / n).toFixed(1), 'luoghi', (100 * luoghi / n).toFixed(0) + '%', 'euro max', (eur / n).toFixed(0)); return w.map(x => x / n);
}
import { REGOLE } from '../src/core/dati.ts';
if (process.env.R) Object.assign(REGOLE, JSON.parse(process.env.R));
const n = +(process.argv[2] || 200), base = +(process.argv[4] || 1); giro(n, base);
if (process.argv[3] === 'tara') for (let k = 0; k < +(process.argv[5] || 12); k++) {
  const w = giro(n, 1000 + k * 100003 + base); CONTRADE.forEach((c, i) => { c.cassa = Math.max(10, Math.min(200, Math.round(c.cassa + (1 / 6 - w[i]) * (k < 5 ? 110 : 60)))); });
  console.log('  ', CONTRADE.map(c => `${c.nome.slice(0, 5)} ${c.cassa}`).join('  '));
}
