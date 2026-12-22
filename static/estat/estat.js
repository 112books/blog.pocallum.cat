/*!
 * estat.js — «El post s'ha publicat?» — estat dels desplegaments del blog
 * ---------------------------------------------------------------------------
 * Consulta l'API pública de GitHub Actions (el repo és públic: NO cal cap token)
 * i diu si el darrer desplegament a producció (Dinahosting) ha anat bé.
 *
 * Dos modes, segons on es carrega:
 *   - /estat/  → pàgina sencera (hi ha <div id="estat-app">).
 *   - /admin/  → avís flotant NOMÉS quan hi ha cap problema (sobre Sveltia CMS).
 *
 * Els desplegaments els fan dos workflows:
 *   .github/workflows/deploy-produccio.yml  → blog.pocallum.cat (Dinahosting)
 *   .github/workflows/deploy-staging.yml    → 112books.github.io (staging)
 * Cada push a develop (des del CMS) els dispara sols.
 */
(function () {
  'use strict';

  var CFG = {
    owner: '112books',
    repo: 'blog.pocallum.cat',
    branch: 'develop',
    prodWorkflow: 'deploy-produccio.yml',
    stagingWorkflow: 'deploy-staging.yml',
    contentPath: 'content/posts',
    api: 'https://api.github.com',
    cacheKey: 'estat-publicacio-v1',
    cacheMs: 180000,          // 3 min: l'API sense token admet 60 peticions/hora
    slowDeployMs: 8 * 60000,  // un desplegament que passa de 8 min ja és sospitós
    runsPerWorkflow: 8,
    maxPosts: 2,
  };

  // ── Traducció dels passos que poden fallar a un missatge humà ─────────────
  var STEP_TEXT = [
    ['Deploy a Dinahosting via rsync', "No s'ha pogut connectar amb el servidor de Dinahosting (SSH). Els fitxers no s'han actualitzat."],
    ['Deploy to GitHub Pages', 'Ha fallat la publicació a staging (GitHub Pages).'],
    ['Build Hugo', "El web no s'ha pogut generar (error de build d'Hugo)."],
    ['ZgotmplZ', "Una imatge té un espai al nom del fitxer: el web no s'ha publicat (cal renombrar-la)."],
    ['sense renderitzar', 'Una imatge del cos del post té una URL amb espais: el web no s\'ha publicat.'],
    ['Index with Pagefind', 'Ha fallat la indexació de la cerca (Pagefind).'],
    ['WebP', "Ha fallat la generació de les versions WebP de les imatges."],
    ['Optimitza', "Ha fallat l'optimització de les imatges."],
    ['Checkout', 'Ha fallat la recollida del codi del repositori.'],
    ['Install Hugo', "Ha fallat la instal·lació d'Hugo."],
    ['Ajusta el pes', "Ha fallat l'ajust de pes de les imatges publicades."],
    ['Obre o actualitza un avís', "Ha fallat el mateix avís d'error (l'Issue de GitHub), no el desplegament."],
  ];

  function explainStep(step, job) {
    var name = step || job || '';
    for (var i = 0; i < STEP_TEXT.length; i++) {
      if (name.indexOf(STEP_TEXT[i][0]) !== -1) return STEP_TEXT[i][1];
    }
    return name
      ? 'Ha fallat el pas «' + name + '». Mira els detalls del run a GitHub.'
      : 'El desplegament ha fallat. Mira els detalls del run a GitHub.';
  }

  // ── Utilitats de dates ───────────────────────────────────────────────────
  function d(iso) { return iso ? new Date(iso) : null; }

  function rel(iso) {
    if (!iso) return '';
    var sec = (Date.now() - new Date(iso).getTime()) / 1000;
    var rtf = new Intl.RelativeTimeFormat('ca', { numeric: 'auto' });
    if (Math.abs(sec) < 90) return rtf.format(-Math.round(sec), 'second');
    if (Math.abs(sec) < 3600) return rtf.format(-Math.round(sec / 60), 'minute');
    if (Math.abs(sec) < 86400) return rtf.format(-Math.round(sec / 3600), 'hour');
    return rtf.format(-Math.round(sec / 86400), 'day');
  }

  function abs(iso) {
    if (!iso) return '—';
    try {
      return new Intl.DateTimeFormat('ca', {
        dateStyle: 'short', timeStyle: 'short', timeZone: 'Europe/Madrid'
      }).format(new Date(iso));
    } catch (e) { return new Date(iso).toLocaleString(); }
  }

  // ── GitHub API ───────────────────────────────────────────────────────────
  function getJSON(url, raw) {
    return fetch(url, {
      headers: raw ? { Accept: 'application/vnd.github.v3.raw' }
                   : { Accept: 'application/vnd.github+json' }
    }).then(function (res) {
      if (!res.ok) {
        var err = new Error('GitHub API ' + res.status);
        err.status = res.status;
        throw err;
      }
      return raw ? res.text() : res.json();
    });
  }

  function runsUrl(workflow) {
    return CFG.api + '/repos/' + CFG.owner + '/' + CFG.repo +
      '/actions/workflows/' + workflow + '/runs?branch=' + CFG.branch +
      '&per_page=' + CFG.runsPerWorkflow;
  }

  function failedStep(runId) {
    return getJSON(CFG.api + '/repos/' + CFG.owner + '/' + CFG.repo +
      '/actions/runs/' + runId + '/jobs?per_page=20').then(function (d) {
      var jobs = d.jobs || [];
      var bad = jobs.filter(function (j) {
        return j.conclusion === 'failure' || j.conclusion === 'timed_out';
      })[0];
      if (!bad) return null;
      var step = (bad.steps || []).filter(function (s) {
        return s.conclusion === 'failure' || s.conclusion === 'timed_out';
      })[0];
      return { job: bad.name, step: step ? step.name : null };
    }).catch(function () { return null; });
  }

  function currentStep(runId) {
    return getJSON(CFG.api + '/repos/' + CFG.owner + '/' + CFG.repo +
      '/actions/runs/' + runId + '/jobs?per_page=20').then(function (d) {
      var jobs = d.jobs || [];
      for (var i = 0; i < jobs.length; i++) {
        var steps = jobs[i].steps || [];
        for (var k = 0; k < steps.length; k++) {
          if (steps[k].status === 'in_progress' || steps[k].status === 'queued') {
            return steps[k].name;
          }
        }
      }
      return null;
    }).catch(function () { return null; });
  }

  function lastContentCommit() {
    return getJSON(CFG.api + '/repos/' + CFG.owner + '/' + CFG.repo +
      '/commits?sha=' + CFG.branch + '&path=' + CFG.contentPath + '&per_page=1')
      .then(function (list) {
        if (!list || !list.length) return null;
        var c = list[0];
        return {
          sha: c.sha,
          url: c.html_url,
          message: (c.commit.message || '').split('\n')[0],
          date: c.commit.committer.date,
          author: (c.commit.author || {}).name || '',
        };
      }).catch(function () { return null; });
  }

  // Posts tocats al darrer commit de contingut: detecta drafts i dates futures
  // (Hugo no publica els posts amb data futura → el post «no surt» sense error).
  function inspectPosts(sha) {
    return getJSON(CFG.api + '/repos/' + CFG.owner + '/' + CFG.repo +
      '/commits/' + sha).then(function (c) {
      var files = (c.files || []).map(function (f) { return f.filename; })
        .filter(function (f) {
          return f.indexOf(CFG.contentPath + '/') === 0 && /\.md$/.test(f);
        })
        .slice(0, CFG.maxPosts);
      return Promise.all(files.map(function (path) {
        return getJSON(CFG.api + '/repos/' + CFG.owner + '/' + CFG.repo +
          '/contents/' + path.split('/').map(encodeURIComponent).join('/') +
          '?ref=' + sha, true).then(function (text) {
          var fm = parseFront(text);
          return {
            path: path,
            title: fm.title || path.split('/').pop().replace(/\.md$/, ''),
            date: fm.date || null,
            draft: /^true$/i.test(fm.draft || ''),
          };
        }).catch(function () { return null; });
      }));
    }).then(function (list) {
      return (list || []).filter(Boolean);
    }).catch(function () { return []; });
  }

  function parseFront(text) {
    var m = /^---\r?\n([\s\S]*?)\r?\n---/.exec(text || '');
    if (!m) return {};
    var out = {};
    m[1].split(/\r?\n/).forEach(function (line) {
      var mm = /^([A-Za-z_]+):\s*(.*)$/.exec(line);
      if (!mm) return;
      out[mm[1]] = mm[2].trim().replace(/^["']|["']$/g, '');
    });
    return out;
  }

  // ── Recol·lecció de l'estat ──────────────────────────────────────────────
  function summarize(runs) {
    var ok = runs.filter(function (r) { return r.conclusion === 'success'; })[0] || null;
    var ko = runs.filter(function (r) {
      return r.conclusion === 'failure' || r.conclusion === 'timed_out';
    })[0] || null;
    return { runs: runs, latest: runs[0] || null, lastOk: ok, lastKo: ko };
  }

  function collect() {
    return Promise.all([
      getJSON(runsUrl(CFG.prodWorkflow)).then(function (d) { return d.workflow_runs || []; }),
      getJSON(runsUrl(CFG.stagingWorkflow)).then(function (d) { return d.workflow_runs || []; }),
      lastContentCommit(),
    ]).then(function (res) {
      var state = {
        fetchedAt: new Date().toISOString(),
        prod: summarize(res[0]),
        staging: summarize(res[1]),
        commit: res[2],
        running: null,
        failure: null,
        notLive: null,
        posts: [],
        alerts: [],       // { level: 'error' | 'warn', text, url }
      };

      var latest = state.prod.latest;
      var chain = Promise.resolve();

      if (latest && latest.status !== 'completed') {
        var started = latest.run_started_at || latest.created_at;
        var mins = (Date.now() - new Date(started).getTime()) / 60000;
        state.running = { run: latest, minutes: mins, step: null };
        chain = failedStepPlaceholder();
        chain = currentStep(latest.id).then(function (step) {
          state.running.step = step;
          if (mins > CFG.slowDeployMs / 60000) {
            state.alerts.push({
              level: 'warn',
              text: 'El desplegament a producció fa ' + Math.round(mins) + ' min que va començar' +
                    (step ? ' (pas: «' + step + '»)' : '') +
                    '. Encara no és a la web.',
              url: latest.html_url,
            });
          }
        });
      } else if (latest && (latest.conclusion === 'failure' || latest.conclusion === 'timed_out')) {
        chain = failedStep(latest.id).then(function (info) {
          state.failure = {
            run: latest,
            job: info ? info.job : null,
            step: info ? info.step : null,
            text: explainStep(info && info.step, info && info.job),
          };
          state.alerts.push({
            level: 'error',
            text: 'El desplegament a producció ha fallat ' + rel(latest.updated_at) + '. ' + state.failure.text,
            url: latest.html_url,
          });
        });
      }

      return chain.then(function () {
        var commit = state.commit;
        var lastOk = state.prod.lastOk;
        if (commit && (!lastOk || new Date(commit.date) > new Date(lastOk.updated_at))) {
          state.notLive = { commit: commit, since: commit.date };
          if (!state.running) {
            state.alerts.push({
              level: state.failure ? 'error' : 'warn',
              text: 'El darrer canvi de contingut (' + rel(commit.date) + ') encara no és a blog.pocallum.cat.',
              url: commit.url,
            });
          }
          return inspectPosts(commit.sha);
        }
        return [];
      }).then(function (posts) {
        state.posts = posts || [];
        state.posts.forEach(function (p) {
          if (p.draft) {
            state.alerts.push({
              level: 'warn',
              text: 'El post «' + p.title + '» està marcat com a esborrany (Draft): no es publica enlloc.',
            });
          }
          if (p.date) {
            var t = new Date(p.date).getTime();
            if (!isNaN(t) && t > Date.now() + 60000) {
              state.alerts.push({
                level: 'warn',
                text: 'El post «' + p.title + '» té data futura (' + abs(p.date) +
                      '): no sortirà a la web fins aleshores.',
              });
            }
          }
        });
        return state;
      });
    });
  }

  function failedStepPlaceholder() { return Promise.resolve(); }

  // Memòria cau (per no cremar el límit de 60 peticions/hora de l'API pública)
  function load(force) {
    if (!force) {
      try {
        var c = JSON.parse(sessionStorage.getItem(CFG.cacheKey) || 'null');
        if (c && Date.now() - c.t < CFG.cacheMs) return Promise.resolve(c.d);
      } catch (e) { /* sense memòria cau */ }
    }
    return collect().then(function (state) {
      try {
        sessionStorage.setItem(CFG.cacheKey, JSON.stringify({ t: Date.now(), d: state }));
      } catch (e) { /* res */ }
      return state;
    });
  }

  function clearCache() {
    try { sessionStorage.removeItem(CFG.cacheKey); } catch (e) { /* res */ }
  }

  // ── Peces de DOM compartides ─────────────────────────────────────────────
  var COLORS = {
    error: { bg: '#2a0a0a', bd: '#ff3b30', fg: '#ffd9d6', icon: '❌' },
    warn:  { bg: '#2a1a05', bd: '#FF5500', fg: '#ffe6d2', icon: '⚠️' },
    ok:    { bg: '#0c1a0c', bd: '#2ecc71', fg: '#d6f5e0', icon: '✅' },
  };

  function el(tag, style, text) {
    var n = document.createElement(tag);
    if (style) for (var k in style) n.style[k] = style[k];
    if (text != null) n.textContent = text;
    return n;
  }

  // ── Mode 1: avís flotant dins del CMS (/admin/) ───────────────────────────
  var BANNER_ID = 'estat-alerta-publicacio';

  function renderBanner(state) {
    var old = document.getElementById(BANNER_ID);
    if (old) old.remove();
    if (!state.alerts.length) return;                 // tot bé: no empipem

    var worst = state.alerts.some(function (a) { return a.level === 'error'; }) ? 'error' : 'warn';
    var c = COLORS[worst];

    var box = el('div', {
      position: 'fixed', zIndex: '999999', right: '16px', bottom: '16px',
      maxWidth: '420px', padding: '14px 16px', borderRadius: '10px',
      background: c.bg, border: '1px solid ' + c.bd, color: c.fg,
      font: '14px/1.45 -apple-system, BlinkMacSystemFont, "Segoe UI", Inter, sans-serif',
      boxShadow: '0 8px 30px rgba(0,0,0,.55)',
    });
    box.id = BANNER_ID;
    box.setAttribute('role', 'status');
    box.setAttribute('aria-live', 'polite');

    var head = el('div', { display: 'flex', alignItems: 'start', gap: '8px' });
    head.appendChild(el('span', { fontSize: '16px', lineHeight: '1' }, c.icon));
    var title = el('strong', { flex: '1', fontWeight: '700' },
      worst === 'error' ? 'Problema de publicació' : 'Publicació pendent');
    head.appendChild(title);

    var close = el('button', {
      background: 'transparent', border: '0', color: c.fg, cursor: 'pointer',
      fontSize: '18px', lineHeight: '1', padding: '0 2px',
    }, '×');
    close.setAttribute('aria-label', "Tanca l'avís");
    close.onclick = function () { box.remove(); };
    head.appendChild(close);
    box.appendChild(head);

    state.alerts.slice(0, 3).forEach(function (a) {
      box.appendChild(el('p', { margin: '8px 0 0' }, a.text));
    });

    var link = el('a', {
      display: 'inline-block', marginTop: '10px', color: '#FF5500',
      fontSize: '13px', fontWeight: '600', textDecoration: 'underline',
    }, 'Veure l\u2019estat de publicació →');
    link.href = '/estat/';
    link.target = '_blank';
    link.rel = 'noopener';
    box.appendChild(link);

    // Sveltia pot repintar el body: es torna a enganxar si desapareix.
    document.body.appendChild(box);
  }

  // ── Mode 2: pàgina sencera (/estat/) ─────────────────────────────────────
  function pico(state) {
    if (state.alerts.some(function (a) { return a.level === 'error'; })) return 'error';
    if (state.alerts.length) return 'warn';
    return 'ok';
  }

  var STATUS_TEXT = {
    success: 'correcte', failure: 'fallit', timed_out: 'temps exhaurit',
    cancelled: 'cancel·lat', skipped: 'omès', stale: 'aturat', action_required: 'cal actuació',
  };

  function runRow(run) {
    var tr = el('tr');
    var st = run.status !== 'completed' ? 'en curs' : (STATUS_TEXT[run.conclusion] || run.conclusion || '—');
    var icon = run.status !== 'completed' ? '⏳'
      : run.conclusion === 'success' ? '✅'
      : (run.conclusion === 'failure' || run.conclusion === 'timed_out') ? '❌' : '•';
    var cells = [
      icon + ' ' + st,
      abs(run.created_at),
      run.event === 'push' ? 'en desar un canvi' : run.event === 'workflow_dispatch' ? 'automàtic' : run.event,
      (run.display_title || '').slice(0, 70),
    ];
    cells.forEach(function (t) {
      tr.appendChild(el('td', { padding: '8px 10px', borderBottom: '1px solid #1d1d1d', fontSize: '13px' }, t));
    });
    var td = el('td', { padding: '8px 10px', borderBottom: '1px solid #1d1d1d', fontSize: '13px' });
    var a = el('a', { color: '#FF5500' }, 'detall');
    a.href = run.html_url;
    a.target = '_blank';
    a.rel = 'noopener';
    td.appendChild(a);
    tr.appendChild(td);
    return tr;
  }

  function renderPage(root, state) {
    root.textContent = '';
    var p = pico(state);
    var c = COLORS[p];

    var head = el('div', {
      padding: '20px', borderRadius: '12px', border: '1px solid ' + c.bd,
      background: c.bg, color: c.fg, marginBottom: '22px',
    });
    head.appendChild(el('h2', { margin: '0 0 8px', fontSize: '20px' },
      c.icon + (p === 'ok' ? ' Tot publicat' : p === 'error' ? ' Hi ha un problema de publicació' : ' Publicació pendent')));

    if (p === 'ok') {
      head.appendChild(el('p', { margin: '0', fontSize: '14px' },
        'El darrer desplegament a producció ha anat bé (' +
        rel(state.prod.lastOk && state.prod.lastOk.updated_at) +
        '). Tot el que hi ha desat al CMS és a blog.pocallum.cat.'));
    }
    state.alerts.forEach(function (a) {
      head.appendChild(el('p', { margin: '8px 0 0', fontSize: '14px' }, a.text));
    });
    if (state.alerts.length) {
      var firstUrl = state.alerts.filter(function (a) { return a.url; })[0];
      if (firstUrl) {
        var a2 = el('a', { display: 'inline-block', marginTop: '10px', color: '#FF5500', fontWeight: '600' },
          'Veure el desplegament a GitHub →');
        a2.href = firstUrl.url; a2.target = '_blank'; a2.rel = 'noopener';
        head.appendChild(a2);
      }
    }
    root.appendChild(head);

    // ── Targetes dels dos desplegaments
    var grid = el('div', {
      display: 'grid', gap: '14px', marginBottom: '22px',
      gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
    });
    [
      { title: 'Producció — blog.pocallum.cat', s: state.prod },
      { title: 'Staging — 112books.github.io', s: state.staging },
    ].forEach(function (item) {
      var card = el('div', { padding: '16px', border: '1px solid #242424', borderRadius: '10px', background: '#0d0d0d' });
      card.appendChild(el('h3', { margin: '0 0 10px', fontSize: '13px', letterSpacing: '.06em', textTransform: 'uppercase', color: '#9a9a9a' }, item.title));
      var l = item.s.latest;
      card.appendChild(el('p', { margin: '0 0 6px', fontSize: '15px', fontWeight: '600' },
        l ? (l.status !== 'completed' ? '⏳ Desplegament en curs' :
             l.conclusion === 'success' ? '✅ Últim desplegament correcte' :
             '❌ Últim desplegament fallit') : 'Encara no hi ha desplegaments'));
      if (l) card.appendChild(el('p', { margin: '0', fontSize: '13px', color: '#8a8a8a' },
        abs(l.created_at) + ' (' + rel(l.created_at) + ')'));
      if (item.s.lastOk) card.appendChild(el('p', { margin: '6px 0 0', fontSize: '12px', color: '#6f6f6f' },
        'Últim correcte: ' + abs(item.s.lastOk.created_at)));
      grid.appendChild(card);
    });
    root.appendChild(grid);

    // ── Canvis pendents
    if (state.notLive) {
      var box = el('div', { padding: '14px 16px', border: '1px solid #242424', borderRadius: '10px', background: '#0d0d0d', marginBottom: '22px' });
      box.appendChild(el('h3', { margin: '0 0 8px', fontSize: '13px', letterSpacing: '.06em', textTransform: 'uppercase', color: '#9a9a9a' }, 'Canvis encara no publicats a producció'));
      box.appendChild(el('p', { margin: '0', fontSize: '14px' },
        state.notLive.commit.message));
      box.appendChild(el('p', { margin: '4px 0 0', fontSize: '13px', color: '#8a8a8a' },
        'Desat ' + rel(state.notLive.commit.date) + ' (' + abs(state.notLive.commit.date) + ')'));
      var ca = el('a', { display: 'inline-block', marginTop: '8px', color: '#FF5500', fontSize: '13px' }, 'Veure el commit →');
      ca.href = state.notLive.commit.url; ca.target = '_blank'; ca.rel = 'noopener';
      box.appendChild(ca);
      state.posts.forEach(function (pt) {
        box.appendChild(el('p', { margin: '8px 0 0', fontSize: '13px', color: '#c9c9c9' },
          '· ' + pt.title + (pt.date ? ' — data: ' + abs(pt.date) : '') + (pt.draft ? ' — ESBORRANY' : '')));
      });
      root.appendChild(box);
    }

    // ── Taules de runs
    [
      { title: 'Darrers desplegaments a producció', s: state.prod },
      { title: 'Darrers desplegaments a staging', s: state.staging },
    ].forEach(function (item) {
      root.appendChild(el('h3', { margin: '22px 0 8px', fontSize: '14px', color: '#c9c9c9' }, item.title));
      var tbl = el('table', { width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed' });
      var thead = el('thead');
      var htr = el('tr');
      ['Estat', 'Quan', 'Com s\u2019ha llançat', 'Què'].forEach(function (t) {
        htr.appendChild(el('th', { textAlign: 'left', padding: '6px 10px', fontSize: '11px', letterSpacing: '.06em', textTransform: 'uppercase', color: '#6f6f6f', borderBottom: '1px solid #1d1d1d', width: t === 'Què' ? '38%' : t === 'Estat' ? '14%' : '24%' }, t));
      });
      thead.appendChild(htr);
      tbl.appendChild(thead);
      var tbody = el('tbody');
      (item.s.runs || []).slice(0, 5).forEach(function (r) { tbody.appendChild(runRow(r)); });
      tbl.appendChild(tbody);
      root.appendChild(tbl);
    });

    var foot = el('p', { marginTop: '22px', fontSize: '12px', color: '#6f6f6f' },
      'Actualitzat ' + abs(state.fetchedAt) + '. Les dades surten de l\u2019API pública de GitHub Actions; es refresquen cada 60 s.');
    root.appendChild(foot);
  }

  // ── Arrencada ────────────────────────────────────────────────────────────
  function refresh(force) {
    var root = document.getElementById('estat-app');
    if (root) root.setAttribute('aria-busy', 'true');
    return load(force).then(function (state) {
      if (root) { renderPage(root, state); root.setAttribute('aria-busy', 'false'); }
      else renderBanner(state);
      return state;
    }).catch(function (err) {
      if (root) {
        root.textContent = '';
        root.appendChild(el('p', { color: '#ffb4ae', fontSize: '14px' },
          'No s\u2019ha pogut consultar l\u2019estat a GitHub (' + (err && err.message ? err.message : err) +
          '). Si el navegador bloqueja l\u2019API, mira els workflows directament a GitHub.'));
      } else {
        renderBanner({
          alerts: [{
            level: 'warn',
            text: 'No s\u2019ha pogut comprovar l\u2019estat de publicació (GitHub). Si el post no surt, mira els desplegaments a GitHub.',
            url: 'https://github.com/' + CFG.owner + '/' + CFG.repo + '/actions',
          }]
        });
      }
    });
  }

  function boot() {
    var root = document.getElementById('estat-app');
    if (root) {
      var btn = document.getElementById('estat-refresh');
      if (btn) btn.onclick = function () { clearCache(); refresh(true); };
      refresh(false);
      setInterval(function () { refresh(false); }, 60000);
      return;
    }
    // Mode CMS: només si som dins /admin/
    if (location.pathname.indexOf('/admin') === 0) {
      refresh(false);
      setInterval(function () { refresh(false); }, 120000);
      document.addEventListener('visibilitychange', function () {
        if (!document.hidden) refresh(false);
      });
    }
  }

  if (typeof window !== 'undefined' && typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', boot);
    } else {
      boot();
    }
  }

  // Per poder-ho provar des de Node (tests)
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { collect: collect, explainStep: explainStep, parseFront: parseFront, CFG: CFG };
  }
})();
