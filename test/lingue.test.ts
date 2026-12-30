import test from 'node:test'; import assert from 'node:assert/strict';
import { chiavi } from '../scripts/chiavi.mjs'; import { DIZIONARI, LINGUE, lingua, mancanti, scegliLingua, tr } from '../src/lingue/testi.ts';
import { CONTRADE, UNITA } from '../src/core/dati.ts'; 
// il manuale si porta dietro la mappa, che nel browser usa Path2D: qui basta un segnaposto
(globalThis as any).Path2D = class { rect() {} moveTo() {} lineTo() {} };
const { CAPITOLI, SCHEDE, USA } = await import('../src/ui/manuale.ts');
test('ogni frase ha la traduzione in ogni lingua, con gli stessi valori', () => {
  const segni = (x: string) => [...new Set(x.match(/\{\d+\}/g) ?? [])].sort().join();
  for (const l of LINGUE) { const d = DIZIONARI[l]; if (!d) continue; const no = [...chiavi()].filter((k: string) => d[k] === undefined); assert.deepEqual(no, [], l);
    for (const [k, v] of Object.entries(d)) { assert.ok(v.trim(), k); assert.equal(segni(k), segni(v), k); }
    mancanti.clear(); scegliLingua(l); for (const s of Object.values(SCHEDE)) for (const x of Object.values(s)) tr(x); for (const x of Object.values(USA)) tr(x!); for (const c of CAPITOLI) tr(c.nome); assert.deepEqual([...mancanti], [], l); }
});
test('si torna all\'italiano senza perdere niente', () => { scegliLingua('en'); assert.equal(UNITA.contadino.nome, 'Farmer'); assert.equal(CONTRADE[0].bonus, 'Attack +10%'); assert.equal(tr`Turno ${3}`, 'Turn 3'); scegliLingua('it'); assert.equal(lingua(), 'it'); assert.equal(UNITA.contadino.nome, 'Contadino'); assert.equal(CONTRADE[0].bonus, 'Attacco +10%'); });
