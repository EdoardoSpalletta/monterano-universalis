import { build } from 'esbuild'; import { pathToFileURL } from 'node:url'; import { mkdirSync } from 'node:fs';
mkdirSync('.tmp', { recursive: true }); const f = process.argv[2], out = '.tmp/' + f.replace(/\W/g, '_') + process.pid + '.mjs';
await build({ entryPoints: [f], bundle: true, platform: 'node', format: 'esm', outfile: out, logLevel: 'error', define: { __VERSIONE__: '"prova"', __BUILD__: '0', __REPO__: '""' } });
process.argv.splice(2, 1); await import(pathToFileURL(out).href);
