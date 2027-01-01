// PROTOTIPO: le migliorie della Cantina. Tre livelli, uno alla volta; ai primi due si sceglie tra due, il terzo è della contrada. Spente finché la partita non ha cantina: true.
export type MigliorieId = 'b66' | 'forconi' | 'aero' | 'corazza' | 'unica';
export const CANTINA = {
  livelli: [['b66', 'forconi'], ['aero', 'corazza'], ['unica']] as MigliorieId[][], turni: [3, 6, 10], costi: [80, 120, 150],
  /** Pischelli: danno in più tirando da lontano. */ b66: .45, /** Contadini: attacco in più. */ forconi: .12, /** Bigonzo: vita in più. */ corazza: .1,
  /** Bigonzo aerodinamico: vero se può attaccare tutte e due le volte. */ aeroDoppio: true,
  /** Castagno: quanto arriva al secondo nemico. */ schegge: .5, /** Montevirginio: danno da lontano in meno ai Contadini. */ scorza: .6, /** Stigliano: vita che torna dopo una mischia. */ fango: .2, /** Carraiola: per quanti round il nemico sta zitto. */ ruggito: 2, /** Carraiola: quanti Leoni rampanti si possono tenere. */ leoni: 2, /** Casenove: quante Torrette in tutto, e quanto fa male il loro tiro. */ torrette: 2, /** Centro: quanti Piccioni in tutto, e quanto resta dei loro danni in difesa. */ piccioni: 3, piccioneDifesa: .5, tiroTorretta: 5,
};
export const livelloDi = (m: MigliorieId) => CANTINA.livelli.findIndex(l => l.includes(m));
