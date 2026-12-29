// Il collegamento diretto (WebRTC): i telefoni si parlano senza passare da un server nostro. Il servizio pubblico di PeerJS serve solo a farli incontrare con il codice. Il suo ponte gratuito, per le reti che non si lasciano collegare, non è affidabile (vedi scripts/prova-rete.mjs).
import { Peer, type DataConnection, type PeerOptions } from 'peerjs';
const LETTERE = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', NOME = 'monterano-bigonzo-', BATTITO = 5000, SILENZIO = 25000;
/** Nelle prove sul computer si può usare un punto d'incontro locale. */
const opzioni = (): PeerOptions => ({ debug: 0, ...(typeof location !== 'undefined' && location.hostname === 'localhost' ? (window as { muIncontro?: PeerOptions }).muIncontro : {}) });
export const nuovoCodice = () => Array.from(crypto.getRandomValues(new Uint8Array(5)), x => LETTERE[x % LETTERE.length]).join('');
/** Dal codice scritto a mano, o dal link intero incollato. */
export const leggiCodice = (x: string) => { const k = x.match(/[?&]stanza=([^&#\s]+)/)?.[1] ?? x, c = k.toUpperCase().replace(/[^A-Z0-9]/g, ''); return c.length === 5 && [...c].every(l => LETTERE.includes(l)) ? c : null; };
export class NonTrovata extends Error {} export class NonPassa extends Error {}

/** Un filo che si accorge da solo se l'altro è sparito. */
function filo(c: DataConnection, dice: (t: string) => void, chiuso: () => void) {
  let ultimo = Date.now(), vivo = true; const fine = () => { if (!vivo) return; vivo = false; clearInterval(o); removeEventListener('pagehide', via); c.close(); chiuso(); }, via = () => c.close();
  let giro = Date.now(); const o = setInterval(() => { const ora = Date.now(); if (ora - giro > 3 * BATTITO) ultimo = ora; /* eravamo noi a dormire */ giro = ora; if (ora - ultimo > SILENZIO) { fine(); return; } try { if (c.open) c.send('~'); } catch { /* se ne accorge il battito */ } }, BATTITO);
  c.on('data', t => { ultimo = Date.now(); if (typeof t === 'string' && t !== '~') dice(t); }); c.on('close', fine); c.on('error', fine); addEventListener('pagehide', via);
  return { invia: (t: string) => { if (vivo && c.open) c.send(t); }, chiudi: fine };
}
export type Filo = ReturnType<typeof filo>;
const pronto = (p: Peer, ms: number) => new Promise<void>((ok, no) => { if (p.open) { ok(); return; } const t = setTimeout(() => no(Error('nessuna risposta')), ms); p.once('open', () => { clearTimeout(t); ok(); }); p.once('error', e => { clearTimeout(t); no(e); }); });

export interface StanzaAperta { codice: string; chiudi(): void }
/** Apre la stanza con un codice. nuovo viene chiamato per ogni telefono collegato, con il suo filo. */
export async function apriStanza(preferito: string | null, nuovo: (id: string, f: Filo) => void, dice: (id: string, t: string) => void, esce: (id: string, f: Filo) => void): Promise<StanzaAperta> {
  for (let prova = 0; ; prova++) {
    const codice = prova === 0 && preferito || nuovoCodice(), p = new Peer(NOME + codice, opzioni());
    try { await pronto(p, 12000); } catch (e) { p.destroy(); if ((e as { type?: string }).type === 'unavailable-id' && prova < 4) continue; throw e; }
    let chiusa = false; p.on('connection', c => { const id = String((c.metadata as { id?: string } | null)?.id ?? ''); if (!/^[a-z0-9]{12}$/.test(id)) { c.close(); return; } c.on('open', () => { const f: Filo = filo(c, t => dice(id, t), () => esce(id, f)); nuovo(id, f); }); });
    // chi è già collegato resta collegato anche se il punto d'incontro cade: serve solo per chi deve ancora entrare
    p.on('error', e => console.warn('incontro', e.type)); p.on('disconnected', () => { if (!chiusa) setTimeout(() => { if (!chiusa && p.disconnected && !p.destroyed) p.reconnect(); }, 4000); });
    const torna = () => { if (!chiusa && !document.hidden && p.disconnected && !p.destroyed) p.reconnect(); }; document.addEventListener('visibilitychange', torna);
    return { codice, chiudi: () => { chiusa = true; document.removeEventListener('visibilitychange', torna); p.destroy(); } };
  }
}
/** Entra in una stanza. Ogni chiamata è un tentativo: se fallisce non lascia niente di aperto. */
export async function raggiungi(codice: string, id: string, dice: (t: string) => void, chiuso: () => void): Promise<Filo> {
  const p = new Peer(opzioni());
  try {
    await pronto(p, 12000); const c = p.connect(NOME + codice, { reliable: true, metadata: { id } });
    await new Promise<void>((ok, no) => { const t = setTimeout(() => no(new NonPassa()), 25000); c.once('open', () => { clearTimeout(t); ok(); }); p.on('error', e => { clearTimeout(t); no(e.type === 'peer-unavailable' ? new NonTrovata() : e); }); c.once('error', e => { clearTimeout(t); no(e); }); c.once('close', () => { clearTimeout(t); no(new NonPassa()); }); });
    return filo(c, dice, () => { chiuso(); setTimeout(() => p.destroy(), 300); });
  } catch (e) { p.destroy(); throw e; }
}
