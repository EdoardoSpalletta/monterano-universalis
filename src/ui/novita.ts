// Le novità, a schede: si vedono una volta sola dopo un aggiornamento, e si riaprono dalle Impostazioni. A ogni versione che lo merita si cambiano DI e le schede.
import { CONTRADE, REGOLE as R, type UnitaId } from '../core/dati.ts'; import { CANTINA } from '../core/cantina.ts'; import { tr } from '../lingue/testi.ts';
import { finestra } from './finestre.ts'; import { svg } from './sprite.ts'; import { suona } from './suoni.ts';
const DI = '0.4', CHIAVE = 'mu-novita';
/** Vero se chi apre il gioco lo aveva già e non ha ancora visto le novità. Chi lo installa adesso non deve scoprire che cosa è cambiato. Da chiamare una volta, all'avvio. */
export function novitàDaVedere(): boolean {
  try { const vista = localStorage.getItem(CHIAVE), vecchio = Object.keys(localStorage).some(k => /^(mu-|monterano-)/.test(k)) || !!navigator.serviceWorker?.controller; if (vista === DI) return false; localStorage.setItem(CHIAVE, DI); return vista !== null || vecchio; } catch { return false; }
}
const fila = (l: [UnitaId, number, number?][]) => `<div class="palco">${l.map(([t, c, liv]) => svg(t, ...CONTRADE[c].colori, 110, liv)).join('')}</div>`;
interface Scheda { titolo: string; testo: string; figura: string }
/** Un territorio chiuso da quattro lati: in mezzo il difensore, attorno gli altri. */
const cerchio = () => `<div class="palco cinto">${[-1, 0, -1, 0, 5, 0, -1, 0, -1].map((c, i) => (c < 0 ? '<i></i>' : `<i style="background:${c ? '#d98a7a' : '#7cc06a'}">${svg(i % 4 === 1 ? 'buttero' : 'contadino', ...CONTRADE[c].colori, 64)}</i>`)).join('')}</div>`;
const schede = (): Scheda[] => [
  { titolo: tr`Apre la Pro Loco`, testo: tr`Tre livelli di migliorie, ai turni ${CANTINA.turni[0]}, ${CANTINA.turni[1]} e ${CANTINA.turni[2]}: bottiglie da .66 o forconi nuovi, Bigonzo aerodinamico o corazzato. Il bottone è sulla mappa, nelle partite nuove contro il computer.`, figura: fila([['festaiolo', 0], ['bigonzo', 4], ['contadino', 2]]) },
  { titolo: tr`Ognuno ha la sua`, testo: tr`Il terzo livello cambia per ogni contrada: due Leoni alla Carraiola, le Torrette alle Casenove, i Piccioni al Centro. Le altre scoprile nel manuale.`, figura: fila([['leone', 0], ['torretta', 1], ['piccione', 3]]) },
  { titolo: tr`Arriva il Trattore`, testo: tr`Dal turno ${R.trattoreDa} spiana chi sta fermo in trincea, la Torretta e il Castello. In campo aperto vale poco, e da solo non attacca.`, figura: fila([['contadino', 5], ['trattore', 2], ['buttero', 5]]) },
  { titolo: tr`Chiudili in mezzo`, testo: tr`Se almeno ${R.accerchia} territori tuoi confinano con quello che attacchi, fai il ${Math.round(R.accerchiaBonus * 100)}% di danni in più. Vale anche contro di te.`, figura: cerchio() },
  { titolo: tr`Si capisce al volo`, testo: tr`Le truppe sono raggruppate per tipo: tocca un gruppo per sceglierlo tutto. Quando attacchi, la percentuale sta sulla barra. Danni e vita sono sempre numeri interi.`, figura: `<div class="palco assaggio"><div class="conti">${([['contadino', 4], ['buttero', 2], ['festaiolo', 3]] as [UnitaId, number][]).map(([t, n]) => `<span>${svg(t, ...CONTRADE[0].colori, 64)}<b>×${n}</b></span>`).join('')}</div><div class="prob"><i style="width:72%"></i><b>72%</b></div></div>` },
  { titolo: tr`E poi`, testo: tr`Zi Zampa canta più forte, Umbertìde regge meglio, l'Oste ha più vita. E gli avversari, quando trovano un muro, non si arrendono più al primo tentativo.`, figura: fila([['zampa', 4], ['umbertino', 4], ['oste', 4]]) },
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
