// Le novità, a schede: si vedono una volta sola dopo un aggiornamento, e si riaprono dalle Impostazioni. A ogni versione che lo merita si cambiano DI e le schede.
import { CONTRADE, REGOLE as R, TERRITORI, type UnitaId } from '../core/dati.ts'; import { tr } from '../lingue/testi.ts';
import { finestra } from './finestre.ts'; import { luoghiVeri, quadro } from './quadri.ts'; import { svg } from './sprite.ts'; import { suona } from './suoni.ts'; import MAPPA from './img/mappa.webp';
const DI = '0.3', CHIAVE = 'mu-novita';
/** Vero se chi apre il gioco lo aveva già e non ha ancora visto le novità. Chi lo installa adesso non deve scoprire che cosa è cambiato. Da chiamare una volta, all'avvio. */
export function novitàDaVedere(): boolean {
  try { const vista = localStorage.getItem(CHIAVE), vecchio = Object.keys(localStorage).some(k => /^(mu-|monterano-)/.test(k)) || !!navigator.serviceWorker?.controller; if (vista === DI) return false; localStorage.setItem(CHIAVE, DI); return vista !== null || vecchio; } catch { return false; }
}
const fila = (l: [UnitaId, number, number?][]) => `<div class="palco">${l.map(([t, c, liv]) => svg(t, ...CONTRADE[c].colori, 110, liv)).join('')}</div>`;
interface Scheda { titolo: string; testo: string; figura: string }
const schede = (): Scheda[] => [
  { titolo: tr`La mappa è tutta nuova`, testo: tr`${TERRITORI.length} territori e confini ridisegnati. Arrivano Madonnella, Casale Palombara, Monte Cavallo e Casalini.`, figura: `<img class="quadro" src="${MAPPA}" alt="">` },
  { titolo: tr`I posti sono quelli veri`, testo: tr`La chiesa sul Corso, il castelletto del Ghetto, la Mola con la cascata, la chiesetta della Madonnella. Cercali sulla mappa.`, figura: luoghiVeri() },
  { titolo: tr`Arriva l'Oste`, testo: tr`La quarta truppa per tutti. Picchia col vassoio, ma cura chi gli sta accanto a ogni turno e offre un giro dopo la battaglia.`, figura: fila([['contadino', 0], ['oste', 0], ['buttero', 0]]) },
  { titolo: tr`Truppe esperte`, testo: tr`Dopo ${R.esperienza} battaglie Contadini, Butteri e Pischelli possono salire di grado: ${R.grado * 100}% in più di vita e attacco, e la divisa nuova.`, figura: fila([['contadino', 2, 1], ['buttero', 2, 1], ['festaiolo', 2, 1]]) },
  { titolo: tr`Tutti rifatti da capo`, testo: tr`Truppe, eroi e stemmi hanno disegni nuovi. Il Castello tira ai vicini e lo Spruzzatore è diventato il Bagnino delle Terme.`, figura: fila([['leone', 0], ['castello', 1], ['spruzzatore', 5]]) },
  { titolo: tr`Il Palio dura quattro giorni`, testo: tr`Dopo la Provaccia c'è il Corteo storico, e dopo la Corsa del Bigonzo quella del Caratello: la barella la portano i bambini.`, figura: quadro('caratello', 3) },
  { titolo: tr`Eventi nuovi, tutti disegnati`, testo: tr`Alcuni ti chiedono di scegliere. Quali sono non te lo diciamo: succedono quando meno te lo aspetti.`, figura: quadro('sorpresa', 0) },
  { titolo: tr`Si gioca insieme`, testo: tr`Fino a sei persone, ognuna dal suo telefono, anche da lontano. Uno crea la stanza e manda il codice agli altri.`, figura: fila([['bigonzo', 0], ['bigonzo', 1], ['bigonzo', 2]]) },
  { titolo: tr`E poi`, testo: tr`Lingua e suoni nelle Impostazioni, il cestino per la partita salvata, il riepilogo che si chiude e un tasto per mandare a casa le truppe di troppo.`, figura: fila([['umbertino', 4], ['zampa', 4], ['lillo', 4]]) },
];
export async function mostraNovità(): Promise<void> {
  const S = schede(); let i = 0;
  await finestra(`<p>${tr`Novità della ${DI}`}</p><div id="scheda" aria-live="polite"></div><div class="punti" aria-hidden="true">${S.map(() => '<i></i>').join('')}</div><div class="fila"><button data-r="no" id="salta">${tr`Salta`}</button><button id="prima">${tr`Indietro`}</button><button class="si" id="poi">${tr`Avanti`}</button></div>`, 'novita evento centro', (m, chiudi) => {
    const q = <T extends HTMLElement>(s: string) => m.querySelector(s) as T, mostra = () => { const s = S[i], fine = i === S.length - 1; q('#scheda').innerHTML = `<h2>${s.titolo}</h2><div class="figura">${s.figura}</div><p>${s.testo}</p>`; m.querySelectorAll('.punti i').forEach((p, k) => p.classList.toggle('ora', k === i)); q('#salta').hidden = i > 0; q('#prima').hidden = !i; q('#poi').textContent = fine ? tr`Si gioca` : tr`Avanti`; };
    const vai = (n: number) => { if (n < 0) return; suona('tocco'); if (n >= S.length) { chiudi('ok'); return; } i = n; mostra(); }; q('#prima').onclick = () => vai(i - 1); q('#poi').onclick = () => vai(i + 1); mostra(); q('#poi').focus({ preventScroll: true });
    // si sfoglia anche col dito, ma strisciando non si esce
    let x0 = 0, y0 = 0; q('#scheda').onpointerdown = e => { x0 = e.clientX; y0 = e.clientY; }; q('#scheda').onpointerup = e => { const d = e.clientX - x0; if (Math.abs(d) > 40 && Math.abs(d) > Math.abs(e.clientY - y0) * 1.5) vai(Math.min(S.length - 1, i + (d < 0 ? 1 : -1))); };
  });
}
