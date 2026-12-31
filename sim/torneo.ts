// Quanto è facile il Torneo dei rioni. Al posto di chi gioca c'è prima il computer, poi un principiante che attacca quasi a caso. npm run torneo -- 300
import { BASE, CONTRADE } from '../src/core/dati.ts'; import { TORNEO } from '../src/core/torneo.ts';
import { chiudiAsta, chiudiTurno, corri, iniziaGiocatore, iniziaTurno, mete, miei, muovi, nuovoTorneo, previsione, puòMuovere, recluta, type Partita } from '../src/core/gioco.ts'; import { offertaIA, turnoIA } from '../src/core/ia.ts';
if (process.env.TO) Object.assign(TORNEO, JSON.parse(process.env.TO)); const N = +(process.argv[2] || 200), S = +(process.argv[3] || 5);
let s0 = S; Math.random = () => { let t = (s0 = (s0 + 0x6d2b79f5) | 0); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
/** Compra truppe base a caso, un attacco per territorio appena le probabilità passano la metà, niente guardie, niente Bigonzo, niente sagre, niente contrada speciale. */
function principiante(g: Partita) {
  for (let k = 0; k < 9; k++) { const l = miei(g, 0); recluta(g, 0, l[Math.random() * l.length | 0], BASE[Math.random() * 3 | 0]); }
  for (const i of miei(g, 0)) { const u = g.terr[i].u.filter(puòMuovere); if (!u.length) continue; const m = mete(g, i, u), j = m.filter(j => g.terr[j].di !== 0 && previsione(g, 0, u, j) > .5), k = j.length ? j : m.filter(j => g.terr[j].di === 0 && Math.random() < .4); if (k.length) muovi(g, i, k[Math.random() * k.length | 0], u.map(x => x.id), 'carica'); }
}
for (const chi of ['computer', 'principiante']) {
  const v = Array(6).fill(0), t = Array(6).fill(0); let fuori = 0;
  for (let n = 0; n < N; n++) {
    const g = nuovoTorneo(S + n * 7919); while (!g.finita && !g.gioc[0].fuori) {
      const { aste } = iniziaTurno(g); for (const e of aste) chiudiAsta(g, e, g.gioc.map((_, p) => (p === 0 && chi !== 'computer' ? 0 : offertaIA(g, p)))); if (g.evento === 'corsa') for (const c of g.coppie) corri(g, c);
      iniziaGiocatore(g, 0); if (chi === 'computer') { for (const _ of turnoIA(g, 0)) void _; } else principiante(g);
      for (const p of [1, 2, 3, 4, 5].sort(() => Math.random() - .5)) if (!g.gioc[p].fuori) { iniziaGiocatore(g, p); for (const _ of turnoIA(g, p)) void _; }
      chiudiTurno(g);
    }
    if (g.finita) v[g.finita.chi]++; else fuori++; g.terr.forEach(x => x.di >= 0 && t[x.di]++);
  }
  console.log(chi.padEnd(13), 'vince', (100 * v[0] / N).toFixed(0) + '%', '| fuori', (100 * fuori / N).toFixed(0) + '%', '|', CONTRADE.map((c, i) => c.nome.slice(0, 5) + ' ' + (100 * v[i] / N).toFixed(0) + '% ' + (t[i] / N).toFixed(1) + 't').join('  '));
}
