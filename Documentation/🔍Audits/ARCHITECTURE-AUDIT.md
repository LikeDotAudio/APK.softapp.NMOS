# 🔍 Architecture audit — NMOS.Server (2026-10-30)

Audited against the APK.audio multi-repo architecture standard: coupling, boundaries, duplication, contracts.
← [Audits](INDEX.md) · Improvements: [🛣Roadmap/IMPROVEMENTS.md](../%F0%9F%9B%A3Roadmap/IMPROVEMENTS.md)

## Bounded context
Two read-only browser pages over the bench's NMOS stack. `crawler.html` (1.8k lines) walks every `/x-nmos/` surface it can reach. `bridge.html` (1.5k lines) draws the APK NMOS Bridge from DataBus to catalog to Node API to registry, and names the gaps. Plain HTML with inline scripts, no build, no `display.json` (the OS NMOS window owns the tile). 14 tracked files.
**What I sampled:** the header comments and the constant/function sections of both pages (`crawler.html:506-800`, `bridge.html:1-60,449-840`) and the README.

## Context map
| Talks to | How (topic / endpoint / file / import) | Relationship |
|---|---|---|
| PROTOCOL.discovery.NMOS stack (registry, nodes, AMWA testing tool) | HTTP IS-04 on `127.0.0.1:3208–3218, 10641, 5000, 5001` (`crawler.html:517-528`) | Conformist (to AMWA NMOS, an open standard) |
| APK-NMOS-Bridge | Node API `:3218` and its published decisions `GET :3218/x-catalog` (schema `apk.audio/nmos-bridge-catalog@1`) | Customer–Supplier (renders the supplier's word) |
| Broker | through `/FrontEnd/shared/apk-bus.js`; subscribes the filters `/x-catalog` reports | Published Language |
| WEB.Frontend-Assets | `/FrontEnd/shared/apk-bus.js` (`APKBus`) | Conformist |
| OS `NMOS` / `NMOS Bridge` windows | frame these pages; `OS/NMOS/display.json` `launcher` | Customer |

## Scorecard
| Category | Score (0–3) | Finding |
|---|---|---|
| Coupling & Cohesion | 2 | The bridge's rules and API version come from its `/x-catalog`; the seed and Node/registry ports are still transcribed from the NMOS compose file. |
| Boundary Integrity | 3 | It speaks the standard IS-04 APIs and the bridge's own `/x-catalog`, read-only, under request budgets and timeouts; it parses no topics itself. |
| Duplication Control | 3 | No copy of the bridge's rules, no private mqtt loader, no topic roots. |
| Testing & Contracts | 2 | `node --test test/*.test.js` runs the page's script against a recorded `/x-catalog`; the bridge pins the shape in Rust. No live end-to-end test. |
| Change management | 2 | The catalog document is versioned (`schema`), the IS-04 version is the bridge's; the ports can still drift silently. |
Score key: 3 meets the standard · 2 minor gaps · 1 significant gaps · 0 absent / violated.

## Findings
1. **Good: discovered, never declared, and bounded.** The crawler walks whatever each NMOS level returns, with a request budget (default 400) and per-request timeouts. It records a failed port as a test point and keeps going (`crawler.html` header, `state.budget`).
2. **Good: renders the supplier's decisions.** `bridge.html` reads the bridge's `/x-catalog` and decides nothing; `test/bridge.test.js` holds it there.
3. **Coupling: transcribed addresses.** `SEED_PORTS`, `OURS_PORTS`, `TESTING_PORT`, `FACADE_PORT`, `DUT` (`crawler.html`) and `NODE_PORT`, `REGISTRY_QUERY`/`REGISTRATION` (`bridge.html`) are copied from the NMOS stack's compose file. Nothing a browser can read publishes them: the stack's ports now ride as DockTor `audio.apk.endpoint.*` labels on NMOS-Dev, which no browser-facing API serves. Needs owner — decide which service serves the bench description to browsers (e.g. a DockTor/OsApi endpoints route); any port can still be typed into the crawler.
