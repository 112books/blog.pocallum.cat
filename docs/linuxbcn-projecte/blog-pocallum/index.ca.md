---
title: "Blog de Pocallum — De Blogger a WordPress, de WordPress a Hugo"
seo_title: "Blog de Pocallum: de Blogger a Hugo, 2.353 posts | LinuxBCN"
slug: "blog-pocallum"
weight: 3
year: 2026
date: 2026-09-15
client: "Pocallum / Joan Linux Martínez"
sector: "fotografia"
perfils: ["microempreses","mitjans-editorials"]
description: "Blog.pocallum.cat: de Blogger a WordPress i, ara, a Hugo estàtic. 2.353 posts migrats amb paritat total d'URLs, sense base de dades ni dependències, amb el tema publicat en obert (MIT). LinuxBCN."
lastmod: "2026-12-21"
draft: false
serveis: ["migracio-wordpress"]
web: "https://blog.pocallum.cat/"
repo: "https://github.com/112books/blog.pocallum.cat"
image: "blog-pocallum-01.png"
---

## Adéu WordPress, hola Hugo

El Blog de Pocallum —una crònica fotogràfica de concerts, festivals, càmeres i vida de barri a Barcelona des del 2010— ha canviat el motor per complet, i no és la primera vegada. El resultat d'aquest darrer pas: més velocitat, menys superfície d'atac, i el mateix contingut íntegre amb les mateixes URLs.

---

## Tres eres, un mateix blog

El blog no ha viscut sempre a WordPress. Va començar a **Blogger**, la plataforma gratuïta de Google: còmoda per començar, però amb el contingut, les dades i el disseny sota control d'un tercer que no oferia ni sobirania ni previsibilitat a llarg termini.

El pas a **WordPress** ja va ser un salt cap al programari lliure: codi obert, control del propi contingut, sense dependre d'una única empresa per continuar existint. Va servir bé durant 15 anys, però amb el temps va anar acumulant el pes propi de qualsevol CMS amb base de dades: plugins, actualitzacions constants, i una superfície d'atac que no parava de créixer.

Amb **Hugo**, el cicle es tanca amb el pas definitiu: web estàtic, sense base de dades ni dependències de tercers, allotjat als nostres propis servidors. Sobirania completa de les dades, cap intermediari, cap superfície per explotar. Del núvol de Google al programari lliure, i del programari lliure a la sobirania total: cada pas ha fet el blog una mica més net, més senzill, més pur i més proactiu.

Hugo també és programari lliure, i hi seguim fidels a la mateixa filosofia: no ens limitem a fer-lo servir, hi col·laborem. Actualment estem ajudant amb les traduccions i documentant la versió en català del projecte. El mateix fem amb **Sveltia CMS**, l'editor visual d'aquest blog: n'hem fet la traducció al català i n'enviem els canvis al projecte original.

---

## Per què marxar de WordPress

WordPress va servir bé durant una dècada, però acumulava problemes que no es podien ignorar:

- **Pes i lentitud:** 2.353 posts, 137.029 paraules, 96 categories i 3.177 etiquetes, servits per un CMS amb base de dades MySQL i PHP.
- **Seguretat:** WordPress és un objectiu massiu per a bots i exploits; cada plugin és una superfície d'atac més.
- **Manteniment:** actualitzacions constants del nucli, plugins i temes, i pedaços amb cada versió.
- **Vulnerabilitat històrica:** amb 15 anys d'historial, qualsevol versió oblidada era un risc.

WordPress cada vegada és millor i més potent, però això mateix el fa sobredimensionat per a un blog. Gasta recursos de servidor que encareixen el manteniment innecessàriament en projectes que haurien de ser senzills, per oferir seguretat i funcionalitats que mai farem servir. Passar a un web estàtic també és un petit gra de sorra per ser una mica més sostenibles.

---

## El procés de migració

La migració es va fer pas a pas, amb la seguretat de poder tornar enrere en tot moment:

1. **Exportació completa** del WordPress via XML —tot el contingut: posts, categories, etiquetes i metadades.
2. **Conversió a Markdown** amb l'eina `wordpress-export-to-markdown` (v3.0.5): 2.353 posts (i 10 drafts) convertits en fitxers `.md` nets.
3. **Post-processament** amb un script propi que va recuperar miniatures, imatges principals, tags des de la font canònica i va resoldre shortcodes de Vimeo escapats.
4. **Tema Hugo propi**, heretant el sistema de disseny del web pare però adaptat al blog: llistat cronològic, arxiu mensual, mosaic, lightbox i cercador estàtic.
5. **Paritat completa d'URLs:** cada permalink de WordPress (`/AAAA/MM/DD/slug/`) es manté idèntic. Cap enllaç existent —externs, resultats de cercadors, RSS— es trenca. Comprovat amb un crawler 1:1 (**2.360 URLs verificades, 100%**).
6. **Paritat d'arxius:** les categories jeràrquiques del WordPress (`/category/pare/fill/`) i les etiquetes es resolen amb **redireccions 301** al `.htaccess`, perquè 15 anys d'indexació —més de 3.000 URLs d'etiquetes i 259 de categories— no es trenquessin.
7. **SEO:** títols i meta descriptions de Yoast conservats, JSON-LD, Open Graph i Twitter Cards generats pel tema, sense plugins.

---

## Avantatges

- **Rendiment:** sense PHP ni MySQL. HTML pur i minificat, servit fins i tot des d'un hosting bàsic, amb temps de càrrega en picat.
- **Seguretat:** no hi ha res a explotar —no hi ha admin, no hi ha base de dades, no hi ha plugins.
- **Control total:** el contingut viu a Git, versionat, clonable, sense dependència de cap CMS tancat. S'edita en Markdown.
- **Cercador estàtic (Pagefind):** cerca a text complet, indexada en el build, sense servidor ni cookies.
- **Analítica sense cookies:** GoatCounter, complint RGPD, amb el mateix comptador que ja hi havia.
- **Gestió senzilla:** textos i imatges en fitxers, res a base de dades.
- **Edició sense fricció:** **Sveltia CMS** adaptat al nostre gust i necessitats —edició visual del contingut sense necessitat de tocar Markdown a mà.

{{< gallery "blog-pocallum-cms-01.png" >}}
*Editant un post des de Sveltia CMS, amb previsualització en directe i categories/tags heretats del blog original.*

---

## El que ha canviat des del setembre

La migració va ser el punt de partida, no el final. Un cop el lloc va estar publicat, la feina ha continuat en quatre direccions:

### Publicar des del mòbil, sense tocar el codi

El **CMS Sveltia** funciona sobre el mateix repositori de Git: s'obre al navegador, es puja la fotografia, s'escriu el text i es desa. El desament crea un commit i dispara els desplegaments. No hi ha cap servidor d'administració ni cap base de dades al darrere.

### Estadístiques pròpies, sense cookies

Un **dashboard d'estadístiques** propi (pàgina estàtica + fitxer JSON que actualitza GitHub Actions cada pocs minuts) llegeix les dades de GoatCounter i en treu gràfics de visites per dia, mes i any, rànquings de posts i pàgines, referrers, navegadors i dispositius. Chart.js està autoallotjat al servidor: cap CDN, cap petició a tercers, cap galeta.

### Accessibilitat i imatge

- **Text alternatiu automàtic:** 2.354 imatges del llegat que no en tenien s'han descrit amb un model de visió que treballa sobre el fitxer original; les noves ja neixen amb el camp `alt` obligatori des del CMS.
- **Imatges optimitzades:** variants WebP de 2.500 px i 800 px generades al build (19.516 originals, 3.131 MB → 25.948 fitxers WebP, 1.813 MB: **−42%**), i una derivada de 1.200 px per a les xarxes socials, perquè el preview dels enllaços no es quedi sense foto.
- **Vídeos incrustats** amb només enganxar la URL de Vimeo o YouTube (amb `youtube-nocookie` per no posar galetes).

### Seguretat i SEO

- **Capçaleres de seguretat** (CSP, HSTS, X-Content-Type-Options, X-Frame-Options, Referrer-Policy) i **redirecció HTTP→HTTPS** al `.htaccess`.
- **Desplegament amb verificacions automàtiques:** el workflow atura la publicació si troba cap imatge trencada o cap URL mal resolta, i obre una *issue* a GitHub si el desplegament falla.
- **SEO i cercadors d'IA:** `robots.txt` amb permisos explícits per a cercadors i agents d'IA, `sitemap.xml` (5.702 URLs), i `llms.txt` + `llms-full.txt` (584 KB, 3.231 entrades) perquè els assistents que llegeixen webs entenguin el lloc.

---

## El tema, publicat en obert

El tema del blog s'ha extret i **publicat com a projecte de programari lliure** amb llicència **MIT**:

→ **[github.com/112books/hugo-theme-pocallum](https://github.com/112books/hugo-theme-pocallum)**

- **Codi lliure:** plantilles, estils, scripts i llicència MIT. Qualsevol el pot fer servir, modificar i redistribuir mantenint l'avís de copyright.
- **Amb lloc d'exemple:** el repositori inclou un `exampleSite` amb tres entrades i imatges de mostra, per arrencar-lo amb una ordre.
- **Marca parametritzada:** nom, domini, lemes, correu, xarxes, analítica i comentaris es configuren des del `hugo.toml`, sense tocar cap plantilla.
- **Contingut a part:** la llicència cobreix el codi, **no** els textos, les fotografies ni la marca del blog. Això queda dit explícitament al `NOTICE.md` i a l'avís legal del lloc.
- **Tipografies amb la seva llicència:** Inter, Syne i IBM Plex Sans Condensed (SIL OFL 1.1) i ChicagoFLF (domini públic), amb el text de la llicència al repositori.

És la mateixa filosofia de sempre portada al detall: si hem construït una eina bona, també ha de poder servir a algú altre.

---

## El resultat en xifres

- **2.353 posts i 137.029 paraules** de contingut, migrats íntegres.
- **71 comentaris** llegats conservats com a contingut estàtic dins dels posts.
- **2.360 URLs** verificades una a una contra el WordPress antic: **100%** de paritat.
- **2.354 textos alternatius** generats per a les imatges del llegat.
- **3.020 etiquetes i 259 categories** antigues amb redirecció 301.
- **5.702 URLs** al `sitemap.xml`.
- **3.092 visites netes** comptabilitzades amb GoatCounter del 7 de juliol al 14 de desembre de 2026 (161 dies, 19,2 visites/dia), sense cap galeta ni dada personal.
- Un sol fitxer Markdown per post, amb el frontmatter complet (data, categories, tags, miniatures).

### Optimització d'imatges — estalvi real

| | Fitxers | Pes |
|---|---|---|
| Originals | 19.516 | 3.131 MB |
| WebP (display 2500px + miniatures 800px) | 25.948 | 1.813 MB |

**Estalvi: 1.318 MB (−42,1%)**, uns 0,07 MB de mitjana per imatge, sense pèrdua de qualitat visible. Les originals no es toquen mai: són l'arxiu del fotògraf.

---

## Per què Hugo

Hugo és un generador de llocs estàtics escrit en Go: compila 2.300+ pàgines en qüestió de segons, sense dependència de runtime, amb un sistema de templates potent i net. Per a un blog fotogràfic amb 15 anys d'historial, Hugo fa exactament el que ha de fer: transformar Markdown en HTML ràpid i deixar el contingut a l'abast de qui l'ha creat.

La migració sencera —amb la seva escala planificada: backup complet, desplegament de l'HTML, verificació URL a URL, i només aleshores retirada del WordPress— és un procés que qualsevol persona amb un blog de WordPress pot replicar. I qui ho vulgui fer, ara també es pot estalviar la part del tema: el tenim publicat i és lliure.

Ara el blog és més ràpid, més segur, i 15 anys de fotografies continuen allà on són.

→ [blog.pocallum.cat](https://blog.pocallum.cat)
→ [Tema del blog (MIT)](https://github.com/112books/hugo-theme-pocallum)
→ [Guia: com sortir de WordPress sense perdre res](/guies/sortir-de-wordpress/)
