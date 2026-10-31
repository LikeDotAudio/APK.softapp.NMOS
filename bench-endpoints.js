// Part of the APK.audio project — http://APK.audio — made by Anthony Kuzub
// MIT Licence. Free, for everyone, for ever. Full text in LICENSE at the root.
/* WHERE THE NMOS BENCH IS, AS THE BENCH SAYS — not as this repo copied it.

   Owner decision (2026-10-30): browsers get the bench's port list from DockTor's
   label list, relayed read-only by WEB.OsApi at `GET /api/os/endpoints`:
       [{container, stack, kind, url, label, purpose, running}, …]   503 = DockTor unreachable
   The NMOS stack (PROTOCOL.discovery.NMOS) declares its own rows as
   `audio.apk.endpoint.<n>` labels on NMOS-Dev, so this file reads them and the
   pages (crawler.html, bridge.html) stop carrying the compose file's numbers.
   The pages' own constants are the FALLBACK for a 503 / unreachable relay
   only, and each page says which one it is drawing from.

   No page logic here: `fromRows()` is a pure reading of the rows, `load()` the
   one fetch. Classic script → `window.NmosBench`; `module.exports` under node. */
(function (root) {
  'use strict';

  /* The stack whose rows are the NMOS bench — the supplier's name for itself
     (DockTor's `stack`, its compose working dir), not a device list. */
  const NMOS_STACK = 'PROTOCOL.discovery.NMOS';
  const ENDPOINTS_URL = '/api/os/endpoints';

  function portOf(url) {
    const m = /^(?:https?|wss?):\/\/[^/:]+:(\d+)/i.exec(String(url || ''));
    return m ? Number(m[1]) : null;
  }

  /* The bench, read off the rows. Null when no row is the NMOS stack's (the
     relay answered, the bench is simply not up) — the caller falls back. */
  function fromRows(rows) {
    if (!Array.isArray(rows)) return null;
    const mine = rows.filter(r => r && r.stack === NMOS_STACK && portOf(r.url) !== null);
    if (!mine.length) return null;
    const find = (test) => { const r = mine.find(test); return r ? portOf(r.url) : null; };
    const http = (r) => /^https?:/i.test(r.url);
    const bridge = find(r => http(r) && r.url.includes('/x-nmos/node/') && /bridge/i.test(r.label || ''));
    return {
      ports: [...new Set(mine.map(r => portOf(r.url)))].sort((a, b) => a - b),
      query: find(r => http(r) && r.url.includes('/x-nmos/query/')),
      registration: find(r => http(r) && r.url.includes('/x-nmos/registration/')),
      bridgeNode: bridge,
      running: mine.some(r => r.running),
      rows: mine.length
    };
  }

  /* One read of the relay. Resolves {source: 'docktor', bench} or
     {source: 'fallback', bench: null, detail} — never rejects. */
  async function load(fetchFn) {
    const get = fetchFn || (typeof fetch === 'function' ? fetch : null);
    if (!get) return { source: 'fallback', bench: null, detail: 'no fetch in this page' };
    try {
      const response = await get(ENDPOINTS_URL, { cache: 'no-store' });
      if (!response.ok) {
        return { source: 'fallback', bench: null,
          detail: response.status === 503 ? 'DockTor unreachable (503)' : `${ENDPOINTS_URL} answered ${response.status}` };
      }
      const bench = fromRows(await response.json());
      return bench ? { source: 'docktor', bench }
        : { source: 'fallback', bench: null, detail: `no ${NMOS_STACK} rows in DockTor's list` };
    } catch (err) {
      return { source: 'fallback', bench: null, detail: `${ENDPOINTS_URL} not reachable` };
    }
  }

  const api = { NMOS_STACK, ENDPOINTS_URL, portOf, fromRows, load };
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.NmosBench = api;
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : null));
