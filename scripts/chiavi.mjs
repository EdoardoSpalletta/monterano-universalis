// Elenco delle frasi da tradurre: quelle in tr`...` e tr('...') nel codice, più nomi e descrizioni dei dati.
import { readFileSync, readdirSync } from 'node:fs';
/** Legge i modelli tr`...` contando le parentesi, così vanno bene anche quelli annidati. */
function modelli(s, out) {
  for (let i = s.indexOf('tr`'); i >= 0; i = s.indexOf('tr`', i + 1)) {
    if (/[\w$]/.test(s[i - 1] ?? '')) continue; let k = '', n = 0, j = i + 3;
    while (s[j] !== '`') { if (s[j] === '$' && s[j + 1] === '{') { let p = 1; j += 2; while (p) { if (s[j] === '`') { j++; while (s[j] !== '`') j++; } else if (s[j] === '{') p++; else if (s[j] === '}') p--; j++; } k += `{${n++}}`; } else if (s[j] === '\\') { k += s[j + 1]; j += 2; } else k += s[j++]; }
    out.add(k);
  }
}
export function chiavi() {
  const out = new Set(); for (const d of ['src/core', 'src/ui']) for (const f of readdirSync(d)) if (f.endsWith('.ts')) modelli(readFileSync(d + '/' + f, 'utf8'), out);
  for (const m of readFileSync('public/index.html', 'utf8').matchAll(/data-t="([^"]+)"/g)) out.add(m[1]); return out;
}
if (process.argv[1]?.endsWith('chiavi.mjs')) for (const k of chiavi()) console.log(k);
