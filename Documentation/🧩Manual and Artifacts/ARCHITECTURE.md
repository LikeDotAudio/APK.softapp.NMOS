# Architecture — NMOS.Server

## Use

| Open | What you get |
|---|---|
| Launch Pad → **NMOS** › **Server**, or the OS **NMOS** window (`PODS/POD.THIN/OS/NMOS`) | `crawler.html` — every `/x-nmos/` surface on a host, walked and collated |
| OS **NMOS Bridge** window (`PODS/POD.THIN/OS/NMOS Bridge`) | `bridge.html` — the APK NMOS Bridge drawn end to end |

This repo has no `display.json` (LOOSE-softapps-12-softapp-folders): its Launch Pad tile is generated from the OS
display `PODS/POD.THIN/OS/NMOS/display.json`, which says `"launcher": "APK:Softapps/HARDWARE_AND_NETWORK/NMOS.Server"`.
The walker (`launcher_mirrors()` in `PODS/POD.THIN/WEB.OsApi/SRC/server.py`) gives the tile that display's name, icon
and `requires` (plugin `nmos`), and `"route": "#/nmos-server"`, so opening it opens the OS NMOS window. The
pages need a browser on the bench: the NMOS stack publishes on `127.0.0.1` only.

## crawler.html

```
host + SEED_PORTS [3208–3213, 3215–3218, 10641, 5000, 5001]  (+ any typed port)
   └─ touch(url)  GET /x-nmos/  → ["node/", "query/", …]
        └─ enter(): each API → its versions → newestVersion() read for resources, every version touched
             └─ readCollection(): paged (PAGE_LIMIT 100, follows Link rel="prev" toward older entries, PAGE_CEILING 200 pages)
                  IS-05 single/senders/ → counted, entered only when `deep`
   collect() → join(): one set of lists deduplicated by resource id; child's pointer wins
views: Lists · Map · Test points (every URL touched) · Testing (AMWA tool catalogue from :5000)
```

Host, ports and `deep` are remembered in LocalStorage (`apk.nmos.crawler.*`). The request budget (header field,
default 400) stops the walk.

## bridge.html

```
DataBus (via /FrontEnd/shared/apk-bus.js: OS shell session · oa_bus_url · origin /mqtt)
   on the filters /x-catalog `subscriptions` names
        │  topicMeaning(): what the bridge SAYS it did with each topic
        ▼
catalog   http://127.0.0.1:3218/x-catalog  (Catalog::decisions(): elements, join verdicts, leaf rules)
        ▼
Node API  http://127.0.0.1:3218/x-nmos/node/{api_version}  ─┐ readAll() every POLL_MS = 5 s
Query API http://127.0.0.1:3211/x-nmos/query/{api_version} ─┘ (api_version from /x-catalog, fallback v1.3)
        ▼
two named loss lists: on the bus and not published · published and not held
```

Views are in the address (`#/bridge`, `#/elements`, `#/bus`).

## Files

| File | Role |
|---|---|
| `crawler.html`, `css/crawler.css` | The crawler page and style |
| `js/crawler-crawl.js`, `js/crawler-draw.js`, `js/crawler-testing.js` | Walk, drawing, Testing view and controls |
| `bridge.html`, `css/bridge.css` | The bridge page and style |
| `js/bridge-state.js`, `js/bridge-columns.js`, `js/bridge-views.js` | Reads and state, the chain columns, the views |
| `bench-endpoints.js` | The bench port list from DockTor |

Where every NMOS piece lives: "Where NMOS lives" in `PODS/POD.protocols/PROTOCOL.discovery.NMOS/README.md`.
