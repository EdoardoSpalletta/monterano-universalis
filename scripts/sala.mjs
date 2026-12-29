// Ospita una partita insieme dal computer: npm run insieme, poi si apre http://localhost:4173 e gli altri entrano dall'indirizzo scritto qui sotto.
// Stesse regole del server dentro l'app Android (Sala.java): consegna le pagine, passa i messaggi.
import { createServer } from 'node:http'; import { readFileSync, existsSync } from 'node:fs'; import { networkInterfaces } from 'node:os'; import { normalize, extname } from 'node:path'; import { WebSocketServer } from 'ws';
const PORTA = Number(process.env.PORTA || 4173), TIPI = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.woff2': 'font/woff2', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const indirizzi = Object.values(networkInterfaces()).flat().filter(x => x.family === 'IPv4' && !x.internal && /^(192\.168|10\.|172\.(1[6-9]|2\d|3[01]))/.test(x.address)).map(x => `${x.address}:${PORTA}`);
let regista = null, cartello = {}; const ospiti = new Map(), dico = x => regista?.send(JSON.stringify(x));
const s = createServer((q, r) => {
  const via = decodeURIComponent(q.url.split('?')[0]); if (via === '/sala') { r.setHeader('content-type', 'application/json; charset=utf-8'); r.end(JSON.stringify({ gioco: 'monterano', ospita: !regista, indirizzi, ...(regista ? cartello : {}) })); return; }
  const f = normalize(via === '/' ? '/index.html' : via).replace(/\\/g, '/'); if (f.includes('..') || !existsSync('dist' + f) || !TIPI[extname(f)]) { r.statusCode = 404; r.end(); return; } r.setHeader('content-type', TIPI[extname(f)]); r.setHeader('cache-control', 'no-store'); r.end(readFileSync('dist' + f));
});
const w = new WebSocketServer({ server: s, path: '/filo', maxPayload: 2 ** 21 });
w.on('connection', (c, q) => {
  const id = new URL(q.url, 'http://x').searchParams.get('id') || ''; c.vivo = true; c.on('pong', () => (c.vivo = true)); c.on('error', () => c.close());
  if (id === 'regista') { // chi ospita gioca da questo computer
    if (regista || !/^(::1|127\.|::ffff:127\.)/.test(q.socket.remoteAddress)) { c.close(); return; } regista = c;
    c.on('message', t => { const m = JSON.parse(t); if (m.che === 'cartello') cartello = JSON.parse(m.testo); else if (m.che === 'invia') ospiti.get(m.a)?.send(m.testo); else if (m.che === 'caccia') ospiti.get(m.id)?.close(); }); c.on('close', () => { regista = null; for (const o of ospiti.values()) o.close(); }); return;
  }
  if (!regista || !/^[A-Za-z0-9]{4,40}$/.test(id) || ospiti.size >= 12) { c.close(); return; } const vecchio = ospiti.get(id); ospiti.set(id, c); vecchio?.close();
  dico({ che: 'entra', id }); c.on('message', t => { if (ospiti.get(id) === c) dico({ che: 'testo', id, testo: String(t) }); }); c.on('close', () => { if (ospiti.get(id) === c) { ospiti.delete(id); dico({ che: 'esce', id }); } });
});
setInterval(() => { for (const c of w.clients) { if (!c.vivo) { c.terminate(); continue; } c.vivo = false; c.ping(); } }, 25e3).unref();
s.listen(PORTA, () => console.log(`Tu apri:       http://localhost:${PORTA}\nGli altri:     ${indirizzi.map(i => 'http://' + i).join('  oppure  ') || '(nessuna rete trovata)'}\nSe Windows chiede il permesso per la rete, scegli "Reti private".`));
