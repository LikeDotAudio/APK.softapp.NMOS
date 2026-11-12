// Part of the APK.audio project — http://APK.audio — made by Anthony Kuzub
// MIT Licence. Free, for everyone, for ever. Full text in LICENSE at the root.
// The bench port list comes from DockTor (WEB.OsApi GET /api/os/endpoints);
// the pages' copied ports answer only a 503 / an empty list.
//     node --test PODS/POD.THIN/Softapps/HARDWARE_AND_NETWORK/NMOS.Server/test/*.test.js
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const bench = require('../bench-endpoints.js');

const rows = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures', 'api_os_endpoints.json'), 'utf8'));
const reply = (status, body) => async () => ({ ok: status >= 200 && status < 300, status, json: async () => body });

test('the NMOS stack rows become the bench: ports, query, registration, the bridge node', () => {
  const b = bench.fromRows(rows);
  assert.deepStrictEqual(b.ports, [3210, 3211, 3212, 3213, 3218, 10641]);
  assert.strictEqual(b.query, 3211);
  assert.strictEqual(b.registration, 3210);
  assert.strictEqual(b.bridgeNode, 3218, 'the bridge, not the mock node on 3212');
  assert.strictEqual(bench.fromRows(rows.filter(r => r.stack !== bench.NMOS_STACK)), null);
});

test('load(): DockTor when it answers, fallback with a reason on 503, 404, empty or a dead relay', async () => {
  assert.strictEqual((await bench.load(reply(200, rows))).source, 'docktor');
  const r503 = await bench.load(reply(503, { error: 'docktor unreachable' }));
  assert.deepStrictEqual([r503.source, r503.detail], ['fallback', 'DockTor unreachable (503)']);
  assert.strictEqual((await bench.load(reply(404, {}))).source, 'fallback');
  assert.strictEqual((await bench.load(reply(200, []))).source, 'fallback');
  assert.strictEqual((await bench.load(async () => { throw new TypeError('down'); })).source, 'fallback');
});

/* Each page's own scripts (js/, in the page's load order: ROAD-3765), with
   bench-endpoints.js, in a vm with a stub DOM. */
function pageScripts(file) {
  const html = fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
  return [...html.matchAll(/<script src="(js\/[^"]+)"><\/script>/g)].map(m => fs.readFileSync(path.join(__dirname, '..', m[1]), 'utf8'));
}

function bridge() {
  const el = () => ({ innerHTML: '', textContent: '', checked: false, classList: { toggle() {} } });
  const ctx = { console, Date, Math, JSON, Map, Set, Promise, String, Number, Array, Object,
    document: { getElementById: () => el(), querySelectorAll: () => [], head: { appendChild() {} } },
    location: { hash: '', protocol: 'http:', hostname: '127.0.0.1' },
    fetch: () => Promise.reject(new TypeError('no network')), setInterval: () => 0, addEventListener() {} };
  ctx.window = ctx;
  vm.createContext(ctx);
  pageScripts('bridge.html').forEach(code => vm.runInContext(code, ctx));
  return (code) => vm.runInContext(code, ctx);
}

test('bridge.html takes its ports from the bench and keeps the copied ones only as the fallback', () => {
  const run = bridge();
  assert.strictEqual(run('NODE_PORT'), 3218);
  run(`adoptBench(${JSON.stringify({ source: 'docktor', bench: { ...bench.fromRows(rows), bridgeNode: 4218, query: 4211, registration: 4210 } })})`);
  assert.strictEqual(run('catalogUrl()'), 'http://127.0.0.1:4218/x-catalog');
  assert.strictEqual(run('queryBase()'), 'http://127.0.0.1:4211/x-nmos/query/v1.3');
  assert.strictEqual(run('benchSay()'), 'ports from DockTor');
  run(`adoptBench({ source: 'fallback', detail: 'DockTor unreachable (503)' })`);
  assert.strictEqual(run('benchSay()'), 'ports: fallback (DockTor unreachable (503))');
});

test('crawler.html seeds from the bench, keeps its list only as the fallback, and loads the helper', () => {
  const script = pageScripts('crawler.html').join('\n');
  const start = script.indexOf('const FALLBACK_SEED_PORTS');
  const end = script.indexOf('return true;\n}', start) + 'return true;\n}'.length;
  const ctx = { Set, JSON };
  vm.createContext(ctx);
  vm.runInContext(script.slice(start, end), ctx);
  const run = (c) => vm.runInContext(c, ctx);
  assert.strictEqual(run(`adoptBench(${JSON.stringify({ source: 'docktor', bench: bench.fromRows(rows) })})`), true);
  assert.strictEqual(run('JSON.stringify(SEED_PORTS)'), '[3210,3211,3212,3213,3218,10641]');
  assert.strictEqual(run('OURS_PORTS.has(3218) && OURS_PORTS.size === 1'), true);
  run(`SEED_PORTS = FALLBACK_SEED_PORTS`);
  assert.strictEqual(run(`adoptBench({ source: 'fallback', detail: 'x' })`), false);
  assert.strictEqual(run('SEED_PORTS === FALLBACK_SEED_PORTS'), true);
  const html = fs.readFileSync(path.join(__dirname, '..', 'crawler.html'), 'utf8');
  assert.ok(html.includes('<script src="bench-endpoints.js"></script>'));
});
