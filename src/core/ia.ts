// Avversari. Un solo cervello, tre caratteri che pesano diversamente le scelte.
import { BASE, CONTRADE, REGOLE as R, TERRITORI, UNITA, type UnitaId } from './dati.ts';
import { battaglia, posti, tira, vitaDi, type Unita } from './battaglia.ts';
import { vicini } from './torneo.ts'; import { CANTINA, type MigliorieId } from './cantina.ts'; import { nomeMig } from './proloco.ts'; import { tr } from '../lingue/testi.ts'; import { stanchi, vola, SPECIALI, giorno, caso, colonizza, èCasa, faiSagra, haUnita, primo, miei, mete, muovi, OLMATE, perchéNoSagra, prezzo, prezzoGrado, previsione, promuovi, nota, migliora, haMig, alCompleto, pronta, puòMuovere, recluta, rendita, renditaDi, opzioni, classifica, scegli, T, turniDi, casaDi, vitto, type Mossa, type Partita } from './gioco.ts';

/** Vale la pena portarsi dietro un Oste: esercito grosso, oppure un'unità di quelle care con un po' di scorta. */
const daOste = (l: Unita[]) => { const c = l.filter(u => u.t !== 'oste'); return c.length >= R.osteEsercito || (c.length > R.osteScorta && c.some(u => !BASE.includes(u.t))); };
const nemici = (g: Partita, p: number, i: number) => vicini(g, i).filter(j => g.terr[j].di !== p);
const minaccia = (g: Partita, p: number, i: number) => Math.max(0, ...vicini(g, i).filter(j => g.terr[j].di >= 0 && g.terr[j].di !== p).map(j => posti(g.terr[j].u)));
export function offertaIA(g: Partita, p: number): number {
  const e = g.gioc[p].euro; if (e < R.offertaMin || caso(g) < R.nienteOfferta) return 0; return Math.round((R.offertaMin + caso(g) * (e - R.offertaMin) * .6) / 5) * 5;
}
function spese(g: Partita, p: number) {
  const c = CONTRADE[p], G = g.gioc[p], car = G.car, L = () => miei(g, p), casa = casaDi(g, p);
  for (const i of L()) if (g.terr[i].tipo === 'selvaggio') colonizza(g, p, i);
  const pos = L().filter(i => !perchéNoSagra(g, p, i)).sort((a, b) => minaccia(g, p, a) - minaccia(g, p, b) || (g.terr[b].tipo === 'agricolo' ? 1 : 0) - (g.terr[a].tipo === 'agricolo' ? 1 : 0));
  if (pos.length && (minaccia(g, p, pos[0]) < 5 || car === 'sagrarolo') && G.euro >= R.sagraCosto + (car === 'sagrarolo' ? 0 : 50)) faiSagra(g, p, pos[0]);
  const fronte = () => L().filter(i => nemici(g, p, i).length && g.terr[i].tipo !== 'selvaggio').sort((a, b) => (minaccia(g, p, b) - posti(g.terr[b].u)) - (minaccia(g, p, a) - posti(g.terr[a].u)));
  const pericolo = fronte().some(i => minaccia(g, p, i) > posti(g.terr[i].u) + 2);
  const metti = (t: UnitaId) => [casa, ...fronte()].some(i => recluta(g, p, i, t));
  // chi tiene le Rovine compra il Leone, e se gli mancano pochi turni di incassi mette da parte tutto
  const rov = T('Rovine di Monterano'), vuoleL = g.terr[rov].di === p && !g.terr.some(t => t.u.some(u => u.t === 'bernini')) && posti(g.terr[rov].u) + UNITA.bernini.posti <= R.postiMax;
  const netto = Math.max(1, rendita(g, p) - vitto(g, p)), attesa = Math.ceil((UNITA.bernini.costo - G.euro) / netto), perLeone = vuoleL && attesa > 0 && attesa <= R.attesaLeone && (g.modo !== 'palio' || g.turno + attesa < turniDi(g)) && !(g.terr[casa].di === p && minaccia(g, p, casa) > posti(g.terr[casa].u) + 2);
  if (vuoleL) recluta(g, p, rov, 'bernini');
  const prova = g.evento === 'provaccia', vuoleB = !perLeone && !haUnita(g, p, 'bigonzo') && (prova || (g.turno >= (car === 'geometra' ? 5 : 9) && L().length >= 3));
  if (vuoleB) metti('bigonzo');
  if (!alCompleto(g, p, c.speciale) && g.turno > 1 && !perLeone) metti(c.speciale);
  const risparmia = perLeone || vuoleB && !haUnita(g, p, 'bigonzo') && !pericolo && G.euro + 160 >= prezzo(g, p, 'bigonzo');
  if (g.cantina && !risparmia && !pericolo) for (const l of CANTINA.livelli) { // per ora il computer sceglie a caso: serve a misurare quanto vale ogni scelta
    if (l[0] === 'aero' && !haUnita(g, p, 'bigonzo')) continue; if (g.modo === 'palio' && g.turno > turniDi(g) - 3) continue; { const x = scegli(g, l) as MigliorieId; if (migliora(g, p, x)) nota(g, tr`${c.nome}, dalla Pro Loco: ${nomeMig(x === 'unica' ? c.id : x)}.`, p); }
  }
  const daParte = !pericolo && !haUnita(g, p, 'bigonzo') && giorno(g) < R.provaccia ? Math.max(0, R.bigonzoProvaccia - 45 * (R.provaccia - giorno(g))) : 0; // qualcosa da parte per la Provaccia
  // l'Oste: uno a turno, a chi ha più ferite da curare. Non con un nemico grosso alla porta, e non a partita quasi finita
  if (!risparmia && !pericolo && (g.modo !== 'palio' || g.turno < turniDi(g) - 3) && G.euro - UNITA.oste.costo >= daParte && caso(g) < R.osteIA) {
    const ferite = (i: number) => g.terr[i].u.reduce((s, u) => s + vitaDi(u) - u.h, 0), l = L().filter(i => daOste(g.terr[i].u) && !g.terr[i].u.some(u => u.t === 'oste')).sort((a, b) => ferite(b) - ferite(a));
    if (l.length) recluta(g, p, l[0], 'oste');
  }
  if (c.id === 'centro' && haMig(g, p, 'unica') && !risparmia && !pericolo) { // lo stormo sta dove sta l'Aquila, o nel territorio più pieno
    const i = L().filter(i => posti(g.terr[i].u) < R.postiMax).sort((a, b) => +g.terr[b].u.some(u => u.t === 'aquila') - +g.terr[a].u.some(u => u.t === 'aquila') || posti(g.terr[b].u) - posti(g.terr[a].u))[0];
    if (i !== undefined) for (let k = 0; k < CANTINA.piccioni && G.euro - UNITA.piccione.costo >= daParte; k++) if (!recluta(g, p, i, 'piccione')) break;
  }
  if (c.id === 'casenove' && haMig(g, p, 'unica') && !risparmia) for (const i of [casa, ...fronte()]) if (g.terr[i].di === p && minaccia(g, p, i) > 0 && G.euro >= UNITA.torretta.costo) recluta(g, p, i, 'torretta');
  if (!risparmia) for (const i of L()) for (const u of g.terr[i].u) if (pronta(u) && G.euro - prezzoGrado(u.t) >= daParte) promuovi(g, p, i, u.id);
  if (g.diff !== 'facile' && !g.torneo && g.turno >= R.trattoreDa && !risparmia && !pericolo) { // i Trattori a coppie, dove c'è già un gruppo accanto a un muro: uno solo non basta
    const T = (i: number) => g.terr[i].u.filter(u => u.t === 'trattore').length, n = R.trattori - L().reduce((s, i) => s + T(i), 0);
    const muri = n > 0 && G.euro - UNITA.trattore.costo * n >= daParte ? L().filter(i => posti(g.terr[i].u) + UNITA.trattore.posti * n <= R.postiMax && nemici(g, p, i).some(j => g.terr[j].di >= 0 && posti(g.terr[j].u) >= ASSEDIO.muro && g.terr[j].u.filter(u => u.trincea).length >= 3)).sort((a, b) => T(b) - T(a) || posti(g.terr[b].u) - posti(g.terr[a].u)) : [];
    if (muri.length) for (let k = 0; k < n; k++) recluta(g, p, muri[0], 'trattore');
  }
  for (let z = 0; z < 20 && !risparmia && G.euro - UNITA.contadino.costo >= daParte; z++) {
    const f = fronte().filter(i => posti(g.terr[i].u) < R.postiMax); if (!f.length) break;
    const i = f[0];  const v = vicini(g, i).filter(j => g.terr[j].di !== p).flatMap(j => g.terr[j].u.map(u => u.t)), k = v.length ? scegli(g, v) : null;
    const contro = BASE.find(b => UNITA[b].batte === k), sconto = (b: UnitaId) => UNITA[b].costo - prezzo(g, p, b), eco = [...BASE].sort((a, b) => sconto(b) - sconto(a))[0];
    const t = sconto(eco) > 0 && caso(g) < .6 ? eco : contro && caso(g) < .6 ? contro : scegli(g, BASE);
    if (!recluta(g, p, i, t)) break;
  }
}
/** Dominio: quanti passi mancano da ogni territorio al luogo con la meraviglia più vicino che non è ancora di p. */
function passi(g: Partita, p: number): number[] {
  const d = TERRITORI.map(() => 9), l = SPECIALI.filter(i => g.terr[i].di !== p); for (const i of l) d[i] = 0;
  for (const i of l) for (const j of vicini(g, i)) if (d[j] > d[i] + 1) { d[j] = d[i] + 1; l.push(j); } return d;
}
const luoghiDi = (g: Partita, p: number) => SPECIALI.filter(i => g.terr[i].di === p).length;
function valore(g: Partita, p: number, j: number): number {
  const t = g.terr[j], car = g.gioc[p].car; let v = 10 + renditaDi(g, j) / 4 + (t.sagra ? 8 : 0);
  if (j === OLMATE) v += 4; if (TERRITORI[j].speciale) v += car === 'geometra' ? 14 : 6;
  if (t.di < 0 && t.tipo === 'selvaggio' && car === 'naturalista') v += 12;
  if (t.di >= 0) v += car === 'campanilista' ? 7 : 2; if (t.di >= 0 && miei(g, t.di).length === 1) v += 5;
  if (t.di >= 0 && t.di === primo(g)) v += 9;
  if (t.di >= 0 && g.gioc[t.di].tris > 0 && TERRITORI[j].speciale) v += 25;
  if (g.modo === 'dominio') { v += Math.max(0, 40 - 8 * passi(g, p)[j]); if (TERRITORI[j].speciale) v += 40 + (t.di >= 0 ? 12 * luoghiDi(g, t.di) : 0); }
  return v;
}
/** L'assedio: se il primo attacco va male il computer insiste sullo stesso territorio, anche partendo da altri, e ci riprova nei turni dopo. chi serve alle simulazioni. */
export const ASSEDIO = { chi: (_p: number) => true, /** Sotto questa probabilità smette di insistere. */ insiste: .15, /** Con più lati a disposizione comincia anche se il primo assalto da solo non basta: qui la probabilità di tutta la serie. */ apre: .1, /** Per quanti turni se lo ricorda. */ memoria: 4, /** Quanto si accontenta quando ci riprova. */ riprova: .25, /** Si assedia solo un territorio difeso da almeno tanti posti… */ muro: 6, /** …di una delle prime contrade. */ primi: 6, prove: 16 };
interface Ondata { da: number; u: Unita[] }
/** Chi può attaccare j, territorio per territorio, lasciando le guardie: prima chi tira, poi la mischia dal gruppo più grosso. */
function ondate(g: Partita, p: number, j: number): Ondata[] {
  const tiro: Ondata[] = [], mischia: Ondata[] = [];
  for (const i of miei(g, p)) {
    if (!vicini(g, i).includes(j)) continue; const t = g.terr[i], liberi = t.u.filter(puòMuovere), luogo = g.modo === 'dominio' && !!TERRITORI[i].speciale;
    const guardie = Math.max(luogo ? 5 : 0, èCasa(g, i) ? R.guardieCasa : 1, Math.round(minaccia(g, p, i) * R.guardieIA)) - (t.u.length - liberi.length), base = liberi.filter(u => BASE.includes(u.t)).sort((a, b) => (b.trincea ?? 0) - (a.trincea ?? 0)), via = guardie > 0 ? base.slice(0, guardie) : [];
    let l = liberi.filter(u => !via.includes(u)); if (!daOste(l)) l = l.filter(u => u.t !== 'oste');
    const a = l.filter(tira), b = l.filter(u => !tira(u)); if (a.length && mete(g, i, a).includes(j)) tiro.push({ da: i, u: a }); if (b.length && mete(g, i, b).includes(j)) mischia.push({ da: i, u: b });
  }
  return [...tiro, ...mischia.sort((a, b) => posti(b.u) - posti(a.u))];
}
/** Quanto spesso il territorio cade attaccando un'ondata dopo l'altra. */
function serie(g: Partita, p: number, j: number, o: Ondata[]): number {
  if (!o.some(x => !x.u.every(tira))) return 0; let ok = 0; const op = opzioni(g, p, j, 'tieni');
  for (let n = 0; n < ASSEDIO.prove; n++) { let d = g.terr[j].u; for (const x of o) { const e = battaglia(x.u, d, () => caso(g), op); d = e.d; if (e.vinta && !x.u.every(tira)) { ok++; break; } } }
  return ok / ASSEDIO.prove;
}
/** Insiste su j finché cade o non conviene più. */
function* insiste(g: Partita, p: number, j: number, soglia: number, registra: boolean): Generator<Mossa> {
  for (let n = 0; n < 12 && g.terr[j].di !== p; n++) {
    const o = ondate(g, p, j); if (!o.length || serie(g, p, j, o) < soglia) break;
    const x = g.terr[j].u.length ? o[0] : o.find(x => !x.u.every(tira)) ?? o[0], m = muovi(g, x.da, j, x.u.map(u => u.id), x.u.every(tira) ? 'tieni' : 'carica', registra); if (!m) break; yield m;
  }
  const G = g.gioc[p]; if (g.terr[j].di === p) delete G.assedio; else if (G.assedio?.j !== j) G.assedio = { j, fino: g.turno + ASSEDIO.memoria };
}
/** Gioca il turno di una contrada, una mossa alla volta, così lo schermo può mostrarle. */
export function* turnoIA(g: Partita, p: number, registra = false): Generator<Mossa> {
  spese(g, p); const soglia = g.modo !== 'palio' && g.turno > R.assaltoFinale ? R.sogliaAssalto : stanchi(g) ? Math.max(R.sogliaStanca, R.sogliaIA - .02 * (g.turno - R.turni)) : R.sogliaIA;
  // assedio, nelle partite lunghe: chi tira spara da tutti i lati sullo stesso bersaglio, poi entra la mischia
  const luogo = (k: number) => g.modo === 'dominio' && !!TERRITORI[k].speciale, conta = (k: number) => (g.terr[k].di < 0 ? 99 : miei(g, g.terr[k].di).length);
  if (stanchi(g) && g.evento !== 'corsa') for (const i of miei(g, p)) { const tir = g.terr[i].u.filter(u => puòMuovere(u) && tira(u)); if (tir.length < 2) continue; const j = mete(g, i, tir).filter(k => g.terr[k].di !== p && (g.terr[k].di >= 0 || luogo(k))).sort((a, b) => +luogo(b) - +luogo(a) || conta(a) - conta(b) || a - b)[0]; if (j !== undefined) { const m = muovi(g, i, j, tir.map(u => u.id), 'tieni', registra); if (m) yield m; } }
  // l'assedio cominciato nei turni scorsi, poi quelli che da un lato solo non riuscirebbero
  const assedia = g.diff !== 'facile' && ASSEDIO.chi(p) && g.evento !== 'corsa';
  if (assedia) {
    const A = g.gioc[p].assedio; if (A && (g.turno > A.fino || g.terr[A.j].di === p || g.terr[A.j].di < 0)) delete g.gioc[p].assedio; else if (A) yield* insiste(g, p, A.j, ASSEDIO.riprova, registra);
    const testa = classifica(g).filter(q => q !== p && !g.gioc[q].fuori).slice(0, ASSEDIO.primi), c = [...new Set(miei(g, p).flatMap(i => nemici(g, p, i)))].filter(j => g.terr[j].di >= 0 && g.terr[j].di !== p && posti(g.terr[j].u) >= ASSEDIO.muro && testa.includes(g.terr[j].di)).sort((a, b) => valore(g, p, b) - valore(g, p, a)).slice(0, 4);
    for (const j of c) { const o = ondate(g, p, j); if (new Set(o.map(x => x.da)).size < 2) continue; if (o.some(x => !x.u.every(tira) && previsione(g, p, x.u, j, undefined, 14) >= soglia)) continue; if (serie(g, p, j, o) >= ASSEDIO.apre) yield* insiste(g, p, j, ASSEDIO.insiste, registra); }
  }
  if (CONTRADE[p].id === 'centro' && !g.torneo && g.evento !== 'corsa') for (const i of miei(g, p)) { // chi vola va a prendere i territori sguarniti dietro le linee
    const v = g.terr[i].u.filter(u => puòMuovere(u) && vola(u)); if (!v.length) continue;
    if (v.some(u => u.t === 'aquila') && g.terr[i].u.some(u => u.t === 'piccione' && u.mossa) && v.length < 3) continue; // aspetta i Piccioni appena arrivati
    if (v.every(u => u.t === 'piccione')) { const q = mete(g, i, v).find(j => g.terr[j].di === p && g.terr[j].u.some(u => u.t === 'aquila')); if (q !== undefined) { const m = muovi(g, i, q, v.map(u => u.id)); if (m) yield m; continue; } }
    const s = mete(g, i, v).filter(j => g.terr[j].di !== p && (v.length > 1 || !vicini(g, i).includes(j))).map(j => ({ j, w: previsione(g, p, v, j, undefined, 14) })).filter(x => x.w >= soglia).map(x => ({ ...x, v: valore(g, p, x.j) * x.w })).sort((a, b) => b.v - a.v)[0];
    if (s) { const m = muovi(g, i, s.j, v.map(u => u.id), 'tieni', registra); if (m) yield m; }
  }
  // il giorno della Corsa i Bigonzi si muovono due volte: secondo giro, dai territori dove sono arrivati
  const aero = g.evento !== 'corsa' && haMig(g, p, 'aero'), giri = g.evento === 'corsa' || aero ? 2 : 1;
  for (let giro = 0; giro < giri; giro++) for (const i of miei(g, p).sort(() => caso(g) - .5)) {
    const t = g.terr[i]; if (t.di !== p) continue;
    const stormo = CONTRADE[p].id === 'centro' && haMig(g, p, 'unica'), liberi = t.u.filter(u => puòMuovere(u) && !(stormo && vola(u)) && !(aero && giro && u.t !== 'bigonzo')); if (!liberi.length) continue;
    const scelta = (l: Unita[]) => mete(g, i, l).filter(j => g.terr[j].di !== p).map(j => ({ j, w: previsione(g, p, l, j, undefined, 14) })).filter(x => x.w >= soglia).map(x => ({ ...x, v: valore(g, p, x.j) * x.w })).sort((a, b) => b.v - a.v)[0];
    // lascia un guardiano se il territorio confina con rivali e l'esercito è abbastanza grosso
    const base = liberi.filter(u => BASE.includes(u.t)).sort((a, b) => (b.trincea ?? 0) - (a.trincea ?? 0)); let l = liberi;
    const tieni = luogo(i) ? 5 : 0, guardie = tieni || minaccia(g, p, i) > 0 ? Math.max(tieni, èCasa(g, i) ? R.guardieCasa : 1, Math.round(minaccia(g, p, i) * R.guardieIA)) : 0, restano = t.u.length - liberi.length;
    if (guardie > restano && liberi.length > 1) { const via = base.slice(0, guardie - restano); l = liberi.filter(u => !via.includes(u)); }
    if (!daOste(l) && l.some(u => u.t !== 'oste')) l = l.filter(u => u.t !== 'oste'); // con un drappello non va: resta al bancone
    if (g.evento === 'corsa') l = liberi.filter(u => u.t === 'bigonzo');
    let s = l.length ? scelta(l) : undefined; if (!s && l !== liberi && g.evento !== 'corsa' && !tieni && (stanchi(g) || caso(g) < R.tuttiIA)) { l = liberi; s = scelta(l); }
    if (s) { const m = muovi(g, i, s.j, l.map(u => u.id), s.w < .85 ? 'tieni' : 'carica', registra); if (m) { yield m; if (assedia && !m.presa && m.contro >= 0 && posti(m.prima.d) >= ASSEDIO.muro) yield* insiste(g, p, s.j, ASSEDIO.insiste, registra); } continue; }
    const tir = liberi.filter(tira); // solo tiro: logora le unità più care
    if (tir.length > 1 && g.evento !== 'corsa') { const j = mete(g, i, tir).filter(k => g.terr[k].di >= 0 && g.terr[k].di !== p && g.terr[k].u.some(u => !BASE.includes(u.t))).sort((a, b) => valore(g, p, b) - valore(g, p, a))[0]; if (j !== undefined) { const m = muovi(g, i, j, tir.map(u => u.id), 'tieni', registra); if (m) yield m; continue; } }
    if (CONTRADE[p].id === 'centro' && l.length && minaccia(g, p, i) <= 2 && g.evento !== 'corsa') { // per i vicoli si corre dove c'è bisogno, la casa per prima
      const j = mete(g, i, l).filter(k => g.terr[k].di === p && minaccia(g, p, k) > posti(g.terr[k].u) + 2).sort((a, b) => +èCasa(g, b) - +èCasa(g, a) || (minaccia(g, p, b) - posti(g.terr[b].u)) - (minaccia(g, p, a) - posti(g.terr[a].u)))[0];
      if (j !== undefined) { const m = muovi(g, i, j, l.map(u => u.id)); if (m) { yield m; continue; } }
    }
    if (!nemici(g, p, i).length) { // retrovia: avvicina le truppe al fronte
      const D = g.modo === 'dominio' ? passi(g, p) : null, v = mete(g, i, liberi).filter(j => g.terr[j].di === p).sort((a, b) => (D ? D[a] - D[b] : 0) || nemici(g, p, b).length - nemici(g, p, a).length)[0];
      if (v !== undefined && (nemici(g, p, v).length || caso(g) < .5)) { const m = muovi(g, i, v, liberi.map(u => u.id)); if (m) yield m; }
    }
  }
}
