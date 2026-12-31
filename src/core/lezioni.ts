// Primi passi: sei missioni corte, guidate un tocco alla volta. Qui c'è solo il copione: chi sta dove, che cosa dire e quando è fatta.
import { REGOLE as R, UNITA, type UnitaId } from './dati.ts'; import { tira } from './battaglia.ts'; import { tr } from '../lingue/testi.ts';
import { miei, nuova, nuovoTorneo, puòMuovere, T, type Partita } from './gioco.ts';
/** Quello che il maestro vede dello schermo. */
export interface Vista { g: Partita; scelto: number; presi: Set<number>; arrivo: { da: number; ids: number[] } | null }
/** Il prossimo gesto. tocca: il territorio con la freccia. tasto: quale bottone illuminare. turno: si può finire il turno. */
export interface Passo { testo: string; tocca?: number; tasto?: string; turno?: boolean }
export interface Missione { nome: () => string; intro: () => string; /** Che figura sta nella finestra di apertura. */ figura: UnitaId[] | 'triangolo'; prepara: (g: Partita) => void; /** Vuoto quando la missione è finita. */ passo: (v: Vista) => Passo | null; /** Vero se non si può più finire e bisogna rifarla. */ perso?: (g: Partita) => boolean }
const CASA = T('Carraiola'), GIGLIO = T('Giglio'), BRAVI = T('I Bravi'), GHETTO = T('Ghetto');
const metti = (g: Partita, i: number, p: number, ...l: UnitaId[]) => { g.terr[i].di = p; g.terr[i].u = l.map(t => nuova(g, t)); };
const qui = (v: Vista) => v.g.terr[CASA].u, scelte = (v: Vista) => (v.scelto === CASA ? qui(v).filter(u => v.presi.has(u.id)) : []);
const apri = (v: Vista): Passo | null => (v.scelto === CASA ? null : { testo: tr`Tocca la Carraiola, il territorio con la freccia.`, tocca: CASA });
/** Nella mischia si è rimasti senza nessuno. */
const finiti = (g: Partita, t?: (x: UnitaId) => boolean) => !miei(g, 0).some(i => g.terr[i].u.some(u => !t || t(u.t)));
export const MISSIONI: Missione[] = [
  { nome: () => tr`Muoversi`, figura: ['contadino', 'buttero', 'contadino'], intro: () => tr`La Carraiola è casa tua, e anche Giglio è tuo, ma non c'è nessuno di guardia. Mandaci qualcuno.`,
    prepara: g => { metti(g, CASA, 0, 'contadino', 'buttero', 'contadino'); metti(g, GIGLIO, 0); },
    passo: v => {
      if (v.g.terr[GIGLIO].u.length) return null;
      if (v.scelto === GIGLIO && v.arrivo?.ids.length) return { testo: tr`Premi il bottone rosso: le truppe scelte partono.`, tasto: '#sposta' };
      const a = apri(v); if (a) return { ...a, testo: tr`Il quadratino verde vuol dire: qui c'è qualcuno pronto a partire. Tocca la Carraiola.` };
      const n = scelte(v).length; if (n === qui(v).length) return { testo: tr`Quelli col bordo acceso partono. Toccane uno: resta a casa, di guardia.`, tasto: '.truppe' };
      return n ? { testo: tr`Verde è tuo, giallo si attacca. Tocca Giglio.`, tocca: GIGLIO } : { testo: tr`Così non parte nessuno. Tocca almeno una truppa.`, tasto: '.truppe' };
    } },
  { nome: () => tr`Attaccare`, figura: ['buttero', 'contadino', 'buttero'], intro: () => tr`I Bravi confina con te e lo difende un Contadino solo. Vai a prenderlo: più territori hai, più incassi.`,
    prepara: g => { metti(g, CASA, 0, 'buttero', 'contadino', 'buttero', 'contadino'); metti(g, BRAVI, -1, 'contadino'); },
    passo: v => v.g.terr[BRAVI].di === 0 ? null : apri(v) ?? (scelte(v).length < 3 ? { testo: tr`Qui conviene andare in tanti: scegline almeno tre.`, tasto: '.truppe' } : { testo: tr`Tocca I Bravi. Si apre una finestra che dice quante volte su cento vinci: poi premi Attacca.`, tocca: BRAVI }),
    perso: g => finiti(g) },
  { nome: () => tr`Reclutare`, figura: ['contadino'], intro: () => tr`A ogni turno incassi euro dai territori e dalla contrada. Con quelli recluti, ma le reclute si muovono dal turno dopo.`,
    prepara: g => { metti(g, CASA, 0, 'contadino'); metti(g, GIGLIO, 0); g.gioc[0].euro = 60; },
    passo: v => {
      const g = v.g, n = miei(g, 0).reduce((s, i) => s + g.terr[i].u.length, 0); if (g.turno > 1 && g.terr[GIGLIO].u.length) return null;
      if (g.turno === 1) return n < 2 ? apri(v) ?? { testo: tr`Compra un Buttero: costa ${UNITA.buttero.costo} € e tu ne hai ${g.gioc[0].euro}.`, tasto: '[data-l=buttero]' } : { testo: tr`È arrivato, ma per oggi riposa. Premi Fine turno.`, tasto: '#fine', turno: true };
      if (v.scelto === GIGLIO && v.arrivo?.ids.length) return { testo: tr`Premi il bottone rosso: le truppe scelte partono.`, tasto: '#sposta' };
      return apri(v) ? { testo: tr`Hai incassato, e la recluta è pronta. Tocca la Carraiola e mandala a Giglio.`, tocca: CASA } : scelte(v).length ? { testo: tr`Tocca Giglio.`, tocca: GIGLIO } : { testo: tr`Così non parte nessuno. Tocca almeno una truppa.`, tasto: '.truppe' };
    } },
  { nome: () => tr`Chi batte chi`, figura: 'triangolo', intro: () => tr`La freccia va da chi batte a chi perde: danno doppio. Al Ghetto ci sono tre Butteri delle Casenove: chi ci mandi?`,
    prepara: g => { metti(g, CASA, 0, 'contadino', 'buttero', 'contadino', 'buttero', 'contadino', 'contadino', 'contadino'); metti(g, GHETTO, 1, 'buttero', 'buttero', 'buttero'); },
    passo: v => {
      if (v.g.terr[GHETTO].di === 0) return null; const a = apri(v); if (a) return a; const l = scelte(v), c = qui(v).filter(u => u.t === 'contadino').length;
      if (l.some(u => u.t !== 'contadino')) return { testo: tr`I Contadini battono i Butteri. Tocca i tuoi Butteri, così restano a casa.`, tasto: '.truppe' };
      return l.length < c ? { testo: tr`Manda tutti i Contadini: scegli anche gli altri.`, tasto: '.truppe' } : { testo: tr`Solo Contadini: perfetto. Tocca il Ghetto e attacca.`, tocca: GHETTO };
    }, perso: g => finiti(g, t => t === 'contadino') },
  { nome: () => tr`Tirare da lontano`, figura: ['festaiolo', 'festaiolo', 'festaiolo'], intro: () => tr`I Pischelli tirano bottiglie da casa loro: fanno danni ma non entrano. Prima si tira, poi entra la mischia.`,
    prepara: g => { metti(g, CASA, 0, 'festaiolo', 'buttero', 'festaiolo', 'buttero', 'festaiolo', 'buttero', 'buttero'); metti(g, BRAVI, 3, 'contadino', 'contadino', 'contadino'); },
    passo: v => {
      const g = v.g; if (g.terr[BRAVI].di === 0) return null; const a = apri(v), pronti = qui(v).some(u => tira(u) && puòMuovere(u)); if (a) return pronti ? a : { ...a, testo: tr`Adesso la mischia. Tocca di nuovo la Carraiola.` };
      const l = scelte(v);
      if (pronti) return l.length && l.every(tira) ? { testo: tr`Tocca I Bravi e premi Tira.`, tocca: BRAVI } : { testo: tr`Scegli solo chi tira: c'è il bottone apposta.`, tasto: '[data-f=tiro]' };
      if (!l.length) return { testo: tr`Scegli i Butteri.`, tasto: '.truppe' }; return { testo: g.terr[BRAVI].u.length ? tr`Sono malconci. Adesso tocca I Bravi e manda i Butteri.` : tr`Non è rimasto nessuno. Tocca I Bravi e manda i Butteri a prenderselo.`, tocca: BRAVI };
    }, perso: g => finiti(g, t => t === 'buttero') },
  { nome: () => tr`Fare una sagra`, figura: ['oste'], intro: () => tr`Una sagra costa ${R.sagraCosto} € e al turno dopo ne rende almeno ${R.sagraIncasso}. Ma chi cucina si difende peggio: falla lontano dai rivali.`,
    prepara: g => { metti(g, CASA, 0, 'contadino', 'contadino'); g.gioc[0].euro = 50; },
    passo: v => (v.g.turno > 1 ? null : v.g.terr[CASA].sagra ? { testo: tr`I fornelli sono accesi. Premi Fine turno e aspetta gli incassi.`, tasto: '#fine', turno: true } : apri(v) ?? { testo: tr`Premi il bottone della Sagra del cinghiale.`, tasto: '#sag' }) },
];
/** La scena della missione n: solo il paese, le altre contrade a casa loro. */
export function prepara(n: number): Partita {
  const g = nuovoTorneo(7); g.turno = 1; g.asteAl = []; g.diff = 'normale'; g.gioc[0].euro = 0; for (const t of g.terr) if (t.di < 0) t.u = t.u.slice(0, 1); MISSIONI[n].prepara(g);
  for (const i of miei(g, 0)) for (const u of g.terr[i].u) u.mossa = false; return g;
}
