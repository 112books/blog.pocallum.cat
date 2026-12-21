# NOTICE — Llicències i propietat intel·lectual

Aquest repositori conté coses amb llicències diferents. En resum:

| Què | Llicència | On |
|-----|-----------|-----|
| **Codi font** del lloc (tema, layouts, CSS, JS, scripts, workflows, panells) | **MIT** (vegeu [LICENSE](LICENSE)) | `themes/blog/**`, `scripts/**`, `.github/workflows/**`, `archetypes/**`, `static/admin/index.html`, `static/stats/index.html`, `.htaccess` |
| **Continguts**: textos, cròniques, pàgines | **Tots els drets reservats** | `content/**` |
| **Fotografies i imatges** | **Tots els drets reservats** | `static/media/**`, `static/linuxbcn-org/**`, `static/images/**`, `themes/blog/static/images/**` |
| **Marca i identitat visual** (nom «Pocallum», «blog.pocallum.cat», logotip, favicon) | **Tots els drets reservats** | `static/images/logo.svg`, `static/favicon.ico`, textos de les plantilles |
| **Dades i documentació interna** | **Tots els drets reservats** | `static/stats/analytics.json`, `data/**`, `docs/**`, `CLAUDE.md` |
| **Fonts** de tercers incloses al repo | SIL OFL 1.1 (Inter, Syne, IBM Plex Sans Condensed) i domini públic (ChicagoFLF) | `static/fonts/` — detall a [`static/fonts/OFL.txt`](static/fonts/OFL.txt) |
| **Llibreries de tercers** ubicades dins del repo | MIT | `static/stats/vendor/chart.umd.min.js`, `static/admin/vendor/sveltia-cms.js` |

---

## 1. Codi — llicència MIT

El codi font del lloc es distribueix sota la llicència **MIT** (text complet a
[`LICENSE`](LICENSE)). Es pot fer servir, copiar, modificar i redistribuir
lliurement, inclòs en productes propis, **sempre que**:

1. Es conservi l'avís de copyright i el text de la llicència (a `LICENSE`).
2. No se n'usurpi la marca ni se n'atribuïssin els continguts.

Concretament, l'MIT cobreix (el que hi ha dins del repositori):

- `themes/blog/layouts/**` — plantilles de Hugo (HTML, `llms.txt`, `robots.txt`, sitemap)
- `themes/blog/assets/**` — CSS i JavaScript del tema
- `themes/blog/theme.toml` — metadades del tema
- `archetypes/**` — arquetips de contingut
- `scripts/**` — scripts d'automatització (Python, shell)
- `.github/workflows/**` — workflows de CI/CD (plantilles)
- `static/admin/index.html`, `static/stats/index.html` i els `.htaccess` — codi dels panells i regles del servidor
- `hugo.toml` — com a plantilla de configuració

La llicència **no** s'estén als continguts, les imatges, la marca ni la
documentació interna: aquests queden amb tots els drets reservats (secció 2).
El mateix tema també es publica com a tema independent a
[112books/hugo-theme-pocallum](https://github.com/112books/hugo-theme-pocallum) (MIT).

## 2. Continguts, imatges i marca — tots els drets reservats

Són propietat de **Joan Linux Martínez i Serres** (o dels autors
corresponents) i estan protegits per la legislació de propietat intel·lectual:

- tots els textos i cròniques de `content/**` (més de 2.300 posts des del 2010)
- les fotografies de `static/media/**`, `static/linuxbcn-org/**` i
  `static/images/**`
- la marca i la imatge de marca: el nom «Pocallum» / «blog.pocallum.cat»,
  el logotip (`static/images/logo.svg`), el favicon (`static/favicon.ico`) i
  les fotografies de marca (fons de portada, imatge de la 404, etc.)

> La llicència MIT del codi inclou el `main.css` del tema, però això no dona
> cap dret sobre la marca ni sobre la imatge de marca: qui reutilitzi el tema
> ha de substituir el nom, el logotip, el favicon i les fotografies per les
> seves.
- els comentaris llegats del WordPress: els escrits dels lectors són dels seus
  autors i no es distribueixen sota cap llicència oberta

**No es poden reproduir, distribuir, comunicar públicament ni transformar**
sense autorització expressa i per escrit. Les sol·licituds de llicència o
reutilització: **hola@pocallum.cat**.

> Nota: els comentaris del blog escrits per tercers es congelen dins dels
> posts i no formen part de cap paquet redistribuïble.

## 3. Components de tercers

### Llibreries ubicades dins del repositori

| Fitxer | Component | Versió | Llicència |
|--------|-----------|--------|-----------|
| `static/stats/vendor/chart.umd.min.js` | [Chart.js](https://www.chartjs.org) | 4.4.0 | MIT — © 2023 Chart.js Contributors (l'avís ja és al fitxer) |
| `static/admin/vendor/sveltia-cms.js` | [Sveltia CMS](https://github.com/sveltia/sveltia-cms) | 0.234.0 | MIT (l'avís i les llicències dels seus components ja són dins del bundle) |

### Eines i serveis no inclosos al repositori (s'usen o es criden en temps d'execució)

| Component | Llicència | Ús |
|-----------|-----------|-----|
| [Hugo](https://gohugo.io) (extended) | Apache License 2.0 | Generador del lloc |
| [Pagefind](https://pagefind.app) | MIT | Índex de cerca estàtic (es genera al build) |
| [giscus](https://giscus.app) | MIT | Comentaris via GitHub Discussions (servei extern) |
| [GoatCounter](https://www.goatcounter.com) | EUPL 1.2 (versió modificada) | Analítica sense cookies — `count.js` es carrega des del CDN `gc.zgo.at`; el programari no s'inclou al repo |
| [GitHub Actions](https://github.com/features/actions) | — | CI/CD (platfoma de tercers) |

### Fonts

Les fonts autoallotjades de `static/fonts/` mantenen la seva llicència
original, que es pot llegir a [`static/fonts/OFL.txt`](static/fonts/OFL.txt):

- **Inter** — © 2020 The Inter Project Authors — SIL OFL 1.1
- **Syne** — © 2019 The Syne Project Authors — SIL OFL 1.1
- **IBM Plex Sans Condensed** — © 2019 IBM Corp. — SIL OFL 1.1 (IBM Plex és
  marca d'IBM Corp.)
- **ChicagoFLF** — Robin Casady — domini públic (declaració literal de l'autor
  a les metadades del fitxer original, reproduïda a `static/fonts/OFL.txt`)

Les conversions a WOFF2 i els subconjunts van a càrrec del projecte i es fan
sota el que permet la mateixa SIL OFL 1.1 (modificació i redistribució
permeses).

## 4. Imatges externes referenciades

Alguns posts antics enllacen imatges allotjades en serveis de tercers (Google
Fotos, WordPress.com, etc.). Aquestes imatges **no** formen part del
repositori i es regeixen per les condicions dels seus amfitrions.

---

© 2026 Joan Linux Martínez — continguts i imatges amb tots els drets
reservats; codi sota llicència MIT.
