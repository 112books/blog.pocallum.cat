"""Fetch paginat de /stats/hits de GoatCounter.

Sense paginació, l'endpoint només retorna el top-N paths del període i
les visites de la cua (pex. un post vist un cop avui) queden fora de
hits_by_day — el dashboard mostraria dies buits.

Pagina amb exclude_paths (path_id, separats per comes) fins que la
resposta digui more=false. Escriu /tmp/hits.json amb el mateix shape
que la resposta original: {"hits": [...]}.

Variables d'entorn: GC_BASE, GC_TOKEN, GC_START, GC_END.
"""
import json
import os
import sys
import time
import urllib.error
import urllib.request

# 20 pàgines (2.000 rutes) s'assolia el 2026-12-15 → les rutes de la cua es
# quedaven fora i el total no quadrava amb /stats/total (4.036 vs 4.778). Amb
# 60 pàgines (6.000 rutes) hi cap de sobres.
MAX_PAGES = 60
MAX_RETRIES = 5


def fetch(url, token):
    """GET amb reintents per errors transitoris de xarxa.

    Sense això, un sol "Connection reset by peer" de GoatCounter tomba tot
    el run (incident 2026-09-25). Reintentem amb backoff exponencial els
    errors de xarxa i els 5xx/429; els 401/403 (token) no es reintenten.
    """
    last_error = None
    for attempt in range(1, MAX_RETRIES + 1):
        try:
            req = urllib.request.Request(
                url, headers={"Authorization": "Bearer " + token}
            )
            with urllib.request.urlopen(req, timeout=20) as r:
                return json.load(r)
        except urllib.error.HTTPError as e:
            # Credencial invàlida o sense permisos: reintentar no ajuda.
            if e.code in (401, 403):
                raise
            last_error = e
        except (urllib.error.URLError, TimeoutError, ConnectionError) as e:
            last_error = e
        if attempt < MAX_RETRIES:
            wait = min(2 ** attempt, 15)
            print(
                "WARN: fetch fallit (intent %d/%d): %s \u2014 reintent en %ds"
                % (attempt, MAX_RETRIES, last_error, wait),
                file=sys.stderr,
            )
            time.sleep(wait)
    raise last_error


def main():
    base = os.environ["GC_BASE"]
    token = os.environ["GC_TOKEN"]
    start = os.environ["GC_START"]
    end = os.environ["GC_END"]

    all_hits = []
    exclude = []
    pages = 0

    while True:
        pages += 1
        url = "%s?start=%s&end=%s&limit=100" % (base, start, end)
        if exclude:
            url += "&exclude_paths=" + ",".join(str(i) for i in exclude)
        data = fetch(url, token)
        hits = data.get("hits") or []
        all_hits.extend(hits)
        exclude.extend(h["path_id"] for h in hits if "path_id" in h)
        if not data.get("more") or not hits or pages >= MAX_PAGES:
            break
        time.sleep(0.3)  # rate limit de l'API: 4 req/s

    with open("/tmp/hits.json", "w") as f:
        json.dump({"hits": all_hits, "more": False}, f)

    print("paginacio: %d pagines, %d paths" % (pages, len(all_hits)))


if __name__ == "__main__":
    main()
