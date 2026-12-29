import { REGOLE, UNITA, type UnitaId } from './dati.ts';
export interface Unita { id: number; t: UnitaId; h: number; ferma: number; mossa: boolean; scade?: number; /** gradini di trincea, 0-3 */ trincea?: number }
export type Ordine = 'carica' | 'tieni' | 'ritirata';
export interface Opzioni {
  attA?: number; attD?: number; ordine?: Ordine; ruggitoA?: boolean; ruggitoD?: boolean; corsa?: boolean; birra?: boolean; /** Si combatte in una terra selvaggia. */ bosco?: boolean;
}
/** danno è esatto, con i decimali: chi lo mostra lo arrotonda solo nella scritta, se no la vita sullo schermo non torna con quella vera. */
export interface Colpo { da: number; a: number; danno: number }
export interface Esito { a: Unita[]; d: Unita[]; vinta: boolean; ritirata: boolean; round: { colpi: Colpo[]; prima?: boolean }[] }
/** Tira da lontano: attaccando resta a casa sua. */
export const tira = (u: { t: UnitaId }) => !!UNITA[u.t].distanza;
export type Caso = () => number;
export const posti = (l: { t: UnitaId }[]) => l.reduce((n, u) => n + UNITA[u.t].posti, 0);

function colpisci(P: Unita[], Q: Unita[], m: number, r: number, dan: Map<number, number>, rnd: Caso, o: Opzioni, out: Colpo[] | null, difende = false) {
  if (!Q.length) return;
  const spore = Q.some(u => u.t === 'porcino'), canto = P.some(u => u.t === 'zampa');
  for (const u of P) {
    const U = UNITA[u.t], tiri = u.t === 'supercastagnaro' || u.t === 'bernini' || (u.t === 'bigonzo' && o.corsa) ? 2 : 1;
    for (let k = 0; k < tiri; k++) {
      const amici = o.birra && u.t === 'festaiolo' && P.length > 1 && rnd() < .1;
      const L = amici ? P.filter(x => x !== u) : Q, q = L[rnd() * L.length | 0], V = UNITA[q.t];
      let x = U.attacco * m * (.8 + .4 * rnd());
      if (U.dado) x = (U.dado[0] + (U.dado[1] - U.dado[0]) * rnd()) * m;
      if (canto && u.t !== 'zampa') x *= REGOLE.canto;
      if (u.t === 'verolano' && o.bosco) x *= REGOLE.boscoVerolano;
      if (U.batte === q.t || (u.t === 'supercastagnaro' && q.t === 'contadino')) x *= 2;
      if (u.t === 'carro' && r === 0) x *= 2.5;
      if (u.t === 'orso' && u.h < U.vita / 2) x *= 1.6;
      if (u.t === 'aquila' && r < 2) x *= 1.5;
      if (u.t === 'spruzzatore' && V.distanza) x *= 2;
      if (u.t === 'aquila' && V.distanza) x *= REGOLE.aquilaTiro;
      if (r < 0) x *= REGOLE.colpoLillo; // la balestra di Lillo, prima della battaglia
      if (q.t === 'spruzzatore' && U.distanza) x *= .5;
      if (difende && !amici && q.trincea) x /= 1 + REGOLE.trinceaPasso * q.trincea;
      if (q.t === 'bigonzo' && (U.distanza || r < 0)) x *= 1 - REGOLE.scudoBigonzo;
      if (q.t === 'bernini' && (U.distanza || r < 0)) x *= REGOLE.pietra;
      if (q.t === 'aquila' && (U.distanza || r < 0)) x *= 1 - REGOLE.scudoAquila;
      if (q.t === 'umbertino' && rnd() < .5) x = 0;
      if (spore && rnd() < .25) x = 0;
      dan.set(q.id, (dan.get(q.id) || 0) + x); out?.push({ da: u.id, a: q.id, danno: x });
    }
  }
}
const applica = (l: Unita[], d: Map<number, number>) => { for (const u of l) u.h -= d.get(u.id) || 0; return l.filter(u => u.h > 0); };

/** Risolve una battaglia. Le liste passate non vengono modificate. */
export function battaglia(att: Unita[], dif: Unita[], rnd: Caso, o: Opzioni = {}, registra = false): Esito {
  let a = att.map(u => ({ ...u })), d = dif.map(u => ({ ...u })); const round: Esito['round'] = [];
  const mA = o.attA ?? 1, mD = (o.attD ?? 1) * (o.ordine === 'tieni' ? .88 : 1);
  // chi tira resta a casa e spara per primo; risponde solo chi tira tra i difensori. Poi entra la mischia.
  const vuoto = () => new Map<number, number>(); let casa = a.filter(tira); a = a.filter(u => !tira(u)); const calmo = { ...o, birra: false };
  const cantoA = a.some(u => u.t === 'zampa') ? REGOLE.canto : 1, cantoD = d.some(u => u.t === 'zampa') ? REGOLE.canto : 1; // si canta anche per chi tira
  for (let r = 0; r < REGOLE.scariche && casa.length && d.length; r++) { const da = vuoto(), dd = vuoto(), c: Colpo[] | null = registra ? [] : null; colpisci(casa, d, mA * cantoA, 1, dd, rnd, calmo, c, true); colpisci(d.filter(tira), casa, mD * cantoD, 1, da, rnd, calmo, c); casa = applica(casa, da); d = applica(d, dd); if (c) round.push({ colpi: c, prima: true }); }
  if (!a.length || !d.length) return { a: [...casa, ...a], d, vinta: a.length > 0 && !d.length, ritirata: false, round };
  const pa = posti(a);
  const la = a.filter(u => u.t === 'lillo'), ld = d.filter(u => u.t === 'lillo');
  if (la.length || ld.length) {
    const da = new Map<number, number>(), dd = new Map<number, number>(), c: Colpo[] | null = registra ? [] : null;
    colpisci(la, d, mA * cantoA, -1, dd, rnd, o, c, true); colpisci(ld, a, mD * cantoD, -1, da, rnd, o, c); a = applica(a, da); d = applica(d, dd); if (c) round.push({ colpi: c, prima: true });
  }
  let rit = false;
  for (let r = 0; r < 60 && a.length && d.length; r++) {
    const da = new Map<number, number>(), dd = new Map<number, number>(), c: Colpo[] | null = registra ? [] : null;
    const zittoD = r === 0 && (o.ruggitoA || a.some(u => u.t === 'leone')), zittoA = r === 0 && (o.ruggitoD || d.some(u => u.t === 'leone'));
    if (!zittoA) colpisci(a, d, mA * (r === 0 && o.ordine === 'carica' ? 1.5 : 1), r, dd, rnd, o, c, true);
    if (!zittoD) colpisci(d, a, mD, r, da, rnd, o, c);
    // con la birra un colpo può finire sugli amici: ogni mappa vale per entrambi i lati
    for (const [k, v] of [...dd]) if (a.some(u => u.id === k)) { da.set(k, (da.get(k) || 0) + v); dd.delete(k); }
    for (const [k, v] of [...da]) if (d.some(u => u.id === k)) { dd.set(k, (dd.get(k) || 0) + v); da.delete(k); }
    a = applica(a, da); d = applica(d, dd); if (c) round.push({ colpi: c });
    if (o.ordine === 'ritirata' && a.length && d.length && posti(a) <= pa / 2) { rit = true; break; }
  }
  return { a: [...casa, ...a], d, vinta: a.length > 0 && !d.length, ritirata: rit, round };
}
/** La vita di ognuno dopo ogni round, rifatta dai colpi registrati: è quello che si vede nell'animazione. */
export function dopoRound(vita: Map<number, number>, colpi: Colpo[]): Map<number, number> {
  const s = new Map<number, number>(); for (const c of colpi) s.set(c.a, (s.get(c.a) || 0) + c.danno); for (const [id, d] of s) { const h = vita.get(id)! - d; vita.set(id, h < 1e-9 ? 0 : h); } return s;
}
export function probabilita(a: Unita[], d: Unita[], rnd: Caso, o: Opzioni, n = 200): number {
  if (!d.length) return 1; let w = 0; for (let i = 0; i < n; i++) if (battaglia(a, d, rnd, o).vinta) w++; return w / n;
}
