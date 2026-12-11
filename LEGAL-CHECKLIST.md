# Dati legali da confermare — MindScript Digital Studio

Sono i campi che **non posso inventare**. Compaiono come segnaposto visibili in `privacy.html` e `cookie.html`
(IT) e nelle rispettive versioni EN, in modo che nessuno pubblichi un'informativa falsa.

Compila la colonna "Valore" e la applico io a tutte le pagine.

| # | Campo | Dove serve | Valore |
|---|---|---|---|
| 1 | Ragione sociale o nome e cognome del titolare | privacy §titolare, footer legale | |
| 2 | Codice fiscale / Partita IVA | privacy §titolare | |
| 3 | Sede legale: indirizzo, CAP, città, provincia | privacy §titolare | |
| 4 | Email per le richieste privacy (può essere `privacy@mindscript.studio`) | privacy §diritti | |
| 5 | PEC, se esiste | privacy §titolare | |
| 6 | Fornitore di hosting e paese dei server | privacy §destinatari · cookie | |
| 7 | Elenco dei fornitori che trattano dati (form, email, analytics) | privacy §destinatari | |
| 8 | Tempi di conservazione delle richieste di contatto | privacy §conservazione | |
| 9 | Tempi di conservazione dei log del server | privacy §conservazione | |
| 10 | DPO nominato sì/no (e contatto, se sì) | privacy §DPO | |
| 11 | Email pubblica del sito (`hello@mindscript.studio` è un segnaposto) | contatti, privacy, grazie | |
| 12 | Numero di telefono, se vuoi pubblicarlo | contatti | |
| 13 | Data di entrata in vigore dell'informativa | privacy, cookie | |
| 14 | Forma societaria, se è una società (es. "S.r.l.") | footer, JSON-LD | |

## Cosa succede ai segnaposto

Restano visibili e marcati — è una scelta, non una dimenticanza: un'informativa con dati inventati è peggio di
un'informativa incompleta, perché è essa stessa una dichiarazione falsa.

## Note tecniche che riguardano il legale

- **Nessun cookie di profilazione** nel sito attuale: nessun analytics, nessun font esterno, nessuna CDN.
  Se in futuro si aggiunge analytics, serve un banner con consenso preventivo e il blocco degli script.
- **Font self-hosted** (OFL): nessun trasferimento di IP a Google, quindi nessuna base giuridica da documentare
  per i font.
- **Modulo contatti**: disattivato nell’anteprima. La predisposizione di produzione usa una funzione Netlify e Resend. Se attivati, verificare fornitori, ruoli e trasferimenti (campo 7).
