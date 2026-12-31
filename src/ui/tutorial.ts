// La pagina Tutorial, i primi passi col maestro e l'allenamento alla Corsa.
import { CONTRADE } from '../core/dati.ts'; import { TORNEO } from '../core/torneo.ts'; import { MISSIONI, prepara, type Passo, type Vista } from '../core/lezioni.ts';
import { iniziaGiocatore, nuova, nuovoTorneo, tempoComputer, type Partita } from '../core/gioco.ts'; import { tr } from '../lingue/testi.ts';
import { $, corsa, finestra, numero } from './finestre.ts'; import { triangolo } from './manuale.ts'; import { svg, stemma } from './sprite.ts'; import { suona } from './suoni.ts';
const FATTE = 'mu-lezioni', RECORD = 'mu-corsa';
const leggi = (k: string) => { try { return localStorage.getItem(k) ?? ''; } catch { return ''; } }, scrivi = (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* si gioca lo stesso */ } };
const fatte = () => Math.max(0, Math.min(MISSIONI.length, +leggi(FATTE) || 0));
/** Quello che la partita presta alla lezione. */
export interface Campo { apri: (g: Partita) => void; vista: () => Vista; occupato: () => boolean; freccia: (i: number) => void; turno: (r: ReturnType<typeof iniziaGiocatore>) => void; avviso: (x: string) => void; esci: () => void }
export class Lezione {
  private n = 0; private chiusa = false; private ora: Passo | null = null; private inFinestra = false;
  constructor(private c: Campo) {}
  async inizia(n: number, bravo = false) {
    this.n = n; this.inFinestra = true; const M = MISSIONI[n]; this.c.apri(prepara(n));
    const r = await finestra(`${bravo ? `<p><b>${tr`Bravo, fatta!`}</b></p>` : ''}<p>${tr`Missione ${n + 1} di ${MISSIONI.length}`}</p><h2>${M.nome()}</h2>${M.figura === 'triangolo' ? triangolo() : `<div class="schiera">${M.figura.map(t => svg(t, ...CONTRADE[0].colori, 110)).join('')}</div>`}<p>${M.intro()}</p><div class="fila" style="width:100%"><button data-r="no">${tr`Esci`}</button><button class="si" data-r="si">${tr`Cominciamo`}</button></div>`, 'evento centro');
    this.inFinestra = false; if (r === 'no') { this.c.esci(); return; } this.guarda();
  }
  /** Da chiamare ogni volta che lo schermo cambia: aggiorna consiglio e freccia, e si accorge quando è fatta. */
  guarda() {
    if (this.chiusa || this.inFinestra) return; const M = MISSIONI[this.n], v = this.c.vista(), p = (this.ora = M.passo(v)), box = $('#maestro'); document.querySelectorAll('.mira').forEach(e => e.classList.remove('mira'));
    const via = (f: () => void) => { this.inFinestra = true; box.hidden = true; this.c.freccia(-1); setTimeout(() => { if (!this.chiusa) f(); }, 900); };
    if (this.c.occupato()) { this.c.freccia(-1); return; } if (!p) { suona('vinta'); via(() => void this.fatta()); return; } if (M.perso?.(v.g)) { via(() => void this.rifai()); return; }
    box.hidden = false; box.innerHTML = `${svg('zampa', ...CONTRADE[0].colori, 58)}<p><small>${tr`Missione ${this.n + 1} di ${MISSIONI.length}`}</small></p><button aria-label="${tr`Esci dalla lezione`}">✕</button>`; const x = document.createElement('span'); x.textContent = p.testo; box.querySelector('p')!.append(x); box.querySelector('button')!.onclick = () => { if (!this.c.occupato() && !this.inFinestra) { suona('tocco'); this.c.esci(); } };
    this.c.freccia(p.tocca ?? -1); if (p.tasto) { const e = document.querySelector<HTMLElement>(p.tasto); e?.classList.add('mira'); e?.scrollIntoView({ block: 'nearest' }); }
  }
  private async rifai() { const r = await finestra(`<h2>${tr`Stavolta è andata male`}</h2>${svg('umbertino', ...CONTRADE[0].colori, 120)}<p>${tr`Succede anche ai migliori. Rimettiamo tutti a posto e si riprova.`}</p><button class="si" data-r="ok">${tr`Riprova`}</button>`, 'centro'); if (r) await this.inizia(this.n); }
  private async fatta() {
    scrivi(FATTE, String(Math.max(fatte(), this.n + 1))); if (this.n + 1 < MISSIONI.length) { await this.inizia(this.n + 1, true); return; }
    await finestra(`<h2>${tr`Sai tutto quello che serve`}</h2>${svg('bigonzo', ...CONTRADE[0].colori, 140)}<p>${tr`Ti sei mosso, hai attaccato, reclutato, tirato da lontano e cucinato per tutti. Adesso prova il Torneo dei rioni: è una partita vera, ma corta.`}</p><button class="si" data-r="ok">${tr`Va bene`}</button>`, 'evento centro'); this.c.esci();
  }
  /** Nel pannello, quando non c'è niente di aperto: a che punto siamo. */
  elenco() { return `<h2>${tr`Primi passi`}</h2><div class="lezioni">${MISSIONI.map((M, i) => `<div class="${i === this.n ? 'io' : ''}"><span>${i < this.n ? '✓' : i + 1}</span>${M.nome()}</div>`).join('')}</div>`; }
  /** Si può toccare questo territorio? Solo quello con la freccia, oppure il proprio per cambiare idea. */
  puoi(i: number): boolean {
    if (this.inFinestra) return false; if (i < 0 || i === this.ora?.tocca || this.c.vista().g.terr[i].di === 0) return true; if (this.ora) { suona('no'); this.c.avviso(tr`Un passo alla volta: segui il maestro.`); } return false;
  }
  /** Il turno della lezione: gli altri guardano e basta. */
  fineTurno() {
    if (this.inFinestra || this.c.occupato()) return; if (!this.ora?.turno) { suona('no'); this.c.avviso(tr`Non ancora: prima fai quello che dice il maestro.`); return; }
    const g = this.c.vista().g; g.turno++; delete g.gioc[0].incasso; this.c.turno(iniziaGiocatore(g, 0));
  }
  chiudi() { this.chiusa = true; this.c.freccia(-1); $('#maestro').hidden = true; document.querySelectorAll('.mira').forEach(e => e.classList.remove('mira')); }
}

/* ---------- allenamento ---------- */
interface Primato { t: number; c: number }
const primato = (): Primato | null => { try { const x = JSON.parse(leggi(RECORD) || 'null'); return x && x.t > 0 && x.t < 25 && CONTRADE[x.c] ? x : null; } catch { return null; } };
const scriviPrimato = (r: Primato) => tr`Record: ${numero(r.t)} secondi, con ${CONTRADE[r.c].nome}.`;
/** Una Corsa fuori dalla partita: due Bigonzi freschi, un rivale a caso, il tempo e il record. */
export async function allenamento(): Promise<void> {
  let mia = primato()?.c ?? 0;
  for (;;) {
    const r = await finestra(`<h2>${tr`Allenamento`}</h2><p>${tr`Corri sul Corso contro il computer. Tocca <b>sinistra</b> e <b>destra</b> alternandoli, più svelto che puoi. Se sbagli piede inciampi.`}</p><div id="mio"></div><div class="stemmi" role="group" aria-label="${tr`Scegli la contrada`}">${CONTRADE.map((c, i) => `<button data-s="${i}" aria-label="${c.nome}">${stemma(...c.colori, 40)}</button>`).join('')}</div><p>${primato() ? scriviPrimato(primato()!) : tr`Nessun record, per ora.`}</p><div class="fila" style="width:100%"><button data-r="no">${tr`Indietro`}</button><button class="si" data-r="via">${tr`Via!`}</button></div>`, 'centro', m => {
      const q = () => { $('#mio', m).innerHTML = `${svg('bigonzo', ...CONTRADE[mia].colori, 120)}<p>${CONTRADE[mia].nome}</p>`; m.querySelectorAll<HTMLElement>('[data-s]').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.s! === mia))); }; m.querySelectorAll<HTMLElement>('[data-s]').forEach(b => (b.onclick = () => { mia = +b.dataset.s!; suona('tocco'); q(); })); q(); });
    if (r !== 'via') return;
    for (;;) {
      const g = nuovoTorneo((Math.random() * 2 ** 31) | 0), altra = (mia + 1 + (Math.random() * 5 | 0)) % 6; g.io = mia; g.diff = 'normale'; g.evento = 'corsa'; g.terr.forEach(t => { if (t.di === mia || t.di === altra) t.u = [nuova(g, 'bigonzo')]; });
      const suo = tempoComputer(g, altra), t = await corsa(g, [altra, suo], true), prima = primato(), arrivato = t < 25, record = arrivato && (!prima || t < prima.t), vinto = arrivato && t <= suo; if (record) { scrivi(RECORD, JSON.stringify({ t, c: mia })); suona('vinta'); }
      const f = await finestra(`<h2>${vinto ? tr`Hai vinto!` : tr`Vince ${CONTRADE[altra].nome}`}</h2>${svg('bigonzo', ...CONTRADE[vinto ? mia : altra].colori, 130)}<div class="crono">${numero(t)}</div><p>${tr`Tu ${numero(t)} secondi, ${CONTRADE[altra].nome} ${numero(suo)}.`}</p><p>${record ? `<b>${tr`Nuovo record!`}</b>${prima ? ' ' + tr`Prima era ${numero(prima.t)}.` : ''}` : prima ? scriviPrimato(prima) : tr`Il record si segna solo se arrivi in fondo.`}</p><div class="fila" style="width:100%"><button data-r="no">${tr`Basta così`}</button><button class="si" data-r="si">${tr`Ancora`}</button></div>`, 'evento centro'); if (f === 'no') return;
    }
  }
}

/* ---------- la pagina ---------- */
const FRECCIA = '<svg viewBox="0 0 14 12" width="28" height="24" shape-rendering="crispEdges" aria-hidden="true"><path fill="currentColor" d="M6 0h2v3h6v6H8v3H6v-1H5v-1H4V9H3V8H2V7H1V5h1V4h1V3h1V2h1V1h1z"/></svg>';
export function pagina(torna: () => void, lezione: (n: number) => void, torneo: () => void, turnoSalvato: number) {
  const t = $('#titolo'), n = fatte(), r = primato(), voce = (id: string, fig: string, nome: string, testo: string) => `<button id="${id}" class="voce">${fig}<b>${nome}</b><small>${testo}</small></button>`, c = CONTRADE[TORNEO.contrada].colori;
  t.innerHTML = `<div class="dentro impara"><div class="barra"><button id="indietro" aria-label="${tr`Torna al menu`}">${FRECCIA}</button><h1>${tr`Tutorial`}</h1></div>
    ${voce('passi', svg('contadino', ...c, 72), tr`Primi passi`, !n ? tr`Sei missioni corte: muoversi, attaccare, reclutare.` : n < MISSIONI.length ? tr`Riprendi dalla missione ${n + 1} di ${MISSIONI.length}.` : tr`Finite tutte. Puoi rifarle quando vuoi.`)}
    ${voce('torneo', stemma(...c, 62), tr`Torneo dei rioni`, turnoSalvato ? tr`Partita in corso: turno ${turnoSalvato} di ${TORNEO.turni}.` : tr`Una partita corta e facile, solo in paese: ${TORNEO.turni} turni.`)}
    ${voce('corri', svg('bigonzo', ...c, 72), tr`Allenamento`, r ? scriviPrimato(r) : tr`La Corsa del Bigonzo contro il computer, col cronometro.`)}</div>`; t.scrollTop = 0;
  $('#indietro').onclick = () => { suona('tocco'); torna(); }; $('#passi').onclick = () => { suona('tocco'); lezione(n < MISSIONI.length ? n : 0); }; $('#torneo').onclick = () => { suona('tocco'); torneo(); };
  $('#corri').onclick = async () => { suona('tocco'); await allenamento(); pagina(torna, lezione, torneo, turnoSalvato); }; $('#indietro').focus({ preventScroll: true });
}
/** Come si gioca il Torneo, prima di cominciare. Con una partita in corso si può riprendere. */
export const presentaTorneo = (turno: number) => finestra(`<div class="testa">${stemma(...CONTRADE[TORNEO.contrada].colori, 66)}<div><h2>${tr`Torneo dei rioni`}</h2><p>${tr`Giochi con ${CONTRADE[TORNEO.contrada].nome}, contro le altre cinque.`}</p></div></div><p>${tr`Si gioca solo in paese. Al turno ${TORNEO.turni} vince chi ha più territori.`}</p><div class="notizie">${([[5, tr`C'è uno in piazza: un eroe all'asta.`], [8, tr`Provaccia: Bigonzo in offerta. A fine turno si corre contro il tempo.`], [10, tr`Palio: la Corsa del Bigonzo.`]] as [number, string][]).map(([t, x]) => `<div><span>${tr`Turno ${t}`}</span><p>${x}</p></div>`).join('')}</div><p class="nota">${tr`Montevirginio si accampa a ${TORNEO.case[4]}, Stigliano ai ${TORNEO.case[5]}.`}</p>${turno ? `<button class="si" data-r="riprendi">${tr`Continua dal turno ${turno}`}</button>` : ''}<div class="fila"><button data-r="no">${tr`Indietro`}</button><button class="${turno ? '' : 'si'}" data-r="si">${turno ? tr`Ricomincia` : tr`Gioca`}</button></div>`);
