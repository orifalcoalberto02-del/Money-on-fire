# Regole per proteggere i dati degli utenti

Da rispettare in OGNI aggiornamento, grafico o strutturale.

1. **Solo aggiunte.** Non rinominare, togliere o cambiare significato a campi e raccolte esistenti (`tx`, `rec`, `debt`, `meta/settings`). Un campo nuovo è facoltativo e ha un valore predefinito in lettura.
2. **Modifiche a pezzi.** Aggiornare un elemento con `update` (solo i campi cambiati). Le impostazioni si salvano con `saveSettings({ solo: ciòCheCambia })`, mai riscrivendo tutto il documento.
3. **Cambi di formato** solo tramite `MIGRATIONS` in `dati.js`, alzando `SCHEMA`. Nel cloud la migrazione va scritta e provata a parte: finché non c'è, l'app deve continuare a leggere anche il formato vecchio.
4. **Mai scrivere se la lettura è fallita.**
5. **Il ripristino da backup aggiunge, non sovrascrive.**
6. **Chiavi locali** (`cassa:data`, `cassa:scope`) non si rinominano.
7. **Aggiornamento:** cambiare `VER` in `sw.js` e aggiungere i file nuovi a `SHELL`.
8. Prima di pubblicare: scaricare un *Backup completo (JSON)* e lanciare `node test-dati.mjs`.
