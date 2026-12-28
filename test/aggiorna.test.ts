import test from 'node:test'; import assert from 'node:assert/strict'; import { decidi } from '../src/ui/aggiorna.ts';
const v = { build: 8, versione: '0.2.8', nativa: 1, www: 'www-8.zip', sha256: 'a'.repeat(64) };
test('aggiornamenti: solo se più nuovo, valido, e APK solo quando serve', () => {
  assert.equal(decidi(v, 7, 1), 'gioco'); assert.equal(decidi(v, 8, 1), 'niente'); assert.equal(decidi(v, 9, 1), 'niente'); assert.equal(decidi({ ...v, nativa: 2 }, 7, 1), 'apk');
  assert.equal(decidi({ ...v, www: '../www-8.zip' }, 7, 1), 'niente'); assert.equal(decidi({ ...v, sha256: '' }, 7, 1), 'niente'); assert.equal(decidi(null as never, 7, 1), 'niente');
});
