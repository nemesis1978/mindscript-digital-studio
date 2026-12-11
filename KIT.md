# KIT — come si costruisce una pagina MindScript

Leggi questo file prima di scrivere HTML. Il riferimento vivo è `index.html`: copia header e footer da lì,
non riscriverli a memoria.

## Percorsi

| Cosa | Path |
|---|---|
| Sorgenti del sito | `D:\EGIX-CLIENTS\mindscript-digital-studio\src\` |
| CSS unico | `src/assets/css/site.css` (non creare altri CSS) |
| JS unico (modulo) | `src/assets/js/site.js` |
| Font self-hosted | `src/assets/fonts/` (già presenti, non toccare) |
| Pagine italiane | `src/*.html` |
| Pagine inglesi | `src/en/*.html` |

Le pagine inglesi usano percorsi relativi con `../` (es. `../assets/css/site.css`, `../servizi.html`).

## Regole non negoziabili

1. **Nessuna richiesta esterna.** Niente Google Fonts, niente CDN, niente immagini remote. Solo file locali o SVG inline.
2. **Dentro `<head>`, nell'ordine**: charset, viewport, title, description, canonical, hreflang (it, en, x-default), theme-color, og:*, twitter:card, favicon, preload dei due font, `<link rel="stylesheet" href="assets/css/site.css">`.
3. **Header e footer identici** a `index.html`, con `aria-current="page"` sulla voce attiva (o `nav__lang` con `aria-current` per la pagina lingua).
4. **Un solo `<h1>` per pagina.** Gerarchia h2/h3 senza salti.
5. **Nessun contenuto solo decorativo senza alternativa**: immagini con `alt`, SVG decorativi con `aria-hidden="true"` o `role="presentation"`.
6. **Contrasto**: il verde `--signal` non è mai testo piccolo; usa `--signal-soft` per etichette piccole e `--mis`t /`--bone` per il testo.
7. **Niente prezzi, pacchetti, "a partire da"**. Se serve un numero commerciale: `IPOTESI — da validare`.
8. **Nessun cliente inventato.** I lavori sono etichettati come caso cliente, concept o progetto interno. Solo i casi approvati entrano nella build.
9. **Italiano e inglese**: l'inglese è un adattamento professionale, non una traduzione parola per parola. Frasi più corte, stesso tono autorevole.
10. **Niente stili inline** se esiste una classe. Se manca un componente, componi con le classi esistenti (utility incluse) e segnala la mancanza nel report finale.

## Classi disponibili (non inventarne di nuove)

**Struttura**: `.wrap` · `.grid` + `.col-4/.col-6/.col-8` · `.sec` · `.sec__head` · `.sec--flush` · `.stack`
**Tipografia**: `.display` · `.h1` · `.h2` · `.h3` · `.h4` · `.lede` · `.body` · `.small` · `.label` · `.label--signal` · `.num` · `.serif-i` · `.rule` · `.caret`
**Bottoni**: `.btn` + `.btn--primary` / `.btn--ghost` / `.btn--text`, con `.btn__arrow`
**Header/nav**: `.site-header`, `.site-header__inner`, `.brand`, `.brand__mark`, `.brand__text`, `.brand__name`, `.brand__sub`, `.nav`, `.nav__link`, `.nav__lang`, `.nav__cta`, `.nav-toggle`
**Hero**: `.hero`, `.hero__canvas`, `.hero__inner`, `.hero__eyebrow`, `.hero__actions`, `.hero__foot`, `.hero__scroll`, `.signal-poster`
**Divisioni**: `.divisions`, `.division`, `.division__idx`, `.division__body`, `.division__title`, `.division__desc`, `.division__tags`, `.tag`
**Lavori**: `.works`, `.work`, `.work__media`, `.work__kind`, `.work__title`, `.work__meta`, `.work__status`
**Metodo**: `.steps`, `.step`, `.step__n`, `.step__title`, `.step__list`
**Prove**: `.facts`, `.fact`, `.fact__value`, `.fact__label`
**Form**: `.form`, `.field`, `.field__hint`, `.form__row`, `.form__fields`
**Note**: `.note`, `.disclaimer`
**Footer**: `.site-footer`, `.site-footer__grid`, `.site-footer__cols`, `.site-footer__bottom`
**Movimento**: `data-reveal` (singolo) · `.reveal-stagger` (figli in sequenza)
**Utility**: `.sr-only`, `.flex`, `.between`, `.center`, `.gap`, `.gap-sm`, `.wrap-gap`, `.mt-0`, `.mt-sm`, `.mt`, `.mt-lg`, `.mt-xl`, `.max-ch`, `.max-ch-sm`, `.visually-rule`

## Numerazione delle sezioni

Ogni pagina apre le sezioni con `<p class="label label--signal">§NN · Nome</p>`. La numerazione riparte da
`§02` in home (l'hero è `§01`). Sulle altre pagine parti da `§01` nell'hero della pagina e continua.

## Accessibilità (verificata con axe, non a occhio)

- Skip link come prima cosa nel `<body>`.
- `main id="main"`.
- Form: `<label for>` reale, `aria-describedby` per i suggerimenti, errori in `.field__err`.
- Tabelle: se scorrevoli, `tabindex="0"` + `role="region"` + `aria-label`.
- Link esterni: nessuno; se ne servisse uno, `rel="noopener"` e testo che dica dove porta.
- Nessuna animazione essenziale senza `prefers-reduced-motion`.

## Testo: tono

Autorevole, elegante, sicuro, mai arrogante. Frasi brevi. Nessun superlativo pubblicitario
("all'avanguardia", "leader di mercato", "soluzioni innovative a 360°"). Nessuna promessa di risultati.
L'AI è una competenza, non il ritornello.
