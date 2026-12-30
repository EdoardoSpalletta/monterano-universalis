// Statistiche per bilanciare: gioca N partite tra computer e scrive un JSON. npm run statistiche -- 100 777 uscita.json
import { writeFileSync } from 'node:fs';
import { BASE, CONTRADE, REGOLE, RENDITA, TERRITORI, UNITA, type UnitaId } from '../src/core/dati.ts';
import { chiudiAsta, chiudiTurno, classifica, corri, incassoSagra, iniziaGiocatore, iniziaTurno, miei, nuovaPartita, prezzo, vitto, type Mossa, type Partita } from '../src/core/gioco.ts';
import { offertaIA, turnoIA } from '../src/core/ia.ts';
const N = +(process.argv[2] || 100), BASEseme = +(process.argv[3] || 777), FILE = process.argv[4] || 'statistiche.json';
if (process.env.R) Object.assign(REGOLE, JSON.parse(process.env.R)); if (process.env.UN) for (const [t, v] of Object.entries(JSON.parse(process.env.UN))) Object.assign(UNITA[t as UnitaId], v); if (process.env.CA) JSON.parse(process.env.CA).forEach((v: number, i: number) => (CONTRADE[i].cassa = v)); if (process.env.BIG) UNITA.bigonzo.costo = +process.env.BIG;
let s0 = BASEseme; Math.random = () => { let t = (s0 = (s0 + 0x6d2b79f5) | 0); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const P6 = [0, 1, 2, 3, 4, 5], z6 = () => P6.map(() => 0), VAL = (t: UnitaId) => UNITA[t].costo || ({ cinghiale: 50, lillo: 150, umbertino: 100, zampa: 100, verolano: 130 } as Record<string, number>)[t];
// per unità
const nu = () => ({ inizio: 0, gratis: 0, comprate: 0, spesa: 0, partite: 0, scontri: 0, vinti: 0, danno: 0, valore: 0, subito: 0, uccisioni: 0, morte: 0, turni: 0, attacchi: 0, dannoDiretto: 0, reale: 0, scariche: 0 });
const U = Object.fromEntries(Object.keys(UNITA).map(t => [t, nu()])) as Record<UnitaId, ReturnType<typeof nu>>;
// speciale e bigonzo per contrada
const perC = CONTRADE.map(() => ({ base: [0, 0, 0], speciale: 0, bigonzo: 0, partSpec: 0, partBig: 0 }));
const F = CONTRADE.map(() => ({ vinte: 0, posto: 0, terr: 0, fuori: 0, turnoFuori: 0, cassa: 0, rendita: 0, sagre: 0, nSagre: 0, vitto: 0, altro: 0, spesaTruppe: 0, att: 0, attOk: 0, dif: 0, difOk: 0, presiSelv: 0, presiNeutri: 0, presiRivali: 0, persi: 0, colonizzati: 0, corse: 0, inflitto: 0, subito: 0, casaPersa: 0, t: Array(21).fill(0) as number[], conquistaVuoti: 0 }));
const M = CONTRADE.map(() => z6()), MOK = CONTRADE.map(() => z6());
const T = TERRITORI.map(() => ({ attacchi: 0, presi: 0, difese: 0, mani: 0, partiteCambio: 0, iniziale: 0, neutro: 0, fine: z6(), turni: z6(), t10: 0, t10vinte: 0, resa: 0, sagre: 0, primaPresa: 0, nPrima: 0, guarn: 0, nGuarn: 0, colonizzato: 0 }));
const car: Record<string, [number, number]> = {}; let durata = 0, prima = z6(), cavalli = 0;
const primaLead: number[] = Array(21).fill(0), extra = { luoghi: 0, scariche: 0, euroFine: z6() };
interface Vita { t: UnitaId; p: number; nato: number; usata: boolean }
for (let n = 0; n < N; n++) {
  const g: Partita = nuovaPartita(-1, 'normale', BASEseme + n * 7919), V = new Map<number, Vita>(), visti = new Set<string>(), leader: number[] = [], tocc = TERRITORI.map(() => false), t10: number[] = [], iniz = g.terr.map(t => t.di), usciti = new Set<number>(), casaPersa = new Set<number>();
  const censisci = (origine: 'inizio' | 'gratis' | 'comprate', costo: (t: UnitaId, p: number) => number = () => 0) => { for (const t of g.terr) for (const u of t.u) if (!V.has(u.id)) { V.set(u.id, { t: u.t, p: t.di, nato: g.turno, usata: false }); const x = U[u.t]; x[origine]++; visti.add(u.t); if (origine === 'comprate') { const c = costo(u.t, t.di); x.spesa += c; if (t.di >= 0) { F[t.di].spesaTruppe += c; const q = perC[t.di], b = BASE.indexOf(u.t); if (b >= 0) q.base[b]++; if (u.t === 'bigonzo') { q.bigonzo++; } if (u.t === CONTRADE[t.di].speciale) q.speciale++; } } } };
  // conto del danno ancora aperto su ogni unità: quello guarito esce, il resto si divide tra chi l'ha fatto quando l'unità muore
  const conto = new Map<number, Map<UnitaId | 'amico', number>>();
  const segna = (id: number, da: UnitaId | 'amico', k: number) => { const c = conto.get(id) ?? conto.set(id, new Map()).get(id)!; c.set(da, (c.get(da) ?? 0) + k); };
  const guarito = (id: number, t: UnitaId, h: number) => { const c = conto.get(id); if (!c) return; const tot = [...c.values()].reduce((q, x) => q + x, 0), f = Math.min(1, Math.max(0, UNITA[t].vita - h) / tot); if (f < 1) for (const [k, x] of c) c.set(k, x * f); };
  const muore = (id: number) => { const v = V.get(id)!; U[v.t].morte++; U[v.t].turni += g.turno - v.nato; const c = conto.get(id); if (c) { const tot = [...c.values()].reduce((q, x) => q + x, 0); if (tot > 0) for (const [k, x] of c) if (k !== 'amico') U[k].reale += x / tot * VAL(v.t); conto.delete(id); } };
  censisci('inizio'); g.gioc.forEach(x => (car[x.car] ??= [0, 0])[0]++);
  const mossa = (m: Mossa) => {
    const A = F[m.p], D = m.contro >= 0 ? F[m.contro] : null, x = T[m.a]; if (m.contro === m.p) return;
    const tiro = !!m.esito && m.prima.a.length > 0 && m.prima.a.every(u => UNITA[u.t].distanza);
    if (m.esito) {
      for (const u of [...m.prima.a, ...m.prima.d]) guarito(u.id, u.t, u.h);
      if (tiro) { extra.scariche++; m.prima.a.forEach(u => U[u.t].scariche++); } else {
      x.attacchi++; A.att++; if (D) { D.dif++; M[m.p][m.contro]++; } const ok = m.esito.vinta; if (ok) { A.attOk++; if (D) MOK[m.p][m.contro]++; } else { x.difese++; if (D) D.difOk++; } }
      const ok = m.esito.vinta;
      const tipo = new Map<number, UnitaId>(), h = new Map<number, number>(), lato = new Map<number, number>(); m.prima.a.forEach(u => { tipo.set(u.id, u.t); h.set(u.id, u.h); lato.set(u.id, 0); }); m.prima.d.forEach(u => { tipo.set(u.id, u.t); h.set(u.id, u.h); lato.set(u.id, 1); });
      if (!tiro) for (const [id, t] of tipo) { const w = lato.get(id) === 0 ? ok : !ok; U[t].scontri++; if (w) U[t].vinti++; if (lato.get(id) === 0) U[t].attacchi++; }
      for (const r of m.esito.round) { const som = new Map<number, [number, number][]>();
        for (const c of r.colpi) { const v = Math.min(c.danno, Math.max(0, h.get(c.a)!)); h.set(c.a, h.get(c.a)! - v); const da = U[tipo.get(c.da)!], a = tipo.get(c.a)!; if (v > 0) segna(c.a, lato.get(c.da) === lato.get(c.a) ? 'amico' : tipo.get(c.da)!, v); da.danno += v; const val = v / UNITA[a].vita * VAL(a); da.valore += lato.get(c.da) === lato.get(c.a) ? -val : val; U[a].subito += v; if (lato.get(c.da) === 0) { A.inflitto += val; if (D) D.subito += val; } else { A.subito += val; if (D) D.inflitto += val; } (som.get(c.a) ?? som.set(c.a, []).get(c.a)!).push([c.da, v]); }
        const vivi = new Set([...m.esito.a, ...m.esito.d].map(u => u.id)); for (const [id, l] of som) if (!vivi.has(id) && h.get(id)! <= .6) { const s = l.reduce((q, e) => q + e[1], 0); if (s > 0) { for (const [k, v] of l) U[tipo.get(k)!].uccisioni += v / s; h.set(id, 0); } } }
      const vivi = new Set([...m.esito.a, ...m.esito.d].map(u => u.id)); for (const id of tipo.keys()) if (!vivi.has(id)) muore(id);
    } else A.conquistaVuoti++;
    if (m.presa) { x.presi++; if (!x.mani) void 0; x.mani++; if (!tocc[m.a]) { tocc[m.a] = true; x.nPrima++; x.primaPresa += g.turno; } if (m.contro >= 0) { A.presiRivali++; D!.persi++; if (TERRITORI[m.a].nome === CONTRADE[m.contro].casa) casaPersa.add(m.contro); } else if (g.terr[m.a].tipo === 'selvaggio') A.presiSelv++; else A.presiNeutri++; }
  };
  while (!g.finita) {
    const pr = new Map(g.terr.flatMap(t => t.u).map(u => [u.id, 1])); const { aste } = iniziaTurno(g); censisci('gratis');
    for (const e of aste) { const eu = g.gioc.map(x => x.euro), v = chiudiAsta(g, e, g.gioc.map((_, p) => offertaIA(g, p))); censisci('comprate', (_t, p) => eu[p] - g.gioc[p].euro); void v; }
    if (g.evento === 'corsa' || g.evento === 'caratello') for (const c of g.coppie) { const v = corri(g, c); if (v >= 0) F[v].corse++; } void pr;
    for (const p of P6.map(p => ({ p, k: Math.random() })).sort((a, b) => a.k - b.k).map(x => x.p)) {
      if (g.gioc[p].fuori) continue; const X = F[p], altri = g.terr.map(t => (t.di !== p ? t.u.map(u => [u.id, u.h, u.t] as const) : []));
      X.cassa += CONTRADE[p].cassa + (p === 3 ? 5 : 0); X.vitto += vitto(g, p); for (const i of miei(g, p)) { const e = RENDITA[g.terr[i].tipo] + (TERRITORI[i].speciale === 'altieri' ? 20 : 0); X.rendita += e; T[i].resa += e; if (g.terr[i].sagra) { const s = incassoSagra(g, p, i); X.sagre += s; T[i].resa += s; } }
      const er = new Set(g.terr.flatMap(t => (t.di === p ? t.u : [])).map(u => u.id)); const r = iniziaGiocatore(g, p); censisci('gratis'); const dopo = new Set(g.terr.flatMap(t => (t.di === p ? t.u : [])).map(u => u.id)); for (const id of er) if (!dopo.has(id)) { const v = V.get(id)!; U[v.t].turni += g.turno - v.nato; }
      if (r.tiro) { const b = r.tiro.a, ora = new Map(g.terr[b].u.map(u => [u.id, u.h])); for (const [id, h, t] of altri[b]) { const k = Math.min(h, h - (ora.get(id) ?? 0)); if (k > 0) { guarito(id, t, h); segna(id, 'castello', k); U.castello.dannoDiretto += k; U.castello.valore += k / UNITA[t].vita * VAL(t); X.inflitto += k / UNITA[t].vita * VAL(t); if (!ora.has(id)) { U.castello.uccisioni++; muore(id); } } } }
      const sag = g.terr.map(t => t.sagra), tipi = g.terr.map(t => t.tipo); let conti = true; const spese = () => { if (!conti) return; conti = false; censisci('comprate', (t, q) => prezzo(g, q, t)); g.terr.forEach((t, i) => { if (t.sagra && !sag[i]) { X.nSagre++; T[i].sagre++; } if (t.tipo !== tipi[i]) { X.colonizzati++; T[i].colonizzato++; } }); };
      // le reclute si contano subito dopo le spese; la prima mossa non le sposta né le uccide
      for (const m of turnoIA(g, p, true)) { spese(); mossa(m); } spese();
    }
    chiudiTurno(g); censisci('gratis'); const n6 = P6.map(p => miei(g, p).length); n6.forEach((k, p) => (F[p].t[g.turno] += k)); leader[g.turno] = classifica(g)[0];
    g.gioc.forEach((x, p) => { if ((x.fuori || !n6[p]) && !usciti.has(p)) { usciti.add(p); F[p].fuori++; F[p].turnoFuori += g.turno; } });
    g.terr.forEach((t, i) => { if (t.di >= 0) { T[i].turni[t.di]++; T[i].guarn += t.u.reduce((q, u) => q + UNITA[u.t].posti, 0); T[i].nGuarn++; } }); if (g.turno === 10) g.terr.forEach((t, i) => (t10[i] = t.di));
  }
  for (const t of g.terr) for (const u of t.u) { const v = V.get(u.id); if (v) U[v.t].turni += g.turno - v.nato; }
  if (g.finita.come === 'luoghi') extra.luoghi++; g.gioc.forEach((x, p) => (extra.euroFine[p] += x.euro));
  const w = g.finita.chi; durata += g.turno; F[w].vinte++; car[g.gioc[w].car][1]++; classifica(g).forEach((p, k) => (F[p].posto += k + 1)); leader.forEach((p, t) => { if (p === w) primaLead[t]++; }); casaPersa.forEach(p => F[p].casaPersa++);
  const pb = new Set<number>(), ps = new Set<number>(); for (const v of V.values()) if (v.p >= 0) { if (v.t === 'bigonzo') pb.add(v.p); if (v.t === CONTRADE[v.p].speciale) ps.add(v.p); } pb.forEach(p => perC[p].partBig++); ps.forEach(p => perC[p].partSpec++);
  visti.forEach(t => U[t as UnitaId].partite++);
  g.terr.forEach((t, i) => { F[t.di >= 0 ? t.di : 0].terr += t.di >= 0 ? 1 : 0; if (t.di >= 0) T[i].fine[t.di]++; else T[i].neutro++; if (t.di === iniz[i]) T[i].iniziale++; if (tocc[i]) T[i].partiteCambio++; if (t10[i] >= 0) { T[i].t10++; if (t10[i] === w) T[i].t10vinte++; } });
}
writeFileSync(FILE, JSON.stringify({ N, durata, U, F, M, MOK, T, perC, car, primaLead, extra, nomiT: TERRITORI.map(t => ({ n: t.nome, tipo: t.tipo, com: t.comune, sp: t.speciale || '' })), contrade: CONTRADE.map(c => ({ n: c.nome, sp: UNITA[c.speciale].nome, cassa: c.cassa, casa: c.casa, altri: c.altri })), unita: UNITA }));
console.log(N, 'partite', CONTRADE.map((c, i) => c.nome + ' ' + (100 * F[i].vinte / N).toFixed(1)).join('  '));
void prima; void cavalli;
