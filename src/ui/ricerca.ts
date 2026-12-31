// BOZZA: la schermata della Ricerca. Nomi e testi sono provvisori, per questo non passano ancora dalla traduzione.
import { CONTRADE, type UnitaId } from '../core/dati.ts'; import { CANTINA, livelloDi, type MigliorieId } from '../core/cantina.ts';
import { apribile, migliora, nota, type Partita } from '../core/gioco.ts'; import { $, finestra } from './finestre.ts'; import { comeImg, stemma, svg, telaF, tono } from './sprite.ts'; import { suona } from './suoni.ts';
/** Come si chiama questa parte del gioco: si cambia qui e cambia dappertutto. */
export const NOME = 'Ricerca';
const pc = (x: number) => Math.round(x * 100) + '%';
interface Voce { nome: string; testo: string; icona: string; truppe: UnitaId[] }
const COMUNI: Record<Exclude<MigliorieId, 'unica'>, Voce> = {
  b66: { nome: 'Bottiglie da .66', testo: `Pischelli: +${pc(CANTINA.b66)} di danni quando tirano da lontano.`, icona: 'bottiglia', truppe: ['festaiolo'] },
  forconi: { nome: 'Forconi nuovi', testo: `Contadini: +${pc(CANTINA.forconi)} di attacco, sempre.`, icona: 'forcone', truppe: ['contadino'] },
  aero: { nome: 'Bigonzo aerodinamico', testo: 'Si muove due volte a turno, e può attaccare tutte e due.', icona: 'vento', truppe: ['bigonzo'] },
  corazza: { nome: 'Bigonzo corazzato', testo: `+${pc(CANTINA.corazza)} di vita, anche a quello che hai già.`, icona: 'scudo', truppe: ['bigonzo'] },
};
const UNICHE: Record<string, Voce> = {
  carraiola: { nome: 'Il fratello del Leone', testo: 'Puoi tenere due Leoni rampanti invece di uno.', icona: 'due', truppe: ['leone', 'leone'] },
  casenove: { nome: 'Doppia mandata', testo: 'A inizio turno il Castello colpisce due volte.', icona: 'due', truppe: ['castello'] },
  castagno: { nome: 'Schegge di vetro', testo: `I Pischelli che tirano da lontano prendono anche un secondo nemico, col ${pc(CANTINA.schegge)} dei danni.`, icona: 'schegge', truppe: ['festaiolo', 'festaiolo'] },
  centro: { nome: 'Scorciatoie', testo: 'Dai vicoli si può anche attaccare, passando per un tuo territorio. Le case delle contrade no.', icona: 'vicolo', truppe: ['aquila', 'buttero'] },
  montevirginio: { nome: 'Grembiuli di cuoio', testo: `I Contadini subiscono il ${pc(CANTINA.scorza)} di danni in meno da chi tira.`, icona: 'scudo', truppe: ['contadino', 'contadino'] },
  stigliano: { nome: 'Fango caldo', testo: `Dopo ogni mischia chi resta in piedi recupera il ${pc(CANTINA.fango)} della vita.`, icona: 'fango', truppe: ['spruzzatore', 'contadino'] },
};
const voce = (p: number, m: MigliorieId): Voce => (m === 'unica' ? UNICHE[CONTRADE[p].id] : COMUNI[m]);
const id = (p: number, m: MigliorieId) => (m === 'unica' ? CONTRADE[p].id : m), ha = (g: Partita, p: number, m: MigliorieId) => !!g.gioc[p].mig?.includes(id(p, m));
/** Il nome di una miglioria già comprata, dal suo codice. */
export const nomeMig = (k: string) => (UNICHE[k] ?? COMUNI[k as 'b66']).nome;

const ICONE: Record<string, () => HTMLCanvasElement> = {
  bottiglia: () => telaF(20, 20, (r, e) => { const V = '#7a4a1e'; r(8, 1, 4, 2, '#e8c040'); r(8.5, 3, 3, 4, V); r(7.500, 6.500, 5, 1, V); r(6.500, 7.500, 7, 11, V); r(7, 18.500, 6, .5, V); r(6.500, 10, 7, 5, '#fff6da'); r(7.500, 11, 1, 3, '#c0303a'); r(9, 11, 2, 1, '#c0303a'); r(9, 12.500, 2, 1.500, '#c0303a'); r(11.500, 11, 1, 3, '#c0303a'); r(7.200, 7.800, .8, 2, tono(V, .5)); r(9, 3.500, .5, 3, tono(V, .5)); void e; }),
  forcone: () => telaF(20, 20, r => { const F = '#dfe6ee', L = '#8a5232'; r(9, 9, 2, 10, L); r(9, 9, .5, 10, tono(L, .3)); r(4, 8, 12, 2, F); for (const x of [4, 9.250, 14.500]) { r(x, 1.500, 1.500, 7, F); r(x, 1, 1, 1, F); } r(4, 9.500, 12, .5, '#8a94a8'); }),
  vento: () => telaF(20, 20, r => { for (const [x, y, l] of [[2, 4, 12], [5, 8, 13], [1, 12, 11], [6, 16, 9]]) { r(x, y, l, 1.500, '#bfe6f7'); r(x + l - 2, y - 1.500, 1.500, 2, '#bfe6f7'); r(x, y + 1, l, .5, '#6fc3ea'); } }),
  scudo: () => telaF(20, 20, r => { for (let j = 0; j < 34; j++) { const y = j / 2, m = y < 9 ? 7 : 7 - ((y - 9) / 8) ** 2 * 7; r(10 - m, 1.500 + y, m * 2, .5, '#9aa6b8'); if (m > 1.500) { r(10 - m + 1.500, 1.500 + y, m - 1.500, .5, '#dfe6ee'); r(10, 1.500 + y, m - 1.500, .5, '#c4ccda'); } } r(9.250, 4, 1.500, 9, '#c0303a'); r(6, 7, 8, 1.500, '#c0303a'); }),
  due: () => telaF(20, 20, r => { const O = '#ffd23a'; r(2, 7, 2, 2, O); r(6, 7, 2, 2, O); r(4, 9, 2, 2, O); r(2, 11, 2, 2, O); r(6, 11, 2, 2, O); r(11, 3, 6, 2, O); r(16, 4, 2, 5, O); r(14, 9, 3, 2, O); r(12, 11, 3, 2, O); r(11, 13, 3, 2, O); r(11, 15, 7, 2, O); }),
  schegge: () => telaF(20, 20, r => { const V = '#5f9a4a', C = '#b8e08a'; for (const [x, y, k] of [[9, 2, 3], [3, 5, 2.500], [15, 5, 2.500], [2, 12, 2], [16, 12, 2.500], [8, 15, 2.500]]) for (let j = 0; j < k * 2; j++) r(x - j / 4, y + j / 2, k * .6 + j / 3, .5, j < 2 ? C : V); r(8, 8, 4, 4, '#ffd23a'); r(9, 7, 2, 6, '#ffd23a'); r(7, 9, 6, 2, '#ffd23a'); r(9, 9, 2, 2, '#fffaf0'); }),
  vicolo: () => telaF(20, 20, r => { r(1, 2, 6, 7, '#e9bf57'); r(1, 2, 6, 2, '#c8553d'); r(13, 11, 6, 7, '#e9bf57'); r(13, 11, 6, 2, '#c8553d'); const F = '#c0303a'; r(3, 11, 2, 5, F); r(3, 14.500, 8, 2, F); r(9, 6, 2, 10, F); r(9, 5, 5, 2, F); r(13, 3, 1.500, 6, F); r(14.500, 4, 1.500, 4, F); r(16, 5, 1.500, 2, F); }),
  fango: () => telaF(20, 20, (r, e) => { const F = '#8a5f3c'; e(10, 14.500, 8, 4, F); e(8, 13.500, 5, 2, tono(F, .3)); e(14, 15.500, 1.500, 1, tono(F, .4)); for (const x of [5, 10, 15]) { r(x, 2, 1.200, 2, '#fffaf0'); r(x - 1, 4, 1.200, 2, '#fffaf0'); r(x, 6, 1.200, 2, '#fffaf0'); r(x - 1, 8, 1.200, 1.500, '#fffaf0'); } }),
};
const icona = (k: string) => `<img class="ic" src="${comeImg(ICONE[k](), 'ric' + k)}" alt="">`;
const TITOLI = ['Truppe', 'Bigonzo', 'Solo tua'];

/** Si può comprare qualcosa adesso? Per il pallino sul bottone. */
export const daComprare = (g: Partita, p: number) => CANTINA.livelli.some((l, k) => g.gioc[p].euro >= CANTINA.costi[k] && l.some(m => apribile(g, p, m)));
export async function ricerca(g: Partita, fermo: boolean, comprato: () => void): Promise<void> {
  const p = g.io, C = CONTRADE[p]; let scelta: MigliorieId | null = null;
  await finestra('<div id="ric"></div>', 'ricerca', (m, chiudi) => {
    const carta = (x: MigliorieId, k: number) => {
      const v = voce(p, x), mia = ha(g, p, x), persa = !mia && CANTINA.livelli[k].some(y => ha(g, p, y)), chiusa = g.turno < CANTINA.turni[k], stato = mia ? 'mia' : persa ? 'persa' : chiusa ? 'chiusa' : '';
      return `<button class="mig ${stato}" data-m="${x}" aria-pressed="${scelta === x}" ${stato ? 'aria-disabled="true"' : ''}><span class="fig">${v.truppe.map(t => svg(t, ...C.colori, 84)).join('')}${icona(v.icona)}</span><b>${v.nome}</b><small>${v.testo}</small>${mia ? '<em>Ce l\'hai</em>' : persa ? '<em>Hai scelto l\'altra</em>' : ''}</button>`;
    };
    const disegna = () => {
      const y = m.scrollTop, k = scelta ? livelloDi(scelta) : -1, costo = k < 0 ? 0 : CANTINA.costi[k], altra = k < 0 ? undefined : CANTINA.livelli[k].find(x => x !== scelta), manca = costo - g.gioc[p].euro;
      const rivali = g.gioc.map((x, q) => ({ x, q })).filter(({ x, q }) => q !== p && !x.fuori && x.mig?.length);
      $('#ric', m).innerHTML = `<div class="testa">${stemma(...C.colori, 44)}<div><h2>${NOME}</h2><p>Una scelta per livello, e vale per tutta la partita.</p></div><button data-r="no" aria-label="Chiudi">✕</button></div>
        ${CANTINA.livelli.map((l, i) => { const fatto = l.some(x => ha(g, p, x)), chiuso = g.turno < CANTINA.turni[i]; return `<section class="${fatto ? 'fatto' : chiuso ? 'chiuso' : 'aperto'}"><header><i>${fatto ? '✓' : i + 1}</i><h3>${TITOLI[i]}</h3><span>${fatto ? 'Fatta' : chiuso ? `Dal turno ${CANTINA.turni[i]}, ${CANTINA.costi[i]} €` : `${CANTINA.costi[i]} €`}</span></header><div class="bivio${l.length < 2 ? ' una' : ''}">${l.map(x => carta(x, i)).join(l.length > 1 ? '<span class="o">o</span>' : '')}</div></section>`; }).join('')}
        ${rivali.length ? `<section class="rivali"><h3>Le altre contrade</h3>${rivali.map(({ x, q }) => `<p>${stemma(...CONTRADE[q].colori, 24)}<span><b>${CONTRADE[q].nome}:</b> ${x.mig!.map(nomeMig).join(', ')}</span></p>`).join('')}</section>` : ''}
        <div class="cassa"><p>${scelta ? (manca > 0 ? `Ti mancano ${manca} €.` : altra ? `Rinunci per sempre a: ${voce(p, altra).nome}.` : `Ti restano ${g.gioc[p].euro - costo} €.`) : `Hai ${g.gioc[p].euro} €. ${fermo ? 'Aspetta il tuo turno per comprare.' : CANTINA.livelli.some(l => l.some(x => apribile(g, p, x))) ? 'Tocca una carta aperta per sceglierla.' : CANTINA.turni.some(t => t > g.turno) ? `Il prossimo livello si apre al turno ${CANTINA.turni.find(t => t > g.turno)}.` : 'Hai scelto tutto.'}`}</p>${scelta ? `<button id="compra" class="si" ${manca > 0 || fermo ? 'aria-disabled="true"' : ''}>Compra per ${costo} €</button>` : ''}</div>`;
      m.querySelectorAll<HTMLElement>('[data-m]').forEach(b => (b.onclick = () => { if (b.getAttribute('aria-disabled')) { suona('no'); return; } const x = b.dataset.m as MigliorieId; scelta = scelta === x ? null : x; suona('tocco'); disegna(); }));
      const c = m.querySelector<HTMLElement>('#compra'); if (c) c.onclick = () => { if (fermo || !scelta || !migliora(g, p, scelta)) { suona('no'); return; } nota(g, `${C.nome}: ${voce(p, scelta).nome}.`, p); scelta = null; suona('vinta'); comprato(); disegna(); }; m.scrollTop = y; void chiudi;
    }; disegna();
  });
}
