# 🛣 Improvements — NMOS.Server (from the 2026-10-30 architecture audit)

What this repo should change to meet the standard, most valuable first. Source: [🔍Audits/ARCHITECTURE-AUDIT.md](../%F0%9F%94%8DAudits/ARCHITECTURE-AUDIT.md).
← [Roadmap](INDEX.md)

| # | Improvement | Category | Effort (S/M/L) | Evidence |
|---|---|---|---|---|
| 1 | Read the seed ports and the Node/registry ports from a published description of the bench instead of transcribing them (the IS-04 version is already read from the bridge's `/x-catalog`). **Needs owner:** decide which service serves the bench's endpoint descriptions to a browser (e.g. a DockTor/OsApi route over the `audio.apk.endpoint.*` labels); no browser-readable source exists — the ports are declared only in the NMOS compose (and, since 2026-10-30, as DockTor `audio.apk.endpoint.*` labels on NMOS-Dev, which no browser-facing route serves yet). | Coupling | S | `crawler.html` `SEED_PORTS`/`DUT`, `bridge.html` `NODE_PORT`/`REGISTRY_*` |

Delivered items: see [🌍Publishing/DELIVERY.md](../%F0%9F%8C%8DPublishing/DELIVERY.md).
