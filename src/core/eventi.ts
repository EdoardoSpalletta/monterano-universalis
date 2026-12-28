import { CONTRADE, REGOLE, UNITA } from './dati.ts';
import { tr } from '../lingue/testi.ts';
import { caso, miei, scegli, T, type Partita } from './gioco.ts';
export type EventoId = 'provaccia' | 'corsa' | 'riarto' | 'birra' | 'attrezzi' | 'orgoglio' | 'zanzare' | 'consiglio' | 'fl3' | 'gita' | 'cinghiali' | 'nonna' | 'tombola' | 'set' | 'parcheggio' | 'bando';
interface Evento { nome: string; testo: string; effetto?: (g: Partita) => void }
const ognuno = (g: Partita, f: (p: number) => void) => g.gioc.forEach((x, p) => { if (!x.fuori) f(p); });
export const EVENTI: Record<EventoId, Evento> = {
  provaccia: { nome: 'Provaccia', testo: 'Si prova di notte: Bigonzo a ' + REGOLE.bigonzoProvaccia + ' €. Chi ne ha uno corre e segna il tempo per gli accoppiamenti.' },
  corsa: { nome: 'Corsa del Bigonzo', testo: 'Paese in festa: attaccano solo i Bigonzi, e colpiscono due nemici a round.' },
  riarto: { nome: 'Riarto dei Butteri', testo: 'Tutti a cavallo: Butteri a 25 €.' },
  birra: { nome: 'Festa della birra', testo: 'Festaioli a 25 €, ma un tiro su dieci finisce sugli amici.' },
  attrezzi: { nome: 'Fiera degli attrezzi', testo: 'Forconi in saldo: Contadini a 25 €.' },
  orgoglio: { nome: 'Orgoglio di contrada', testo: 'Unità speciale a 80 €, solo per questo turno.' },
  zanzare: { nome: 'Zanzare dal lago', testo: 'Nessuno ha dormito: tutte le unità perdono 2 punti vita.', effetto: g => { for (const t of g.terr) for (const u of t.u) u.h = Math.max(1, u.h - 2); } },
  consiglio: { nome: 'Consiglio comunale fiume', testo: 'Si discute ancora il punto uno. Niente nuove sagre per questo turno.' },
  fl3: { nome: 'Guasto sulla FL3', testo: 'Treni fermi, tanto per cambiare: si recluta solo nel territorio di casa.' },
  gita: { nome: 'Romani in gita', testo: 'Parcheggiano ovunque ma mangiano: +30 € alle sagre incassate ora.' },
  cinghiali: { nome: 'Invasione di cinghiali', testo: 'Ogni contrada paga 10 € di danni per territorio agricolo. Chi ha un Buttero sul posto invece ne guadagna 20.', effetto: g => ognuno(g, p => { for (const i of miei(g, p)) if (g.terr[i].tipo === 'agricolo') g.gioc[p].euro = Math.max(0, g.gioc[p].euro + (g.terr[i].u.some(u => u.t === 'buttero') ? 20 : -10)); }) },
  nonna: { nome: 'La nonna ha cucinato troppo', testo: 'Nessuno si alza da tavola senza il bis: tutte le unità tornano a vita piena.', effetto: g => { for (const t of g.terr) for (const u of t.u) u.h = UNITA[u.t].vita; } },
  tombola: { nome: 'Tombola parrocchiale', testo: 'Una contrada fa cinquina e incassa 60 €.', effetto: g => { const v = g.gioc.map((x, p) => (x.fuori ? -1 : p)).filter(p => p >= 0), p = scegli(g, v); g.gioc[p].euro += 60; g.cronaca.push({ t: g.turno, x: tr`Cinquina di ${CONTRADE[p].nome}: +60 €.`, p }); } },
  set: { nome: 'Troupe alle Rovine', testo: 'Girano un film in costume: 80 € a chi tiene le Rovine di Monterano.', effetto: g => { const p = g.terr[T('Rovine di Monterano')].di; if (p >= 0) g.gioc[p].euro += 80; } },
  parcheggio: { nome: 'Strisce blu a sorpresa', testo: 'Multe per tutti: +20 € per ogni territorio commerciale.', effetto: g => ognuno(g, p => { g.gioc[p].euro += 20 * miei(g, p).filter(i => g.terr[i].tipo === 'commerciale').length; }) },
  bando: { nome: 'Bando regionale', testo: 'Domanda in triplice copia. Metà delle contrade riceve 40 €, le altre hanno sbagliato il modulo.', effetto: g => ognuno(g, p => { if (caso(g) < .5) g.gioc[p].euro += 40; }) },
};
export const eventiCasuali = (Object.keys(EVENTI) as EventoId[]).filter(e => e !== 'provaccia' && e !== 'corsa');
