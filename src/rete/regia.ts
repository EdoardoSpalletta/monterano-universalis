// La partita insieme, vista da chi ospita: tiene lo stato vero, dà il turno, raccoglie le risposte. Niente schermo: si prova da riga di comando.
import { CONTRADE, REGOLE, TERRITORI, type UnitaId } from '../core/dati.ts';
import { bigonzo, chiudiAsta, chiudiTurno, classifica, corri, giorno, iniziaGiocatore, iniziaTurno, nota, nuovaPartita, tempoComputer, type Difficolta, type Modo, type Mossa, type Partita, type Tiro } from '../core/gioco.ts';
import { EVENTI, rispondi } from '../core/eventi.ts'; import { offertaIA, turnoIA } from '../core/ia.ts'; import { tr } from '../lingue/testi.ts';

export interface Posto { id: string; nome: string; p: number; qui: boolean }
export interface Stanza { posti: Posto[]; modo: Modo; diff: Difficolta; ospite: string; ripresa: boolean }
export interface Partenza { incasso: number; sagra: number; tiro: Tiro | null }
export interface Sfida { c: number[]; tempi: number[]; v: number }
/** Da chi ospita a chi gioca. */
export type Avviso =
  | { k: 'sala'; s: Stanza } | { k: 'no'; perche: 'versione' | 'piena' | 'iniziata'; v?: string } | { k: 'posti'; posti: Posto[] }
  | { k: 'via'; g: Partita; posti: Posto[] } | { k: 'turno'; g: Partita } | { k: 'stato'; g: Partita }
  | { k: 'chiedi'; n: number; cosa: 'asta'; t: UnitaId; g: Partita } | { k: 'chiedi'; n: number; cosa: 'scelta'; g: Partita } | { k: 'esito'; x: string; g: Partita } | { k: 'chiedi'; n: number; cosa: 'corsa'; r: number; tempo: number; g: Partita }
  | { k: 'asta'; t: UnitaId; o: number[]; v: number; g: Partita } | { k: 'corsa'; sfide: Sfida[]; g: Partita }
  | { k: 'tocca'; p: number; r: Partenza | null; computer?: boolean; g: Partita } | { k: 'mossa'; p: number; m: Mossa; g: Partita }
  | { k: 'provaccia'; g: Partita } | { k: 'fine'; g: Partita };
/** Da chi gioca a chi ospita. */
export type Risposta =
  | { k: 'ciao'; nome: string; v: string } | { k: 'contrada'; p: number } | { k: 'regole'; modo: Modo; diff: Difficolta } | { k: 'comincia' } | { k: 'computer' }
  | { k: 'risposta'; n: number; v: number } | { k: 'stato'; g: Partita } | { k: 'mossa'; m: Mossa; g: Partita } | { k: 'passo'; g: Partita };
export interface Salvata { v: 1; g: Partita; ordine: number[]; i: number; posti: Posto[] }

export interface Mondo {
  /** a = null: a tutti. */ manda: (a: string | null, m: Avviso) => void;
  caccia: (id: string) => void; salva: (s: Salvata | null) => void; cambia?: (s: Stanza) => void;
  /** Quanto si aspetta chi è caduto prima di far giocare il computer, e chi non risponde a un'asta. */ attesa?: number; pazienza?: number;
}
export class Regia {
  stanza: Stanza; g: Partita | null = null; private ordine: number[] = []; private i = 0; private n = 0; private avviata = false; private finita = false;
  private turno: { p: number; fine: (computer: boolean) => void; r: Partenza } | null = null; private orologio: ReturnType<typeof setTimeout> | undefined;
  private domande = new Map<number, { p: number; fatta: (v: number | null) => void }>();
  constructor(private w: Mondo, ospite: string, private versione: string, private ripresa: Salvata | null = null) {
    this.stanza = { posti: ripresa ? ripresa.posti.map(x => ({ ...x, qui: false })) : [], modo: ripresa?.g.modo ?? 'palio', diff: ripresa?.g.diff ?? 'normale', ospite, ripresa: !!ripresa };
  }
  private di(id: string) { return this.stanza.posti.find(x => x.id === id); }
  private chi(p: number) { return this.stanza.posti.find(x => x.p === p); }
  private tutti(m: Avviso, tranne?: string) { for (const x of this.stanza.posti) if (x.qui && x.id !== tranne) this.w.manda(x.id, m); }
  private sala() { if (!this.avviata) this.tutti({ k: 'sala', s: this.stanza }); else this.tutti({ k: 'posti', posti: this.stanza.posti }); this.w.cambia?.(this.stanza); }
  chiudi() { this.finita = true; clearTimeout(this.orologio); }

  esce(id: string) {
    const x = this.di(id); if (!x) return; x.qui = false;
    if (!this.avviata && !this.ripresa) this.stanza.posti = this.stanza.posti.filter(y => y !== x);
    for (const d of [...this.domande.values()]) if (d.p === x.p) d.fatta(null);
    if (this.turno?.p === x.p) { clearTimeout(this.orologio); this.orologio = setTimeout(() => this.turno?.p === x.p && this.turno.fine(true), this.w.attesa ?? 60e3); }
    this.sala();
  }
  ricevi(id: string, m: Risposta) {
    const x = this.di(id);
    if (m.k === 'ciao') { this.saluta(id, m.nome, m.v); return; } if (!x) return;
    if (m.k === 'contrada') { if (!this.avviata && !this.ripresa && CONTRADE[m.p] && !this.chi(m.p)) { x.p = m.p; this.sala(); } return; }
    if (id === this.stanza.ospite) {
      if (m.k === 'regole') { if (!this.avviata && !this.ripresa) { this.stanza.modo = m.modo; this.stanza.diff = m.diff; this.sala(); } return; }
      if (m.k === 'comincia') { if (!this.avviata) void this.comincia(); return; } if (m.k === 'computer') { this.turno?.fine(true); return; }
    }
    if (m.k === 'risposta') { const d = this.domande.get(m.n); if (d?.p === x.p) d.fatta(Number(m.v) || 0); return; }
    // le mosse valgono solo da chi ha il turno
    if (this.turno?.p !== x.p) return; if (m.k === 'stato' || m.k === 'mossa' || m.k === 'passo') { this.prendi(m.g); if (m.k === 'mossa') this.tutti({ k: 'mossa', p: x.p, m: m.m, g: this.g! }, id); else if (m.k === 'stato') this.tutti({ k: 'stato', g: this.g! }, id); else this.turno.fine(false); }
  }
  private prendi(g: Partita) { g.io = -1; g.umani = this.stanza.posti.map(x => x.p); this.g = g; }
  private saluta(id: string, nome: string, v: string) {
    nome = String(nome || '').trim().slice(0, 14) || '?'; const no = (perche: 'versione' | 'piena' | 'iniziata') => { this.w.manda(id, { k: 'no', perche, v: this.versione }); };
    if (v !== this.versione) return no('versione'); let x = this.di(id);
    // chi torna da un altro telefono o ha perso la memoria del browser riprende il suo posto con lo stesso nome
    if (!x && (this.avviata || this.ripresa)) { x = this.stanza.posti.find(y => !y.qui && y.nome.toLowerCase() === nome.toLowerCase()) ?? (this.avviata ? undefined : this.stanza.posti.find(y => !y.qui && y.id !== this.stanza.ospite)); if (!x) return no('iniziata'); x.id = id; x.nome = nome; }
    if (!x) { const p = CONTRADE.findIndex((_, k) => !this.chi(k)); if (p < 0) return no('piena'); x = { id, nome, p, qui: true }; this.stanza.posti.push(x); }
    x.qui = true; if (!this.avviata) x.nome = nome; this.sala();
    if (this.avviata && this.g) { this.w.manda(id, { k: 'via', g: this.g, posti: this.stanza.posti }); if (this.turno) { if (this.turno.p === x.p) clearTimeout(this.orologio); this.w.manda(id, { k: 'tocca', p: this.turno.p, r: null, g: this.g }); } }
  }

  private async chiedi(l: number[], f: (p: number) => { cosa: 'scelta' } | { cosa: 'asta'; t: UnitaId } | { cosa: 'corsa'; r: number; tempo: number }): Promise<Map<number, number>> {
    const r = new Map<number, number>(); await Promise.all(l.map(p => { const x = this.chi(p); if (!x?.qui) return; const n = ++this.n; return new Promise<void>(ok => {
      const t = setTimeout(() => fatta(null), this.w.pazienza ?? 9e4), fatta = (v: number | null) => { clearTimeout(t); this.domande.delete(n); if (v !== null) r.set(p, v); ok(); };
      this.domande.set(n, { p, fatta }); this.w.manda(x.id, { k: 'chiedi', n, g: this.g!, ...f(p) } as Avviso);
    }); })); return r;
  }
  private umani() { return this.stanza.posti.map(x => x.p).filter(p => !this.g!.gioc[p].fuori); }
  async comincia() {
    if (!this.stanza.posti.length) return; this.avviata = true; const R = this.ripresa;
    if (R) { this.g = R.g; this.ordine = R.ordine; this.i = R.i; } else this.g = nuovaPartita(-1, this.stanza.diff, (Math.random() * 2 ** 31) | 0, this.stanza.modo);
    this.prendi(this.g); this.w.cambia?.(this.stanza); this.tutti({ k: 'via', g: this.g, posti: this.stanza.posti });
    let ripreso = !!R; while (!this.finita && !this.g.finita) { if (!ripreso) await this.apri(); ripreso = false; if (this.finita) return; await this.giro(); }
    if (!this.finita) { this.w.salva(null); this.tutti({ k: 'fine', g: this.g }); this.finita = true; }
  }
  /** Inizio turno: evento, aste, Corsa, ordine di gioco. */
  private async apri() {
    const g = this.g!, { aste } = iniziaTurno(g); this.tutti({ k: 'turno', g });
    if (g.evento && EVENTI[g.evento].scelte) { // chi non risponde prende la seconda risposta, quella che non impegna
      const l = this.umani(), r = await this.chiedi(l, () => ({ cosa: 'scelta' })); for (const p of l) { const x = rispondi(g, p, r.get(p) ?? 1), c = this.chi(p); if (c?.qui) this.w.manda(c.id, { k: 'esito', x, g }); } this.tutti({ k: 'stato', g });
    }
    for (const t of aste) {
      const r = await this.chiedi(this.umani(), () => ({ cosa: 'asta', t })); const o = g.gioc.map((x, p) => (x.fuori ? 0 : this.chi(p) ? Math.max(0, Math.min(x.euro, r.get(p) ?? 0)) : offertaIA(g, p)));
      this.tutti({ k: 'asta', t, o, v: chiudiAsta(g, t, o), g });
    }
    if (g.evento === 'corsa' && g.coppie.length) {
      const vive = g.coppie.map(c => c.filter(p => bigonzo(g, p) && !g.gioc[p].fuori)), T = new Map<number, number>(); for (const p of vive.flat()) if (!this.chi(p)) T.set(p, tempoComputer(g, p));
      // contro una persona si corre insieme: davanti si vede il fantasma del suo tempo alla Provaccia
      const corrono = vive.filter(c => c.length > 1).flat().filter(p => this.chi(p)), r = await this.chiedi(corrono, p => { const v = vive.find(c => c.includes(p))!.find(q => q !== p)!; return { cosa: 'corsa', r: v, tempo: T.get(v) ?? (g.gioc[v].tempo || 10.5) }; });
      for (const p of corrono) T.set(p, r.get(p) || tempoComputer(g, p));
      const sfide = vive.filter(c => c.length).map((c): Sfida => { if (c.length < 2) return { c, tempi: [], v: corri(g, c) }; const v = T.get(c[0])! <= T.get(c[1])! ? c[0] : c[1]; g.gioc[v].euro += REGOLE.premioCorsa; nota(g, tr`${CONTRADE[v].nome} vince la sfida della Corsa e guadagna ${REGOLE.premioCorsa} €.`, v); return { c, tempi: c.map(p => T.get(p)!), v }; });
      this.tutti({ k: 'corsa', sfide, g });
    }
    // chi gioca comincia a rotazione, i computer dopo e in ordine sparso
    const u = this.stanza.posti.map(x => x.p), k = (g.turno - 1) % u.length; this.ordine = [...u.slice(k), ...u.slice(0, k), ...CONTRADE.map((_, p) => p).filter(p => !u.includes(p)).sort(() => Math.random() - .5)]; this.i = 0;
  }
  private vivi() { return this.g!.gioc.flatMap((x, p) => (x.fuori ? [] : [p])); }
  private async giro() {
    for (; this.i < this.ordine.length; this.i++) {
      if (this.finita) return; const p = this.ordine[this.i]; if (this.g!.gioc[p].fuori) continue;
      this.w.salva({ v: 1, g: JSON.parse(JSON.stringify(this.g)), ordine: this.ordine, i: this.i, posti: this.stanza.posti }); const r = iniziaGiocatore(this.g!, p); let computer = !this.chi(p);
      this.tutti({ k: 'tocca', p, r, g: this.g! });
      if (!computer) { const x = this.chi(p)!; computer = await new Promise<boolean>(ok => { this.turno = { p, r, fine: ok }; if (!x.qui) this.orologio = setTimeout(() => ok(true), this.w.attesa ?? 60e3); }); clearTimeout(this.orologio); this.turno = null; if (this.finita) return; if (computer) this.tutti({ k: 'tocca', p, r: null, computer: true, g: this.g! }); }
      if (computer) { const g = this.g!; for (const m of turnoIA(g, p, true)) { if (!m.esito && !m.presa) continue; if (m.presa) nota(g, m.contro >= 0 ? tr`${CONTRADE[p].nome} prende ${TERRITORI[m.a].nome} a ${CONTRADE[m.contro].nome}.` : tr`${CONTRADE[p].nome} prende ${TERRITORI[m.a].nome}.`, p); this.tutti({ k: 'mossa', p, m, g }); } this.tutti({ k: 'stato', g }); }
      if (this.vivi().length < 2 || !this.umani().length) break;
    }
    const g = this.g!; this.i = 0; chiudiTurno(g); if (!g.finita && !this.umani().length) g.finita = { chi: classifica(g)[0], come: 'umani' };
    if (!g.finita && giorno(g) === REGOLE.provaccia && g.coppie.length) this.tutti({ k: 'provaccia', g });
  }
}
