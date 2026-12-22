# Incidència 2026-12-22 — El post no es publicava: 23 min penjat en un `apt-get` + timeouts SSH recurrents

> Resum: el post *2026-12-11 - Cosina 107 SW, la nova arma per disparar a tort i dret* es va desar
> des del CMS a les 13:31 (CEST) i **no va sortir a blog.pocallum.cat fins a les 13:57** (26 min després).
> No era cap error del post ni del build: el desplegament de producció es va quedar **23 min penjat
> dins `sudo apt-get`** i, a més, un 15 % dels desplegaments dels últims dies fallen per
> **timeouts d'SSH** contra Dinahosting. No hi havia cap avís visible (només un Issue de GitHub).

## 1. Què va passar, minut a minut

| Hora (UTC) | Què |
|---|---|
| 12:31:45 | El CMS desa el post → commit `62521056d24` a `develop` (11 fitxers: 1 post + 2 categories + 8 fotos a `static/media/`). |
| 12:31:45 | Es llancen sols els workflows: *Deploy → Staging*, *Deploy → Producció*, *Optimitza imatges*, *Fetch analytics*. |
| 12:36:19 | **Staging OK** en 4 min. El post hi és (200). |
| 12:33:21 → 12:57:07 | **Producció penjada 23 min 46 s** al pas «Genera WebP i derivada og (1200 px) de static/media (si cal)». El log salta de 12:33:21 directament a 12:56:34 (`Preconfiguring packages ...`): tot el temps és dins `sudo apt-get update -qq && sudo apt-get install -y -qq webp imagemagick`. |
| 12:57:07 → 12:57:56 | Build Hugo (19 s), guardes, Pagefind (10 s) i `rsync` a Dinahosting (17 s): **tot bé**. |
| 12:57:59 | Run acabat en *success* (26,2 min en lloc dels 3 min habituals). El post és a producció (200) des d'aleshores. |

**Causa immediata:** un `apt-get` que es va quedar encallat en un mirall d'Ubuntu lent. El pas té
`continue-on-error: true`, així que no va fer fallar el job: només el va endarrerir 23 minuts.
El mateix pas, al run d'staging que corria alhora, va trigar 55 s.

**Per què no ens n'hem adonat:** el CMS no diu res de l'estat del desplegament, el web no dona cap
senyal i l'únic avís era l'Issue `deploy-failure` de GitHub, que ningú mira quan tot va bé.

## 2. Per què «últimament falla molt»

Onze dels últims 60 desplegaments a producció han fallat (~18 %), tots amb la mateixa causa:

```
ssh: connect to host <DINAHOSTING_HOST> port 22: Connection timed out
rsync error: unexplained error (code 255)
```

Runs afectats (últims dies): `49529497928`, `49527823469` (15/12) · `50510877203` (19/12) ·
`50596599358`, `50611762485`, `50611982647`, `50614848841`, `50615094085`, `50679301533` (20/12) ·
`50738089558`, `50798150770` (21/12).

**Evidència que és intermitent (i no un servidor caigut ni un problema de claus/permisos):**

- El 20/12, en mitja hora: fallades a les **10:11, 10:13, 10:43 i 10:45** i èxits a les
  **10:30, 10:32 i 10:49**. Mateix servidor, mateixes claus, mateix workflow.
- Des de la xarxa local, el port 22 de `vl28359.dinaserver.com` **respon** (`nc -z` correcte,
  2026-12-22). Un `Connection timed out` vol dir que el SYN no rep cap resposta: és filtratge de
  xarxa (firewall/límit de connexions) o una finestra d'indisponibilitat d'aquella xarxa, no un
  error d'autenticació.
- Els timeouts arriben sempre als 3 intents seguits del mateix run (la finestra dura més que
  els 3 × ~25 s que s'esperava el workflow).

**Factor que ho empitjora:** **8 de cada 10 desplegaments automàtics són `workflow_dispatch` del
bot d'analítica** (cada hora), que desplega a producció un canvi que gairebé sempre és només
`static/stats/analytics.json`. Cada un obre la seva connexió SSH: com més desplegaments
innecessaris, més probabilitat d'ensopegar amb una finestra de bloqueig, i més temps amb el web
desactualitzat quan un desplegament de contingut falla.

**Pendent de confirmar amb Dinahosting:** si hi ha un límit de connexions SSH per IP o un
bloqueig de rangs d'IP de GitHub (no es pot veure des del compte).

## 3. Què s'ha fet perquè no torni a passar

1. **Visibilitat al CMS i al web (el que faltava).**
   - `static/estat/estat.js` + `static/estat/index.html` → pàgina **<https://blog.pocallum.cat/estat/>**
     amb l'últim desplegament a producció i a staging, quins canvis encara no són a la web i els
     darrers runs un a un; s'actualitza sola cada 60 s. Llegeix l'API pública de GitHub (no cal
     cap token; màxim 60 peticions/hora, amb memòria cau de 3 min).
   - `static/admin/index.html` carrega el mateix script: dins del CMS surt un **cartell vermell o
     taronja a baix a la dreta** només quan hi ha un problema (deploy fallit, deploy que passa de
     8 min, contingut encara no publicat, post en esborrany o amb data futura). Si no surt res,
     tot ha anat bé.
   - CSP propi a `static/estat/.htaccess` (només afegeix `api.github.com` a `connect-src`; el CSP
     global del lloc no es toca) i `noindex`.
2. **El pas d'imatges ja no pot penjar 23 min:** `timeout-minutes: 6` al pas dels dos workflows de
   deploy + `-o Acquire::http::Timeout=20 -o Acquire::https::Timeout=20 -o Acquire::Retries=1` a
   tots els `apt-get` dels quatre workflows que en fan servir (`deploy-produccio`,
   `deploy-staging`, `optimitza-webp`, `optimitza-media`). Si l'apt-get s'enquiquina, es continua
   sense generar WebP (l'`img.html` caurà a l'original) en lloc de bloquejar la publicació.
3. **Més marge contra els bloquejos SSH:** `deploy-produccio.yml` ara fa **5 intents d'rsync amb
   espera creixent (15 / 30 / 45 / 60 s)** en lloc de 3 intents amb 10 s → ~2,5 min de tolerància a
   un bloqueig curt (abans ~45 s).
4. **L'analítica ja no desplega el web sencer (2026-12-22, mateix dia).**
   - Nou workflow **`.github/workflows/sync-analytics.yml`**: publica **només**
     `static/stats/analytics.json` a Dinahosting (un fitxer de ~300 KB, sense build d'Hugo ni
     Pagefind, checkout amb `sparse-checkout: static/stats`), amb **grup de concurrència propi**
     (`analytics-produccio`) i els mateixos 5 reintents amb espera creixent que el deploy complet
     (i la mateixa tolerància del codi 23). Si falla, no passa res: el dashboard ensenya «dades de
     fa X h» i el pròxim desplegament de contingut el posa al dia.
   - `fetch-analytics.yml`: el pas *Trigger deploys* ara llança `deploy-staging.yml` (staging,
     sense SSH, no toca producció) + `sync-analytics.yml`, **no** `deploy-produccio.yml`.
   - Efecte: els desplegaments complets de producció passen de ~5 al dia a **1-2** (només quan hi
     ha contingut o codi nou), desapareix el risc que un post desat al CMS quedi en cua darrere
     d'un desplegament d'analítica (grup `pages-produccio`) i baixen les connexions SSH. El
     dashboard de producció continua tan fresc com abans (el JSON es sincronitza cada hora).
   - Provat amb un `rsync` simulacre: èxit al 1r intent, codi 23 conegut (tolerat), èxit al 3r
     intent, i 5 intents fallits → exit 1 amb el missatge tranquil·litzador.
   - **Verificat en producció (22/12, 17:33–17:40 UTC):** push `e71edace41c` a `develop` (i `main`
     sincronitzada, perquè `fetch-analytics` corre des de `main`); el desplegament complet de
     producció va sortir bé (17:37:48) i el nou `sync-analytics.yml` llançat a mà (run `51125471337`)
     va trigar **3 s**, va transferir **1 fitxer** i el `sha256` de
     `https://blog.pocallum.cat/stats/analytics.json` coincideix amb el del repo. El mateix dia a les
     17:17 el bot d'analítica havia tornat a fer fallar un `deploy-produccio` per timeout SSH: és
     exactament el cas que aquest canvi elimina.

## 4. Què queda per fer (P1)

- **Preguntar a Dinahosting** si el firewall bloqueja connexions SSH repetides o rangs d'IP de
  GitHub Actions. (Ara que l'analítica ja no desplega el web, si els timeouts baixen sols, vol dir
  que la causa era el nombre de connexions.)
- Si els timeouts continuen: obrir un Issue *pin* amb el resum dels runs fallits, o afegir un
  reintent automàtic del deploy 5 min després d'una fallada.

## 5. Com comprovar-ho si torna a passar

- <https://blog.pocallum.cat/estat/> (o el cartell dins de <https://blog.pocallum.cat/admin/>).
- GitHub → Actions → *Deploy → Producció (Dinahosting)*.
- Log del run: si el temps es perd al pas «Genera WebP…», és l'apt-get; si surt
  `ssh: connect to host … Connection timed out`, és la xarxa cap a Dinahosting.
