# Development ideas visible in the code

This page records ideas that the code and history show. Roadmap items are only in the APK.audio `roadmap.htm`.

| Idea | Where | Reason |
|---|---|---|
| Discover, do not declare | crawler walk of `/x-nmos/` | An NMOS API describes itself. |
| The supplier publishes its decisions | `/x-catalog`, `Catalog::decisions()` | The page cannot drift from the service. |
| DockTor as the port list | `bench-endpoints.js` | Compose labels are the one source of ports. |
| Test from the same page | Testing view, AMWA tool | Surface map and conformance in one place. |
| Split pages into css/ and js/ | ROAD-3765 | Large single files became small ones. |
| One table everywhere | `vendor/apk-table` (ROAD-3494) | Same behaviour in all softapps. |
