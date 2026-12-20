import json, sys, os, re
from datetime import datetime, timezone, timedelta

# Finestres temporals (dies) que el dashboard pot triar a les pestanyes
# Posts i Pàgines. Han de coincidir amb CFG.listPeriods de static/stats/index.html.
WINDOWS = (7, 30, 90, 365)

def safe_get(data, key, default=None):
    if data is None:
        return default
    return data.get(key, default)

def is_post_path(path):
    return bool(re.match(r'^/\d{4}/\d{2}/\d{2}/', path))

# Soroll conegut: visites que no són persones i que GoatCounter compta igual.
# Cada entrada és (data, prefix de ruta); prefix buit = tot el dia.
# Pendent de revisar si alguna vegada se n'ha d'afegir més (el log del workflow
# diu quantes visites s'han filtrat).
NOISE = (
    # 2026-11-10: un crawler va recórrer el lloc sencer — 1.476 rutes amb 1
    # visita cadascuna (1.414 /tag/*, 44 /category/*, 5 arxiu, 4 posts, hubs) =
    # 1.482 "visites" d'un bot en un dia. Inflava el total anual (2.002 de
    # 4.036 visites eren de novembre) i el pic dels gràfics.
    ("2026-11-10", ""),
)


def is_noise(date, path):
    for noise_date, noise_prefix in NOISE:
        if date == noise_date and (not noise_prefix or path.startswith(noise_prefix)):
            return True
    return False


def noise_dates_in(start_date, end_date):
    """Dies de NOISE dins de la finestra consultada."""
    return sorted({d for d, _ in NOISE if start_date <= d <= end_date})


def gc_get(url, token):
    import urllib.request
    req = urllib.request.Request(url, headers={"Authorization": "Bearer " + token})
    with urllib.request.urlopen(req, timeout=20) as r:
        return json.load(r)


def noise_breakdown(endpoint, dates, token, account, limit=25):
    """Recompte per nom de les visites d'un desglossament (browsers, systems,
    sizes, locations, toprefs) fetes els dies de NOISE. L'API de GoatCounter
    els dóna SENSE filtre: cal restar-les perquè Navegadors, Dispositius i
    Referrers quadrin amb el total filtrat (el crawler del 2026-11-10 era
    Chrome d'escriptori i sense referrer, i inflava tot el repartiment)."""
    totals = {}
    for d in dates:
        url = ("https://%s.goatcounter.com/api/v0/stats/%s?start=%s&end=%s&limit=%d"
               % (account, endpoint, d, d, limit))
        data = gc_get(url, token)
        for item in (data or {}).get("stats") or []:
            name = item_name(item)
            count = item.get("count", 0) or sum(
                (s.get("daily", 0) or s.get("count", 0)) for s in item.get("stats", [])
            )
            if count:
                totals[name] = totals.get(name, 0) + count
    return totals


def item_name(item):
    """Nom d'un item de desglossament, amb la MATEIXA caiguda que norm_items:
    els referrers desconeguts arriben amb name/id buits i norm_items els anomena
    'Desconegut' — si aquí no es fa igual, no es podien descomptar (2026-12-15)."""
    return (item.get("name") or item.get("browser") or item.get("system") or
            item.get("size") or item.get("location") or item.get("id") or "Desconegut").strip()


def subtract_breakdown(items, noise_counts):
    """Treu de cada item el recompte del soroll (per nom); fora els que queden a 0."""
    out = []
    for item in items:
        name = item_name(item)
        drop = noise_counts.get(name, 0)
        if not drop:
            out.append(item)
            continue
        count = item.get("count", 0) or sum(
            (s.get("daily", 0) or s.get("count", 0)) for s in item.get("stats", [])
        )
        rest = count - drop
        if rest <= 0:
            continue
        copy = dict(item)
        copy["count"] = rest
        copy["stats"] = []
        copy["total"] = 0
        out.append(copy)
    return out

def extract_section(path):
    if not path or path == '/':
        return 'inici'
    if is_post_path(path):
        return 'posts'
    parts = [p for p in path.strip('/').split('/') if p]
    return parts[0] if parts else 'inici'

def norm_items(items):
    out = []
    for item in items:
        name = (item.get("name") or item.get("browser") or item.get("system") or
                item.get("size") or item.get("location") or item.get("id") or "Desconegut")
        count = item.get("count", 0)
        if not count:
            count = sum(
                s.get("daily", 0) or s.get("count", 0)
                for s in item.get("stats", [])
            ) or item.get("total", 0)
        if count > 0:
            out.append({"name": name, "id": item.get("id", name), "count": count})
    return sorted(out, key=lambda x: x["count"], reverse=True)

def main():
    if len(sys.argv) < 5:
        print("Us: process-analytics.py <input.json> <output.json> <start> <end>")
        sys.exit(1)

    input_file  = sys.argv[1]
    output_file = sys.argv[2]
    start_date  = sys.argv[3]
    end_date    = sys.argv[4]

    try:
        with open(input_file) as f:
            raw = json.loads(f.read().strip())
    except (json.JSONDecodeError, FileNotFoundError) as e:
        print(f"Error: {e}")
        sys.exit(1)

    hits_data = safe_get(raw, "hits_data") or {}
    hits_list = safe_get(hits_data, "hits") or []

    # Guard: si /stats/hits ha fallat (resposta null o buida) no sobreescriguis
    # un analytics.json que ja tenia pagines; evita perdre el detall per un error
    # transitori de l'API.
    if not hits_list and os.path.exists(output_file):
        try:
            with open(output_file) as f:
                previous = json.load(f)
            if previous.get("hits"):
                print("WARN: /stats/hits buit; es conserva l'analytics.json existent")
                return
        except (json.JSONDecodeError, OSError):
            pass

    # Arxiu històric: la consulta a GoatCounter cobreix només una finestra mòbil
    # de 365 dies. Per poder filtrar per anys i dècades al dashboard (pestanya
    # Temporal), els dies ANTERIORS a la finestra es conserven de l'analytics.json
    # anterior; els dies dins la finestra sempre surten de les dades fresques.
    previous = None
    if os.path.exists(output_file):
        try:
            with open(output_file) as f:
                previous = json.load(f)
        except (json.JSONDecodeError, OSError):
            previous = None

    by_section  = {}
    total       = 0
    noise_total = 0
    hits_by_day = {}
    hits_pages  = {}
    path_days   = {}   # path -> {dia: visites} (per recalcular rànquings per període)
    pages_daily    = {}   # path -> {dia: visites} (filtre dia/setmana/mes/trimestre/any)
    sections_daily = {}   # secció -> {dia: visites}

    for path_item in hits_list:
        path     = path_item.get("path", "")
        is_event = path_item.get("event", False)
        if is_event:
            continue

        section = extract_section(path)
        days    = path_days.setdefault(path, {})

        for stat in path_item.get("stats", []):
            date  = (stat.get("day") or "")[:10]
            count = stat.get("daily", 0)
            if not count:
                continue
            if is_noise(date, path):   # visites de bots conegudes: fora
                noise_total += count
                continue
            total += count
            days[date] = days.get(date, 0) + count
            by_section[section] = by_section.get(section, 0) + count
            if date:
                hits_by_day[date] = hits_by_day.get(date, 0) + count
                # Desglossament diari per pagina i per seccio: permet filtrar
                # el dashboard per dia/setmana/mes/trimestre/any.
                pages_daily.setdefault(path, {})
                pages_daily[path][date] = pages_daily[path].get(date, 0) + count
                sections_daily.setdefault(section, {})
                sections_daily[section][date] = sections_daily[section].get(date, 0) + count

        if not days:
            path_days.pop(path, None)

    # Fusiona l'arxiu de dies anteriors a la finestra (si n'hi ha).
    if isinstance(previous, dict):
        for item in previous.get("hits_by_day") or []:
            date = (item.get("date") or "")[:10]
            if date and date < start_date and date not in hits_by_day and not is_noise(date, ""):
                hits_by_day[date] = item.get("count", 0)
        for key, daily_map in (("pages_daily", pages_daily), ("sections_daily", sections_daily)):
            for name, series in (previous.get(key) or {}).items():
                for date, count in (series or {}).items():
                    if date < start_date and not is_noise(date, ""):
                        daily_map.setdefault(name, {}).setdefault(date, count)

    hits_by_day_list = [{"date": k, "count": v} for k, v in sorted(hits_by_day.items())]

    # Total i serie diaria reals de /stats/total: /stats/hits nomes retorna les
    # 100 pagines mes visitades i la seva suma queda curta.
    _td = safe_get(raw, "total_data") or {}
    _tdays = {}
    for _st in (_td.get("stats") or []):
        _d = str(_st.get("day") or "")[:10]
        if len(_d) == 10:
            _tdays[_d] = int(_st.get("daily") or 0)
    if _tdays:
        _first = next((d for d, c in sorted(_tdays.items()) if c > 0), None)
        hits_by_day_list = [
            {"date": d, "count": c} for d, c in sorted(_tdays.items())
            if _first is None or d >= _first
        ]
    if _td.get("total"):
        total = int(_td["total"])
    hits_top = sorted(
        [{"path": k, "count": sum(v.values())} for k, v in path_days.items()],
        key=lambda x: x["count"], reverse=True
    )[:50]

    # Agregats per finestra: el dashboard deixa triar 7/30/90/365 dies a les
    # pestanyes Posts i Pàgines. Abans només hi havia el total de la finestra
    # de consulta (365 dies), així que els llistats no podien seguir el període.
    # Es guarden TOTES les rutes (no només el top 50): així el rànquing de posts
    # no queda limitat pel top-50 global de pàgines.
    try:
        end_dt = datetime.strptime(end_date, "%Y-%m-%d").date()
    except (TypeError, ValueError):
        end_dt = datetime.now(timezone.utc).date()
    cutoffs = {w: (end_dt - timedelta(days=w)).isoformat() for w in WINDOWS}

    hits_windows = []
    for path, days in path_days.items():
        row = {"path": path}
        for w in WINDOWS:
            row[f"d{w}"] = sum(c for day, c in days.items() if day >= cutoffs[w])
        hits_windows.append(row)
    hits_windows.sort(key=lambda r: r.get("d365", 0), reverse=True)

    # Top de posts calculat sobre TOTS els posts, no sobre el top-50 de pàgines.
    posts_top = [
        {"path": r["path"], "count": r["d365"]}
        for r in hits_windows if is_post_path(r["path"])
    ][:15]

    def sort_daily(daily_map):
        """Ordena per total desc i, dins de cada clau, les dates ascendentment."""
        return {
            key: dict(sorted(series.items()))
            for key, series in sorted(
                daily_map.items(), key=lambda kv: sum(kv[1].values()), reverse=True
            )
        }

    total_data   = safe_get(raw, "total_data") or {}
    total_unique = safe_get(total_data, "total_unique") or 0
    # El total de l'API (tots els hits del període) ha de quadrar amb la suma
    # de /stats/hits MÉS els bots filtrats; si no, la paginació s'ha quedat
    # curta (passava amb MAX_PAGES=20: 2.000 rutes, 4.036 vs 4.763).
    api_total = total_data.get("total") if isinstance(total_data, dict) else None
    print("total API: %s · /stats/hits: %d · bots filtrats: %d · suma: %d"
          % (api_total, total, noise_total, total + noise_total))

    browsers_raw  = safe_get(safe_get(raw, "browsers")  or {}, "stats") or []
    systems_raw   = safe_get(safe_get(raw, "systems")   or {}, "stats") or []
    sizes_raw     = safe_get(safe_get(raw, "sizes")     or {}, "stats") or []
    locations_raw = safe_get(safe_get(raw, "locations") or {}, "stats") or []
    refs_raw      = safe_get(safe_get(raw, "refs")      or {}, "stats") or []

    # Descompta els dies de NOISE dels desglossaments (arriben de l'API sense
    # filtre) perquè els números quadrin amb el total.
    noise_dates = noise_dates_in(start_date, end_date)
    noise_by_ep = {}
    gc_token = os.environ.get("GC_TOKEN")
    gc_account = os.environ.get("GC_ACCOUNT") or "pocallum-blog"
    if noise_dates:
        if gc_token:
            for ep in ("browsers", "systems", "sizes", "locations", "toprefs"):
                try:
                    noise_by_ep[ep] = noise_breakdown(ep, noise_dates, gc_token, gc_account)
                    print("NOISE %s: %s" % (ep, json.dumps(noise_by_ep[ep], ensure_ascii=False)))
                except Exception as e:
                    print(f"WARN: no s'ha pogut descomptar el soroll de {ep}: {e}")
        else:
            print("WARN: sense GC_TOKEN; els desglossaments NO s'han descomptat del soroll")
    browsers_raw  = subtract_breakdown(browsers_raw,  noise_by_ep.get("browsers", {}))
    systems_raw   = subtract_breakdown(systems_raw,   noise_by_ep.get("systems", {}))
    sizes_raw     = subtract_breakdown(sizes_raw,     noise_by_ep.get("sizes", {}))
    locations_raw = subtract_breakdown(locations_raw, noise_by_ep.get("locations", {}))

    # Referrers: /stats/toprefs d'un dia de NOISE torna buit (els bots anaven
    # sense referrer i l'API no retorna aquell grup), així que el que queda del
    # soroll sense referrer concret es descompta de «Desconegut».
    refs_noise = dict(noise_by_ep.get("toprefs", {}))
    resta = noise_total - sum(refs_noise.values())
    if resta > 0 and noise_by_ep:
        refs_noise["Desconegut"] = refs_noise.get("Desconegut", 0) + resta
    refs_raw      = subtract_breakdown(refs_raw, refs_noise)

    output = {
        "generated":    datetime.now(timezone.utc).isoformat().replace('+00:00', 'Z'),
        "period":       {"start": start_date, "end": end_date},
        "data_start":   hits_by_day_list[0]["date"] if hits_by_day_list else start_date,
        "total":        total,
        "total_unique": total_unique,
        # Visites de bots conegudes que s'han descomptat (perquè el dashboard
        # ho pugui dir: el número no és "net" sense saber què s'ha tret).
        "bots_filtered": {"count": noise_total, "dates": noise_dates},
        "hits_by_day":  hits_by_day_list,
        "hits":         hits_top,
        "hits_windows": hits_windows,
        "by_section":   by_section,
        "pages_daily":    sort_daily(pages_daily),
        "sections_daily": sort_daily(sections_daily),
        "posts_top":    posts_top,
        "browsers":     norm_items(browsers_raw),
        "systems":      norm_items(systems_raw),
        "sizes":        norm_items(sizes_raw),
        "locations":    norm_items(locations_raw),
        "refs":         norm_items(refs_raw),
    }

    os.makedirs(os.path.dirname(os.path.abspath(output_file)), exist_ok=True)
    with open(output_file, "w") as f:
        json.dump(output, f, indent=2, ensure_ascii=False)

    print(f"Analytics processats: {total} visites, {len(hits_by_day_list)} dies, "
          f"{len(hits_windows)} rutes, {len(posts_top)} posts top, "
          f"{len(pages_daily)} pagines i {len(sections_daily)} seccions amb detall diari")
    if noise_total:
        print(f"Soroll filtrat (NOISE): {noise_total} visites de bots fora del recompte")

if __name__ == "__main__":
    main()
