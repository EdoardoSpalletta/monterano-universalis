// Prepara la cartella uscita/: l'APK per la release e il gioco zippato per i telefoni. Uso: node scripts/rilascio.mjs app.apk
import { createHash } from 'node:crypto'; import { execFileSync } from 'node:child_process'; import { copyFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'; import { resolve } from 'node:path';
const build = Number(process.env.BUILD); if (!build) throw Error('manca BUILD');
const versione = JSON.parse(readFileSync('package.json', 'utf8')).version, nativa = Number(readFileSync('src/versione.ts', 'utf8').match(/NATIVA = (\d+)/)[1]), www = `www-${build}.zip`;
// ogni rilascio vuole il suo numero: chi gioca insieme si riconosce da quello. Rifare lo stesso rilascio invece va bene
if (process.env.GITHUB_SHA) { const t = execFileSync('git', ['ls-remote', 'origin', `refs/tags/v${versione}`], { encoding: 'utf8' }).split('\t')[0]; if (t && t !== process.env.GITHUB_SHA) throw Error(`la ${versione} è già uscita: aumenta version nel package.json`); }
rmSync('uscita', { recursive: true, force: true }); mkdirSync('uscita/telefoni', { recursive: true }); if (process.argv[2]) copyFileSync(process.argv[2], 'uscita/monterano-universalis.apk');
execFileSync('zip', ['-qr', resolve('uscita/telefoni', www), '.'], { cwd: 'dist' });
const sha256 = createHash('sha256').update(readFileSync('uscita/telefoni/' + www)).digest('hex');
writeFileSync('uscita/telefoni/versione.json', JSON.stringify({ build, versione, nativa, www, sha256 })); console.log(versione, www, sha256);
