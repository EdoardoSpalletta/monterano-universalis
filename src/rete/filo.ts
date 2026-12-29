// I collegamenti: stessa interfaccia per l'app (plugin Sala) e per il browser (WebSocket verso chi serve la pagina).
import { Capacitor, registerPlugin, type PluginListenerHandle } from '@capacitor/core';
import type { Avviso, Risposta } from './regia.ts'; import { apriStanza, raggiungi, type Filo } from './incontro.ts';
interface PluginSala {
  apri(o: { file: { nome: string; tipo: string; dati: string }[]; cartello: string }): Promise<{ porta: number; indirizzi: string[] }>;
  cartello(o: { testo: string }): Promise<void>; invia(o: { a?: string; testo: string }): Promise<void>; caccia(o: { id: string }): Promise<void>;
  cerca(): Promise<{ stanze: string[]; indirizzi: string[] }>; entra(o: { indirizzo: string; porta: number; id: string }): Promise<void>; chiudi(): Promise<void>;
  addListener(e: 'sala', f: (x: { che: 'entra' | 'esce' | 'testo' | 'chiuso'; id?: string; testo?: string }) => void): Promise<PluginListenerHandle>;
}
const Sala = registerPlugin<PluginSala>('Sala');
export const nellApp = () => Capacitor.isNativePlatform();
/** Gli APK con NATIVA minore di 3 non hanno la parte che apre la stanza. */
export const appPronta = () => nellApp() && Capacitor.isPluginAvailable('Sala');
export interface Cartello { gioco: 'monterano'; nome?: string; persone?: number; v?: string; iniziata?: boolean; ospita?: boolean; indirizzi?: string[] }
export interface Trovata extends Cartello { indirizzo: string; porta: number }
/** Il server che ha consegnato questa pagina, se è una stanza sul wifi o il computer di casa. */
export async function salaQui(): Promise<Cartello | null> {
  if (nellApp() || location.protocol !== 'http:') return null; try { const r = await fetch('sala', { cache: 'no-store' }); if (!r.ok) return null; const c = await r.json() as Cartello; return c.gioco === 'monterano' ? c : null; } catch { return null; }
}
export async function cercaStanze(): Promise<Trovata[]> {
  const { stanze } = await Sala.cerca(); return stanze.flatMap(s => { const k = s.indexOf(' '), [indirizzo, porta] = s.slice(0, k).split(':'); try { return [{ ...JSON.parse(s.slice(k + 1)) as Cartello, indirizzo, porta: +porta }]; } catch { return []; } });
}
let _io = '';
/** Chi sono per la stanza. Nel browser vale per la scheda, così due schede sono due giocatori; se si perde, si rientra con lo stesso nome. */
export const mioId = () => { if (_io) return _io; const d = () => (nellApp() ? localStorage : sessionStorage); try { _io = d().getItem('mu-id') || ''; } catch { /* solo per questa volta */ } if (!/^[a-z0-9]{12}$/.test(_io)) { _io = Array.from({ length: 12 }, () => 'abcdefghijkmnpqrstuvwxyz23456789'[Math.random() * 32 | 0]).join(''); try { d().setItem('mu-id', _io); } catch { /* idem */ } } return _io; };

/* ---------- chi ospita ---------- */
interface Locale { indirizzi: string[]; invia(a: string, m: Avviso): void; caccia(id: string): void; cartello(c: Cartello): void; chiudi(): void }
interface OrecchioOspite { entra(id: string): void; esce(id: string): void; dice(id: string, m: Risposta): void; caduto(): void }
const FILE: [string, string][] = [['index.html', 'text/html; charset=utf-8'], ['gioco.js', 'text/javascript; charset=utf-8'], ['stile.css', 'text/css; charset=utf-8'], ['font.css', 'text/css; charset=utf-8'], ['font/jersey-10-latin-400-normal.woff2', 'font/woff2'], ['manifest.webmanifest', 'application/manifest+json'], ['icone/180.png', 'image/png'], ['icone/192.png', 'image/png']];
const base64 = async (n: string) => { const r = await fetch(n); if (!r.ok) throw Error(n); const b = new Uint8Array(await r.arrayBuffer()); let s = ''; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192)); return btoa(s); };
export interface Ospitante { indirizzi: string[]; /** Codice per entrare da internet: null finché non c'è. */ codice: string | null; cerca: boolean; invia(a: string, m: Avviso): void; caccia(id: string): void; cartello(c: Cartello): void; chiudi(): void }
/** Apre la stanza da tutte le porte possibili: internet con il codice e, se si può, il wifi. Basta che se ne apra una. */
export async function ospita(o: OrecchioOspite, c: Cartello, conWifi: boolean, codice: string | null, cambia: () => void): Promise<Ospitante> {
  const vie = new Map<string, Filo | 'wifi'>(); let locale: Locale | null = null, rete: { codice: string; chiudi(): void } | null = null, chiusa = false;
  const io: Ospitante = { indirizzi: [], codice: null, cerca: true, cartello: x => { c = x; locale?.cartello(x); },
    invia: (a, m) => { const v = vie.get(a); if (v === 'wifi') locale?.invia(a, m); else v?.invia(JSON.stringify(m)); }, caccia: id => { const v = vie.get(id); if (v === 'wifi') locale?.caccia(id); else v?.chiudi(); },
    chiudi: () => { chiusa = true; locale?.chiudi(); for (const v of [...vie.values()]) if (v !== 'wifi') v.chiudi(); rete?.chiudi(); dormi(); } };
  // lo stesso telefono può rientrare da un'altra porta: vale l'ultima
  const prende = (id: string, v: Filo | 'wifi') => { const x = vie.get(id); vie.set(id, v); if (x && x !== v) { if (x === 'wifi') locale?.caccia(id); else x.chiudi(); } }, lascia = (id: string, v: Filo | 'wifi') => { if (vie.get(id) === v) { vie.delete(id); o.esce(id); } };
  const wifi = (conWifi ? ospitaWifi({ entra: id => prende(id, 'wifi'), esce: id => lascia(id, 'wifi'), dice: (id, m) => { if (vie.get(id) === 'wifi') o.dice(id, m); }, caduto: () => { if (!io.codice) o.caduto(); } }, c) : Promise.reject(Error('niente wifi'))).then(x => { locale = x; io.indirizzi = x.indirizzi; x.cartello(c); if (chiusa) x.chiudi(); });
  const fuori = apriStanza(codice, prende, (id, t) => { try { o.dice(id, JSON.parse(t) as Risposta); } catch (e) { console.error(e); } }, lascia).then(x => { rete = x; io.codice = x.codice; if (chiusa) x.chiudi(); });
  void fuori.catch(e => { console.warn('senza internet', e); }).finally(() => { io.cerca = false; cambia(); }); void wifi.then(cambia, () => {}); await Promise.any([wifi, fuori]); if (!conWifi) void sveglio(); return io;
}
/* Lo schermo resta acceso mentre si gioca insieme: se si spegne, il collegamento cade. */
let blocco: { release(): Promise<void> } | null = null, desto = false; const riaccendi = () => { if (desto && !document.hidden) void prendiBlocco(); };
const prendiBlocco = async () => { try { blocco = await (navigator as unknown as { wakeLock: { request(t: string): Promise<{ release(): Promise<void> }> } }).wakeLock.request('screen'); return true; } catch { return false; } };
/** Nell'app Android il browser interno non lo sa fare: ci pensa il plugin, che tiene acceso lo schermo quando ha una stanza (qui vuota e senza nome, che nessuno trova). */
async function sveglio() { desto = true; document.addEventListener('visibilitychange', riaccendi); if (!await prendiBlocco() && appPronta()) await Sala.apri({ file: [], cartello: '{}' }).catch(() => {}); }
function dormi() { if (!desto) return; desto = false; document.removeEventListener('visibilitychange', riaccendi); void blocco?.release().catch(() => {}); blocco = null; if (appPronta()) void Sala.chiudi(); }
async function ospitaWifi(o: OrecchioOspite, c: Cartello): Promise<Locale> {
  const dice = (id: string, t: string) => { try { o.dice(id, JSON.parse(t) as Risposta); } catch (e) { console.error(e); } };
  if (nellApp()) {
    // il telefono consegna agli altri le stesse pagine che sta usando, così le versioni combaciano sempre
    const file = await Promise.all(FILE.map(async ([nome, tipo]) => ({ nome, tipo, dati: await base64(nome) }))), h = await Sala.addListener('sala', e => { if (e.che === 'entra') o.entra(e.id!); else if (e.che === 'esce') o.esce(e.id!); else if (e.che === 'testo') dice(e.id!, e.testo!); });
    try { const { porta, indirizzi } = await Sala.apri({ file, cartello: JSON.stringify(c) }); return { indirizzi: indirizzi.map(i => `${i}:${porta}`), invia: (a, m) => void Sala.invia({ a, testo: JSON.stringify(m) }), caccia: id => void Sala.caccia({ id }), cartello: x => void Sala.cartello({ testo: JSON.stringify(x) }), chiudi: () => { void h.remove(); void Sala.chiudi(); } }; } catch (e) { void h.remove(); throw e; }
  }
  const s = await presa('regista'), q = await salaQui(); let mio = false; s.onmessage = e => { const { che, id, testo } = JSON.parse(e.data as string) as { che: string; id: string; testo: string }; if (che === 'entra') o.entra(id); else if (che === 'esce') o.esce(id); else if (che === 'testo') dice(id, testo); };
  s.onclose = () => { if (!mio) o.caduto(); }; const manda = (x: object) => s.send(JSON.stringify(x)); manda({ che: 'cartello', testo: JSON.stringify(c) });
  return { indirizzi: q?.indirizzi ?? [location.host], invia: (a, m) => manda({ che: 'invia', a, testo: JSON.stringify(m) }), caccia: id => manda({ che: 'caccia', id }), cartello: x => manda({ che: 'cartello', testo: JSON.stringify(x) }), chiudi: () => { mio = true; s.close(); } };
}
const presa = (id: string) => new Promise<WebSocket>((ok, no) => { const s = new WebSocket(`ws://${location.host}/filo?id=${id}`); s.onopen = () => ok(s); s.onerror = () => no(Error('chiusa')); });

/* ---------- chi entra ---------- */
export interface Entrato { invia(m: Risposta): void; chiudi(): void }
interface OrecchioEntrato { pronto(): void; dice(m: Avviso): void; /** Il filo è caduto: si riprova da soli. */ caduto(): void; /** Non torna più. */ perso(): void }
export type Dove = { indirizzo: string; porta: number } | { codice: string } | undefined;
/** Entra e, se il filo cade, riprova da solo per qualche minuto. dove manca: la stanza che ha consegnato la pagina. */
export async function entra(o: OrecchioEntrato, dove?: Dove): Promise<Entrato> {
  let chiuso = false, manda: (t: string) => void = () => {}, stacca = () => {}, prove = 0; const id = mioId(), dice = (t: string) => { try { o.dice(JSON.parse(t) as Avviso); } catch (e) { console.error(e); } };
  const giu = () => { if (chiuso) return; manda = () => {}; o.caduto(); void riprova(); };
  const wifi = dove && 'porta' in dove ? dove : null, codice = dove && 'codice' in dove ? dove.codice : null;
  const attacca = async () => { if (codice) { const f = await raggiungi(codice, id, dice, giu); manda = f.invia; stacca = f.chiudi; } else if (wifi) { await Sala.entra({ ...wifi, id }); manda = t => void Sala.invia({ testo: t }); stacca = () => void Sala.chiudi(); } else { const s = await presa(id); s.onmessage = e => dice(e.data as string); s.onclose = giu; manda = t => { if (s.readyState === 1) s.send(t); }; stacca = () => { s.onclose = null; s.close(); }; } if (chiuso) { stacca(); return; } prove = 0; o.pronto(); };
  const riprova = async () => { if (++prove > 30) { o.perso(); return; } await new Promise(r => setTimeout(r, prove === 1 ? 300 : 2000)); if (chiuso) return; try { await attacca(); } catch { void riprova(); } };
  const h = wifi ? await Sala.addListener('sala', e => { if (e.che === 'testo') dice(e.testo!); else if (e.che === 'chiuso') giu(); }) : null;
  try { await attacca(); } catch (e) { void h?.remove(); throw e; }
  if (codice) void sveglio(); return { invia: m => manda(JSON.stringify(m)), chiudi: () => { chiuso = true; void h?.remove(); stacca(); dormi(); } };
}
