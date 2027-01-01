// Tutti i dati del gioco: unità, contrade, territori. Per cambiare un numero si tocca solo questo file.
export type Tipo = 'commerciale' | 'urbanizzato' | 'agricolo' | 'selvaggio';
export type UnitaId = 'trattore' | 'piccione'
  | 'contadino' | 'buttero' | 'festaiolo' | 'oste' | 'cinghiale' | 'bigonzo'
  | 'leone' | 'castello' | 'torretta' | 'supercastagnaro' | 'orso' | 'aquila' | 'spruzzatore' | 'carro' | 'porcino'
  | 'lillo' | 'umbertino' | 'zampa' | 'verolano' | 'bernini';

export interface DatiUnita {
  nome: string; vita: number; attacco: number; posti: number; costo: number;
  batte?: UnitaId; distanza?: boolean; /** Attacco a caso tra due valori. */ dado?: [number, number]; nota: string;
}
export const UNITA: Record<UnitaId, DatiUnita> = {
  contadino: { nome: 'Contadino', vita: 9, attacco: 3, posti: 1, costo: 45, batte: 'buttero', nota: 'Col forcone fa danno doppio ai Butteri.' },
  buttero: { nome: 'Buttero', vita: 10, attacco: 4, posti: 1, costo: 50, batte: 'festaiolo', nota: 'A cavallo fa danno doppio ai Pischelli.' },
  festaiolo: { nome: 'Pischello', vita: 9, attacco: 3, posti: 1, costo: 70, batte: 'contadino', distanza: true, nota: 'Bottiglie di birra: danno doppio ai Contadini.' },
  oste: { nome: 'Oste', vita: 14, attacco: 1, posti: 1, costo: 60, nota: 'Ai compagni nel suo territorio dà il 25% di vita in più a inizio turno. Dopo una mischia offre un giro: altro 25% a chi è rimasto in piedi. In battaglia sta in seconda fila e viene colpito la metà delle volte. Al massimo 5 punti vita per volta. Non cura gli Osti, e due non si sommano.' },
  piccione: { nome: 'Piccione', vita: 7, attacco: 2, posti: 1, costo: 50, nota: 'Vola oltre un territorio, da solo, con altri Piccioni o insieme all\'Aquila. In difesa fa metà danni. Al massimo tre.' },
  trattore: { nome: 'Trattore', vita: 20, attacco: 2, posti: 2, costo: 110, nota: 'Spiana le trincee: contro chi è trincerato, la Torretta e il Castello fa danni per 4 e ignora la trincea. Attacca solo insieme a qualcuno che mena. In difesa fa metà danni e ne subisce il 50% in più. Dal turno 5, al massimo due per contrada.' },
  cinghiale: { nome: 'Cinghiale', vita: 10, attacco: 4, posti: 1, costo: 0, nota: 'Difende le terre selvagge.' },
  bigonzo: { nome: 'Bigonzo', vita: 80, attacco: 16, posti: 4, costo: 360, nota: 'Quattro portatori lanciati di corsa. I colpi da lontano gli fanno il 25% in meno. Uno solo per contrada.' },
  leone: { nome: 'Leone rampante', vita: 24, attacco: 5, posti: 2, costo: 120, nota: 'Ruggito: al primo round il nemico non colpisce.' },
  torretta: { nome: 'Torretta', vita: 36, attacco: 4, posti: 1, costo: 50, nota: 'Non si muove. A inizio turno tira a un territorio confinante: 5 danni a una truppa a caso. Al massimo una per territorio e due in tutto.' },
  castello: { nome: 'Il Castello', vita: 65, attacco: 7, posti: 4, costo: 120, nota: 'Non si muove. A inizio turno tira a un territorio confinante: 7 danni a una truppa a caso. Sceglie il rivale con più truppe; se non ce ne sono, i neutrali.' },
  supercastagnaro: { nome: 'Caldarrostaro', vita: 20, attacco: 3, posti: 2, costo: 140, distanza: true, nota: 'Castagne roventi: due tiri a round.' },
  orso: { nome: "L'Orso", vita: 36, attacco: 5, posti: 2, costo: 120, nota: 'Sotto metà vita attacca il 60% più forte.' },
  aquila: { nome: "L'Aquila", vita: 26, attacco: 5, posti: 2, costo: 120, nota: 'Vola oltre un territorio. Primi 2 round: attacco +50%. Contro chi tira da lontano: danni +50%, e ne subisce il 25% in meno.' },
  spruzzatore: { nome: 'Bagnino delle Terme', vita: 28, attacco: 5, posti: 2, costo: 120, distanza: true, nota: 'Contro chi tira da lontano: danno doppio, e ne subisce metà.' },
  carro: { nome: 'Carro dei buoi cornuti', vita: 30, attacco: 5, posti: 2, costo: 120, nota: 'Carica: danni per 2,5 al primo round.' },
  porcino: { nome: 'Porcino Gigante', vita: 34, attacco: 4, posti: 2, costo: 120, nota: 'Spore: un colpo nemico su quattro va a vuoto, e chi sopravvive resta fermo.' },
  bernini: { nome: 'Leone del Bernini', vita: 70, attacco: 9, posti: 3, costo: 400, nota: 'Di pietra: i colpi da lontano gli fanno metà danno. A ogni round colpisce due nemici.' },
  lillo: { nome: 'Lello, il castigaillusi', vita: 38, attacco: 10, posti: 2, costo: 0, nota: 'Balestra: un colpo più forte del 50% prima della battaglia, poi si butta in mischia.' },
  umbertino: { nome: 'Umbertìde, esperto enologo', vita: 26, attacco: 8, dado: [3, 12], posti: 1, costo: 0, nota: 'Schiva un colpo su due, picchia a caso. Dopo la battaglia ha i postumi.' },
  zampa: { nome: 'Zi Zampa, ugola di cantina', vita: 24, attacco: 3, posti: 1, costo: 0, nota: 'Finché canta, tutti i suoi compagni fanno il 35% di danni in più.' },
  verolano: { nome: 'Il Verolano, tagliaboschi', vita: 40, attacco: 8, posti: 2, costo: 0, nota: 'Nelle terre selvagge fa danni doppi e non perde il turno quando ci entra.' },
};
export const BASE: UnitaId[] = ['contadino', 'buttero', 'festaiolo'];
/** Quelle che tutti possono comprare quando vogliono. L'Oste sta fuori da BASE: non fa parte del triangolo e non arriva gratis. */
export const TRUPPE: UnitaId[] = [...BASE, 'oste'];
export const EROI: UnitaId[] = ['lillo', 'umbertino', 'zampa', 'verolano'];
/** Attacco da mostrare: un numero, o due se è a caso. */
export const attaccoDi = (t: UnitaId) => UNITA[t].dado?.join('-') ?? String(UNITA[t].attacco);

export interface Contrada {
  id: string; nome: string; colori: [string, string]; speciale: UnitaId; sagra: string;
  /** Con la preposizione: L'oste della Carraiola. */ di: string;
  bonus: string; effettoSagra: string; casa: string; altri: string[];
  /** Cassa di contrada: euro fissi a ogni turno, tarati col simulatore. */
  cassa: number;
  /** La cassa nelle modalità senza limite di turni. */
  lunga: { totale: number; dominio: number };
  /** Partenza, tarata col simulatore (npm run sim). */
  euro: number; truppe: number; truppeAltri: number;
}
export const CONTRADE: Contrada[] = [
  { id: 'carraiola', nome: 'Carraiola', di: 'della Carraiola', colori: ['#1f8a4c', '#111111'], speciale: 'leone', sagra: 'Sagra del cinghiale', bonus: 'Attacco +10%', effettoSagra: 'un Contadino gratis', casa: 'Carraiola', altri: ['Crete', 'Giglio'], cassa: 148, lunga: { totale: 118, dominio: 125 }, euro: 150, truppe: 5, truppeAltri: 2 },
  { id: 'casenove', nome: 'Casenove', di: 'delle Casenove', colori: ['#6fc3ea', '#ffffff'], speciale: 'castello', sagra: 'Sagra delle fettuccine', bonus: 'Difesa +10%', effettoSagra: '+20 € di incasso', casa: 'Marioni', altri: ['Ghetto', 'Campo Sportivo', 'Fornaci', 'Casale Palombara'], cassa: 163, lunga: { totale: 96, dominio: 118 }, euro: 150, truppe: 5, truppeAltri: 2 },
  { id: 'castagno', nome: 'Castagno', di: 'del Castagno', colori: ['#ffc61a', '#c8202c'], speciale: 'supercastagnaro', sagra: 'Sagra degli gnocchi', bonus: 'Pischelli a -10 €', effettoSagra: 'le truppe del posto tornano a vita piena', casa: 'Castagno', altri: ['Frantoio Comunale'], cassa: 211, lunga: { totale: 212, dominio: 206 }, euro: 150, truppe: 5, truppeAltri: 2 },
  { id: 'centro', nome: 'Centro', di: 'del Centro', colori: ['#23201f', '#d3202c'], speciale: 'aquila', sagra: 'Sagra delle pappardelle', bonus: 'Si sposta di due territori tra i suoi', effettoSagra: 'la cucina riapre un turno prima', casa: 'Corso della Repubblica', altri: ['Piazza del Campo', 'I Bravi', 'Monte Cavallo'], cassa: 180, lunga: { totale: 118, dominio: 76 }, euro: 150, truppe: 5, truppeAltri: 2 },
  { id: 'montevirginio', nome: 'Montevirginio', di: 'del Montevirginio', colori: ['#ffffff', '#d3202c'], speciale: 'orso', sagra: 'Sagra della ciccia', bonus: 'Contadini a -10 €', effettoSagra: 'attacco +10% nel turno in cui incassi', casa: 'Montevirginio', altri: ['La Piana', 'Casalini'], cassa: 14, lunga: { totale: 10, dominio: 12 }, euro: 100, truppe: 4, truppeAltri: 1 },
  { id: 'stigliano', nome: 'Stigliano', di: 'di Stigliano', colori: ['#c8202c', '#1f8a4c'], speciale: 'spruzzatore', sagra: 'Sagra dei lombrichelli', bonus: 'Alle terme si guarisce il doppio', effettoSagra: 'mentre si cucina la difesa non cala', casa: 'Stigliano', altri: ['Prati Lunghi', 'Madonnella'], cassa: 69, lunga: { totale: 106, dominio: 142 }, euro: 150, truppe: 5, truppeAltri: 2 },
];

export interface Territorio {
  nome: string; comune: 'canale' | 'manziana' | 'oriolo'; tipo: Tipo;
  speciale?: 'rovine' | 'caldara' | 'altieri'; guardia?: UnitaId; /** Truppe libere che lo difendono all'inizio, se non sono le solite 3. */ presidio?: number;
}
/** Forme e confini stanno in caselle.json. I nuovi territori vanno in fondo: le partite salvate usano l'ordine. */
export const TERRITORI: Territorio[] = [
  { nome: 'Carraiola', comune: 'canale', tipo: 'urbanizzato' },
  { nome: 'Marioni', comune: 'canale', tipo: 'urbanizzato' },
  { nome: 'Castagno', comune: 'canale', tipo: 'urbanizzato' },
  { nome: 'Corso della Repubblica', comune: 'canale', tipo: 'commerciale' },
  { nome: 'Montevirginio', comune: 'canale', tipo: 'commerciale' },
  { nome: 'Stigliano', comune: 'canale', tipo: 'agricolo' },
  { nome: 'La Piana', comune: 'canale', tipo: 'agricolo' },
  { nome: 'Rovine di Monterano', comune: 'canale', tipo: 'selvaggio', speciale: 'rovine', guardia: 'bernini' },
  { nome: 'Manziana Centro', comune: 'manziana', tipo: 'commerciale', guardia: 'carro' },
  { nome: 'Quadroni', comune: 'manziana', tipo: 'urbanizzato' },
  { nome: 'Macchia Grande', comune: 'manziana', tipo: 'selvaggio' },
  { nome: 'Caldara', comune: 'manziana', tipo: 'selvaggio', speciale: 'caldara' },
  { nome: 'Palazzo Altieri', comune: 'oriolo', tipo: 'commerciale', speciale: 'altieri', guardia: 'porcino' },
  { nome: 'La Mola', comune: 'oriolo', tipo: 'agricolo' },
  { nome: 'Monte Raschio', comune: 'oriolo', tipo: 'selvaggio' },
  { nome: 'Valle del Mignone', comune: 'canale', tipo: 'selvaggio' },
  { nome: 'Solfatara', comune: 'canale', tipo: 'selvaggio' },
  { nome: 'Monte Angiano', comune: 'canale', tipo: 'selvaggio' },
  { nome: 'Monte Calvario', comune: 'canale', tipo: 'selvaggio' },
  { nome: 'La Poledrara', comune: 'canale', tipo: 'selvaggio' },
  { nome: 'Poggiaccio', comune: 'manziana', tipo: 'selvaggio' },
  { nome: 'Ghetto', comune: 'canale', tipo: 'urbanizzato' },
  { nome: 'Piazza del Campo', comune: 'canale', tipo: 'urbanizzato' },
  { nome: 'Prati Lunghi', comune: 'canale', tipo: 'agricolo' },
  { nome: 'I Bravi', comune: 'canale', tipo: 'urbanizzato' },
  { nome: 'Campo Sportivo', comune: 'canale', tipo: 'agricolo' },
  { nome: 'Fornaci', comune: 'canale', tipo: 'urbanizzato' },
  { nome: 'Crete', comune: 'canale', tipo: 'agricolo' },
  { nome: 'Giglio', comune: 'canale', tipo: 'urbanizzato' },
  { nome: 'Frantoio Comunale', comune: 'canale', tipo: 'agricolo' },
  { nome: 'Eremo', comune: 'canale', tipo: 'selvaggio' },
  { nome: "Laghetto dell'Americana", comune: 'manziana', tipo: 'selvaggio' },
  { nome: 'Le Olmate', comune: 'oriolo', tipo: 'agricolo', presidio: 5 },
  { nome: 'Il Convento', comune: 'oriolo', tipo: 'urbanizzato', presidio: 5 },
  { nome: 'Il Vicinato', comune: 'manziana', tipo: 'urbanizzato' },
  { nome: 'Madonnella', comune: 'canale', tipo: 'agricolo' },
  { nome: 'Casale Palombara', comune: 'canale', tipo: 'agricolo' },
  { nome: 'Monte Cavallo', comune: 'canale', tipo: 'urbanizzato' },
  { nome: 'Casalini', comune: 'canale', tipo: 'agricolo' },
];
export const RENDITA: Record<Tipo, number> = { commerciale: 40, urbanizzato: 30, agricolo: 20, selvaggio: 0 };
export const REGOLE = {
  /** Guarigione a inizio turno, in parte della vita massima. A Stigliano il doppio. */
  cura: .25,
  /** Quanto aggiunge l'Oste: a inizio turno e, col giro, dopo una mischia. */
  osteTurno: .25, osteGiro: .25, /** Punti vita al massimo per ogni cura: senza, un Bigonzo con l'Oste al sicuro dietro non cade più. */ osteMax: 5, osteCantine: 30, cacciarella: 40, cacciarellaDanni: .5, nonna: 10, /** Quanta vita perde il Bigonzo quando si fa male un portatore. */ infortunio: 30, /** Autovelox: multa subito, o il doppio se il ricorso va male. */ multa: 50, multaRicorso: 100, /** Comitato: quanto chiede e quanto ci restano male le truppe di casa. */ comitato: 100, comitatoNo: 2, renditaRovine: 50, renditaAltieri: 20, nienteOfferta: .2,
  /** Mira: quante volte più spesso si colpisce chi si batte meglio. retrovia: quanto spesso si colpisce l'Oste finché ha qualcuno davanti. */
  mira: 3, retrovia: .5,
  /** Esperti: dopo esperienza battaglie sopravvissute una truppa base può salire di grado, una volta, per una parte del suo prezzo. grado: quanto guadagna in vita e attacco. */
  esperienza: 2, grado: .15, promozione: .5,
  /** Il Bigonzo coi portatori forestieri: quanto guadagna, e quanto costano col Bigonzo o senza. */
  gradoBigonzo: .25, forestieri: 150, forestieriNuovo: 500,
  /** Il computer lo mette solo dove ci sono almeno osteEsercito truppe, o un'unità speciale con osteScorta compagni. osteIA: quanto spesso. */
  osteEsercito: 5, osteScorta: 2, osteIA: .6,
  /** Ogni quanti turni ruggisce il Leone delle Rovine. */ ruggito: 4, turni: 20, postiMax: 10, colonizza: 60, sagraCosto: 40, sagraIncasso: 100, sagraRiposo: 4,
  /** Quanto resta dell'attacco di chi difende un posto in sagra. */ sagraDifesa: .8, sagraRubata: 50, turniRitornoCinghiali: 3, provaccia: 8, corteo: 9, corsa: 10, caratello: 11, /** Quanto rende ogni tipo di truppa che sfila al corteo. */ figurante: 10, premioCaratello: 50, offertaMin: 100, premioCorsa: 100, difesaCasa: 1.6, vittoGratis: 12, vittoPosto: 6, finePatto: 5, pedaggio: 10,
  /** Tiro: quante scariche spara da casa sua chi combatte a distanza. Entra solo la mischia, a meno che il territorio non sia già vuoto. */
  /** Trattore: danni contro chi è trincerato, danni quando difende, danni subiti quando difende, quanti se ne possono tenere e da che turno. */ trattoreMuro: 4, trattoreDifesa: .5, trattoreFragile: 1.5, trattori: 2, trattoreDa: 5,
  /** Accerchiamento: da quanti territori propri attorno al bersaglio, e quanto danno in più. */ accerchia: 4, accerchiaBonus: .2,
  scariche: 1, scudoBigonzo: .25, colpoLillo: 1.5, aquilaTiro: 1.5, scudoAquila: .25, pietra: .5, canto: 1.35, boscoVerolano: 2, turniDominio: 2, bottino: 60, slancioPasso: .05, slancioMax: 1, slancioDominio: .25,
  /** Trincea: chi resta fermo subisce meno danni in difesa, un gradino in più a ogni turno. */
  trinceaPasso: .2, trinceaMax: 3, tiroCastello: 7, bigonzoProvaccia: 220, sogliaIA: .65, attesaLeone: 5, sogliaStanca: .4, /** Da questo turno il computer si butta anche contro pronostico, sennò una fortezza può tenere in piedi la partita per sempre. */ assaltoFinale: 60, sogliaAssalto: .05, guardieIA: .5, guardieCasa: 4, tuttiIA: .1,
};
