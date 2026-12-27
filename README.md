# banana · Casa 3D

Modelli 3D interattivi della casa, fatti con three.js in una sola pagina HTML ciascuno, con le foto realistiche generate con Gemini.

Versione pubblicata: https://claude.ai/artifact/LgyGSG8ZT3FTGYgp4fcEwM

| Cartella | Cosa c'è |
|---|---|
| `casa/` | **Modello principale**: tutta la casa, arredi, varianti mobile TV e libreria, Giorno/Sera con la piantina luci, terrazzo e quartiere. `foto/` contiene le 22 foto realistiche della galleria. |
| `casa/src/` | Pezzi di codice usati per costruire esterno, varianti TV e libreria Cattelan (solo riferimento) |
| `camera/` | Primo modello: la camera da letto, con anteprime |
| `sala/` | Modello di sala e cucina |
| `visita-camera/`, `visita-sala-cucina/` | Visite fotografiche (giorno e sera) |
| `tools/` | Script di test Playwright, vedi `tools/README.md` |

## Aprire un modello

Le pagine caricano le foto con percorsi relativi, quindi vanno servite da un server statico:

```bash
python3 -m http.server 8000
```

Poi apri http://localhost:8000/casa/ nel browser.

Nel modello: trascina per girare la vista, rotellina o pizzico per lo zoom, scegli la stanza dal pannello. Il pulsante Giorno/Sera accende le luci della piantina.
