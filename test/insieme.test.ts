import test from 'node:test'; import assert from 'node:assert/strict';
import { Regia, type Avviso, type Risposta, type Salvata } from '../src/rete/regia.ts'; import { turnoIA, offertaIA } from '../src/core/ia.ts'; import type { Partita } from '../src/core/gioco.ts';
const copia = <X>(x: X): X => JSON.parse(JSON.stringify(x));
/** Finti giocatori: ognuno ha la sua copia dello stato e gioca con il cervello del computer. */
function tavolo(nomi: string[], o: { muto?: string; salva?: (s: Salvata | null) => void; ripresa?: Salvata } = {}) {
  const chi = new Map<string, { p: number; g?: Partita; toc: number; esiti?: number; bimbi?: number; sfide?: any[]; fine?: Partita; no?: string }>(); let finita!: (g: Partita) => void; const fine = new Promise<Partita>(ok => (finita = ok));
  const R = new Regia({ caccia: () => {}, salva: o.salva ?? (() => {}), attesa: 5, pazienza: 5, manda: (a, m) => { const c = copia(m); queueMicrotask(() => arriva(a!, c)); } }, nomi[0], '1', o.ripresa ?? null), dice = (id: string, m: Risposta) => R.ricevi(id, copia(m));
  const arriva = (id: string, m: Avviso) => {
    const x = chi.get(id)!; if (m.k === 'sala') { x.p = m.s.posti.find(y => y.id === id)!.p; return; } if (m.k === 'no') { x.no = m.perche; return; } if (id === o.muto) return; if ('g' in m) x.g = m.g; if (m.k === 'via') x.p = m.posti.find(y => y.id === id)!.p;
    if (m.k === 'chiedi') dice(id, { k: 'risposta', n: m.n, v: m.cosa === 'asta' ? offertaIA(m.g, x.p) : m.cosa === 'scelta' ? 0 : 9 }); if (m.k === 'chiedi' && m.cosa === 'corsa' && m.g.evento === 'caratello') { x.bimbi = (x.bimbi ?? 0) + 1; assert.ok(m.r !== x.p && m.tempo > 0); } if (m.k === 'corsa' && m.g.evento === 'caratello') x.sfide = m.sfide; if (m.k === 'esito') x.esiti = (x.esiti ?? 0) + 1;
    if (m.k === 'tocca' && m.p === x.p && !m.computer) { x.toc++; const g = m.g; for (const q of turnoIA(g, x.p)) dice(id, { k: 'mossa', m: q, g }); dice(id, { k: 'passo', g }); }
    if (m.k === 'fine') { x.fine = m.g; if (id === nomi[0]) finita(m.g); }
  };
  const entra = (id: string, nome = id, v = '1') => { if (!chi.has(id)) chi.set(id, { p: -1, toc: 0 }); dice(id, { k: 'ciao', nome, v }); }; for (const n of nomi) entra(n); return { R, chi, dice, entra, fine };
}
test('partita insieme: tre persone e tre computer arrivano in fondo con lo stesso stato', async () => {
  const t = tavolo(['anna', 'bruno', 'carla']); t.dice('bruno', { k: 'contrada', p: 4 }); t.dice('carla', { k: 'contrada', p: 4 }); assert.deepEqual(t.R.stanza.posti.map(x => x.p), [0, 4, 2]);
  t.dice('bruno', { k: 'comincia' }); assert.equal(t.R.g, null, 'comincia solo chi ospita'); t.dice('anna', { k: 'comincia' }); const g = await t.fine; await new Promise(r => setTimeout(r, 5));
  assert.ok(g.finita); assert.deepEqual(g.umani, [0, 4, 2]); for (const x of t.chi.values()) { assert.deepEqual(x.fine, g); assert.ok(x.toc >= 1); }
});
test('chi cade viene sostituito dal computer, chi rientra riprende il posto', async () => {
  const t = tavolo(['anna', 'bruno'], { muto: 'bruno' }); t.dice('anna', { k: 'comincia' }); setTimeout(() => t.R.esce('bruno'), 5); const g = await t.fine; assert.ok(g.finita);
  const s = tavolo(['anna', 'bruno']); s.dice('anna', { k: 'comincia' }); s.R.esce('bruno'); s.entra('nuovotel', 'Bruno'); assert.equal(s.R.stanza.posti[1].id, 'nuovotel'); assert.equal(s.R.stanza.posti[1].qui, true); s.entra('zeno'); await new Promise(r => setTimeout(r, 1)); assert.equal(s.chi.get('zeno')!.no, 'iniziata'); s.R.chiudi();
});
test('versioni diverse non giocano insieme, e una mossa fuori turno non conta', async () => {
  const t = tavolo(['anna']); t.entra('vecchio', 'vecchio', '0'); await new Promise(r => setTimeout(r, 1)); assert.equal(t.chi.get('vecchio')!.no, 'versione');
  const s = tavolo(['anna', 'bruno'], { muto: 'anna' }); s.dice('anna', { k: 'comincia' }); await new Promise(r => setTimeout(r, 2)); const g = copia(s.R.g!); g.gioc[1].euro = 99999; s.dice('bruno', { k: 'stato', g }); assert.notEqual(s.R.g!.gioc[1].euro, 99999); s.R.chiudi();
});
test('una partita salvata riprende da dove era', async () => {
  let u: Salvata | null = null, meta: Salvata | null = null; const t = tavolo(['anna', 'bruno'], { salva: s => { u = s; if (s && s.g.turno === 8 && !meta) meta = copia(s); } }); t.dice('anna', { k: 'comincia' }); await t.fine; assert.equal(u, null); assert.ok(meta);
  const r = tavolo(['anna', 'bruno'], { ripresa: meta! }); assert.deepEqual(r.R.stanza.posti.map(x => x.qui), [true, true]); r.dice('anna', { k: 'comincia' }); const g = await r.fine; assert.ok(g.turno >= 8 && g.finita);
});
test('gli eventi con scelta li decide ogni persona', async () => {
  let m: Salvata | null = null; const t = tavolo(['anna', 'bruno'], { salva: s => { if (s && s.g.turno === 4 && !m) { const c = copia(s); c.g.prossimo = 'autovelox'; m = c; } } }); t.dice('anna', { k: 'comincia' }); await t.fine; assert.ok(m);
  const r = tavolo(['anna', 'bruno'], { ripresa: m }); r.dice('anna', { k: 'comincia' }); await r.fine; for (const x of r.chi.values()) assert.ok(x.esiti! >= 1);
});
test('al Caratello insieme corrono tutte le persone, anche senza Bigonzo', async () => {
  const t = tavolo(['anna', 'bruno', 'carla']); t.dice('anna', { k: 'comincia' }); await t.fine; const l = [...t.chi.values()]; assert.ok(l.some(x => x.bimbi));
  for (const x of l) { assert.deepEqual(x.sfide, l[0].sfide); for (const s of x.sfide!) { assert.ok(s.c.includes(s.v)); if (s.c.length > 1) { assert.equal(s.tempi.length, 2); assert.equal(s.v, s.c[s.tempi[0] <= s.tempi[1] ? 0 : 1]); } } const mia = x.sfide!.find(s => s.c.includes(x.p)); if (mia && mia.c.length > 1) assert.equal(x.bimbi, 1); }
});
