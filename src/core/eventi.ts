import { CONTRADE, REGOLE, TERRITORI, UNITA } from './dati.ts';
import { tr } from '../lingue/testi.ts';
import { bigonzo, caso, miei, nuova, scegli, T, VICINI, type Partita } from './gioco.ts'; import { posti, vitaDi } from './battaglia.ts';
export type EventoId = 'provaccia' | 'corteo' | 'corsa' | 'caratello' | 'riarto' | 'birra' | 'attrezzi' | 'orgoglio' | 'zanzare' | 'consiglio' | 'fl3' | 'gita' | 'cinghiali' | 'nonna' | 'tombola' | 'set' | 'parcheggio' | 'bando' | 'sensounico' | 'cacciarella' | 'pizzeria' | 'cantine' | 'autovelox' | 'comitato' | 'forestieri';
/** Una delle due risposte di un evento con scelta. puo: falso se non se la può permettere. fai: applica e racconta com'è andata. ia: se il computer la preferisce. */
export interface Scelta { testo: string; /** Quando il testo dipende da chi legge. */ dice?: (g: Partita, p: number) => string; puo?: (g: Partita, p: number) => boolean; fai: (g: Partita, p: number) => string; ia?: (g: Partita, p: number) => boolean }
interface Evento { nome: string; testo: string; effetto?: (g: Partita) => void; /** Quello che cambia da una volta all'altra. */ dettaglio?: (g: Partita) => string; /** Quello che riguarda solo chi legge: nelle notizie non va. */ mio?: (g: Partita) => string; scelte?: [Scelta, Scelta] }
const paga = (g: Partita, p: number, n: number) => { const q = Math.min(n, g.gioc[p].euro); g.gioc[p].euro -= q; return q; }, casaDi = (p: number) => T(CONTRADE[p].casa);
const ognuno = (g: Partita, f: (p: number) => void) => g.gioc.forEach((x, p) => { if (!x.fuori) f(p); });
/** Le strade dove può nascere un senso unico: almeno un lato in paese, e nessun cartello già messo tra i due. */
const stradeLibere = (g: Partita) => VICINI.flatMap((l, a) => l.map(b => [a, b] as [number, number])).filter(([a, b]) => [a, b].some(i => g.terr[i].tipo === 'commerciale' || g.terr[i].tipo === 'urbanizzato') && !g.sensi?.some(s => s.includes(a) && s.includes(b)));
const costumi = (g: Partita, p: number) => new Set(miei(g, p).flatMap(i => g.terr[i].u.map(u => u.t))).size;
export const EVENTI: Record<EventoId, Evento> = {
  provaccia: { nome: 'Provaccia', testo: 'Le contrade si preparano, Bigonzo in offerta a ' + REGOLE.bigonzoProvaccia + ' €. A fine turno si corre, e il tempo decide gli accoppiamenti della gara. Senza Bigonzo si guarda e basta.' },
  corsa: { nome: 'Corsa del Bigonzo', testo: 'Il paese è in festa: attaccano solo i Bigonzi, e colpiscono due nemici a round.' },
  corteo: { nome: 'Corteo storico', testo: 'Trecento figuranti in costume e tamburi fino a sera. Ogni contrada guadagna ' + REGOLE.figurante + ' € per ogni tipo diverso di truppa che fa sfilare.', effetto: g => ognuno(g, p => { g.gioc[p].euro += costumi(g, p) * REGOLE.figurante; }), mio: g => tr`Tu ne hai ${costumi(g, g.io)}: +${costumi(g, g.io) * REGOLE.figurante} €.` },
  caratello: { nome: 'Corsa del Caratello', testo: 'È la Corsa dei piccoli: la barella è più leggera e la portano quattro bambini del paese. Corrono tutte le contrade, a coppie. Chi vince la sfida guadagna ' + REGOLE.premioCaratello + ' €.', effetto: g => { const l = g.gioc.map((x, p) => ({ p, k: caso(g), via: !x.fuori })).filter(x => x.via).sort((a, b) => a.k - b.k).map(x => x.p); g.coppie = []; for (let i = 0; i < l.length; i += 2) g.coppie.push(l.slice(i, i + 2)); } },
  riarto: { nome: 'Riarto dei Butteri', testo: 'Tutti a cavallo: Butteri a 25 €.' },
  birra: { nome: 'Sagra della birra', testo: 'Pischelli a 30 €, ma un tiro su dieci finisce sugli amici.' },
  attrezzi: { nome: 'Sconti da Martelli', testo: 'Attrezzi in saldo: Contadini a 25 €.' },
  orgoglio: { nome: 'Orgoglio di contrada', testo: 'Unità speciale a 80 €, solo per questo turno!' },
  zanzare: { nome: 'Zanzare dal lago', testo: 'Nessuno ha dormito: tutte le unità perdono 2 punti vita.', effetto: g => { for (const t of g.terr) for (const u of t.u) u.h = Math.max(1, u.h - 2); } },
  consiglio: { nome: 'Consiglio comunale fiume', testo: 'Si discute ancora il punto uno. Niente nuove sagre per questo turno.' },
  fl3: { nome: 'Guasto sulla FL3', testo: 'Treni fermi, tanto per cambiare: si recluta solo nel territorio di casa.' },
  gita: { nome: 'Romani in gita', testo: 'Parcheggiano ovunque ma mangiano: +30 € alle sagre incassate ora.' },
  cinghiali: { nome: 'Invasione di cinghiali', testo: 'Ogni contrada paga 10 € di danni per territorio agricolo. Chi ha un Buttero sul posto invece ne guadagna 20.', effetto: g => ognuno(g, p => { for (const i of miei(g, p)) if (g.terr[i].tipo === 'agricolo') g.gioc[p].euro = Math.max(0, g.gioc[p].euro + (g.terr[i].u.some(u => u.t === 'buttero') ? 20 : -10)); }) },
  nonna: { nome: 'Pranzo dalla nonna', testo: 'Nessuno si alza da tavola senza il bis: tutte le unità recuperano ' + REGOLE.nonna + ' punti vita.', effetto: g => { for (const t of g.terr) for (const u of t.u) u.h = Math.min(vitaDi(u), u.h + REGOLE.nonna); } },
  tombola: { nome: 'Tombola parrocchiale', testo: 'Una contrada fa cinquina e incassa 60 €.', effetto: g => { const v = g.gioc.map((x, p) => (x.fuori ? -1 : p)).filter(p => p >= 0), p = scegli(g, v); g.gioc[p].euro += 60; g.cronaca.push({ t: g.turno, x: tr`Cinquina di ${CONTRADE[p].nome}: +60 €.`, p }); } },
  set: { nome: 'Troupe alle Rovine', testo: 'Girano un film in costume: 100 € a chi tiene le Rovine di Monterano.', effetto: g => { const p = g.terr[T('Rovine di Monterano')].di; if (p >= 0) g.gioc[p].euro += 100; } },
  parcheggio: { nome: 'Strisce blu a sorpresa', testo: 'Multe per tutti: +20 € per ogni territorio commerciale.', effetto: g => ognuno(g, p => { g.gioc[p].euro += 20 * miei(g, p).filter(i => g.terr[i].tipo === 'commerciale').length; }) },
  bando: { nome: 'Bando regionale', testo: 'Domanda in triplice copia. Metà delle contrade riceve 50 €, le altre hanno sbagliato il modulo.', effetto: g => ognuno(g, p => { if (caso(g) < .5) g.gioc[p].euro += 50; }) },
  sensounico: { nome: 'Nuovo senso unico', testo: 'Ordinanza del sindaco, valida fino a fine partita.', effetto: g => { const l = stradeLibere(g); if (l.length) (g.sensi ??= []).push(scegli(g, l)); }, dettaglio: g => { const s = g.sensi?.at(-1); return s ? tr`Da ${TERRITORI[s[0]].nome} si va a ${TERRITORI[s[1]].nome}, ma non si torna indietro.` : ''; } },
  cacciarella: { nome: 'Cacciarella', testo: 'Battuta al cinghiale: per questo turno chi attacca i cinghiali fa il ' + REGOLE.cacciarellaDanni * 100 + '% di danni in più. Chi conquista una terra selvaggia prende ' + REGOLE.cacciarella + ' €.' },
  pizzeria: { nome: 'In fila in pizzeria', testo: 'Sabato sera, du\' ore e mezza di attesa. Tutto il paese è in fila: per questo turno nessuno attacca.' },
  cantine: { nome: 'Cantine aperte', testo: 'Osti a ' + REGOLE.osteCantine + ' €. E per questo turno versano senza misura: le loro cure non hanno il limite dei ' + REGOLE.osteMax + ' punti.' },
  forestieri: { nome: 'Assoldare i forestieri', testo: 'Quattro portatori da fuori, i più veloci in circolazione. I nostri hanno il fiatone solo a guardarli.', scelte: [
    { testo: '', dice: (g, p) => { const b = bigonzo(g, p); return b?.liv ? tr`Il tuo Bigonzo ha già i portatori forestieri` : b ? tr`Ingaggiali per ${REGOLE.forestieri} €: il tuo Bigonzo guarisce e diventa più forte del ${REGOLE.gradoBigonzo * 100}%` : tr`Ingaggiali per ${REGOLE.forestieriNuovo} €: arriva a casa tua un Bigonzo già più forte del ${REGOLE.gradoBigonzo * 100}%`; },
      puo: (g, p) => { const b = bigonzo(g, p), e = g.gioc[p].euro, t = g.terr[casaDi(p)]; return b ? !b.liv && e >= REGOLE.forestieri : e >= REGOLE.forestieriNuovo && t.di === p && posti(t.u) + UNITA.bigonzo.posti <= REGOLE.postiMax; },
      ia: (g, p) => g.gioc[p].euro >= (bigonzo(g, p) ? REGOLE.forestieri + 60 : REGOLE.forestieriNuovo),
      fai: (g, p) => { let b = bigonzo(g, p); if (b) { paga(g, p, REGOLE.forestieri); b.liv = 1; b.h = vitaDi(b); return tr`Il tuo Bigonzo vola. I vecchi portatori guardano dal bar.`; } paga(g, p, REGOLE.forestieriNuovo); b = nuova(g, 'bigonzo'); b.liv = 1; b.h = vitaDi(b); b.mossa = true; g.terr[casaDi(p)].u.push(b); return tr`Il Bigonzo dei forestieri è a casa tua. Vanno così forte che il bambino chiede di scendere.`; } },
    { testo: 'No, grazie: ci teniamo i nostri, col fiatone', fai: () => tr`Se ne vanno al paese accanto. Speriamo bene.` }] },
  autovelox: { nome: 'Autovelox sulla Braccianese', testo: 'È arrivata la multa: il Bigonzo andava a 71 dove il limite è 50. Il ragazzino dice che non era lui.', scelte: [
    { testo: 'Paghi subito: ' + REGOLE.multa + ' €', fai: (g, p) => tr`Pagati ${paga(g, p, REGOLE.multa)} €. Almeno dormi tranquillo.` },
    { testo: 'Fai ricorso: metà delle volte non paghi niente, l\'altra metà paghi ' + REGOLE.multaRicorso + ' €', ia: g => caso(g) < .5, fai: (g, p) => (caso(g) < .5 ? tr`Ricorso accolto: la foto era mossa. Non paghi niente.` : tr`Ricorso respinto, e pure le spese: paghi ${paga(g, p, REGOLE.multaRicorso)} €.`) }] },
  comitato: { nome: 'Il comitato bussa alla porta', testo: 'Mancano i soldi per i fuochi d\'artificio. Come l\'anno scorso.', scelte: [
    { testo: 'Dai ' + REGOLE.comitato + ' €: due Pischelli si trasferiscono a casa tua', puo: (g, p) => g.gioc[p].euro >= REGOLE.comitato && g.terr[casaDi(p)].di === p && posti(g.terr[casaDi(p)].u) + 2 <= REGOLE.postiMax, ia: (g, p) => g.gioc[p].euro >= REGOLE.comitato + 40, fai: (g, p) => { paga(g, p, REGOLE.comitato); for (let k = 0; k < 2; k++) g.terr[casaDi(p)].u.push(nuova(g, 'festaiolo')); return tr`Sono arrivati due Pischelli, con le bottiglie.`; } },
    { testo: 'Luci spente e zitti: non paghi, ma le truppe a casa ci restano male e perdono ' + REGOLE.comitatoNo + ' punti vita', fai: (g, p) => { const t = g.terr[casaDi(p)]; if (t.di === p) for (const u of t.u) u.h = Math.max(1, u.h - REGOLE.comitatoNo); return tr`Se ne sono andati. Ma ti hanno visto dalla finestra.`; } }] },
};
/** Come decide il giudice sul ricorso di questo turno. */
export const sentenza = (g: Partita): 'accolto' | 'respinto' => (caso(g) < .5 ? 'accolto' : 'respinto');
/** Applica la risposta k di p all'evento con scelta di questo turno. Se non se la può permettere vale l'altra. */
export function rispondi(g: Partita, p: number, k: number): string { const s = g.evento && EVENTI[g.evento].scelte; if (!s) return ''; const c = s[k] ?? s[1]; return (c.puo && !c.puo(g, p) ? s[1 - s.indexOf(c)] : c).fai(g, p); }
export const eventiCasuali = (Object.keys(EVENTI) as EventoId[]).filter(e => !['provaccia', 'corteo', 'corsa', 'caratello'].includes(e));
