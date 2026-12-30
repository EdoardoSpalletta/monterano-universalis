// Quanto rende l'Oste al computer: con AB=1 lo compra solo metà delle contrade, che dovrebbero vincere metà delle volte. AB=1 node scripts/run.mjs sim/oste.ts palio 500
import { CONTRADE, REGOLE, UNITA } from '../src/core/dati.ts'; import { posti } from '../src/core/battaglia.ts';
import { chiudiAsta, chiudiTurno, corri, iniziaGiocatore, iniziaTurno, nuovaPartita, type Modo } from '../src/core/gioco.ts'; import { offertaIA, turnoIA } from '../src/core/ia.ts';
const modo = process.argv[2] as Modo, N = +process.argv[3], AB = !!process.env.AB; if (process.env.R) Object.assign(REGOLE, JSON.parse(process.env.R)); 
const QO = REGOLE.osteIA; let s0 = 5; Math.random = () => { let t = (s0 = (s0 + 0x6d2b79f5) | 0); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const w = CONTRADE.map(() => 0), dur: number[] = []; let att = 0, ok = 0, attF = 0, okF = 0, fuori = 0, con = 0, osti = 0, truppe = 0, mai = 0;
for (let n = 0; n < N; n++) {
  const g = nuovaPartita(-1, 'normale', 777 + n * 7919, modo); const os = CONTRADE.map((_, p) => p); for (let i = 5; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [os[i], os[j]] = [os[j], os[i]]; } const chi = AB ? CONTRADE.map((_, p) => os.indexOf(p) < 3) : null; 
  while (!g.finita && g.turno < 200) { const { aste } = iniziaTurno(g); for (const e of aste) chiudiAsta(g, e, g.gioc.map((_, p) => offertaIA(g, p))); if (g.evento === 'corsa' || g.evento === 'caratello') for (const c of g.coppie) corri(g, c);
    for (const p of CONTRADE.map((_, p) => ({ p, k: Math.random() })).sort((a, b) => a.k - b.k).map(x => x.p)) if (!g.gioc[p].fuori) { iniziaGiocatore(g, p); REGOLE.osteIA = !chi || chi[p] ? QO : 0; for (const m of turnoIA(g, p)) if (m.contro >= 0 && m.contro !== p && m.esito && !m.prima.a.every(u => UNITA[u.t].distanza)) { att++; if (m.presa) ok++; if (posti(m.prima.d) >= 5) { attF++; if (m.presa) okF++; } } }
    chiudiTurno(g); for (const t of g.terr) if (t.di >= 0) for (const u of t.u) { truppe++; if (u.t === 'oste') osti++; } }
  if (!g.finita) { mai++; continue; } w[g.finita.chi]++; dur.push(g.turno); if (AB && chi![g.finita.chi]) con++; fuori += g.gioc.filter(x => x.fuori).length; }
dur.sort((a, b) => a - b);
console.log(process.env.NOME ?? '', modo, `| prese a rivali ${(ok / N).toFixed(1)} a partita (${(100 * ok / att).toFixed(0)}% degli attacchi) | ben difesi: attacchi ${(attF / N).toFixed(1)}, presi ${(okF / N).toFixed(1)} | eliminate ${(fuori / N).toFixed(2)} | durata ${dur[dur.length >> 1]} (75%: ${dur[dur.length * .75 | 0]}) mai ${mai} | osti ${(100 * osti / truppe).toFixed(0)}% ${AB ? `| vince chi ha l'oste ${(100 * con / N).toFixed(1)}%` : ''} | ${w.map(x => (100 * x / N).toFixed(0)).join(' ')}`);
