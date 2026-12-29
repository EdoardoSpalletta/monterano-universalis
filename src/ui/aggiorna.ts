// Aggiornamenti dentro l'app Android. Il gioco nuovo sta nel ramo "aggiornamenti" del repository, scritto da GitHub a ogni rilascio.
import { Capacitor } from '@capacitor/core'; import { CapacitorUpdater, type BundleInfo } from '@capgo/capacitor-updater';
import { tr } from '../lingue/testi.ts'; import { BUILD, REPO } from '../versione.ts';
const BASE = `https://raw.githubusercontent.com/${REPO}/aggiornamenti`, APK = `https://github.com/${REPO}/releases/latest/download/monterano-universalis.apk`;
export interface Novità { build: number; versione: string; nativa: number; www: string; sha256: string }
/** Che cosa fare con quello che c'è in rete: niente, scaricare il gioco nuovo, o chiedere di installare un nuovo APK. */
export function decidi(v: Novità, build: number, nativa: number): 'niente' | 'gioco' | 'apk' {
  if (!(Number(v?.build) > build) || !/^www-\d+\.zip$/.test(v.www) || !/^[0-9a-f]{64}$/.test(v.sha256)) return 'niente'; return Number(v.nativa) > nativa ? 'apk' : 'gioco';
}
let ultima = 0, scaricata = 0, pronta: BundleInfo | null = null;
interface Schermo { libero: () => boolean; stato: (t: string) => void; apk: (versione: string, url: string) => void }
async function cerca(s: Schermo) {
  if (Date.now() - ultima < 10 * 60e3) return; ultima = Date.now();
  try {
    const r = await fetch(`${BASE}/versione.json?t=${Date.now()}`, { cache: 'no-store' }); if (!r.ok) return; const v = (await r.json()) as Novità;
    const { native } = await CapacitorUpdater.current(), che = decidi(v, Math.max(BUILD, scaricata), parseInt(native, 10) || 1); if (che === 'niente') return;
    if (che === 'apk') return s.apk(v.versione, APK);
    s.stato(tr`Scarico la ${v.versione}…`); const b = await CapacitorUpdater.download({ url: `${BASE}/${v.www}`, version: v.versione, checksum: v.sha256 }); scaricata = v.build;
    // si cambia versione solo dal menu. Niente CapacitorUpdater.next: ricarica la pagina appena l'app va in secondo piano, e chi ospita perderebbe la stanza
    pronta = b; if (!s.libero()) s.stato(tr`La ${v.versione} parte quando torni al menu`); await cambia(s);
  } catch { s.stato(''); /* senza rete si gioca con la versione che c'è; si riprova più tardi */ }
}
async function cambia(s: Schermo) { if (!pronta || !s.libero()) return; const b = pronta; pronta = null; await CapacitorUpdater.set(b).catch(() => s.stato('')); }
/** Da chiamare quando il gioco è partito bene: senza questa conferma l'app torna da sola alla versione precedente. */
export async function avviaAggiornamenti(s: Schermo) {
  if (!Capacitor.isNativePlatform()) return; await CapacitorUpdater.notifyAppReady().catch(() => {}); void cerca(s); setInterval(() => void cambia(s), 3000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) void cerca(s); });
}
