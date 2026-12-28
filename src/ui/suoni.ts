let ctx: AudioContext | null = null; export let muto = false; try { muto = localStorage.getItem('mu-muto') === '1'; } catch { /* memoria non disponibile */ }
export function cambiaMuto() { muto = !muto; try { localStorage.setItem('mu-muto', muto ? '1' : '0'); } catch { /* idem */ } }
function n(f: number, t: number, d: number, tipo: OscillatorType = 'triangle', v = .12) {
  if (!ctx) return; const o = ctx.createOscillator(), g = ctx.createGain(), q = ctx.currentTime + t; o.type = tipo; o.frequency.value = f; g.gain.setValueAtTime(v, q); g.gain.exponentialRampToValueAtTime(.001, q + d); o.connect(g).connect(ctx.destination); o.start(q); o.stop(q + d);
}
const S = {
  tocco: () => n(520, 0, .06), soldi: () => { n(880, 0, .08); n(1175, .07, .14); }, botta: () => n(130 + Math.random() * 60, 0, .09, 'square', .06), no: () => n(170, 0, .16, 'sawtooth', .05),
  vinta: () => [523, 659, 784, 1047].forEach((f, i) => n(f, i * .1, .22, 'square', .06)), persa: () => [392, 349, 294, 220].forEach((f, i) => n(f, i * .14, .24, 'triangle', .1)), banda: () => [392, 392, 523, 523, 659, 523, 784].forEach((f, i) => n(f, i * .13, .17, 'sawtooth', .045)), passo: () => n(200, 0, .04, 'square', .05),
};
export function suona(s: keyof typeof S) { if (muto) return; try { ctx ??= new AudioContext(); if (ctx.state === 'suspended') void ctx.resume(); S[s](); } catch { /* senza audio si gioca lo stesso */ } }
