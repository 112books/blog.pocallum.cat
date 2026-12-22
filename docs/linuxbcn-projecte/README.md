# Fitxa de projecte per a linuxbcn.com — actualització (2026-12-21)

Documentació del projecte **blog.pocallum.cat** preparada per publicar a
[linuxbcn.com](https://linuxbcn.com) dins de `/projectes/`.

## Què hi ha

```
docs/linuxbcn-projecte/blog-pocallum/
├── index.ca.md   # fitxa del projecte (català)
└── index.en.md   # fitxa del projecte (anglès)
```

Substitueixen (o actualitzen) la fitxa que ja existeix a
`../linuxbcn-2026/content/projectes/blog-pocallum/`, que és del 15 de
setembre de 2026 — d'abans de publicar el tema, el dashboard d'estadístiques,
els textos alternatius i les optimitzacions d'imatge.

## Com posar-la a linuxbcn.com

```bash
cp docs/linuxbcn-projecte/blog-pocallum/index.ca.md \
   ../linuxbcn-2026/content/projectes/blog-pocallum/index.ca.md
cp docs/linuxbcn-projecte/blog-pocallum/index.en.md \
   ../linuxbcn-2026/content/projectes/blog-pocallum/index.en.md
```

- Les **imatges** ja són a la carpeta del projecte (`blog-pocallum-01.png` i
  `blog-pocallum-cms-01.png`): el document les referencia igual que abans.
- El **repositori del blog es public** (MIT): https://github.com/112books/blog.pocallum.cat - la fitxa porta `web:` i `repo:`, i la plantilla en pinta el bloc Com accedir-hi.
- El **frontmatter** manté els camps i valors de la fitxa existent
  (`slug: blog-pocallum`, `weight: 3`, `date: 2026-09-15`,
  `serveis: ["migracio-wordpress"]`, `image: blog-pocallum-01.png`), amb
  `lastmod: 2026-12-21` i la `description` actualitzada.
- Si vols una imatge nova de portada, qualsevol captura de
  `blog.pocallum.cat` a 1600 px d'ample funciona; el nom ha de ser
  `blog-pocallum-01.png` o cal canviar el camp `image`.

## Què hi ha de nou respecte de la fitxa del setembre

- Secció **«El que ha canviat des del setembre»**: Sveltia CMS, dashboard
  d'estadístiques propi, texts alternatius automàtics (2.354), imatges WebP
  (−42%), vídeos incrustats, capçaleres de seguretat, desplegament amb
  verificacions i `llms.txt`.
- Secció **«El tema, publicat en obert»**:
  [hugo-theme-pocallum](https://github.com/112books/hugo-theme-pocallum) amb
  llicència MIT, marca parametritzada i contingut fora de la llicència.
- Xifres actualitzades (2.360 URLs de paritat, 3.020 etiquetes amb 301,
  5.702 URLs al sitemap, 3.092 visites netes de GoatCounter).
- Enllaços finals: blog, tema (MIT) i la guia de sortir de WordPress.

## Pendent de decidir

Si vols, el **tema** també pot ser una fitxa pròpia de projecte
(`projectes/hugo-theme-pocallum/`): és programari lliure publicat, amb
`exampleSite`, i encaixa amb el discurs de LinuxBCN. Seria un document curt
(què és, què resol, com es fa servir, llicència MIT, enllaç al repositori i al
lloc d'exemple). Digues-ho i el preparo igual que aquests.
