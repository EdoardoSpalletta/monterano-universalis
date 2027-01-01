// I testi della Pro Loco: li leggono sia la schermata sia il manuale. Si correggono qui e cambiano dappertutto. I numeri vengono dalle regole.
import { UNITA, type UnitaId } from './dati.ts'; import { CANTINA, type MigliorieId } from './cantina.ts'; import { tr } from '../lingue/testi.ts';
const pc = (x: number) => Math.round(x * 100);
/** icona: il disegnino accanto alla truppa, vedi ricerca.ts */
export interface Voce { nome: () => string; testo: () => string; icona: string; truppe: UnitaId[] }
export const PROLOCO = {
  nome: () => tr`Pro Loco`, motto: () => tr`Una scelta per livello, e vale per tutta la partita.`,
  intro: () => tr`La Pro Loco trova i soldi, le bottiglie e i volontari. Ci sono tre livelli: ognuno si apre a un certo turno e si paga una volta sola. Ai primi due si sceglie una miglioria e si rinuncia all'altra, il terzo è diverso per ogni contrada. Puoi comprare anche più tardi, e saltare un livello.`,
  livelli: [() => tr`Truppe`, () => tr`Bigonzo`, () => tr`Solo tua`],
  avviso: [() => tr`Da questo turno puoi rinforzare le truppe.`, () => tr`Da questo turno puoi mettere mano al Bigonzo.`, () => tr`Da questo turno puoi comprare la miglioria che ha solo la tua contrada.`],
};
export const COMUNI: Record<Exclude<MigliorieId, 'unica'>, Voce> = {
  b66: { nome: () => tr`Bottiglie da .66`, testo: () => tr`Pischelli: +${pc(CANTINA.b66)}% di danni quando tirano da lontano.`, icona: 'bottiglia', truppe: ['festaiolo'] },
  forconi: { nome: () => tr`Forconi nuovi`, testo: () => tr`Contadini: +${pc(CANTINA.forconi)}% di attacco, sempre.`, icona: 'forcone', truppe: ['contadino'] },
  aero: { nome: () => tr`Bigonzo aerodinamico`, testo: () => tr`Si muove due volte a turno, e può attaccare tutte e due.`, icona: 'vento', truppe: ['bigonzo'] },
  corazza: { nome: () => tr`Bigonzo corazzato`, testo: () => tr`+${pc(CANTINA.corazza)}% di vita, anche a quello che hai già.`, icona: 'scudo', truppe: ['bigonzo'] },
};
export const UNICHE: Record<string, Voce> = {
  carraiola: { nome: () => tr`I due leoni`, testo: () => tr`Puoi tenere due Leoni rampanti invece di uno.`, icona: 'due', truppe: ['leone', 'leone'] },
  casenove: { nome: () => tr`La Torretta`, testo: () => tr`Puoi costruire le Torrette a ${UNITA.torretta.costo} €: tirano come il Castello, ma piano. Una per territorio, ${CANTINA.torrette} in tutto.`, icona: 'pietra', truppe: ['torretta'] },
  castagno: { nome: () => tr`Schegge di vetro`, testo: () => tr`I Pischelli che tirano da lontano prendono anche un secondo nemico, col ${pc(CANTINA.schegge)}% dei danni.`, icona: 'schegge', truppe: ['festaiolo', 'festaiolo'] },
  centro: { nome: () => tr`Squadriglia Piccioni`, testo: () => tr`Puoi reclutare fino a ${CANTINA.piccioni} Piccioni, a ${UNITA.piccione.costo} € l'uno: volano oltre un territorio, anche insieme all'Aquila.`, icona: 'piuma', truppe: ['piccione', 'aquila'] },
  montevirginio: { nome: () => tr`Grembiuli di cuoio`, testo: () => tr`I Contadini subiscono il ${pc(CANTINA.scorza)}% di danni in meno da chi tira.`, icona: 'scudo', truppe: ['contadino', 'contadino'] },
  stigliano: { nome: () => tr`Fango caldo`, testo: () => tr`Dopo ogni mischia chi resta in piedi recupera il ${pc(CANTINA.fango)}% della vita.`, icona: 'fango', truppe: ['spruzzatore', 'contadino'] },
};
/** Il nome di una miglioria già comprata, dal suo codice. */
export const nomeMig = (k: string) => (UNICHE[k] ?? COMUNI[k as 'b66']).nome();
