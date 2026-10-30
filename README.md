# NMOS.Server

> 🗼 **NMOS Server** — three browser pages over the bench's NMOS stack (`PODS/POD.protocols/PROTOCOL.discovery.NMOS`): a status page, a crawler that walks every `/x-nmos/` surface, and a drawing of the APK NMOS Bridge.

---

## 🧩 Architectural Role
* **Family**: Soft App (`kind: web`, `class: execution`)
* **Category**: `HARDWARE_AND_NETWORK` — launcher group `NMOS` › `Server`
* **Pipeline Stage**: monitor — reads the NMOS registry, nodes and the bridge; writes nothing (see the IS-05 note below)
* **Reads**: the NMOS docker stack's loopback ports, and (bridge page) the DataBus over MQTT-over-WebSocket

---

## ⚙️ Repository Overview
A standalone Git repository mounted at `PODS/POD.THIN/Softapps/HARDWARE_AND_NETWORK/NMOS.Server`. Three pages, no server of its own:

| Page | What it does | Addresses it uses |
|---|---|---|
| `index.html` + `dist/app.js` (from `src/*.ts`) | Status page: counts IS-04 nodes, senders and receivers from a registry Query API, and probes five ports with a 1.2 s `no-cors` fetch to mark each online/offline. Links to the other two pages. | `http://localhost:8010` (Query), `8011`, `8012`, `8013`, `8014` — see the note under Philosophy |
| `crawler.html` | Points at a host, asks every seed port for `/x-nmos/`, walks whatever answers down to the resources, and collates them. Views: Lists, Map, Test points, Testing (the AMWA testing tool's own catalogue, read from `:5000`). `deep` follows IS-05 per-sender folders; a request budget (default 400) is the backstop. Host, ports and `deep` are remembered in LocalStorage (`apk.nmos.crawler.*`). | Seeds `127.0.0.1` ports `3208–3213, 3215–3218, 10641, 5000, 5001` (any port can be typed in) |
| `bridge.html` | Draws `APK-NMOS-Bridge` end to end: DataBus → the bridge's catalog rules (transcribed from the bridge's `element.rs` / `discovered.rs`) → its Node API → the registry, with the two gaps listed by name. Polls every 5 s. | Node API `127.0.0.1:3218`, Query `:3211`, broker WebSocket `:9001`; `mqtt.min.js` loaded from a list of vendored paths |

`src/` holds the TypeScript for the status page — `app.ts` (controller), `nmosDiscovery.ts` (IS-04 Query client + port probe), `nmosConnection.ts` (IS-05 `PATCH …/staged` client), `nmosTelemetry.ts` (IS-07 WebSocket client), `types.ts` (resource types and `NMOS_PORTS`). The IS-05 and IS-07 clients are constructed but never called by `app.ts`, so the page stages no connection and opens no socket.

---

## 🚀 Usage & Integration
* **Web Portal Entry**: `display.json` → `APK:Softapps/HARDWARE_AND_NETWORK/NMOS.Server/index.html` (id `NMOS_Server`, autostart off). Declared topic `APK.audio/Gui/Softapps/NMOS` (manifest only; `index.html` publishes nothing).
* **Build** the status page: `npm run build` (`tsc`, `src/` → `dist/`). `dist/` is committed, so the page runs without a build. `tsc -p . --noEmit` passes with the repository root's TypeScript.
* **Run**: open the pages from the portal (the NMOS stack publishes every port on `127.0.0.1` only, so the browser must be on the bench). The crawler and bridge pages are plain HTML with inline scripts.
* **Tests**: none.
* **Remote Repository**: `https://github.com/LikeDotAudio/APK.softapp.NMOS.git`

---

## 🏛 Philosophy
The principles the code follows, and where it shows them:

- **Discovered, never declared.** The crawler holds no list of what it expects to find: an NMOS API describes itself, so the crawl is a walk of the arrays each level answers. The seed port list is the only transcription, and any address can be typed in. — `crawler.html` (header comment, `SEED_PORTS`)
- **Don't trust one side of a pointer.** A Sender's `device_id` wins over a Device's `senders` array, because on this bench the bridge registers devices with empty arrays. — `crawler.html` (header comment)
- **Count only what is measured.** Three links of the bridge chain are measured; the catalog has no API, so the page states the bridge's *rules* there and never a number of its own. Losses are drawn as named lists, not a single "healthy" lamp. — `bridge.html` (header comment)
- **Bounded, then stop.** Every crawl runs under a request budget and per-request timeouts; IS-05 per-sender folders are counted, not entered, unless asked. — `crawler.html` (`state.budget`, `deep`)
- **Keep going on an error.** Every registry read in the status page returns `[]` on any failure and every probe returns offline on a timeout, so the page always draws; the crawler records a failed port as a test point and moves on. — `src/nmosDiscovery.ts`, `crawler.html`
- **Where it does not hold:**
  - `index.html` / `src/types.ts` probe ports `8010–8014`, but `PODS/POD.protocols/PROTOCOL.discovery.NMOS/Docker/docker-compose.yml` publishes `3208–3218` (+ `10641`, `5000`, `5001`); against the real stack the status page shows every port offline and zero nodes. The manifest's description ("registrants → register → readers … three views on one page") describes a page that is not this `index.html`; the crawler and bridge comments also still describe `index.html` as the five-container server page.
  - `bridge.html`'s `MQTT_LIB_CANDIDATES` (`../../APK:FrontEnd/…`, `../../APK:OS/…`, `../AUDIO/AUDIO.SampleAndPlay/…`) resolve to no file in this checkout after the Softapps regrouping.

<!-- wiki:smoke -->
**Smoke test** — ✅ PASS 2/2 since 2026-10-30 12:51 EDT — [results](Documentation/%F0%9F%A7%A9Manual%20and%20Artifacts/SMOKE.md)
<!-- /wiki:smoke -->
