import { nomeMig } from '../core/proloco.ts';
import { attaccoDi, CONTRADE, REGOLE, TERRITORI, UNITA, type UnitaId } from '../core/dati.ts';
import { dopoRound, posti, tira, vitaDi, type Ordine, type Unita } from '../core/battaglia.ts';
import { accerchiato, attorno, bigonzo, opzioni, previsione, type Mossa, type Partita } from '../core/gioco.ts';
import { lingua, tr } from '../lingue/testi.ts'; import { caratello, inArena, svg, stemma } from './sprite.ts'; import { campoBattaglia, corso } from './scenari.ts'; import { suona } from './suoni.ts'; import { nellApp } from '../rete/filo.ts'; import { EVENTI } from '../core/eventi.ts'; import { quadro } from './quadri.ts'; import { CAPITOLI, copertina, SCHEDE } from './manuale.ts';
export const $ = <T extends HTMLElement = HTMLElement>(q: string, r: ParentNode = document) => r.querySelector(q) as T;
export const pausa = (ms: number) => new Promise<void>(r => setTimeout(r, ms));
/** Due decimali, con la virgola o il punto secondo la lingua. */
export const numero = (n: number) => (lingua() === 'it' ? n.toFixed(2).replace('.', ',') : n.toFixed(2));
const velo = () => $('#velo'), mod = () => $('#modale');
/** Apre una finestra e aspetta il tocco su un elemento con data-r. */
export function finestra(html: string, cls = '', dopo?: (m: HTMLElement, chiudi: (r: string) => void) => void): Promise<string> {
  const m = mod(); m.className = cls; m.innerHTML = html; velo().hidden = false; m.scrollTop = 0; (m.querySelector('[data-r]') as HTMLElement | null)?.focus({ preventScroll: true });
  return new Promise(ok => {
    const fine = (r: string) => { m.onclick = null; velo().hidden = true; m.innerHTML = ''; ok(r); };
    m.onclick = e => { const b = (e.target as HTMLElement).closest('[data-r]') as HTMLElement | null; if (b && b.getAttribute('aria-disabled') !== 'true') { suona('tocco'); fine(b.dataset.r!); } }; dopo?.(m, fine);
  });
}
const col = (p: number): [string, string] => (p < 0 ? ['#cbb892', '#fff6da'] : CONTRADE[p].colori);
const nome = (p: number, i: number) => (p < 0 ? (TERRITORI[i].tipo === 'selvaggio' && !TERRITORI[i].speciale ? tr`Cinghiali` : tr`Guarnigione`) : CONTRADE[p].nome);
export const mucchio = (u: { t: UnitaId; liv?: number }[], p: number) => `<div class="mucchio">${u.map(x => svg(x.t, ...col(p), 64, x.liv)).join('')}</div>`;

export async function chiediAttacco(g: Partita, da: number, a: number, u: Unita[]): Promise<Ordine | null> {
  const p = g.terr[da].di, q = g.terr[a].di, d = g.terr[a].u, O: [Ordine, string, string][] = [['carica', tr`Carica`, tr`Primo round +50%`], ['tieni', tr`Tieni botta`, tr`Danni subiti -12%`], ['ritirata', tr`Prudenza`, tr`Persa metà, ci si ritira`]];
  let o: Ordine = previsione(g, p, u, a, 'carica') >= previsione(g, p, u, a, 'tieni') ? 'carica' : 'tieni'; const op = opzioni(g, p, a), n: string[] = [];
  if ((op.attD ?? 1) > 1) n.push(tr`Il nemico difende con +${Math.round(((op.attD ?? 1) - 1) * 100)}%.`); if ((op.attD ?? 1) < 1) n.push(tr`Sono tutti in cucina: difendono peggio.`);
  const ntr = d.filter(x => x.trincea).length; if (ntr) n.push(ntr === 1 ? tr`Una truppa nemica è trincerata: subisce meno danni.` : tr`${ntr} truppe nemiche sono trincerate: subiscono meno danni.`);
  if (TERRITORI[a].speciale === 'caldara') n.push(tr`Zaffata di zolfo: attacchi con il 20% in meno.`); if (!u.every(tira) && op.ruggitoA) n.push(tr`Il Leone delle Rovine ruggisce per te: al primo round loro non colpiscono.`); if (!u.every(tira) && op.ruggitoD) n.push(tr`Occhio: il Leone delle Rovine ruggisce per loro. Al primo round i tuoi non colpiscono.`); if (g.terr[a].sagra) n.push(tr`C'è una sagra: se vinci mangi tutto e prendi ${REGOLE.sagraRubata} €.`);
  const loro = (op.mD ?? []).map(nomeMig); if (loro.length) n.push(tr`Dalla Pro Loco hanno: ${loro.join(', ')}.`);
  const daCasa = u.filter(tira), soloTiro = daCasa.length === u.length, risp = d.filter(tira).length;
  if (daCasa.length) n.unshift(soloTiro ? tr`Chi tira resta a casa: fa danni ma non entra. Se il territorio rimane vuoto, poi può entrarci chiunque.` : daCasa.length === 1 ? tr`Una truppa tira da casa prima dello scontro e non entra.` : tr`${daCasa.length} truppe tirano da casa prima dello scontro e non entrano.`); if (daCasa.length && risp) n.push(risp === 1 ? tr`Un difensore può rispondere al tiro.` : tr`${risp} difensori possono rispondere al tiro.`);
  const r = await finestra(`<h2>${soloTiro ? tr`Tiri su ${TERRITORI[a].nome}?` : tr`Attacchi ${TERRITORI[a].nome}?`}</h2><div class="vs"><div><b>${tr`${CONTRADE[p].nome}, ${posti(u)} posti`}</b>${mucchio(u, p)}</div><div><b>${tr`${nome(q, a)}, ${posti(d)} posti`}</b>${mucchio(d, q)}</div></div>
    ${accerchiato(g, p, a) ? `<p class="cerchio">${tr`Accerchiato da ${attorno(g, p, a)} lati: +${Math.round(REGOLE.accerchiaBonus * 100)}% di danni.`}</p>` : ''}${soloTiro ? '' : `<div class="prob" role="img"><i></i><b id="pt"></b></div><div class="ordini">${O.map(x => `<button data-o="${x[0]}">${x[1]}<small>${x[2]}</small></button>`).join('')}</div>`}${n.length ? `<p class="nota">${n.join(' ')}</p>` : ''}<div class="fila"><button data-r="no">${tr`Lascia stare`}</button><button class="si" data-r="si">${soloTiro ? tr`Tira` : tr`Attacca`}</button></div>`, '', m => {
    if (soloTiro) return; const agg = () => { const v = Math.round(previsione(g, p, u, a, o, 300) * 100); $('#pt', m).textContent = v + '%'; $('.prob', m).setAttribute('aria-label', tr`Vinci ${v} volte su 100`); $('.prob i', m).style.width = v + '%'; m.querySelectorAll<HTMLElement>('[data-o]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.o === o))); };
    m.querySelectorAll<HTMLElement>('[data-o]').forEach(b => (b.onclick = () => { o = b.dataset.o as Ordine; suona('tocco'); agg(); })); agg();
  });
  return r === 'si' ? o : null;
}
const VINTE = ['Stasera offre la contrada.', 'Il parroco suona le campane.', 'Al bar se ne parlerà per anni.', 'E adesso chi lo dice alla nonna?'], PERSE = ['Era colpa dell\'arbitro.', 'Si torna a casa a testa alta e a panza vuota.', 'La prossima volta senza vino a pranzo.', 'Ufficialmente era solo una passeggiata.'];
export async function mostraBattaglia(m: Mossa, io: number): Promise<void> {
  if (!m.esito) return; const E = m.esito, vita = new Map<number, number>(), max = new Map<number, number>();
  const lato = (l: Unita[], d: boolean) => { const n = l.length, righe = Math.max(1, Math.ceil(n / 4)); return l.map((u, i) => { vita.set(u.id, u.h); max.set(u.id, vitaDi(u)); const r = i % righe, k = i / righe | 0, x = (d ? 80 - k * 13 : 3 + k * 13) + (r % 2 ? (d ? -4 : 4) : 0), y = 31 + (righe > 1 ? r * (45 / (righe - 1)) : 24); const q = inArena(u.t, ...col(d ? m.contro : m.p), u.liv), X = Math.max(0, Math.min(100 - q.l, x + (19 - q.l) / 2)); // si allarga dal centro e i piedi restano in fila
    return `<div class="u ${d ? 'd' : 'a'}" id="u${u.id}" style="left:${X}%;top:${y}%;width:${q.l}%;margin-top:${19 - q.l * q.piena}%;--su:${(q.piena - 1) * 100}%;z-index:${r + 1}"><div class="vita"><i></i></div>${u.liv ? '<em class="grado">★</em>' : ''}${svg(u.t, ...col(d ? m.contro : m.p), 64, u.liv)}</div>`; }).join(''); };
  await finestra(`<h2>${TERRITORI[m.a].nome}</h2><div class="arena" style="background-image:${campoBattaglia()}"><div class="scritta">${tr`${nome(m.p, m.a)} contro ${nome(m.contro, m.a)}`}</div>${lato(m.prima.a, false)}${lato(m.prima.d, true)}</div><p id="esito" class="nota centro">${tr`Volano parole grosse…`}</p><button id="avanti" class="si">${tr`Salta`}</button>`, '', async (el, chiudi) => {
    let salta = false, finito = false; const A = $('.arena', el), b = $('#avanti', el), bar = (id: number) => { const u = $('#u' + id, el); if (!u) return; const k = Math.max(0, vita.get(id)! / max.get(id)!), i = $('i', u); i.style.width = (k > 0 ? Math.max(5, k * 100) : 0) + '%'; i.className = k < .4 ? 'b' : ''; u.classList.toggle('via', k <= 0); };
    b.onclick = () => { if (finito) chiudi('ok'); else salta = true; }; for (const id of vita.keys()) bar(id); if (!matchMedia('(prefers-reduced-motion:reduce)').matches) await pausa(450);
    for (const r of E.round) {
      const bot = dopoRound(vita, r.colpi); for (const c of r.colpi) { if (!salta) { const u = $('#u' + c.da, el); if (u) u.style.transform = `translateX(${u.classList.contains('d') ? -13 : 13}px)`; } }
      if (!salta) { await pausa(150); if (r.colpi.length) suona('botta'); }
      for (const [id, d] of bot) { if (!salta) { const u = $('#u' + id, el); if (u) { const s = document.createElement('div'); s.className = 'bot'; s.textContent = d ? '-' + Math.max(1, Math.round(d)) : tr`mancato`; s.style.left = u.offsetLeft + u.offsetWidth * .3 + 'px'; s.style.top = u.offsetTop + 'px'; A.append(s); setTimeout(() => s.remove(), 650); } } }
      const vivi = new Set([...vita].filter(v => v[1] > 0).map(v => v[0])); for (const id of bot.keys()) if (vivi.has(id) || vita.get(id)! <= 0) bar(id);
      el.querySelectorAll<HTMLElement>('.u').forEach(u => (u.style.transform = '')); if (!salta) await pausa(Math.max(170, 430 - E.round.length * 9));
    }
    const resta = new Set([...E.a, ...E.d].map(u => u.id)); for (const u of [...E.a, ...E.d]) vita.set(u.id, u.h); for (const id of vita.keys()) { if (!resta.has(id)) vita.set(id, 0); bar(id); }
    const tiro = m.prima.a.every(tira), caduti = m.prima.d.length - E.d.length, colpiti = Math.round(E.round.flatMap(r => r.colpi).filter(c => m.prima.a.some(u => u.id === c.da)).reduce((s, c) => s + c.danno, 0));
    const bene = tiro ? m.p === io : (m.p === io) === E.vinta, f = bene ? VINTE : PERSE; suona(bene ? 'vinta' : 'persa');
    $('#esito', el).innerHTML = tiro ? `<b>${tr`${nome(m.p, m.a)} tira su ${TERRITORI[m.a].nome}.`}</b> ${!caduti ? tr`${colpiti} danni.` : caduti === 1 ? tr`${colpiti} danni, una truppa fuori gioco.` : tr`${colpiti} danni, ${caduti} truppe fuori gioco.`} ${E.d.length ? '' : tr`È rimasto vuoto: ora basta entrare.`}` : `<b>${E.vinta ? tr`${nome(m.p, m.a)} prende ${TERRITORI[m.a].nome}.` : E.ritirata ? tr`${nome(m.p, m.a)} si ritira.` : tr`${TERRITORI[m.a].nome} resiste.`}</b> ${m.rubata ? tr`Trovata una sagra: +${REGOLE.sagraRubata} €.` + ' '  : ''}${m.giro?.a || m.giro?.d ? tr`L'oste ${tr(CONTRADE[m.giro.a ? m.p : m.contro].di)} offre un giro a tutti. Alla salute!` + ' ' : ''}${tr(f[m.a % f.length])}`; finito = true; b.textContent = tr`Avanti`;
  });
}

export function chiediOfferta(g: Partita, t: UnitaId): Promise<number> {
  const e = g.gioc[g.io].euro, U = UNITA[t], puo = e >= REGOLE.offertaMin; let o = puo ? REGOLE.offertaMin : 0;
  return finestra(`<h2>${tr`C'è uno in piazza`}</h2>${svg(t, ...CONTRADE[g.io].colori, 150)}<h3>${U.nome}</h3><p class="storia">${tr(SCHEDE[t].storia)}</p><p>${U.nota} ${tr`Vita ${U.vita}, attacco ${attaccoDi(t)}. Resta finché non viene sconfitto.`}</p>
    ${puo ? `<p class="nota">${tr`Offerta segreta: vince chi paga di più. Hai ${e} €, compreso l'incasso di questo turno.`}</p><div class="offerta"><button data-d="-50" aria-label="Meno 50">−50</button><button data-d="-10" aria-label="Meno 10">−</button><output></output><button data-d="10" aria-label="Più 10">+</button><button data-d="50" aria-label="Più 50">+50</button></div>` : `<p>${tr`Servono almeno ${REGOLE.offertaMin} € e tu ne hai ${e}. Peccato.`}</p>`}
    <div class="fila" style="width:100%"><button data-r="0">${tr`Passo`}</button>${puo ? `<button class="si" data-r="ok">${tr`Offri`}</button>` : ''}</div>`, 'centro', m => { const q = () => { const x = m.querySelector('output'); if (x) x.textContent = o + ' €'; }; m.querySelectorAll<HTMLElement>('[data-d]').forEach(b => (b.onclick = () => { o = Math.max(REGOLE.offertaMin, Math.min(e, o + +b.dataset.d!)); suona('tocco'); q(); })); q(); }).then(r => (r === 'ok' ? o : 0));
}

/** La corsa: si alternano i due piedi. Restituisce il tempo in secondi. rivale = [contrada, tempo]. */
export async function corsa(g: Partita, rivale: [number, number] | null, /** In allenamento si parte subito: presentazione e premi non servono. */ prova = false): Promise<number> {
  const io = g.io, bimbi = g.evento === 'caratello', b = bimbi ? undefined : bigonzo(g, io)!, salute = b ? b.h / vitaDi(b) : 1, forza = .82 + .18 * salute, squadra = (p: number, dim = 64) => bimbi ? caratello(...CONTRADE[p].colori, dim) : svg('bigonzo', ...CONTRADE[p].colori, dim, bigonzo(g, p)?.liv); let tempo = 0;
  const s = prova ? 'via' : await finestra(`<h2>${bimbi ? tr`Corsa del Caratello` : rivale ? tr`Corsa del Bigonzo` : tr`Provaccia`}</h2><p>${rivale ? tr`Sul Corso contro ${CONTRADE[rivale[0]].nome}. Chi arriva primo prende ${bimbi ? REGOLE.premioCaratello : REGOLE.premioCorsa} €.` : tr`Si corre da soli, di notte, contro il cronometro. Il tempo decide con chi correrai al Palio.`} ${tr`Tocca <b>sinistra</b> e <b>destra</b> alternandoli, più svelto che puoi. Se sbagli piede inciampi.`}</p>
    ${squadra(io, 120)}<div class="fila" style="width:100%"><button data-r="auto">${tr`Fai correre loro`}</button><button class="si" data-r="via">${tr`Via!`}</button></div>`, 'centro');
  if (s === 'auto') return +(10.4 - 1.6 * salute + Math.random() * 1.6).toFixed(2);
  await finestra(`<div class="crono">${numero(0)}</div><div class="pista" style="background-image:${corso(!!rivale)}"><div class="riga"></div>${rivale ? `<div class="corre r" style="top:34%">${squadra(rivale[0])}</div>` : ''}<div class="corre io" style="top:${rivale ? 55 : 48}%">${squadra(io)}</div></div><div class="piedi"><button data-p="0" class="ora">${tr`Sinistra`}</button><button data-p="1">${tr`Destra`}</button></div>`, '', (m, chiudi) => {
    let x = 0, v = 0, piede = 0, t0 = 0, ult = 0, via = true; const L = $('.pista', m).clientWidth, mio = $('.io', m), suo = $('.r', m), riga = $('.riga', m), B = m.querySelectorAll<HTMLElement>('[data-p]'), cr = $('.crono', m);
    const passo = (p: number) => { if (!via) return; if (!t0) t0 = ult = performance.now(); if (p === piede) { v += 2.6 * forza; piede = 1 - p; suona('passo'); } else v *= .6; B.forEach((e, i) => e.classList.toggle('ora', i === piede)); };
    B.forEach(e => (e.onpointerdown = ev => { ev.preventDefault(); passo(+e.dataset.p!); })); const tasti = (e: KeyboardEvent) => { if (e.repeat) return; if (e.key === 'ArrowLeft') passo(0); if (e.key === 'ArrowRight') passo(1); }; addEventListener('keydown', tasti);
    const f = (t: number) => {
      if (t0) { const dt = Math.min(.1, (t - ult) / 1000); ult = t; x += v * dt; v *= Math.exp(-1.6 * dt); tempo = (t - t0) / 1000; }
      const cam = Math.max(0, x - 25), k = L / 75, sal = Math.abs(Math.sin(x * 1.1)) * 5; mio.style.transform = `translate(${(x - cam) * k - 30}px,${-sal}px)`; if (suo) { const y = Math.min(100, tempo / rivale![1] * 100); suo.style.transform = `translate(${(y - cam) * k - 30}px,${-Math.abs(Math.sin(y * 1.1)) * 5}px)`; }
      $('.pista', m).style.backgroundPositionX = Math.round(-cam * k * .8) + 'px'; riga.style.left = (100 - cam) * k + 40 + 'px'; cr.textContent = numero(tempo);
      if (x >= 100 || tempo > 25) { via = false; removeEventListener('keydown', tasti); suona(!rivale || tempo < rivale[1] ? 'vinta' : 'persa'); setTimeout(() => chiudi('ok'), 900); } else requestAnimationFrame(f);
    }; requestAnimationFrame(f);
  });
  return +tempo.toFixed(2);
}
export function manuale(cap = 'regole') {
  // nel browser il tasto indietro chiude il manuale invece di uscire dal gioco; nell'app ci pensa window.indietro
  let mio = false; const via = () => { mio = false; document.querySelector<HTMLElement>('#modale.manuale [data-r=ok]')?.click(); };
  if (!nellApp()) try { history.pushState({ manuale: true }, ''); mio = true; addEventListener('popstate', via, { once: true }); } catch { /* dentro certe pagine non si può */ }
  return finestra(`${copertina()}<nav class="capitoli">${CAPITOLI.map(c => `<button data-cap="${c.id}">${tr(c.nome)}</button>`).join('')}<button class="chiudi" data-r="ok" aria-label="${tr`Chiudi il manuale`}">✕ ${tr`Chiudi`}</button></nav><div id="pagina"></div><button class="si" data-r="ok">${tr`Chiudi il manuale`}</button>`, 'manuale', m => {
    const apri = (id: string) => { $('#pagina', m).innerHTML = CAPITOLI.find(c => c.id === id)!.html(); m.querySelectorAll<HTMLElement>('[data-cap]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.cap === id))); m.scrollTop = 0; };
    m.querySelectorAll<HTMLElement>('[data-cap]').forEach(b => (b.onclick = () => { suona('tocco'); apri(b.dataset.cap!); })); apri(cap);
  }).then(r => { removeEventListener('popstate', via); if (mio) history.back(); return r; });
}
export { stemma };
/** L'evento del turno, col suo quadretto. Con le scelte restituisce la risposta, 0 o 1. */
/** L'ultima risposta data a un evento: serve a sapere se si è andati dal giudice. */
export let risposta = 1;
export async function mostraEvento(g: Partita, scegli: boolean): Promise<number> {
  const E = EVENTI[g.evento!], S = scegli ? E.scelte : undefined;
  const r = await finestra(`<p>${tr`Turno ${g.turno}`}</p><h2>${E.nome}</h2>${quadro(g.evento!, (g.evento === 'infortunio' || g.evento === 'palestra' || g.evento === 'vecchina') && g.toccato ? g.toccato.p : g.io)}<p>${E.testo}${E.dettaglio && g.evento !== 'bando' ? ` <b>${E.dettaglio(g)}</b>` : ''}${E.mio ? ` <b>${E.mio(g)}</b>` : ''}</p>${S ? `<div class="scelte">${S.map((s, i) => `<button data-r="s${i}" aria-disabled="${!!s.puo && !s.puo(g, g.io)}">${s.dice?.(g, g.io) ?? s.testo}</button>`).join('')}</div><p class="nota">${tr`Hai ${g.gioc[g.io].euro} €.`}</p>` : `<button class="si" data-r="ok">${tr`Va bene`}</button>`}`, 'evento centro');
  return (risposta = r === 's0' ? 0 : 1);
}
