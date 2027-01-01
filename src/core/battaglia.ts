import { REGOLE, UNITA, type UnitaId } from './dati.ts'; import { CANTINA } from './cantina.ts';
export interface Unita { id: number; t: UnitaId; h: number; ferma: number; mossa: boolean; /** Perché salta un turno: è entrata in una terra selvaggia, ha i postumi o ha respirato le spore. */ riposo?: 'selva' | 'postumi' | 'spore' | 'vecchina'; /** Turno della Corsa in cui un Bigonzo ha già fatto la prima delle sue due mosse. */ bis?: number; /** Bigonzo corazzato. */ corazza?: boolean; /** Turno in cui ha già attaccato: col Bigonzo aerodinamico il secondo passo è solo in casa. */ att?: number; /** gradini di trincea, 0-3 */ trincea?: number; /** 1 per le truppe base esperte e per il Bigonzo coi portatori forestieri. */ liv?: number; /** battaglie sopravvissute, solo per le truppe base */ esp?: number }
export const grado = (u: { t: UnitaId; liv?: number }) => 1 + (u.liv ?? 0) * (u.t === 'bigonzo' ? REGOLE.gradoBigonzo : REGOLE.grado);
/** Vita massima di questa truppa, gradi compresi. */
export const vitaDi = (u: { t: UnitaId; liv?: number; corazza?: boolean }) => Math.round(UNITA[u.t].vita * grado(u) * (u.corazza ? 1 + CANTINA.corazza : 1));
/** Danni e cure sono sempre numeri interi, almeno 1: quello che si legge è quello che succede. */
export const intero = (x: number) => (x > 0 ? Math.max(1, Math.round(x)) : 0);
export type Ordine = 'carica' | 'tieni' | 'ritirata';
export interface Opzioni {
  /** Migliorie di chi attacca e di chi difende: le comuni, più la propria col nome della contrada. */ mA?: string[]; mD?: string[]; attA?: number; attD?: number; ordine?: Ordine; ruggitoA?: boolean; ruggitoD?: boolean; corsa?: boolean; birra?: boolean; /** Si combatte in una terra selvaggia. */ bosco?: boolean;
}
/** danno è un numero intero. */
export interface Colpo { da: number; a: number; danno: number }
export interface Esito { a: Unita[]; d: Unita[]; vinta: boolean; ritirata: boolean; round: { colpi: Colpo[]; prima?: boolean }[] }
/** Tira da lontano: attaccando resta a casa sua. */
export const tira = (u: { t: UnitaId }) => !!UNITA[u.t].distanza;
/** Il Trattore apre la strada, ma ci vuole qualcuno che entri: da solo, o con chi tira e basta, non attacca. */
export const trattoreSolo = (l: { t: UnitaId }[]) => l.some(u => u.t === 'trattore') && !l.some(u => u.t !== 'trattore' && u.t !== 'oste' && !tira(u));
export type Caso = () => number;
export const posti = (l: { t: UnitaId }[]) => l.reduce((n, u) => n + UNITA[u.t].posti, 0);

/** A chi tira u: a caso, ma più volentieri a chi soffre di più i suoi colpi. L'Oste sta in seconda fila finché c'è qualcun altro in piedi. */
function bersaglio(u: Unita, Q: Unita[], rnd: Caso): Unita {
  const U = UNITA[u.t], altri = Q.some(q => q.t !== 'oste'), w = Q.map(q => (U.batte === q.t || (u.t === 'supercastagnaro' && q.t === 'contadino') || ((u.t === 'spruzzatore' || u.t === 'aquila') && UNITA[q.t].distanza) ? REGOLE.mira : 1) * (q.t === 'oste' && altri ? REGOLE.retrovia : 1));
  let k = rnd() * w.reduce((a, b) => a + b, 0); for (let i = 0; i < Q.length; i++) if ((k -= w[i]) < 0) return Q[i]; return Q[Q.length - 1];
}
function colpisci(P: Unita[], Q: Unita[], m: number, r: number, dan: Map<number, number>, rnd: Caso, o: Opzioni, out: Colpo[] | null, difende = false, lontano = false) {
  if (!Q.length) return;
  const mie = difende ? o.mA : o.mD, sue = difende ? o.mD : o.mA; // chi colpisce un difensore è chi attacca
  const spore = Q.some(u => u.t === 'porcino'), canto = P.some(u => u.t === 'zampa');
  for (const u of P) {
    const U = UNITA[u.t], tiri = u.t === 'supercastagnaro' || u.t === 'bernini' || (u.t === 'bigonzo' && o.corsa) ? 2 : 1;
    for (let k = 0; k < tiri; k++) {
      const amici = o.birra && u.t === 'festaiolo' && P.length > 1 && rnd() < .1;
      const L = P.filter(x => x !== u), q = amici ? L[rnd() * L.length | 0] : bersaglio(u, Q, rnd), V = UNITA[q.t];
      let x = U.attacco * m * (.8 + .4 * rnd());
      if (mie) { if (lontano && u.t === 'festaiolo' && mie.includes('b66')) x *= 1 + CANTINA.b66; if (u.t === 'contadino' && mie.includes('forconi')) x *= 1 + CANTINA.forconi; }
      if (sue && q.t === 'contadino' && U.distanza && sue.includes('montevirginio')) x *= 1 - CANTINA.scorza;
      if (U.dado) x = (U.dado[0] + (U.dado[1] - U.dado[0]) * rnd()) * m;
      x *= grado(u);
      if (canto && u.t !== 'zampa') x *= REGOLE.canto;
      if (u.t === 'verolano' && o.bosco) x *= REGOLE.boscoVerolano;
      if (U.batte === q.t || (u.t === 'supercastagnaro' && q.t === 'contadino')) x *= 2;
      if (u.t === 'carro' && r === 0) x *= 2.5;
      if (u.t === 'orso' && u.h < vitaDi(u) / 2) x *= 1.6;
      if (u.t === 'aquila' && r < 2) x *= 1.5;
      if (u.t === 'spruzzatore' && V.distanza) x *= 2;
      if (u.t === 'aquila' && V.distanza) x *= REGOLE.aquilaTiro;
      if (r < 0) x *= REGOLE.colpoLillo; // la balestra di Lillo, prima della battaglia
      if (q.t === 'spruzzatore' && U.distanza) x *= .5;
      if (u.t === 'piccione' && !difende) x *= CANTINA.piccioneDifesa;
      if (u.t === 'trattore') x *= !difende ? REGOLE.trattoreDifesa : q.trincea || q.t === 'torretta' || q.t === 'castello' ? REGOLE.trattoreMuro : 1;
      if (q.t === 'trattore' && difende) x *= REGOLE.trattoreFragile;
      if (difende && !amici && q.trincea && u.t !== 'trattore') x /= 1 + REGOLE.trinceaPasso * q.trincea;
      if (q.t === 'bigonzo' && (U.distanza || r < 0)) x *= 1 - REGOLE.scudoBigonzo;
      if (q.t === 'bernini' && (U.distanza || r < 0)) x *= REGOLE.pietra;
      if (q.t === 'aquila' && (U.distanza || r < 0)) x *= 1 - REGOLE.scudoAquila;
      if (q.t === 'umbertino' && rnd() < .5) x = 0;
      if (spore && rnd() < .25) x = 0;
      x = intero(x); dan.set(q.id, (dan.get(q.id) || 0) + x); out?.push({ da: u.id, a: q.id, danno: x });
      if (lontano && mie && u.t === 'festaiolo' && Q.length > 1 && mie.includes('castagno')) { const l = Q.filter(z => z !== q), z = l[rnd() * l.length | 0], y = intero(x * CANTINA.schegge); dan.set(z.id, (dan.get(z.id) || 0) + y); out?.push({ da: u.id, a: z.id, danno: y }); }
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
  for (let r = 0; r < REGOLE.scariche && casa.length && d.length; r++) { const da = vuoto(), dd = vuoto(), c: Colpo[] | null = registra ? [] : null; colpisci(casa, d, mA * cantoA, 1, dd, rnd, calmo, c, true, true); colpisci(d.filter(tira), casa, mD * cantoD, 1, da, rnd, calmo, c, false, true); casa = applica(casa, da); d = applica(d, dd); if (c) round.push({ colpi: c, prima: true }); }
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
    const zittoD = r === 0 && (o.ruggitoA || a.some(u => u.t === 'leone')) || r > 0 && r < CANTINA.ruggito && !!o.mA?.includes('carraiola') && a.some(u => u.t === 'leone'), zittoA = r === 0 && (o.ruggitoD || d.some(u => u.t === 'leone')) || r > 0 && r < CANTINA.ruggito && !!o.mD?.includes('carraiola') && d.some(u => u.t === 'leone');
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
