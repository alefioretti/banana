# Test del modello Casa 3D

Script Playwright che aprono `casa/index.html` in Chromium headless e controllano che niente si rompa.

Servono `playwright` e three.js r128 in locale (le pagine caricano three da CDN; gli script lo sostituiscono con la copia locale):

```bash
npm install three@0.128.0 playwright
```

Se three è altrove, indica la cartella del pacchetto con `THREE_DIR=/percorso/three`.

| Script | Cosa fa |
|---|---|
| `sweep.js [file] [cartella]` | 40 viste di giorno, salva i PNG e riporta gli errori JS |
| `sweep_n.js` | le stesse viste di sera (`NIGHT=1`) |
| `walk.js`, `walk_tv.js`, `walk_lib.js` | cammina per la casa e controlla porte e collisioni (varianti TV con `TV=…`, libreria con `LIB=…`) |
| `ui_kit.js`, `tog.js`, `t_meas.js` | pulsanti del pannello, Giorno/Sera, strumento misure |
| `cnt.js` | conta le luci e misura gli fps |
| `shot_*.js` | viste ravvicinate (TV, libreria, cappa, LED, esterno, parcheggio, faretti) |

Senza argomenti gli script usano `../casa/index.html`. Lanciali da una cartella di lavoro: i PNG finiscono lì.
