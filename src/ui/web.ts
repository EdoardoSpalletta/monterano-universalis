// Versione per browser, iPhone e computer: si installa, funziona senza rete e si aggiorna da sola.
import { Capacitor } from '@capacitor/core';
/** libero: vero se si è nel menu, quando ricaricare non dà fastidio. */
export function avviaWeb(libero: () => boolean) {
  if (Capacitor.isNativePlatform() || !('serviceWorker' in navigator) || !location.protocol.startsWith('http')) return;
  const c = navigator.serviceWorker; let prima = !!c.controller, nuova = false; const applica = () => { if (nuova && libero()) location.reload(); };
  c.addEventListener('controllerchange', () => { if (prima) { nuova = true; applica(); } prima = true; });
  c.register('sw.js').then(r => document.addEventListener('visibilitychange', () => { if (document.hidden) return; applica(); void r.update().catch(() => {}); })).catch(() => { /* dove non è permesso si gioca lo stesso */ });
}
/** Il tasto indietro del telefono, chiamato da MainActivity. Chiude quello che è aperto; falso se non c'è niente da chiudere, e allora l'app va in secondo piano senza perdere la partita. */
export function tastoIndietro() {
  (window as { indietro?: () => boolean }).indietro = () => {
    const $ = (q: string) => document.querySelector<HTMLElement>(q);
    if (!$('#velo')!.hidden) { $('#modale [data-r="no"], #modale [data-r="0"], #modale.manuale [data-r="ok"]')?.click(); return true; } // le finestre senza uscita, come una battaglia, restano lì
    if (!$('#titolo')!.hidden && $('#indietro')) { $('#indietro')!.click(); return true; }
    const c = $('#gioco')!.hidden ? null : $('#chiudi') ?? $('#maestro:not([hidden]) button'); c?.click(); return !!c;
  };
}
/** Da tastiera: Invio conferma, Esc torna indietro, frecce spostano la mappa, + e - ingrandiscono, F finisce il turno, C va a casa, M apre il manuale. */
export function tastiera(mappa: () => { sposta: (x: number, y: number) => void } | undefined) {
  const $ = (q: string) => document.querySelector<HTMLElement>(q), premi = (q: string) => $(q)?.click();
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key.toLowerCase();
    if (!$('#velo')!.hidden) { if ($('#modale .piedi')) return; if (k === 'escape') premi('#modale [data-r="no"], #modale [data-r="0"], #modale.manuale [data-r="ok"]'); else if (k === 'enter' && !(document.activeElement as HTMLElement)?.closest('#modale [data-cap], #modale [data-o], #modale [data-d]')) { e.preventDefault(); ($('#modale button.si') ?? $('#modale [data-r]'))?.click(); } return; }
    if (k === 'escape' && !$('#titolo')!.hidden) { premi('#indietro'); return; }
    if ($('#gioco')!.hidden || e.repeat && !k.startsWith('arrow')) return; const p = 70, f: Record<string, [number, number]> = { arrowleft: [p, 0], arrowright: [-p, 0], arrowup: [0, p], arrowdown: [0, -p] };
    if (f[k]) { e.preventDefault(); mappa()?.sposta(...f[k]); } else if (k === '+' || k === '=') premi('#piu'); else if (k === '-') premi('#meno'); else if (k === 'f') premi('#fine'); else if (k === 'c') premi('#casa'); else if (k === 'm') premi('#aiuto'); else if (k === 'n') premi('#notizie'); else if (k === 'escape') premi('#chiudi');
  });
}
