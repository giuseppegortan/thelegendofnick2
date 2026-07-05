# Super Plumber Odyssey - Demo

Platform 3D in browser ispirato a Super Mario Odyssey, costruito con [three.js](https://threejs.org/) (ES modules, nessun build step). Modelli e animazioni dai pack CC0 di Kenney.

## Avvio

Il gioco carica moduli ES e modelli `.glb`: serve un server locale (aprire `index.html` direttamente da file non funziona per via delle policy CORS dei moduli).

**Windows — doppio click:**
- `avvia-gioco.bat` (cmd) oppure `avvia-gioco.ps1` (PowerShell)

Entrambi avviano un server statico su `http://localhost:8123` e aprono il browser automaticamente. Richiedono Python installato (`python` o `py` nel PATH).

**Manuale (qualsiasi OS con Python):**
```
python -m http.server 8123
```
poi apri `http://localhost:8123` nel browser.

Per fermare il server: `Ctrl+C` nel terminale.

Dopo ogni modifica ai file, ricaricare con **hard refresh** (Ctrl+Shift+R) perché il browser mette in cache aggressiva i moduli ES.

## Controlli

| Tasto | Azione |
|---|---|
| WASD / frecce | Movimento |
| Mouse (dopo click sul canvas) | Rotazione camera (pointer lock) |
| Spazio | Salto (doppio salto in aria) |
| Shift | Capriola/scatto a terra |
| C | Ground pound (schianto a terra in aria) |
| Click sinistro | Lancia il cappello (Cappy) |
| U | Spara una ragnatela (uccide subito il nemico colpito, nessun limite d'uso) |
| E | Interagisce (entra in un portale, apre il negozio, esce dalla possessione di un nemico) |
| Frecce Su/Giù (nel negozio) | Scorre le skin |
| Invio (nel negozio) | Acquista/indossa la skin selezionata |
| Q (nel negozio) | Chiude il negozio |
| R | Ricomincia da zero (solo su schermata di vittoria finale) |

## Base Odyssey (hub)

Il gioco si apre in un hub esplorabile: la nave Odyssey, con i 6 portali verso i mondi disposti sul ponte e un negozio a prua.

- Cammina verso un portale sbloccato e premi **E** per entrare nel livello corrispondente.
- Un portale è sbloccato solo dopo aver completato il livello precedente (il primo, Prato Verde, è sempre disponibile). Il portale **New York City** fa eccezione: è un livello bonus sempre accessibile fin dall'inizio, indipendente dalla progressione.
- Completare un livello riporta automaticamente alla base e sblocca il portale successivo.
- Se le vite finiscono in un livello, si torna alla base con 3 vite fresche: monete, skin acquistate e livelli sbloccati restano intatti (nessuna perdita di progresso).

## Negozio (skin)

Vicino al vendor sul ponte, premi **E** per aprire il negozio. Le monete raccolte nei livelli si spendono per sbloccare colori/skin diverse per il personaggio (es. Rosso Cremisi, Blu Zaffiro, Oro Regale, Ombra Viola, Smeraldo). Le skin acquistate restano disponibili per sempre e si possono re-indossare gratuitamente in qualsiasi momento.

## Meccaniche

- **Doppio salto**: un secondo salto in aria, altezza leggermente maggiore del primo.
- **Wall jump**: a contatto con una parete in aria si scivola lentamente (wall slide); premendo salto ci si stacca con spinta orizzontale.
- **Capriola**: scatto rapido a terra, utile per superare varchi stretti o guadagnare velocità.
- **Ground pound**: schianto verticale in aria verso il basso, usato per superare piattaforme crollanti più in fretta o attivare l'impatto a terra.
- **Cappello (Cappy)**: lanciato in linea retta, torna al giocatore al termine della gittata o al contatto. Se colpisce un nemico comune lo elimina; se il nemico è possedibile lo cattura invece di ucciderlo.
- **Ragnatela**: lanciata in linea retta come il cappello ma uccide sempre il nemico colpito (anche quelli possedibili), nessun tempo di ricarica.
- **Possessione nemici**: colpendo con il cappello un nemico possedibile, il giocatore ne assume il controllo diretto (il proprio personaggio resta fermo, invisibile, nel punto in cui si trovava). Ogni tipo di nemico ha caratteristiche diverse (velocità, altezza di salto, numero di salti, alcuni resistono alla lava). Premendo **E** si esce e si torna al personaggio originale, nel punto in cui si trovava il nemico posseduto.
- **Piattaforme mobili**: oscillano lungo un asse (orizzontale o verticale) — bisogna saltarci sopra al momento giusto.
- **Piattaforme crollanti**: iniziano a tremare al primo contatto e scompaiono dopo circa un secondo — bisogna attraversarle rapidamente.
- **Diramazioni laterali**: ogni livello ha percorsi opzionali fuori dal tragitto principale, con monete e a volte un nemico extra come ricompensa.
- **Vite e invulnerabilità**: 3 vite iniziali, monete raccolte come valuta per il negozio. Dopo un colpo subito si ottiene un breve periodo di invulnerabilità.

## Livelli

6 mondi a tema, raggiungibili dai portali della base, ciascuno con piattaforme, nemici, piattaforme mobili/crollanti, diramazioni bonus e monete da collezionare:

1. **Prato Verde** — ambientazione erbosa, primo livello introduttivo
2. **Deserto Dorato** — dune e palme
3. **Vetta Ghiacciata** — piattaforme di ghiaccio in quota
4. **Cratere di Fuoco** — piattaforme sopra un lago di lava
5. **Torre Finale** — salita alla torre e **boss finale** (combattimento a 3 fasi: il boss salta e genera un'onda d'urto a terra, resta stordito per un breve periodo dopo l'atterraggio — è il momento per colpirlo saltandogli in testa o con cappello/ragnatela)
6. **New York City** — livello bonus sui tetti tra i grattacieli, con taxi, insegne luminose e skyline sullo sfondo; sbloccato fin dall'inizio, non fa parte della progressione principale

La demo si conclude sconfiggendo il boss della Torre Finale (i livelli 1-5 completati in sequenza); New York City è un contenuto opzionale che non blocca né richiede il completamento della storia principale.

## Struttura del progetto

```
index.html              punto di ingresso, import map three.js
avvia-gioco.bat/.ps1     script di avvio server locale (Windows)
js/
  main.js               loop di gioco, stati, orchestrazione hub/livelli
  player.js             controller giocatore (movimento, salto, possessione, skin)
  enemies.js            nemici, animazioni, patrol
  cappy.js              logica cappello (lancio, ritorno, cattura)
  webshooter.js          logica ragnatela (proiettile letale, nessun cooldown)
  possession.js         statistiche di movimento per tipo di nemico posseduto
  shop.js               skin acquistabili e applicazione tinta al modello
  boss.js               boss finale (fasi, attacchi, stordimento)
  camera.js             camera orbitale in terza persona
  input.js              tastiera/mouse/pointer lock
  physics.js            collisioni AABB, piattaforme mobili/crollanti
  hud.js                interfaccia (vite, monete, messaggi, negozio, prompt interazione)
  assets.js             caricamento modelli .glb
  worldScale.js         fattore di scala globale del mondo (piattaforme/fisica)
  levels/
    hub.js              base Odyssey (nave, portali, negozio)
    level1..6_*.js       i 6 mondi giocabili
    levelUtils.js        helper per piattaforme/monete/nemici (con scaling automatico)
    scenery.js           alberi, rocce, nuvole, acqua/lava, skybox, grattacieli/taxi/insegne
assets/models/          modelli 3D e texture (Kenney, licenza CC0)
```
