// La cartolina delle Rovine: l'acquedotto, San Bonaventura col fico dentro, la fontana ottagona e il Leone, al tramonto. Si dipinge un punto alla volta su 360x270.
import { disegno, K, mescola as mescola0, stemma, tono as tono0, type R } from './sprite.ts'; import { tr } from '../lingue/testi.ts'; import { CONTRADE, REGOLE } from '../core/dati.ts'; import { finestra } from './finestre.ts'; import { suona } from './suoni.ts'; import { LEONE, scolpisci } from './leone.ts'; import type { UnitaId } from '../core/dati.ts';
const W = 360, H = 270, caso = (n: number) => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); }, caso2 = (x: number, y: number) => caso(x * 1.37 + y * 57.3);
/** Le mescole si ripetono migliaia di volte: si arrotondano e si tengono da parte, se no sul telefono si aspetta. */
const fatte = new Map<string, string>(), mescola = (a: string, b: string, k: number) => { const q = Math.round(k * 48), t = a + b + q; let o = fatte.get(t); if (!o) fatte.set(t, (o = mescola0(a, b, q / 48))); return o; }, tono = (a: string, k: number) => { const q = Math.round(k * 48), t = a + q; let o = fatte.get(t); if (!o) fatte.set(t, (o = tono0(a, q / 48))); return o; };
const tra = (k: number) => Math.max(0, Math.min(1, k));
/** Un colore lungo una scala, con i gradini mescolati a scacchiera. */
const scala = (l: string[], t: number, x: number, y: number, gradini = 7) => { const u = tra(t) * (l.length - 1), i = Math.min(l.length - 2, u | 0), g = (u - i) * gradini, k = Math.floor(g) + (g % 1 > [.2, .7, .9, .45][(x & 1) + (y & 1) * 2] ? 1 : 0); return mescola(l[i], l[i + 1], Math.min(1, k / gradini)); };
const memo = new Map<string, string>();
/** a e b sono i colori di chi ha conquistato le Rovine: sventolano sulla bandiera e addosso alle truppe. */
export function cartolina(a: string, b: string, truppe: UnitaId[] = ['contadino', 'festaiolo']): string {
  const ch = a + b + truppe; let u = memo.get(ch); if (u) return u;
  const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d')!;
  const im = x.createImageData(W, H), px = new Uint32Array(im.data.buffer), numeri = new Map<string, number>(), num = (k: string) => { let n = numeri.get(k); if (n === undefined) numeri.set(k, (n = (255 << 24 | parseInt(k.slice(5, 7), 16) << 16 | parseInt(k.slice(3, 5), 16) << 8 | parseInt(k.slice(1, 3), 16)) >>> 0)); return n; };
  const r: R = (i, j, w, h, k) => { const n = num(k), x0 = Math.max(0, Math.round(i)), x1 = Math.min(W, Math.round(i) + Math.round(w)), y1 = Math.min(H, Math.round(j) + Math.round(h)); if (x1 > x0) for (let y = Math.max(0, Math.round(j)); y < y1; y++) px.fill(n, y * W + x0, y * W + x1); };
  const e = (cx: number, cy: number, rx: number, ry: number, k: string) => { for (let j = Math.ceil(-ry); j <= ry; j++) { const m = Math.round(rx * Math.sqrt(Math.max(0, 1 - (j / ry) ** 2))); if (m) r(Math.round(cx) - m, Math.round(cy) + j, m * 2, 1, k); } };
  const SX = 214, SY = 139;
  // cielo, con l'alone attorno al sole
  for (let j = 0; j < 180; j++) for (let i = 0; i < W; i++) { const d = Math.hypot((i - SX) * .8, j - SY), t = j / 165; r(i, j, 1, 1, scala(['#4b3f7c', '#8a5590', '#d9707c', '#f49a5e', '#ffc868', '#ffe9a0'], t * .8 + Math.max(0, 1 - d / 120) * .32, i, j)); }
  for (const [n, k] of [[19, '#ffe9a0'], [16, '#fff3c0'], [13, '#fffbe4']] as [number, string][]) e(SX, SY, n, n, k);
  // nuvole a strisce, accese da sotto
  for (const [cx, cy, l, h] of [[262, 42, 62, 6], [306, 54, 46, 4], [150, 24, 52, 5], [200, 70, 40, 3], [318, 88, 40, 3], [110, 40, 30, 3], [262, 104, 30, 2]]) for (let k = 0; k < 9; k++) { const w = l * (.25 + caso(k + cx) * .5), X = cx - l / 2 + caso(k * 3 + cy) * l, Y = cy + (k % 3 - 1) * h * .55, z = h * (.4 + caso(k + 7) * .5); e(X, Y, w * .5, z, '#a8668e'); e(X, Y + z * .4, w * .44, z * .7, '#e07f80'); e(X + 2, Y + z * .8, w * .36, Math.max(1, z * .35), '#ffc27a'); }
  // i monti della Tolfa, uno dietro l'altro
  for (const [y, h, f, k] of [[150, 9, .021, '#b0688a'], [158, 7, .034, '#8d5680'], [166, 6, .05, '#6c4a70']] as [number, number, number, string][]) for (let i = 0; i < W; i++) { const t = y + Math.sin(i * f + y) * h + Math.sin(i * f * 2.7) * 2; r(i, t, 1, 60, k); const z = Math.abs(i - SX); if (y === 150 && z < 70) r(i, t, 1, 1, mescola('#ffd27a', k, z / 70)); }
  // il pianoro di tufo, con la macchia
  for (let i = 0; i < W; i++) { const t = 179 + Math.sin(i * .03) * 2; r(i, t, 1, H, '#4f5a3c'); if (i % 3 === 0) { const q = 2 + caso(i) * 5; e(i, t - q * .3, q, q * .8, i % 2 ? '#4a4450' : '#55504f'); e(i - 1, t - q * .7, q * .6, q * .4, '#7c6450'); } }
  // prato: luce radente, ciuffi, il sentiero che sale alla chiesa
  for (let j = 184; j < H; j++) for (let i = 0; i < W; i++) { const t = (j - 184) / (H - 184), m = 246 - t * 100 + Math.sin(t * 5) * 16, l = 5 + t * 26, d = Math.abs(i - m) / l; const erba = scala(['#a8a04a', '#7f9442', '#56773c', '#3c5a38'], t * .95 + (caso2(i >> 2, j >> 1) - .5) * .16 + Math.abs(i - SX) / 900, i, j, 4); r(i, j, 1, 1, d < 1 ? scala(['#e6b878', '#c98f5e', '#9a6a4c'], t * .8 + d * .25 + (caso2(i, j) - .5) * .14, i, j, 4) : d < 1.15 ? tono(erba, -.25) : erba); }
  for (let n = 0; n < 620; n++) { const Y = 187 + caso(n) ** .8 * 82, X = caso(n + 900) * W, t = (Y - 184) / 86, m = 246 - t * 100 + Math.sin(t * 5) * 16; if (Math.abs(X - m) < 7 + t * 26) continue; const h = 1 + t * 5 | 0; r(X, Y - h, 1, h, '#33502f'); r(X + 1, Y - h - 1, 1, h, n % 3 ? '#86a04a' : '#d8c060'); if (n % 11 === 0) { r(X + 2, Y - h - 1, 2, 2, n % 2 ? '#e2483d' : '#ffd84a'); r(X + 2, Y - h - 1, 1, 1, '#fff0c0'); } }

  // pietra di tufo: conci sfalsati, macchie, e il filo di luce in cima
  const concio = (U: number, V: number, base: string, x0: number, y0: number, lu = 9, hv = 5) => { const f = Math.floor(V / hv), p = U + (f % 2) * lu / 2, g = Math.floor(p / lu), du = p - g * lu, dv = V - f * hv; let k = (caso2(g, f) - .5) * .3; if (dv < 1 || du < 1) k -= .24; else if (dv > hv - 1.4) k += .1; if (caso2(x0 >> 1, y0 >> 1) > .9) k -= .14; return tono(base, k); };

  // palazzo lontano, sul ciglio
  for (let i = 182; i < 240; i++) { const s = i - 182, cima = 160 + (s < 12 ? 6 - s * .5 : s < 40 ? (s % 7 < 3 ? -7 : -4) : -4 + (s - 40) * .55) + caso(i >> 1) * 2; for (let j = Math.round(cima); j < 183; j++) { const buco = s > 5 && s < 52 && s % 9 < 4 && ((j > 162 && j < 168) || (j > 171 && j < 178)); if (!buco) r(i, j, 1, 1, j - cima < 1 ? '#f2a868' : concio(i, j, '#855469', i, j, 5, 3)); } }

  // San Bonaventura: la facciata guarda a sinistra, la navata scappa a destra. Il tetto non c'è più e dentro è cresciuto il fico.
  const fico = (cx: number, cy: number, z: number) => { r(cx - 1, cy, 3, 40 * z, '#4a3038'); for (let n = 0; n < 46; n++) { const t = n * 2.4, d = Math.sqrt(n / 46) * 21 * z; e(cx + Math.cos(t) * d * 1.15, cy + Math.sin(t) * d * .8, 4 * z, 3.4 * z, n % 3 ? '#3f5a38' : '#35492f'); } for (let n = 0; n < 60; n++) { const t = n * 2.4, d = Math.sqrt(n / 60) * 21 * z, X = cx + Math.cos(t) * d * 1.15, Y = cy + Math.sin(t) * d * .8; r(X, Y - 2, 3, 1, X < cx - 4 || Y < cy - 9 * z ? '#d9b85a' : '#6f8a44'); r(X + 1, Y - 1, 1, 1, '#8fa04c'); } };
  const base = 205, FX = 246, FX2 = 300, NX = 352;
  const navata = (i: number) => { const k = (i - FX2) / (NX - FX2); return { su: 118 + k * 15 + (caso(i >> 2) - .5) * 5 + (i % 17 < 5 ? 4 : 0), giu: base - 1 - k * 7 }; };
  for (let i = FX2; i < NX; i++) { const { su, giu } = navata(i), q = (i - FX2) % 17; for (let j = Math.round(su) - 2; j < giu; j++) r(i, j, 1, 1, '#4a2f45'); void q; }
  fico(307, 104, 1);
  for (let i = FX2; i < NX; i++) { const { su, giu } = navata(i), q = (i - FX2) % 17; for (let j = Math.round(su); j < giu; j++) { const v = (j - su) / (giu - su), f = q > 5 && q < 12 && v > .18 && v < .4 && !(v < .24 && (q < 7 || q > 10)); if (f) { r(i, j, 1, 1, q > 9 ? '#8a5560' : '#35223a'); continue; } r(i, j, 1, 1, j - su < 1 ? '#e8985e' : concio(i, j, q < 3 ? '#8c5a62' : '#754a5c', i, j)); } }
  // la facciata, scaldata dal sole: due moncherini di campanile, il timpano, le lesene, la porta
  for (let i = FX; i < FX2; i++) { const s = i - FX, k = s / (FX2 - FX), giu = base - 5 + k * 5, sc = -4 + k * 4; let su = 117 + sc + (caso(i >> 1) - .5) * 2; if (s < 11) su = 88 + sc + Math.abs(s - 5) * .6 + caso(i) * 3; else if (s > 43) su = 96 + sc + (s - 43) * .8 + caso(i) * 3; else su = 110 + sc + caso(i >> 1) * 3;
    for (let j = Math.round(su); j < giu; j++) { const y = j - sc, m = Math.abs(s - 27); let p = concio(i, j, '#d9905c', i, j, 8, 5); const camp = s < 11 || s > 43;
      if (camp && y > 96 && y < 109 && Math.abs(s - (s < 11 ? 5 : 48.5)) < 2.6) p = y < 99 && Math.abs(s - (s < 11 ? 5 : 48.5)) > 1.6 ? p : '#f8b872'; // la cella è aperta: si vede il cielo
      else if (!camp) { const t = 116 + m * .55; if (y >= 110 && y < 130) { if (Math.abs(y - t) < 1.3) p = '#ffd294'; else if (y - t > 1.3 && y - t < 2.6) p = '#8a4a48'; } if (y >= 130 && y < 133) p = y < 131 ? '#ffd294' : y < 132 ? '#e9a468' : '#8a4a48'; }
      if (y >= 133 && y < 198 && [1, 12, 40, 51].some(l => s >= l && s < l + 3)) p = s % 2 ? '#f0b074' : '#e6a068';
      if (m < 5 && y > 139 && y < 153) p = m > 4 || y < 141 ? '#ffd294' : s > 29 ? '#b5607a' : '#3a2440'; // la finestra
      if (m < 8 && y > 162 + m * .5 && y < 166 + m * .5) p = '#ffd294'; if (m < 6.5 && y > 168) p = m > 5 ? '#ffd294' : s > 30 ? '#c98058' : '#2f1d38';
      if (j - su < 1.2) p = '#ffe0a0'; if (s === 0) p = '#ffe0a0'; if (s === FX2 - FX - 1) p = '#8a4a50'; r(i, j, 1, 1, p); } }
  for (let n = 0; n < 50; n++) { const X = FX + caso(n) * 8 + (n % 5 === 0 ? 42 : 0), Y = 150 + caso(n + 30) * 50; r(X, Y, 2, 2, n % 2 ? '#5c6f3c' : '#48592f'); r(X, Y, 1, 1, '#a8a850'); }
  for (let n = 0; n < 60; n++) { const X = FX - 4 + caso(n + 3) * 112, q = 2 + caso(n + 8) * 3; if (Math.abs(X - 273) < 9) continue; const Y = base - 2 + (X < FX2 ? 1 : -5 * (X - FX2) / 52); e(X, Y, q, q * .7, n % 2 ? '#4a6236' : '#3c5232'); r(X - 1, Y - q * .6, 2, 1, '#b0a850'); }

  // la fontana ottagona nel prato
  { const X = 204, Y = 214; e(X + 3, Y + 8, 27, 4, '#33482f'); const facce: [number, number, string][] = [[-23, -14, '#e8a468'], [-14, 1, '#c98258'], [1, 14, '#a5664e'], [14, 23, '#7c4a4c']]; const or = (k: number) => 3.6 * (Math.abs(k) < 11 ? 1 : 1 - (Math.abs(k) - 11) / 12);
    for (const [p, q, k] of facce) for (let i = p; i < q; i++) { const d = or(i); for (let j = 0; j < 9; j++) r(X + i, Y - 2 + d + j, 1, 1, j === 0 || j === 8 ? tono(k, .35) : i === p ? tono(k, .25) : i === q - 1 ? tono(k, -.25) : k); r(X + i, Y - 4 - d, 1, 2 * d + 2, '#7a4f58'); if (Math.abs(i) < 20) r(X + i, Y - 3 - d * .7, 1, Math.max(1, 1.5 * d), Math.abs(i) % 5 < 2 ? '#ffc98a' : '#8a7fa4'); }
    r(X - 2, Y - 13, 5, 12, '#a5664e'); r(X - 2, Y - 13, 2, 12, '#e8a468'); r(X - 3, Y - 4, 7, 2, '#c98258'); e(X + .5, Y - 15, 12, 3, '#8a5550'); e(X + .5, Y - 16, 12, 2, '#e8a468'); e(X + .5, Y - 16.5, 9, 1, '#ffd9a0'); r(X, Y - 21, 1, 5, '#ffe9c0'); for (const s of [-10, 11]) for (let j = 0; j < 11; j += 1) if (j % 3) r(X + s, Y - 14 + j, 1, 1, '#ffe9c0'); }

  // l'acquedotto: parte alto a sinistra e si allontana, due file di archi
  const AX = 178, alto = (i: number) => 26 + i * .69, basso = (i: number) => 242 - i * .29, h0 = basso(0) - alto(0), lung = (i: number) => (1 / (basso(i) - alto(i)) - 1 / h0) * 21000, passo = 37; 
  const aperto = (s: number, v: number, sotto: boolean) => { const q = ((s + 12) % passo + passo) % passo - passo / 2, m = Math.abs(q) / 12.5; if (m >= 1) return false; const a = sotto ? 0 : .565, z = sotto ? .335 : .765, g = sotto ? .1 : .1; return v > a && v < z + g * Math.sqrt(1 - m * m); };
  for (let i = 0; i < AX; i++) { const A = alto(i), B = basso(i), h = B - A, s = lung(i), rotto = i > 138 ? (i - 138) * .55 + caso(i >> 2) * 9 : (caso(Math.floor(s / 7)) > .7 ? h * .025 : 0) + caso(i >> 1) * 1.5;
    for (let j = Math.round(A + rotto); j < B; j++) { const v = (B - j) / h, so = v < .5;
      if (aperto(s, v, so)) { // dentro l'arco si vede la spalla lontana, in ombra; il resto è paesaggio
        if (!aperto(s + 7, v - .012, so)) r(i, j, 1, 1, concio(s * 3, v * 120, v > .3 && so || v > .72 ? '#6a3f52' : '#a05f55', i, j, 9, 7)); continue; }
      const orlo = aperto(s + 2.2, v, so) || aperto(s - 2.2, v, so) || aperto(s, v - .022, so);
      let p = concio(s, v * 130, orlo ? '#dd9a66' : scala(['#8a5258', '#b06f55', '#c98258'], 1 - Math.abs(v - .6) * 1.2 + (caso2(Math.floor(s / 9), Math.floor(v * 14)) - .5) * .4, i, j, 4), i, j, orlo ? 4 : 8, 6);
      if (v > .5 && v < .535) p = v > .525 ? '#ffc98a' : v > .512 ? '#d08c5c' : '#71434f'; if (j - A - rotto < 1.6) p = '#ffd692'; r(i, j, 1, 1, p); }
    if (i > 138 && i < 176 && i % 4 === 0) { const q = 2 + caso(i) * 3; e(i, B - 1, q, q * .6, '#8a5a50'); r(i - 1, B - 2 - q * .4, 2, 1, '#e6a468'); } }
  // edera che pende e cespugli ai piedi dei piloni
  for (let n = 0; n < 190; n++) { const g = n % 5, X = [8, 47, 84, 112, 150][g] + (caso(n) - .5) * [30, 24, 18, 14, 12][g], Y = alto(X) + 2 + caso(n + 50) ** 2 * [70, 46, 54, 30, 30][g]; if (X < 0) continue; const s = lung(X), v = (basso(X) - Y) / (basso(X) - alto(X)); if (aperto(s, v, v < .5)) continue; r(X - 1, Y, 4, 3, '#35492f'); r(X, Y, 2, 2, '#5c7a3c'); if (n % 2) r(X, Y, 1, 1, '#c8b858'); }
  for (let n = 0; n < 70; n++) { const X = caso(n + 11) * AX, k = 1 - X / 260, q = (2 + caso(n + 5) * 6) * k; const Y = basso(X) + 1; e(X, Y, q * 1.2, q * .8, '#2f4630'); e(X - q * .2, Y - q * .3, q * .8, q * .45, '#527040'); r(X - q * .4, Y - q * .7, 2, 1, '#c8b858'); }

  // il nibbio, con la coda a forbice, e due lontani
  const sagoma = (p: number[][], k: string, X: number, Y: number, z: number, g: number) => { const q = p.map(([u, v]) => [X + (u * Math.cos(g) - v * Math.sin(g)) * z, Y + (u * Math.sin(g) + v * Math.cos(g)) * z]), ys = q.map(t => t[1]); for (let j = Math.floor(Math.min(...ys)); j <= Math.max(...ys); j++) { const t: number[] = []; q.forEach(([a1, b1], n) => { const [a2, b2] = q[(n + 1) % q.length]; if ((b1 <= j + .5) !== (b2 <= j + .5)) t.push(a1 + (j + .5 - b1) / (b2 - b1) * (a2 - a1)); }); t.sort((m, n) => m - n); for (let n = 0; n + 1 < t.length; n += 2) r(t[n], j, Math.max(1, Math.round(t[n + 1] - t[n])), 1, k); } };
  const ala = (s: number) => [[0, -3], [s * 8, -7], [s * 15, -8], [s * 24, -4], [s * 31, 2], [s * 23, 0], [s * 21, 2], [s * 15, 0], [s * 8, 2], [0, 4]];
  const nibbio = (X: number, Y: number, z: number, g: number, k: string) => { sagoma([[-1.5, 5], [1.5, 5], [7, 19], [0, 13.5], [-7, 19]], z > .6 ? '#a8503c' : k, X, Y, z, g); for (const s of [-1, 1]) { sagoma(ala(s), k, X, Y, z, g); if (z > .6) { sagoma([[s * 16, -5], [s * 21, -3], [s * 20, -.5], [s * 15, -2]], '#f4d0a0', X, Y, z, g); sagoma([[s * 2, -4], [s * 8, -7], [s * 15, -8], [s * 15, -6.6], [s * 8, -5.4]], '#8a4a3c', X, Y, z, g); } } sagoma([[-2.4, -4], [-1.6, -8], [1.6, -8], [2.4, -4], [2, 7], [-2, 7]], z > .6 ? '#5a2f38' : k, X, Y, z, g); if (z > .6) sagoma([[-1.6, -6], [-1, -9], [1, -9], [1.6, -6]], '#f0d8b0', X, Y, z, g); };
  nibbio(214, 62, 1.05, -.3, '#3b2338'); nibbio(160, 96, .3, .3, '#6b3f62'); nibbio(302, 76, .26, -.2, '#6b3f62');

  // il Leone sulla sua roccia, in primo piano, con l'acqua che sgorga sotto la zampa
  { const s = .84, X = 264, Y = 181; e(X + 50, 262, 56, 10, '#2f4630'); for (let n = 0; n < 62; n++) { const t = caso(n), v = caso(n + 77), cx = X + 2 + t * 92, cy = Y + LEONE.h * s - 2 + v * 24, q = 6 + caso(n + 5) * 8; e(cx, cy + 1, q, q * .55, '#4f3548'); e(cx, cy, q - 1, q * .5, ['#a5704f', '#8d5c50', '#bd8458'][n % 3]); e(cx - q * .25, cy - q * .2, q * .5, q * .18, '#e6ac70'); }
    scolpisci((i, j, w, h, k) => { const t = tra((i - X) / 95); r(i, j, w, h, mescola(mescola(k, '#ffb05a', .19 * (1 - t)), '#4a255a', .31 * t)); }, X, Y, s);
    const ax = X + 11; for (let j = 0; j < 24; j++) { r(ax - 3 + Math.sin(j) * .6, Y + LEONE.h * s - 3 + j, 5, 1, '#9fc4dc'); r(ax - 2, Y + LEONE.h * s - 3 + j, 2, 1, j % 4 ? '#e4f4f8' : '#ffffff'); } e(ax, 262, 24, 6, '#5a4a62'); e(ax, 262, 21, 4.6, '#6a86ac'); for (const [i, j, w] of [[-13, 260, 9], [4, 263, 11], [-6, 265, 8], [-3, 259, 7]]) r(ax + i, j, w, 1, '#ffe0b0'); }

  // chi ha vinto: la bandiera piantata e due truppe
  { const X = 66, Y = 254; e(X, Y + 1, 12, 3, '#2f4630'); r(X - 1, Y - 92, 4, 93, K); r(X, Y - 91, 2, 91, '#a8683c'); r(X, Y - 91, 1, 91, '#e6ac70'); e(X + 1, Y - 94, 3, 3, K); e(X + 1, Y - 94, 2, 2, '#ffd23f');
    for (let i = 0; i < 46; i++) { const o = Math.sin(i * .2) * 3 * Math.min(1, i / 12), l = Math.cos(i * .2), y = Y - 88 + o, h = 32; r(X + 3 + i, y - 1, 1, h + 2, K); for (let j = 0; j < h; j++) r(X + 3 + i, y + j, 1, 1, tono(j / h + i / 46 < 1 ? a : b, l > .5 ? .14 : l < -.5 ? -.16 : 0)); } r(X + 49, Y - 88 + Math.sin(9.2) * 3, 1, 32, K);
  }
  // ombra calda negli angoli, a retino
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const d = Math.hypot((i - 180) / 180, (j - 135) / 135); if (d > 1.16 + caso2(i, j) * .2 && (i + j) % 2) { const n = px[j * W + i], q = (t: number, v: number) => ((n >> t & 255) * .75 + v * .25) | 0; px[j * W + i] = (255 << 24 | q(16, 38) << 16 | q(8, 26) << 8 | q(0, 43)) >>> 0; } }
  const figure = truppe.slice(0, 2).map((t, n) => { const d = disegno(t, a, b), w = d.width * 2, X = n ? 96 : 34, Y = n ? 262 : 260; e(X, Y - 1, w * .36, 3, '#2a3d2c'); return () => x.drawImage(d, Math.round(X - w / 2), Y - d.height * 2, w, d.height * 2); });
  x.putImageData(im, 0, 0); x.imageSmoothingEnabled = false; for (const f of figure) f();
  u = c.toDataURL(); memo.set(ch, u); return u;
}

/** La finestra con la cartolina: arriva la prima volta che si prendono le Rovine, una volta a partita. */
export async function spedisciCartolina(io: number, turno: number): Promise<void> {
  const c = CONTRADE[io].colori; suona('vinta');
  await finestra(`<h2>${tr`Le Rovine sono tue!`}</h2><figure class="cartolina"><img src="${cartolina(...c)}" width="360" height="270" alt="${tr`Le Rovine di Monterano al tramonto, con la bandiera della tua contrada`}"><span class="bollo">${stemma(...c, 30)}</span><figcaption>${tr`Saluti da Monterano`}<small>${tr`turno ${turno}`}</small></figcaption></figure><p>${tr`I turisti pagano il biglietto: ${REGOLE.renditaRovine} € a turno. E adesso il Leone ruggisce per la tua contrada.`}</p><button class="si" data-r="ok">${tr`Avanti`}</button>`, 'centro');
}
