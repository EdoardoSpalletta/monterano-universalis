// VERSIONE è quella del package.json e si aumenta a mano a ogni rilascio. BUILD è il conteggio di GitHub: decide lui chi va aggiornato.
declare const __VERSIONE__: string, __BUILD__: number, __REPO__: string;
export const VERSIONE = __VERSIONE__, BUILD = __BUILD__, REPO = __REPO__;
/** Da aumentare solo se cambia la cartella android/ o un plugin: i telefoni chiederanno di installare il nuovo APK. */
export const NATIVA = 5;
