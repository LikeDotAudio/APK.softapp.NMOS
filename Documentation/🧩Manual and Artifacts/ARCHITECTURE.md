# Architecture — NMOS.Server

## Use

| Open | What you get |
|---|---|
| Launch Pad → **NMOS** › **Server**, or the OS **NMOS** window (`PODS/POD.THIN/OS/NMOS`) | `crawler.html` — every `/x-nmos/` surface on a host, walked and collated |
| OS **NMOS Bridge** window (`PODS/POD.THIN/OS/NMOS Bridge`) | `bridge.html` — the APK NMOS Bridge drawn end to end |

This repo's `display.json` carries `"route": "#/nmos-server"` and no page of its own (PLAN-3417.01); it
`requires` plugin `nmos` and service `broker`, so the Launch Pad marks it while PLUGIN.NMOS is not alive. The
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
DataBus (ws://127.0.0.1:9001, mqtt.min.js from /engine/ · /FrontEnd/ · /APK:FrontEnd/ · /APK:OS/ vendor)
   SUBSCRIPTIONS = Discovery/+/+, System/Protocols/+/Device/#, System/BareMetal/#
        │  elementKey(), joinIngest(): what the bridge would turn into an element
        ▼
catalog rules (transcribed from the bridge's element.rs / discovered.rs — no API, no count)
        ▼
Node API  http://127.0.0.1:3218/x-nmos/node/v1.3      ─┐ readAll() every POLL_MS = 5 s
Query API http://127.0.0.1:3211/x-nmos/query/v1.3     ─┘
        ▼
two named loss lists: on the bus and not published · published and not held
```

Views are in the address (`#/bridge`, `#/elements`, `#/bus`).

## Files

| File | Role |
|---|---|
| `crawler.html` | The crawler, inline script and style |
| `bridge.html` | The bridge drawing, inline script and style |
| `display.json` | Launcher entry, a route to the OS NMOS window |

Where every NMOS piece lives: "Where NMOS lives" in `PODS/POD.protocols/PROTOCOL.discovery.NMOS/README.md`.
