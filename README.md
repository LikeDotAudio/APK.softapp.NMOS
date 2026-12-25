# NMOS.Server

> 🗼 **NMOS Server** — two browser pages over the bench's NMOS stack (`PODS/POD.protocols/PROTOCOL.discovery.NMOS`): a crawler that walks every `/x-nmos/` surface (framed by the OS **NMOS** window) and a drawing of the APK NMOS Bridge (framed by the OS **NMOS Bridge** window). Its Launch Pad tile is generated from the OS NMOS display and opens that window. Where every NMOS piece lives, and which one is the registry view, is the "Where NMOS lives" section of `PODS/POD.protocols/PROTOCOL.discovery.NMOS/README.md`.

---

## 🧩 Architectural Role
* **Family**: Soft App (`kind: web`, `class: execution`)
* **Category**: `HARDWARE_AND_NETWORK` — launcher group `NMOS` › `Server`
* **Pipeline Stage**: monitor — reads the NMOS registry, nodes and the bridge; writes nothing (see the IS-05 note below)
* **Reads**: the NMOS docker stack's loopback ports, and (bridge page) the DataBus over MQTT-over-WebSocket
* **Requires**: the OS NMOS display's `requires` = plugin `nmos` — the Launch Pad marks the tile while PLUGIN.NMOS is not alive

---

**Docs:** [Manual](Documentation/%F0%9F%A7%A9Manual%20and%20Artifacts/MANUAL.md) · [Contracts](Documentation/%F0%9F%A4%9DStandards%20and%20Protocols/CONTRACTS.md) · [Character](Documentation/%F0%9F%8F%9BPhilosophy/CHARACTER.md) · [Development ideas](Documentation/%F0%9F%92%A1Notes%20and%20Ideas/DEVELOPMENT-IDEAS.md)

## ⚙️ Repository Overview
A standalone Git repository mounted at `PODS/POD.THIN/Softapps/HARDWARE_AND_NETWORK/NMOS.Server`. Two pages, no server of its own:

| Page | What it does | Addresses it uses |
|---|---|---|
| `crawler.html` | Points at a host, asks every seed port for `/x-nmos/`, walks whatever answers down to the resources, and collates them. Views: Lists, Map, Test points, Testing (the AMWA testing tool's own catalogue, read from `:5000`). `deep` follows IS-05 per-sender folders; a request budget (default 400) is the backstop. Host, ports and `deep` are remembered in LocalStorage (`apk.nmos.crawler.*`). | Seeds `127.0.0.1` ports `3208–3213, 3215–3218, 10641, 5000, 5001` (any port can be typed in) |
| `bench-endpoints.js` | Reads the NMOS stack's ports from DockTor's label list (`GET /api/os/endpoints`, relayed by WEB.OsApi); both pages use it, falling back to their copied ports only on a 503 / empty list, and say which. |
| `bridge.html` | Draws `APK-NMOS-Bridge` end to end: DataBus → the bridge's catalog (its own published decisions, `:3218/x-catalog`) → its Node API → the registry, with the two gaps listed by name. Renders, decides nothing. Polls every 5 s. | Node API + `/x-catalog` `127.0.0.1:3218`, Query `:3211`; the bus through `/FrontEnd/shared/apk-bus.js` (OS shell session / `oa_bus_url` / origin `/mqtt`), on the filters the bridge reports |

The status page (`index.html` + its TypeScript in `src/`/`dist/`) was removed by PLAN-3417.01. It probed ports `8010–8014`, which the stack does not publish, so it showed every port offline and zero nodes against the real bench; the crawler covers every port it meant to. Its IS-05 and IS-07 clients had never been called.

---

## 🚀 Usage & Integration
* **Web Portal Entry**: no `display.json` here; `PODS/POD.THIN/OS/NMOS/display.json` names this folder as its `launcher`, and the generated tile carries `"route": "#/nmos-server"` — opening it opens the OS NMOS window (`PODS/POD.THIN/OS/NMOS`, id `NMOS_Server`), which frames `crawler.html`. `PODS/POD.THIN/OS/NMOS Bridge` frames `bridge.html`.
* **Build**: none — both pages are plain HTML with scripts in `js/` and styles in `css/` (ROAD-3765).
* **Run**: open the pages from the portal (the NMOS stack publishes every port on `127.0.0.1` only, so the browser must be on the bench).
* **Tests**: `node --test test/*.test.js` — bridge.html's own script in a vm with a stub DOM, fed a recorded `/x-catalog` (`test/fixtures/x-catalog.json`).
* **Remote Repository**: `https://github.com/LikeDotAudio/APK.softapp.NMOS.git`

---

## 🏛 Philosophy
The principles the code follows, and where it shows them:

- **Discovered, never declared.** The crawler holds no list of what it expects to find: an NMOS API describes itself, so the crawl is a walk of the arrays each level answers. The seed port list is the only transcription, and any address can be typed in. — `crawler.html` (header comment, `SEED_PORTS`)
- **Don't trust one side of a pointer.** A Sender's `device_id` wins over a Device's `senders` array, because on this bench the bridge registers devices with empty arrays. — `crawler.html` (header comment)
- **Count only what is measured.** Three links of the bridge chain are measured; the catalog has no API, so the page states the bridge's *rules* there and never a number of its own. Losses are drawn as named lists, not a single "healthy" lamp. — `bridge.html` (header comment)
- **Bounded, then stop.** Every crawl runs under a request budget and per-request timeouts; IS-05 per-sender folders are counted, not entered, unless asked. — `crawler.html` (`state.budget`, `deep`)
- **Keep going on an error.** The crawler records a failed port as a test point and moves on. — `crawler.html`
- **One front door, owned by the OS.** This folder holds pages; the windows that show them are OS windows, and its Launch Pad tile is generated from one of them (one source, no copy), so a user looking for NMOS finds one place. — `PODS/POD.THIN/OS/NMOS/display.json` (`launcher`)
- **Where it does not hold:**
  - The AMWA testing tool's ports (5000/5001) and in-network DUT addresses stay in `crawler.html`: DockTor publishes no rows for them by design. The bench ports come from DockTor (`bench-endpoints.js` → `/api/os/endpoints`); the copied ones are a 503 fallback only.

## 📚 Wiki

The depth is in [Documentation/README.md](Documentation/README.md): [principles](Documentation/%F0%9F%8F%9BPhilosophy/PRINCIPLES.md), [architecture](Documentation/%F0%9F%A7%A9Manual%20and%20Artifacts/ARCHITECTURE.md), [delivery](Documentation/%F0%9F%8C%8DPublishing/DELIVERY.md).

<!-- wiki:smoke -->
**Smoke test** — ✅ PASS 3/3 since 2026-11-12 00:40 EST — [results](Documentation/%F0%9F%A7%A9Manual%20and%20Artifacts/SMOKE.md)
<!-- /wiki:smoke -->
