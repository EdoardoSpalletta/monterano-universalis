// La partita insieme, vista da chi gioca: stanza d'attesa, messaggi in arrivo, mosse in partenza. Chi ospita ha anche la Regia, e gioca passando dagli stessi messaggi degli altri.
import { CONTRADE, type UnitaId } from '../core/dati.ts'; import { MODI, type Difficolta, type Modo, type Mossa, type Partita } from '../core/gioco.ts';
import { tr } from '../lingue/testi.ts'; import { VERSIONE } from '../versione.ts'; import { $, chiediOfferta, corsa, finestra, pausa } from './finestre.ts'; import { stemma } from './sprite.ts'; import { suona } from './suoni.ts';
import { Regia, type Avviso, type Partenza, type Posto, type Risposta, type Salvata, type Sfida, type Stanza } from '../rete/regia.ts'; import { appPronta, cercaStanze, entra, mioId, nellApp, ospita, salaQui, type Cartello, type Trovata } from '../rete/filo.ts';
/** Quello che la partita offre: main.ts sa disegnare, qui si decide quando. */
export interface Banco {
  entra(g: Partita, x: Insieme): void; prendi(g: Partita): void; annunci(): Promise<void>; esitoAsta(t: UnitaId, o: number[], v: number): Promise<void>; esitoCorsa(s: Sfida[]): Promise<void>;
  parte(r: Partenza | null): void; aspetta(chi: string): void; mossa(m: Mossa, p: number): Promise<void>; tiro(r: Partenza | null, p: number): void; provaccia(): Promise<void>; fine(): Promise<void>; titolo(): void; avviso(x: string, ms?: number): void;
}
export interface Insieme { manda(m: Risposta): void; esci(): void; ospito: boolean; nome(p: number): string | undefined }
const leggi = (k: string) => { try { return localStorage.getItem(k) || ''; } catch { return ''; } }, scrivi = (k: string, v: string | null) => { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch { /* vale solo adesso */ } };
const salvata = (): Salvata | null => { try { const s = JSON.parse(leggi('mu-insieme') || 'null') as Salvata | null; return s?.v === 1 && !s.g.finita ? s : null; } catch { return null; } };
const pulito = (x: string) => x.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const MODO: Record<Modo, string> = { palio: 'Palio', totale: 'Controllo totale', dominio: 'Dominio' };

/** Prima finestra: nome, crea o cerca. Restituisce la partita collegata, o null. */
export async function giocaInsieme(b: Banco, subito?: Cartello): Promise<Insieme | null> {
  let nome = leggi('mu-nome'), errore = ''; const qui = subito ?? await salaQui(), app = nellApp(), puoOspitare = appPronta() || !!qui?.ospita, S = puoOspitare ? salvata() : null;
  if (app && !appPronta()) { await finestra(`<h2>${tr`Gioca insieme`}</h2><p>${tr`Per giocare insieme serve l'app nuova: installala dal bottone rosso nel menu.`}</p><button class="si" data-r="ok">${tr`Va bene`}</button>`); return null; }
  if (!app && !qui) { await finestra(`<h2>${tr`Gioca insieme`}</h2><p>${tr`Serve la stessa rete wifi. Uno di voi crea la stanza dall'app Android: gli altri entrano dall'app, oppure da qualsiasi browser con l'indirizzo che compare a chi ha creato la stanza.`}</p><p class="nota">${tr`Da questa pagina si gioca solo contro il computer.`}</p><button class="si" data-r="ok">${tr`Va bene`}</button>`); return null; }
  for (;;) {
    const r = await finestra(`<h2>${tr`Gioca insieme`}</h2><label class="campo">${tr`Il tuo nome`}<input id="nome" maxlength="14" autocomplete="off" value="${pulito(nome)}"></label>${errore ? `<p class="nota"><b>${errore}</b></p>` : ''}
      ${qui?.nome ? `<button class="si" data-r="qui">${tr`Entra da ${pulito(qui.nome)}`}</button>` : ''}${app ? `<button class="si" data-r="cerca">${tr`Cerca una stanza`}</button>` : ''}${puoOspitare ? `<button data-r="crea">${tr`Crea una stanza`}</button>` : ''}${S ? `<button data-r="riprendi">${tr`Riprendi la partita insieme, turno ${S.g.turno}`}</button>` : ''}
      ${!qui?.nome && !puoOspitare ? `<p>${tr`Nessuno ha ancora aperto la stanza.`}</p>` : ''}<p class="nota">${tr`Dovete essere tutti sullo stesso wifi. Va bene anche l'hotspot di uno di voi.`}</p><button data-r="no">${tr`Indietro`}</button>`, 'insieme', m => { $<HTMLInputElement>('#nome', m).oninput = e => { nome = (e.target as HTMLInputElement).value; }; });
    if (r === 'no') return null; nome = nome.trim(); if (!nome) { errore = tr`Scrivi prima il tuo nome.`; continue; } scrivi('mu-nome', nome); errore = '';
    try {
      if (r === 'crea' || r === 'riprendi') return await tavolo(b, nome, 'ospito', r === 'riprendi' ? S : null);
      if (r === 'qui') return await tavolo(b, nome, undefined, null); const t = await scegliStanza(); if (t) return await tavolo(b, nome, t, null);
    } catch (e) { console.error(e); errore = r === 'crea' || r === 'riprendi' ? tr`Non riesco ad aprire la stanza. Sei collegato al wifi?` : tr`Non riesco a entrare: la stanza è chiusa o piena.`; }
  }
}
async function scegliStanza(): Promise<{ indirizzo: string; porta: number } | null> {
  let scritto = ''; for (;;) {
    let l: Trovata[] = []; const r = await finestra(`<h2>${tr`Stanze sul wifi`}</h2><div id="stanze"><p>${tr`Cerco…`}</p></div><label class="campo">${tr`Oppure scrivi l'indirizzo`}<input id="ind" inputmode="url" autocomplete="off" placeholder="192.168.1.20:4173" value="${pulito(scritto)}"></label><div class="fila"><button data-r="no">${tr`Indietro`}</button><button data-r="ancora">${tr`Cerca ancora`}</button><button class="si" data-r="scritto">${tr`Entra`}</button></div>`, 'insieme', m => {
      $<HTMLInputElement>('#ind', m).oninput = e => { scritto = (e.target as HTMLInputElement).value; };
      cercaStanze().then(x => { l = x; const d = m.querySelector('#stanze'); if (d) d.innerHTML = l.length ? l.map((s, i) => `<button class="si" data-r="s${i}">${tr`Entra da ${pulito(s.nome ?? '?')}`}<small>${s.indirizzo}</small></button>`).join('') : `<p>${tr`Non ne trovo. Controlla che chi ospita abbia la stanza aperta e sia sullo stesso wifi.`}</p>`; }).catch(e => { console.error(e); });
    });
    if (r === 'no') return null; if (r[0] === 's' && l[+r.slice(1)]) return l[+r.slice(1)]; const k = scritto.trim().replace(/^https?:\/\//, '').match(/^(\d{1,3}(?:\.\d{1,3}){3})(?::(\d+))?\/?$/); if (r === 'scritto' && k) return { indirizzo: k[1], porta: +(k[2] ?? 4173) };
  }
}

/** Una stanza aperta, da dentro. come: 'ospito', l'indirizzo di chi ospita, o niente per la stanza che ha dato questa pagina. */
async function tavolo(b: Banco, nome: string, come: 'ospito' | { indirizzo: string; porta: number } | undefined, ripresa: Salvata | null): Promise<Insieme | null> {
  const io = mioId(); let posti: Posto[] = [], mio = -1, coda: Avviso[] = [], gira = false, finito = false, giocando = false, sala: Stanza | null = null, invia: (m: Risposta) => void = () => {}, stacca = () => {}, indirizzi: string[] = [], ridisegna = () => {}, chiudiSala: ((r: string) => void) | null = null;
  const nomeDi = (p: number) => posti.find(x => x.p === p)?.nome, io_ = (l: Posto[]) => { posti = l; mio = l.find(x => x.id === io)?.p ?? mio; }, mia = (g: Partita) => { g.io = mio; return g; };
  const esci = () => { if (finito) return; finito = true; stacca(); };
  const io2: Insieme = { ospito: come === 'ospito', nome: nomeDi, esci, manda: m => invia(m) };
  const vedi = async (m: Avviso) => {
    if (m.k !== 'stato' && m.k !== 'posti') while (giocando && !$('#velo').hidden && !finito) await pausa(120); if (finito) return;
    if (m.k === 'via') { io_(m.posti); giocando = true; b.entra(mia(m.g), io2); } else if (m.k === 'posti') { const fuori = m.posti.find(x => !x.qui && posti.find(y => y.id === x.id)?.qui), torna = m.posti.find(x => x.qui && posti.find(y => y.p === x.p)?.qui === false); io_(m.posti); if (fuori) b.avviso(tr`${fuori.nome} non è più collegato.`, 4000); if (torna) b.avviso(tr`${torna.nome} è tornato.`, 4000); }
    else if (m.k === 'turno') { b.prendi(mia(m.g)); b.aspetta(''); await b.annunci(); } else if (m.k === 'stato') b.prendi(mia(m.g));
    else if (m.k === 'chiedi') { const g = mia(m.g); b.prendi(g); const v = m.cosa === 'asta' ? await chiediOfferta(g, m.t) : await corsa(g, [m.r, m.tempo]); invia({ k: 'risposta', n: m.n, v }); }
    else if (m.k === 'asta') { b.prendi(mia(m.g)); await b.esitoAsta(m.t, m.o, m.v); } else if (m.k === 'corsa') { b.prendi(mia(m.g)); await b.esitoCorsa(m.sfide); }
    else if (m.k === 'tocca') { b.prendi(mia(m.g)); if (m.p === mio && !m.computer) b.parte(m.r); else { b.aspetta(nomeDi(m.p) ?? CONTRADE[m.p].nome); b.tiro(m.r, m.p); } }
    else if (m.k === 'mossa') { await b.mossa(m.m, m.p); b.prendi(mia(m.g)); } else if (m.k === 'provaccia') { b.prendi(mia(m.g)); await b.provaccia(); } else if (m.k === 'fine') { b.prendi(mia(m.g)); esci(); await b.fine(); }
  };
  const lavora = async () => { if (gira) return; gira = true; while (coda.length) { const m = coda.shift()!; try { await vedi(m); } catch (e) { console.error(e); } } gira = false; };
  const arriva = (m: Avviso) => {
    if (finito) return; if (m.k === 'sala') { sala = m.s; posti = m.s.posti; ridisegna(); return; }
    if (m.k === 'no') { esci(); chiudiSala?.('no'); const t = { versione: tr`Avete versioni diverse del gioco: la stanza ha la ${m.v ?? '?'}, tu la ${VERSIONE}. Aggiornate e riprovate.`, piena: tr`La stanza è piena: ci sono già sei persone.`, iniziata: tr`La partita è già cominciata.` }[m.perche]; void pausa(50).then(() => finestra(`<h2>${tr`Non si entra`}</h2><p>${t}</p><button class="si" data-r="ok">${tr`Va bene`}</button>`)); return; }
    if (m.k === 'via' && chiudiSala) { chiudiSala('via'); }
    coda.push(m); void lavora();
  };
  if (come === 'ospito') {
    let R: Regia; const cartello = (s?: Stanza): Cartello => ({ gioco: 'monterano', nome, persone: s?.posti.filter(x => x.qui).length ?? 1, v: VERSIONE, iniziata: !!R?.g });
    const o = await ospita({ entra: () => {}, esce: id => R.esce(id), dice: (id, m) => R.ricevi(id, m), caduto: () => { esci(); b.titolo(); } }, { gioco: 'monterano', nome, v: VERSIONE });
    indirizzi = o.indirizzi; R = new Regia({ manda: (a, m) => { const t = JSON.stringify(m); if (a === io) queueMicrotask(() => arriva(JSON.parse(t) as Avviso)); else if (a) o.invia(a, m); }, caccia: id => o.caccia(id), salva: s => scrivi('mu-insieme', s && JSON.stringify(s)), cambia: s => o.cartello(cartello(s)) }, io, VERSIONE, ripresa);
    invia = m => { const t = JSON.stringify(m); queueMicrotask(() => R.ricevi(io, JSON.parse(t) as Risposta)); }; stacca = () => { R.chiudi(); o.chiudi(); };
    if (ripresa) R.stanza.posti.find(x => x.id === io || x.nome === nome)!.id = io; invia({ k: 'ciao', nome, v: VERSIONE });
  } else {
    const e = await entra({ pronto: () => invia({ k: 'ciao', nome, v: VERSIONE }), dice: arriva, caduto: () => { if (finito) return; coda = []; if (giocando) { b.avviso(tr`Collegamento perso, riprovo…`, 5000); b.aspetta('…'); } }, perso: () => { if (finito) return; esci(); chiudiSala?.('no'); b.titolo(); void pausa(50).then(() => finestra(`<h2>${tr`Stanza chiusa`}</h2><p>${tr`Chi ospitava non risponde più.`}</p><button class="si" data-r="ok">${tr`Va bene`}</button>`)); } }, come);
    invia = m => e.invia(m); stacca = () => e.chiudi(); if (!sala) invia({ k: 'ciao', nome, v: VERSIONE }); if (finito) e.chiudi();
  }
  if (finito) return null;
  if (!giocando && !coda.some(m => m.k === 'via')) {
    const r = await finestra(`<h2 id="ti"></h2><div id="sa"></div>`, 'insieme', (m, chiudi) => {
      chiudiSala = chiudi; ridisegna = () => {
        const s = sala; if (!s || !m.querySelector('#sa')) return; const capo = come === 'ospito', chi = s.posti.find(x => x.id === s.ospite)?.nome ?? '';
        $('#ti', m).textContent = capo ? tr`La tua stanza` : tr`La stanza di ${chi}`;
        $('#sa', m).innerHTML = `${capo ? `<p>${tr`Gli altri entrano dall'app con Gioca insieme, oppure aprono nel browser:`}</p><p class="indirizzo">${indirizzi.length ? 'http://' + indirizzi[0] : tr`nessuna rete wifi`}</p>` : ''}
          <div class="contrade posti">${CONTRADE.map((c, p) => { const x = s.posti.find(y => y.p === p); return `<button data-p="${p}" aria-pressed="${x?.id === io}" aria-disabled="${!!x && x.id !== io || s.ripresa}">${stemma(...c.colori, 40)}<b>${c.nome}</b><small>${x ? pulito(x.nome) + (x.qui ? '' : ' ' + tr`(non c'è)`) : tr`computer`}</small></button>`; }).join('')}</div>${s.ripresa ? '' : `<p class="nota">${tr`Tocca una contrada libera per cambiarla.`}</p>`}
          ${capo && !s.ripresa ? `<div class="fila modi">${MODI.map(d => `<button data-m="${d}" aria-pressed="${d === s.modo}">${tr(MODO[d])}</button>`).join('')}</div><div class="fila">${(['facile', 'normale', 'difficile'] as Difficolta[]).map(d => `<button data-d="${d}" aria-pressed="${d === s.diff}">${tr(d[0].toUpperCase() + d.slice(1))}</button>`).join('')}</div>` : `<p>${tr(MODO[s.modo])}, ${tr(s.diff[0].toUpperCase() + s.diff.slice(1)).toLowerCase()}. ${capo ? '' : tr`Si comincia quando lo decide ${chi}.`}</p>`}
          <div class="fila"><button data-r="no">${tr`Esci`}</button>${capo ? `<button class="si" id="via">${s.posti.filter(x => x.qui).length < 2 ? tr`Comincia da solo` : tr`Comincia in ${s.posti.filter(x => x.qui).length}`}</button>` : ''}</div>`;
        m.querySelectorAll<HTMLElement>('[data-p]').forEach(e => (e.onclick = () => { if (e.getAttribute('aria-disabled') === 'true') return; suona('tocco'); invia({ k: 'contrada', p: +e.dataset.p! }); }));
        m.querySelectorAll<HTMLElement>('[data-m]').forEach(e => (e.onclick = () => { suona('tocco'); invia({ k: 'regole', modo: e.dataset.m as Modo, diff: s.diff }); })); m.querySelectorAll<HTMLElement>('[data-d]').forEach(e => (e.onclick = () => { suona('tocco'); invia({ k: 'regole', modo: s.modo, diff: e.dataset.d as Difficolta }); }));
        const v = m.querySelector<HTMLElement>('#via'); if (v) v.onclick = () => { suona('tocco'); invia({ k: 'comincia' }); };
      }; ridisegna();
    });
    chiudiSala = null; if (r !== 'via') { esci(); return null; }
  }
  return io2;
}
