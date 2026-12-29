// Traduzioni. L'italiano è la chiave: tr`Turno ${n}` cerca "Turno {0}" nel dizionario della lingua scelta.
// Per aggiungere una lingua: un file come en.ts, una riga in LINGUE e una in DIZIONARI. "npm test" dice che cosa manca.
import { CONTRADE, UNITA } from '../core/dati.ts';
import { EVENTI } from '../core/eventi.ts';
import { EN } from './en.ts';
export type Lingua = 'it' | 'en'; export const LINGUE: Lingua[] = ['it', 'en'];
export const DIZIONARI: Record<Lingua, Record<string, string> | null> = { it: null, en: EN };
let attuale: Lingua = 'it'; export const lingua = () => attuale; export const mancanti = new Set<string>();
const metti = (s: string, a: unknown[]) => s.replace(/\{(\d+)\}/g, (_, i) => String(a[+i]));
function cerca(k: string, a: unknown[]): string {
  const d = DIZIONARI[attuale]; if (!d || !k) return metti(k, a); if (d[k] !== undefined) return metti(d[k], a);
  if (!a.length) { const n: string[] = [], m = k.replace(/\d+/g, x => '{' + (n.push(x) - 1) + '}'); if (d[m] !== undefined) return metti(d[m], n); } // i numeri nelle descrizioni non fanno parte della chiave
  mancanti.add(k); return metti(k, a);
}
export const tr = (s: TemplateStringsArray | string, ...a: unknown[]) => cerca(typeof s === 'string' ? s : s.reduce((x, y, i) => x + (i ? '{' + (i - 1) + '}' : '') + y, ''), a);
// Nomi e descrizioni di unità, contrade ed eventi: si traducono sul posto, partendo sempre dall'originale italiano.
type Campi = Record<string, unknown>; const originali = new Map<Campi, Campi>();
const traduci = (o: object, campi: string[]) => { const x = o as Campi; let p = originali.get(x); if (!p) originali.set(x, (p = Object.fromEntries(campi.map(c => [c, x[c]])))); for (const c of campi) x[c] = tr(p[c] as string); };
export function traduciDati() {
  for (const u of Object.values(UNITA)) traduci(u, ['nome', 'nota']); for (const c of CONTRADE) traduci(c, ['sagra', 'bonus', 'effettoSagra']); for (const e of Object.values(EVENTI)) { traduci(e, ['nome', 'testo']); for (const s of e.scelte ?? []) traduci(s, ['testo']); }
}
export function scegliLingua(l: Lingua) { attuale = l; if (typeof document !== 'undefined') document.documentElement.lang = l; traduciDati(); }
