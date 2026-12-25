# Principles — NMOS.Server

What the two NMOS pages keep, each with the code that keeps it. Ecosystem rules are the root's —
[Soft Apps](../../../../../../../Documentation/%F0%9F%8F%9BPhilosophy/Soft%20Apps/readme.Soft%20Apps.md),
[Refusal over fabrication](../../../../../../../Documentation/%F0%9F%8F%9BPhilosophy/Doctrine/readme.Refusal%20over%20fabrication.md) — cited, not copied.

| Principle | Kept by |
|---|---|
| **Discovered, never declared.** An NMOS API describes itself, so the crawl walks the arrays each level answers; the seed port list is the only transcription and any address can be typed in. | `crawler.html` header; `SEED_PORTS` (`js/crawler-crawl.js:18`), `crawl()` (:280), `enter()` (:362) |
| **Don't trust one side of a pointer.** A Sender's `device_id` wins over a Device's `senders` array (the bridge registers devices with empty arrays). | `crawler.html` header; `join()` (`js/crawler-crawl.js:444`) |
| **Bounded, then stop.** A request budget (default 400, floor 20) and per-request timeouts; IS-05 per-sender folders are counted, not entered, unless `deep` is ticked. | `state.budget` (`js/crawler-crawl.js:166`, :778), `touch()` (`js/crawler-crawl.js:170`), `POLL_TIMEOUT_MS` (`js/crawler-crawl.js:132`) |
| **Keep going on an error.** A failed port is recorded as a test point and the walk moves on; a CORS rejection is told apart from a dead port by a `no-cors` retry. | `touch()` (`js/crawler-crawl.js:170`); `probeJson()` (`js/bridge-state.js:162`) |
| **Count only what is measured.** Three links of the bridge chain are measured live; the catalog has no API, so the page states the bridge's rules there and no number. Losses are named lists, not a lamp. | `bridge.html` header; `readAll()` (`js/bridge-state.js:204`), `UNREAD` (:62) |
| **Ask the bus the bridge's own question.** The browser takes the bridge's `SUBSCRIPTIONS` verbatim and caps what it remembers, saying when the cap is hit. | `x-catalog` `subscriptions`, `MAX_TOPICS` (`js/bridge-state.js:56`), `connectBus()` (:289) |
| **One front door, owned by the OS.** This folder holds pages; the OS NMOS and NMOS Bridge windows frame them, and this repo's Launch Pad tile is generated from the OS display, a route to its window. | `PODS/POD.THIN/OS/NMOS/display.json` `launcher`; `launcher_mirrors()` in `WEB.OsApi/SRC/server.py` |

## Where it does not hold

- **Stale operator advice.** The pages show `docker compose -f 'APK:PODS/...'` commands for folders that no longer exist (`js/bridge-views.js:131`, `:228`; `js/crawler-draw.js:236`; `js/crawler-testing.js:51`, `:62`).
- **Fallback ports are still copied.** The bench's ports come from DockTor (`bench-endpoints.js`); the copied
  `FALLBACK_SEED_PORTS` / `FALLBACK_PORTS` answer only when that relay is down, and the page says so.
  The catalog rules are NOT copied any more: `bridge.html` renders the bridge's `/x-catalog` (held by
  `test/bridge.test.js`). `UNREAD` is prose about the families the bridge does not read.
- **The palette tones are held by hand** against `contracts/tokens/state.json`; the census that enforced them was deleted
  (comment in `css/bridge.css`).
- **Loopback only.** The stack publishes every port on `127.0.0.1`, so the pages work only in a browser on the bench.

## Render the supplier's decision, never re-derive it

`bridge.html` holds no copy of the bridge's rules: elements, join verdicts, leaf meanings, subscriptions and the
IS-04 version all come from the bridge's own `GET :3218/x-catalog` (schema `apk.audio/nmos-bridge-catalog@1`). An
unknown schema is not read. The bus is the shared helper's (`/FrontEnd/shared/apk-bus.js`), not a private loader.
