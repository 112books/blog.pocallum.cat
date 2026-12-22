# Manual del CMS — publicar al blog

> Guia per a qui publica (usuari del CMS). Els detalls tècnics del projecte són a `CLAUDE.md`.
> Última actualització: 2026-12-15.

## Accés

- **Producció:** <https://blog.pocallum.cat/admin/>
- **Staging:** <https://112books.github.io/blog.pocallum.cat/admin/>
- **Login amb el botó «Sign In Using Access Token»**: s'hi enganxa un *personal access token* de GitHub amb permís d'escriptura sobre el repo `112books/blog.pocallum.cat`. No hi ha contrasenya pròpia. El token es desa al navegador: només cal enganxar-lo una vegada per navegador (si caduca o el revoques, torna a passar-ne un de nou).
  - **Com crear-lo:** GitHub → Settings → Developer settings → *Fine-grained tokens* → **Generate new token**; *Repository access*: només `112books/blog.pocallum.cat`; *Permissions*: **Contents → Read and write** (i **Pull requests → Read and write** si mai s'activa el flux editorial). Amb un token clàssic n'hi ha prou amb l'scope `repo`.
  - ⚠️ El botó **«Sign In with GitHub» NO funciona en aquest lloc**: Sveltia no suporta PKCE per a GitHub i cau a l'OAuth de Netlify (`api.netlify.com/auth?provider=github&site_id=blog.pocallum.cat` → *Not Found*, perquè el web no és a Netlify). Si el cliques, surt «Authentication aborted» / una finestra amb *Not Found*: és normal, fes servir el token.

Cada desament desa un commit a la branca `develop` i llança sols dos desplegaments (staging i producció). No cal fer res més: al cap de 2–3 minuts el post és en línia.

## Crear un post

**Posts → New Post**. Camps, en ordre:

| Camp | Què hi va |
|------|-----------|
| **Títol** | El títol visible. No cal posar-hi la data: ja surt de «Data i hora». |
| **Data i hora** | Dia **i hora** de publicació. Ve omplert amb el moment de creació. |
| **Slug** | Opcional. Si el deixes buit, es genera del títol. |
| **Categories** | Càmeres i òptiques (llista tancada; se'n poden crear de noves a l'apartat *Categories*). |
| **Tags** | Separa'ls per comes: `jazz, blues, concert`. |
| **Miniatura** | Foto dels llistats (portada, arxiu, categories). Si és buida, s'usa la imatge principal. |
| **Text alt de la miniatura** | Descripció curta per a lectors de pantalla i Google. Si és buit, s'usa el títol. |
| **Imatge principal** | Foto de capçalera del post. |
| **Text alt de la imatge principal** | Descripció curta. Si és buit, s'usa el títol. |
| **URL àlbum** | Opcional: enllaç a Google Fotos o similar («Veure l'àlbum complet →»). |
| **Draft** | Marcat = esborrany: **no es publica** a staging ni a producció. |
| **Contingut** | El text en Markdown. Imatges: `![descripció de la foto](URL)`. Vídeos: **enganxa la URL** de Vimeo o YouTube tota sola a una línia — s'empotra sol. Valen les formes habituals: `https://vimeo.com/123456789`, `https://youtu.be/XXXXXXXXXXX`, `https://www.youtube.com/watch?v=XXXXXXXXXXX`, i també dins un enllaç (`[clip](URL)`). YouTube s'empotra via `youtube-nocookie.com` (sense tracking). |
| **— SEO —** | `noindex` (no indexar), «Títol SEO» i «Descripció SEO» (màx. 155 car.). Opcionals. |

## Data i hora: per a què serveix

L'hora no canvia l'URL (que continua sent `/2026/10/26/slug/`), però **sí l'ordre**:

- La portada, els llistats, l'arxiu, el feed i la tira de navegació del post ordenen per data **i hora**.
- Si publiques **dos o tres posts el mateix dia**, posa'ls hores diferents i sortiran en l'ordre que vulguis (el més recent primer).
- Exemple: `2026-10-26 10:30`, `2026-10-26 18:05`, `2026-10-26 22:40`.
- Si deixes l'hora a `00:00` (o en un post antic només hi ha el dia), el desempat entre posts del mateix dia el decideix el títol — pot no ser l'ordre que vols.

Els **2.353 posts migrats del WordPress** tenen només dia. Si un dia et molesta l'ordre d'un post antic, obre'l al CMS i posa-li una hora com a la resta de camps.

## Imatges

- Les imatges pujades al CMS van a `static/media/` i es publiquen a `/media/…`. No cal tocar res més.
- El desplegament genera automàticament les versions **WebP** (800 i 2500 px) i una derivada **og.jpg** de 1200 px per als previews de WhatsApp/X/Facebook.
- Límit: les imatges de `static/media` es redueixen a **2500 px** de costat més llarg (qualitat 85). Les originals bones les guardes tu fora del repo (catàleg de Lightroom).
- **Text alt sempre**: a les imatges del cos, escriu-lo dins els claudàtors (`![descripció](URL)`). Als camps de miniatura i imatge principal hi ha els camps `thumbnail_alt` i `image_alt`.

## Publicar, despublicar, esborrar

- **Publicar:** desmarca **Draft** i desa. Els drafts no surten a cap dels dos llocs.
- **Canviar un post publicat:** edita'l i desa; es redesplega sol.
- **Esborrar:** des del CMS (acció *Delete*). L'URL passa a 404; si el post estava indexat, Google el podarà.

## Saber si el post s'ha publicat de veritat

El CMS desa el post al repositori, però el web no es publica fins que el desplegament automàtic acaba bé (uns 2–4 min). Si el desplegament falla, el post queda desat i **no surt** a blog.pocallum.cat fins al següent desplegament correcte.

Per no haver-ho d'endevinar:

- **Avís dins del CMS:** si hi ha cap problema, a baix a la dreta de la pantalla de `/admin/` surt un cartell vermell o taronja amb el motiu (i una **×** per tancar-lo). Si no surt cap cartell, tot ha anat bé.
- **Pàgina d'estat:** <https://blog.pocallum.cat/estat/> (també <https://112books.github.io/blog.pocallum.cat/estat/> o, en local, <http://localhost:1313/estat/>). Mostra l'últim desplegament a producció i a staging, quins canvis encara no són a la web i els darrers desplegaments un a un. S'actualitza sol cada minut.

Què hi surt i què vol dir:

| Missatge | Què passa | Què cal fer |
|---|---|---|
| «El desplegament a producció ha fallat…» | El canvi és al repo però no a la web. El motiu més habitual és que el servidor de Dinahosting no respon (SSH). | Esperar: el següent desplegament (o el que es llança sol cada hora) el publica. Si tens pressa, obre el workflow a GitHub i torna'l a llançar. |
| «El desplegament a producció fa N min que va començar» | Encara s'està fent (les fotos noves allarguen el procés). | Esperar; si passa de 20 min, mira el detall a GitHub. |
| «El darrer canvi de contingut… encara no és a blog.pocallum.cat» | Falta desplegar. | Esperar 2–4 min i refrescar. |
| «El post … està marcat com a esborrany» | **Draft** marcat: no es publica enlloc. | Desmarca'l i desa. |
| «El post … té data futura» | Hugo no publica un post amb data posterior a ara: el fitxer hi és però no surt. | Posa-li una data i hora passades (o espera que arribi l'hora). |

## Errors típics

| Símptoma | Causa / què fer |
|---|---|
| En desar surt «failed to fetch» o falta la imatge | La pujada ha fallat a mitges. Torna a obrir el post i torna a pujar la imatge abans de desar. Si el post queda amb `thumbnail`/`image` apuntant a un fitxer que no existeix, la imatge dona 404. |
| La imatge no es veu al web | Comprova que el fitxer s'ha pujat (es veu al widget) i que el desplegament ha acabat. Al cap de 2–3 minuts recarrega amb `Ctrl+Shift+R`. |
| 404 en un post acabat de crear | Segurament és **Draft**. Desmarca'l i desa. |
| El títol i l'URL porten la data dues vegades | No escriguis la data al títol: el camp «Data i hora» ja la posa a l'URL i als llistats. |
| La pujada d'imatge falla amb un fitxer molt gran | Redueix-lo abans (2500 px, ~1,5 MB). El workflow ho fa sol, però el CMS puja el fitxer original. |
| No puc fer login | Fes servir el botó **«Sign In Using Access Token»** amb un token de GitHub amb *Contents: Read and write* sobre `112books/blog.pocallum.cat` (vegeu «Accés»). El botó «Sign In with GitHub» no funciona: porta a l'OAuth de Netlify (*Not Found*). Si el token ha caducat o s'ha revocat, l'CMS dona 401: genera'n un de nou i torna'l a enganxar. |

## On mirar més

- `docs/PENDENTS.md` — què queda per fer al projecte.
- `CLAUDE.md` — arquitectura, desplegament i decisions tècniques (per a agents).
- `docs/INCIDENCIA-*.md` — historial d'incidències d'imatges i desplegaments.
