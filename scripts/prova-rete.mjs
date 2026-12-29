// Prova la partita via internet con il servizio d'incontro vero: diretta, solo dal ponte, e con il motore di Safari. Serve playwright-core. La usa .github/workflows/prova-android.yml
import { createServer } from 'node:http'; import { readFile } from 'node:fs/promises'; import { extname, join, normalize } from 'node:path';
const TIPI = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.woff2': 'font/woff2' };
export const avvia = porta => createServer(async (q, r) => { const f = normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)); try { const b = await readFile(join('dist', f === '/' ? 'index.html' : f)); r.writeHead(200, { 'Content-Type': TIPI[extname(f) || '.html'] ?? 'application/octet-stream' }).end(b); } catch { r.writeHead(404).end(); } }).listen(porta);
if (process.argv[2] === 'prova') {
  const { chromium, webkit } = await import('playwright-core'), dorme = ms => new Promise(r => setTimeout(r, ms)), srv = avvia(4180); let male = 0;
  const PASSO = () => { const v = document.querySelector('#velo'), m = document.querySelector('#modale'); if (!v.hidden) { if (/Nuova partita/.test(m.innerText)) return 'FINE'; if (m.querySelector('.piedi')) { for (let i = 0; i < 2; i++) m.querySelectorAll('[data-p]').forEach(e => e.dispatchEvent(new PointerEvent('pointerdown'))); return 'corre'; } (m.querySelector('#avanti') ?? m.querySelector('[data-r=auto]') ?? m.querySelector('[data-r=ok]') ?? m.querySelector('[data-r=si]') ?? m.querySelector('[data-r]:not([aria-disabled=true])'))?.click(); return 'finestra'; } if (!prova.occupato) { prova.ia(99); document.querySelector('#fine').click(); return 'gioca'; } return 'aspetta'; };
  const PONTE = 'window.muIncontro={config:{iceServers:[{urls:["turn:eu-0.turn.peerjs.com:3478","turn:us-0.turn.peerjs.com:3478"],username:"peerjs",credential:"peerjsp"}],iceTransportPolicy:"relay"}}';
  const partita = async (nome, motoreA, motoreB, ini, turni) => {
    const A = await motoreA.launch(), B = await motoreB.launch(); try {
      const nuova = async (br, chi, u) => { const c = await br.newContext({ viewport: { width: 393, height: 780 } }); if (ini) await c.addInitScript(ini); const g = await c.newPage(); g.setDefaultTimeout(60000); g.on('pageerror', e => { male = 1; console.log('ERRORE', chi, e.message); }); await g.goto(u); return g; };
      const a = await nuova(A, 'Anna', 'http://localhost:4180/'); await a.click('#insieme'); await a.fill('#nome', 'Anna'); let t = Date.now(); await a.click('[data-r=crea]'); await a.waitForSelector('.codice'); const cod = await a.innerText('.codice'); console.log(`${nome}: codice ${cod} in ${Date.now() - t} ms`);
      const b = await nuova(B, 'Bruno', `http://localhost:4180/?stanza=${cod}`); await b.fill('#nome', 'Bruno'); t = Date.now(); await b.click('[data-r=codice]'); await b.waitForSelector('#sa .contrade, .nota b'); if (!await b.$('#sa .contrade')) throw Error(await b.innerText('.nota b')); console.log(`  entrato in ${Date.now() - t} ms`);
      await dorme(500); await a.click('#via'); t = Date.now(); let r = [], T = 0; while (Date.now() - t < 240000) { r = await Promise.all([a.evaluate(PASSO), b.evaluate(PASSO)]); T = await b.evaluate(() => prova.g?.turno); if (T >= turni && turni < 20 || r.every(x => x === 'FINE')) break; await dorme(50); }
      if (T < turni || turni >= 20 && !r.every(x => x === 'FINE')) throw Error(`fermi al turno ${T}: ${r}`); console.log(`  bene, turno ${T} per tutti e due: ${r} (${Date.now() - t} ms)`);
    } catch (e) { console.log(`  NON VA: ${String(e).slice(0, 300)}`); return false; } finally { await A.close(); await B.close(); } return true;
  };
  if (!await partita('diretta', chromium, chromium, '', 20)) male = 1;
  if (!await partita('ospita Chrome, entra Safari', chromium, webkit, '', 4)) male = 1;
  if (!await partita('ospita Safari, entra Chrome', webkit, chromium, '', 4)) male = 1;
  if (!await partita('solo dal ponte', chromium, chromium, PONTE, 4)) console.log('  il ponte gratuito non risponde: tra certe reti non ci si collega');
  srv.close(); process.exit(male);
}
