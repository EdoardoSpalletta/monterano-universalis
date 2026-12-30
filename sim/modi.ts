// Prova delle modalità senza limite di turni: quanto durano e come finiscono. npm run modi -- totale 100 777
import { CONTRADE, REGOLE, TERRITORI, UNITA } from '../src/core/dati.ts';
import { chiudiAsta, chiudiTurno, corri, iniziaGiocatore, iniziaTurno, miei, nuovaPartita, SPECIALI, type Modo } from '../src/core/gioco.ts';
import { offertaIA, turnoIA } from '../src/core/ia.ts'; void UNITA;
const modo = (process.argv[2] || 'totale') as Modo, N = +(process.argv[3] || 60), S = +(process.argv[4] || 777), MAX = +(process.env.MAX || 300); if (process.env.R) Object.assign(REGOLE, JSON.parse(process.env.R));
let s0 = S; Math.random = () => { let t = (s0 = (s0 + 0x6d2b79f5) | 0); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
if (process.env.CA && modo !== 'palio') JSON.parse(process.env.CA).forEach((v: number, i: number) => (CONTRADE[i].lunga[modo] = v));
const GIRI = +(process.env.GIRI || 1);
for (let giro = 0; giro < GIRI; giro++) {
const durata: number[] = [], vinte = CONTRADE.map(() => 0), come: Record<string, number> = {}, vivi: Record<number, number[]> = {}, presi = SPECIALI.map(() => 0);
for (let n = 0; n < N; n++) {
  const g = nuovaPartita(-1, 'normale', S + giro * 1000003 + n * 7919, modo);
  while (!g.finita && g.turno < MAX) {
    const { aste } = iniziaTurno(g); for (const e of aste) chiudiAsta(g, e, g.gioc.map((_, p) => offertaIA(g, p))); if (g.evento === 'corsa' || g.evento === 'caratello') for (const c of g.coppie) corri(g, c);
    for (const p of CONTRADE.map((_, p) => ({ p, k: Math.random() })).sort((a, b) => a.k - b.k).map(x => x.p)) if (!g.gioc[p].fuori) { iniziaGiocatore(g, p); for (const _ of turnoIA(g, p)) void _; }
    chiudiTurno(g); if (g.turno % 20 === 0) (vivi[g.turno] ??= []).push(g.gioc.filter((x, p) => !x.fuori && miei(g, p).length).length);
  }
  if (g.finita) { durata.push(g.turno); vinte[g.finita.chi]++; come[g.finita.come] = (come[g.finita.come] || 0) + 1; } else come.mai = (come.mai || 0) + 1; SPECIALI.forEach((i, k) => { if (g.terr[i].di >= 0) presi[k]++; });
}
durata.sort((a, b) => a - b); const q = (k: number) => durata[Math.floor(durata.length * k)];
console.log(modo, N, 'finite', durata.length, 'turni: min', durata[0], '25%', q(.25), 'mediana', q(.5), '75%', q(.75), 'max', durata.at(-1), come, CONTRADE.map((c, i) => c.nome + ' ' + vinte[i]).join(' '), SPECIALI.map((i, k) => TERRITORI[i].nome + ' ' + presi[k]).join(' '));
console.log('contrade vive ogni 20 turni', Object.entries(vivi).map(([t, l]) => t + ': ' + (l.reduce((a, b) => a + b, 0) / l.length).toFixed(1)).join('  '));
if (GIRI > 1 && modo !== 'palio') { const tot = vinte.reduce((a, b) => a + b, 0) || 1; CONTRADE.forEach((c, i) => { c.lunga[modo] = Math.round(Math.max(0, Math.min(400, c.lunga[modo] + (1 / 6 - vinte[i] / tot) * 260 / (1 + giro * .25)))); }); console.log('  casse', JSON.stringify(CONTRADE.map(c => c.lunga[modo]))); }
}
