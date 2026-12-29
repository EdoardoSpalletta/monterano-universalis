// Prova l'app vera dentro un telefono Android emulato: apre il gioco, comincia partite, controlla che non si blocchi. Usata da .github/workflows/prova-android.yml
import { _android } from 'playwright-core'; import { execSync } from 'node:child_process';
const PKG = 'it.monterano.universalis', sh = c => execSync('adb ' + c, { encoding: 'utf8', maxBuffer: 5e7 }), dorme = ms => new Promise(r => setTimeout(r, ms));
const viva = () => { try { return sh(`shell pidof ${PKG}`).trim(); } catch { return ''; } };
const [d] = await _android.devices(); d.setDefaultTimeout(180000); console.log('telefono', d.model());
sh('logcat -c'); sh(`shell am start -n ${PKG}/.MainActivity`); let rotto = '';
try {
  const w = await d.webView({ pkg: PKG }), g = await w.page(); g.setDefaultTimeout(120000); g.on('pageerror', e => console.log('ERRORE', e.message));
  await g.waitForSelector('[data-c="0"]'); const pid = viva(); console.log('menu pronto', await g.evaluate(() => navigator.userAgent), pid);
  const quadro = () => g.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => r(performance.now())))));
  for (let k = 0; k < 4; k++) {
    const t = Date.now(); await g.click(`[data-c="${k}"]`); await g.click('[data-r=si]'); await g.waitForFunction(() => !document.querySelector('#gioco').hidden); await quadro(); await quadro();
    console.log(`partita ${k}: ${Date.now() - t} ms`); await d.screenshot({ path: `prova-${k}.png` });
    for (let i = 0; i < 2; i++) { const q = Date.now(); await g.click('#fine'); for (let j = 0; j < 400; j++) { if (await g.$('#velo:not([hidden]) [data-r=si]')) await g.click('[data-r=si]'); else if (await g.$('#velo:not([hidden]) #avanti')) await g.click('#avanti'); else if (await g.$('#velo:not([hidden]) [data-r]')) await g.click('#velo [data-r]'); if (await g.evaluate(n => document.querySelector('#hud').innerText.includes(n), `${i + 2}/20`)) break; await dorme(100); } console.log(`  turno ${i + 2}: ${Date.now() - q} ms`); }
    await dorme(500); while (await g.$('#velo:not([hidden]) [data-r]')) { await g.click('#velo [data-r]'); await dorme(200); } await g.click('#notizie'); await g.click('[data-r=esci]');
  }
  if (viva() !== pid) rotto = 'il processo è ripartito';
} catch (e) { rotto = String(e).slice(0, 600); try { await d.screenshot({ path: 'prova-rotta.png' }); } catch { /* niente */ } }
const log = sh('logcat -d').split('\n').filter(l => /FATAL|ANR in|chromium.*(ERROR|FATAL)|crash|lowmemorykiller|Fatal signal|Skipped \d+ frames/i.test(l)); console.log(log.slice(-40).join('\n'));
console.log(sh(`shell dumpsys meminfo ${PKG}`).split('\n').filter(l => /TOTAL|Graphics|GL mtrack/.test(l)).join('\n')); if (rotto || !viva()) { console.log('ROTTO: ' + (rotto || 'app chiusa')); process.exit(1); } console.log('TUTTO BENE'); process.exit(0);
