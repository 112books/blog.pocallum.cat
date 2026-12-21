# blog.pocallum.cat

Codi font del blog de **Pocallum** (Joan Linux Martínez), fotògraf cultural a
Barcelona: crònica fotogràfica des del 2010 en català. El lloc està fet amb
**[Hugo](https://gohugo.io)** (estàtic), es desplega a **Dinahosting** amb
rsync des de GitHub Actions, i té tema propi a `themes/blog/`.

> **Llicències en una línia:** el **codi** (tema, scripts, workflows) és
> **MIT** i el pots reutilitzar; **els continguts (textos, fotografies), la
> marca i la identitat visual queden amb tots els drets reservats**.
> Detall complet a [`LICENSE`](LICENSE) i [`NOTICE.md`](NOTICE.md).

---

## 1. Què hi ha en aquest repositori

| Carpeta | Què és | Llicència |
|---|---|---|
| `themes/blog/` | Tema Hugo complet (layouts, CSS, JS, 404, llms.txt, robots.txt) | MIT |
| `content/` | Les cròniques i pàgines del blog | © tots els drets reservats |
| `static/media/`, `static/linuxbcn-org/`, `static/images/` | Fotografies i imatges | © tots els drets reservats |
| `static/fonts/` | Tipografies autoallotjades (WOFF2) | OFL 1.1 / domini públic |
| `static/admin/` | Sveltia CMS (CMS a GitHub) + bundle autoallotjat | codi MIT / bundle MIT |
| `static/stats/` | Dashboard d'estadístiques (GoatCounter) | codi MIT / dades reservades |
| `scripts/` | Utilitats Python/shell (analítica, imatges, alts, QA) | MIT |
| `.github/workflows/` | CI/CD: staging, producció, analítica, optimització d'imatges | MIT |
| `data/` | Dimensions de les imatges (per a `srcset`) | reservat |
| `docs/`, `CLAUDE.md` | Documentació interna | reservat |

## 2. Requisits

- **[Hugo extended](https://github.com/gohugoio/hugo/releases) ≥ 0.146** (s'ha
  provat amb la 0.164 i la 0.168; el tema fa servir les funcions `llms`,
  `os.FileExists`, `resources.Get` i `minify`/`fingerprint` de Hugo Pipes).
- **Node.js** (opcional): només per a `npx pagefind` en generar la cerca.
- **Python 3** (opcional): per als scripts de `scripts/`.
- **ImageMagick + cwebp** (opcional): per generar les variants WebP/og a mà.
  Els workflows ja les generen als runners.

## 3. Arrencar-ho en local

```bash
git clone https://github.com/112books/blog.pocallum.cat.git
cd blog.pocallum.cat

# servidor de desenvolupament (amb drafts), a http://localhost:1313
hugo server -D

# build de producció
hugo --minify
npx --yes pagefind@1.5.2 --site public   # índex de cerca a public/pagefind/
```

També hi ha un menú interactiu amb les tasques habituals (status, sincronitzar,
servidor, build, deploy, nou post):

```bash
./sync-blog.sh
```

### Mode sense connexió (imatges fora del servidor)

Les imatges del llegat viuen al servidor de producció
(`https://blog.pocallum.cat/wp-content/uploads/…`). Si vols treballar
desconnectat, baixa-les a `static/uploads/` (aquesta carpeta és *gitignored*):

```bash
rsync -avz USUARI@SERVIDOR:~/www/blog/wp-content/uploads/ static/uploads/
```

## 4. Fer servir el tema en un altre lloc

El tema **encara no és un repositori independent**: viu dins de `themes/blog/`.
Pots reutilitzar-lo de dues maneres:

```bash
# A) Copiar-lo (el més simple)
cp -r themes/blog ~/el-meu-blog/themes/blog
# i al teu hugo.toml:  theme = "blog"

# B) Afegir-lo com a submòdul / mòdul de Hugo
git submodule add https://github.com/112books/blog.pocallum.cat.git vendor/blog-theme
# i muntar només el tema des del mòdul (hugo.toml → [module])
```

### Què has de canviar (la marca no s'estén amb l'MIT)

Abans de publicar, substituïx la marca i els textos propis:

1. `themes/blog/layouts/partials/header.html` i `footer.html`: el nom del lloc
   («blog.pocallum.cat»), «Powered by LinuxBCN.com» i l'any del copyright.
2. `themes/blog/layouts/partials/seo.html`: les descripcions generades
   automàticament («Crònica fotogràfica de Pocallum…») i el `Organization`
   del JSON-LD.
3. `themes/blog/layouts/partials/img.html`: les rutes `/media/` i
   `https://blog.pocallum.cat/` hi estan fixades.
4. `themes/blog/layouts/home.llms.txt` i `home.llmsfull.txt`: el mapa del lloc.
5. `themes/blog/layouts/404.html` i `themes/blog/static/images/404.jpg`.
6. `static/images/logo.svg` i `static/favicon.ico`: **substituïx-los** per
   els teus (són marca registrada visual del projecte).
7. `static/.htaccess`: les regles de paritat d'URLs són específiques del
   WordPress antic d'aquest blog (categories jeràrquiques, `/feed/`, etc.).
8. `hugo.toml`: `baseURL`, `title`, `params.author`, `params.instagram`,
   `params.facebook`, `params.webPare`, `params.defaultOgImage`,
   `params.goatcounterSite`, `params.giscus*` i el correu de `contact`/CTA.

### Què reutilitzar segons el que vulguis

- **Cerca**: `themes/blog/assets/js/cerca.js` + `layouts/_default/cerca.html` +
  el pas `npx pagefind --site public` al build.
- **SEO**: `themes/blog/layouts/partials/seo.html` (meta, Open Graph, Twitter,
  JSON-LD `BlogPosting`/`CollectionPage`/`ItemList`, canonical, noindex).
- **`llms.txt` / `llms-full.txt`**: `layouts/home.llms.txt`,
  `layouts/home.llmsfull.txt` i els tres `[outputFormats]` de `hugo.toml`.
- **Arxiu mensual**: `layouts/arxiu/list.html` + `partials/mes-cat.html`.
- **Lightbox i galeria**: `themes/blog/assets/js/main.js` +
  `.lightbox`/`.prose` a `main.css`.
- **Dashboard d'estadístiques**: `static/stats/` + `scripts/fetch-hits.py`,
  `scripts/process-analytics.py` + `.github/workflows/fetch-analytics.yml`.
- **CMS**: `static/admin/` (Sveltia + `config.yml` + CSP propi).
- **Deploy**: `.github/workflows/deploy-staging.yml` (GitHub Pages) i
  `deploy-produccio.yml` (rsync a qualsevol servidor Apache).

## 5. Configuració (`hugo.toml`)

- **`[permalinks] posts = "/:year/:month/:day/:slug/"`**: URLs amb data i slug
  (com el WordPress antic d'aquest blog). Si vols URLs curtes, canvia-ho.
- **`[permalinks.term]` / `[permalinks.taxonomy]`**: els termes queden a
  `/tag/<slug>/` i `/category/<slug>/` (singular) i els índexs a `/tags/` i
  `/categories/`. És paritat amb el WordPress antic; ajusta-ho al teu gust.
- **`[taxonomies]`**: `category = "categories"`, `tag = "tags"`. En aquest
  blog les categories són càmeres i òptiques (part del disseny de la cerca).
- **`[outputs] home`**: `HTML`, `RSS`, `llms`, `llmsfull`,
  `statstitles` (aquest últim genera `/stats/titles.json` per al dashboard).
- **`[params]`**: `author`, `description`, `brandShort` (sufix del
  `<title>`), `instagram`, `facebook`, `webPare`, `defaultOgImage`,
  `goatcounterSite`, `imatgesWebp`, `giscusRepo`, `giscusRepoId`,
  `giscusCategoryId`, `formspreeId`.
- **`[markup.goldmark.renderer] unsafe = true`**: cal perquè els posts del
  llegat contenen HTML incrustat.

## 6. Contingut

### Posts (`content/posts/*.md`)

```yaml
---
title: "2026-10-08 - Holga Week amb una Holga CFN"
date: 2026-10-08T10:11:00+01:00    # l'hora ordena posts del mateix dia
slug: "2026-10-08-holga-week"      # opcional: es genera del títol
description: "Breu descripció per a Google (màx. 155 caràcters)."
categories: ["holga-cfn"]
tags: ["analògica", "holga", "Barcelona"]
thumbnail: "/media/2026-10-08-holga-0001.jpg"      # miniatura (llistats)
thumbnail_alt: "Descripció curta de la miniatura"
image: "/media/2026-10-08-holga-0002.jpg"          # imatge de capçalera
image_alt: "Descripció curta de la capçalera"
album_url: "https://photos.app.goo.gl/…"           # opcional
draft: false
---
```

- **Nou post**: `hugo new posts/2026-10-08-titol.md` (arquetip a
  `archetypes/posts.md`).
- **Vídeos**: enganxa la URL de Vimeo o YouTube tota sola en una línia; el
  `single.html` la converteix en un `<iframe>` (YouTube amb
  `youtube-nocookie.com`). Els `{{< vimeo ID >}}` antics també funcionen.
- **Imatges**: `![text alternatiu](/media/foto.jpg)` — l'alt és obligatori
  per accessibilitat i SEO. Els espais al nom s'han de percent-encodar
  (`%20`).
- **Comentaris**: giscus (GitHub Discussions). S'activa omplint
  `giscusRepo`/`giscusRepoId`/`giscusCategoryId` al `hugo.toml`.

### Imatges i derivades

- Les imatges noves van a `static/media/` (publicades a `/media/`).
- Els workflows generen `<nom>-800.webp`, `<nom>-2500.webp` i
  `<nom>-og.jpg` (1200 px) abans del build; `partials/img.html` les anuncia
  en un `<picture>` només si el fitxer existeix.
- `data/imatges_dim.json` guarda amplada/alçada per al `srcset`
  (`scripts/optimitza-imatges.sh` / `optimitza-llegat.sh`).
- `.github/workflows/optimitza-media.yml` retalla a 2500 px les imatges de
  `static/media/` que superin aquest costat (o 1,5 MB).

## 7. Cerca (Pagefind)

```bash
hugo --minify
npx --yes pagefind@1.5.2 --site public
```

L'índex queda a `public/pagefind/` i la UI s'hi enganxa des de
`themes/blog/assets/js/cerca.js` (pàgina `/cerca/`).

## 8. Estadístiques (GoatCounter, sense cookies)

- Script: `gc.zgo.at/count.js` (a `partials/head.html`, amb SRI) + codi de
  lloc a `params.goatcounterSite`.
- Pipeline: `.github/workflows/fetch-analytics.yml` → `scripts/fetch-hits.py`
  (descàrrega paginada de `/stats/hits`) → `scripts/process-analytics.py`
  (agrega i filtra bots) → `static/stats/analytics.json`.
- Dashboard: `static/stats/index.html` (Chart.js autoallotjat a
  `static/stats/vendor/`).
- **Secret necessari:** `GOATCOUNTER_TOKEN` (token d'API de GoatCounter).

## 9. CMS (Sveltia)

- `static/admin/index.html` + `config.yml` (backend GitHub, branca `develop`,
  `media_folder: static/media`).
- Accés: **botó «Sign In Using Access Token»** amb un *fine-grained PAT* de
  GitHub (`Contents: Read and write`). L'accés es desa al navegador.
- Cal un CSP propi per a `/admin/` (vegeu `static/admin/.htaccess`).

## 10. Desplegament

| Workflow | Disparador | Què fa |
|---|---|---|
| `deploy-staging.yml` | push a `develop` | Hugo (`--buildDrafts`, baseURL de staging) + Pagefind → GitHub Pages (branca `gh-pages-staging`) |
| `deploy-produccio.yml` | push a `develop` | Hugo `--minify` + Pagefind → rsync a Dinahosting (3 intents, `--delay-updates`/`--delete-delay`) + Issue `deploy-failure` si falla |
| `fetch-analytics.yml` | cron + push de contingut | Actualitza `static/stats/analytics.json` |
| `optimitza-media.yml` | push a `static/media/**` | Retalla imatges >2500 px i torna a desplegar |

**Secrets** (Settings → Secrets and variables → Actions):

| Secret | Ús |
|---|---|
| `SSH_PRIVATE_KEY_DINAHOSTING` | clau SSH del deploy de producció (ed25519) |
| `DINAHOSTING_HOST`, `DINAHOSTING_USER`, `DINAHOSTING_PATH` | Destinació rsync (p. ex. `~/www/blog`) |
| `DINAHOSTING_KNOWN_HOSTS` | *known hosts* del servidor (evita TOFU) |
| `GOATCOUNTER_TOKEN` | API de GoatCounter per al pipeline d'analítica |

**Servidor** (Apache): el `.htaccess` de `static/` s'ha de pujar amb el lloc.
Inclou: redirect HTTP→HTTPS via `X-Forwarded-Proto`, `ErrorDocument 404
/404.html`, tipus MIME per a `.webp`, headers de seguretat (HSTS, CSP,
X-Content-Type-Options, X-Frame-Options, Referrer-Policy) i les regles de
paritat d'URLs (301). Si el teu servidor no és Dinahosting, revisa les regles
de proxy i el CSP (`static/.htaccess` i `static/admin/.htaccess`).

> ⚠️ Un push a `develop` desplega a producció. Fes servir una branca pròpia
> mentre experimentes.

## 11. Scripts

| Script | Què fa |
|---|---|
| `scripts/fetch-hits.py` | Descarrega `/stats/hits` paginat de GoatCounter (amb reintents) |
| `scripts/process-analytics.py` | Agrega i filtra bots → `static/stats/analytics.json` |
| `scripts/build-analytics-json.py` | Construeix el JSON de l'informe |
| `scripts/optimitza-imatges.sh` | Genera WebP de visualització (2500 px) sense tocar l'original |
| `scripts/optimitza-llegat.sh` | Variants 2500/800 px de tot el llegat |
| `scripts/genera-alts.py` | Omple textos `alt` buits amb un model de visió (compatible OpenAI) |
| `scripts/alts-deepseek.sh` | Drecera per a `genera-alts.py` amb DeepSeek |
| `scripts/qa-urls.py` | QA d'URLs: compara el build amb les URLs antigues |

## 12. Llicències i crèdits

- **Codi** (tema, scripts, workflows, panells): **MIT** — vegeu [`LICENSE`](LICENSE).
- **Continguts, fotografies, marca i identitat visual**: **tots els drets
  reservats** — vegeu [`NOTICE.md`](NOTICE.md) i l'[avís
  legal](https://blog.pocallum.cat/aviso-legal/).
- **Tipografies**: Inter, Syne i IBM Plex Sans Condensed (SIL OFL 1.1) i
  ChicagoFLF (domini públic) — vegeu [`static/fonts/OFL.txt`](static/fonts/OFL.txt).
- **Llibreries de tercers**: Chart.js 4.4.0 (MIT), Sveltia CMS (MIT), Pagefind
  (MIT), Hugo (Apache 2.0), giscus (MIT), GoatCounter (EUPL 1.2 modificada).

Consultes sobre llicències de continguts: **hola@pocallum.cat**.

---

Fet per [Joan Linux Martínez](https://pocallum.cat) ·
[LinuxBCN.com](https://linuxbcn.com)
