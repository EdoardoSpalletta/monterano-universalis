// I collegamenti: stessa interfaccia per l'app (plugin Sala) e per il browser (WebSocket verso chi serve la pagina).
import { Capacitor, registerPlugin, type PluginListenerHandle } from '@capacitor/core';
import type { Avviso, Risposta } from './regia.ts';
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
const identita = (chiave: string) => { let x = ''; try { x = localStorage.getItem(chiave) || ''; } catch { /* solo per questa volta */ } if (!/^[a-z0-9]{12}$/.test(x)) { x = Array.from({ length: 12 }, () => 'abcdefghijkmnpqrstuvwxyz23456789'[Math.random() * 32 | 0]).join(''); try { localStorage.setItem(chiave, x); } catch { /* idem */ } } return x; };
export const mioId = () => identita('mu-id');

/* ---------- chi ospita ---------- */
export interface Ospitante { indirizzi: string[]; invia(a: string, m: Avviso): void; caccia(id: string): void; cartello(c: Cartello): void; chiudi(): void }
interface OrecchioOspite { entra(id: string): void; esce(id: string): void; dice(id: string, m: Risposta): void; caduto(): void }
const FILE: [string, string][] = [['index.html', 'text/html; charset=utf-8'], ['gioco.js', 'text/javascript; charset=utf-8'], ['stile.css', 'text/css; charset=utf-8'], ['font.css', 'text/css; charset=utf-8'], ['font/jersey-10-latin-400-normal.woff2', 'font/woff2'], ['manifest.webmanifest', 'application/manifest+json'], ['icone/180.png', 'image/png'], ['icone/192.png', 'image/png']];
const base64 = async (n: string) => { const r = await fetch(n); if (!r.ok) throw Error(n); const b = new Uint8Array(await r.arrayBuffer()); let s = ''; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192)); return btoa(s); };
export async function ospita(o: OrecchioOspite, c: Cartello): Promise<Ospitante> {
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
/** Entra e, se il filo cade, riprova ogni due secondi per un minuto. dove manca: la stanza che ha consegnato la pagina. */
export async function entra(o: OrecchioEntrato, dove?: { indirizzo: string; porta: number }): Promise<Entrato> {
  let chiuso = false, manda: (t: string) => void = () => {}, stacca = () => {}, prove = 0; const id = mioId(), dice = (t: string) => { try { o.dice(JSON.parse(t) as Avviso); } catch (e) { console.error(e); } };
  const giu = () => { if (chiuso) return; manda = () => {}; o.caduto(); void riprova(); };
  const attacca = async () => { if (dove) { await Sala.entra({ ...dove, id }); manda = t => void Sala.invia({ testo: t }); stacca = () => void Sala.chiudi(); } else { const s = await presa(id); s.onmessage = e => dice(e.data as string); s.onclose = giu; manda = t => { if (s.readyState === 1) s.send(t); }; stacca = () => { s.onclose = null; s.close(); }; } if (chiuso) { stacca(); return; } prove = 0; o.pronto(); };
  const riprova = async () => { if (++prove > 30) { o.perso(); return; } await new Promise(r => setTimeout(r, prove === 1 ? 300 : 2000)); if (chiuso) return; try { await attacca(); } catch { void riprova(); } };
  const h = dove ? await Sala.addListener('sala', e => { if (e.che === 'testo') dice(e.testo!); else if (e.che === 'chiuso') giu(); }) : null;
  try { await attacca(); } catch (e) { void h?.remove(); throw e; }
  return { invia: m => manda(JSON.stringify(m)), chiudi: () => { chiuso = true; void h?.remove(); stacca(); } };
}
