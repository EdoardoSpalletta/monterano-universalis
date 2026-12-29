// Prova l'app vera dentro un telefono Android emulato: apre il gioco, comincia partite, controlla che non si blocchi. Usata da .github/workflows/prova-android.yml
import { _android, chromium } from 'playwright-core'; import { execSync } from 'node:child_process';
const PKG = 'it.monterano.universalis', sh = c => execSync('adb ' + c, { encoding: 'utf8', maxBuffer: 5e7 }), dorme = ms => new Promise(r => setTimeout(r, ms));
const viva = () => { try { return sh(`shell pidof ${PKG}`).trim(); } catch { return ''; } };
const { avvia } = await import('./scripts/prova-rete.mjs'); avvia(4180);
const [d] = await _android.devices(); d.setDefaultTimeout(180000); console.log('telefono', d.model());
sh('logcat -c'); sh(`shell am start -n ${PKG}/.MainActivity`); let rotto = '';
try {
  const w = await d.webView({ pkg: PKG }), g = await w.page(); g.setDefaultTimeout(120000); g.on('pageerror', e => console.log('ERRORE', e.message));
  await g.waitForSelector('[data-c="0"]'); const pid = viva(); console.log('menu pronto', await g.evaluate(() => navigator.userAgent), pid);
  const quadro = () => g.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => r(performance.now())))));
  for (let k = 0; k < 4; k++) {
    const t = Date.now(); await g.click(`[data-c="${k}"]`); await g.click('[data-r=si]'); await g.waitForFunction(() => !document.querySelector('#gioco').hidden); await quadro(); await quadro();
    console.log(`partita ${k}: ${Date.now() - t} ms`); await d.screenshot({ path: `prova-${k}.png` });
    for (let i = 0; i < 2; i++) { const q = Date.now(); await g.click('#fine'); for (let j = 0; j < 400; j++) { if (await g.$('#velo:not([hidden]) [data-r=si]')) await g.click('[data-r=si]'); else if (await g.$('#velo:not([hidden]) #avanti')) await g.click('#avanti'); else if (await g.$('#velo:not([hidden]) [data-r]')) await g.click('#velo [data-r]:not([aria-disabled=true])'); if (await g.evaluate(n => document.querySelector('#hud').innerText.includes(n), `${i + 2}/20`)) break; await dorme(100); } console.log(`  turno ${i + 2}: ${Date.now() - q} ms`); }
    await dorme(500); while (await g.$('#velo:not([hidden]) [data-r]')) { await g.click('#velo [data-r]'); await dorme(200); } await g.click('#notizie'); await g.click('[data-r=esci]');
  }
  // il tasto indietro chiude il manuale, e dal menu mette l'app in secondo piano senza chiuderla
  await g.click('#reg'); await g.waitForSelector('#modale.manuale'); sh('shell input keyevent KEYCODE_BACK'); await g.waitForFunction(() => document.querySelector('#velo').hidden); console.log('indietro: manuale chiuso');
  sh('shell input keyevent KEYCODE_BACK'); await dorme(1500); if (viva() !== pid) throw Error('indietro ha chiuso l\'app'); sh(`shell am start -n ${PKG}/.MainActivity`); await dorme(1500); console.log('indietro: app in secondo piano');
  // la stanza sul wifi, da tutte e due le parti. Prima ospita il telefono ed entra un browser del computer
  const b = await chromium.launch(), gioca = async (x, chi) => { for (let j = 0; j < 40; j++) { const s = await x.evaluate(() => { const v = document.querySelector('#velo:not([hidden])'); if (v) { (v.querySelector('#avanti') ?? v.querySelector('[data-r=auto]') ?? v.querySelector('[data-r=ok]') ?? v.querySelector('[data-r=si]') ?? v.querySelector('[data-r]:not([aria-disabled=true])'))?.click(); return ''; } const f = document.querySelector('#fine'); if (f.getAttribute('aria-disabled') !== 'true') f.click(); return document.querySelector('#hud').innerText.replace(/\n/g, ' '); }); if (/ [3-9]\/20/.test(s)) { console.log(`  ${chi} è al turno 3: ${s}`); return true; } await dorme(150); } return false; };
  const insieme = async (a, z) => { for (let j = 0; j < 40; j++) { const r = await Promise.all([gioca(a, 'telefono'), gioca(z, 'computer')]); if (r[0] && r[1]) return; } throw Error('la partita insieme non va avanti'); };
  sh('forward tcp:4173 tcp:4173'); await g.click('#insieme'); await g.fill('#nome', 'Telefono'); await g.click('[data-r=crea]'); await g.waitForSelector('#via'); console.log('stanza aperta:', await g.innerText('.indirizzo')); await d.screenshot({ path: 'prova-stanza.png' });
  let z = await b.newPage(); z.on('pageerror', e => console.log('ERRORE browser', e.message)); await z.goto('http://127.0.0.1:4173'); await z.fill('#nome', 'Browser'); await z.click('[data-r=qui]'); await z.waitForSelector('#sa .contrade'); await dorme(500); console.log('posti:', (await g.innerText('.posti')).replace(/\n/g, ' ')); await g.click('#via'); await insieme(g, z);
  await z.close(); await dorme(500); await g.evaluate(() => { document.querySelector('#velo:not([hidden]) [data-r]')?.click(); }); await g.click('#notizie'); await g.click('[data-r=esci]'); await g.click('[data-r=si]'); await g.waitForSelector('#titolo:not([hidden])'); sh('forward --remove tcp:4173');
  // poi ospita il computer ed entra il telefono dall'app
  const { spawn } = await import('node:child_process'), srv = spawn('node', ['scripts/sala.mjs'], { stdio: 'inherit' }); await dorme(1500); z = await b.newPage(); await z.goto('http://localhost:4173'); await z.click('#insieme'); await z.fill('#nome', 'Computer'); await z.click('[data-r=crea]'); await z.waitForSelector('#via');
  await g.click('#insieme'); await g.click('[data-r=cerca]'); await dorme(9000); console.log('ricerca:', (await g.innerText('#stanze')).replace(/\n/g, ' ')); await g.click('[data-r=s0]'); await g.waitForSelector('#sa .contrade'); await dorme(500); await z.click('#via'); await insieme(g, z); await d.screenshot({ path: 'prova-insieme.png' }); srv.kill(); await z.close();
  // infine da internet, con il codice e il servizio d'incontro vero
  const menu = async () => { await dorme(500); for (let i = 0; i < 5 && await g.$('#velo:not([hidden]) [data-r]'); i++) { await g.click('#velo [data-r]'); await dorme(300); } if (await g.$('#gioco:not([hidden])')) { await g.click('#notizie'); await g.click('[data-r=esci]'); await g.click('[data-r=si]'); } await g.waitForSelector('#titolo:not([hidden])'); };
  await menu(); await g.click('#insieme'); await g.fill('#nome', 'Telefono'); await g.click('[data-r=crea]'); await g.waitForSelector('.codice'); const cod = await g.innerText('.codice'); console.log('codice del telefono', cod); await d.screenshot({ path: 'prova-codice.png' });
  z = await b.newPage(); await z.goto(`http://localhost:4180/?stanza=${cod}`); await z.fill('#nome', 'Lontano'); // chi ospita va su un'altra app a mandare il codice: la stanza deve restare
  sh('shell input keyevent KEYCODE_HOME'); await dorme(12000); let t0 = Date.now(); await z.click('[data-r=codice]'); await z.waitForSelector('#sa .contrade'); console.log(`entrato in ${Date.now() - t0} ms, con il telefono su un'altra app`); await dorme(8000); sh(`shell am start -n ${PKG}/.MainActivity`); await dorme(1500); await g.click('#via'); await insieme(g, z); await z.close(); await menu(); await b.close();
  if (viva() !== pid) rotto = 'il processo è ripartito';
} catch (e) { rotto = String(e).slice(0, 600); try { await d.screenshot({ path: 'prova-rotta.png' }); } catch { /* niente */ } }
const log = sh('logcat -d').split('\n').filter(l => /FATAL|ANR in|Fatal signal|chromium.*FATAL|Capacitor.*(Exception|Error)/i.test(l)); console.log(log.slice(-12).join('\n'));
console.log(sh(`shell dumpsys meminfo ${PKG}`).split('\n').filter(l => /TOTAL|Graphics|GL mtrack/.test(l)).join('\n')); if (rotto || !viva()) { console.log('ROTTO: ' + (rotto || 'app chiusa')); process.exit(1); } console.log('TUTTO BENE'); process.exit(0);
