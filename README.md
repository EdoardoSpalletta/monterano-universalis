# Monterano Universalis

Gioco strategico a turni ambientato a Canale Monterano. TypeScript, canvas e SVG, senza motore grafico. Per Android usa Capacitor.

## Gioca

- **Android**: [scarica l'APK](https://github.com/EdoardoSpalletta/monterano-universalis/releases/latest/download/monterano-universalis.apk)
- **PC, iPhone e iPad**: [gioca dal browser](https://edoardospalletta.github.io/monterano-universalis/)

Su iPhone e iPad: apri il link in Safari, tocca Condividi e poi «Aggiungi alla schermata Home». Su PC: Chrome ed Edge propongono di installarlo come app.

## Provarlo sul computer

```
npm install
npm run dev        # http://localhost:5173
npm run insieme    # apre una stanza per giocare insieme sul wifi: http://localhost:4173
npm test           # regole e 60 partite intere giocate dal computer
npm run sim -- 300 # percentuali di vittoria delle contrade
npm run modi -- totale 60 # quanto durano Controllo totale e Dominio (secondo valore: dominio)
```

## Giocare insieme

Chi crea la stanza ospita la partita e riceve un codice di cinque caratteri; gli altri entrano con il codice o con il link, dall'app o da un browser (PC, iPhone). Fino a sei persone, le contrade libere le gioca il computer. Chi cade ha un minuto per tornare, poi il suo turno lo gioca il computer.

- **Internet**: i dispositivi si collegano direttamente tra loro (WebRTC, libreria PeerJS). Il servizio pubblico di PeerJS serve solo a farli incontrare. Il suo ponte gratuito (TURN), che servirebbe quando due reti non si lasciano collegare, nelle prove non rispondeva: in quei casi la partita non parte. Per usare un servizio o un ponte proprio si cambia `opzioni` in `src/rete/incontro.ts`.
- **Wifi senza internet**: l'app, o un PC con `npm run insieme`, fa anche da server sulla rete locale. Gli altri la cercano dall'app o aprono l'indirizzo scritto nella stanza.


- `src/rete/regia.ts`: la partita vista da chi ospita (turni, aste, chi cade). Senza schermo, provata in `test/insieme.test.ts`.
- `src/rete/incontro.ts`: il collegamento via internet. `src/rete/filo.ts`: mette insieme internet e wifi. `Sala.java` è il server dentro l'app, `scripts/sala.mjs` quello per il PC: stessi messaggi.
- `src/ui/insieme.ts`: stanza d'attesa e messaggi per chi gioca.
- I rami che cominciano con `prova` fanno partire una prova su un telefono Android emulato. `scripts/prova-grafica.py` misura quanto ci mette la mappa ad apparire con il disegno accelerato.

## Dove gira

- **Android**: l'APK, dal link in cima.
- **iPhone, iPad e computer**: la stessa build è una web app su GitHub Pages (una volta sola: Settings > Pages > Source: GitHub Actions). Su iPhone si apre in Safari e si aggiunge alla schermata Home; su computer Chrome ed Edge propongono di installarla. Funziona anche senza rete e si aggiorna da sola.
- Per una app iOS vera serve un Mac con Xcode: `npm i @capacitor/ios && npx cap add ios`.

## Lingue

L'italiano è nel codice, dentro `tr`. L'inglese è in `src/lingue/en.ts`. `node scripts/chiavi.mjs` elenca le frasi e `npm test` segnala quelle che mancano.

## APK e aggiornamenti

A ogni push su `main` GitHub (flusso `Rilascio`) prova il gioco, compila l'APK, crea una release e scrive il gioco nuovo nel ramo `aggiornamenti`. Servono i segreti `FIRMA_JKS` e `FIRMA_PASSWORD`. Aggiornamenti e sito funzionano solo con il repository pubblico.

- I telefoni guardano il ramo `aggiornamenti` all'apertura e quando l'app torna in primo piano. Dal menu passano subito alla versione nuova; a partita o stanza aperta aspettano che si torni al menu. La partita salvata resta.
- Il numero di versione è quello del `package.json` e si legge in basso a destra nel menu. Va aumentato a ogni rilascio (`npm version patch --no-git-tag-version`), altrimenti il flusso si ferma. Gli aggiornamenti guardano invece il conteggio delle build di GitHub, che non si vede.
- Se cambi la cartella `android/` o un plugin, aumenta `NATIVA` in `src/versione.ts`: chi ha il vecchio APK vedrà il pulsante per installare quello nuovo.
- In locale serve Android Studio: `npm run android`, poi apri la cartella `android`.

L'APK è firmato con una chiave privata che sta solo nei segreti di GitHub e nella copia del proprietario. Se si perde, chi ha il gioco deve disinstallarlo e reinstallarlo per avere un APK nuovo.

## Dove mettere le mani

| Cosa | File |
| --- | --- |
| Numeri di unità, contrade, territori, regole | `src/core/dati.ts` |
| Eventi e battute | `src/core/eventi.ts` |
| Battaglia | `src/core/battaglia.ts` |
| Turni, soldi, movimento, aste, Palio | `src/core/gioco.ts` |
| Avversari | `src/core/ia.ts` |
| Mappa: caselle e chi confina con chi | `mappa/confini.txt`, poi `npm run caselle` (scrive `src/core/caselle.json`) |
| Personaggi in pixel art | `src/ui/sprite.ts` |
| Mappa disegnata: case, alberi, confini | `src/ui/mappa.ts` |
| Sfondi di battaglia, corsa e titolo | `src/ui/scenari.ts` |
| Schermate | `src/ui/main.ts`, `src/ui/finestre.ts`, `public/stile.css` |

Per aggiungere un territorio: una riga in fondo a `TERRITORI`, la sua lettera e le sue caselle in `mappa/confini.txt`, poi `npm run caselle`: i vicini li ricava dal disegno. Dopo, rilancia `npm run sim`. `npm run sim -- 90 tara` propone le casse di contrada per riequilibrare.

Confini comunali: ISTAT, via openpolis. Posizioni dei luoghi: © contributori di OpenStreetMap.
