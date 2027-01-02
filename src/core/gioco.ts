// Regole e stato. Nessun riferimento a schermo o suoni: si può far girare anche da riga di comando.
import { BASE, CONTRADE, EROI, REGOLE as R, RENDITA, TERRITORI, UNITA, type Tipo, type UnitaId } from './dati.ts';
import { battaglia, trattoreSolo, intero, posti, tira, vitaDi, probabilita, type Esito, type Opzioni, type Ordine, type Unita } from './battaglia.ts';
import CASELLE from './caselle.json' with { type: 'json' };
import { tr } from '../lingue/testi.ts'; import { CANTINA, livelloDi, type MigliorieId } from './cantina.ts'; import { aperto, CASE_TORNEO, TORNEO, vicini } from './torneo.ts';
import { EVENTI, eventiCasuali, rispondi, type EventoId } from './eventi.ts';

/** Chi confina con chi, dalla mappa disegnata a mano. */
export const VICINI: number[][] = CASELLE.v;
export const T = (nome: string) => TERRITORI.findIndex(t => t.nome === nome);
/** Il viale conteso tra Montevirginio e Oriolo: chi lo tiene fa pagare chi passa lì intorno. */
export const OLMATE = T('Le Olmate');
export const contromano = (g: Partita, da: number, a: number) => !!g.sensi?.some(([x, y]) => x === a && y === da);
export const SPECIALI = TERRITORI.map((t, i) => (t.speciale ? i : -1)).filter(i => i >= 0);
export type Carattere = 'campanilista' | 'sagrarolo' | 'geometra' | 'naturalista';
/** Palio: 20 turni. Totale: finché resta una contrada sola. Dominio: i tre luoghi con la meraviglia. */
export type Modo = 'palio' | 'totale' | 'dominio';
export const MODI: Modo[] = ['palio', 'totale', 'dominio'];
export type Difficolta = 'facile' | 'normale' | 'difficile';

export interface StatoTerr { di: number; tipo: Tipo; u: Unita[]; sagra: boolean; riposo: number; vuoto: number }
export interface Giocatore { /** Computer: il territorio che sta assediando, e fino a che turno ci riprova. */ assedio?: { j: number; fino: number }; /** Migliorie comprate; l'unica si chiama come la contrada. */ mig?: string[]; euro: number; fuori: boolean; car: Carattere; carica: number; ruggito: number; tempo: number; tris: number; /** Sa già che nelle terre selvagge si perde un turno: non glielo si dice più. */ saSelva?: boolean; /** Ha già ricevuto la cartolina delle Rovine. */ cartolina?: boolean; /** Quanto ha incassato a inizio turno. */ incasso?: number }
export interface Partita {
  v: 1; /** PROTOTIPO: in questa partita c'è la Cantina. */ cantina?: boolean; /** Torneo dei rioni: la partita del tutorial, sulla mappa piccola. */ torneo?: boolean; seme: number; turno: number; io: number; /** Nelle partite insieme: le contrade giocate da persone. */ umani?: number[]; diff: Difficolta; modo: Modo; terr: StatoTerr[]; gioc: Giocatore[]; prossimoId: number;
  evento: EventoId | null; prossimo: EventoId | null; /** Sensi unici in vigore: si passa solo dal primo territorio al secondo. */ sensi?: [number, number][]; /** Chi ha vinto l'ultimo Bando regionale. */ bando?: number[]; /** A chi è toccato l'ultimo evento che pesca una truppa a caso. */ toccato?: { p: number; i: number; t: UnitaId }; asteAl: [number, UnitaId][]; coppie: number[][]; cronaca: { t: number; x: string; p?: number }[];
  finita: null | { chi: number; come: 'territori' | 'luoghi' | 'solo' | 'umani' };
}

export function caso(g: Partita): number { // mulberry32, il seme sta nello stato: i salvataggi sono riproducibili
  let t = (g.seme = (g.seme + 0x6d2b79f5) | 0); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
export const scegli = <X>(g: Partita, l: X[]): X => l[caso(g) * l.length | 0];
export const nuova = (g: Partita, t: UnitaId): Unita => ({ id: g.prossimoId++, t, h: UNITA[t].vita, ferma: 0, mossa: false });
export const miei = (g: Partita, p: number) => g.terr.map((t, i) => (t.di === p ? i : -1)).filter(i => i >= 0);
export const haUnita = (g: Partita, p: number, t: UnitaId) => g.terr.some(x => x.di === p && x.u.some(u => u.t === t));
export const nota = (g: Partita, x: string, p?: number) => { g.cronaca.push({ t: g.turno, x, p }); if (g.cronaca.length > 120) g.cronaca.shift(); };

export function nuovaPartita(io: number, diff: Difficolta, seme: number, modo: Modo = 'palio'): Partita {
  const g: Partita = { v: 1, seme, turno: 0, io, diff, modo, terr: [], gioc: [], prossimoId: 1, evento: null, prossimo: null, asteAl: [], coppie: [], cronaca: [], finita: null };
  const car: Carattere[] = ['campanilista', 'sagrarolo', 'geometra', 'naturalista'];
  g.terr = TERRITORI.map(t => {
    const u: Unita[] = [];
    if (t.tipo === 'selvaggio' && !t.speciale) for (let i = 0; i < 4; i++) u.push(nuova(g, 'cinghiale'));
    else for (let i = 0; i < (t.presidio ?? (t.speciale ? 5 : 3)); i++) u.push(nuova(g, BASE[(i + (caso(g) * 3 | 0)) % 3]));
    if (t.guardia) { u.splice(0, t.guardia === 'bernini' ? 9 : 2); u.push(nuova(g, t.guardia)); } // il Leone sta da solo
    return { di: -1, tipo: t.tipo, u, sagra: false, riposo: 0, vuoto: 0 };
  });
  CONTRADE.forEach((c, p) => {
    g.gioc.push({ euro: c.euro, fuori: false, car: scegli(g, car), carica: 0, ruggito: -9, tempo: 0, tris: 0 });
    for (const [n, k] of [[c.casa, c.truppe], ...c.altri.map(a => [a, c.truppeAltri])] as [string, number][]) {
      const t = g.terr[T(n)]; t.di = p; t.u = []; for (let i = 0; i < k; i++) t.u.push(nuova(g, BASE[i % 3]));
    }
  });
  const er = [...EROI]; for (let i = er.length - 1; i > 0; i--) { const j = caso(g) * (i + 1) | 0; [er[i], er[j]] = [er[j], er[i]]; }
  g.asteAl = ([[4, 2], [6, 2], [11, 3], [15, 2]] as const).map(([t, k], i) => [t + (caso(g) * k | 0), er[i]]);
  return g;
}

/** Il torneo dei rioni: sempre la stessa contrada, avversari facili. */
export function nuovoTorneo(seme: number): Partita {
  const g = nuovaPartita(TORNEO.contrada, 'facile', seme); g.torneo = true; const eroe = g.asteAl[0][1]; g.asteAl = [[TORNEO.asta, eroe]];
  g.terr.forEach((t, i) => { t.di = -1; t.u = []; if (!aperto(g, i)) return; if (t.tipo === 'selvaggio') t.tipo = 'agricolo'; for (let k = 0; k < TORNEO.guardia; k++) t.u.push(nuova(g, BASE[(k + i) % 3])); });
  CASE_TORNEO.forEach((i, p) => { const mia = p === g.io; g.gioc[p].euro = mia ? TORNEO.euroMio : TORNEO.euro; g.terr[i].di = p; g.terr[i].u = Array.from({ length: mia ? TORNEO.truppeMie : TORNEO.truppe }, (_, k) => nuova(g, BASE[k % 3])); });
  return g;
}

/** Partite salvate con una mappa più piccola: i territori nuovi arrivano con le truppe di partenza. */
export function aggiornaSalvataggio(g: Partita): Partita {
  g.modo ??= 'palio'; for (const t of g.terr) for (const u of t.u) u.h = Math.min(vitaDi(u), Math.max(1, Math.round(u.h))); // dalla 0.4 la vita è sempre intera
  if (g.torneo) { while (g.terr.length < TERRITORI.length) g.terr.push({ di: -1, tipo: TERRITORI[g.terr.length].tipo, u: [], sagra: false, riposo: 0, vuoto: 0 }); return g; }
  for (let i = g.terr.length; i < TERRITORI.length; i++) {
    const c = CONTRADE.findIndex(c => c.altri.includes(TERRITORI[i].nome)), viva = c >= 0 && !g.gioc[c].fuori && g.terr.some(t => t.di === c), n = viva ? CONTRADE[c].truppeAltri : TERRITORI[i].tipo === 'selvaggio' ? 4 : 3;
    g.terr.push({ di: viva ? c : -1, tipo: TERRITORI[i].tipo, u: Array.from({ length: n }, (_, k) => nuova(g, viva || TERRITORI[i].tipo !== 'selvaggio' ? BASE[k % 3] : 'cinghiale')), sagra: false, riposo: 0, vuoto: 0 });
  }
  return g;
}

/* ---------- economia ---------- */
/** Il territorio da cui è partita la contrada p. */
export const casaDi = (g: Partita, p: number) => (g.torneo ? CASE_TORNEO[p] : T(CONTRADE[p].casa));
/** Quanto rende un territorio a chi lo tiene, luoghi speciali compresi. */
export const renditaDi = (g: Partita, i: number) => { const s = TERRITORI[i].speciale; return RENDITA[g.terr[i].tipo] + (s === 'altieri' ? R.renditaAltieri : s === 'rovine' ? R.renditaRovine : 0); };
export const cassaDi = (g: Partita, p: number) => (g.torneo ? (p === g.io ? TORNEO.cassaMia : TORNEO.cassa) : g.modo === 'palio' ? CONTRADE[p].cassa : CONTRADE[p].lunga[g.modo]);
export function rendita(g: Partita, p: number): number {
  let e = 0;
  // nelle partite lunghe la cassa di contrada va a chi tiene la casa; nel Palio resta sempre al suo proprietario
  if (g.modo === 'palio') e += cassaDi(g, p); else CONTRADE.forEach((c, k) => { if (g.terr[T(c.casa)].di === p) e += k === p ? cassaDi(g, k) : Math.max(R.bottino, cassaDi(g, k)); });
  for (const i of miei(g, p)) e += renditaDi(g, i);
  if (g.umani ? !g.umani.includes(p) : p !== g.io && g.io >= 0) e *= { facile: .75, normale: 1, difficile: 1.25 }[g.diff];
  return Math.round(e);
}
/** La truppa mangia: oltre i primi posti gratis, ogni posto costa. */
export const vitto = (g: Partita, p: number) => Math.max(0, miei(g, p).reduce((n, i) => n + posti(g.terr[i].u), 0) - R.vittoGratis) * R.vittoPosto;
/** Patto del Palio: fino alla Corsa le case delle contrade non si toccano. */
export const protetta = (g: Partita, j: number) => g.turno <= R.finePatto && èCasa(g, j);
export function prezzo(g: Partita, p: number, t: UnitaId): number {
  let c = UNITA[t].costo; const id = CONTRADE[p].id;
  if (t === 'bigonzo' && g.evento === 'provaccia') c = R.bigonzoProvaccia;
  if (t === 'buttero' && g.evento === 'riarto') c = 25;
  if (t === 'festaiolo' && g.evento === 'birra') c = 30;
  if (t === 'contadino' && g.evento === 'attrezzi') c = 25;
  if (t === 'oste' && g.evento === 'cantine') c = R.osteCantine;
  if (t === CONTRADE[p].speciale && g.evento === 'orgoglio') c = 80;
  if ((t === 'festaiolo' && id === 'castagno') || (t === 'contadino' && id === 'montevirginio')) c -= 10;
  return c;
}
/** Bigonzo e truppa speciale: uno per contrada, salvo il secondo Leone della Cantina. */
export const alCompleto = (g: Partita, p: number, t: UnitaId) => miei(g, p).reduce((n, i) => n + g.terr[i].u.filter(u => u.t === t).length, 0) >= (t === 'leone' && haMig(g, p, 'unica') ? CANTINA.leoni : 1);
/** Restituisce il motivo per cui non si può, oppure stringa vuota. */
export function perchéNonRecluto(g: Partita, p: number, i: number, t: UnitaId): string {
  const x = g.terr[i];
  if (x.di !== p) return tr`Non è un tuo territorio`;
  if (t === 'bernini') { // ce n'è uno solo in tutta la partita, e si presenta solo alle Rovine
    if (TERRITORI[i].speciale !== 'rovine') return tr`Si recluta solo alle Rovine`;
    if (g.terr.some(y => y.u.some(u => u.t === 'bernini'))) return tr`Ce n'è già uno in campo, e basta quello`;
  } else if (x.tipo === 'selvaggio') return tr`Prima va colonizzato`;
  if (t !== 'bernini' && g.evento === 'fl3' && i !== casaDi(g, p)) return tr`Treni fermi: si recluta solo in casa`;
  if (t === 'trattore') {
    if (g.torneo) return tr`Qui non si usa`;
    if (g.turno < R.trattoreDa) return tr`Il Trattore arriva al turno ${R.trattoreDa}`;
    if (miei(g, p).reduce((n, j) => n + g.terr[j].u.filter(u => u.t === t).length, 0) >= R.trattori) return tr`Ne hai già ${R.trattori} in campo`;
  }
  if (t === 'piccione') {
    if (CONTRADE[p].id !== 'centro' || !haMig(g, p, 'unica')) return tr`Serve la miglioria della Pro Loco`;
    if (miei(g, p).reduce((n, j) => n + g.terr[j].u.filter(u => u.t === t).length, 0) >= CANTINA.piccioni) return tr`Ne hai già ${CANTINA.piccioni} in campo`;
  }
  if (t === 'torretta') {
    if (CONTRADE[p].id !== 'casenove' || !haMig(g, p, 'unica')) return tr`Serve la miglioria della Pro Loco`;
    if (x.u.some(u => u.t === t)) return tr`Qui ce n'è già una`;
    if (miei(g, p).reduce((n, j) => n + g.terr[j].u.filter(u => u.t === t).length, 0) >= CANTINA.torrette) return tr`Ne hai già ${CANTINA.torrette} in campo`;
  }
  if (posti(x.u) + UNITA[t].posti > R.postiMax) return tr`Non c'è posto`;
  if ((t === 'bigonzo' || t === CONTRADE[p].speciale) && alCompleto(g, p, t)) return tr`Ne hai già uno`;
  if (g.gioc[p].euro < prezzo(g, p, t)) return tr`Mancano ${prezzo(g, p, t) - g.gioc[p].euro} €`;
  return '';
}
export function recluta(g: Partita, p: number, i: number, t: UnitaId): boolean {
  if (perchéNonRecluto(g, p, i, t)) return false;
  g.gioc[p].euro -= prezzo(g, p, t); const u = nuova(g, t); if (t === 'bigonzo' && g.gioc[p].mig?.includes('corazza')) { u.corazza = true; u.h = vitaDi(u); } u.mossa = true; g.terr[i].u.push(u); return true;
}
/* ---------- Cantina (prototipo) ---------- */
export const haMig = (g: Partita, p: number, m: MigliorieId) => p >= 0 && !!g.gioc[p].mig?.includes(m === 'unica' ? CONTRADE[p].id : m);
/** Un livello si può comprare dal suo turno, uno per scelta, senza bisogno dei precedenti. */
export const apribile = (g: Partita, p: number, m: MigliorieId) => { const l = livelloDi(m); return !!g.cantina && g.turno >= CANTINA.turni[l] && !CANTINA.livelli[l].some(x => haMig(g, p, x)); };
export function installa(g: Partita, p: number, m: MigliorieId): void {
  (g.gioc[p].mig ??= []).push(m === 'unica' ? CONTRADE[p].id : m); if (m === 'corazza') for (const i of miei(g, p)) for (const u of g.terr[i].u) if (u.t === 'bigonzo' && !u.corazza) { const k = u.h / vitaDi(u); u.corazza = true; u.h = intero(k * vitaDi(u)); }
}
export function migliora(g: Partita, p: number, m: MigliorieId): boolean { const c = CANTINA.costi[livelloDi(m)]; if (!apribile(g, p, m) || g.gioc[p].euro < c) return false; g.gioc[p].euro -= c; installa(g, p, m); return true; }
/** Truppa base con abbastanza battaglie alle spalle e ancora senza grado. */
/** Il Bigonzo coi portatori di fuori ha un nome suo. */
export const nomeUnita = (u: Unita) => (u.t === 'bigonzo' && u.liv ? tr`Bigonzo dei forestieri` : UNITA[u.t].nome);
export const pronta = (u: Unita) => BASE.includes(u.t) && !u.liv && (u.esp ?? 0) >= R.esperienza;
export const prezzoGrado = (t: UnitaId) => Math.round(UNITA[t].costo * R.promozione / 5) * 5;
/** Manda a casa le truppe scelte: spariscono, senza rimborso. Dice quali. */
export function congeda(g: Partita, p: number, i: number, ids: number[]): Unita[] {
  const t = g.terr[i]; if (!t || t.di !== p) return []; const via = t.u.filter(u => ids.includes(u.id)); t.u = t.u.filter(u => !ids.includes(u.id)); return via;
}
/** Fa salire di grado una truppa: vita e attacco in più, subito. Non costa la mossa. */
export function promuovi(g: Partita, p: number, i: number, id: number): boolean {
  const x = g.terr[i], u = x.u.find(y => y.id === id); if (x.di !== p || !u || !pronta(u) || g.gioc[p].euro < prezzoGrado(u.t)) return false;
  g.gioc[p].euro -= prezzoGrado(u.t); const prima = vitaDi(u); u.liv = 1; delete u.esp; u.h += vitaDi(u) - prima; return true;
}
export function perchéNoSagra(g: Partita, p: number, i: number): string {
  const x = g.terr[i];
  if (x.di !== p) return tr`Non è un tuo territorio`;
  if (x.tipo === 'selvaggio') return tr`Qui ci sono solo cinghiali`;
  if (x.sagra) return tr`Sagra in corso: incassi al prossimo turno`;
  if (x.riposo > 0) return x.riposo > 1 ? tr`Cucina chiusa ancora per ${x.riposo} turni` : tr`Cucina chiusa ancora per un turno`;
  if (g.evento === 'consiglio') return tr`Consiglio comunale fiume: niente permessi`;
  if (g.terr.some(t => t.di === p && t.sagra)) return tr`Hai già una sagra in corso`;
  if (g.gioc[p].euro < R.sagraCosto) return tr`Mancano ${R.sagraCosto - g.gioc[p].euro} €`;
  return '';
}
export function incassoSagra(g: Partita, p: number, i: number): number {
  let e = R.sagraIncasso + (g.terr[i].tipo === 'agricolo' ? 20 : 0) + (CONTRADE[p].id === 'casenove' ? 20 : 0);
  if (g.terr[T('Palazzo Altieri')].di === p) e *= 1.2; return Math.round(e);
}
export function faiSagra(g: Partita, p: number, i: number): boolean {
  if (perchéNoSagra(g, p, i)) return false; g.gioc[p].euro -= R.sagraCosto; g.terr[i].sagra = true; return true;
}
export function perchéNonColonizzo(g: Partita, p: number, i: number): string {
  const x = g.terr[i];
  if (x.di !== p || x.tipo !== 'selvaggio') return tr`Niente da colonizzare`;
  if (TERRITORI[i].speciale) return tr`Luogo protetto: non si costruisce`;
  if (x.u.length < 2) return tr`Servono almeno 2 unità sul posto`;
  if (g.gioc[p].euro < R.colonizza) return tr`Mancano ${R.colonizza - g.gioc[p].euro} €`;
  return '';
}
export function colonizza(g: Partita, p: number, i: number): boolean {
  if (perchéNonColonizzo(g, p, i)) return false; g.gioc[p].euro -= R.colonizza; g.terr[i].tipo = 'agricolo'; g.terr[i].riposo = 1; return true;
}

/* ---------- movimento e battaglia ---------- */
/** L'Oste rimette in sesto i compagni: non gli altri Osti, e più di uno non serve. Dice se ce n'era uno. */
function offre(g: Partita, l: Unita[], q: number): boolean {
  const max = g.evento === 'cantine' ? 999 : R.osteMax;
  if (l.length < 2 || !l.some(u => u.t === 'oste')) return false; for (const u of l) if (u.t !== 'oste') u.h = Math.min(vitaDi(u), u.h + intero(Math.min(max, vitaDi(u) * q))); return l.some(u => u.t !== 'oste');
}
/** Il territorio di casa di chi lo possiede ancora: ha il campanile, si difende meglio. */
export const èCasa = (g: Partita, i: number) => { const p = g.terr[i].di; return p >= 0 && i === casaDi(g, p); };
/** Partite senza limite: dopo il turno 20 finisce la pazienza. Niente leva, case sempre meno difese. */
export const stanchi = (g: Partita) => g.modo !== 'palio' && g.turno > R.turni;
export const difesaCasa = (g: Partita) => (stanchi(g) ? Math.max(1, R.difesaCasa - .06 * (g.turno - R.turni)) : R.difesaCasa);
/** Sempre nelle partite lunghe: chi ha più territori di tutti attacca più forte, un poco di più a ogni turno. */
export const slancio = (g: Partita, p: number) => (stanchi(g) && p >= 0 && classifica(g)[0] === p ? 1 + Math.min(R.slancioMax, R.slancioPasso * (g.turno - R.turni)) * (g.modo === 'dominio' ? R.slancioDominio : 1) : 1);
/** La contrada nettamente in testa, -1 se nessuna: è il bersaglio preferito del computer. */
export function primo(g: Partita): number {
  if (stanchi(g)) return -1;
  const n = g.gioc.map((_, p) => miei(g, p).length), m = Math.max(...n), k = n.indexOf(m), sec = Math.max(...n.filter((_, i) => i !== k));
  return m >= 5 && m >= sec + 2 ? k : -1;
}
/** Fra quanti turni ruggisce il Leone delle Rovine per questa contrada: 0 se è pronto. */
export const ruggitoFra = (g: Partita, p: number) => Math.max(0, g.gioc[p].ruggito + R.ruggito - g.turno);
/** Chi, tra queste truppe, perde il prossimo turno andando lì: chi entra in una terra selvaggia, tranne Il Verolano. Chi tira resta a casa, a meno che non ci sia nessuno. */
export const siFerma = (g: Partita, a: number, u: Unita[]) => (g.terr[a].tipo !== 'selvaggio' ? [] : u.filter(x => x.t !== 'verolano' && !(tira(x) && g.terr[a].u.length && g.terr[a].di !== g.io)));
/** Di pietra: non si sposta mai. */
export const fissa = (u: { t: UnitaId }) => u.t === 'castello' || u.t === 'torretta';
export const puòMuovere = (u: Unita) => !u.mossa && u.ferma <= 0 && !fissa(u);
/** I vicoli del Centro: due passi invece di uno, ma solo tra territori propri. Nel bosco vicoli non ce ne sono, e i sensi unici valgono a ogni passo. Per attaccare non servono. */
export function vicoli(g: Partita, da: number): number[] {
  const p = g.terr[da].di, r = new Set<number>(), via = (a: number, b: number) => g.terr[b].di === p && !contromano(g, a, b);
  for (const a of vicini(g, da)) if (via(da, a) && g.terr[a].tipo !== 'selvaggio') for (const b of vicini(g, a)) if (b !== da && !vicini(g, da).includes(b) && via(a, b)) r.add(b);
  return [...r];
}
/** Chi passa sopra un territorio, se parte senza compagni a terra. */
export const vola = (u: { t: UnitaId }) => u.t === 'aquila' || u.t === 'piccione';
export function mete(g: Partita, da: number, u: Unita[]): number[] {
  if (!u.length) return []; const v = new Set(vicini(g, da));
  if (u.every(vola)) for (const a of vicini(g, da)) for (const b of vicini(g, a)) if (b !== da) v.add(b);
  const p = g.terr[da].di;
  if (p >= 0 && CONTRADE[p].id === 'centro') for (const j of vicoli(g, da)) v.add(j);
  const fatto = u.some(x => x.att === g.turno && x.bis === g.turno) && g.evento !== 'corsa' && !CANTINA.aeroDoppio;
  return [...v].filter(j => !(fatto && g.terr[j].di !== p) && !contromano(g, da, j) && (g.terr[j].di === p ? posti(g.terr[j].u) + posti(u) <= R.postiMax : !trattoreSolo(u) && !protetta(g, j) && g.evento !== 'pizzeria' && !(g.evento === 'corsa' && !u.every(x => x.t === 'bigonzo'))));
}
/** Quanti territori di p confinano con j. */
export const attorno = (g: Partita, p: number, j: number) => vicini(g, j).filter(k => g.terr[k].di === p).length;
export const accerchiato = (g: Partita, p: number, j: number) => p >= 0 && attorno(g, p, j) >= R.accerchia;
export function opzioni(g: Partita, p: number, j: number, ordine?: Ordine): Opzioni {
  const x = g.terr[j], q = x.di, lancia = (k: number) => (k < 0 ? 1 : (CONTRADE[k].id === 'carraiola' ? 1.1 : 1) * (g.gioc[k].carica >= g.turno ? 1.1 : 1));
  const rov = g.terr[T('Rovine di Monterano')].di;
  return {
    attA: (accerchiato(g, p, j) ? 1 + R.accerchiaBonus : 1) * lancia(p) * slancio(g, p) * (g.evento === 'cacciarella' && x.di < 0 && x.u.some(u => u.t === 'cinghiale') ? 1 + R.cacciarellaDanni : 1) * (TERRITORI[j].speciale === 'caldara' ? .8 : 1),
    attD: lancia(q) * (x.tipo === 'urbanizzato' ? 1.15 : 1) * (èCasa(g, j) ? difesaCasa(g) : 1) * (q >= 0 && CONTRADE[q].id === 'casenove' ? 1.1 : 1) * (x.sagra && q >= 0 && CONTRADE[q].id !== 'stigliano' ? R.sagraDifesa : 1),
    mA: g.gioc[p]?.mig, mD: q >= 0 ? g.gioc[q].mig : undefined, ordine, corsa: g.evento === 'corsa', birra: g.evento === 'birra', bosco: x.tipo === 'selvaggio',
    ruggitoA: rov === p && !ruggitoFra(g, p), ruggitoD: q >= 0 && rov === q && !ruggitoFra(g, q),
  };
}
export const previsione = (g: Partita, p: number, u: Unita[], j: number, ordine?: Ordine, n = 200) => probabilita(u, g.terr[j].u, () => Math.random(), opzioni(g, p, j, ordine), n);

export interface Mossa { p: number; da: number; a: number; contro: number; esito: Esito | null; presa: boolean; rubata: boolean; prima: { a: Unita[]; d: Unita[] }; sagra: boolean; pedaggio?: number; /** Premio della Cacciarella. */ taglia?: number; /** Chi ha offerto il giro dopo la mischia. */ giro?: { a: boolean; d: boolean } }
export function muovi(g: Partita, da: number, a: number, ids: number[], ordine?: Ordine, registra = false): Mossa | null {
  const S = g.terr[da], D = g.terr[a], p = S.di, u = S.u.filter(x => ids.includes(x.id) && puòMuovere(x));
  if (p < 0 || !u.length || !mete(g, da, u).includes(a)) return null;
  S.u = S.u.filter(x => !u.includes(x));
  const m: Mossa = { p, da, a, contro: D.di, esito: null, presa: false, rubata: false, prima: { a: u.map(x => ({ ...x })), d: D.u.map(x => ({ ...x })) }, sagra: D.sagra };
  for (const x of u) { x.mossa = true; x.trincea = 0; if (g.evento === 'corsa' && x.t === 'bigonzo' && x.bis !== g.turno) { x.bis = g.turno; x.mossa = false; } else if (x.t === 'bigonzo' && x.bis !== g.turno && haMig(g, p, 'aero')) { x.bis = g.turno; x.mossa = false; if (D.di !== p) x.att = g.turno; } }
  const casello = g.terr[OLMATE].di; if (casello >= 0 && casello !== p && vicini(g, OLMATE).includes(a)) { const q = Math.min(R.pedaggio, Math.max(0, g.gioc[p].euro)); if (q) { g.gioc[p].euro -= q; g.gioc[casello].euro += q; m.pedaggio = q; } }
  const entra = (l: Unita[]) => { D.u.push(...l); if (D.tipo === 'selvaggio') for (const x of l) if (x.t !== 'verolano') { x.ferma = Math.max(x.ferma, 1); x.riposo = 'selva'; } };
  if (D.di === p) { entra(u); return m; }
  if (D.u.length) {
    const o = opzioni(g, p, a, ordine), e = (m.esito = battaglia(u, D.u, () => caso(g), o, registra));
    if (!u.every(tira)) { if (o.ruggitoA) g.gioc[p].ruggito = g.turno; if (o.ruggitoD) g.gioc[D.di].ruggito = g.turno; } // da lontano non si spaventa nessuno: il ruggito resta per la prossima mischia
    const postumi = (l: Unita[], nemici: Unita[]) => { for (const x of l) { if (x.t === 'umbertino') { x.ferma = 1; x.riposo = 'postumi'; } if (nemici.some(n => n.t === 'porcino')) { x.ferma = Math.max(x.ferma, 1); x.riposo = 'spore'; } } };
    // chi sopravvive a una mischia fa esperienza; una scarica da lontano e basta non conta, se no si imparerebbe a spese dei cinghiali
    if (!u.every(tira)) for (const x of [...e.a, ...e.d]) if (BASE.includes(x.t) && !x.liv) x.esp = Math.min(R.esperienza, (x.esp ?? 0) + 1);
    postumi(e.a, m.prima.d); postumi(e.d, m.prima.a);
    if (!u.every(tira)) for (const [l, k] of [[e.a, p], [e.d, D.di]] as [Unita[], number][]) if (k >= 0 && CONTRADE[k].id === 'stigliano' && haMig(g, k, 'unica')) for (const x of l) x.h = Math.min(vitaDi(x), x.h + intero(vitaDi(x) * CANTINA.fango));
    if (!u.every(tira)) m.giro = { a: offre(g, e.a, R.osteGiro), d: offre(g, e.d, R.osteGiro) }; // niente giro per chi viene solo bersagliato da lontano
    if (!e.vinta) { D.u = e.d; S.u.push(...e.a); if (!e.d.length && D.di < 0) D.vuoto = 0; return m; }
    D.u = []; S.u.push(...e.a.filter(tira)); entra(e.a.filter(x => !tira(x)));
  } else entra(u); // non c'è nessuno: entra anche chi di solito tira da casa
  const q = D.di; m.presa = true; if (g.evento === 'cacciarella' && q < 0 && D.tipo === 'selvaggio') { m.taglia = R.cacciarella; g.gioc[p].euro += m.taglia; } D.di = p; D.vuoto = 0; D.riposo = Math.max(D.riposo, 1);
  if (D.sagra) { D.sagra = false; m.rubata = true; g.gioc[p].euro += R.sagraRubata; }
  if (q >= 0 && !miei(g, q).length) { g.gioc[q].fuori = true; nota(g, tr`${CONTRADE[q].nome} è fuori dal Palio.`, q); }
  return m;
}

/* ---------- turni ---------- */
/** Nelle partite senza limite la festa torna ogni 20 turni, con Provaccia e Corsa. */
/** Quanti turni dura il Palio di questa partita. */
export const turniDi = (g: Partita) => (g.torneo ? TORNEO.turni : R.turni);
export const giorno = (g: Partita, n = g.turno) => (g.modo === 'palio' ? n : (n - 1) % R.turni + 1);
/** Questa contrada la gioca una persona. */
export const persona = (g: Partita, p: number) => (g.umani ? g.umani.includes(p) : p === g.io);
function incassa(g: Partita, p: number) { const G = g.gioc[p]; G.incasso = rendita(g, p) - vitto(g, p); G.euro = Math.max(0, G.euro + G.incasso); }
export function iniziaTurno(g: Partita): { aste: UnitaId[] } {
  g.turno++; g.evento = g.turno === 1 ? null : g.prossimo; if (g.evento === 'infortunio' && !g.gioc.some((_, p) => bigonzo(g, p))) g.evento = null; if (g.evento === 'vecchina' && !g.terr.some(t => t.di >= 0 && t.u.some(u => u.t === 'festaiolo' && u.ferma <= 0))) g.evento = null; // nessun Bigonzo in giro, nessun infortunio
  const f = (n: number): EventoId | null => (giorno(g, n) === R.provaccia ? 'provaccia' : giorno(g, n) === R.corteo ? 'corteo' : giorno(g, n) === R.corsa ? 'corsa' : giorno(g, n) === R.caratello ? 'caratello' : g.modo === 'palio' && n > R.turni ? null : caso(g) < .36 ? scegli(g, eventiCasuali) : null);
  g.prossimo = g.torneo ? (g.turno + 1 === R.provaccia ? 'provaccia' : g.turno + 1 === R.corsa ? 'corsa' : null) : f(g.turno + 1); if (g.evento === 'provaccia') for (const x of g.gioc) x.tempo = 0;
  if (g.modo !== 'palio' && g.turno > 18 && g.turno % 4 === 0) { const l = EROI.filter(e => !g.terr.some(t => t.u.some(u => u.t === e))); if (l.length) g.asteAl.push([g.turno, scegli(g, l)]); }
  // prima incassano tutti, poi l'evento e le aste: chi offre sa già quanto ha
  g.gioc.forEach((x, p) => { if (!x.fuori) incassa(g, p); });
  if (g.evento) {
    const E = EVENTI[g.evento]; E.effetto?.(g); nota(g, E.nome + ': ' + E.testo + (E.dettaglio ? ' ' + E.dettaglio(g) : ''));
    // con le scelte il computer risponde subito, alle persone lo chiede lo schermo
    if (E.scelte) g.gioc.forEach((x, p) => { if (!x.fuori && !persona(g, p)) rispondi(g, p, E.scelte![0].ia ? (E.scelte![0].ia(g, p) ? 0 : 1) : E.scelte![1].ia?.(g, p) ? 1 : 0); });
  }
  g.terr.forEach((t, i) => { // terre selvagge abbandonate: tornano i cinghiali
    if (t.tipo !== 'selvaggio' || TERRITORI[i].speciale || !aperto(g, i)) return;
    if (t.u.length) { t.vuoto = 0; return; }
    if (++t.vuoto >= R.turniRitornoCinghiali) { t.di = -1; t.vuoto = 0; for (let k = 0; k < 4; k++) t.u.push(nuova(g, 'cinghiale')); nota(g, tr`I cinghiali sono tornati a ${TERRITORI[i].nome}.`); }
  });
  if (g.turno % 4 === 0) g.terr.forEach((t, i) => { if (t.di < 0 && t.tipo !== 'selvaggio' && posti(t.u) < 6 && aperto(g, i) && !g.torneo) t.u.push(nuova(g, scegli(g, BASE))); void i; });
  for (const [k, p] of g.gioc.entries()) if (!p.fuori && !miei(g, k).length) p.fuori = true;
  return { aste: g.asteAl.filter(a => a[0] === g.turno).map(a => a[1]) };
}
export interface Tiro { chi: 'castello' | 'torretta'; da: number; a: number; morto: boolean; /** Chi è stato colpito, e quanto. */ t: UnitaId; danno: number }
export function iniziaGiocatore(g: Partita, p: number): { incasso: number; sagra: number; /** Il primo tiro, come nelle versioni vecchie. */ tiro: Tiro | null; tiri?: Tiro[] } {
  const G = g.gioc[p]; let sagra = 0; if (G.incasso === undefined) incassa(g, p); /* salvataggi di prima della 0.3 */ const incasso = G.incasso!, id = CONTRADE[p].id;
  for (const i of miei(g, p)) {
    const t = g.terr[i];
    if (t.sagra) {
      t.sagra = false; t.riposo = R.sagraRiposo - (id === 'centro' ? 1 : 0); sagra += incassoSagra(g, p, i);
      if (g.evento === 'gita') sagra += 30;
      if (id === 'carraiola' && posti(t.u) < R.postiMax) t.u.push(nuova(g, 'contadino'));
      if (id === 'castagno') for (const u of t.u) u.h = vitaDi(u);
      if (id === 'montevirginio') G.carica = g.turno;
    } else if (t.riposo > 0) t.riposo--;
    offre(g, t.u, R.osteTurno);
    for (const u of t.u) {
      const V = vitaDi(u), q = id === 'stigliano' ? R.cura * 2 : R.cura; u.h = Math.min(V, u.h + intero(V * q));
      if (!u.mossa) u.trincea = Math.min(R.trinceaMax, (u.trincea ?? 0) + 1); // ferma da un turno intero: si trincera
      u.mossa = u.ferma > 0; if (u.ferma > 0) u.ferma--; else delete u.riposo;
    }
  }
  G.euro += sagra; if (sagra) nota(g, tr`${CONTRADE[p].nome} incassa ${sagra} € con la sagra.`, p);
  // prima il Castello, poi le Torrette: ognuno sul confinante più affollato
  const tiri: Tiro[] = [];
  if (g.evento !== 'pizzeria') for (const chi of ['castello', 'torretta'] as const) for (const i of miei(g, p)) if (g.terr[i].u.some(u => u.t === chi)) {
    const b = vicini(g, i).filter(j => g.terr[j].di !== p && g.terr[j].u.length).sort((x, y) => (g.terr[y].di >= 0 ? 20 : 0) + posti(g.terr[y].u) - (g.terr[x].di >= 0 ? 20 : 0) - posti(g.terr[x].u))[0];
    if (b !== undefined) { const l = g.terr[b].u, u = scegli(g, l), danno = intero((chi === 'castello' ? R.tiroCastello : CANTINA.tiroTorretta) * (u.t === 'bigonzo' ? 1 - R.scudoBigonzo : u.t === 'aquila' ? 1 - R.scudoAquila : u.t === 'bernini' ? R.pietra : 1)); u.h -= danno; tiri.push({ chi, da: i, a: b, morto: u.h <= 0, t: u.t, danno }); g.terr[b].u = l.filter(x => x.h > 0); }
  }
  return { incasso, sagra, tiro: tiri[0] ?? null, tiri };
}
/** Per quanti turni vanno tenuti i tre luoghi. */
export const serviLuoghi = (g: Partita) => (g.modo === 'dominio' ? R.turniDominio : 3);
export function chiudiTurno(g: Partita): void {
  const vivi = g.gioc.map((x, i) => (x.fuori ? -1 : i)).filter(i => i >= 0);
  for (const p of vivi) g.gioc[p].tris = SPECIALI.every(i => g.terr[i].di === p) ? g.gioc[p].tris + 1 : 0;
  const t = vivi.find(p => g.modo !== 'totale' && g.gioc[p].tris >= serviLuoghi(g));
  if (vivi.length === 1) g.finita = { chi: vivi[0], come: 'solo' };
  else if (t !== undefined) g.finita = { chi: t, come: 'luoghi' };
  else if (g.modo === 'palio' && g.turno >= turniDi(g)) g.finita = { chi: classifica(g)[0], come: 'territori' };
  if (giorno(g) === R.provaccia) accoppia(g);
}
export const classifica = (g: Partita) => g.gioc.map((_, i) => i).sort((a, b) => miei(g, b).length - miei(g, a).length || g.gioc[b].euro - g.gioc[a].euro);

/* ---------- aste e Palio ---------- */
export function chiudiAsta(g: Partita, t: UnitaId, offerte: number[]): number {
  const l = offerte.map((o, p) => ({ o, p })).filter(x => x.o >= R.offertaMin && x.o <= g.gioc[x.p].euro && !g.gioc[x.p].fuori && postoPer(g, x.p, t) >= 0).sort((a, b) => b.o - a.o || caso(g) - .5);
  if (!l.length) { nota(g, tr`Nessuno ha offerto abbastanza: ${UNITA[t].nome} resta al bar.`); return -1; }
  const { o, p } = l[0]; g.gioc[p].euro -= o; const u = nuova(g, t); g.terr[postoPer(g, p, t)].u.push(u);
  nota(g, tr`${CONTRADE[p].nome} ingaggia ${UNITA[t].nome} per ${o} €.`, p); return p;
}
export function postoPer(g: Partita, p: number, t: UnitaId): number {
  const casa = casaDi(g, p), l = [casa, ...miei(g, p)]; return l.find(i => g.terr[i].di === p && posti(g.terr[i].u) + UNITA[t].posti <= R.postiMax) ?? -1;
}
export const bigonzo = (g: Partita, p: number) => g.terr.flatMap(t => (t.di === p ? t.u : [])).find(u => u.t === 'bigonzo');
/** Chi è al via oggi: al Caratello corrono tutti, alla Corsa solo chi ha un Bigonzo. */
export const corre = (g: Partita, p: number) => !g.gioc[p].fuori && (g.evento === 'caratello' || !!bigonzo(g, p));
export function tempoComputer(g: Partita, p: number): number { const b = bigonzo(g, p), bimbi = g.evento === 'caratello'; return b || bimbi ? +(10.6 - 2 * (bimbi ? 1 : b!.h / vitaDi(b!)) + caso(g) * 2.2 - { facile: -.8, normale: 0, difficile: .7 }[g.diff]).toFixed(2) : 0; }
function accoppia(g: Partita) {
  const l = g.gioc.map((x, p) => ({ p, t: bigonzo(g, p) && !x.fuori ? x.tempo || tempoComputer(g, p) : 0 })).filter(x => x.t > 0).sort((a, b) => a.t - b.t);
  for (const x of l) g.gioc[x.p].tempo = x.t; g.coppie = []; for (let i = 0; i < l.length; i += 2) g.coppie.push(l.slice(i, i + 2).map(x => x.p));
  if (l.length) nota(g, tr`Tempi della Provaccia: ${l.map(x => CONTRADE[x.p].nome + ' ' + x.t.toFixed(2) + '"').join(', ')}.`);
}
/** Dà il premio della sfida di oggi e lo scrive nelle notizie. */
export function premia(g: Partita, v: number, solo = false) {
  const bimbi = g.evento === 'caratello', n = (bimbi ? R.premioCaratello : R.premioCorsa) / (solo ? 2 : 1), c = CONTRADE[v].nome; g.gioc[v].euro += n;
  nota(g, bimbi ? (solo ? tr`Al Caratello ${c} corre da sola e guadagna ${n} €.` : tr`${c} vince la sfida del Caratello e guadagna ${n} €.`) : solo ? tr`${c} corre da sola, che tristezza, e guadagna solo ${n} €.` : tr`${c} vince la sfida della Corsa e guadagna ${n} €.`, v);
}
/** Corre una sfida tra computer. Se alla fine c'è uno solo in coppia, corre da solo per mezzo premio. */
export function corri(g: Partita, coppia: number[], tempoMio?: number): number {
  const l = coppia.filter(p => corre(g, p)); if (!l.length) return -1;
  const v = l.map(p => ({ p, t: p === g.io && tempoMio !== undefined ? tempoMio : tempoComputer(g, p) })).sort((a, b) => a.t - b.t)[0].p; premia(g, v, coppia.length < 2); return v;
}
