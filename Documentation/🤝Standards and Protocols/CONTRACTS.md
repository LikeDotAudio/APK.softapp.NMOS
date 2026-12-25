# Contracts

## External standards (AMWA NMOS)

| Standard | Use | Kept by |
|---|---|---|
| IS-04 Node, Query and Registration APIs | read; version from `/x-catalog` `api_version`, fallback `v1.3` | `js/bridge-state.js:42-47` |
| IS-05 Connection API | per-sender folders counted, entered only with `deep` | `js/crawler-crawl.js:354-410` |
| `/x-nmos/` index walk, paging (`paging.limit`, `Link: rel="prev"`) | crawl | `js/crawler-crawl.js:230-269, 271-352` |

## HTTP the pages call

| Address | Purpose | Kept by |
|---|---|---|
| `GET /api/os/endpoints` (same origin) | `[{container, stack, kind, url, label, purpose, running}]`; 503 = DockTor unreachable | `bench-endpoints.js:22, 50-65` |
| `http://<host>:<port>/x-nmos/...` | crawl | `js/crawler-crawl.js:170` |
| `http://127.0.0.1:3218/x-catalog` | the bridge's decisions, schema `apk.audio/nmos-bridge-catalog@1` | `js/bridge-state.js:49-50` |
| `http://127.0.0.1:3218/x-nmos/node/{v}/{self,devices,sources,flows,senders,receivers}` | the bridge's Node API | `js/bridge-state.js:46` |
| `http://127.0.0.1:3211/x-nmos/query/{v}/{nodes,devices}`, `:3210/x-nmos/registration/` (probe only) | registry | `js/bridge-state.js:47, 232-244` |
| AMWA testing tool (`:5000` / `:5001`) `GET /` and `POST /api` | Testing view | `js/crawler-testing.js:21-44, 162-202` |

Fallback ports: crawler `3208-3213, 3215-3218, 10641, 5000, 5001` (`js/crawler-crawl.js:17`); bridge `node 3218, query 3211, registration 3210` (`js/bridge-state.js`). NMOS stack name in DockTor rows: `PROTOCOL.discovery.NMOS`.

## `x-catalog` fields read

`schema, bridge_version, api_version, subscriptions[], elements[{key,label,origin,direction,basis,evidence,topics[]}], discovery[{presence_topic,registerable,verdict,online,what,prefixes[]}], leaves[{leaf,direction,evidence}]`. An unknown schema is not read. A recorded example is in `test/fixtures/x-catalog.json`. Element entries also give `origin, direction, basis, evidence`; `discovery[]` gives the join verdict; `leaves[]` is matched on `leaf`, with `*` as the default (`js/bridge-state.js:113-154`).

## MQTT (subscribe only, QoS 0)

Filters come from the catalogue's `subscriptions` through `/FrontEnd/shared/apk-bus.js` (client id `apk-nmos-bridge-gui-<8 hex>`, `clean:true`; `APKBus.connect` result members used: `subscribe, on, url, shared, connected`; also `APKBus.topicMatches`) (`js/bridge-state.js:261-319`). At most 1500 topics are kept. The page publishes nothing. Unread topic families are listed in `js/bridge-state.js` (`UNREAD`).

## Page addresses and storage

- `bridge.html#/bridge`, `#/elements`, `#/bus`.
- `localStorage`: `apk.nmos.crawler.host`, `.ports`, `.deep` (`js/crawler-testing.js:263-278`).
- `crawler.html` view buttons: `data-view` = `lists, map, points, testing` (`crawler.html:100-103`).
- Table hosts (`data-apk-table-host`, rows body id): `nmos-bridge-elements`/`element-rows`, `nmos-bridge-traffic`/`bus-rows`, `nmos-bridge-unread`/`unread-rows`, `nmos-bridge-leaves`/`leaf-rows`, `nmos-crawler-points`/`point-rows` (`test/table.test.js:33-36`).

## Data fields read

| Data | Fields | Kept by |
|---|---|---|
| `/api/os/endpoints` row | `stack, url, label, running` are used; a row counts when its url is `http(s)` or `ws(s)` with a port | `bench-endpoints.js:24-46` |
| Bench object | `{ports[], query, registration, bridgeNode, running, rows}`; `bridgeNode` is the `/x-nmos/node/` row with "bridge" in the label | `bench-endpoints.js:37-45` |
| IS-04 tags of the bridge | `apk.audio/element-key, origin, direction, direction-basis, evidence, bus-topic, endpoint-basis (observed, declared), class` | `js/bridge-views.js:29-70`, `js/crawler-draw.js:33-45` |
| IS-04 links | `node_id, device_id`, parent `devices/senders/receivers/sources/flows` arrays, `subscription.{sender_id, receiver_id, active}` | `js/crawler-crawl.js:444-547` |
| Testing tool page | hidden inputs `hidden_specs`, `hidden_tests` (JSON), `select#test` order | `js/crawler-testing.js:26-41` |
| `POST /api` body | `{suite, host[], port[], version[], selector[], urlpath[], output:"json", test}` | `js/crawler-testing.js:178-199` |
| `POST /api` answer | `{suite, duration, endpoints[{host,port,version,urlpath}], results[{state,name,description,detail}]}` | `js/crawler-testing.js:223-252` |
| Test targets | service names `nmos-node` (3212, 3215, 3216), `nmos-registry` (3210, 3211, 10641), `nmos-testing` (5001), `nmos-bridge` (3218), by `api_key` | `js/crawler-crawl.js:40-57` |

## Module export

`bench-endpoints.js` exports `{NMOS_STACK, ENDPOINTS_URL, portOf, fromRows, load}` as `window.NmosBench` and `module.exports`. `load()` never rejects; it resolves `{source:'docktor', bench}` or `{source:'fallback', bench:null, detail}`.

## Self-description

Both pages call `APKSoftapp.describe` (`js/crawler-testing.js:345`, `js/bridge-views.js:312`).

## Timing and limits

Poll 5 s (bridge); request timeout 4000 ms, page limit 100, page ceiling 200 (crawler, `js/crawler-crawl.js:132-134`); request budget 400 by default, at least 20. Collection depth is at most 3 below the version index; the map shows 40 devices until "more" (`js/crawler-crawl.js:364`, `js/crawler-draw.js:249`).

## Tests

`node --test PODS/POD.THIN/Softapps/HARDWARE_AND_NETWORK/NMOS.Server/test/*.test.js`; fixtures `test/fixtures/x-catalog.json` and `api_os_endpoints.json` (`test/bench.test.js:5`).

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

## Audit coverage

Read line by line: `bench-endpoints.js`, `js/bridge-state.js`, `js/bridge-columns.js`, `js/bridge-views.js`, `js/crawler-crawl.js`, `js/crawler-draw.js`, `js/crawler-testing.js`, `test/bench.test.js`, `test/bridge.test.js`, this page. Read in part: `test/table.test.js`, `test/fixtures/x-catalog.json` (the sample), `test/fixtures/api_os_endpoints.json` (lines cut), `bridge.html` and `crawler.html` (only the lines with ids, `data-` attributes, links and scripts). NOT read: `css/bridge.css`, `css/crawler.css`, `test/apk-table-shim.cjs`, `vendor/`, `README.md`, the other generated pages. The tests were not run.
