import { CONTRADE, REGOLE, UNITA } from './dati.ts';
import { tr } from '../lingue/testi.ts';
import { bigonzo, caso, miei, nuova, scegli, T, type Partita } from './gioco.ts'; import { posti, vitaDi } from './battaglia.ts';
export type EventoId = 'provaccia' | 'corsa' | 'riarto' | 'birra' | 'attrezzi' | 'orgoglio' | 'zanzare' | 'consiglio' | 'fl3' | 'gita' | 'cinghiali' | 'nonna' | 'tombola' | 'set' | 'parcheggio' | 'bando' | 'sensounico' | 'cacciarella' | 'pizzeria' | 'cantine' | 'autovelox' | 'comitato' | 'forestieri';
/** Una delle due risposte di un evento con scelta. puo: falso se non se la può permettere. fai: applica e racconta com'è andata. ia: se il computer la preferisce. */
export interface Scelta { testo: string; /** Quando il testo dipende da chi legge. */ dice?: (g: Partita, p: number) => string; puo?: (g: Partita, p: number) => boolean; fai: (g: Partita, p: number) => string; ia?: (g: Partita, p: number) => boolean }
interface Evento { nome: string; testo: string; effetto?: (g: Partita) => void; /** Quello che cambia da una volta all'altra. */ dettaglio?: (g: Partita) => string; scelte?: [Scelta, Scelta] }
const paga = (g: Partita, p: number, n: number) => { const q = Math.min(n, g.gioc[p].euro); g.gioc[p].euro -= q; return q; }, casaDi = (p: number) => T(CONTRADE[p].casa);
const ognuno = (g: Partita, f: (p: number) => void) => g.gioc.forEach((x, p) => { if (!x.fuori) f(p); });
export const EVENTI: Record<EventoId, Evento> = {
  provaccia: { nome: 'Provaccia', testo: 'Si prova di notte: Bigonzo a ' + REGOLE.bigonzoProvaccia + ' €. Chi ne ha uno a fine turno lo fa correre, e il tempo decide gli accoppiamenti della Corsa. Senza Bigonzo si guarda e basta.' },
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
  nonna: { nome: 'La nonna ha cucinato troppo', testo: 'Nessuno si alza da tavola senza il bis: tutte le unità tornano a vita piena.', effetto: g => { for (const t of g.terr) for (const u of t.u) u.h = vitaDi(u); } },
  tombola: { nome: 'Tombola parrocchiale', testo: 'Una contrada fa cinquina e incassa 60 €.', effetto: g => { const v = g.gioc.map((x, p) => (x.fuori ? -1 : p)).filter(p => p >= 0), p = scegli(g, v); g.gioc[p].euro += 60; g.cronaca.push({ t: g.turno, x: tr`Cinquina di ${CONTRADE[p].nome}: +60 €.`, p }); } },
  set: { nome: 'Troupe alle Rovine', testo: 'Girano un film in costume: 80 € a chi tiene le Rovine di Monterano.', effetto: g => { const p = g.terr[T('Rovine di Monterano')].di; if (p >= 0) g.gioc[p].euro += 80; } },
  parcheggio: { nome: 'Strisce blu a sorpresa', testo: 'Multe per tutti: +20 € per ogni territorio commerciale.', effetto: g => ognuno(g, p => { g.gioc[p].euro += 20 * miei(g, p).filter(i => g.terr[i].tipo === 'commerciale').length; }) },
  bando: { nome: 'Bando regionale', testo: 'Domanda in triplice copia. Metà delle contrade riceve 40 €, le altre hanno sbagliato il modulo.', effetto: g => ognuno(g, p => { if (caso(g) < .5) g.gioc[p].euro += 40; }) },
  sensounico: { nome: 'Nuovo senso unico', testo: 'Ordinanza del sindaco: per questo turno in una direzione non si passa, nemmeno per attaccare.', effetto: g => { g.verso = caso(g) * 4 | 0; }, dettaglio: g => [tr`Vietato andare verso nord.`, tr`Vietato andare verso est.`, tr`Vietato andare verso sud.`, tr`Vietato andare verso ovest.`][g.verso ?? 0] },
  cacciarella: { nome: 'Cacciarella', testo: 'Battuta al cinghiale: ogni branco perde fino a 2 cinghiali. Chi conquista una terra selvaggia in questo turno prende ' + REGOLE.cacciarella + ' €.', effetto: g => { for (const t of g.terr) if (t.di < 0) for (let k = 0; k < 2 && t.u.length > 1; k++) { const i = t.u.findIndex(u => u.t === 'cinghiale'); if (i >= 0) t.u.splice(i, 1); } } },
  pizzeria: { nome: 'In fila in pizzeria', testo: 'Sabato sera, un\'ora e mezza di attesa. In ogni territorio con almeno 2 truppe una resta in fila e non si muove, però mangia: torna a vita piena.', effetto: g => { for (const t of g.terr) { const l = t.di >= 0 && t.u.length > 1 ? t.u.filter(u => u.t !== 'castello') : []; if (l.length) { const u = scegli(g, l); u.ferma = Math.max(u.ferma, 1); u.h = vitaDi(u); } } } },
  cantine: { nome: 'Cantine aperte', testo: 'Osti a ' + REGOLE.osteCantine + ' €. E per questo turno versano senza misura: le loro cure non hanno il limite dei ' + REGOLE.osteMax + ' punti.' },
  forestieri: { nome: 'Arrivano i forestieri', testo: 'Quattro portatori da fuori, i più veloci in circolazione. I nostri hanno il fiatone solo a guardarli.', scelte: [
    { testo: '', dice: (g, p) => { const b = bigonzo(g, p); return b?.liv ? tr`Il tuo Bigonzo ha già i portatori forestieri` : b ? tr`Ingaggiali per ${REGOLE.forestieri} €: il tuo Bigonzo guarisce e diventa più forte del ${REGOLE.gradoBigonzo * 100}%` : tr`Ingaggiali per ${REGOLE.forestieriNuovo} €: arriva a casa tua un Bigonzo già più forte del ${REGOLE.gradoBigonzo * 100}%`; },
      puo: (g, p) => { const b = bigonzo(g, p), e = g.gioc[p].euro, t = g.terr[casaDi(p)]; return b ? !b.liv && e >= REGOLE.forestieri : e >= REGOLE.forestieriNuovo && t.di === p && posti(t.u) + UNITA.bigonzo.posti <= REGOLE.postiMax; },
      ia: (g, p) => g.gioc[p].euro >= (bigonzo(g, p) ? REGOLE.forestieri + 60 : REGOLE.forestieriNuovo),
      fai: (g, p) => { let b = bigonzo(g, p); if (b) { paga(g, p, REGOLE.forestieri); b.liv = 1; b.h = vitaDi(b); return tr`Il tuo Bigonzo vola. I vecchi portatori guardano dal bar.`; } paga(g, p, REGOLE.forestieriNuovo); b = nuova(g, 'bigonzo'); b.liv = 1; b.h = vitaDi(b); b.mossa = true; g.terr[casaDi(p)].u.push(b); return tr`Il Bigonzo dei forestieri è a casa tua. Vanno così forte che il bambino chiede di scendere.`; } },
    { testo: 'No, grazie: ci teniamo i nostri, col fiatone', fai: () => tr`Se ne vanno al paese accanto. Speriamo bene.` }] },
  autovelox: { nome: 'Autovelox sulla Braccianese', testo: 'È arrivata la multa: il Bigonzo andava a 71 dove il limite è 50. Il ragazzino dice che non era lui.', scelte: [
    { testo: 'Paghi subito: 40 €', fai: (g, p) => tr`Pagati ${paga(g, p, 40)} €. Almeno dormi tranquillo.` },
    { testo: 'Fai ricorso: metà delle volte non paghi niente, l\'altra metà paghi 90 €', ia: g => caso(g) < .5, fai: (g, p) => (caso(g) < .5 ? tr`Ricorso accolto: la foto era mossa. Non paghi niente.` : tr`Ricorso respinto, e pure le spese: paghi ${paga(g, p, 90)} €.`) }] },
  comitato: { nome: 'Il comitato bussa alla porta', testo: 'Mancano i soldi per i fuochi d\'artificio. Come l\'anno scorso.', scelte: [
    { testo: 'Dai 50 €: due Festaioli si trasferiscono a casa tua', puo: (g, p) => g.gioc[p].euro >= 50 && g.terr[casaDi(p)].di === p && posti(g.terr[casaDi(p)].u) + 2 <= REGOLE.postiMax, ia: (g, p) => g.gioc[p].euro >= 90, fai: (g, p) => { paga(g, p, 50); for (let k = 0; k < 2; k++) g.terr[casaDi(p)].u.push(nuova(g, 'festaiolo')); return tr`Sono arrivati due Festaioli, con le bottiglie.`; } },
    { testo: 'Luci spente e zitti: non paghi, ma le truppe a casa ci restano male e perdono 3 punti vita', fai: (g, p) => { const t = g.terr[casaDi(p)]; if (t.di === p) for (const u of t.u) u.h = Math.max(1, u.h - 3); return tr`Se ne sono andati. Ma ti hanno visto dalla finestra.`; } }] },
};
/** Applica la risposta k di p all'evento con scelta di questo turno. Se non se la può permettere vale l'altra. */
export function rispondi(g: Partita, p: number, k: number): string { const s = g.evento && EVENTI[g.evento].scelte; if (!s) return ''; const c = s[k] ?? s[1]; return (c.puo && !c.puo(g, p) ? s[1 - s.indexOf(c)] : c).fai(g, p); }
export const eventiCasuali = (Object.keys(EVENTI) as EventoId[]).filter(e => e !== 'provaccia' && e !== 'corsa');
