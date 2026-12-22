# Tasques pendents — blog.pocallum.cat

> Llista de coses detectades i **no fetes**, per reprendre quan convingui.
> Última revisió: 2026-12-15.

## P1

### 1. Text `alt` — FET (2.353 generats; queden 16 imatges)
Anàlisi (2026-10-20): de 2.772 imatges en Markdown, **2.370 tenen l'alt buit** (`![](...)`); no hi ha cap `<img>` en cru. Al WordPress original tampoc hi era: a l'export, de 2.737 imatges, 1.736 tenien `alt=""` i 629 ni atribut; les 372 amb text eren **noms de fitxer** (`dsf2973`, `l1210440`) — no serveixen com a descripció.
- **Opció A (mecànica):** omplir amb context: «*Títol del post* — fotografia 3 de 12», afegint càmera/pel·lícula si surt al nom del fitxer. És honest però repetitiu; treu l'avís d'«alt absent» però no descriu la foto.
- **Opció B (bona de veritat):** generar una descripció per imatge amb un model de visió (script + clau d'API com a secret; passada única sobre les 2.370 i incremental per als posts nous). És l'única via per tenir `alt` útil; té cost d'API i cal revisar-ne una mostra.
- **Cost estimat (opció B):** ~1,2–1,5 M tokens d'entrada (2.370 imatges a ~512 px) + ~50 k de sortida. Amb un model econòmic de visió surt per **~0,3–1,5 €**; amb un de gamma alta, **~5–8 €**. La feina grossa no és el cost sinó el temps (~15–25 min) i revisar una mostra.
- **Script ja fet:** `scripts/genera-alts.py` (compatible amb qualsevol endpoint OpenAI: `OPENAI_API_KEY`, `OPENAI_BASE_URL`, `ALT_MODEL`). Només toca les imatges amb alt buit → es pot repetir sense por; resol `/media/` al disc i baixa les remotes; redueix a 512 px abans d'enviar. Provat de punta a punta amb un servidor de prova (3 imatges, idempotent).
- **Runbook per fer-ho amb OpenCode:** `docs/ALTS-AMB-OPENCODE.md` (drecera `scripts/alts-deepseek.sh`: llegeix la clau de `~/.config/pocallum/deepseek.key` o de `$OPENAI_API_KEY`).
- **Proveïdor triat: DeepSeek** (2026-10-20). L'API de DeepSeek **sí que accepta imatges** (content parts `image_url`, base64 o URL; JPEG/PNG/GIF/WebP) i el model `deepseek-flash` ja és multimodal. Base URL `https://api.deepseek.com`.
- **Què queda (2026-10-21):** **16 imatges en 11 posts** sense alt (URLs trencades o formats que el model no ha pogut llegir). Es poden posar a mà o rehostar la imatge; tornar a executar el script les reintenta. Commit dels 2.353 alts: `a6ef5f1a2c` (rebasat sobre `develop` i desplegat).

### ✅ COMPLETAT (2026-10-20)
- **Executat amb DeepSeek** (`deepseek-flash`, endpoint `https://api.deepseek.com`): pilot de 20 validat, després passada completa en lots de 50.
- **Resultat:** 2.354 alts generats (de 2.362 pendents). 8 imatges restants sense alt (URLs trencades, formats no suportats: .tif, .png d'awpcp.org, Google Photos caducades, zeroimage.com). Són imatges que no es poden llegir; queden com estaven (idempotent, es poden reintentar).
- **Fitxers modificats:** 2.120 posts (2.353 insercions / 2.353 delecions).
- **Build Hugo:** OK (exit 0).
- **Cost:** model de raonament, ~5-6s per imatge, ~5 hores en total. Max tokens 2000 (el model de raonament necessita ~1.500-2.000 tokens per completar el raonament i produir el content).
- **Fitxer modificat:** `scripts/genera-alts.py` (max_tokens 2000, fallback a `reasoning_content` + títol del post, `reasoning_effort: low`).
- **Pendent:** les 8 imatges sense alt es poden reparar manualment o rehostar.
- **Al CMS:** els posts nous ja tenen els camps **«Text alt de la miniatura»** i **«Text alt de la imatge principal»** (si es deixen buits, s'usa el títol); les imatges del cos es fan amb `![descripció](URL)`.

### 2. Imatges externes trencades (19)
De l'auditoria del 2026-10-02: 10 de `pocallum.cat/sites/default/files/*` (rutes velles Drupal del web mare, post *Pinhole Day 2017*), 4 d'`awpcp.org`, 2 de Google Photos caducades i 3 d'altres.
- **Què cal:** rehostar a `/media/` o substituir per una equivalent.

### 3. Google Search Console — FET
Comprovat el 2026-10-20: `blog.pocallum.cat` té el TXT `google-site-verification=DEMhy57yvKrKuqiZ4Ym1_suj13AmNy5DyAzr3OklaKM` (i l'àpex `pocallum.cat` el seu, `HA1EtBzA-…`) i l'usuari confirma que la propietat **està verificada des de fa anys**. No cal cap token ni meta tag al codi.
- **Opcional:** assegurar que el `sitemap.xml` estigui enviat a la propietat de `blog.pocallum.cat`.

### 4. Deploys de producció fallits per timeout SSH a Dinahosting (2026-12-21)
Dos runs del 2026-12-21 (`50738089558` a les 05:52 i `50798150770` a les 12:20), tots dos disparats per commits del bot d'analítica, van fallar amb `ssh: connect to host ... port 22: Connection timed out` als 3 intents d'rsync. El build i la resta del job són correctes; el deploy del commit de codi del mateix dia (`50812371427`) va sortir bé.
- **Què cal:** esbrinar si Dinahosting limita connexions SSH seguides (n'hi ha hagut moltes en pocs minuts per l'analítica) o si és inestabilitat de xarxa.
- **Mitigacions possibles:** reintents amb espera més llarga (ara 10 s), una sola connexió SSH amb `ControlMaster`, o baixar la freqüència dels commits d'analítica que disparen deploy (ara el workflow només desplega si les dades canvien).
- **Nota:** el job `notifica` ja obre (o comenta) l'Issue `deploy-failure` i menciona `@112books`, així que l'avís funciona.
- **Fet el 2026-12-22 (detall a `docs/INCIDENCIA-DEPLOY-2026-12-22.md`):** (1) **visibilitat** — pàgina
  `/estat/` i cartell dins del CMS `/admin/` quan un desplegament falla o triga (abans no es veia enlloc);
  (2) **5 intents d'rsync amb espera creixent (15/30/45/60 s)** en lloc de 3 amb 10 s; (3) el pas
  «Genera WebP» té `timeout-minutes: 6` i tots els `apt-get` tenen timeouts (el 22/12 un `apt-get`
  encallat va endarrerir un desplegament de 3 min a 26 min).
- **Fet també el 2026-12-22 (tarda) — l'analítica ja no desplega el web sencer:** nou workflow
  `.github/workflows/sync-analytics.yml` que publica **només** `static/stats/analytics.json` a
  Dinahosting (sense build, sense Pagefind, `sparse-checkout: static/stats`, grup de concurrència
  propi `analytics-produccio` i els mateixos 5 reintents + tolerància del codi 23).
  `fetch-analytics.yml` ara llança `deploy-staging.yml` + `sync-analytics.yml` en lloc de
  `deploy-produccio.yml`: els desplegaments complets de producció passen de ~5 al dia a 1-2 (només
  per contingut o codi) i un post desat al CMS ja no pot quedar en cua darrere d'un deploy
  d'analítica. Provat amb un `rsync` simulacre (èxit, codi 23, èxit al 3r intent, 5 fallits).
- **Què queda:** preguntar a **Dinahosting** si el firewall bloqueja connexions SSH repetides o
  rangs d'IP de GitHub Actions (el port 22 respon des d'altres xarxes; els timeouts són intermitents:
  el 20/12 hi hagué fallades i èxits en la mateixa mitja hora). Si amb l'analítica fora del deploy
  complet els timeouts baixen, la causa era el nombre de connexions.

## P2

### 3b. Extreure el tema a un repositori propi (MIT) — ✅ FET (2026-12-21)
Decidit (2026-12-21): el **codi** del tema es publica sota **MIT** i els **continguts, fotografies i marca** queden reservats.
- **Publicat:** https://github.com/112books/hugo-theme-pocallum (públic, GitHub detecta **MIT**). Conté `layouts/`, `assets/`, `static/fonts/` (OFL/PD), `archetypes/`, `theme.toml`, `LICENSE`, `NOTICE.md`, `README.md` (llista completa de `[params]`) i `exampleSite/` amb 3 posts i imatges placeholder. El repo del tema és la font de veritat; **no hi ha encara clon local** a `../hugo-theme-pocallum` (el directori existeix buit).
- **Marca parametritzada** a `themes/blog/` (i al repo del tema): `params.brand`, `brandDomain`, `tagline`, `heroEyebrow`, `heroSub`, `authorShort`, `authorRole`, `authorBio`, `contactEmail`, `webPare*`, `poweredBy*`, `llmsIntro`, `archiveEyebrow`, `legacyImageBase` + el partial nou `partials/brand.html`. Verificat: el build del blog surt idèntic (les úniques diferències del diff són el títol nondeterminista de les taxonomies de Hugo, que ja varia entre dos builds iguals).
- **Arxers d'aquest repo:** `LICENSE` (MIT net, perquè GitHub el reconegui), `NOTICE.md` (abast + tercers), `README.md`, `theme.toml`, `content/aviso-legal.md` («Codi i llicències»).
- **Pendent opcional:** que aquest repo faci servir el tema com a submòdul del repo nou (ara `themes/blog/` i el repo del tema són còpia idèntica; caldrà mantenir-los sincronitzats a mà o fer el canvi a submòdul).

### 3c. Decidir si el tema es fa servir com a submòdul
Ara `themes/blog/` d'aquest repo i el repo [hugo-theme-pocallum](https://github.com/112books/hugo-theme-pocallum) són **còpia idèntica**: cada canvi del tema s'ha de fer als dos llocs.
- **Opció:** `git submodule add https://github.com/112books/hugo-theme-pocallum.git themes/blog` (mateix nom de carpeta) i treure `themes/blog/` d'aquest repo. Els workflows no referencien `themes/`, així que en principi no cal tocar res més.
- **Atenció:** un push a `develop` desplega a producció; fer-ho en un moment tranquil i verificant el build.

### 3d. Fitxa pròpia del tema a linuxbcn.com (opcional)
`docs/linuxbcn-projecte/` ja té la fitxa actualitzada del blog (`blog-pocallum`). Si es vol, es pot crear `content/projectes/hugo-theme-pocallum/` a `linuxbcn-2026` com a projecte de programari lliure (què és, què resol, instal·lació, llicència MIT, enllaços al repo i a l'exampleSite).

### 4. Aprimar el repositori (`.git` = 960 MB)
El codi no pesa això: són **blobs històrics** (imatges antigues i commits de migració). Retallar les imatges d'avui no els elimina.
- **Com:** `git filter-repo --strip-blobs-bigger-than 2M` (o per rutes) → `git push --force` a `develop` i `main` → **cal re-clonar** tots els clons, i el CMS (Sveltia) treballa sobre `develop`, així que s'ha de fer en un moment tranquil.
- **Abans:** còpia de seguretat (`git clone --mirror`); GitHub no allibera els objectes antics immediatament (cal demanar-ho a suport o esperar la GC).

### 5. Dimensions de les imatges del CMS a `data/imatges_dim.json`
Els posts nous no hi són. Ja no cal per al hero (s'anuncia la variant de 2500 px si el `.webp` existeix), però amb les dimensions s'emetrien `width`/`height` (menys salt de layout) i `srcset` amb amplades reals.
- **Com:** afegir al workflow `optimitza-media.yml` un pas que escrigui les dimensions de `static/media/*` al JSON (el fitxer és d'una sola línia i fa 970 KB: cal escriure'l amb el mateix format perquè el diff sigui petit).

### 6. KPI «Avui» del dashboard en hora local
A `static/stats/index.html`, el dia es calcula en **UTC** i GoatCounter usa **Europe/Madrid** → a la matinada el KPI pot anar 2 h desfasat.

### 7. ✅ FET (2026-12-15) — Avís de fallada del deploy
El job `notifica` fallava perquè **no fa checkout** i `gh` necessita context de repo (`failed to run git: fatal: not a git repository`) → no s'obria mai l'Issue `deploy-failure` (per això els 20 deploys fallits del 4 al 15 de desembre no van avisar ningú). Fix: `GH_REPO: ${{ github.repository }}` a l'env del pas, als dos workflows de deploy (`deploy-produccio.yml` i `deploy-staging.yml`). Comprovat que `gh issue list` funciona sense repo amb `GH_REPO`. **Pendent de veure'l disparar-se en una fallada real.**

### 8. `Sitemap:` al `robots.txt` del web mare
És un altre repo (`../pocallum.cat`); no s'ha de tocar des d'aquí.

### 9. Caché dels previews a WhatsApp/Facebook
El `og:image` ja és correcte (1200 px, ~95 KB), però les xarxes guarden el preview antic. Per forçar-lo: compartir amb `?v=2` o passar la URL pel depurador de Facebook.

### 10. Docroot de Dinahosting: el propietari és `www-data` (2026-12-15)
L'arrel del docroot (i el seu pare, `~/www`) és `d--xrwx--- 33:1009`: **propietari `www-data` (uid 33)**, grup del compte SSH amb `rwx` i **cap permís per a l'amo**. Per això l'usuari SSH pot escriure-hi però **no pot fer `chmod`**, i `rsync` acaba amb **codi 23** (`failed to modify permissions on "…/."`: intenta `chmod u+rwx` i no pot). El deploy ja ho tolera (avís, no error), però queda brut.
- **Què cal:** demanar a **Dinahosting** que faci `chown` del docroot a l'usuari del compte. Text suggerit per al tiquet:
  > Hola, el domini `blog.pocallum.cat` té el directori `~/www/blog` (i `~/www`) propietat de l'usuari `www-data`: `d--xrwx---`. L'usuari del compte pot escriure-hi però no pot canviar-ne els permisos ni els del directori arrel, i per això un `rsync` acabat de fer falla amb "Operation not permitted". Podeu canviar la propietat (`chown`) d'aquests directoris a l'usuari del compte, mantenint el grup i els permisos actuals? Gràcies.
- Un cop fet, el rsync sortirà net i la tolerància no s'activarà.

### 11. L'analytics no s'executa sol (2026-12-15)
El workflow `fetch-analytics.yml` té `schedule: '2-57/5 * * * *'` (12 intents/hora), però **GitHub no l'executa**: l'última execució programada és del 05:08 UTC (encara amb l'antic cron `17 * * * *`), i des d'aleshores ~180 franges sense cap run. Amb l'antic cron ja passava: ~1 execució cada 8–21 h. **El que sí funciona:** el trigger `push` a `develop` quan canvia `content/**` (les dades es refresquen just després de publicar un post).
- **Què cal si es vol el refresc periòdic garantit:** **cron extern** (cron-job.org, Cloudflare Worker, etc.) que faci `POST /repos/112books/blog.pocallum.cat/actions/workflows/fetch-analytics.yml/dispatches` amb `{"ref":"develop"}` cada 15–30 min, amb un **PAT fi** (`Actions: Read and write` sobre aquest repo). El token ha d'anar al servei extern, no al repo.
- Alternativa sense servei extern: acceptar que les dades s'actualitzin quan hi hagi commits de contingut o quan algú dispari el workflow a mà (`gh workflow run fetch-analytics.yml --ref develop`).
- Mentre no ho tinguem, el dashboard avisa quan les dades tenen més de 2,5 h («⚠ dades de fa X h»).

## Fet (per memòria)
- **Pàgines legals:** *Avís Legal*, *Política de Privacitat* i *Política de Cookies* **tenen contingut** (2,1 / 3,4 / 1,4 KB) i serveixen 200. La nota antiga deia que estaven buides *al WordPress*; al passar a Hugo es van omplir.
- **Vídeos de Vimeo:** verificat al navegador real (2026-10-20) que es veuen bé al post de Ciutat Flamenco. El missatge de restricció només sortia al Chrome headless.
- **Límit de 2500 px** a `static/media` (workflow `optimitza-media.yml`), **og:image** a 1200 px, **títols i rànquings per període** al dashboard.
- **Hora als posts (2026-10-26):** el camp `date` del CMS accepta hora (`time_format: HH:mm`); l'ordre de portada/llistats/arxiu/tiro surt de `.Date`, així que dos posts del mateix dia es poden ordenar. Documentat a `docs/MANUAL-CMS.md`.
- **Dashboard d'estadístiques (2026-12-15):** selector **per anys i per dècades** a la pestanya Temporal + arxiu històric (els dies fora de la finestra de 365 dies es conserven de l'`analytics.json` anterior); `NOISE` per filtrar bots (10/11/2026: 1.671 visites) **també als desglossaments** (navegadors/sistemes/dispositius/localitzacions/referrers); paginació de `/stats/hits` pujada a 60 pàgines (abans es tallava a 2.000 rutes: el total no quadrava amb l'API); «Mitjana/dia» per dies naturals; nota dels bots al dashboard. Xifres reals: **3.092 visites netes** (7 jul → 14 des 2026) = 19,2/dia.
- **Deploy de producció (2026-12-15):** rsync amb codi 23 per `chmod` de l'arrel del docroot → **tolerat només aquest cas exacte** (avís, no error); job `notifica` arreglat (`GH_REPO`). `main` alineada amb `develop` (tag de backup `backup-main-20261215`).
- **CMS (2026-12-15):** el login és amb **«Sign In Using Access Token»** (PAT fi de GitHub); el botó «Sign In with GitHub» no funciona en aquest lloc (Sveltia no suporta PKCE per a GitHub i cau a l'OAuth de Netlify → Not Found). Sveltia 5.6.3 provada i **revertida** a 0.234.0. Documentat a `docs/MANUAL-CMS.md` (secció «Accés»).
