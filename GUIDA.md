# MyCasa: dalla prova all'app sui telefoni

Non occorre installare programmi sul computer.

## 1. Crea l'archivio condiviso (Firebase, piano gratuito Spark)

1. Vai su <https://console.firebase.google.com>, crea un progetto e lascia il piano **Spark**. Google Analytics non serve.
2. **Authentication** → Inizia → abilita **Email/password**.
3. **Firestore Database** → Crea database → posizione europea (per esempio `eur3`) → **modalità di produzione**.
4. Sempre in Firestore, scheda **Regole**: cancella tutto, incolla il contenuto di `firestore.rules` e premi **Pubblica**.
   Queste regole fanno valere i permessi: senza, l'app non funziona.
5. Impostazioni progetto → Le tue app → icona **Web** `</>` → registra l'app. Copia `apiKey`, `authDomain`, `projectId` e `appId`
   dentro `src/firebase-config.js`, tra gli apici.

## 2. App di prova che si aggiorna da sola

Il repository GitHub è pubblico: contiene solo il programma, mai i dati di casa.

1. Settings → Pages → Source: **GitHub Actions**.
2. Actions → **Schermate** pubblica le schermate a ogni modifica; **APK di prova** crea l'app.
3. Dal telefono apri `https://github.com/UTENTE/REPO/releases/download/prova/MyCasa.apk` e installala, una volta sola.

L'app controlla ogni 20 secondi se c'è una versione nuova e si ricarica, ma non mentre si scrive. Va reinstallata solo se cambia
la cartella `android` o un plugin. Senza Firebase i dati restano sul telefono. L'app di prova ha bisogno di Internet.

L'app definitiva per la famiglia avrà una firma privata (`mycasa.keystore`), che non va mai caricata su GitHub.

### Verifica degli sviluppatori Android

Dal 2027 Google estende a tutti i Paesi un controllo sulle app installate fuori dal Play Store. Per uso familiare c'è
l'account gratuito a **distribuzione limitata** (fino a 20 dispositivi, senza documento d'identità):
<https://developer.android.com/developer-verification>. Il nome da registrare è `it.mycasa.app`.

## 3. Fai entrare la famiglia

1. Apri l'app, crea il tuo accesso e poi **Creo la famiglia**: hai accesso completo.
2. **Famiglia → Invita**, scegli il tipo di accesso e manda il codice. Vale una volta, per 7 giorni.
3. L'altra persona crea il suo accesso, tocca **Ho un codice** e lo inserisce.
4. Su ogni telefono: **Famiglia → Attiva i promemoria su questo telefono**.

| | Completo | Lettura | Semplice |
|---|---|---|---|
| Riceve i promemoria | tutti | tutti | solo le sue medicine |
| Vede | tutto | tutto | sue medicine, numeri di casa, soccorso |
| Conferma le medicine prese | sì | sì | le sue |
| Conferma gli avvisi, spunta la spesa, segna spese e carburante | sì | sì | no |
| Aggiunge o modifica prodotti, scadenze, medicine, familiari | sì | no | no |

## 4. Anche da computer o iPhone (facoltativo)

Con Node 22: `npm install`, `npx firebase-tools login`, `npx firebase-tools use --add`, `npm run build`,
`npx firebase-tools deploy --only hosting,firestore`. Ottieni un indirizzo web da aprire e mettere nella schermata Home.

## Come funzionano i promemoria

- Ogni telefono programma le sue sveglie: suonano anche senza rete e ad app chiusa.
- Una voce nuova inserita da un altro arriva sul telefono **quando l'app viene aperta**. Dopo aver aggiunto una medicina,
  fai aprire l'app a chi deve ricevere il promemoria.
- Se uno conferma la medicina, sugli altri telefoni l'avviso si toglie solo quando l'app si aggiorna.
- Le medicine sono programmate per 30 giorni: apri l'app almeno ogni due settimane.
- Su Xiaomi, Huawei, Oppo e Samsung togli a MyCasa le restrizioni sulla batteria, altrimenti il sistema può bloccare gli avvisi.
- È un aiuto, non un dispositivo medico: per terapie critiche tieni anche un secondo promemoria.

## Per chi mette mano al codice

`npm run demo` prova senza Firebase, `npm test` controlla date, ricorrenze, spesa e notifiche, `npm run test:rules` i permessi (serve Java 21 e `firebase-tools`).
`src/logic.js` regole dell'app, `src/app.jsx` schermate, `src/store-firebase.js` sincronizzazione, `src/notify.jsx` promemoria, `firestore.rules` permessi.
