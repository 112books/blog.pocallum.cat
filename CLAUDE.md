# CLAUDE.md — blog.pocallum.cat

> Guia operativa per a Claude Code en aquest projecte.
>
> **Tasques pendents:** `docs/PENDENTS.md` (prioritzades P0/P1/P2; revisat 2026-10-20).

## Projecte

Blog personal de **Pocallum** (Joan Linux Martínez), fotògraf cultural a Barcelona. Crònica fotogràfica des del 2010: concerts, festivals, càmeres, òptiques, viatges i vida de barri. En migració de WordPress a Hugo.

**Arquitectura acordada (2026-09-14): projecte independent del web pare** (`../pocallum.cat`). Dos sites Hugo separats; el pare manté la pàgina gateway `/blog/` que enllaça aquí. No tocar el projecte pare des d'aquest repo.

**Tres entorns:**
- **A) Local** — `hugo server -D` → `http://localhost:1313` (casa i feina). Imatges baixades amb rsync a `static/uploads/` (gitignored) o apuntant a la producció.
- **B) Staging** — GitHub Pages (branca `develop`). **Les imatges es veuen allà on són ara: URLs absolutes cap al servidor de producció** (`https://blog.pocallum.cat/wp-content/uploads/...`). El WordPress continua online durant tot el desenvolupament — és la xarxa de seguretat.
- **C) Producció** — `https://blog.pocallum.cat` → **Dinahosting** (HTML Hugo + imatges al mateix docroot).

- **Producció:** `https://blog.pocallum.cat` → **Dinahosting** (servidor actual, `vl28359.dinaserver.com`). S'aprofita l'SSL i l'espai que ja paguem. El servidor també hostatja formularis de contacte i semblants.
- **Local:** `hugo server -D` → `http://localhost:1313`

---

## Llicències (decidit 2026-12-21)

Separació explícita entre **codi lliure** i **continguts reservats** (decisió de l'usuari: el tema pot ser lliure, els textos/fotografies/disseny/marca no).

| Què | Llicència | On |
|-----|-----------|-----|
| **Codi** (layouts, CSS, JS, scripts, workflows, panells, `.htaccess`, `hugo.toml` com a plantilla) | **MIT** © 2026 Joan Linux Martínez (titular triat per l'usuari: persona física) | `LICENSE` |
| **Continguts** (`content/**`), **fotografies** (`static/media/**`, `static/linuxbcn-org/**`, `static/images/**`), **marca i identitat visual** (nom Pocallum / blog.pocallum.cat, logo, favicon, composició gràfica), **dades** (`static/stats/analytics.json`, `data/**`) i **docs** (`docs/**`, `CLAUDE.md`) | **Tots els drets reservats** | `NOTICE.md` |
| **Tipografies** autoallotjades | Inter, Syne i IBM Plex Sans Condensed = **SIL OFL 1.1**; ChicagoFLF = **domini públic** (declaració literal de Robin Casady a la taula `name` del TTF original: nameID 0 + nameID 13 «Public Domain») | `static/fonts/OFL.txt` |
| **Tercers dins del repo** | Chart.js 4.4.0 (**MIT**, `static/stats/vendor/chart.umd.min.js`) · Sveltia CMS 5.26.1 (**MIT**, `static/admin/vendor/sveltia-cms.js`) | `NOTICE.md` |
| **Serveis/eines externes** | Hugo (Apache 2.0) · Pagefind (MIT) · giscus (MIT) · GoatCounter (**EUPL 1.2 modificada**; el `count.js` es carrega del CDN `gc.zgo.at`) | `NOTICE.md` |

- `themes/blog/theme.toml` ja declara `license = "MIT"` i `licenselink` → `blob/main/LICENSE` (abans apuntava a un `LICENSE` **que no existia**; s'ha creat).
- `content/aviso-legal.md`: l'apartat de propietat intel·lectual ara separa continguts/marca (reservat) del **codi (MIT)**, amb un apartat nou «Codi i llicències». Abans deia que el «codi» també era reservat, en contradicció amb `theme.toml`.
- `README.md` nou a l'arrel: guia de muntatge (requisits, local, tema en un altre lloc, què cal canviar de marca, configuració, contingut, cerca, analytics, CMS, deploy i secrets, scripts, llicències).
- **Tema publicat (2026-12-21):** https://github.com/112books/hugo-theme-pocallum — repo propi, públic, GitHub reconeix **MIT**. Conté el tema sol + `exampleSite/` + README amb tots els `[params]`. **La marca està parametritzada** (`params.brand`, `brandDomain`, `tagline`, `heroEyebrow`, `heroSub`, `authorShort`, `authorRole`, `authorBio`, `contactEmail`, `webPare*`, `poweredBy*`, `llmsIntro`, `archiveEyebrow`, `legacyImageBase`) amb el partial `partials/brand.html`.
- ⚠️ `themes/blog/` d'aquest repo i el repo del tema són **còpia idèntica**: qualsevol canvi al tema s'ha de fer als dos llocs (o passar a submòdul, pendent de decidir).
- `LICENSE` ha de ser el text MIT **net** (sense notes al mateix fitxer): si hi ha text extra, GitHub no detecta la llicència. L'abast va a `NOTICE.md`.

---

## Estat actual del WordPress (radiografia)

| Dada | Valor |
|------|-------|
| Posts | 2.353 |
| Paraules | 137.029 |
| Categories | 96 (majoritàriament càmeres i òptiques) |
| Etiquetes | 3.177 |
| Comentaris | 71 |
| Arxiu mensual | desembre 2010 → avui |
| Permalinks | `/YYYY/MM/DD/slug/` (slugs amb prefix de data) |
| Idioma | Només català |
| Pàgines fixes | Inici, About, Avís Legal, Contacte, Cerca, privacitat/cookies |

---

## Decisions preses (2026-09-14)

### 1. Tema: nou, derivat de `themes/pocallum`
- Hereta el sistema de disseny del pare: paleta (negre `#080808`, accent `#FF5500`), fonts autoallotjades (Syne, Inter, IBM Plex Sans Condensed), capçalera/peu coherents.
- **Manté els elements característics del blog actual:** cronologia, arxiu mensual, i sobretot la **cerca per càmera i òptica** — és un blog de fotògraf; la taxonomia de càmeres és ciutadana de primera classe.
- Els layouts divergeixen prou del pare per justificar tema propi, no submòdul compartit.

### 2. Hosting i flux de desenvolupament (clarificat 2026-09-14)
- **Estratègia general: desenvolupar-ho TOT al staging (GitHub Pages) i no tocar res de producció fins que tot estigui aprovat.** El WordPress queda online i intacte durant tot el desenvolupament.
- **Staging (GitHub Pages, branca `develop`):** preview del blog Hugo amb **les imatges servides des d'on són ara**, amb URLs absolutes cap al servidor (`https://blog.pocallum.cat/wp-content/uploads/...`). Aquí s'aprova el resultat.
- **Producció (Dinahosting):** docroot `~/www/blog/` — el mateix servidor on ja viuen les imatges a `wp-content/uploads`. Cap migració d'imatges, cap canvi d'URL.
- **Local:** `hugo server` (imatges via rsync `imatges_locals` o directes cap a la producció).
- Motius del canvi vs. GitHub Pages com a producció: 2,3 GB d'originals no hi caben (límit 1 GB); Dinahosting ja té SSL + espai + les imatges + els formularis; i les URLs d'imatge incrustades des del 2010 queden al mateix lloc.

### 2b. SEQÜÈNCIA DE TALL (crucial — ordre obligatori, lliçó apresa del pare)

El tall a producció es fa **només quan el staging està complet i aprovat**, i exactament en aquest ordre:

1. **BACKUP COMPLET previ** (obligatori abans de tocar res): boleà complet de la BD del WordPress + còpia íntegra dels fitxers de `~/www/blog/` (incloent `wp-content/uploads`, 3,4 GB) a un destí fora del servidor. El WordPress actual és la xarxa de seguretat de tot el procés.
2. **Deploy del Hugo a producció:** pujar el `public/` del Hugo al docroot `~/www/blog/` amb rsync, **mantenint `wp-content/`** (les imatges no es mouen).
3. **Verificar el build a producció** — crawlar `https://blog.pocallum.cat` contra l'Hugo local i recolzar-se en el checklist de la fase 6 (QA 1:1 URLs + imatges). **Sense aquesta verificació no es toca res més.**
4. **Només aleshores:** apagar i esborrar el WordPress — retirar el nucli (admin, includes, lesinits, `wp-login.php`, plugins) **conservant sempre `wp-content/uploads`** (les imatges continuen servint des d'allà). El DNS i el domini no es toquen (ja apunten al servidor).

> **Regla d'or:** 1) backup → 2) deploy HTML → 3) verificar producció 1:1 → 4) esborrar el WP. **Mai** en ordre diferent. El WordPress **no s'esborra** fins que el Hugo estigui publicat i verificat a la mateixa URL.

### 2c. PRODUCCIÓ — REGLA ABSOLUTA (2026-09-15, arran d'una violació)

> **MAI es toca producció (`blog.pocallum.cat` / Dinahosting / qualsevol acció sobre el servidor) sense la DOBLE VERIFICACIÓ explícita de l'usuari.**

Això inclou, sense excepció:
- **Pushear a `develop`** quan el workflow `deploy-produccio.yml` hi estigui actiu — cada push desplega a producció. **Avisar SEMPRE abans de cap push**, i el push només amb el vistiplau de l'usuari.
- **Qualsevol acció sobre el servidor** (SSH, rsync, descàrregues, esborrats, canvis de fitxers): **preguntar primer**, esperar resposta, i descriure exactament què es farà abans de fer-ho.
- Descarregar, copiar o moure dades del servidor a un altre lloc: només amb permís previ explícit.

Els canvis que **no** requereixen verificació: treball local, staging (GitHub Pages), commits al repo, i qualsevol cosa que no toqui ni desplegui.

Història per no repetir-la: el 2026-09-15 es va desplegar a producció amb un sol push a `develop` sense avisar l'usuari, i es van descarregar 3,5 GB del servidor sense permís. Dues violacions de confiança que no es poden repetir. El control l'ha de tenir sempre l'usuari.

### 3. Comentaris
- Els **71 comentaris llegats es congelen** com a contingut estàtic dins dels posts.
- Per a comentaris nous: **servei extern — giscus** (recomanat): open source, sobre GitHub Discussions, sense cookies ni tracking, integrable a GitHub Pages. Requereix compte GitHub per comentar (fricció acceptable: 71 comentaris en 15 anys). **Pendent de validació en fase de tema; si no s'adopta, el blog queda sense comentaris nous.**
- Descartat: Disqus (tracking, contra la filosofia del projecte).

### 4. Imatges: romanen al servidor de producció
- Les imatges **no es copien al repo**: es queden a `~/www/blog/wp-content/uploads/` i el Hugo les referencia amb rutes relatives (`/wp-content/uploads/...`) — cap canvi d'URL.
- **Staging:** els posts hi mostren les imatges amb **URLs absolutes al servidor** (`https://blog.pocallum.cat/wp-content/uploads/...`).
- **Local:** mode sense connexió mitjançant rsync a `static/uploads/` (gitignored).
- Posts nous: imatges a `static/uploads/` o page bundles (publicades com a `/uploads/...`), a decidir en fase de tema.
- **Model d'imatges del post (des de fase 3):**
  - **Imatge miniatura** (`thumbnail:` al frontmatter): prové de `_thumbnail_id` al WP → adjunt → `guid` (URL). Sempre al servidor local: `/wp-content/uploads/...`. S'usa als llistats (home, arxiu, categories, cerques). **Si no hi ha miniatura, s'usa la principal.**
  - **Imatge principal** (`image:` al frontmatter): primer `<img>` del contingut. Sovint `lh*.googleusercontent.com` (enllaços a àlbums de Picasa/Google Fotos que enllacen a la foto completa). S'usa a la capçalera del post.
  - Les dues **no sempre coincideixen**; sovint la miniatura és una versió local i la principal és un hotlink a Google Fotos.

### 5. Vimeo: posts i vídeos nous
- **3 posts amb shortcode `[vimeo ID w=W h=H]`** al llegat. L'eina de conversió escapa l'shortcode; l'iframe renderitzat ja queda al contingut (l'WordPress l'havia emès abans de l'export).
- **Estratègia per a vídeos nous:** usar un shortcode Hugo `{{< vimeo ID >}}` o un **render hook de links** (`_markup/render-link.html`) que detecti automàticament URLs `vimeo.com/XXXX` i les embedi — ambdues opcions per decidir en fase de tema. L'objectiu és poder posar la URL de Vimeo directament al contingut i que Hugo l'empotri sense edicions addicionals.

### 6. Imatges: optimització mantingent qualitat
- **Som fotògrafs: alta qualitat sempre.** Les originals mai es destrueixen ni es toquen.
- **Llegat:** les imatges existents NO es processen (rutes i bytes tal qual).
- **Nous posts:** optimitzar a WebP abans de pujar al servidor (qualitat ~85, llarg màxim ~2400px per a display; les originals es guarden com a arxiu). Equival al `scripts/convert-images.sh` del pare.
- Si mai es vol optimitzar el llegat, només com a còpia de display a sobre, mai substituint l'original.

---

## Stack tècnic (previst)

| Capa | Tecnologia |
|------|-----------|
| SSG | Hugo v0.164+ extended |
| Tema | Custom `themes/blog/` (derivat del sistema pocallum) |
| CSS | Vanilla CSS amb custom properties (cap framework) |
| JS | Vanilla JS mínim |
| Idioma | Només català |
| Hosting | Producció: Dinahosting (`~/www/blog/`) · Staging: GitHub Pages · Local: hugo server |
| Cerca | Pagefind (indexació estàtica) |
| Analytics | GoatCounter (sense cookies, GDPR) + dashboard `/admin/` |
| Comentaris | giscus (pendent de validació) |
| DNS/Domini | Dinahosting (DNS + docroot de producció) |

---

## Comandes útils

```bash
# Menú interactiu (status, sync, server, build, deploy, nou post)
./sync-blog.sh

# Nou post (equivalent a l'opció p del menú; data i slug amb prefix)
hugo new posts/2026-09-14-titol.md

# Build de producció (minificat)
hugo --minify

# Servidor local amb drafts
hugo server -D

# Post-processament conversió (afegeix thumbnail, image, tags)
python3 migration/post-processa.py
```

- Els posts nous porten **prefix de data al nom de fitxer i al títol** (`2026-09-14-titol.md` → URL `/2026/09/14/2026-09-14-titol/`), com al WordPress.
- El repo GitHub és `112books/blog.pocallum.cat` (privat→public 2026-09-14, perquè el pla Free no suporta Pages en repos privats). Branques `main` (codi) i `develop` (desplega staging). Staging: `https://112books.github.io/blog.pocallum.cat/`.

---

## Resultats conversió (2026-09-14)

### Eina: `wordpress-export-to-markdown` v3.0.5
- Execució (segona, definitiva): `npx wordpress-export-to-markdown@3.0.5 --input migration/export.xml --output migration/wpfull --frontmatter-fields "title,date,slug,categories,tags,excerpt,author,draft" --save-images none --wizard false --post-folders false`
- **2.353 posts** publicats (i **10 drafts** a `_drafts/`) a `migration/wpfull/posts/`
- **6 pàgines fixes** migrades directament des de `migration/pages/*.xml` al post-processament
- **Alerta:** el CLI per defecte del servidor (PHP 7.0) no executa l'export actual; fer servir `/opt/php-8.2/bin/php /usr/local/bin/wp ...`

### Troballes importants
1. **Tags**: la segona execució sí que els extreu (843 posts); el post-processament els reescriu des de l'XML igualment (font canònica).
2. **`coverImage` buit**: l'eina no mapeja `_thumbnail_id` → imatge. El post-processament extreu la miniatura de `_thumbnail_id` → adjunt → `guid`.
3. **Vimeo shortcodes escapats**: `\[vimeo ID w=W h=H\]` → convertits a `{{< vimeo ID >}}` (3 posts; es consumeix la barra inversa).
4. **Frontmatter generat**: title, date, slug, categories, author, tags, thumbnail, image. Darrere: contingut Markdown amb imatges en format `![alt](url)`.
5. **Slugs URL-encoded del WP (~18 posts)**: reescrits al valor original (`forc%cc%a7at`) per a paritat d'URLs; `excerpt` eliminat (corromput a la font).

### Post-processament fet
Script `migration/post-processa.py` (executat 2026-09-14, segona execució completa):
- ✅ `tags:` afegit des de l'XML (font canònica) — **843 posts**
- ✅ `thumbnail:` de `_thumbnail_id` → adjunt → `guid` — **2.349 posts** (2 recuperats per WP-CLI perquè l'adjunt no era a l'XML)
- ✅ `image:` del primer `<img>` del contingut — **2.323 posts**
- ✅ Shortcodes `\[vimeo ID w=W h=H\]` → `{{< vimeo ID >}}` (3 posts)
- ✅ `excerpt` **eliminat** (196 posts corromputs a la font: accents → `??` al propi XML del WP)
- ✅ **Slugs URL-encoded del WP (~18 posts):** el WP guarda `forc%cc%a7at` (= `forçat`); es reescriu el `slug:` del frontmatter al valor original per a paritat d'URLs. Verificat vs WP viu (200/404).
- ✅ Pàgines fixes (6 publicades) migrades a `content/*.md`; **3 buides al WP** (aviso-legal, privacitat, cookies) esperen contingut legal.

**Materials:** `migration/` (gitignored): XML posts (56 MB) + XML pàgines (24 KB) + `wpfull/posts/` (2.353 posts + 10 drafts a `_drafts/`). Els drafts no es copien a `content/posts/`.

**Reexecució:** `python3 migration/post-processa.py` regenera `content/posts/` des de `migration/wpfull/posts/` (idempotent). Les 2 miniatures recuperades per WP-CLI s'apliquen amb un script manual (detalall a `INFORME-MIGRACIO.md`).

---

## Requisits d'URLs (crític per SEO)

**Els permalinks han de ser idèntics als del WordPress.** Configuració Hugo:

```toml
[permalinks]
  posts = "/:year/:month/:day/:slug/"
```

- El slug conserva el prefix de data (`2026-08-24a28-escapada-a-taull`) — ve del WordPress tal qual.
- RSS a `/feed/` (subscritors existents).
- Pàgines fixes a les mateixes rutes: `/about/`, `/aviso-legal/`, `/contact/`, `/cerca/`, `/politica-de-privacidad/`, `/politica-de-cookies/`.
- QA abans del tall: crawlar el WordPress actual vs el Hugo local i verificar resposta 200 a 1:1 per cada URL.

---

## Taxonomies (previst)

```toml
[taxonomies]
  category = "categories"   # inclou càmeres i òptiques (estructura actual)
  tag      = "tags"
```

- **Cerca per càmera/òptica:** requisit destacat per l'usuari. Durant la conversió es valorarà si convé separar la taxonomia `camera` de `category` (les categories actuals són majoritàriament marques i models), però **mai abans de tenir l'exportació analitzada**. Canvi de taxonomia = canvi d'URLs d'arxiu; documentar-ho si es fa.
- Arxiu mensual: índex per any/mes (l'actual sidebar de WordPress va de desembre 2010 a avui).

### Canvi d'URLs d'arxiu executat (2026-09-15, auditoria SEO) — DOCUMENTAT

**Context:** el WP servia els tags a `/tag/<slug>/` (flat) i les categories a `/category/<pare>/<fill>/` (jeràrquic: 85 fills sota 3 pares — `camara`, `optioca`, `publicacions`; cap top-level). El Hugo inicial els va generar als plural (`/tags/`, `/categories/`) i aplanats → **3.114 URLs amb 15 anys d'indexació trencaven** (Wayback: 2.908 tags + 259 categories històriques).

**Solució (paritat màxima + 301):**
- `hugo.toml [permalinks.term]`: `tags = "/tag/:slug"`, `categories = "/category/:slug"` (paritat exacta per als 3.020 tags) + `[permalinks.taxonomy]` manté els índexs a `/tags/` i `/categories/` (el browser de càmeres no es mou).
- `.htaccess` (mod_rewrite): 301 de les jeràrquiques WP → aplanades (`/category/<pare>/<fill>/` → `/category/<fill>/`, + `/page/N/` i `/feed/`), cas especial `horsman-8x10″` (nicename WP amb U+2033 → Hugo `horsman-8x10`), `/category/publicacions/` → `/categories/`, i 301 dels plurals provisionals (`/tags/<x>/` → `/tag/<x>/`, `/categories/<x>/` → `/category/<x>/`).
- `/feed/` del WP es serveix via rewrite intern a `/feed.xml` (subscriptors existents) + 301 `/comments/feed/`.
- **Tag no coberts:** ~12 tags Wayback que el WP final ja no tenia en cap post publicat → 404 honest (Google els poda).
- **`llms.txt`** (conveni per a cercadors d'IA): output format `llms` a la home → `layouts/home.llms.txt` amb mapa del lloc + 15 darreres cròniques.
- **robots.txt:** template propi (`themes/blog/layouts/robots.txt`) amb `Disallow:` buit (allow all, cercadors i crawlers d'IA explícitament benvinguts) + línia `Sitemap:`.
- **seo.html:** og:image ara prioritza `thumbnail:` (local, fiable) sobre `image:` (sovint hotlink Google); descriptions amb `plainify | trim` (text net, sense `\n` inicial); og:type `website` a totes les pàgines no-post; **self-canonical a `/page/N/`** (abans canonicalitzava a l'arrel → Google desindexava la paginació).
- **Pendent de l'usuari:** token de verificació de Google Search Console (cap meta `google-site-verification` al HTML actual; si el GSC del WP era via meta tag de Yoast, s'ha perdut amb el WP — cal re-verificar el domini, via meta tag o DNS TXT).

---

## Pla de migració (fases)

1. ✅ **Exportació** — XML complet de WordPress + còpia de `wp-content/uploads`. **Mesurar mida total d'imatges** (ja fet: 3,4 GB totals; 2,3 GB originals → decisió Dinahosting).
2. ✅ **Scaffolding** — `hugo new site`, `hugo.toml` amb permalinks idèntics, taxonomies, RSS.
3. ✅ **Conversió** — XML → Markdown (`wordpress-export-to-markdown` v3.0.5). **2.353 posts (i 10 drafts)** a `content/posts/` amb `tags`, `thumbnail`, `image` i Vimeo resos; pàgines fixes migrades. Materials i script a `migration/` (gitignored).
4. ✅ **Tema** — llistat cronològic (portada hero + galeria 8 posts), single amb tira Netflix, arxiu mensual, taxonomies/categories, cerca Pagefind, pàgines fixes (about/contacte/cerca) amb fons hero. Stats animats portada. Lightbox, mosaic. RSS, comentaris estàtics.
5. ✅ **Pàgines fixes** — About, Contacte, Cerca implementades. Avís Legal, Privacitat i Cookies: frontmatter creat, contingut legal pendent.
6. ✅ **QA** — `scripts/qa-urls.py` (2026-09-15): primera passada 2.360 URLs, 9 Hugo 404 per interpunt `·` (slugs percent-encoded `%c2%b7` al frontmatter — desxifrats al caràcter real, commit `bce1b88bd`; l'script ara percent-encoda els paths). **Passada final: 2.360/2.360 = 100%** local vs producció.
7. ✅ **SEO** — partial `seo.html` centralitzat (robots, description truncada 155, OG, Twitter, JSON-LD dict+safeJS). Meta descriptions Yoast injectades (271 posts). Title-seo injectat (130 posts). Verificat amb json.loads a tots els posts. Commit `9ec8e8258`.
8. ✅ **CMS** (2026-09-18) — Sveltia CMS operatiu a staging i producció (login GitHub via GitHub App, `app_id` configurat). Vegeu § Pla CMS.
9. ✅ **Deploy** (2026-09-15) — pujar el `public/` del Hugo al docroot de Dinahosting (`~/www/blog/`), substituint el WordPress però **mantenint `wp-content/uploads`** (les imatges no es mouen). **FET: producció 100% verificat (25/25 URLs reals del sitemap → 200; 2.353 posts, 94 categories, 3.021 tags).** El WordPress queda congelat online fins a l'apagat acordat.

**Sessió 2026-09-15 — afegits:**
- **Pàgina 404** del blog adaptada de la del pare (`themes/blog/layouts/404.html` standalone): fons foto `static/images/404.jpg` + overlay, logo `blog.pocallum.cat`, títol "Aquesta foto no s'ha fet.", suggeriments = 3 últimes cròniques amb miniatura (thumbnail). CSS `e404-*` a `assets/css/main.css`. Imatge idèntica a la del pare.
- **Fix rsync exit 23** a `.github/workflows/deploy-produccio.yml`: afegit `--exclude='.well-known/'` (no pot esborrar `.htaccess` per permisos) i `--omit-dir-times` + `--no-perms` (solució definitiva). Abans cada deploy acabava amb `exit code 23` encara que els fitxers es pugessin bé; ara surt net.
- **`.htaccess` amb ErrorDocument 404** (`static/.htaccess`): cal perquè Dinahosting/Apache serveixi la 404.html de Hugo en lloc de la pàgina per defecte.
- **CMS: els 2.027 posts (no 2.353)** que mostra Sveltia és límit de paginació de l'API de GitHub llistant una carpeta enorme — **no és pèrdua de dades**. Els 2.353 fitxers són tots al repo i es renderitzen bé. Impacte: només si volguessis editar un dels 326 "fantasma" caldria fer-ho per git.
- **Favicon (2026-09-15):** `static/favicon.ico` = **el del pare, marca LinuxBCN** (l'entitat que desenvolupa el web, amb crèdit al footer del pare) — copiat byte a byte de `../pocallum.cat/static/favicon.ico` (16+32, PNG-in-ICO). Enllaçat amb `?v=2` (bust de caché) al `head.html` i al `404.html` juntament amb el SVG propi (`/images/logo.svg`) pels navegadors moderns. Abans Safari no mostrava res (no suporta favicons SVG).
- **Analytics (2026-09-15):** tres bugs arreglats al pipeline GoatCounter → dashboard `/stats/`: (1) el workflow antic commiteja amb `[skip ci]` i push via GITHUB_TOKEN que **no dispara workflows** (protecció anti-bucle GitHub) — ara commiteja a `develop` i cala `deploy-staging.yml` + `deploy-produccio.yml` explícitament; (2) `/stats/hits?limit=100` només tornava el top-100 paths de l'any — ara `scripts/fetch-hits.py` pagina amb `exclude_paths` (path_id) fins `more=false`: **525 paths / 1.206 visites** vs 100/719 d'abans; (3) cron fora punta (`17 * * * *`, GitHub descarta runs a `:00`). Nota: el pare té el mateix bug del top-100 pendent. Recordatori: **mai posar `[skip ci]` (ni al cos!) en commits que han de disparar workflows**.
- **L'error "Broken pipe" del primer deploy** no era pèrdua: era connexió tallada en transferència; un rsync incremental en completà la resta.
- **Incident 2026-10-02 — cerca de producció trencada + deploy fallit sense avís.** El deploy del 02/10 02:18 (disparat per `workflow_dispatch` de `github-actions[bot]`, no per un push) va fallar a mig rsync (`Broken pipe`) mentre transferia `pagefind/index/*.pf_index`; amb `--delete` i transferència en directe la web va quedar a mitges (`pagefind-entry.json` i `.pf_meta` nous, índex 404) → **Pagefind donava 0 resultats** (staging no es va veure afectat, fa servir `peaceiris`). Com que l'actor era un bot, GitHub no va avisar ningú. **Fixes a `deploy-produccio.yml`:** (1) rsync amb `--delay-updates` + `--delete-delay` (canvis i esborrades s'apliquen al final → un tall a mig camí ja no deixa la web trencada), `--partial`, `--timeout=120`, `ServerAliveInterval` i **reintent automàtic (3 intents)**; (2) job `notifica` amb `if: failure()` que obre (o comenta) un **Issue de GitHub etiquetat `deploy-failure`** i menciona `@112books` → avís garantit encara que el run el dispari un bot. Mateixa `notifica` a `deploy-staging.yml`. Verificat post-deploy amb Chrome headless (CDP): `?q=barcelona` → 2.224 resultats.
- **Follow-up 2026-10-02 — contrast de la cerca i imatges del llegat blocades pel CSP.** (1) Pagefind carrega el seu CSS després del tema i el seu `:root` torna a definir `--pagefind-ui-text:#393939` → el títol dels resultats quedava fosc sobre fosc; fix a `themes/blog/assets/css/main.css`: variables `!important` a `:root, .pagefind-ui` + selectors explícits per `.pagefind-ui__result-link` i `.pagefind-ui__message` i hover en accent. (2) `pocallum.files.wordpress.com` fa 302 → `pocallum.wordpress.com`, host que no era a `img-src` del CSP → imatges del llegat blocades; afegit `https://*.wordpress.com` a `img-src` i `https://giscus.app` a `style-src` (giscus injecta `default.css`). Verificat amb Chrome/CDP: amb el CSP vell la imatge queda a `naturalWidth=0`; amb el nou carrega (143×300), i els resultats passen a `#f0f0f0`.
- **Auditoria d'imatges (2026-10-02).** 3.404 originals locals → **100% 200**; 4.783 variants WebP `-800`/`-2500` → **100% presents**; 1.690 imatges externes → **19 trencades** (10 de `pocallum.cat/sites/default/files/*` — rutes velles Drupal del web mare, post *Pinhole Day 2017*; 4 d'`awpcp.org`; 2 de Google Photos caducades; 3 d'altres). Pendent de reparar/rehostar.
- **Auditoria SEO/IA (2026-10-02) — `docs/AUDITORIA-SEO-IA-2026-10-02.md`.** Actualitza la del 29/09. Molts P0 ja aplicats i verificats (sitemap sense `noindex`, redirects HTTPS, 0 descripcions buides, `/admin/` noindex, WebP actiu, hub `/categories/` al menú). **Implementat i desplegat (`a7a2ee9a23`):** (1) sufix curt del `<title>` (` · Pocallum`) → títols de post > 60 car. del **84% al 31%** (mediana 77→50); (2) **CTA de contacte** al final de cada post; (3) JSON-LD `CollectionPage`/`ItemList` a termes i hubs de taxonomia; (4) `robots.txt` amb 15 agents d'IA explícits (`Allow: /`); (5) **`llms-full.txt`** (584 KB, 3.231 entrades) + `<link rel=llms>`/`rel=llms-full`; (6) `rel="me"`/`sameAs` blog↔pare i enllaç al hub `/tags/` al peu.
- **CTA final (2026-10-02).** Bloc curt al final dels posts: «Soc en **Joan Linux**, fotògraf de cultura en directe. / Tens un concert, festival o espectacle? hola@pocallum.cat» (correu obfuscat com a `/contact/`; **sense URL**). Commits `be48a68f17`, `32d4316120`, `df48a2a306`. El nom complet «Joan Linux Martínez» es manté a footer/schema/about/llms i el nom fiscal «Joan Linux Martínez i Serres» als textos legals.
- **og:image amb imatges del CMS (2026-10-19):** quan un post nou es comparteix, el preview sortia sense foto. Causa: el camp `thumbnail`/`image` apunta a l'original de `static/media/` (fins a 8,7 MB i 5616 px — WhatsApp/Facebook/X no se'l baixen). Fix: els dos workflows de deploy generen ara una derivada `<nom>-og.jpg` (1200 px, q82, ~90 KB) al mateix pas que els WebP, i `partials/seo.html` l'anuncia si existeix (`os.FileExists`); si no existeix, cau a l'original com abans. Les derivades no es commitejen (es generen al runner abans del build, com els WebP).
- **Límit de 2500 px i pes de les imatges (2026-10-19):** el workflow `optimitza-media.yml` s'executa en cada push que toca `static/media/**` (i a mà amb `workflow_dispatch`): tota imatge amb el costat més llarg > **2500 px** o > **1,5 MB** es reescriu al repo (2500 px màxim, JPG q85) i s'esborren les variants `-800.webp`/`-2500.webp` velles perquè el deploy les refaci; després fa commit i llança els dos deploys. És idempotent. Decisió de l'usuari (2026-10-19): **no cal conservar l'original al repo** (l'arxiu bo és al catàleg de Lightroom). Passada inicial feta: 7 fitxers, 19,8 MB → 5,1 MB (−74 %). Complement a `img.html`: la variant de 2500 px s'anuncia pel fet que el `.webp` existeixi, no perquè hi hagi dimensions a `data/imatges_dim.json` (abans els posts del CMS servien el hero a 800 px).
- **Text alt (2026-10-20):** el CMS té ara els camps **`thumbnail_alt`** i **`image_alt`** (si es deixen buits, s'usa el títol: `img.html` al hero, a les miniatures, al llistat i a `og:image:alt`). Per omplir els **2.362 alts** que falten al llegat hi ha `scripts/genera-alts.py` (qualsevol endpoint compatible OpenAI via `OPENAI_API_KEY`/`OPENAI_BASE_URL`/`ALT_MODEL`; `--dry-run`, `--limit`, `--backup`; només toca imatges amb alt buit i és idempotent). Provat amb un servidor de prova; **pendent la clau d'API** per fer el pilot de 20 imatges. Proveïdor: **DeepSeek** (l'API accepta imatges; `OPENAI_BASE_URL=https://api.deepseek.com`, `ALT_MODEL=deepseek-flash`). Runbook per fer-ho amb OpenCode: `docs/ALTS-AMB-OPENCODE.md` i drecera `scripts/alts-deepseek.sh`.
- **Pendent SEO (2026-10-02):** 19 imatges externes trencades; 2.368 imatges de post sense `alt`; `google-site-verification` (token de l'usuari); afegir `Sitemap:` al `robots.txt` del web mare (repo separat).
- **Incident 2026-10-05 — `fetch-analytics` fallit (tots els jobs).** El job `fetch` va fallar a `Commit analytics` en fer `git push` a `develop`: `remote: fatal error in commit_refs` (error transitori del servidor de GitHub, no protecció de branca). Run `37337429621`. Abans, el 2026-09-25 (run `36143260976`) el mateix workflow havia fallit per `urllib.error.URLError: Connection reset by peer` dins `scripts/fetch-hits.py` (l'`urllib` no reintentava). **Fixes:** (1) `scripts/fetch-hits.py` reintenta el GET amb backoff exponencial (5 intents, ≤15 s) per errors de xarxa i 5xx/429; els 401/403 no es reintenten; (2) el pas `Commit analytics` reintenta `git pull --rebase origin develop` + `git push` fins a 5 cops amb espera creixent, i només marca `changed=true` si el push ha reeixit. Verificat localment (simulació de push que falla 2 cops i al 3r va; push que sempre falla → exit 1) + `py_compile`, `yaml.safe_load` i `bash -n`. Com que els `schedule` s'executen des de `main`, el fix del workflow també s'ha de sincronitzar a `main`. **Pujat el 2026-10-05:** `develop` `c4a35137ab..92c814e236` (deploy de producció OK) i `main` `943173efd7..d1a0a582a8` (només els 2 fitxers funcionals, atès que `main` va 146 commits enrere de `develop`). Verificat end-to-end amb un `workflow_dispatch` manual (run `37345639315`, success: fetch → process → commit → push → trigger deploys).
- **Auditoria 2026-09-15 (accessibilitat + responsive + seguretat)**: fixes aplicats (skip-link contrast AA, focus trap lightbox, nav hidden, fletxes mòbil, tancament lightbox amb reduced-motion) + headers de seguretat (HSTS, X-Content-Type-Options, X-Frame-Options, Referrer-Policy). **Redirect HTTP→HTTPS (fix 2026-09-17):** el primer intent amb `%{HTTPS} off` buclava perquè Apache rep HTTP intern del proxy. **Però el proxy SÍ envia `X-Forwarded-Proto`** (verificat empíricament amb un `check-headers.php`): `http` vs `https`. Solució a `static/.htaccess`: `RewriteCond %{HTTP:X-Forwarded-Proto} ^http$` → `301` a HTTPS amb `E=NO_CACHE:1` + `Header Cache-Control no-store` (evita que Varnish cachegi el 301 i el serveixi a clients HTTPS → bucle). No cal el panell de Dinahosting.

**Sessió 2026-09-15 (tarda) — QA final + auditoria SEO/GEO/AEO:**
- **QA 1:1 completada: 2.360/2.360 = 100%** (detall a la fase 6).
- **`[skip ci]` al cos del commit = salt de workflows**: el commit `14c4b9a34` portava el text literal al cos i GitHub va saltar TOTS els workflows del push. Regla: mai posar `[skip ci]` enlloc del missatge si has de disparar workflows.
- **fetch-analytics.yml reescrit**: checkout `ref: develop`, commit d'`analytics.json` a develop + triggers explícits `gh workflow run` dels dos deploys (push via GITHUB_TOKEN no engega workflows), cron `17 * * * *` fora punta; merge develop→main perquè els scheduled corrin des de la branca per defecte.
- **`scripts/fetch-hits.py` nou**: `/stats/hits?limit=100` només torna el top-100 paths de l'any → pagina amb `exclude_paths` (path_id CSV) fins `more=false`: **525 paths / 1.206 visites**. El pare té el mateix bug pendent.
- **Footer: "Powered by LinuxBCN.com"** amb enllaç, com al pare (atribució al desenvolupador).
- **Auditoria SEO/GEO/AEO + paquet de fixes (commit `942f30f8f`)** — detall complet a la secció "Canvi d'URLs d'arxiu executat". Troballes crítiques: 3.114 URLs d'arxiu trencades (tags/categories), `/feed/` 404, robots.txt sense Sitemap, descriptions amb `\n` inicial, `/page/N/` canonicalitzant a l'arrel. Fixes: paritat exacta `/tag/:slug` + `/category/:slug`, 301s al `.htaccess` (jeràrquiques WP, plurals provisionals, `/feed/` via rewrite intern), robots.txt propi, **llms.txt** (conveni IA), og:image = `thumbnail` → `image` → **fons de portada** (imatgeFons, LC-A 2025) → default, self-canonical a paginació, og:type `website` a llistes, enllaços de termes via `.GetTerms`.
- **Bug Hugo detectat**: `X | trim C` executa `strings.Trim(C, X)` (ordre invertit amb el pipe) en aquesta versió → usar `strings.TrimSpace` (pipe-safe).
- **Pendent de l'usuari (SEO):** token de verificació GSC (cap meta `google-site-verification`; cal re-verificar domini via meta tag o DNS TXT).

### ✅ RESOLT — HTTP→HTTPS redirect (fix aplicat i verificat 2026-09-17)

**Actualització 2026-09-16 (canvi d'arquitectura, confirmat per l'usuari):** `pocallum.cat` (el pare) **ja no és a GitHub Pages — migració permanent a Dinahosting**, mateix servidor que `blog.pocallum.cat`. `@`/`www` de `pocallum.cat` apunten ara a Dinahosting de forma definitiva (no és el ball temporal de DNS que preveia el pla original). Let's Encrypt acabat d'activar per a `pocallum.cat` al panell; per a `blog.pocallum.cat` ja es renovava automàticament (confirmat abans). **Cap pas de revert de DNS pendent** — els punts 1-3 i 5-7 del pla original ja no apliquen.

**Fix (2026-09-17):** el redirect ja està resolt via `.htaccess` usant `X-Forwarded-Proto` (verificat que el proxy de Dinahosting SÍ l'envia, amb un `check-headers.php` → HTTP: `http` / HTTPS: `https`). Regla: `RewriteCond %{HTTP:X-Forwarded-Proto} ^http$` → 301 a HTTPS, amb `E=NO_CACHE:1` + `Header Cache-Control no-store` perquè Varnish no cachegi el 301 i el serveixi a clients HTTPS (bucle). **Comprovat en producció:** `http://...` → 301 → `https://...` 200, sense bucle, i totes les cadenes de paritat (tags/categories/feed) acaben a HTTPS. **No cal activar res al panell de Dinahosting** per a aquest redirect.

**Nota important:** aquest canvi és al domini/DNS del **projecte pare** (`pocallum.cat`), no d'aquest repo — es documenta aquí només perquè afecta l'estat compartit del servidor Dinahosting. Si cal actualitzar l'arquitectura descrita a `../pocallum.cat/CLAUDE.md` (que fins ara assumia GitHub Pages com a producció del pare), és feina d'una sessió al repo pare, no d'aquí.

**Estat verificat (17/09/2026):**
- `https://blog.pocallum.cat` → HTTP/2 200, cert Let's Encrypt renovant-se automàticament
- `https://pocallum.cat` → servit des de Dinahosting, Let's Encrypt acabat d'activar
- `http://blog.pocallum.cat` → **301 → HTTPS (RESOLT)**
- `http://pocallum.cat` → a verificar (probablement mateix cas pendent al pare, que comparteix proxy)

---

## Dashboard d'estadístiques (`/admin/`)

Replicar el dashboard del pare: `static/admin/index.html` autocontingut (estètica pocallum, protegit per contrasenya SHA-256) + `static/admin/analytics.json` generat cada hora per GitHub Actions des de l'API de GoatCounter.

- **Referència:** repo `../goatcounter-dashboard` i implementació del pare (`../pocallum.cat/static/admin/`, `scripts/`, `.github/workflows/fetch-analytics.yml`)
- **GoatCounter existent:** el blog ja té GoatCounter configurat al WordPress (`wp-admin → goatcounter-wp` → site code `pocallum-blog`; verificat directament al HTML que emet el WP: `data-goatcounter="https://pocallum-blog.goatcounter.com/count"`). **Reaprofitarem el site ja creat** (mateix codi) en lloc de crear-ne un de nou. El `hugo.toml` ja té `goatcounterSite = "pocallum-blog"` — **no canviar-lo**. Falta afegir el `GOATCOUNTER_TOKEN` al repo (secret de GitHub Actions), pendent.
- **Implementació:** fases 4–5, un cop el tema estigui en marxa
- **⏳ Pendent (demanat per l'usuari, 2026-09-15):** afegir al dashboard el **gràfic de visites per dia de la setmana** (i per hora del dia) — important per decidir **quin dia/hora publicar**. Cal agregar la dimensió temporal dels hits (camp `Time` del `/stats/hits` de GoatCounter) al `process-analytics.py` i pintar el gràfic a la primera pàgina del dashboard.
- **Chart.js autonallotjat (fix 2026-09-17):** el dashboard carregava Chart.js des de `cdn.jsdelivr.net`, que el CSP (`script-src 'self' ...`, sense jsdelivr) bloquejava → els gràfics no es pintaven. Fix: `static/stats/vendor/chart.umd.min.js` (v4.4.0, SRI verificat `sha384-e6nUZLBkQ86NJ6TVVKAeSaK8jWa3NhkYWZFomE39AvDbQWeie9PlQqM3pmYW5d1g`) referenciat com a `vendor/chart.umd.min.js`. Deploy via push a `develop` (commit `1890f7dbac`). Si mai es puja el dashboard, **no tornar a apuntar a cap CDN**. El pare té el mateix problema pendent (`../pocallum.cat`).
- **Abast de les dades (2026-10-05):** la primera visita registrada a GoatCounter (`pocallum-blog`) és del **7 de juliol de 2026** (camp `data-first-hit-at` de la pàgina del panell = 1783416888 UTC). El workflow consulta una finestra mòbil de 365 dies, així que l'etiqueta «Total any» podia mostrar un rang anterior a l'inici real de la recollida. Afegida una nota `.data-note` a `static/stats/index.html` que ho explica, i `CFG.dataStart = '2026-07-07'` fa que el subtítol del KPI mostri el rang efectiu (pex. 7 jul. 2026 – 5 oct. 2026). Si el `dataStart` mai canvia, cal actualitzar la nota i la constant alhora.
- **Investigació «zero visites» (2026-10-05, 18:57–19:28):** l'usuari va publicar posts i veia 0 visites. Comprovacions: (1) el `<script>` de GoatCounter és a totes les pàgines live, l'`integrity` (SRI) coincideix amb `count.js`, CORS OK i el CSP el permet; (2) l'API amb token diu `/stats/total?start=2026-10-05&end=2026-10-05` = **0**, 30 dies = 599, 365 dies = 1709, últim dia amb dades = **2026-10-04**; (3) 6 hits de prova (GET/POST, IP residencial d'Orange Barcelona, capçaleres de navegador) tornen **200** però **no s'enregistren** passats minuts — el codi del `/count` de GoatCounter confirma que un 200 implica desar el hit i el FAQ diu que les stats s'actualitzen cada 10 s; (4) servei GoatCounter actiu (uptime ~7,7 dies, versió `c031008a`). **Conclusió: el web i el pipeline són correctes; GoatCounter no desa visites des del 10-05.** Cal que l'usuari revisi el compte/lloc a GoatCounter (settings/pla) i, si tot hi és bé, contacti suport. **Workflow temporal de diagnòstic** `.github/workflows/_diag-stats.yml` creat (`3e38ed9a89`) i **eliminat** (`ca327c8968`) — no deixar-lo mai al repo (usa el secret). Nota menor pendent: el KPI «Avui» del dashboard calcula el dia en **UTC** i GoatCounter usa **Europe/Madrid** (discrepància de 2 h a la matinada).
- **Rànquings per període (2026-10-19):** el selector 7d/30d/3m/1a de la pestanya Temporal només filtrava el gràfic; els llistats de Posts i Pàgines mostraven sempre la finestra de 365 dies del pipeline, i el «top de posts» es calculava sobre el top-50 global de pàgines (un post fora d'aquell top-50 no hi sortia mai). Ara `scripts/process-analytics.py` desa `hits_windows` = `[{path, d7, d30, d90, d365}]` amb **totes** les rutes (finestres = `WINDOWS`, que ha de coincidir amb `CFG.listPeriods` de `static/stats/index.html`), i el dashboard recalcula al navegador els rànquings de Posts, Pàgines i Seccions segons el selector propi de cada pestanya (365 dies per defecte, com abans). El top de posts es calcula sobre tots els posts, no sobre el top-50. Si `hits_windows` no hi és (JSON antic), es fa servir `posts_top`/`hits` i el selector mostra «encara no disponible». Referrers i Localització continuen sent de 12 mesos (l'API no els dóna per finestres) i ho diuen al títol. El mode «En viu» també genera `hits_windows`.
- **Selector per anys i dècades + arxiu històric (2026-12-15):** la pestanya Temporal té ara un botó per **cada any amb dades** (els injecta `buildChartHistoryButtons()` a partir de `hits_by_day`, més nous primer) i botons de **dècada** (`2020s`) quan hi ha més d'un any. El rang del gràfic és `chartRange` (`{mode:'days',days}` | `{mode:'year',year}` | `{mode:'decade',decade}`), amb agrupació automàtica: ≤30d → dia, 3m → setmana, 1a i any → mes, dècada → any (botó nou `any` als `group-btn`). **Important:** la consulta a GoatCounter és una finestra mòbil de 365 dies, així que `process-analytics.py` ara **fusiona els dies anteriors a `start_date` de l'`analytics.json` anterior** (`hits_by_day`, `pages_daily`, `sections_daily`) i desa `data_start`; sense aquesta fusió l'històric s'aniria perdent cada any. Els dies dins la finestra sempre surten de les dades fresques.
- **Incident 2026-12-15 — 20 deploys de producció fallits seguits des del 2026-12-04, sense cap avís.** Dues causes: (1) rsync surt amb **codi 23** perquè l'usuari SSH no pot fer `chmod` sobre **l'arrel del docroot** de Dinahosting (`rsync: [generator] failed to modify permissions on "…/.": Operation not permitted (1)`); el rsync 3.4.1 fa aquest tweak quan el directori destí no té `u+rwx` i amb `--no-perms` el mode que mira és el del destí. **Els fitxers es transferien i aplicaven igualment** (el web i l'analytics.json eren al dia), però el job quedava en *failure* i feia 3 intents sencers cada cop. Fix a `deploy-produccio.yml`: es captura la sortida d'rsync i es tolera **només** aquest cas exacte (codi 23 + cap altre error `^rsync: ` + senyal `Number of regular files transferred`), amb un avís; qualsevol altre error segueix fallant. El problema de fons és de permisos del docroot: si algun dia es pot tocar el servidor, cal `chmod u+rwx` (o `chown`) a l'arrel. (2) El job `notifica` **també fallava** (`failed to run git: fatal: not a git repository`) perquè no fa checkout i `gh` necessita context de repo → no s'obria mai l'Issue `deploy-failure`. Fix: `GH_REPO: ${{ github.repository }}` a l'env del pas (als dos workflows de deploy).
- **Anomalia de trànsit detectada (2026-12-15):** el 2026-11-10 GoatCounter va registrar **1.482 visites**, 1.414 de les quals a pàgines `/tag/*` (1.476 rutes diferents amb 1 visita cadascuna; només 3 rutes amb >1 visita) → un crawler recorrent el lloc sencer. Infla el total anual (2.002 de 4.036 visites són de novembre) i el «Pic» dels gràfics. **Filtrat:** `NOISE` a `scripts/process-analytics.py` és una llista `(data, prefix de ruta)` (prefix buit = tot el dia) que es descarta en llegir `/stats/hits` — la màscara també s'aplica a l'arxiu històric. Afegir-hi el dia/prefix d'un crawler nou és l'única cosa a fer; el log del workflow diu «Soroll filtrat (NOISE): N visites». El total anual net queda en ~2.554.
- **Freqüència de l'analytics (2026-12-15):** el cron era `17 * * * *` però GitHub només n'executava ~3-4 al dia (i el run podia quedar 2-3 h en cua), i amb 4 entrades/hora tampoc no en va executar cap en 11 h. **Ara `2-57/5 * * * *`** (cada 5 min, sense el minut 0) **+ trigger `push` a `develop` quan canvia `content/**`** (així el dashboard té dades fresques just després de publicar un post; **no fa bucle** perquè el commit d'analytics es fa amb `GITHUB_TOKEN` i GitHub no dispara workflows per events generats amb `GITHUB_TOKEN`), amb `concurrency: group: fetch-analytics` (si un run s'allarga, el següent espera en lloc d'acumular-se). Per no omplir l'historial ni disparar 2 deploys cada 5 min, `Commit analytics` **només commiteja si les dades han canviat** (comparació sense `generated`) **o si fa >1 h** del darrer commit. Al dashboard, si `generated` té més de 2,5 h surt un avís groc «⚠ dades de fa X h» al costat d'«Actualitzat». **⚠️ Pendent (2026-12-15): el `schedule` de GitHub NO s'ha executat mai sol** — l'última execució programada és del 05:08 UTC (la de l'antic cron) i des d'aleshores 12 intents/hora sense cap run; el trigger per `push` de contingut sí que funcionarà. Si demà continua així, cal **cron extern** (cron-job.org o un Worker de Cloudflare) que cridi `workflow_dispatch` amb un PAT fi (`actions:write`). **Recordatori:** els `schedule` s'executen des de `main`, així que qualsevol canvi de cron/trigger del `fetch-analytics.yml` s'ha de sincronitzar també a `main`.
- **Docroot de Dinahosting: la causa del codi 23 (comprovat 2026-12-15).** L'arrel del docroot (i el seu pare) és `d--xrwx--- 33:1009` → propietari **`www-data` (uid 33)**, grup del compte SSH amb `rwx` i **cap permís per a l'amo** (`---`). Per això l'usuari SSH pot escriure-hi però **no pot fer `chmod`** (`test -O` → NOT-owner): rsync veu que el directori no té `u+rwx` i prova `chmod u+rwx` → `Operation not permitted` → codi 23. No es pot arreglar des de dins del compte: caldria que Dinahosting fes `chown` del docroot a l'usuari del compte (aleshores el rsync tornaria a sortir net i la tolerància no s'activaria). Mentrestant, la tolerància de `deploy-produccio.yml` és el que cal. (La comprovació es va fer amb un workflow temporal `_diag-docroot.yml` perquè la clau SSH del deploy només és al secret de GitHub — des de local `pocallum@vl28359.dinaserver.com` dona `Permission denied (publickey)`; el workflow ja és esborrat.)

- **Branques sincronitzades (2026-12-15):** `main` anava 25 commits endarrerida i divergent de `develop` (només s'hi havien sincronitzat workflows solts). S'ha **alineat `main` = `develop`** amb força-push, deixant abans el **tag `backup-main-20261215`** a l'antiga punta (`0e14d1d14d`) per si cal tornar enrere. Des d'ara `develop` i `main` van juntes (`main` no desplega res: els dos deploys són `push: [develop]`). El repo local també es va sincronitzar (anava 151 commits enrere) i es van esborrar els worktrees temporals.
- **Números honestos (2026-12-15):** tres incoherències detectades en mirar les xifres amb l'usuari. (1) **Els desglossaments no estaven filtrats:** `refs`, `browsers`, `systems`, `sizes` (→ Dispositius) i `locations` venen de l'API de GoatCounter, que no té filtre, i incloïen el crawler del 10/11 → sortien valors **més grans que el total** (Chrome 3.440 vs total 2.554; «Desconegut» 2.962). Ara `process-analytics.py` consulta l'API pel dia de `NOISE` i **resta** aquests recomptes de cada desglossament (cal `GC_TOKEN`/`GC_ACCOUNT` al pas `Process analytics` del workflow; si falta, avisa i deixa els desglossaments sense descomptar). (2) **KPI «Mitjana/dia»** dividia pel nombre de dies *amb visites* (159) → ara pel **dies naturals de la sèrie** (161): 15,9 en lloc de 16,1, i el subtítol ho diu («mitjana de 161 dies»). (3) El JSON desa **`bots_filtered = {count, dates}`** i el dashboard ho escriu a la nota de dades. **BUG TROBAT DE CAMÍ (important): la paginació de `fetch-hits.py` es quedava curta.** Amb `MAX_PAGES = 20` (2.000 rutes) el fetch s'aturava just a 2.000 rutes i la cua quedava fora: la suma de `/stats/hits` donava **4.036** quan `/stats/total` deia **4.763** (i els desglossaments 4.778). Ara `MAX_PAGES = 60`: **28 pàgines / 2.727 rutes**, i el número quadra exactament: **4.763 = 3.092 netes + 1.671 de bots** (el log del workflow ho imprimeix: «total API · /stats/hits · bots filtrats · suma»). El filtratge de bots també s'havia quedat a 1.482 (no 1.671) pel mateix motiu. (4) **Referrers:** `/stats/toprefs` d'un dia de `NOISE` torna buit (els bots anaven sense referrer) → el soroll que no es pot identificar per referrer es descompta de «Desconegut» (ara 1.291, abans 2.962). **Xifres reals (3.092 netes, 2026-07-07 → 2026-12-14):** 161 dies naturals (159 amb visites) → **19,2 visites/dia**, mediana 12, pic 216; mesos: jul 408 · ago 665 · set 544 · oct 703 · nov 531 · des 241; **1.159 rutes** (817 amb 1 sola visita); refs: Desconegut 1.291, Google 229, 9barrisimatge.org 98+93, facebook 41; navegadors: Chrome 2.283 · Safari 679 · Firefox 149; dispositius: escriptori 1.334+740 · mòbil 978 · tauleta 65. **GoatCounter només recull des del 7 de juliol de 2026** → cap «Total any» és comparable amb un any sencer.


---

## Estat de publicació (visibilitat dels desplegaments) — 2026-12-22

> Per què: el 2026-12-22 un post desat des del CMS va trigar **26 min** a sortir (desplegament penjat 23 min en un `apt-get`), i ~18 % dels desplegaments de producció dels últims dies havien fallat per **timeouts SSH** contra Dinahosting, **sense cap avís visible**. Detall complet: `docs/INCIDENCIA-DEPLOY-2026-12-22.md`. Manual d'usuari: `docs/MANUAL-CMS.md` (§ «Saber si el post s'ha publicat de veritat»).

- **Pàgina `/estat/`** (`static/estat/index.html` + `static/estat/estat.js` + `static/estat/.htaccess`): estat en directe dels dos workflows de deploy llegit de l'**API pública de GitHub Actions** (`api.github.com`, **sense token**: el repo és públic; 60 peticions/hora per IP → memòria cau de 3 min a `sessionStorage`). Mostra l'últim desplegament a producció i a staging, el pas que ha fallat (traduït a llenguatge humà: `STEP_TEXT` a `estat.js`), els canvis de contingut encara no publicats i els darrers 5 runs de cada workflow. Refresc automàtic cada 60 s.
- **Cartell dins del CMS** (`static/admin/index.html` carrega el mateix `/estat/estat.js`): **només quan hi ha un problema** apareix un cartell flotant a baix a la dreta (vermell si el deploy ha fallat, taronja si passa de 8 min, si hi ha contingut sense publicar, o si el darrer post és **draft** o té **data futura** — Hugo no publica posts amb data futura, i això també és un «no surt» silenciós). Si no surt res, tot va bé. El CSP de `/admin/` ja permetia `api.github.com` a `connect-src`.
- **CSP de `/estat/`**: fitxer propi `static/estat/.htaccess` (`connect-src 'self' https://api.github.com`, `script-src 'self'`, `X-Robots-Tag noindex`) — **no** s'eixampla el CSP global de `static/.htaccess`.
- **Resiliència afegida el mateix dia:** (1) `deploy-produccio.yml`: **5 intents d'rsync** amb espera creixent 15/30/45/60 s (abans 3 intents i 10 s) → ~2,5 min de marge contra el `ssh: connect to host … Connection timed out`, que és **intermitent** (el 20/12 hi hagué fallades i èxits dins de la mateixa mitja hora; el port 22 respon des d'altres xarxes); (2) `timeout-minutes: 6` al pas «Genera WebP i derivada og» dels dos deploys + `-o Acquire::http::Timeout=20 -o Acquire::https::Timeout=20 -o Acquire::Retries=1` a **tots** els `apt-get` dels 4 workflows que en fan servir (`deploy-produccio`, `deploy-staging`, `optimitza-webp`, `optimitza-media`).
- **L'analítica ja no desplega el web sencer (2026-12-22, tarda).** Nou workflow `.github/workflows/sync-analytics.yml`: publica **només** `static/stats/analytics.json` a Dinahosting (checkout amb `sparse-checkout: static/stats`, sense build ni Pagefind, grup de concurrència propi `analytics-produccio`, 5 reintents amb espera creixent i la mateixa tolerància del codi 23). `fetch-analytics.yml` (pas *Trigger deploys*) ara llança `deploy-staging.yml` + `sync-analytics.yml` i **no** `deploy-produccio.yml`: abans 8 de cada 10 desplegaments de producció eren d'analítica (una connexió SSH cadascun, i ocupant el grup `pages-produccio`, on un post desat al CMS podia quedar esperant). Ara els deploys complets de producció són 1-2 al dia. **Recordatori:** els `schedule` s'executen des de `main`, així que `fetch-analytics.yml` s'ha de sincronitzar també a `main`.
- **Pendent (P1):** preguntar a Dinahosting si el seu firewall limita connexions SSH repetides o rangs d'IP de GitHub Actions (si amb menys connexions els timeouts baixen, la causa era aquesta).
- **Nota:** el job `notifica` de GitHub (Issue `deploy-failure`) funciona, però ningú no mira els Issues: per això ara l'avís és dins del CMS i a `/estat/`.
---

## Pla SEO (pròxima sessió)

Substitueix Yoast Free. Tot implementat a Hugo, sense plugins ni serveis externs.

### Què cal fer

**Pas 1 — Partial SEO** (`themes/blog/layouts/partials/seo.html`):
- `<meta name="description">` des del camp `description:` del frontmatter (o auto-truncat del contingut si buit)
- `<meta name="robots">` (respecta `draft: true` i `noindex: true`)
- Open Graph: `og:title`, `og:description`, `og:image` (usa `thumbnail:`), `og:type` (article/website)
- Twitter Cards: `twitter:card`, `twitter:image`, `twitter:description`
- Canonical URL (Hugo ja la genera, però centralitzar al partial)
- Incluir a `baseof.html` en lloc dels `_internal/` de Hugo

**Pas 2 — JSON-LD BlogPosting** (al `single.html`):
- `@type: BlogPosting`, `headline`, `datePublished`, `dateModified`, `image`, `author`, `url`
- Molt valorat per Google per a contingut fotogràfic/cultural

**Pas 3 — Meta descriptions del llegat** (script `migration/extreu-yoast.py`):
- Extreure `_yoast_wpseo_metadesc` i `_yoast_wpseo_title` del `migration/export.xml`
- Injectar com a `description:` al frontmatter de cada post que en tingui
- Estimació: X posts amb meta description de Yoast (a verificar al XML)

**Pas 4 — Arquetip** (`archetypes/posts.md`):
- Plantilla amb tots els camps: `title`, `date`, `description` (buit, amb comentari 155 car.), `categories`, `tags`, `thumbnail`

### Camp `description:` als posts nous

Format frontmatter:
```yaml
description: "Breu descripció per a Google, màx. 155 caràcters, en català."
```
Si buit, Hugo usarà el `.Summary` (primers 70 paraules). Funciona però no és òptim.

---

## Pla CMS — Sveltia CMS (single user)

Objectiu: publicar posts des de qualsevol dispositiu (mòbil inclòs) sense accedir al repositori local.

### Arquitectura

- **Backend:** GitHub (repo `112books/blog.pocallum.cat`, branca `develop`)
- **Frontend admin:** `static/admin/index.html` + `static/admin/config.yml` (**ja creats**)
- **URL admin (staging):** `https://112books.github.io/blog.pocallum.cat/admin/`
- **URL admin (producció):** `https://blog.pocallum.cat/admin/` (un cop desplegat a Dinahosting)
- **Autenticació:** GitHub OAuth (usuari únic — un sol compte GitHub)
- **Deploy:** automàtic a staging (GitHub Pages) + automàtic a Dinahosting (rsync) en cada push a `develop`
- **Actualitzar el CMS:** el bundle, els chunks i l'`index.html` del panell els governa el repo `112books/sveltia-catala` (privat; ara **5.26.1**) i es reparteixen amb `./scripts/rollout.sh`. Aquí no es toquen a mà.
- **Media uploads:** `static/media/` (commitat al repo; NO confondre amb `static/uploads/` que és gitignored per al development local)

### Flux d'usuari (single user)

1. Publica des del CMS (mòbil o desktop) → push a `develop`
2. GitHub Actions build + deploy automàtic a **staging** (GitHub Pages) i **producció** (Dinahosting)
3. El post és visible tant a staging com a producció de seguida

### Secrets de GitHub Actions (pendent de configurar)

**Producció (Dinahosting) — 4 secrets:**
- `SSH_PRIVATE_KEY_DINAHOSTING` — clau SSH privada (ed25519 recomanat)
- `DINAHOSTING_HOST` — hostname o IP del servidor (`vl28359.dinaserver.com`)
- `DINAHOSTING_USER` — usuari SSH de Dinahosting
- `DINAHOSTING_PATH` — ruta del docroot (`~/www/blog` o absoluta)

**GoatCounter — 1 secret (pendent):**
- `GOATCOUNTER_TOKEN` — token d'API de GoatCounter (per al dashboard d'estadístiques)

### GitHub App per l'OAuth (creada — 2026-09-18)

És una **GitHub App** (no OAuth App clàssica) — Client ID `Ov23litV55M1TEQIQJk1`, admet **múltiples Redirect URLs** alhora (avantatge sobre OAuth App clàssica, que només n'admet una). Redirect URLs configurades: staging (`https://112books.github.io/blog.pocallum.cat/admin/`) i producció (`https://blog.pocallum.cat/admin/`), totes dues actives simultàniament.

Secrets `OAUTH_CLIENT_ID`/`OAUTH_CLIENT_SECRET` existeixen al repo (creats 15/09) però **no s'usen** — Sveltia amb backend `github` + auth PKCE no necessita servidor d'intercanvi de token (GitHub suporta PKCE per apps client-side). El Client ID va directament al `config.yml` (públic, no secret).

**Fix aplicat (2026-09-18) — `/admin/` no funcionava, 2 causes:**
1. **CSP de producció** (`static/.htaccess`, afegit a l'auditoria de seguretat del 16/09) bloquejava `script-src` cap a `unpkg.com` → pàgina en blanc a Dinahosting. Staging (GitHub Pages) no té `.htaccess`, no li afectava.
2. **`config.yml` sense `app_id`** → Sveltia no mostrava el botó de login GitHub, només l'opció de token manual.

Solució: `sveltia-cms.js` autoallotjat a `static/admin/vendor/` (2 MB, mateix criteri que Chart.js — mai apuntar a CDN, veure nota SSL/stats més amunt) + CSP propi per `/admin/` a `static/admin/.htaccess` (permet `api.github.com`, `github.com` per OAuth, fonts `cdn.jsdelivr.net` del CMS, sense afluixar el CSP del lloc principal) + `app_id: Ov23litV55M1TEQIQJk1` a `config.yml`. Commit `b0d2c7be85`, desplegat i verificat a staging i producció (curl: script 200, `app_id` present, CSP escopejat correcte a `/admin/`).

**Fix aplicat (2026-09-18, sessió tarda) — primer post real des del CMS, 3 problemes:**
1. **Camp URL d'àlbum absent.** Afegit `album_url` (opcional) al collection `posts` de `config.yml` + render a `themes/blog/layouts/_default/single.html` (link "Veure l'àlbum complet →" sota la data, només si s'omple).
2. **Error "Couldn't load the catalan translation. Please try again later."** Causa: la interfície de Sveltia carrega els strings d'idioma dinàmicament via `fetch` a `https://unpkg.com/@sveltia/cms@versió/locales/<idioma>.json`; `unpkg.com` no era a `connect-src` del CSP de `static/admin/.htaccess` → bloquejat. Afegit `https://unpkg.com` al `connect-src`. El català (`ca`) ja és una de les llengües suportades pel bundle — no calia cap altre canvi, ni camp d'idioma als posts (el blog és mono-idioma i aquest error és de la UI del CMS, no del contingut).
3. **404 al preview de producció.** El post tenia `draft: true` — ni `deploy-staging.yml` ni `deploy-produccio.yml` fan `hugo -D`, així que els drafts no es publiquen enlloc (comportament correcte). Cal desmarcar "Draft" al CMS per publicar de veritat.

Efecte secundari detectat (no arreglat automàticament, informat a l'usuari): si s'escriu la data manualment dins el `title` (hàbit del WordPress) mentre el camp `date` queda a la data de creació, el `slug` acaba amb data duplicada al nom de fitxer. No cal escriure la data al títol — Hugo ja la genera a la URL des del camp `date` (`[permalinks] posts = "/:year/:month/:day/:slug/"`).

Commit `1206143a59`, rebase sobre commits del bot CMS (`d845aa18cc`, `ae0932a465`), push `ae0932a465..6c526bda03` a `develop` (desplegament automàtic staging + producció, confirmat per l'usuari abans del push).

**Fix aplicat (2026-10-07) — miniatura i imatge principal del CMS no es veien (`#ZgotmplZ`):**

En publicar el post *BAUM Fest 2026* des del CMS, ni la miniatura a la portada ni la imatge principal del post es veien. Causa: el fitxer pujat tenia un **espai al nom** (`2026-10-02-LM6-RPX400@800-HC110-B-11-BAUMfest-B- 0031.jpg`); Go marca les URLs amb espai dins d'un `srcset` com a no segures i les escriu com a **`#ZgotmplZ`**. El navegador tria el `<source>` WebP, `#ZgotmplZ` no és una imatge, i un `<source>` seleccionat que falla **no cau a l'`<img>`** → imatge trencada. Només es veia en desplegar, perquè és el workflow qui genera els WebP abans del build (a local no n'hi ha i s'emet només l'`<img>`). **Fix:** `themes/blog/layouts/partials/img.html` percent-encoda els espais (`%20`) al `srcset`, mantenint la ruta crua per a `os.FileExists`. Commit `8a477bee4f`; deploys de producció (`37617290097`) i staging (`37617290043`) OK; verificat en viu (`#ZgotmplZ` = 0, WebP i JPG 200). Detall a `docs/INCIDENCIA-MINIATURES-ZGOTMPLZ-2026-10-07.md`. És la segona incidència d'imatge del CMS després de la del 2026-09-30 (llavors faltava el WebP); **guàrdia implementada el 2026-10-07** (pas «Guarda — cap #ZgotmplZ al build» als dos workflows de deploy, just després del build i abans de publicar; el deploy falla i s'obre l'Issue `deploy-failure` si apareix); la normalització de noms al CMS queda descartada (no es toquen els fitxers que ja funcionen).

**Fix aplicat (2026-10-11) — pujada d'imatge del CMS fallida amb «failed to fetch» i post publicat amb la imatge trencada:**

En crear el post *Asta and Salma en gran fromat* des del CMS, la pujada de la fotografia (JPG de 1,2 MB) va fallar amb **«failed to fetch»**, però Sveltia **0.217.0** va desar igualment el post amb `thumbnail:`/`image:` apuntant al fitxer inexistent → imatge i `og:image` amb 404. Causa: bug [sveltia/sveltia-cms#1012](https://github.com/sveltia/sveltia-cms/issues/1012) (una sola mutació `createCommitOnBranch` per a totes les addicions; si GitHub falla amb 502/timeout —sense capçaleres CORS, el navegador només diu *failed to fetch*—, l'entrada es desa sense els recursos). Corregit a la **v0.221.1**. **Fix:** (1) commit `b5cdcfc491` — JPG original restaurat a `static/media/` amb el nom exacte del frontmatter + dimensions a `data/imatges_dim.json` (hero amb WebP de 2500); (2) commit `1e77600e65` — bundle self-hosted actualitzat **0.217.0 → 0.234.0** i CSP de `/admin/` ampliat (`blob:` a `connect-src`/`frame-src`, `manifest-src blob:`). Verificat a producció (JPG i WebP 200, `og:image` correcte; bundle 0.234.0, sha256 `51a07123…`). Detall a `docs/INCIDENCIA-IMATGE-CMS-2026-10-11.md`. **Nota:** el bundle `.mjs` es renombra a `sveltia-cms.js` i es carrega amb `type="module"`; Sveltia emet un `console.warn` «not an ES module» que és un fals positiu del seu xec per nom de fitxer (també apareixia a la 0.217.0). **Pendent de l'usuari:** confirmar el login del CMS i tornar a provar una pujada; si fallés, recollir l'error exacte de la consola.

**Fix aplicat (2026-10-12) — imatge del contingut no renderitzada per URL amb espais sense encodar al Markdown:**

En publicar el post *Holga Week amb una Holga CFN*, una de les dues imatges del cos del post no apareixia. Causa: el CMS havia escrit la URL de la imatge amb espais sense percent-encodar (`/media/2026-10-08 - Holga-CFN - ... - B - 0001.jpg`). **goldmark (CommonMark) no accepta espais en URLs de links/imatges sense `<>`**: en lloc de generar un `<img>`, va deixar la sintaxi `![alt](url)` com a text pla visible. La guàrdia `#ZgotmplZ` no ho detectava perquè no hi havia atribut HTML insegur — simplement no hi havia `<img>`. **Fix (commit `1cd8a8e853`):** (1) URL del post corregida amb `%20`; (2) `themes/blog/layouts/_markup/render-image.html` aplica `replace .Destination " " "%20"` defensivament; (3) nova guàrdia als dos workflows (`grep -rlP '!\[.+?\]\(/' public/`) que atura el deploy si queda markdown d'imatge sense renderitzar. Detall a `docs/INCIDENCIA-IMATGE-MARKDOWN-URL-ESPAIS-2026-10-12.md`. El CMS és inconsistent: de vegades encoda els espais i de vegades no; la guàrdia és la xarxa de seguretat.

**Vídeos: URL plana (Vimeo i YouTube) auto-embed (2026-12-20).** En publicar el post *Setmana de Jazz - Héctor Tejedo Trio* amb `{{< 1256817561 >}}` (shortcode sense el nom `vimeo`), el build petava amb `template for shortcode "1256817561" not found`. L'usuari va demanar una manera més senzilla; el `themes/blog/layouts/_default/single.html` ja tenia regex d'auto-embed per a URLs de Vimeo (fase 7 SEO), només calia **enganxar la URL** al contingut. Afegida la mateixa regex per a **YouTube** (`youtube.com/watch`, `youtu.be`, `embed`, `shorts` → iframe a `www.youtube-nocookie.com` per privacitat, sense tracking cookies), CSP `frame-src` ampliada amb `https://www.youtube-nocookie.com` i hint del CMS i manual actualitzats (commit `c18ac52ee6`). **Els shortcodes `{{< vimeo ID >}}` continuen funcionant** per als 3 posts del llegat i qui en vulgui fer servir; la regex és un afegit, no un reemplaç. **Trampes del dia:** (1) macOS NFC/NFD ghost: el fitxer del post té `h` d'extra (`jonhi`) però el **slug surt del títol** (`joni-d.`) — si fas una URL amb el nom de fitxer dona 404; el canonical és el que Hugo genera del títol. (2) `git add 'content/posts/...héctor...'` sobre un fitxer ja tracked sota NFD crea un duplicat NFC — usar `git add -u` per no tocar l'índex.

### Configuració del CMS (config.yml)

```yaml
backend: { name: github, repo: 112books/blog.pocallum.cat, branch: develop }
media_folder: "static/media"
public_folder: "/media"
collections:
  - Categories: folder content/categories, value_field: valor (slug), display_fields: title
  - Pàgines fixes: files collection (about, contact, cerca, aviso-legal, polítiques)
  - Posts: folder content/posts, categories → relation a Categories,
           thumbnail/image → widget image (drag&drop a static/media)
```

**Slug:** auto-generat des del títol amb neteja de caràcters especials. L'usuari pot sobreescriure'l.
**Imatges:** widget `image` → drag&drop → van a `static/media/` → commitades automàticament al repo.
**Categories:** 92 termes gestionats com a col·lecció separada (content/categories/*/\_index.md).
**Fons pàgines:** camp `imatgeFons` al frontmatter (widgets image a les pàgines fixes + \_index.md per al home).

**Manual d'usuari (2026-10-26):** `docs/MANUAL-CMS.md` — guia per a qui publica des del CMS (camps, hora i ordre, imatges, drafts, errors típics). És el document que cal mantenir quan canviï el `config.yml`.

**Data i hora (2026-10-12):** el camp `date` dels posts accepta **hora** a més del dia (`time_format: "HH:mm"`, `format: "YYYY-MM-DDTHH:mm:ssZ"`, `default: "{{now}}"`). L'ordre de la portada, els llistats, l'arxiu i la tira del single surt de `.Date` (`.ByDate.Reverse`): amb hora, dos posts del mateix dia queden en l'ordre correcte (el més recent primer) en lloc de desempatar-se pel títol. L'URL no canvia (segueix sent `/:year/:month/:day/:slug/`). Les 13 dates que el CMS havia escrit amb hora d'un sol dígit (`T0:00:00`) s'han normalitzat a `T00:00:00` perquè el widget les torni a llegir bé.

**Sveltia 5.6.3 — PROVAT I REVERTIT el mateix dia (2026-12-15).** El bundle 5.x arrencava bé (pantalla d'accés, CSP, 0 errors) però **el login amb GitHub deixa de funcionar**: Sveltia 5.x **no suporta PKCE per a GitHub** (error de config `github_pkce_unsupported`; la doc diu que GitHub va aturar el PKCE) i cau al flux OAuth de **Netlify** per defecte (`https://api.netlify.com/auth?provider=github&site_id=blog.pocallum.cat` → **Not Found**, perquè el lloc no és a Netlify). El `app_id` de la GitHub App ja no s'usa per a PKCE. Comprovat clicant el botó a producció amb Chrome headless. **Revertit** el bundle a la **0.234.0** (`index.html` amb `type="module"`, sense `vendor/chunks/`), que és la que funciona amb la GitHub App. **Per pujar a 5.x caldrà un client OAuth** (flux authorization code): [Sveltia CMS Authenticator](https://github.com/sveltia/sveltia-cms-auth) en un Worker de Cloudflare + `base_url` al `config.yml`, o Netlify com a proveïdor OAuth; alternativa sense infraestructura: `auth_methods: [token]` i entrar amb un PAT fi (Contents RW, Pull requests RW si es fa servir el flux editorial). En aquell assaig es va comprovar també que la 5.x es pinta bé amb el CSP de `/admin/` (0 errors de consola, 0 peticions fallides) i que el bundle passa a `vendor/chunks/` + `index.html` sense `type="module"`.

**Com s'entra REALMENT al CMS (confirmat per l'usuari, 2026-12-15): botó «Sign In Using Access Token»** amb un *fine-grained PAT* de GitHub (`Contents: Read and write`; i `Pull requests: Read and write` si mai s'activa el flux editorial). El token es desa al navegador (localStorage): es posa un cop per navegador. **El botó «Sign In with GitHub» NO funciona**: Sveltia no admet `auth_type: pkce` per a GitHub (la mateixa 0.234.0 dona l'error de config «PKCE authorization is not yet supported due to GitHub's limitations»; GitHub va aturar el PKCE) i cau a l'OAuth de Netlify (`api.netlify.com/auth?provider=github&site_id=blog.pocallum.cat` → *Not Found*, el lloc no és a Netlify). El `app_id` de la GitHub App del `config.yml` **no s'usa** enlloc; es pot deixar o treure. Si algun dia es vol login d'un clic: cal desplegar un client OAuth ([Sveltia CMS Authenticator](https://github.com/sveltia/sveltia-cms-auth) en un Worker de Cloudflare) i posar `base_url` al `config.yml`, o bé (a Sveltia 5.x) `auth_methods: [token]` per amagar el botó trencat. Documentat per a l'usuari a `docs/MANUAL-CMS.md` (secció «Accés»).

### Workflow: deploy-produccio.yml (ja creat)

- Trigger: push a `develop` o `workflow_dispatch`
- Build Hugo + Pagefind + rsync a Dinahosting
- **Exclou `wp-content/`** (imatges WordPress intactes)
- Prem `cancel-in-progress: false` (no cancel·la un deploy en curs)

---

## Segona fase (post-migració)

---

## To i veu

- **Idioma:** català
- **To:** crònica personal, directe, proper — el blog és "la banda sonora del que es fotografia"
- **No és un bloc corporatiu:** sense estratègia de continguts ni calendari editorial
- **Evitar:** màrqueting buit, superlatifs, castellanismes

---

## Relació amb el web pare

- `pocallum.cat/blog/` és la pàgina gateway (estadístiques + narrativa) que enllaça aquí — **actualitzar les estadístiques del frontmatter** quan la migració acabi (números reals del Hugo: posts, paraules, categories, etiquetes).
- Enllaç de tornada al pare des de la navegació del blog (el WordPress actual ja ho fa: "Pocallum.cat" al menú).
- `AGENTS.md` del pare diu "el blog és extern, no tocar" — norma que s'ha de revisar quan la migració acabi.

---

## Fora d'abast

- Multilingüe (el blog és i serà només en català)
- Newsletter / mailing list
- Comentaris amb sistema propi o backend
- Migració d'usuaris de WordPress
- Botiga o e-commerce

---

## Control horari

Skill actiu: `gestor-hores` — registra automàticament el temps de treball per sessió.

- Logs a `.taques/blog.pocallum.cat/YYYY-MM-DD.md` (creat automàticament)
- Comandes: `/time-log [tasca] [hores]`, `/time-report [periode]`, `/time-config [hores] [tarifa]`
- No modificar manualment els fitxers `.taques/` — són append-only

### ⚠️ Regla d'or del registre horari (obligatòria)

El control horari serveix per tenir **constància del temps de treball** (2026-10-07: de moment **no** és per facturar, sinó per seguiment intern). Per tant:

- **Només es registren hores reals i verificables.** Mai inventar ni estimar per defecte.
- **Base de tot registre:** evidències objectives (timestamps de fitxers, commits de git, hores declarades per l'usuari). Si no hi ha evidència, es pregunta a l'usuari **abans** d'anotar res.
- **No inventar tasques ni hores.** Si no saps una hora, un inici de sessió o una durada → **pregunta abans d'escriure**.
- Cal anotar sempre **hora d'inici real** (confirmada per l'usuari si no hi ha evidència).
- Els logs es revisen amb l'usuari abans de donar-los per bons.
- **Rigor sobre rapidesa:** val més deixar una tasca sense hora que anotar-ne una d'inventada.
