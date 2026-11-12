# Delivery — NMOS.Server

## Build

None — two HTML files with inline scripts.

## Test

```sh
node --test test/*.test.js     # 6 tests: bridge.html's script in a vm, fed test/fixtures/x-catalog.json
```
Checked by hand against the running stack: the NMOS Query API (`127.0.0.1:3211/x-nmos/`) answered 200 on 2026-10-30. The monorepo smoke run is in
[SMOKE.md](../%F0%9F%A7%A9Manual%20and%20Artifacts/SMOKE.md).

## Ship

- **Repository**: `https://github.com/LikeDotAudio/APK.softapp.NMOS` — a submodule at
  `PODS/POD.THIN/Softapps/HARDWARE_AND_NETWORK/NMOS.Server`. No GitHub workflow.
- **Image**: `web-static` (`PODS/POD.THIN/WEB.Frontend-Assets/Docker/Dockerfile`) copies `PODS/POD.THIN/Softapps`
  to `/srv/www/Softapps` (`/APK:Softapps`); Storage-Portal (`:8080`) proxies `/APK:Softapps/` to it (PLAN-3421.01).
- **Where it lands**: `http://127.0.0.1:8080/APK:Softapps/HARDWARE_AND_NETWORK/NMOS.Server/crawler.html` and
  `…/bridge.html`, framed by the OS NMOS and NMOS Bridge windows.
- **What it reads** ships elsewhere: the NMOS stack (`PODS/POD.protocols/PROTOCOL.discovery.NMOS`, whose bridge serves
  `/x-catalog` from 0.2.0 — the page needs NMOS-Dev rebuilt), `/FrontEnd/shared/apk-bus.js` (WEB.Frontend-Assets) and
  PLUGIN.NMOS.

## After an edit

`up-stack.sh WEB.Frontend-Assets`. Push and pointer bump: `.apk.scripts/deploy_all.py`.

## Not automated

- The fallback ports (used only when `/api/os/endpoints` answers 503) are not checked against the NMOS compose.

## Delivered from the 2026-10-30 audit

- **The bridge publishes its catalog decisions; the JS copy of element.rs is deleted** — PROTOCOL.discovery.NMOS's
  bridge (0.2.0) serves `GET :3218/x-catalog` (`Catalog::decisions()`: elements + topics, join verdicts per
  presence topic, leaf meanings, subscriptions, IS-04 version). `bridge.html` renders it: `elementKey`,
  `joinIngest`, `sightingOf`, `presenceOnline`, `leafMeaning`, the `LEAVES` table and the topic roots are gone; the
  Bus→bridge gap is now "held by the catalog, not on the Node API". Part of the OS "NMOS Bridge" window (frames this
  page). Verified: `node --test test/*.test.js` (6 pass); bridge `cargo test --locked` 109 pass. Live once the
  coordinator rebuilds NMOS-Dev and WEB.Frontend-Assets.
- **Tests** — new `test/bridge.test.js` + `test/fixtures/x-catalog.json`: the page's own script in a vm with a stub
  DOM; asserts what it renders per topic is the catalog's word, that an unknown schema is not read, that every view
  draws, and that no copy of the rules/roots/port returns.
- **Shared bus helper** — the private four-path mqtt.js loader and `ws://host:9001` are gone; the page loads
  `/FrontEnd/shared/apk-bus.js` and `APKBus.connect` (OS shell session when framed, else `oa_bus_url`, else origin
  `/mqtt`, ws/wss by protocol). Subscriptions are the bridge's own (from `/x-catalog`).
- **WS-05 broker seed** (from the SDK/contracts audit) — as above: no hard-coded 9001; `OS.busClient`/`oa_bus_url`/
  `/mqtt` through APKBus.
- **WS-06 no restated presence rule or topic roots** (from the SDK/contracts audit) — the page carries neither:
  presence verdicts and subscriptions are the bridge's (which calls `apkaudio_contracts::discovery_presence` and the
  `topics` builders); `test/bridge.test.js` fails if `lastOnline`, a root constant or a filter literal returns.
- **IS-04 version from the publisher** — `bridge.html` reads `api_version` off `/x-catalog` (fallback `v1.3`).
- **Bench ports from DockTor** (owner decision: via DockTor) — new `bench-endpoints.js` reads WEB.OsApi
  `GET /api/os/endpoints` (DockTor's label list) and takes the `PROTOCOL.discovery.NMOS` rows: the crawler seeds its
  ports and marks the bridge's from them, `bridge.html` takes the Node (bridge), Query and Registration ports; the
  copied ports are only the fallback for a 503 / no NMOS rows, and each page says which it used. The AMWA tool's
  5000/5001 and in-network DUT addresses stay (kept by design: DockTor publishes no rows for them). Verified:
  `node --test test/*.test.js` 10 pass (fixture `test/fixtures/api_os_endpoints.json` in the relay's shape). Live
  once Frontend-Assets is rebuilt and DockTor/OsApi serve the list.

## Delivered 2026-11-11 – 2026-11-12

From this repository's own commits (the commit message is the record):

- vendor: apk-contracts web bundle refreshed from contracts/generated/web (report.ts: LogLine + ProblemRecord, System/Problems family) (`37ca9bb`)
- vendor/apk-softapp: re-vendored — every problem card is reported through the SDK (ROAD-3695 step 2) (`86f8c90`)
- vendor: apk-contracts web bundle refreshed from contracts/generated/web (five report codes, ROAD-3695; unit-gate, ROAD-3684) (`6c73ccd`)
- re-vendor apk-contracts web bundle: contracts 2.4.0 retires APK.audio/Tests/{suite} (ROAD-3729) (`b7b17c7`)
- wiki: lanes, README and smoke result refreshed (wiki.py + smoke.py) (`f5c8969`)
- docs(smoke): pass — results in the wiki (`c9cf772`)
- vendor: apk-contracts re-vendored (contracts gained the youtube_audio problem codes, root f013ba68a) (`b78a26a`)
- vendor/apk-contracts: refresh to contracts/generated/web after ROAD-3759 (contracts split; CHAT_TOPIC origin note) (`93929e6`)
- ROAD-3765: bridge.html and crawler.html split into css/ and js/ (`8a123a4`)
- vendor: apk-softapp / apk-table re-joined from their parts (one GENERATED banner line; ROAD-3762) (`7507113`)

## Releases
- **Released `2.0.0`, tag `v2.0.0`** (2026-11-01, ROAD-3452, the owner's V2) — no SDK pin; every manifest says 2.0.0; GitHub release `v2.0.0`.
