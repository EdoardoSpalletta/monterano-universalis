import { BASE, CONTRADE, REGOLE, TERRITORI, TRUPPE, UNITA, type UnitaId } from '../core/dati.ts';
import { trattoreSolo, posti, tira, vitaDi, type Unita } from '../core/battaglia.ts';
import { accerchiato, aggiornaSalvataggio, bigonzo, chiudiAsta, chiudiTurno, classifica, contromano, renditaDi, colonizza, congeda, giorno, MODI, serviLuoghi, stanchi, corri, nomeUnita, corre, premia, èCasa, faiSagra, incassoSagra, iniziaGiocatore, iniziaTurno, mete, miei, muovi, nota, haMig, nuovaPartita, nuovoTorneo, turniDi, casaDi, OLMATE, perchéNonColonizzo, perchéNonRecluto, perchéNoSagra, prezzo, prezzoGrado, promuovi, pronta, protetta, puòMuovere, ruggitoFra, siFerma, recluta, rendita, SPECIALI, T, tempoComputer, vitto, type Difficolta, type Modo, type Mossa, type Partita, type Tiro } from '../core/gioco.ts';
import { EVENTI, rispondi, sentenza } from '../core/eventi.ts'; import { offertaIA, turnoIA } from '../core/ia.ts';
import { lingua, LINGUE, mancanti, scegliLingua, tr, type Lingua } from '../lingue/testi.ts'; import { VERSIONE } from '../versione.ts'; import { avviaAggiornamenti } from './aggiorna.ts'; import { avviaWeb, tastiera, tastoIndietro } from './web.ts'; import { scenaTitolo } from './scenari.ts'; import { spedisciCartolina } from './cartolina.ts'; import { Mappa } from './mappa.ts'; import { coppa, disegnoCoppa, nomeCoppa, segnaVittoria } from './coppe.ts'; import { bandiera, svg, stemma } from './sprite.ts'; import { meravigliaSvg } from './figure.ts'; import { cambiaMuto, muto, suona } from './suoni.ts';
import { vestiMenu } from './cornici.ts'; import { giocaInsieme, type Banco, type Insieme } from './insieme.ts'; import { salaQui } from '../rete/filo.ts';
import { $, mostraEvento, risposta, chiediAttacco, chiediOfferta, corsa, finestra, mostraBattaglia, numero, pausa, manuale } from './finestre.ts'; import { rendite } from './manuale.ts'; import { quadro } from './quadri.ts'; import { mostraNovità, novitàDaVedere } from './novita.ts'; import { annunciaLivello, daComprare, ricerca, siApre } from './ricerca.ts'; import { PROLOCO } from '../core/proloco.ts'; import { Lezione, pagina, presentaTorneo, type Campo } from './tutorial.ts'; import { vicini } from '../core/torneo.ts';

vestiMenu(); const CHIAVE = 'monterano-universalis-1', CHIAVE_TORNEO = 'monterano-torneo'; let g: Partita, mappa: Mappa, scelto = -1, presi = new Set<number>(), occupato = false; /** Truppe scelte altrove che possono venire nel territorio aperto: partono solo dal bottone. */ let arrivo: { da: number; ids: number[] } | null = null;
const leggi = (torneo = false): Partita | null => { try { const x = JSON.parse(localStorage.getItem(torneo ? CHIAVE_TORNEO : CHIAVE) || 'null'); return x && x.v === 1 && !x.finita ? aggiornaSalvataggio(x) : null; } catch { return null; } };
/** Partita con altre persone: lo stato va a chi ospita invece che nel salvataggio. */
let insieme: Insieme | null = null;
const salva = () => { if (insieme) { insieme.manda({ k: 'stato', g }); return; } if (lezione) return; try { localStorage.setItem(g.torneo ? CHIAVE_TORNEO : CHIAVE, JSON.stringify(g)); } catch { /* si gioca senza salvataggio */ } };
const scorda = (torneo = false) => { if (insieme) return; try { localStorage.removeItem(torneo ? CHIAVE_TORNEO : CHIAVE); } catch { /* niente da fare */ } };
/** Iconcine 12x12 del distretto e delle monete: rettangoli [x, y, larghezza, altezza, colore]. */
const ICONE: Record<string, [number, number, number, number, string][]> = {
  commerciale: [[1, 1, 10, 1, '#2b1a26'], [1, 2, 2, 3, '#c0202c'], [3, 2, 2, 3, '#fff6e4'], [5, 2, 2, 3, '#c0202c'], [7, 2, 2, 3, '#fff6e4'], [9, 2, 2, 3, '#c0202c'], [1, 5, 1, 6, '#2b1a26'], [10, 5, 1, 6, '#2b1a26'], [2, 7, 8, 3, '#b9763a'], [3, 6, 2, 1, '#e2483d'], [6, 6, 2, 1, '#6fb54a'], [2, 10, 8, 1, '#2b1a26']],
  urbanizzato: [[5, 0, 2, 1, '#2b1a26'], [4, 1, 4, 1, '#c0502c'], [3, 2, 6, 1, '#c0502c'], [2, 3, 8, 1, '#c0502c'], [1, 4, 10, 1, '#c0502c'], [0, 5, 12, 1, '#2b1a26'], [1, 6, 10, 5, '#f6d9a8'], [5, 7, 2, 4, '#7a4a2c'], [2, 7, 2, 2, '#5fa8c8'], [8, 7, 2, 2, '#5fa8c8'], [1, 11, 10, 1, '#2b1a26']],
  agricolo: [[5, 3, 2, 9, '#5f8a2e'], [5, 0, 2, 3, '#e0a820'], [3, 2, 2, 2, '#e0a820'], [7, 2, 2, 2, '#e0a820'], [3, 5, 2, 2, '#e0a820'], [7, 5, 2, 2, '#e0a820'], [2, 4, 1, 1, '#b07a10'], [9, 4, 1, 1, '#b07a10'], [2, 7, 1, 1, '#b07a10'], [9, 7, 1, 1, '#b07a10'], [2, 11, 8, 1, '#8a5838']],
  selvaggio: [[4, 0, 4, 1, '#2f7a4a'], [2, 1, 8, 2, '#3f9a48'], [1, 3, 10, 3, '#3f9a48'], [2, 6, 8, 2, '#2f7a4a'], [3, 2, 3, 1, '#8ccf52'], [6, 4, 3, 1, '#8ccf52'], [5, 8, 2, 4, '#7a4a2c']],
  soldi: [[3, 0, 6, 1, '#2b1a26'], [1, 1, 10, 10, '#2b1a26'], [0, 3, 12, 6, '#2b1a26'], [3, 11, 6, 1, '#2b1a26'], [3, 1, 6, 10, '#ffc93c'], [1, 3, 10, 6, '#ffc93c'], [2, 2, 8, 8, '#ffc93c'], [3, 2, 3, 1, '#fff1b0'], [2, 3, 1, 3, '#fff1b0'], [5, 3, 4, 1, '#8a5a10'], [4, 4, 1, 4, '#8a5a10'], [5, 8, 4, 1, '#8a5a10'], [3, 5, 4, 1, '#8a5a10']] };
const icona = (k: string) => `<svg class="icona" viewBox="0 0 12 12" shape-rendering="crispEdges" aria-hidden="true">${ICONE[k].map(([x, y, w, h, c]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`).join('')}</svg>`;
const TIPO = { commerciale: 'Commerciale', urbanizzato: 'Urbanizzato', agricolo: 'Agricolo', selvaggio: 'Selvaggio' };
const BREVE: Partial<Record<UnitaId, string>> = { leone: 'Leone', castello: 'Castello', supercastagnaro: 'Caldarrost.', aquila: 'Aquila', orso: 'Orso', spruzzatore: 'Bagnino' };
const LUOGO = { rovine: 'Ogni 4 turni il Leone ruggisce: il nemico salta il primo round. I turisti pagano il biglietto.', caldara: 'Zaffata di zolfo: chi la attacca perde il 20%.', altieri: 'Benedizione papale: rende 20 € in più, sagre +20%.' };

const MODO: Record<Modo, [string, string]> = { palio: ['Palio', 'Venti turni: vince chi ha più territori.'], totale: ['Controllo totale', 'Si finisce quando resta una contrada sola.'], dominio: ['Dominio', 'Vince chi controlla le tre meraviglie.'] };

function avviso(x: string, ms = 2600) { const d = document.createElement('div'); d.textContent = x; const a = $('#avviso'); a.append(d); while (a.children.length > 3) a.firstChild!.remove(); setTimeout(() => d.remove(), ms); }

/* ---------- lingua ---------- */
function cambiaLingua(l: Lingua, ricorda = true) { scegliLingua(l); if (ricorda) try { localStorage.setItem('mu-lingua', l); } catch { /* vale solo per questa volta */ } document.querySelectorAll<HTMLElement>('[data-t]').forEach(e => (e.textContent = tr(e.dataset.t!))); }
/** La lingua scelta nelle Impostazioni; al primo avvio italiano se il telefono è in italiano, altrimenti inglese. */
function linguaSalvata(): Lingua { try { const l = localStorage.getItem('mu-lingua') as Lingua; if (LINGUE.includes(l)) return l; } catch { /* si va con quella del telefono */ } return /^it\b/i.test(navigator.language || 'it') ? 'it' : 'en'; }

const NOMI: Record<Lingua, string> = { it: 'Italiano', en: 'English' };
/** Lingua e suoni. Ogni lingua ha nome scritto e bandiera, così si trova anche senza capire il resto. Si apre dal titolo e da Notizie. */
async function impostazioni() {
  for (;;) {
    const r = await finestra(`<h2>${tr`Impostazioni`}</h2><div role="group" aria-labelledby="t-lingua"><h3 id="t-lingua">${tr`Lingua`}</h3><div class="lingue">${LINGUE.map(l => `<button data-r="l-${l}" lang="${l}" aria-pressed="${l === lingua()}"><span>${NOMI[l]}</span>${bandiera(l, 36)}</button>`).join('')}</div></div>
      <div role="group" aria-labelledby="t-suoni"><h3 id="t-suoni">${tr`Suoni`}</h3><div class="fila"><button data-r="si-suoni" aria-pressed="${!muto}">${tr`Accesi`}</button><button data-r="no-suoni" aria-pressed="${muto}">${tr`Spenti`}</button></div></div><button data-r="novita">${tr`Che cosa c'è di nuovo`}</button><button class="si" data-r="no">${tr`Chiudi`}</button>`);
    if (r === 'novita') await mostraNovità(); else if (r.startsWith('l-')) cambiaLingua(r.slice(2) as Lingua); else if (r === 'si-suoni') { if (muto) { cambiaMuto(); suona('tocco'); } } else if (r === 'no-suoni') { if (!muto) cambiaMuto(); } else return;
  }
}

/* ---------- schermata iniziale ---------- */
const INGRANAGGIO = '<svg viewBox="0 0 16 16" width="22" height="22" shape-rendering="crispEdges" aria-hidden="true"><path fill="#2b1a26" d="M6 0h4v2h1V1h3v1h1v3h-1v1h2v4h-2v1h1v3h-1v1h-3v-1h-1v2H6v-2H5v1H2v-1H1v-3h1v-1H0V6h2V5H1V2h1V1h3v1h1z"/><path fill="#a9713f" d="M7 1h2v2h2V2h2v1h1v2h-1v2h2v2h-2v2h1v2h-1v1h-2v-1H9v2H7v-2H5v1H3v-1H2v-2h1V9H1V7h2V5H2V3h1V2h2v1h2z"/><path fill="#2b1a26" d="M6 5h4v1h1v4h-1v1H6v-1H5V6h1z"/><path fill="#f1d69b" d="M7 6h2v1h1v2H9v1H7V9H6V7h1z"/></svg>';
const CESTINO = '<svg viewBox="0 0 16 18" width="20" height="22" shape-rendering="crispEdges" aria-hidden="true"><path fill="currentColor" d="M5 0h6v2h4v3H1V2h4zM2 6h12v12H2z"/><path fill="#f1d69b" d="M5 8h1v8H5zM8 8h1v8H8zM11 8h1v8h-1z"/></svg>';
let statoVersione = '', nuovoApk: { v: string; url: string } | null = null;
const scriviVersione = () => { const e = document.getElementById('versione'); if (e) e.textContent = statoVersione || 'v' + VERSIONE; };
const mostraApk = () => { const d = document.querySelector('#titolo .dentro'); if (!d || !nuovoApk || document.getElementById('nuovoapk')) return; const a = document.createElement('a'); a.id = 'nuovoapk'; a.className = 'si'; a.href = nuovoApk.url; a.target = '_blank'; a.rel = 'noopener'; a.textContent = tr`Installa la versione ${nuovoApk.v}`; d.children[0].after(a); };
/** La pagina Tutorial: primi passi, torneo e allenamento. */
let suTutorial = 0; const apriTutorial = () => {
  chiudiLezione(); $('#gioco').hidden = true; $('#titolo').hidden = false; pagina(() => { titolo(); $('#titolo').scrollTop = suTutorial; $('#impara').focus({ preventScroll: true }); }, n => { lezione = new Lezione(campo); void lezione.inizia(n); }, () => void apriTorneo(), leggi(true)?.turno ?? 0);
};
async function apriTorneo() {
  const s = leggi(true), r = await presentaTorneo(s?.turno ?? 0); if (r === 'riprendi' && s) { g = s; entra(); disegna(); } else if (r === 'si') { g = nuovoTorneo((Math.random() * 2 ** 31) | 0); entra(); await nuovoTurno(); }
}
/** La lezione in corso: guarda ogni mossa e dice che cosa fare. */
let lezione: Lezione | null = null; const chiudiLezione = () => { lezione?.chiudi(); lezione = null; };
const campo: Campo = {
  apri: x => { g = x; entra(); disegna(); }, vista: () => ({ g, scelto, presi, arrivo }), occupato: () => occupato, freccia: i => mappa?.freccia(i), avviso: x => avviso(x), esci: () => apriTutorial(),
  turno: r => { scelto = -1; avviso(tr`Turno ${g.turno}: ${'+' + r.incasso} €` + (r.sagra ? tr`, sagra +${r.sagra} €` : '')); suona('soldi'); disegna(); },
};
/** Il titolo riempie la riga ma non esce mai: Android può ingrandire i caratteri per conto suo, quindi si misura quanto è venuto largo davvero. */
function stringiTitolo() { const h = document.querySelector<HTMLElement>('#titolo h1'); if (!h || !h.clientWidth) return; h.style.setProperty('--entra', '1'); const k = h.clientWidth / h.scrollWidth; if (k < 1) h.style.setProperty('--entra', String(Math.floor(k * 98) / 100)); }
new MutationObserver(stringiTitolo).observe($('#titolo'), { childList: true }); addEventListener('resize', stringiTitolo); void document.fonts?.load('40px "Jersey 10"').then(stringiTitolo); document.fonts?.addEventListener('loadingdone', stringiTitolo); // misurato col carattere di riserva verrebbe troppo piccolo
function titolo() {
  chiudiLezione(); $('#gioco').hidden = true; const t = $('#titolo'); t.hidden = false; const s = leggi(); let diff: Difficolta = 'normale', modo: Modo = 'palio';
  t.innerHTML = `<div class="scena" style="background-image:${scenaTitolo()}"></div>
    <div class="dentro"><div><h1>Monterano Universalis</h1><p class="sotto">${tr`La guerra dei bigonzi`}</p><p>${tr`Sei contrade, un paese, troppo vino. Prendi territori, fai sagre e porta il Bigonzo alla vittoria.`}</p></div>
    ${s ? `<div class="salvata"><button class="si" id="continua">${tr`Continua con ${CONTRADE[s.io].nome}, turno ${s.turno}`}</button><button id="cestino" aria-label="${tr`Cancella la partita salvata`}">${CESTINO}</button></div>` : ''}<div class="fila due"><button id="impara">${tr`Tutorial`}</button><button id="insieme">${tr`Gioca insieme`}</button></div><div><h2>${tr`Modalità`}</h2><div class="fila modi">${MODI.map(d => `<button data-m="${d}" aria-pressed="${d === modo}">${tr(MODO[d][0])}</button>`).join('')}</div><p id="modo" class="nota">${tr(MODO[modo][1])}</p></div><h2>${tr`Scegli la contrada`}</h2>
    <div class="contrade">${CONTRADE.map((c, i) => `<button data-c="${i}"><span class="blasone">${stemma(...c.colori, 46)}</span><b>${c.nome}</b><small>${c.bonus}. ${UNITA[c.speciale].nome}.</small></button>`).join('')}</div>
    <div><p style="margin-bottom:6px">${tr`Avversari`}</p><div class="fila">${(['facile', 'normale', 'difficile'] as Difficolta[]).map(d => `<button data-d="${d}" aria-pressed="${d === diff}">${tr(d[0].toUpperCase() + d.slice(1))}</button>`).join('')}</div></div>
    <div class="fila"><button id="reg">${tr`Manuale di gioco`}</button><button id="opzioni">${tr`Impostazioni`}${INGRANAGGIO}</button></div></div><div id="versione">${statoVersione || 'v' + VERSIONE}</div>`; if (nuovoApk) mostraApk();
  /** La coppa sullo stemma, per la modalità scelta. */
  const coppe = () => t.querySelectorAll<HTMLElement>('[data-c]').forEach(b => { b.querySelector('.coppa')?.remove(); const n = coppa(modo, +b.dataset.c!); if (n) b.querySelector('.blasone')!.insertAdjacentHTML('beforeend', disegnoCoppa(n, 26)); }); coppe();
  t.querySelectorAll<HTMLElement>('[data-d]').forEach(b => (b.onclick = () => { diff = b.dataset.d as Difficolta; suona('tocco'); t.querySelectorAll('[data-d]').forEach(x => x.setAttribute('aria-pressed', String(x === b))); }));
  t.querySelectorAll<HTMLElement>('[data-m]').forEach(b => (b.onclick = () => { modo = b.dataset.m as Modo; suona('tocco'); t.querySelectorAll('[data-m]').forEach(x => x.setAttribute('aria-pressed', String(x === b))); $('#modo').textContent = tr(MODO[modo][1]); coppe(); }));
  t.querySelectorAll<HTMLElement>('[data-c]').forEach(b => (b.onclick = async () => {
    const i = +b.dataset.c!, c = CONTRADE[i], U = UNITA[c.speciale]; suona('tocco');
    const r = await finestra(`<div class="testa">${stemma(...c.colori, 66)}<div><h2>${c.nome}</h2><p>${tr`Parti da ${[c.casa, ...c.altri].join(', ')}.`}</p></div></div><div class="testa">${svg(c.speciale, ...c.colori, 92)}<div><b>${U.nome}</b><p>${U.nota}</p></div></div><p><b>Bonus:</b> ${c.bonus}.</p><p><b>${c.sagra}:</b> ${c.effettoSagra}.</p><div><p><b>${tr`Rendita di contrada`}:</b> ${tr`euro in più a ogni turno.`}</p>${rendite([c], modo)}</div>${coppa(modo, i) ? `<p class="vinta">${disegnoCoppa(coppa(modo, i), 30)}<span>${tr`${nomeCoppa(coppa(modo, i))}: hai già vinto con questa contrada in modalità ${tr(MODO[modo][0])}.`}</span></p>` : ''}${s ? `<p class="nota">${tr`La partita salvata andrà persa.`}</p>` : ''}<div class="fila"><button data-r="no">${tr`Indietro`}</button><button class="si" data-r="si">${tr`Gioca`}</button></div>`);
    if (r === 'si') { g = nuovaPartita(i, diff, (Math.random() * 2 ** 31) | 0, modo); g.cantina = true; entra(); await nuovoTurno(); }
  }));
  $('#opzioni').onclick = async () => { suona('tocco'); const y = t.scrollTop; await impostazioni(); titolo(); t.scrollTop = y; $('#opzioni').focus({ preventScroll: true }); };
  $('#impara').onclick = () => { suona('tocco'); suTutorial = t.scrollTop; apriTutorial(); };
  $('#reg').onclick = () => void manuale(); $('#insieme').onclick = () => { suona('tocco'); void apriInsieme(); }; if (s) {
    $('#continua').onclick = () => { suona('tocco'); g = s; entra(); disegna(); };
    $('#cestino').onclick = async () => { suona('tocco'); const r = await finestra(`<h2>${tr`Butti la partita?`}</h2><p>${tr`${CONTRADE[s.io].nome}, turno ${s.turno}. Una volta cancellata non si recupera.`}</p><div class="fila"><button data-r="no">${tr`La tengo`}</button><button class="si" data-r="si">${tr`Cancella`}</button></div>`); if (r === 'si') { scorda(); titolo(); } };
  }
}
async function apriInsieme(qui?: Parameters<typeof giocaInsieme>[1], invito?: string) { if (insieme) return; const x = await giocaInsieme(banco, qui, invito); if (!x) insieme = null; }
function entra() {
  $('#titolo').hidden = true; $('#gioco').hidden = false; scelto = -1; occupato = false;
  if (!mappa) { mappa = new Mappa($<HTMLCanvasElement>('#cv')); mappa.alTocco = tocca; $('#piu').onclick = () => mappa.zoom(1.5); $('#meno').onclick = () => mappa.zoom(1 / 1.5); }
  $('#casa').onclick = () => { const m = miei(g, g.io), c = casaDi(g, g.io); mappa.vaiA(m.includes(c) ? c : m[0], g.torneo ? 1.35 : 2.1); }; mappa.g = g; mappa.aggiorna(); requestAnimationFrame(() => requestAnimationFrame(() => { mappa.tutta(); $('#casa').click(); }));
}

/* ---------- pannelli ---------- */
function disegna() {
  if (scelto >= 0 && g.terr[scelto].di === g.io) { const ok = new Set(g.terr[scelto].u.filter(puòMuovere).map(u => u.id)); presi = new Set([...presi].filter(i => ok.has(i))); }
  mappa.g = g; mappa.aggiorna(); mappa.evidenzia(scelto, bersagli()); const c = CONTRADE[g.io], n = miei(g, g.io), e = rendita(g, g.io) - vitto(g, g.io);
  $('#hud').innerHTML = `${stemma(...c.colori, 30)}<div class="g"><span class="n">${g.gioc[g.io].euro} €</span><small>${vitto(g, g.io) ? tr`${(e >= 0 ? '+' : '') + e} a turno, vitto incluso` : tr`${(e >= 0 ? '+' : '') + e} a turno`}</small></div><div><span class="n">${n.length}</span><small>${n.length === 1 ? tr`territorio` : tr`territori`}</small></div><div><span class="n">${g.turno}${lezione ? '' : g.modo === 'palio' ? '/' + turniDi(g) : ''}</span><small>${tr`turno`}</small></div>`; $('#fine').setAttribute('aria-disabled', String(occupato)); { const b = $('#ricerca'), si = !!g.cantina && !occupato && daComprare(g, g.io); b.hidden = !g.cantina; b.textContent = PROLOCO.nome(); b.classList.toggle('pronta', si); } foglio(); lezione?.guarda();
}
const scelte = () => (scelto >= 0 && g.terr[scelto].di === g.io ? g.terr[scelto].u.filter(u => presi.has(u.id)) : []);
const bersagli = () => (occupato ? [] : mete(g, scelto, scelte()));
function chip(u: Partita['terr'][0]['u'][0], p: number, mia: boolean) {
  const k = u.h / vitaDi(u), f = mia && !puòMuovere(u), c: [string, string] = p < 0 ? ['#cbb892', '#fff6da'] : CONTRADE[p].colori;
  return `<button data-u="${u.id}" class="${f ? 'ferma' : ''}" aria-pressed="${mia && presi.has(u.id)}" aria-label="${tr`${nomeUnita(u)}, vita ${Math.ceil(u.h)}`}${u.liv ? ', ' + tr`potenziato` : pronta(u) ? ', ' + tr`può salire di grado` : ''}${u.trincea ? ', ' + tr`trincea ${u.trincea}` : ''}">${svg(u.t, ...c, 64, u.liv)}${u.liv ? '<em class="grado">★</em>' : mia && pronta(u) ? '<em class="grado su">▲</em>' : ''}${u.trincea ? `<em class="scudo" title="${tr`Trincea`}">${u.trincea}</em>` : ''}<div class="vita"><i class="${k < .4 ? 'b' : ''}" style="width:${k * 100}%"></i></div></button>`;
}
function consiglio(): string {
  const t = g.turno, d = giorno(g), m = miei(g, g.io), b = bigonzo(g, g.io);
  if (t === 1 && g.torneo) return tr`Tocca un tuo territorio (quadratino verde = truppe pronte), poi una zona gialla per attaccare. Le case delle altre contrade non si toccano fino al turno ${REGOLE.finePatto}.`;
  if (t === 1) return tr`Tocca un tuo territorio (quadratino verde = truppe pronte), poi una zona gialla per attaccare. Comincia dai cinghiali o dalle guarnigioni piccole.`;
  if (t === 2) return tr`Fai una sagra: al prossimo turno rientri con gli interessi. Scegli un posto lontano dai rivali.`;
  if (t === 3 && !g.torneo) return tr`Se hai una terra selvaggia con 2 unità, colonizzala: smette di essere un bosco e comincia a rendere.`;
  if (d < REGOLE.provaccia && !b && !stanchi(g)) return tr`Al turno ${REGOLE.provaccia} il Bigonzo costa ${REGOLE.bigonzoProvaccia} € invece di ${UNITA.bigonzo.costo}. Metti da parte qualcosa.`;
  if (d === REGOLE.provaccia && !b) return tr`Oggi il Bigonzo è scontato. Senza, resti fuori dalla Corsa.`;
  if (t === 4) return tr`Chi resta fermo si trincera e difende meglio, un gradino a turno. Lascia qualcuno di guardia sui confini.`;
  if (g.modo !== 'totale' && SPECIALI.filter(i => m.includes(i)).length === 2) return tr`Ti manca un solo luogo con la stella. Tienili tutti e tre per ${serviLuoghi(g)} turni e hai vinto.`;
  if (stanchi(g) && classifica(g)[0] === g.io) return tr`Sei in testa e hai lo slancio: attacchi più forte di tutti. Approfittane.`;
  if (stanchi(g)) return tr`${CONTRADE[classifica(g)[0]].nome} è in testa e attacca sempre più forte: toglile territori.`;
  return tr`Prima di attaccare guarda chi hai davanti: il triangolo raddoppia i danni.`;
}
/** Scelta veloce: solo quando ci sono sia truppe che tirano sia truppe da mischia pronte a partire. */
const GRUPPI = { tutte: () => true, tiro: tira, mischia: (u: Unita) => !tira(u) } as Record<string, (u: Unita) => boolean>;
function filtri(l: Unita[]): string {
  const p = l.filter(puòMuovere), n = p.filter(tira).length; if (aspetto || !n || n === p.length) return ''; const s = scelte().length, st = scelte().filter(tira).length;
  return `<div class="filtri">${([['tutte', tr`Tutte`, s === p.length], ['tiro', tr`Chi tira (${n})`, s === n && st === n], ['mischia', tr`Chi mena (${p.length - n})`, s === p.length - n && !st]] as [string, string, boolean][]).map(([k, x, su]) => `<button data-f="${k}" aria-pressed="${su}">${x}</button>`).join('')}</div>`;
}
/** Le truppe dello stesso tipo stanno vicine, nell'ordine in cui si incontrano. */
const inFila = (l: Unita[]) => { const o = [...new Set(l.map(u => u.t))]; return [...l].sort((a, b) => o.indexOf(a.t) - o.indexOf(b.t)); };
/** Quante ce n'è per tipo, senza scorrere. Nei propri territori il tocco sceglie o lascia tutte quelle del tipo. */
function conti(l: Unita[], p: number, mia: boolean): string {
  const o = [...new Set(l.map(u => u.t))]; if (o.length === l.length) return ''; const c: [string, string] = p < 0 ? ['#cbb892', '#fff6da'] : CONTRADE[p].colori;
  return `<div class="conti">${o.map(t => { const q = l.filter(u => u.t === t), m = q.filter(puòMuovere), su = mia && !aspetto && m.length > 0, k = `${svg(t, ...c, 64)}<b>×${q.length}</b>`, e = `aria-label="${UNITA[t].nome}: ${q.length}"`; return su ? `<button data-t="${t}" ${e} aria-pressed="${m.every(u => presi.has(u.id))}">${k}</button>` : `<span role="img" ${e}>${k}</span>`; }).join('')}</div>`;
}
/** Le truppe con abbastanza battaglie alle spalle: un bottone per mestiere, con la divisa che avranno. */
function gradi(l: Unita[]): string {
  const P = l.filter(pronta); if (!P.length || aspetto) return ''; const c = CONTRADE[g.io].colori;
  return `<p class="nota"><b>${tr`Esperti:`}</b> ${tr`hanno ${REGOLE.esperienza} battaglie alle spalle. Col grado prendono il ${REGOLE.grado * 100}% in più di vita e attacco.`}</p><div class="leva promo">${BASE.filter(t => P.some(u => u.t === t)).map(t => { const n = P.filter(u => u.t === t).length, e = prezzoGrado(t); return `<button data-g="${t}" aria-disabled="${g.gioc[g.io].euro < e}">${svg(t, ...c, 64, 1)}<span>${UNITA[t].nome}${n > 1 ? ` ×${n}` : ''}</span><b>${e} €</b></button>`; }).join('')}</div>`;
}
/** Il riepilogo sotto la mappa si può chiudere: resta giù finché non lo si riapre. Toccando un territorio la sua scheda si apre lo stesso. */
let giù = (() => { try { return localStorage.getItem('mu-riepilogo') === 'giu'; } catch { return false; } })();
function abbassa(v: boolean) { giù = v; try { localStorage.setItem('mu-riepilogo', v ? 'giu' : 'su'); } catch { /* vale solo per questa volta */ } foglio(); }
function foglio() {
  const f = $('#foglio'), io = g.io; f.scrollTop = 0; $('#gioco').classList.toggle('largo', giù && scelto < 0); $('#apri').hidden = !giù || scelto >= 0;
  if (scelto < 0 && lezione) { f.innerHTML = lezione.elenco(); return; }
  if (scelto < 0) {
    const l = classifica(g), m = Math.max(1, miei(g, l[0]).length), E = g.evento && EVENTI[g.evento];
    f.innerHTML = `<button id="chiudi" class="giu" aria-label="${tr`Chiudi`}">✕</button>${E ? `<div><h2>${E.nome}</h2><p class="nota">${E.testo}</p></div>` : ''}<p class="nota">${consiglio()}</p>
      ${g.modo === 'dominio' ? `<div class="meraviglie">${SPECIALI.map(i => { const q = g.terr[i].di; return `<div>${meravigliaSvg(TERRITORI[i].speciale!, 72)}<span>${TERRITORI[i].nome}</span><small>${q < 0 ? tr`di nessuno` : CONTRADE[q].nome}</small></div>`; }).join('')}</div>` : ''}<div class="classifica">${l.map(p => { const n = miei(g, p).length, c = CONTRADE[p]; return `<div class="${p === io ? 'io' : ''}"><span>${c.nome}</span><i style="width:${Math.max(3, n / m * 100)}%;background:repeating-linear-gradient(135deg,${c.colori[0]} 0 9px,${c.colori[1]} 9px 13px)"></i><span>${n}</span></div>`; }).join('')}</div>
      ${g.coppie.length && giorno(g) >= REGOLE.provaccia && giorno(g) <= REGOLE.caratello ? `<p class="nota"><b>${giorno(g) === REGOLE.caratello ? tr`Sfide del Caratello:` : tr`Sfide della Corsa:`}</b> ${g.coppie.map(c => c.length < 2 ? tr`${CONTRADE[c[0]].nome} da sola` : tr`${CONTRADE[c[0]].nome} contro ${CONTRADE[c[1]].nome}`).join('; ')}.</p>` : ''}`; $('#chiudi').onclick = () => { suona('tocco'); abbassa(true); }; return;
  }
  const i = scelto, t = g.terr[i], D = TERRITORI[i], mio = t.di === io, chi = t.di < 0 ? (t.tipo === 'selvaggio' && !D.speciale ? tr`Terra selvaggia` : tr`Neutrale`) : CONTRADE[t.di].nome;
  const testa = `<div class="testa">${t.di >= 0 ? stemma(...CONTRADE[t.di].colori, 32) : ''}<div><h2>${D.nome}</h2><p>${chi}. ${èCasa(g, i) ? tr`Casa della contrada. ` : ''}${D.speciale ? tr(LUOGO[D.speciale]) : i === OLMATE ? tr`Pedaggio: chi muove in un territorio qui accanto paga ${REGOLE.pedaggio} € a chi tiene il viale.` : D.nome === 'Piazza del Campo' ? tr`Qui c'è il municipio di Canale.` : ''}</p></div><button id="chiudi" aria-label="${tr`Chiudi`}">✕</button></div><div class="terreno"><b>${icona(t.tipo)}${tr(TIPO[t.tipo])}</b><span>${icona('soldi')}${renditaDi(g, i) ? tr`${renditaDi(g, i)} € a turno` : tr`Nessun introito`}</span></div>`;
  const cartelli = (g.sensi ?? []).filter(s => s.includes(i)).map(([a, b]) => tr`Senso unico: da ${TERRITORI[a].nome} a ${TERRITORI[b].nome} si va, ma non si torna.`).map(x => `<p class="nota">${x}</p>`).join('');
  if (!mio) {
    const s = protetta(g, i) ? tr`Protetta dal patto del Palio fino al turno ${REGOLE.finePatto}.` : vicini(g, i).some(j => g.terr[j].di === io) ? tr`Confina con te: tocca un tuo territorio e poi questo per attaccare.` + (accerchiato(g, io, i) ? ' <b>' + tr`Accerchiato: lo attacchi con +${Math.round(REGOLE.accerchiaBonus * 100)}% di danni.` + '</b>' : '') : tr`Non confina con te.`;
    f.innerHTML = testa + (t.u.length ? `${conti(t.u, t.di, false)}<div class="truppe">${inFila(t.u).map(u => chip(u, t.di, false)).join('')}</div>` : `<p>${tr`Non c'è nessuno a difenderlo.`}</p>`) + `<p class="nota">${s}</p>` + cartelli;
  } else {
    const L: UnitaId[] = [...TRUPPE, ...(g.torneo || lezione ? [] : ['trattore' as const]), CONTRADE[io].speciale, ...(haMig(g, io, 'unica') && CONTRADE[io].id === 'centro' ? ['piccione' as const] : []), ...(haMig(g, io, 'unica') && CONTRADE[io].id === 'casenove' ? ['torretta' as const] : []), 'bigonzo'], ns = perchéNoSagra(g, io, i), nc = perchéNonColonizzo(g, io, i), sel = t.tipo === 'selvaggio';
    const N = arrivo?.ids.length ?? 0, A = arrivo ? TERRITORI[arrivo.da].nome : '';
    f.innerHTML = testa + (arrivo ? `<button id="sposta" class="si">${N === 1 ? tr`Porta qui 1 truppa da ${A}` : tr`Porta qui ${N} truppe da ${A}`}</button>` : '') + (t.u.length ? `${conti(t.u, io, true)}<div class="truppe">${inFila(t.u).map(u => chip(u, io, true)).join('')}</div>${filtri(t.u)}<p class="nota">${aspetto ? tr`Aspetta il tuo turno.` : scelte().length ? tr`Partono ${scelte().length} su ${t.u.length}: tocca una zona gialla per attaccare, una verde per spostarle.` : t.u.some(puòMuovere) ? tr`Tocca le truppe che vuoi far partire.` : t.u.some(u => u.riposo === 'selva') ? tr`Qui per questo turno non si muove nessuno: chi entra in una terra selvaggia salta il turno dopo.` : tr`Qui per questo turno non si muove nessuno.`} ${tr`Posti ${posti(t.u)}/${REGOLE.postiMax}.`}</p>` : `<p class="nota">${tr`Vuoto: chiunque passi se lo prende.`}</p>`)
      + (!aspetto && !lezione && scelte().length ? `<button id="congeda">${scelte().length === 1 ? tr`Manda a casa la truppa scelta` : tr`Manda a casa le ${scelte().length} truppe scelte`}</button>` : '') + cartelli + (D.speciale === 'rovine' ? `<p class="nota">${ruggitoFra(g, io) ? tr`Il Leone ha già ruggito: per la tua contrada è pronto di nuovo tra ${ruggitoFra(g, io)} turni.` : tr`Il Leone è pronto a ruggire: nella tua prossima mischia, ovunque sia, al primo round il nemico non colpisce.`}</p>` : '') + (t.u.some(u => u.t === 'bigonzo' && u.liv) ? `<p class="nota">${tr`Bigonzo dei forestieri: vita e attacco +${REGOLE.gradoBigonzo * 100}%.`}</p>` : '') + gradi(t.u) + (sel ? (D.speciale === 'rovine' ? (() => { const no = perchéNonRecluto(g, io, i, 'bernini'); return `<div class="leva"><button data-l="bernini" aria-disabled="${!!no}">${svg('bernini', ...CONTRADE[io].colori)}<span>${tr`Leone`}</span><b>${prezzo(g, io, 'bernini')} €</b></button></div>${no ? `<p class="nota">${no}.</p>` : ''}`; })() : D.speciale ? '' : `<button id="col" class="si" aria-disabled="${!!nc}">${tr`Colonizza, ${REGOLE.colonizza} €`}</button>${nc ? `<p class="nota">${nc}.</p>` : ''}`)
        : `<div class="leva">${L.map(x => { const no = perchéNonRecluto(g, io, i, x), pr = prezzo(g, io, x); return `<button data-l="${x}" aria-disabled="${!!no}">${svg(x, ...CONTRADE[io].colori)}<span>${BREVE[x] ? tr(BREVE[x]) : UNITA[x].nome}</span><b>${pr < UNITA[x].costo ? `<s>${UNITA[x].costo}</s>` : ''}${pr} €</b></button>`; }).join('')}</div>
           <button id="sag" aria-disabled="${!!ns}">${t.sagra ? tr`Sagra in corso` : tr`${CONTRADE[io].sagra}: spendi ${REGOLE.sagraCosto}, incassi ${incassoSagra(g, io, i)} €`}</button>${ns ? `<p class="nota">${ns}.</p>` : ''}`);
    f.querySelectorAll<HTMLElement>('[data-u]').forEach(b => (b.onclick = () => { const id = +b.dataset.u!, u = t.u.find(x => x.id === id)!; suona('tocco'); if (!puòMuovere(u)) { avviso(u.t === 'castello' ? tr`Il Castello non si muove mai.` : u.t === 'torretta' ? tr`La Torretta non si muove mai.` : perchéFerma(u), u.riposo ? 4500 : undefined); return; } if (presi.has(id)) presi.delete(id); else presi.add(id); const x = $('.truppe').scrollLeft; disegna(); $('.truppe').scrollLeft = x; }));
    f.querySelectorAll<HTMLElement>('[data-f]').forEach(b => (b.onclick = () => { suona('tocco'); presi = new Set(t.u.filter(u => puòMuovere(u) && GRUPPI[b.dataset.f!](u)).map(u => u.id)); disegna(); }));
    f.querySelectorAll<HTMLElement>('[data-t]').forEach(b => (b.onclick = () => { suona('tocco'); const l = t.u.filter(u => u.t === b.dataset.t && puòMuovere(u)), tutte = l.every(u => presi.has(u.id)); for (const u of l) if (tutte) presi.delete(u.id); else presi.add(u.id); const x = $('.truppe').scrollLeft; disegna(); $('.truppe').scrollLeft = x; }));
    f.querySelectorAll<HTMLElement>('[data-g]').forEach(b => (b.onclick = () => { if (occupato) return; const x = b.dataset.g as UnitaId, u = t.u.filter(u => u.t === x && pronta(u)).sort((a, b) => b.h - a.h)[0]; if (u && promuovi(g, io, i, u.id)) { suona('vinta'); avviso(tr`${UNITA[x].nome} sale di grado.`); salva(); const s = f.scrollTop; disegna(); f.scrollTop = s; } else { suona('no'); avviso(tr`Mancano ${prezzoGrado(x) - g.gioc[io].euro} €`); } }));
    f.querySelectorAll<HTMLElement>('[data-l]').forEach(b => (b.onclick = () => { const x = b.dataset.l as UnitaId; if (occupato) return; if (recluta(g, io, i, x)) { suona('soldi'); salva(); disegna(); } else { suona('no'); avviso(perchéNonRecluto(g, io, i, x) + '. ' + UNITA[x].nota); } }));
    const cg = $('#congeda'); if (cg) cg.onclick = () => { if (!occupato) { suona('tocco'); void mandaACasa(i); } };
    const sp = $('#sposta'); if (sp) sp.onclick = () => { const a = arrivo; if (occupato || !a) return; arrivo = null; void parti(a.da, i, g.terr[a.da].u.filter(u => a.ids.includes(u.id) && puòMuovere(u))); };
    const sg = $('#sag'); if (sg) sg.onclick = () => { if (!occupato && faiSagra(g, io, i)) { suona('banda'); avviso(tr`Accesi i fornelli a ${D.nome}.`); salva(); disegna(); } else suona('no'); };
    const co = $('#col'); if (co) co.onclick = () => { if (!occupato && colonizza(g, io, i)) { suona('vinta'); avviso(tr`${D.nome} ora è campagna coltivata.`); salva(); disegna(); } else suona('no'); };
  }
  $('#chiudi').onclick = () => { scelto = -1; disegna(); };
}
/** Congedare le truppe scelte: si chiede sempre conferma, perché non tornano. */
async function mandaACasa(i: number) {
  const u = scelte(), n = u.length; if (!n) return; const t = g.terr[i], c = CONTRADE[g.io].colori, nome = nomeUnita(u[0]).split(',')[0]; occupato = true;
  const r = await finestra(`<h2>${tr`Mandi a casa?`}</h2><div class="mucchio">${u.map(x => svg(x.t, ...c, 64, x.liv)).join('')}</div><p>${n > 1 ? tr`${n} unità verranno mandate a casa, sei sicuro?` : u[0].t === 'aquila' ? tr`${nome} verrà mandata a casa, sei sicuro?` : tr`${nome} verrà mandato a casa, sei sicuro?`}</p><p class="nota">${tr`Non tornano e non c'è rimborso.`}${n === t.u.length ? ' ' + tr`${TERRITORI[i].nome} resta senza nessuno a difenderlo.` : ''}</p><div class="fila"><button data-r="no">${tr`No, restano`}</button><button class="si" data-r="si">${tr`Sì, a casa`}</button></div>`, 'centro');
  occupato = false; if (r !== 'si') { disegna(); return; } congeda(g, g.io, i, u.map(x => x.id)); suona('passo'); avviso(n > 1 ? tr`${n} unità tornano a casa.` : tr`${nome} torna a casa.`); salva(); disegna();
}
function seleziona(i: number) { scelto = i; arrivo = null; presi = new Set(i >= 0 && g.terr[i].di === g.io ? g.terr[i].u.filter(puòMuovere).map(u => u.id) : []); const era = $('#gioco').classList.contains('largo'); disegna(); if (i >= 0) { mappa.mostra(i); if (era) requestAnimationFrame(() => requestAnimationFrame(() => mappa.mostra(i))); } }
async function tocca(i: number) {
  if (lezione && !lezione.puoi(i)) return;
  if (occupato && !aspetto) return; if (i < 0 || i === scelto) { seleziona(-1); return; }
  if (!bersagli().includes(i)) { if (scelto >= 0 && scelte().length && g.terr[i].di !== g.io && vicini(g, scelto).includes(i)) avviso(contromano(g, scelto, i) ? tr`Senso unico: da ${TERRITORI[scelto].nome} a ${TERRITORI[i].nome} non si passa.` : g.evento === 'pizzeria' ? tr`Sono tutti in fila in pizzeria: per questo turno non si attacca.` : protetta(g, i) ? tr`Patto del Palio: le case non si toccano fino al turno ${REGOLE.finePatto}.` : g.evento === 'corsa' ? tr`Paese in festa: attaccano solo i Bigonzi, da soli.` : trattoreSolo(scelte()) ? tr`Il Trattore spiana, ma ci vuole qualcuno che entri: portati almeno una truppa che mena.` : tr`Non ci si arriva.`); suona('tocco'); seleziona(i); return; }
  // un tuo territorio si apre soltanto: le truppe si spostano dal bottone, così guardare non costa una mossa
  if (g.terr[i].di === g.io) { const a = { da: scelto, ids: scelte().map(u => u.id) }; suona('tocco'); seleziona(i); arrivo = a; foglio(); lezione?.guarda(); return; }
  await parti(scelto, i, scelte());
}
/** Perché una truppa non si può muovere, e quando riparte. */
function perchéFerma(u: Partita["terr"][number]["u"][number]) {
  const n = nomeUnita(u); if (!u.riposo) return tr`${n} riparte al prossimo turno.`;
  const p = u.riposo === 'selva' ? tr`in una terra selvaggia si perde un turno a trovare la strada` : u.riposo === 'postumi' ? tr`dopo una battaglia ci sono i postumi da smaltire` : u.riposo === 'vecchina' ? tr`la vecchina gli sta ancora chiedendo di chi è figlio` : tr`le spore del Porcino gli fanno girare la testa`;
  return u.ferma > 0 ? tr`${n} salta il prossimo turno e riparte da quello dopo: ${p}.` : tr`${n} salta questo turno e riparte al prossimo: ${p}.`;
}
/** Prima di entrare in una terra selvaggia: si dice che cosa costa. Falso se ci si ripensa. */
async function avvisoSelva(i: number, u: Partita["terr"][number]["u"]): Promise<boolean> {
  const l = siFerma(g, i, u); if (!l.length || g.gioc[g.io].saSelva) return true; let basta = false;
  const r = await finestra(`<h2>${tr`Terra selvaggia`}</h2><p>${tr`Se entri a ${TERRITORI[i].nome}, le truppe saltano il prossimo turno: non c'è una strada e ci mettono un po' a orientarsi. Ripartono da quello dopo, e intanto si difendono.`}</p><button id="basta" aria-pressed="false">${tr`Non dirmelo più in questa partita`}</button><div class="fila"><button data-r="no">${tr`Lascia stare`}</button><button class="si" data-r="si">${tr`Vado lo stesso`}</button></div>`, 'centro', m => { const b = m.querySelector('#basta') as HTMLElement; b.onclick = () => { suona('tocco'); basta = !basta; b.setAttribute('aria-pressed', String(basta)); }; });
  if (r === 'si' && basta) g.gioc[g.io].saSelva = true; return r === 'si';
}
async function parti(da: number, i: number, u: Partita["terr"][number]["u"]) {
  if (!u.length) { disegna(); return; } const nemico = g.terr[i].di !== g.io, ids = u.map(x => x.id); let o; occupato = true;
  if (!await avvisoSelva(i, u)) { occupato = false; disegna(); return; }
  if (nemico && g.terr[i].u.length) { const r = await chiediAttacco(g, da, i, u); if (!r) { occupato = false; disegna(); return; } o = r; }
  mappa.evidenzia(-1, []); const m = muovi(g, da, i, ids, o, true), posta = !!m?.presa && TERRITORI[i].speciale === 'rovine' && !g.torneo && !lezione && !g.gioc[g.io].cartolina; if (posta) g.gioc[g.io].cartolina = true; if (m && insieme) { if (m.presa) nota(g, m.contro >= 0 ? tr`${CONTRADE[g.io].nome} prende ${TERRITORI[i].nome} a ${CONTRADE[m.contro].nome}.` : tr`${CONTRADE[g.io].nome} prende ${TERRITORI[i].nome}.`, g.io); insieme.manda({ k: 'mossa', m, g }); } else salva(); if (m) { if (m.pedaggio) avviso(tr`Pedaggio delle Olmate: paghi ${m.pedaggio} € a ${CONTRADE[g.terr[OLMATE].di].nome}.`, 3000); await mappa.anima(da, i, g.io); await mostraBattaglia(m, g.io); if (m.taglia) { suona('soldi'); avviso(tr`Cacciarella: +${m.taglia} €.`); } if (m.presa && !m.esito) { suona('vinta'); avviso(tr`${TERRITORI[i].nome} è tua, senza colpo ferire.`); } if (posta) await spedisciCartolina(g.io, g.turno); }
  if (aspetto) return; occupato = false; seleziona(m && (m.presa || !nemico) && !g.terr[da].u.some(puòMuovere) ? i : da); if (!classificaVuota()) return; if (insieme) void fineTurno(); else await fine();
}
const classificaVuota = () => g.gioc.every((x, p) => p === g.io || x.fuori);

/* ---------- giro del turno ---------- */
async function annunci() {
  const E = g.evento && EVENTI[g.evento], mia = !!E?.scelte && !g.gioc[g.io].fuori;
  if (E && !(mia && insieme)) { suona('banda'); const k = await mostraEvento(g, mia); if (mia) await raccontaScelta(rispondi(g, g.io, k)); } // insieme la scelta la chiede chi ospita
  if (g.evento === 'bando') await graduatoria();
  if (g.modo !== 'palio' && g.turno === REGOLE.turni + 1) await finestra(`<h2>${tr`È finita la pazienza`}</h2>${svg('bigonzo', ...CONTRADE[g.io].colori, 130)}<p>${tr`Da ora chi ha più territori attacca ogni turno più forte, e le case si difendono sempre meno. Chi scappa vince, chi aspetta perde.`}</p><button class="si" data-r="ok">${tr`Va bene`}</button>`, 'evento centro');
  const re = g.modo === 'dominio' ? g.gioc.findIndex(x => x.tris > 0) : -1; if (re >= 0) { suona(re === g.io ? 'vinta' : 'persa'); await finestra(`<h2>${tr`Tre meraviglie su tre`}</h2><div class="meraviglie">${SPECIALI.map(i => `<div>${meravigliaSvg(TERRITORI[i].speciale!, 96)}</div>`).join('')}</div><p>${re === g.io ? tr`Le tieni tutte. Resisti fino alla fine di questo turno e hai vinto.` : tr`Le tiene tutte ${CONTRADE[re].nome}. Se non gliene togli almeno una in questo turno, vince.`}</p><button class="si" data-r="ok">${tr`Va bene`}</button>`, 'centro'); }
}
/** Chi ha vinto il Bando regionale. */
async function graduatoria() {
  const l = g.bando ?? [], io = l.includes(g.io), fuori = g.gioc[g.io].fuori; if (!fuori) suona(io ? 'soldi' : 'no');
  await finestra(`<h2>${tr`La graduatoria del bando`}</h2>${l.length ? `<div class="vincitori">${l.map(p => `<div>${stemma(...CONTRADE[p].colori, 56)}<b>${CONTRADE[p].nome}</b><span>+50 €</span></div>`).join('')}</div>` : `<p>${tr`Non vince nessuno: moduli tutti sbagliati.`}</p>`}${fuori ? '' : `<p>${io ? tr`Ci sei anche tu: tre copie, tre timbri, tutto in regola.` : tr`Tu no: il modulo era quello dell'anno scorso.`}</p>`}<button class="si" data-r="ok">${tr`Va bene`}</button>`, 'evento centro');
}
async function raccontaScelta(x: string) {
  disegna(); const s = g.evento === 'autovelox' && risposta === 1 ? sentenza(g) : null; if (s) suona(s === 'accolto' ? 'vinta' : 'persa');
  await finestra(`<h2>${s === 'accolto' ? tr`Ricorso accolto!` : s ? tr`Ricorso respinto` : EVENTI[g.evento!].nome}</h2>${s ? quadro(s, g.io) : ''}<p>${x}</p>${s ? `<p><i>${s === 'accolto' ? tr`Il giudice: «Un Bigonzo a 71 all'ora? Magari corressero così il giorno del Palio.»` : tr`Il giudice: «Nella foto il ragazzino saluta. Almeno potevate dirgli di non sorridere.»`}</i></p>` : ''}<button class="si" data-r="ok">${tr`Avanti`}</button>`, 'evento centro');
}
async function esitoAsta(t: UnitaId, o: number[], v: number) {
  const mia = o[g.io]; if (v === g.io) suona('vinta');
    await finestra(`<h2>${v < 0 ? tr`Resta al bar` : v === g.io ? tr`È dei nostri!` : tr`Va a ${CONTRADE[v].nome}`}</h2>${svg(t, ...CONTRADE[Math.max(0, v)].colori, 120)}<p>${v < 0 ? tr`Nessuno ha offerto abbastanza.` : tr`${CONTRADE[v].nome} ha pagato ${o[v]} €.`}${mia && v !== g.io ? ' ' + tr`Tu ne offrivi ${mia}.` : ''}</p><button class="si" data-r="ok">${tr`Avanti`}</button>`, 'centro');
}
async function nuovoTurno() {
  occupato = true; scelto = -1; const { aste } = iniziaTurno(g); disegna(); await annunci();
  for (const t of aste) {
    const mia = await chiediOfferta(g, t), o = g.gioc.map((x, p) => (p === g.io ? mia : x.fuori ? 0 : offertaIA(g, p))), v = chiudiAsta(g, t, o); await esitoAsta(t, o, v);
  }
  if (g.evento === 'corsa' || g.evento === 'caratello') {
    const c = g.coppie.find(c => c.includes(g.io) && corre(g, g.io)), altri = g.coppie.filter(x => x !== c).map(x => corri(g, x)).filter(v => v >= 0);
    if (c) {
      const r = c.find(p => p !== g.io && corre(g, p)), tl = r === undefined ? 0 : tempoComputer(g, r), mio = r === undefined ? 1 : await corsa(g, [r, tl]); let v: number;
      if (r === undefined) v = corri(g, c); else { v = mio <= tl ? g.io : r; premia(g, v); }
      await esitoCorsa(v, r, mio, tl, altri);
    } else if (altri.length) await esitoCorsa(altri[0], undefined, null, 0, altri.slice(1));
  }
  if (g.gioc[g.io].fuori) { await fine(); return; }
  await parte(iniziaGiocatore(g, g.io));
}
/** Tocca a chi sta davanti allo schermo. */
async function parte(r: { incasso: number; sagra: number; tiro: Tiro | null; tiri?: Tiro[] } | null) {
  if (r) { if (r.tiro) { occupato = true; disegna(); for (const t of r.tiri ?? [r.tiro]) await mostraTiro(t); } avviso(tr`Turno ${g.turno}: ${(r.incasso >= 0 ? '+' : '') + r.incasso} €` + (r.sagra ? tr`, sagra +${r.sagra} €` : '')); if (r.sagra) suona('soldi'); }
  occupato = false; salva(); disegna(); const k = r ? siApre(g) : -1; if (k >= 0 && await annunciaLivello(g, k)) await apriProLoco();
}
/** Fa vedere la mossa di un altro. Falso se non c'era niente da vedere. */
async function mossaAltrui(m: Mossa, p: number): Promise<boolean> {
  if (m.pedaggio && g.terr[OLMATE].di === g.io) { suona('soldi'); avviso(tr`Pedaggio delle Olmate: ${CONTRADE[p].nome} ti paga ${m.pedaggio} €.`, 2600); }
  if (!m.esito && !m.presa) return false; const me = m.contro === g.io; if (me) mappa.mostra(m.a); await mappa.anima(m.da, m.a, p, me ? 420 : insieme?.nome(p) ? 320 : 170);
  if (me && m.esito) await mostraBattaglia(m, g.io); else if (me) { suona('persa'); avviso(tr`${CONTRADE[p].nome} si prende ${TERRITORI[m.a].nome}, che era vuoto.`, 4000); }
  if (m.presa && !me) avviso(tr`${CONTRADE[p].nome} prende ${TERRITORI[m.a].nome}.`, 1900); return true;
}
/** Il Castello tira: si vede partire la pietra e chi la prende. */
async function mostraTiro(t: Tiro) {
  $('#avviso').replaceChildren(); const torna = mappa.inquadra(t.da, t.a); await new Promise(r => setTimeout(r, 250)); suona('passo'); await mappa.tiro(t.da, t.a); suona('botta'); const X = TERRITORI[t.a].nome, chi = UNITA[t.t].nome;
  if (t.chi === 'torretta') avviso(t.morto ? tr`La Torretta tira su ${X}: fuori un ${chi}.` : tr`La Torretta tira su ${X}: ${Math.round(t.danno)} danni a un ${chi}.`, 3600); else avviso(t.morto ? tr`Il Castello tira su ${X}: fuori un ${chi}.` : tr`Il Castello tira su ${X}: ${Math.round(t.danno)} danni a un ${chi}.`, 3600); mappa.lampeggia(t.a); await new Promise(r => setTimeout(r, 700)); torna();
}
/** Degli altri si vede il Castello; le Torrette solo quando tirano a chi guarda, se no il turno non finisce più. */
const tiroAltrui = async (r: { tiro: Tiro | null; tiri?: Tiro[] } | null) => { for (const t of r?.tiri ?? (r?.tiro ? [r.tiro] : [])) if (t.chi !== 'torretta' || g.terr[t.a].di === g.io) await mostraTiro(t); };
async function tempiProvaccia() {
  if (g.coppie.length) await finestra(`<h2>${tr`I tempi della Provaccia`}</h2><div class="notizie">${g.coppie.map((c, i) => `<div><span>${tr`Sfida ${i + 1}`}</span><p>${c.length < 2 ? tr`${CONTRADE[c[0]].nome} ${numero(g.gioc[c[0]].tempo)}, corre da sola` : tr`${CONTRADE[c[0]].nome} ${numero(g.gioc[c[0]].tempo)} contro ${CONTRADE[c[1]].nome} ${numero(g.gioc[c[1]].tempo)}`}</p></div>`).join('')}</div><p class="nota">${tr`Si corre al turno ${g.turno + REGOLE.corsa - REGOLE.provaccia}. Chi perde il Bigonzo prima, perde la sfida.`}${bigonzo(g, g.io) ? '' : ' ' + tr`Tu non corri: non avevi un Bigonzo.`}</p><button class="si" data-r="ok">${tr`Avanti`}</button>`);
}

/* ---------- insieme ---------- */
/** Vero quando gioca un'altra persona: si può guardare la mappa, non muovere. */
let aspetto = '';
function aspettaAltri(chi: string) { occupato = true; aspetto = chi || '…'; mappa.g = g; disegna(); $('#fine').textContent = chi && chi !== '…' ? tr`Tocca a ${chi}` : tr`Un momento…`; }
/** Chi ospita può sbloccare la partita se qualcuno si è addormentato. */
async function alComputer() { const r = await finestra(`<h2>${tr`Aspettiamo ${aspetto}`}</h2><p>${tr`Se non risponde, questo turno lo può giocare il computer al suo posto.`}</p><div class="fila"><button data-r="no">${tr`Aspetto`}</button><button class="si" data-r="si">${tr`Gioca il computer`}</button></div>`); if (r === 'si') insieme?.manda({ k: 'computer' }); }
let eroFuori = false;
const banco: Banco = {
  entra: (x, n) => { insieme = n; g = x; eroFuori = g.gioc[g.io].fuori; entra(); aspettaAltri(''); }, prendi: x => { g = x; const t = $('#foglio').scrollTop; disegna(); $('#foglio').scrollTop = t; if (g.gioc[g.io].fuori && !eroFuori) { eroFuori = true; suona('persa'); avviso(tr`La tua contrada è fuori. Puoi restare a guardare.`, 7000); } },
  annunci, scelta: raccontaScelta, esitoAsta, provaccia: tempiProvaccia, titolo: () => { insieme = null; titolo(); }, avviso, aspetta: aspettaAltri, mossa: async (m, p) => { await mossaAltrui(m, p); }, tiro: r => tiroAltrui(r),
  parte: r => { aspetto = ''; $('#fine').textContent = tr`Fine turno`; if (r) suona('banda'); else avviso(tr`Tocca a te.`); scelto = -1; void parte(r); },
  esitoCorsa: async l => { const io = l.find(s => s.c.includes(g.io)), altri = l.filter(s => s !== io && s.v >= 0).map(s => s.v); if (io) { const r = io.c.find(p => p !== g.io), t = r === undefined ? undefined : io.tempi[io.c.indexOf(r)]; await esitoCorsa(io.v, r, io.tempi[io.c.indexOf(g.io)] ?? 0, t ?? 0, altri); } else if (altri.length) await esitoCorsa(altri[0], undefined, null, 0, altri.slice(1)); },
  fine: async () => { await fine(); },
};
/** La festa di chi vince: mio è null se guardi da fuori. */
async function esitoCorsa(v: number, r: number | undefined, mio: number | null, tl: number, altri: number[] = []) {
  const bimbi = g.evento === 'caratello'; if (v === g.io) suona('vinta');
  await finestra(`<h2>${v === g.io ? (bimbi ? tr`Hai vinto il Caratello!` : tr`Hai vinto la Corsa!`) : tr`Vince ${CONTRADE[v].nome}`}</h2>${quadro(bimbi ? 'vittoriabimbi' : 'vittoria', v)}<p>${mio === null ? tr`Tu guardi dal marciapiede, senza Bigonzo.` : r === undefined ? tr`Nessun avversario al via: corri da solo e prendi il premio.` : tr`Tu ${numero(mio)} secondi, ${CONTRADE[r].nome} ${numero(tl)}.`}</p>${altri.length ? `<p>${tr`Festeggiano anche: ${altri.map(p => CONTRADE[p].nome).join(', ')}.`}</p>` : ''}<button class="si" data-r="ok">${tr`Avanti`}</button>`, 'evento centro');
}
async function fineTurno() {
  if (lezione) { lezione.fineTurno(); return; }
  if (occupato) { if (insieme?.ospito && aspetto) await alComputer(); return; } const pronte = miei(g, g.io).filter(i => g.terr[i].u.some(puòMuovere)).length;
  if (g.turno <= 3 && pronte) { const r = await finestra(`<h2>${tr`Finisci il turno?`}</h2><p>${pronte === 1 ? tr`Hai ancora truppe ferme in un territorio, quello con il quadratino verde.` : tr`Hai ancora truppe ferme in ${pronte} territori, quelli con il quadratino verde.`}</p><div class="fila"><button data-r="no">${tr`Torno indietro`}</button><button class="si" data-r="si">${tr`Finisci`}</button></div>`); if (r === 'no') return; }
  if (giorno(g) === REGOLE.provaccia && !bigonzo(g, g.io)) { const r = await finestra(`<h2>${tr`Niente Provaccia?`}</h2><p>${tr`Per correre serve un Bigonzo entro la fine di questo turno, e oggi costa ${prezzo(g, g.io, 'bigonzo')} €. Senza, resti fuori anche dalla Corsa.`}</p><div class="fila"><button data-r="no">${tr`Torno indietro`}</button><button class="si" data-r="si">${tr`Finisci`}</button></div>`); if (r === 'no') return; }
  occupato = true; scelto = -1; disegna(); $('#fine').textContent = tr`Tocca agli altri…`;
  if (giorno(g) === REGOLE.provaccia && bigonzo(g, g.io)) { g.gioc[g.io].tempo = await corsa(g, null); }
  if (insieme) { aspettaAltri('…'); insieme.manda({ k: 'passo', g }); return; }
  const ordine = CONTRADE.map((_, p) => p).filter(p => p !== g.io).sort(() => Math.random() - .5);
  for (const p of ordine) {
    if (g.gioc[p].fuori) continue; const r = iniziaGiocatore(g, p); await tiroAltrui(r);
    for (const m of turnoIA(g, p, true)) {
      if (!await mossaAltrui(m, p)) continue; const me = m.contro === g.io;
      if (m.presa) nota(g, m.contro >= 0 ? tr`${CONTRADE[p].nome} prende ${TERRITORI[m.a].nome} a ${CONTRADE[m.contro].nome}.` : tr`${CONTRADE[p].nome} prende ${TERRITORI[m.a].nome}.`, p); else if (me) nota(g, tr`${TERRITORI[m.a].nome} ha resistito a ${CONTRADE[p].nome}.`, g.io);
      mappa.aggiorna(); if (g.gioc[g.io].fuori) break;
    }
    if (g.gioc[g.io].fuori) break; await pausa(60);
  }
  $('#fine').textContent = tr`Fine turno`; if (g.gioc[g.io].fuori) { await fine(); return; }
  chiudiTurno(g); mappa.aggiorna();
  if (giorno(g) === REGOLE.provaccia) await tempiProvaccia();
  if (g.finita) await fine(); else await nuovoTurno();
}
async function fine() {
  occupato = true; aspetto = ''; if (classificaVuota()) g.finita = { chi: g.io, come: 'solo' }; const l = classifica(g), v = g.finita ? g.finita.chi : -1, vinto = v === g.io, nuova = vinto && !g.torneo && !insieme && !lezione ? segnaVittoria(g) : 0; suona(vinto ? 'vinta' : 'persa'); scorda(g.torneo); mappa.aggiorna();
  const r = await finestra(`<h2>${vinto ? tr`${CONTRADE[v].nome} conquista Monterano!` : v < 0 ? tr`La tua contrada è fuori` : tr`Vince ${CONTRADE[v].nome}`}</h2>${svg(vinto ? 'bigonzo' : 'umbertino', ...CONTRADE[Math.max(0, v < 0 ? g.io : v)].colori, 150)}<p>${v < 0 ? tr`Hai perso l'ultimo territorio al turno ${g.turno}. Ti resta la sagra come cliente.` : g.finita!.come === 'luoghi' ? tr`Rovine, Caldara e Palazzo Altieri nelle stesse mani per ${serviLuoghi(g)} turni.` : g.finita!.come === 'solo' ? tr`Non è rimasto nessun altro in piedi.` : g.finita!.come === 'umani' ? tr`Le contrade di chi giocava sono tutte fuori: vince chi era in testa.` : g.torneo ? tr`Dopo ${turniDi(g)} turni si contano i territori.` : tr`Dopo venti turni si contano i territori.`}</p>
    <div class="classifica" style="width:100%;text-align:left">${l.map(p => `<div class="${p === g.io ? 'io' : ''}"><span>${CONTRADE[p].nome}</span><i style="width:${Math.max(3, miei(g, p).length / Math.max(1, miei(g, l[0]).length) * 100)}%;background:${CONTRADE[p].colori[0]}"></i><span>${miei(g, p).length}</span></div>`).join('')}</div>${nuova ? `<p class="vinta">${disegnoCoppa(nuova, 40)}<b>${nomeCoppa(nuova)}!</b></p>` : ''}<button class="si" data-r="ok">${g.torneo ? tr`Torna al tutorial` : tr`Nuova partita`}</button>`, 'centro'); insieme = null; if (r) { if (g.torneo) apriTutorial(); else titolo(); }
}
const apriProLoco = () => ricerca(g, occupato, () => { salva(); disegna(); }); $('#ricerca').onclick = () => { suona('tocco'); void apriProLoco(); };
$('#fine').onclick = () => void fineTurno(); $('#aiuto').onclick = () => void manuale(); $('#apri').onclick = () => { suona('tocco'); abbassa(false); };
$('#notizie').onclick = async () => {
  const r = await finestra(`<h2>${tr`Notizie dal paese`}</h2><div class="notizie">${[...g.cronaca].reverse().slice(0, 40).map(c => `<div><span>${tr`Turno ${c.t}`}</span><p></p></div>`).join('') || `<p>${tr`Ancora niente. Strano.`}</p>`}</div><div class="fila"><button data-r="opz">${tr`Impostazioni`}</button><button data-r="esci">Menu</button><button class="si" data-r="ok">${tr`Chiudi`}</button></div>`, '', m => { const l = [...g.cronaca].reverse(); m.querySelectorAll('.notizie p').forEach((x, i) => { if (l[i]) x.textContent = l[i].x; }); });
  if (r === 'opz') { await impostazioni(); mappa.disegna(); const s = $('#foglio').scrollTop; disegna(); $('#foglio').scrollTop = s; } if (r === 'esci' && insieme) { const q = await finestra(`<h2>${tr`Lasci la partita?`}</h2><p>${insieme.ospito ? tr`Sei tu che ospiti: si ferma per tutti. Potrai riprenderla da Gioca insieme.` : tr`Al tuo posto giocherà il computer. Puoi rientrare quando vuoi con lo stesso nome.`}</p><div class="fila"><button data-r="no">${tr`Resto`}</button><button class="si" data-r="si">${tr`Esci`}</button></div>`); if (q === 'si') { insieme?.esci(); insieme = null; aspetto = ''; titolo(); } } else if (r === 'esci' && !occupato) { if (g.torneo) apriTutorial(); else titolo(); }
};
const aggiornato = novitàDaVedere(); cambiaLingua(linguaSalvata(), false); titolo(); const invito = new URLSearchParams(location.search).get('stanza'); if (aggiornato && !invito) void mostraNovità(); if (invito) { history.replaceState(null, '', location.pathname); void apriInsieme(undefined, invito); } else void salaQui().then(q => { if (q?.nome) void apriInsieme(q); });
const nelMenu = () => !$('#titolo').hidden && !!$('#velo').hidden; avviaWeb(nelMenu); tastiera(() => mappa); tastoIndietro();
void avviaAggiornamenti({
  libero: nelMenu, stato: t => { statoVersione = t; scriviVersione(); }, apk: (v, url) => { nuovoApk = { v, url }; mostraApk(); },
});
// Se la pagina si aggiorna mentre si gioca, si riparte dallo stesso punto.
type Caldo = { snapshot?: (f: () => unknown) => void; ready?: (f: (d: { g?: Partita }) => void) => void }; const hot = (window as unknown as { claude?: { hot?: Caldo } }).claude?.hot;
hot?.snapshot?.(() => (g && !$('#gioco').hidden && !occupato && !lezione ? { g } : {})); hot?.ready?.(d => { if (d?.g?.v === 1) { g = aggiornaSalvataggio(d.g); entra(); disegna(); } });
if (location.hostname === 'localhost' || location.protocol === 'file:') Object.assign(window, { prova: { mancanti, ia: (n: number) => { for (const m of turnoIA(g, g.io)) if (n-- > 0) insieme?.manda({ k: 'mossa', m, g }); insieme?.manda({ k: 'stato', g }); disegna(); }, get insieme() { return insieme; }, get occupato() { return occupato; }, get aspetto() { return aspetto; }, lingua: cambiaLingua, get g() { return g; }, mappa: () => mappa, i: T, offerta: (t: UnitaId) => chiediOfferta(g, t), tocca, disegna } });
