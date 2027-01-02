import test from 'node:test'; import assert from 'node:assert/strict';
import { CONTRADE, REGOLE, TERRITORI, UNITA, type UnitaId } from '../src/core/dati.ts';
import { battaglia, dopoRound, posti, probabilita, vitaDi, type Unita } from '../src/core/battaglia.ts';
import { MISSIONI, prepara, type Vista } from '../src/core/lezioni.ts'; import { aperto, CASE_TORNEO, TORNEO, vicini } from '../src/core/torneo.ts';
import { installa, perchéNonRecluto, nuovoTorneo, casaDi, turniDi, congeda, vicoli, protetta, contromano, ruggitoFra, siFerma, corri, opzioni, aggiornaSalvataggio, chiudiAsta, chiudiTurno, colonizza, èCasa, faiSagra, iniziaGiocatore, iniziaTurno, mete, miei, muovi, nuova, nuovaPartita, prezzo, promuovi, pronta, puòMuovere, recluta, rendita, T, VICINI, vitto, type Partita } from '../src/core/gioco.ts';
import { turnoIA } from '../src/core/ia.ts'; import { EVENTI, rispondi, type EventoId } from '../src/core/eventi.ts';
import CASELLE from '../src/core/caselle.json' with { type: 'json' };
let n = 1; const U = (t: UnitaId): Unita => ({ id: n++, t, h: UNITA[t].vita, ferma: 0, mossa: false }), L = (...t: UnitaId[]) => t.map(U), r = Math.random;
const avvio = (p = 0): Partita => { const g = nuovaPartita(p, 'normale', 42); iniziaTurno(g); iniziaGiocatore(g, p); return g; };
test('mappa: confini reciproci e tutto collegato', () => {
  VICINI.forEach((v, i) => v.forEach(j => assert.ok(VICINI[j].includes(i)))); const s = new Set([0]); for (const i of s) VICINI[i].forEach(j => s.add(j)); assert.equal(s.size, TERRITORI.length);
  for (const c of CONTRADE) for (const x of [c.casa, ...c.altri]) assert.ok(T(x) >= 0, x);
});
test('triangolo: chi batte, batte', () => { assert.ok(probabilita(L('contadino', 'contadino', 'contadino', 'contadino'), L('buttero', 'buttero', 'buttero', 'buttero'), r, {}, 400) > .9); assert.ok(probabilita(L('buttero', 'buttero', 'buttero'), L('festaiolo', 'festaiolo', 'festaiolo', 'festaiolo'), r, {}, 400) > .75); assert.ok(probabilita(L('contadino', 'contadino', 'contadino', 'contadino'), L('festaiolo', 'festaiolo', 'festaiolo'), r, {}, 1500) < .6); assert.ok(probabilita(L('contadino', 'contadino', 'contadino'), L('festaiolo', 'festaiolo', 'festaiolo'), r, {}, 400) < .05); });
test('Bigonzo: batte 6 unità base, perde contro 8', () => { const m = (k: number) => L(...Array.from({ length: k }, (_, i) => (['contadino', 'buttero', 'festaiolo'] as UnitaId[])[i % 3])); assert.ok(probabilita(L('bigonzo'), m(6), r, {}, 300) > .95); assert.ok(probabilita(L('bigonzo'), m(8), r, {}, 300) < .05); });
test('Spruzzatore: regge il tiro, cede ai Contadini', () => { const m = (t: UnitaId) => { let n = 0; for (let i = 0; i < 300; i++) n += 28 - (battaglia(L(t, t, t), L('spruzzatore'), r).d[0]?.h ?? 0); return n / 300; }; assert.ok(Math.abs(m('festaiolo') - 4.5) < .5); assert.ok(probabilita(L('contadino', 'contadino', 'contadino', 'contadino'), L('spruzzatore'), r, {}, 300) > .85); });
test('la battaglia non modifica le liste originali', () => { const a = L('orso'), d = L('cinghiale'); battaglia(a, d, r); assert.equal(a[0].h, 36); assert.equal(d[0].h, 10); });
test('reclutare costa, occupa posto e la recluta non si muove subito', () => { const g = avvio(), i = T('Carraiola'), e = g.gioc[0].euro; assert.ok(recluta(g, 0, i, 'buttero')); assert.equal(g.gioc[0].euro, e - 50); assert.ok(g.terr[i].u.at(-1)!.mossa); g.gioc[0].euro = 9999; while (recluta(g, 0, i, 'contadino')); assert.equal(posti(g.terr[i].u), REGOLE.postiMax); });
test('sagra: si paga ora e si incassa al turno dopo', () => { const g = avvio(), i = T('Carraiola'); assert.ok(faiSagra(g, 0, i)); assert.ok(!faiSagra(g, 0, i)); chiudiTurno(g); iniziaTurno(g); g.evento = null; assert.equal(iniziaGiocatore(g, 0).sagra, 100); assert.equal(g.terr[i].riposo, 4); });
test('patto del Palio: le case non si attaccano nei primi 5 turni', () => { const g = avvio(), i = T('I Bravi'), c = T('Castagno'); assert.ok(èCasa(g, c)); g.turno = 5; assert.ok(!mete(g, i, g.terr[i].u).includes(c)); g.turno = 6; assert.ok(mete(g, i, g.terr[i].u).includes(c)); });
test('nella Corsa attaccano solo i Bigonzi', () => { const g = avvio(), i = T('Carraiola'), v = T('Monte Calvario'); g.evento = 'corsa'; assert.ok(!mete(g, i, g.terr[i].u).includes(v)); const b = nuova(g, 'bigonzo'); assert.ok(mete(g, i, [b]).includes(v)); });
test('Aquila vola oltre un territorio, il Castello sta fermo', () => { const g = avvio(3), i = T('Corso della Repubblica'), a = nuova(g, 'aquila'); g.terr[i].u.push(a); assert.ok(mete(g, i, [a]).length > VICINI[i].length); const k = nuova(g, 'castello'); g.terr[i].u.push(k); assert.equal(muovi(g, i, T('La Poledrara'), [k.id]), null); });
test('terra selvaggia: si entra, ci si ferma, si colonizza', () => { const g = avvio(), i = T('Carraiola'), v = T('Monte Calvario'); g.terr[v].u = []; g.gioc[0].euro = 100; const m = muovi(g, i, v, g.terr[i].u.slice(0, 2).map(u => u.id))!; assert.ok(m.presa); assert.equal(g.terr[v].u[0].ferma, 1); assert.ok(colonizza(g, 0, v)); assert.equal(g.terr[v].tipo, 'agricolo'); });
test('sconti degli eventi', () => { const g = avvio(); g.evento = 'provaccia'; assert.equal(prezzo(g, 0, 'bigonzo'), REGOLE.bigonzoProvaccia); g.evento = 'orgoglio'; assert.equal(prezzo(g, 0, 'leone'), 80); });
test('asta: vince chi offre di più e l\'eroe resta finché non cade', () => { const g = avvio(); g.gioc.forEach(x => (x.euro = 300)); assert.equal(chiudiAsta(g, 'lillo', [120, 0, 200, 0, 90, 0]), 2); assert.equal(g.gioc[2].euro, 100); for (let k = 0; k < 12; k++) iniziaGiocatore(g, 2); assert.ok(g.terr.some(t => t.di === 2 && t.u.some(u => u.t === 'lillo'))); });
test('tre luoghi per tre turni: vittoria', () => { const g = avvio(); for (const x of ['Rovine di Monterano', 'Caldara', 'Palazzo Altieri']) g.terr[T(x)].di = 0; chiudiTurno(g); chiudiTurno(g); assert.equal(g.finita, null); chiudiTurno(g); assert.deepEqual(g.finita, { chi: 0, come: 'luoghi' }); });
test('60 partite intere: posti, euro e unità sempre validi', () => {
  for (let s = 0; s < 60; s++) { const g = nuovaPartita(-1, 'normale', s * 31 + 5); while (!g.finita) { iniziaTurno(g); for (let p = 0; p < 6; p++) if (!g.gioc[p].fuori) { iniziaGiocatore(g, p); for (const _ of turnoIA(g, p)) void _; } chiudiTurno(g); const id = g.terr.flatMap(t => t.u.map(u => u.id)); assert.equal(new Set(id).size, id.length); g.terr.forEach((t, i) => { assert.ok(posti(t.u) <= 10, TERRITORI[i].nome); assert.ok(t.u.every(u => u.h > 0)); }); assert.ok(g.gioc.every(x => x.euro >= 0)); assert.ok(g.turno <= 20); } assert.ok(miei(g, g.finita!.chi).length > 0); }
});
test('le caselle disegnate confinano come dicono le regole', () => { const v = TERRITORI.map(() => new Set<number>()), c = CASELLE.c; c.forEach((r, y) => r.forEach((a, x) => { for (const b of [r[x + 1], c[y + 1]?.[x]]) if (a >= 0 && b !== undefined && b >= 0 && b !== a) { v[a].add(b); v[b].add(a); } })); v.forEach((s, i) => assert.deepEqual([...s].sort((a, b) => a - b), VICINI[i], TERRITORI[i].nome + ': rilancia npm run caselle')); });
test('una partita salvata prima dei Prati Lunghi si apre ancora', () => { const g = avvio(), i = T('Prati Lunghi'); g.terr.length = i; aggiornaSalvataggio(g); assert.equal(g.terr.length, TERRITORI.length); assert.equal(CONTRADE[g.terr[i].di].nome, 'Stigliano'); const id = g.terr.flatMap(t => t.u.map(u => u.id)); assert.equal(new Set(id).size, id.length); });
test('confini voluti: il Corso, i Prati Lunghi, il Centro circondato, le Olmate tra i due paesi', () => {
  const v = (n: string) => VICINI[T(n)].map(i => TERRITORI[i].nome).sort();
  assert.deepEqual(v('Corso della Repubblica'), ['Carraiola', 'Fornaci', 'Frantoio Comunale', 'Ghetto', 'I Bravi', 'Marioni', 'Monte Cavallo', 'Piazza del Campo']);
  assert.deepEqual(v('Piazza del Campo'), ['Corso della Repubblica', 'I Bravi', 'Monte Cavallo']); assert.ok(!v('Montevirginio').includes('Il Convento') && v('Le Olmate').includes('Montevirginio') && v('Le Olmate').includes('Il Convento'));
  for (const n of ['Corso della Repubblica', 'Piazza del Campo', 'Monte Cavallo']) for (const k of VICINI[T(n)]) assert.notEqual(TERRITORI[k].tipo, 'selvaggio');
  for (const n of ['Fornaci', 'Frantoio Comunale', 'Solfatara']) assert.ok(v('Prati Lunghi').includes(n));
  assert.deepEqual(v('Casale Palombara'), ['Campo Sportivo', 'Carraiola', 'Crete', 'Ghetto', 'Giglio', 'Valle del Mignone']); assert.deepEqual(v('Monte Cavallo'), ['Castagno', 'Corso della Repubblica', 'Frantoio Comunale', 'I Bravi', 'Piazza del Campo']);
  assert.deepEqual(v('Casalini'), ['Eremo', 'Il Convento', 'La Mola', 'La Piana', 'Le Olmate', 'Montevirginio', 'Valle del Mignone']); assert.ok(!v('Prati Lunghi').includes('Monte Angiano') && !v('Carraiola').includes('Crete'));
});
test('pedaggio delle Olmate: paga chi muove lì accanto, non il padrone e non chi è lontano', () => {
  const g = avvio(), o = T('Le Olmate'), i = T('Montevirginio'), p = g.terr[i].di, b = T('Il Convento'); g.terr[o].di = 0; g.terr[o].u = []; const e = g.gioc[p].euro, z = g.gioc[0].euro;
  const da = VICINI[i].find(k => g.terr[k].di === p)!; g.terr[da].u.push(nuova(g, 'contadino')); const m = muovi(g, da, i, [g.terr[da].u.at(-1)!.id])!; assert.equal(m.pedaggio, 10); assert.equal(g.gioc[p].euro, e - 10); assert.equal(g.gioc[0].euro, z + 10);
  g.terr[o].u.push(nuova(g, 'buttero')); g.terr[b].u = []; assert.equal(muovi(g, o, b, [g.terr[o].u.at(-1)!.id])!.pedaggio, undefined);
  const c = T('Carraiola'), v = VICINI[c].find(k => g.terr[k].di === 0)!; assert.equal(muovi(g, c, v, [g.terr[c].u[0].id])!.pedaggio, undefined);
});
test('trincea: un gradino a turno da ferma, si azzera muovendo, riduce i danni solo in difesa', () => {
  const g = avvio(), i = T('Carraiola'), u = g.terr[i].u[0]; u.trincea = 0; g.terr[i].u = [u]; for (let k = 1; k <= 5; k++) { iniziaGiocatore(g, 0); assert.equal(u.trincea, Math.min(k, REGOLE.trinceaMax)); }
  const v = VICINI[i].find(k => g.terr[k].di === 0)!; g.terr[v].u = []; muovi(g, i, v, [u.id]); assert.equal(u.trincea, 0); iniziaGiocatore(g, 0); assert.equal(u.trincea, 0); iniziaGiocatore(g, 0); assert.equal(u.trincea, 1);
  const tr = (n: number) => L('contadino', 'buttero', 'festaiolo').map(x => ({ ...x, trincea: n })), a = () => L('contadino', 'buttero', 'festaiolo', 'contadino');
  assert.ok(probabilita(a(), tr(0), r, {}, 500) > probabilita(a(), tr(3), r, {}, 500) + .15); assert.ok(Math.abs(probabilita(tr(3), a(), r, {}, 500) - probabilita(tr(0), a(), r, {}, 500)) < .1);
});
test('tiro: da casa, senza danni dalla mischia, conquista solo il vuoto', () => {
  const g = avvio(), i = T('Carraiola'), v = T('Monte Calvario'); g.terr[i].u = [nuova(g, 'festaiolo'), nuova(g, 'festaiolo'), nuova(g, 'contadino')]; g.terr[v].u = [nuova(g, 'cinghiale')]; g.terr[v].u[0].h = 1; const [a, b, c] = g.terr[i].u; a.trincea = 2;
  const m = muovi(g, i, v, [a.id, b.id])!; assert.equal(m.presa, false); assert.equal(g.terr[v].u.length, 0); assert.equal(g.terr[i].u.length, 3); assert.equal(a.h, UNITA.festaiolo.vita); assert.equal(g.terr[i].u.find(u => u.id === a.id)!.trincea, 0);
  for (const u of g.terr[i].u) u.mossa = false; assert.ok(muovi(g, i, v, [a.id])!.presa, 'nel vuoto entra anche chi tira'); assert.deepEqual(g.terr[v].u.map(u => u.t), ['festaiolo']); void c;
  const e = battaglia(L('festaiolo', 'festaiolo'), L('festaiolo', 'festaiolo', 'festaiolo'), r); assert.ok(e.a.length < 2 || e.a.some(u => u.h < UNITA.festaiolo.vita)); assert.equal(e.vinta, false);
});
test('Lillo tira prima, poi entra e conquista', () => { const e = battaglia(L('lillo'), L('contadino'), r, {}, true); assert.ok(e.round[0].prima && e.round[0].colpi.length === 1); assert.ok(e.vinta && e.a[0].t === 'lillo'); });
test('Bigonzo: 25% in meno dai colpi da lontano', () => { const m = (t: UnitaId) => { let n = 0; for (let i = 0; i < 400; i++) n += 80 - battaglia(L(t), L('bigonzo'), r).d[0].h; return n / 400; }; assert.ok(Math.abs(m('festaiolo') - 2.25) < .1); });
test('Aquila: più danno a chi tira da lontano', () => { const m = (t: UnitaId) => { let n = 0; for (let i = 0; i < 300; i++) n += battaglia(L('aquila'), L(t), r, {}, true).round[0].colpi[0].danno; return n / 300; }; assert.ok(m('supercastagnaro') / m('leone') > 1.35); });
test('Umbertìde picchia tra 3 e 12', () => { for (let i = 0; i < 300; i++) { const k = battaglia(L('umbertino'), L('castello'), r, {}, true).round[0].colpi[0].danno; assert.ok(k >= 3 && k <= 12); } });
test('Zi Zampa: chi gli sta accanto fa il 35% in più', () => { const m = (z: boolean) => { let n = 0; for (let i = 0; i < 600; i++) { const e = battaglia(z ? L('orso', 'zampa') : L('orso'), L('castello'), r, {}, true).round[0].colpi[0]; n += e.danno; } return n / 600; }; assert.ok(Math.abs(m(true) / m(false) - 1.35) < .1); });
test('Il Verolano: più forte nel bosco, e ci entra senza fermarsi', () => { const g = avvio(), i = T('Carraiola'), v = T('Monte Calvario'); g.terr[v].u = []; const x = nuova(g, 'verolano'), c = nuova(g, 'contadino'); g.terr[i].u = [x, c]; muovi(g, i, v, [x.id, c.id]); assert.deepEqual(g.terr[v].u.map(u => u.ferma), [0, 1]); const m = (bosco: boolean) => { let n = 0; for (let k = 0; k < 400; k++) n += battaglia(L('verolano'), L('castello'), r, { bosco }, true).round[0].colpi[0].danno; return n; }; assert.ok(Math.abs(m(true) / m(false) - 2) < .12); });
test('Dominio: tre meraviglie per due turni; Controllo totale: solo quando resta una contrada', () => {
  for (const modo of ['dominio', 'totale'] as const) { const g = nuovaPartita(0, 'normale', 42, modo); iniziaTurno(g); for (const x of ['Rovine di Monterano', 'Caldara', 'Palazzo Altieri']) g.terr[T(x)].di = 0; chiudiTurno(g); assert.equal(g.finita, null); chiudiTurno(g); g.turno = 30; chiudiTurno(g); if (modo === 'dominio') assert.deepEqual(g.finita, { chi: 0, come: 'luoghi' }); else { assert.equal(g.finita, null); g.terr.forEach(t => { if (t.di > 0) t.di = -1; }); iniziaTurno(g); chiudiTurno(g); assert.deepEqual(g.finita, { chi: 0, come: 'solo' }); } }
});
test('salvataggi vecchi: diventano partite Palio', () => { const g = nuovaPartita(0, 'normale', 1) as Partial<Partita>; delete g.modo; assert.equal(aggiornaSalvataggio(g as Partita).modo, 'palio'); });
test('Leone del Bernini: solo alle Rovine, forte in mischia, di pietra per chi tira', () => { const g = avvio(); assert.deepEqual(g.terr[T('Rovine di Monterano')].u.map(u => u.t), ['bernini']); const m = (n: number) => L(...Array.from({ length: n }, (_, i) => (['contadino', 'buttero'] as UnitaId[])[i % 2])); assert.ok(probabilita(m(4), L('bernini'), r, { ordine: 'carica' }, 300) < .1); assert.ok(probabilita(m(8), L('bernini'), r, { ordine: 'carica' }, 300) > .8); let n = 0; for (let i = 0; i < 300; i++) n += UNITA.bernini.vita - battaglia(L('festaiolo'), L('bernini'), r).d[0].h; assert.ok(Math.abs(n / 300 - 1.5) < .1); });
test('Leone del Bernini: si compra solo alle Rovine, uno in tutta la partita', () => {
  const g = avvio(), v = T('Rovine di Monterano'), casa = T('Carraiola'); g.gioc[0].euro = 1000; g.gioc[1].euro = 1000;
  g.terr[v].di = 0; g.terr[v].u.push(nuova(g, 'contadino')); assert.ok(!recluta(g, 0, v, 'bernini')); // il guardiano è ancora lì
  g.terr[v].u = [nuova(g, 'contadino')]; assert.ok(!recluta(g, 0, casa, 'bernini')); assert.ok(!recluta(g, 0, v, 'contadino')); assert.ok(recluta(g, 0, v, 'bernini')); assert.equal(g.gioc[0].euro, 600);
  g.terr[casa].u = g.terr[v].u; g.terr[v].u = []; g.terr[v].di = 1; assert.ok(!recluta(g, 1, v, 'bernini')); g.terr[casa].u = []; assert.ok(recluta(g, 1, v, 'bernini'));
});

test('Animazione e risultato dicono la stessa cosa: nessuno muore e poi torna in vita', () => {
  const T0 = Object.keys(UNITA) as UnitaId[], c = <X,>(l: X[]) => l[Math.random() * l.length | 0]; let id = 1, vecchi = 0;
  const lato = () => Array.from({ length: 1 + Math.random() * 6 | 0 }, (): Unita => { const t = c(T0); return { id: id++, t, h: UNITA[t].vita * (.2 + .8 * Math.random()), ferma: 0, mossa: false, trincea: Math.random() * 4 | 0 }; });
  for (let n = 0; n < 5000; n++) {
    const a = lato(), d = lato(), e = battaglia(a, d, Math.random, { ordine: c(['carica', 'tieni', 'ritirata'] as const), birra: Math.random() < .5, attA: .8 + Math.random(), attD: .8 + Math.random() }, true), vita = new Map([...a, ...d].map(u => [u.id, u.h])), arr = new Map(vita), morti = new Set<number>();
    for (const r of e.round) { dopoRound(vita, r.colpi); for (const x of r.colpi) { assert(!morti.has(x.a) && !morti.has(x.da)); arr.set(x.a, arr.get(x.a)! - Math.round(x.danno)); } for (const [k, h] of vita) if (h <= 0) morti.add(k); }
    const vivi = new Map([...e.a, ...e.d].map(u => [u.id, u.h])); for (const [k, h] of vita) { assert.equal(h > 0, vivi.has(k)); if (h > 0) assert(Math.abs(h - vivi.get(k)!) < 1e-6); }
    if ([...vivi.keys()].some(k => arr.get(k)! <= 0)) vecchi++;
  }
  console.log(`con gli arrotondamenti di prima: ${vecchi} battaglie su 5000 con un morto che si rialza`);
});

test('Guarigione: un quarto della vita a turno per tutti, metà a Stigliano, niente per i neutrali', () => {
  for (const [p, q] of [[CONTRADE.findIndex(c => c.id === 'carraiola'), .25], [CONTRADE.findIndex(c => c.id === 'stigliano'), .5]]) { const g = avvio(), t = g.terr[T(CONTRADE[p].casa)], l = (['contadino', 'festaiolo', 'bigonzo'] as const).map(x => nuova(g, x)); t.u = l; for (const u of l) u.h = 1; iniziaGiocatore(g, p); for (const u of l) assert.equal(u.h - 1, Math.round(UNITA[u.t].vita * q)); }
  const g = avvio(), n = g.terr.find(t => t.di < 0 && t.u.length)!; n.u[0].h = 1; iniziaTurno(g); for (let p = 0; p < 6; p++) iniziaGiocatore(g, p); assert.equal(n.u[0].h, 1);
});

test('Oste: cura i compagni, non gli Osti, due non si sommano, e offre il giro solo dopo una mischia', () => {
  const p = CONTRADE.findIndex(c => c.id === 'carraiola'), i = T(CONTRADE[p].casa), h = (...l: UnitaId[]) => { const g = avvio(), u = l.map(x => nuova(g, x)); g.terr[i].u = u; for (const x of u) x.h = 1; iniziaGiocatore(g, p); return u.map(x => x.h - 1); };
  for (const [l, v] of [[['buttero', 'oste'], [6, 4]], [['buttero', 'oste', 'oste'], [6, 4, 4]], [['bigonzo', 'oste'], [25, 4]], [['oste'], [4]]] as [UnitaId[], number[]][]) h(...l).forEach((x, k) => assert.equal(x, v[k], l.join()));
  const g = avvio(), j = VICINI[i].find(k => g.terr[k].di !== p && !g.terr[k].u.some(u => u.t === 'bernini'))!; g.turno = 9; g.evento = null;
  const prova = (a: UnitaId[]) => { g.terr[i].di = p; g.terr[i].u = a.map(x => nuova(g, x)); g.terr[j].di = (p + 1) % 6; const D = ['bigonzo', 'oste'].map(x => nuova(g, x as UnitaId)); D[0].h = 40; g.terr[j].u = D; const m = muovi(g, i, j, g.terr[i].u.map(u => u.id), 'tieni', true)!; const colpi = m.esito!.round.flatMap(r => r.colpi).filter(c => c.a === D[0].id).reduce((s, c) => s + c.danno, 0); return { m, cura: (m.esito!.d.find(u => u.id === D[0].id)?.h ?? 0) - 40 + colpi, vivo: m.esito!.d.length === 2 }; };
  const t = prova(['festaiolo']); assert.equal(t.m.giro, undefined); assert.ok(Math.abs(t.cura) < 1e-9);
  let visti = 0; for (let k = 0; k < 40; k++) { const c = prova(['contadino']); if (c.vivo) { visti++; assert.ok(c.m.giro!.d && Math.abs(c.cura - 5) < 1e-9); } } assert.ok(visti > 5);
});

test('A inizio turno incassano tutti prima delle aste, e una volta sola', () => {
  const g = nuovaPartita(2, 'normale', 5); iniziaTurno(g); const e = g.gioc.map(x => x.euro); g.gioc.forEach((x, p) => assert.equal(x.incasso, rendita(g, p) - vitto(g, p))); assert.equal(iniziaGiocatore(g, 2).incasso, g.gioc[2].incasso); assert.deepEqual(g.gioc.map(x => x.euro), e);
  const v = nuovaPartita(2, 'normale', 5); v.turno = 1; for (const x of v.gioc) delete x.incasso; const prima = v.gioc[0].euro; iniziaGiocatore(v, 0); assert.ok(v.gioc[0].euro > prima, 'salvataggi vecchi');
});
test('Eventi nuovi: senso unico, Cacciarella, pizzeria, cantine e scelte', () => {
  const con = (ev: EventoId, io = -1) => { const g = nuovaPartita(io, 'normale', 9); g.turno = 5; g.prossimo = ev; return g; };
  let g = con('sensounico'); iniziaTurno(g); const [da, vs] = g.sensi![0]; assert.ok([da, vs].some(i => ['commerciale', 'urbanizzato'].includes(g.terr[i].tipo))); for (const i of [da, vs]) { g.terr[i].di = i === da ? 0 : 1; g.terr[i].u = [nuova(g, 'buttero')]; }
  g.turno = 12; g.evento = null; assert.ok(mete(g, da, g.terr[da].u).includes(vs), 'si va'); assert.ok(!mete(g, vs, g.terr[vs].u).includes(da), 'non si torna, nemmeno nei turni dopo');
  g = con('cacciarella'); iniziaTurno(g); const b = T('Eremo'); assert.equal(g.terr[b].u.length, 4); assert.ok(Math.abs(opzioni(g, 0, b).attA! / 1.1 - 1.5) < 1e-9); const a = VICINI[b].find(k => TERRITORI[k].tipo !== 'selvaggio')!; g.terr[a].di = 0; g.terr[a].u = Array.from({ length: 10 }, () => nuova(g, 'buttero')); const e = g.gioc[0].euro, m = muovi(g, a, b, g.terr[a].u.map(u => u.id))!; assert.ok(m.presa); assert.equal(m.taglia, 40); assert.equal(g.gioc[0].euro, e + 40 - (m.pedaggio ?? 0));
  g = con('pizzeria'); iniziaTurno(g); const c = T(CONTRADE[0].casa); for (const [i, t] of g.terr.entries()) if (t.di >= 0) for (const j of mete(g, i, [t.u[0]])) assert.equal(g.terr[j].di, t.di, 'in pizzeria nessuno attacca');
  g = con('nonna'); for (const u of g.terr[c].u) u.h = 1; g.terr[c].u.push(nuova(g, 'bigonzo')); g.terr[c].u.at(-1)!.h = 20; iniziaTurno(g); assert.equal(g.terr[c].u.at(-1)!.h, 30); assert.equal(g.terr[c].u[0].h, UNITA[g.terr[c].u[0].t].vita);
  g = con('cantine'); iniziaTurno(g); assert.equal(prezzo(g, 0, 'oste'), 30); g.terr[c].u = ['bigonzo', 'oste'].map(x => nuova(g, x as UnitaId)); g.terr[c].u[0].h = 1; iniziaGiocatore(g, 0); assert.equal(g.terr[c].u[0].h, 41);
  g = con('autovelox', 0); g.gioc[0].euro = 500; iniziaTurno(g); const s = g.gioc[0].euro; assert.ok(rispondi(g, 0, 0)); assert.equal(g.gioc[0].euro, s - 50); g.gioc[0].euro = 12; rispondi(g, 0, 0); assert.equal(g.gioc[0].euro, 0, 'chi non ce la fa paga quello che ha');
  g = con('comitato', 0); g.gioc[0].euro = 0; iniziaTurno(g); g.gioc[0].euro = 10; const n = g.terr[c].u.length; rispondi(g, 0, 0); assert.equal(g.terr[c].u.length, n, 'senza soldi vale l\'altra risposta'); assert.equal(g.gioc[0].euro, 10); g.gioc[0].euro = 110; rispondi(g, 0, 0); assert.equal(g.terr[c].u.length, n + 2); assert.equal(g.gioc[0].euro, 10);
});

test('Mira: si cerca chi si batte meglio, e l\'Oste sta in seconda fila', () => {
  const q = (d: UnitaId[], u: UnitaId, t: UnitaId) => { let n = 0; for (let i = 0; i < 6000; i++) { const D = L(...d), c = battaglia(L(u), D, r, {}, true).round[0].colpi.find(c => D.some(x => x.id === c.a))!; if (D.find(x => x.id === c.a)!.t === t) n++; } return n / 6000; };
  assert.ok(Math.abs(q(['buttero', 'contadino'], 'contadino', 'buttero') - .75) < .03); assert.ok(Math.abs(q(['oste', 'contadino', 'contadino'], 'contadino', 'oste') - .2) < .03); assert.equal(q(['oste'], 'contadino', 'oste'), 1);
});
test('Castello: tira al rivale confinante più affollato, i neutrali solo se non ce ne sono', () => {
  const g = avvio(), p = CONTRADE.findIndex(c => c.id === 'casenove'), i = T('Marioni'), [a, b, ...altri] = VICINI[i]; g.terr[i].di = p; g.terr[i].u = [nuova(g, 'castello')]; for (const j of altri) { g.terr[j].di = -1; g.terr[j].u = Array.from({ length: 6 }, () => nuova(g, 'contadino')); }
  for (const [j, n] of [[a, 2], [b, 3]]) { g.terr[j].di = (p + 1) % 6; g.terr[j].u = Array.from({ length: n }, () => nuova(g, 'buttero')); }
  const t = iniziaGiocatore(g, p).tiro!; assert.equal(t.a, b); assert.equal(t.danno, 7); assert.equal(t.t, 'buttero'); for (const j of [a, b]) g.terr[j].di = p; assert.ok(altri.includes(iniziaGiocatore(g, p).tiro!.a));
});
test('Forestieri: col Bigonzo lo curano e lo potenziano, senza ne arriva uno già forte', () => {
  const g = nuovaPartita(0, 'normale', 9), c = T(CONTRADE[0].casa); g.turno = 5; g.prossimo = 'forestieri'; iniziaTurno(g); g.gioc[0].euro = 1000; g.terr[c].u = [nuova(g, 'contadino')];
  rispondi(g, 0, 0); const b = g.terr[c].u.find(u => u.t === 'bigonzo')!; assert.equal(b.h, 100); assert.equal(g.gioc[0].euro, 500); rispondi(g, 0, 0); assert.equal(g.gioc[0].euro, 500, 'una volta sola');
  b.liv = 0; b.h = 10; rispondi(g, 0, 0); assert.equal(b.h, 100); assert.equal(g.gioc[0].euro, 350); let d = 0; for (let k = 0; k < 500; k++) d += battaglia([b], L('bernini'), r, {}, true).round[0].colpi[0].danno; assert.ok(Math.abs(d / 500 - 20) < .6);
});
test('Esperti: due mischie, un grado solo, metà prezzo, niente esperienza a chi tira e basta', () => {
  const g = avvio(), i = T('Carraiola'), v = T('Monte Calvario'); g.terr[i].u = [nuova(g, 'buttero'), nuova(g, 'buttero'), nuova(g, 'buttero'), nuova(g, 'festaiolo'), nuova(g, 'oste')]; const [a, , , f, o] = g.terr[i].u;
  g.terr[v].di = -1; g.terr[v].u = [nuova(g, 'festaiolo')]; muovi(g, i, v, [f.id]); assert.equal(g.terr[i].u.find(u => u.id === f.id)!.esp, undefined);
  g.terr[v].u = [nuova(g, 'festaiolo')]; assert.ok(muovi(g, i, v, g.terr[i].u.filter(u => u.t === 'buttero').map(u => u.id))!.presa); const b = g.terr[v].u[0]; assert.equal(b.esp, 1); assert.ok(!pronta(b)); assert.equal(o.esp, undefined); void a;
  b.esp = 2; g.gioc[0].euro = 24; assert.ok(!promuovi(g, 0, v, b.id)); g.gioc[0].euro = 60; b.h = 5; assert.ok(promuovi(g, 0, v, b.id)); assert.equal(g.gioc[0].euro, 35); assert.equal(b.h, 7); assert.equal(vitaDi(b), 12); assert.ok(!promuovi(g, 0, v, b.id), 'una volta sola');
  let d = 0; for (let k = 0; k < 2000; k++) d += battaglia([b], L('bigonzo'), r, {}, true).round[0].colpi[0].danno; assert.ok(Math.abs(d / 2000 - 4.6) < .1);
});
test('Corsa: il Bigonzo si muove due volte, e solo quel giorno', () => {
  const g = avvio(4), i = T(CONTRADE[0].casa), [a, b] = VICINI[i]; g.turno = 10; g.evento = 'corsa'; const B = nuova(g, 'bigonzo'); g.terr[i].u = [B]; for (const j of [a, b]) { g.terr[j].di = 0; g.terr[j].u = []; g.terr[j].tipo = 'agricolo'; }
  assert.ok(muovi(g, i, a, [B.id])); assert.ok(puòMuovere(B)); assert.ok(muovi(g, a, i, [B.id])); assert.ok(!puòMuovere(B));
});
test('Le Rovine rendono 70 €', () => { const g = avvio(0), r = T('Rovine di Monterano'), prima = rendita(g, 0); g.terr[r].di = 0; assert.equal(rendita(g, 0), prima + 70); });
test('Corteo al turno 9 e Caratello al turno 11: paga i costumi, corrono tutti', () => {
  const g = nuovaPartita(-1, 'normale', 5); while (g.turno < 8) { iniziaTurno(g); chiudiTurno(g); }
  const prima = g.gioc.map(x => x.euro); iniziaTurno(g); assert.equal(g.evento, 'corteo');
  g.gioc.forEach((x, p) => { const n = new Set(g.terr.flatMap(t => (t.di === p ? t.u.map(u => u.t) : []))).size; assert.equal(x.euro, Math.max(0, prima[p] + x.incasso!) + n * REGOLE.figurante); });
  chiudiTurno(g); iniziaTurno(g); assert.equal(g.evento, 'corsa'); chiudiTurno(g); iniziaTurno(g); assert.equal(g.evento, 'caratello');
  assert.deepEqual(g.coppie.flat().sort(), [0, 1, 2, 3, 4, 5]); const e = g.gioc.reduce((s, x) => s + x.euro, 0); for (const c of g.coppie) assert.ok(c.includes(corri(g, c)));
  assert.equal(g.gioc.reduce((s, x) => s + x.euro, 0), e + 3 * REGOLE.premioCaratello);
});

test('infortunio al barelliere: perde vita un Bigonzo a caso, e senza Bigonzi non succede', () => {
  const g = avvio(); g.prossimo = 'infortunio'; iniziaTurno(g); assert.equal(g.evento, null);
  const a = nuova(g, 'bigonzo'), b = nuova(g, 'bigonzo'); g.terr[T('Carraiola')].u.push(a); g.terr[T('Castagno')].u.push(b); g.prossimo = 'infortunio'; iniziaTurno(g); assert.equal(g.evento, 'infortunio');
  assert.equal(a.h + b.h, 2 * UNITA.bigonzo.vita - REGOLE.infortunio); assert.equal(g.terr[g.toccato!.i].di, g.toccato!.p); a.h = b.h = 5; g.prossimo = 'infortunio'; iniziaTurno(g); assert.equal(Math.min(a.h, b.h), 1, 'non muore');
});
test('iscrizione in palestra: una truppa base di una contrada diventa esperta gratis', () => {
  const g = avvio(), euro = () => g.gioc.map(x => x.euro), esperti = () => g.terr.flatMap(t => t.u.filter(u => u.liv).map(u => ({ u, di: t.di }))); assert.equal(esperti().length, 0);
  const prima = euro(); EVENTI.palestra.effetto!(g); assert.deepEqual(euro(), prima); const l = esperti(); assert.equal(l.length, 1); assert.ok(l[0].di >= 0 && l[0].u.t === g.toccato!.t); assert.equal(l[0].u.h, vitaDi(l[0].u));
  for (const t of g.terr) for (const u of t.u) u.liv = 1; EVENTI.palestra.effetto!(g); assert.equal(g.toccato, undefined);
});

test('mandare a casa le truppe: solo le proprie, solo quelle scelte, senza rimborso', () => {
  const g = avvio(), i = T('Carraiola'), j = T('Castagno'), n = g.terr[i].u.length, e = g.gioc[0].euro, [a, b] = g.terr[i].u;
  assert.deepEqual(congeda(g, 0, j, g.terr[j].u.map(u => u.id)), []); assert.ok(g.terr[j].u.length);
  assert.deepEqual(congeda(g, 0, i, [a.id, b.id, 99999]).map(u => u.id), [a.id, b.id]); assert.equal(g.terr[i].u.length, n - 2); assert.equal(g.gioc[0].euro, e); assert.equal(g.terr[i].di, 0);
  congeda(g, 0, i, g.terr[i].u.map(u => u.id)); assert.equal(g.terr[i].u.length, 0); assert.equal(g.terr[i].di, 0, 'il territorio resta suo');
});

test('terra selvaggia: si sa chi si ferma e perché, e il turno dopo ancora riparte', () => {
  const g = avvio(), i = T('Carraiola'), v = T('Monte Calvario'), b = T('Crete'); g.terr[v].u = []; const u = nuova(g, 'buttero'), w = nuova(g, 'verolano'); g.terr[i].u = [u, w]; assert.deepEqual(siFerma(g, v, [u, w]), [u]); assert.deepEqual(siFerma(g, b, [u, w]), []);
  muovi(g, i, v, [u.id, w.id]); assert.equal(u.riposo, 'selva'); assert.equal(w.riposo, undefined); iniziaGiocatore(g, 0); assert.ok(!puòMuovere(u) && puòMuovere(w)); assert.equal(u.riposo, 'selva'); iniziaGiocatore(g, 0); assert.ok(puòMuovere(u)); assert.equal(u.riposo, undefined);
});
test('ruggito delle Rovine: si consuma in mischia, non tirando da lontano, e torna dopo quattro turni', () => {
  const g = avvio(), i = T('Carraiola'), j = VICINI[i].find(k => g.terr[k].di > 0)!; g.turno = 12; g.terr[T('Rovine di Monterano')].di = 0; assert.equal(ruggitoFra(g, 0), 0);
  const p = nuova(g, 'festaiolo'), c = nuova(g, 'contadino'); g.terr[i].u = [p, c]; g.terr[j].u = [nuova(g, 'bigonzo')]; muovi(g, i, j, [p.id]); assert.equal(ruggitoFra(g, 0), 0); muovi(g, i, j, [c.id]); assert.equal(ruggitoFra(g, 0), 4); g.turno = 16; assert.equal(ruggitoFra(g, 0), 0);
});

test('vicoli del Centro: due passi solo tra i propri territori, mai dal bosco, mai per attaccare, sensi unici compresi', () => {
  for (let p = 0; p < 6; p++) { const g = avvio(p); g.terr.forEach(t => { t.di = p; t.u = []; t.tipo = 'agricolo'; }); g.sensi = []; const da = T('Corso della Repubblica'), b = nuova(g, 'buttero'); g.terr[da].u = [b];
    const v = vicoli(g, da), lontano = v[0], ponti = VICINI[da].filter(k => VICINI[k].includes(lontano)); assert.ok(v.length && ponti.length); assert.equal(mete(g, da, [b]).includes(lontano), p === 3, 'solo il Centro'); if (p !== 3) continue;
    for (const k of ponti) g.terr[k].tipo = 'selvaggio'; assert.ok(!mete(g, da, [b]).includes(lontano), 'non dal bosco'); for (const k of ponti) g.terr[k].tipo = 'agricolo';
    g.sensi = ponti.map(k => [k, da] as [number, number]); assert.ok(!mete(g, da, [b]).includes(lontano), 'non contromano'); g.sensi = [];
    for (const k of ponti) g.terr[k].di = 0; assert.ok(!mete(g, da, [b]).includes(lontano), 'non dagli altri'); for (const k of ponti) g.terr[k].di = p;
    g.turno = 12; g.terr[lontano].di = 0; assert.ok(!mete(g, da, [b]).includes(lontano), 'non per attaccare'); assert.equal(muovi(g, da, lontano, [b.id]), null); g.terr[lontano].di = p;
    g.terr[lontano].u = Array.from({ length: REGOLE.postiMax }, () => nuova(g, 'contadino')); assert.ok(!mete(g, da, [b]).includes(lontano), 'non se è pieno'); g.terr[lontano].u = [];
    assert.ok(muovi(g, da, lontano, [b.id])); assert.deepEqual(g.terr[lontano].u, [b]); assert.ok(!puòMuovere(b), 'una mossa sola');
  }
});
test('Aquila: con i vicoli vola esattamente come prima, e in compagnia non vola', () => {
  let casi = 0; for (let s = 0; s < 60; s++) { const g = nuovaPartita(3, 'normale', s); g.turno = 1 + s % 20; g.evento = ([null, 'pizzeria', 'corsa'] as const)[s % 3]; let z = s * 97 + 1; const q = (n: number) => (z = (z * 48271) % 2147483647) % n;
    g.terr.forEach(t => { t.di = q(3) ? 3 : q(7) - 1; t.u = t.u.slice(0, q(4)); }); g.sensi = [0, 1, 2].map(() => { const a = q(VICINI.length); return [a, VICINI[a][q(VICINI[a].length)]] as [number, number]; });
    for (const [da, t] of g.terr.entries()) if (t.di === 3) { const a = nuova(g, 'aquila'), c = nuova(g, 'contadino'), due = new Set(VICINI[da].flatMap(k => [k, ...VICINI[k]]).filter(k => k !== da)), entra = (j: number, l: Unita[]) => (g.terr[j].di === 3 ? posti(g.terr[j].u) + posti(l) <= REGOLE.postiMax : !protetta(g, j) && !g.evento);
      const vola = [...due].filter(j => !contromano(g, da, j) && entra(j, [a])); assert.deepEqual([...mete(g, da, [a])].sort(), vola.sort());
      for (const j of mete(g, da, [a, c])) if (!VICINI[da].includes(j)) assert.ok(g.terr[j].di === 3 && vicoli(g, da).includes(j), 'in compagnia va lontano solo per i vicoli'); casi++; } }
  assert.ok(casi > 500);
});

test('primi passi: seguendo il maestro ogni missione si finisce, con qualunque fortuna', () => {
  for (let n = 0; n < MISSIONI.length; n++) { let rifatte = 0; for (let s = 0; s < 60; s++) {
    const g = prepara(n); g.seme = s * 7919; const v: Vista = { g, scelto: -1, presi: new Set(), arrivo: null }, M = MISSIONI[n], seleziona = (i: number) => { v.scelto = i; v.arrivo = null; v.presi = new Set(g.terr[i].di === 0 ? g.terr[i].u.filter(puòMuovere).map(u => u.id) : []); };
    let k = 0; for (; k < 40; k++) {
      const p = M.passo(v); if (!p) break; if (M.perso?.(g)) { rifatte++; break; } assert.ok(p.tocca !== undefined || p.tasto, p.testo); const casa = g.terr[v.scelto]?.u ?? [];
      if (p.tocca !== undefined) { if (g.terr[p.tocca].di === 0) { const a = { da: v.scelto, ids: [...v.presi] }; seleziona(p.tocca); if (a.da >= 0 && a.da !== p.tocca) v.arrivo = a; } else { assert.ok(mete(g, v.scelto, casa.filter(u => v.presi.has(u.id))).includes(p.tocca)); const m = muovi(g, v.scelto, p.tocca, [...v.presi]); assert.ok(m); seleziona(v.scelto); } }
      else if (p.tasto === '#sposta') { muovi(g, v.arrivo!.da, v.scelto, v.arrivo!.ids); seleziona(v.scelto); }
      else if (p.tasto === '[data-l=buttero]') assert.ok(recluta(g, 0, v.scelto, 'buttero')); else if (p.tasto === '#sag') assert.ok(faiSagra(g, 0, v.scelto));
      else if (p.tasto === '#fine') { assert.ok(p.turno); g.turno++; delete g.gioc[0].incasso; assert.ok(iniziaGiocatore(g, 0).incasso > 0); v.scelto = -1; }
      else if (p.tasto === '[data-f=tiro]') v.presi = new Set(casa.filter(u => puòMuovere(u) && (u.t === 'festaiolo')).map(u => u.id));
      else { const l = casa.filter(puòMuovere), via = n === 0 ? l.slice(1) : n === 3 ? l.filter(u => u.t === 'contadino') : n === 4 ? l.filter(u => u.t === 'buttero') : l; v.presi = new Set(via.map(u => u.id)); }
    }
    assert.ok(k < 40, 'missione ' + (n + 1) + ' senza fine'); }
    assert.ok(rifatte <= 3, `missione ${n + 1}: persa ${rifatte} volte su 60`); }
});
test('torneo dei rioni: solo il paese, sei case, quindici turni, tre appuntamenti e basta', () => {
  assert.ok(TERRITORI.every((_, i) => !aperto({ torneo: true }, i) || vicini({ torneo: true }, i).length)); const visti = new Set([CASE_TORNEO[0]]); for (const i of visti) for (const j of vicini({ torneo: true }, i)) visti.add(j); assert.equal(visti.size, TERRITORI.filter((_, i) => aperto({ torneo: true }, i)).length, 'tutto collegato');
  for (let s = 0; s < 12; s++) { const g = nuovoTorneo(s), ev: [number, string][] = [], aste: number[] = []; assert.equal(turniDi(g), 15); assert.deepEqual(g.gioc.map((_, p) => miei(g, p)), CASE_TORNEO.map(i => [i])); g.io = TORNEO.contrada;
    while (!g.finita && g.turno < 30) { const a = iniziaTurno(g).aste; if (a.length) aste.push(g.turno); if (g.evento) ev.push([g.turno, g.evento]); for (const p of [0, 1, 2, 3, 4, 5]) if (!g.gioc[p].fuori) { iniziaGiocatore(g, p); for (const m of turnoIA(g, p)) assert.ok(aperto(g, m.a), 'nessuno esce dal paese'); } chiudiTurno(g); g.terr.forEach((t, i) => assert.ok(aperto(g, i) || (t.di < 0 && !t.u.length))); }
    assert.deepEqual(aste, [5]); if (g.finita!.come !== 'solo') { assert.equal(g.turno, 15); assert.deepEqual(ev, [[8, 'provaccia'], [10, 'corsa']]); } }
  const g = nuovoTorneo(1); assert.equal(casaDi(g, 5), T('Prati Lunghi')); assert.ok(èCasa(g, T('Monte Calvario'))); const h = avvio(); assert.equal(casaDi(h, 5), T('Stigliano')); assert.equal(turniDi(h), 20);
});

test('la vecchina: un Pischello solo resta fermo per un turno, poi riparte; se non ce ne sono non passa', () => {
  const g = avvio(); g.prossimo = 'vecchina'; const p0 = g.terr.flatMap(t => (t.di >= 0 ? t.u : [])).filter(u => u.t === 'festaiolo'); assert.ok(p0.length); iniziaTurno(g); assert.equal(g.evento, 'vecchina'); const l = p0.filter(u => u.riposo === 'vecchina'); assert.equal(l.length, 1); const p = g.toccato!.p;
  iniziaGiocatore(g, p); assert.ok(!puòMuovere(l[0])); iniziaTurno(g); if (l[0].riposo) { iniziaGiocatore(g, p); assert.ok(puòMuovere(l[0])); assert.equal(l[0].riposo, undefined); }
  const h = avvio(); for (const t of h.terr) t.u = t.u.filter(u => u.t !== 'festaiolo'); h.prossimo = 'vecchina'; iniziaTurno(h); assert.equal(h.evento, null);
});

test('Torretta: solo Casenove con la miglioria, una per territorio e due in tutto, ferma, e tira 5', () => {
  const g = avvio(1), M = T('Marioni'), C = T('Ghetto'), F = T('Fornaci'); g.gioc[1].euro = 1000; for (const i of [M, C, F]) { g.terr[i].di = 1; g.terr[i].u = []; } assert.ok(perchéNonRecluto(g, 1, M, 'torretta')); installa(g, 1, 'unica');
  assert.ok(recluta(g, 1, M, 'torretta')); assert.ok(!recluta(g, 1, M, 'torretta')); assert.ok(recluta(g, 1, C, 'torretta')); assert.ok(!recluta(g, 1, F, 'torretta')); assert.equal(g.gioc[1].euro, 1000 - 2 * UNITA.torretta.costo);
  g.turno = 12; const r = iniziaGiocatore(g, 1); assert.equal(r.tiri!.length, 2); assert.ok(r.tiri!.every(t => t.chi === 'torretta' && t.danno <= 5)); assert.ok(!puòMuovere(g.terr[M].u[0])); installa(g, 0, 'unica'); g.gioc[0].euro = 1000; assert.ok(!recluta(g, 0, T('Carraiola'), 'torretta'));
});
test('il Trattore: dal turno 5, due al massimo, non attacca da solo e spiana le trincee', () => {
  const g = avvio(0), C = T('Carraiola'); g.gioc[0].euro = 1000; g.terr[C].u = []; g.turno = 4; assert.ok(!recluta(g, 0, C, 'trattore')); g.turno = 5; assert.ok(recluta(g, 0, C, 'trattore')); assert.ok(recluta(g, 0, C, 'trattore')); assert.ok(!recluta(g, 0, C, 'trattore'));
  const u = (t: UnitaId, trincea = 0) => ({ id: g.prossimoId++, t, h: UNITA[t].vita, ferma: 0, mossa: false, trincea }), rivali = (l: ReturnType<typeof u>[]) => mete(g, C, l).filter(j => g.terr[j].di !== 0).length; g.turno = 9;
  assert.equal(rivali([u('trattore')]), 0); assert.equal(rivali([u('trattore'), u('festaiolo')]), 0); assert.ok(rivali([u('trattore'), u('contadino')]) > 0);
  const vince = (a: UnitaId[], tr: number) => { let w = 0; for (let n = 0; n < 400; n++) if (battaglia(a.map(t => u(t)), Array(8).fill(0).map((_, i) => u((['contadino', 'buttero', 'festaiolo'] as const)[i % 3], tr)), Math.random, { ordine: 'carica' }).vinta) w++; return w / 400; };
  const base: UnitaId[] = Array(10).fill(0).map((_, i) => (['contadino', 'buttero', 'festaiolo'] as const)[i % 3]), con: UnitaId[] = ['trattore', 'trattore', ...base.slice(0, 6)]; assert.ok(vince(con, 3) > vince(base, 3) + .4); assert.ok(vince(con, 0) < vince(base, 0) - .2);
});
test('i Piccioni: solo al Centro con la miglioria, tre al massimo, volano con l\'Aquila e non con chi cammina', () => {
  const g = avvio(3), C = T('Corso della Repubblica'); g.turno = 12; g.gioc[3].euro = 1000; g.terr[C].u = []; assert.ok(!recluta(g, 3, C, 'piccione')); installa(g, 3, 'unica');
  assert.ok(recluta(g, 3, C, 'piccione')); assert.ok(recluta(g, 3, C, 'piccione')); assert.ok(recluta(g, 3, C, 'piccione')); assert.ok(!recluta(g, 3, C, 'piccione')); const [a, b] = g.terr[C].u, q = nuova(g, 'aquila'), c = nuova(g, 'contadino');
  const lontani = (l: typeof g.terr[0]['u']) => mete(g, C, l).filter(j => g.terr[j].di !== 3 && !VICINI[C].includes(j)).length; assert.ok(lontani([a]) > 0); assert.equal(lontani([a, b, q]), lontani([q])); assert.equal(lontani([a, q, c]), 0); assert.equal(lontani([c]), 0);
  installa(g, 0, 'unica'); g.gioc[0].euro = 1000; assert.ok(!recluta(g, 0, T('Carraiola'), 'piccione'));
});
test('vita e attacco delle unità', () => { for (const [k, u] of Object.entries(UNITA)) assert.ok(Number.isInteger(u.vita) && Number.isInteger(u.attacco), k); });
test('Accerchiamento: da 4 territori propri attorno, +20% a chi attacca, e solo a lui', () => {
  const g = avvio(0), j = T('Valle del Mignone'), v = VICINI[j]; for (const k of v) g.terr[k].di = -1; g.terr[j].di = 2; g.turno = 9; g.evento = null; const base = opzioni(g, 0, j).attA!;
  for (let n = 1; n <= v.length; n++) { g.terr[v[n - 1]].di = 0; const a = opzioni(g, 0, j).attA! / base; assert.ok(Math.abs(a - (n >= 4 ? 1.2 : 1)) < 1e-9, n + ' attorno'); assert.ok(Math.abs(opzioni(g, 1, j).attA! * 1.1 - base) < 1e-9); }
});
