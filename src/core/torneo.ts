// Torneo dei rioni: la partita del tutorial. Solo il paese, sei contrade con un territorio a testa, quindici turni e tre appuntamenti fissi.
import CASELLE from './caselle.json' with { type: 'json' }; import { TERRITORI } from './dati.ts';
const T = (n: string) => TERRITORI.findIndex(t => t.nome === n);
export const TORNEO = {
  turni: 15, /** Quando si presenta l'eroe all'asta: c'è uno in piazza. */ asta: 5,
  /** La contrada di chi gioca: sempre la stessa. */ contrada: 0,
  /** Rendita di contrada, uguale per tutti: a chi gioca un po' di più. */ cassa: 30, cassaMia: 150, euro: 100, euroMio: 150, truppe: 3, truppeMie: 5, guardia: 2,
  /** Da dove parte ognuna: Montevirginio e Stigliano, che stanno fuori paese, si accampano alle porte. */
  case: ['Carraiola', 'Marioni', 'Castagno', 'Corso della Repubblica', 'Monte Calvario', 'Prati Lunghi'],
  libere: ['Giglio', 'Crete', 'Casale Palombara', 'Ghetto', 'Campo Sportivo', 'Fornaci', 'Frantoio Comunale', 'Piazza del Campo', 'I Bravi', 'Monte Cavallo'],
};
export const CASE_TORNEO = TORNEO.case.map(T); const APERTI = new Set([...TORNEO.case, ...TORNEO.libere].map(T));
/** Vero se il territorio fa parte della partita: nel torneo tutto quello che sta fuori dal paese non c'è. */
export const aperto = (g: { torneo?: boolean }, i: number) => !g.torneo || APERTI.has(i);
const PICCOLA: number[][] = CASELLE.v.map((l, i) => (APERTI.has(i) ? l.filter(j => APERTI.has(j)) : []));
/** Chi confina con chi, nella mappa di questa partita. */
export const vicini = (g: { torneo?: boolean }, i: number): number[] => (g.torneo ? PICCOLA : CASELLE.v)[i];
