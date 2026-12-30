// VERSIONE è il package.json (0.3) più il numero di build, che mette GitHub: 0.3.19.
declare const __VERSIONE__: string, __BUILD__: number, __REPO__: string;
export const VERSIONE = __VERSIONE__, BUILD = __BUILD__, REPO = __REPO__;
/** Da aumentare solo se cambia la cartella android/ o un plugin: i telefoni chiederanno di installare il nuovo APK. */
export const NATIVA = 5;
