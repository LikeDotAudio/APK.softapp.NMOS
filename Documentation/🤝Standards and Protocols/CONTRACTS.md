# Contracts

## External standards (AMWA NMOS)

| Standard | Use | Kept by |
|---|---|---|
| IS-04 Node, Query and Registration APIs | read; version from `/x-catalog` `api_version`, fallback `v1.3` | `js/bridge-state.js` |
| IS-05 Connection API | per-sender folders counted, entered only with `deep` | `js/crawler-crawl.js` |
| `/x-nmos/` index walk, paging (`paging.limit`, `Link: rel="prev"`) | crawl | `js/crawler-crawl.js:248` |

## HTTP the pages call

| Address | Purpose | Kept by |
|---|---|---|
| `GET /api/os/endpoints` (same origin) | `[{container, stack, kind, url, label, purpose, running}]`; 503 = DockTor unreachable | `bench-endpoints.js` |
| `http://<host>:<port>/x-nmos/...` | crawl | `js/crawler-crawl.js:170` |
| `http://127.0.0.1:3218/x-catalog` | the bridge's decisions, schema `apk.audio/nmos-bridge-catalog@1` | `js/bridge-state.js:50` |
| `http://127.0.0.1:3218/x-nmos/node/{v}` | the bridge's Node API | `js/bridge-state.js:46` |
| `http://127.0.0.1:3211/x-nmos/query/{v}`, `:3210/x-nmos/registration/` | registry | `js/bridge-state.js:47` |
| AMWA testing tool (`:5000` / `:5001`) `GET /`, `/api` | Testing view | `js/crawler-testing.js` |

Fallback ports: crawler `3208-3213, 3215-3218, 10641, 5000, 5001` (`js/crawler-crawl.js:17`); bridge `node 3218, query 3211, registration 3210` (`js/bridge-state.js`). NMOS stack name in DockTor rows: `PROTOCOL.discovery.NMOS`.

## `x-catalog` fields read

`schema, bridge_version, api_version, subscriptions[], elements[{key,label,origin,direction,basis,evidence,topics[]}], discovery[{presence_topic,registerable,verdict,online,what,prefixes[]}], leaves[{leaf,direction,evidence}]`. An unknown schema is not read. A recorded example is in `test/fixtures/x-catalog.json`.

## MQTT (subscribe only, QoS 0)

Filters come from the catalogue's `subscriptions` through `/FrontEnd/shared/apk-bus.js` (client id `apk-nmos-bridge-gui-<random>`). The page publishes nothing. Unread topic families are listed in `js/bridge-state.js` (`UNREAD`).

## Page addresses and storage

- `bridge.html#/bridge`, `#/elements`, `#/bus`.
- `localStorage`: `apk.nmos.crawler.host`, `.ports`, `.deep` (`js/crawler-testing.js:265`).

## Module export

`bench-endpoints.js` exports `{NMOS_STACK, ENDPOINTS_URL, portOf, fromRows, load}` as `window.NmosBench` and `module.exports`. `load()` never rejects; it resolves `{source:'docktor', bench}` or `{source:'fallback', bench:null, detail}`.

## Self-description

Both pages call `APKSoftapp.describe` (`js/crawler-testing.js:345`, `js/bridge-views.js:312`).

## Timing and limits

Poll 5 s (bridge); request timeout 4000 ms, page limit 100, page ceiling 200 (crawler, `js/crawler-crawl.js:132-134`); request budget 400 by default, at least 20.

## Names in the source that are not contracts

The source holds these names. Each one is not a contract, for the reason given.

| Name | File and line | Why |
|---|---|---|
| `APK.audio/System/Protocols` | `js/bridge-state.js:63` | display text: a row of the `UNREAD` list that the page shows; it names a topic family that the bridge does not read, and the page does not subscribe it |
| `APK.audio/System/Agents` | `js/bridge-state.js:64` | display text: a row of the `UNREAD` list that the page shows; it names a topic family that the bridge does not read, and the page does not subscribe it |
| `APK.audio/System/Config` | `js/bridge-state.js:65` | display text: a row of the `UNREAD` list that the page shows; it names a topic family that the bridge does not read, and the page does not subscribe it |
| `APK.audio/Gui` | `js/bridge-state.js:66` | display text: a row of the `UNREAD` list that the page shows; it names a topic family that the bridge does not read, and the page does not subscribe it |
| `APK.audio/Komand/cmd` | `js/bridge-state.js:67` | display text: a row of the `UNREAD` list that the page shows; it names a topic family that the bridge does not read, and the page does not subscribe it |
| `APK.audio/System/CapturePoints` | `js/bridge-state.js:68` | display text: a row of the `UNREAD` list that the page shows; it names a topic family that the bridge does not read, and the page does not subscribe it |
| `APK.audio/System/Captures` | `js/bridge-state.js:69` | display text: a row of the `UNREAD` list that the page shows; it names a topic family that the bridge does not read, and the page does not subscribe it |
| `APK.audio/System/DataMigration` | `js/bridge-state.js:70` | display text: a row of the `UNREAD` list that the page shows; it names a topic family that the bridge does not read, and the page does not subscribe it |
| `APK.audio/System/RepositoryManager` | `js/bridge-state.js:71` | display text: a row of the `UNREAD` list that the page shows; it names a topic family that the bridge does not read, and the page does not subscribe it |
| `APK.audio/System/FileBrowser` | `js/bridge-state.js:72` | display text: a row of the `UNREAD` list that the page shows; it names a topic family that the bridge does not read, and the page does not subscribe it |
| `APK.audio/Audio/WebRTC` | `js/bridge-state.js:73` | display text: a row of the `UNREAD` list that the page shows; it names a topic family that the bridge does not read, and the page does not subscribe it |
| `APK.audio/Time/Mark` | `js/bridge-state.js:74` | display text: a row of the `UNREAD` list that the page shows; it names a topic family that the bridge does not read, and the page does not subscribe it |
