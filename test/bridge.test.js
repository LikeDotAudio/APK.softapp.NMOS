// Part of the APK.audio project — http://APK.audio — made by Anthony Kuzub
// MIT Licence. Free, for everyone, for ever. Full text in LICENSE at the root.
// bridge.html renders the bridge's /x-catalog and decides nothing (2026-10-30
// audit). These tests load the page's own scripts (js/) into a vm with a stub
// DOM, hand it a recorded catalog, and check what it renders for a topic is
// what the catalog says — and that no copy of the bridge's rules is back.
//     node --test PODS/POD.THIN/Softapps/HARDWARE_AND_NETWORK/NMOS.Server/test/*.test.js
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const HERE = __dirname;
const html = fs.readFileSync(path.join(HERE, '..', 'bridge.html'), 'utf8');
const catalog = JSON.parse(fs.readFileSync(path.join(HERE, 'fixtures', 'x-catalog.json'), 'utf8'));
// The page's own scripts, in its load order (js/, ROAD-3765).
const inline = [...html.matchAll(/<script src="(js\/[^"]+)"><\/script>/g)].map(m => fs.readFileSync(path.join(HERE, '..', m[1]), 'utf8'));

function page() {
  const el = () => ({ innerHTML: '', textContent: '', checked: false, classList: { toggle() {} }, onclick: null });
  const nodes = new Map();
  const context = {
    console,
    document: {
      getElementById: (id) => { if (!nodes.has(id)) nodes.set(id, el()); return nodes.get(id); },
      querySelectorAll: () => [],
      head: { appendChild() {} }
    },
    location: { hash: '', protocol: 'http:', hostname: '127.0.0.1' },
    fetch: () => Promise.reject(new TypeError('no network in a test')),
    setInterval: () => 0,
    addEventListener() {},
    Date, Math, JSON, Map, Set, Promise, String, Number, Array, Object
  };
  context.window = context;
  vm.createContext(context);
  inline.forEach(code => vm.runInContext(code, context));
  // Values cross back through JSON: objects made in the vm have its own prototypes.
  const run = (code) => { const out = vm.runInContext(`JSON.stringify(${code})`, context); return out === undefined ? undefined : JSON.parse(out); };
  const exec = (code) => vm.runInContext(code, context);
  return { run, exec, nodes };
}

test('the page loads with no bus helper and says nolib, not "down"', () => {
  const p = page();
  assert.strictEqual(p.run('bus.status'), 'nolib');
});

test('a topic is described by the catalog, not by a rule in the page', () => {
  const p = page();
  p.exec(`state.catalog = ${JSON.stringify(catalog)}`);
  const at = (t) => p.run(`topicMeaning(${JSON.stringify(t)})`);
  assert.deepStrictEqual(at('APK.audio/System/BareMetal/HAL_Fader/status'),
    { key: 'BareMetal/HAL_Fader', leaf: 'status', says: 'source' });
  assert.deepStrictEqual(at('APK.audio/System/BareMetal/HAL_Fader/command'),
    { key: 'BareMetal/HAL_Fader', leaf: 'command', says: 'destination' });
  assert.strictEqual(at('APK.audio/Discovery/dante/dante:00:0a:92:02:77:5b').says, 'joined — Audinate DCM, online');
  assert.strictEqual(at('APK.audio/Discovery/visa/visa:nobody').says,
    'not registerable — no presence_topic link points here');
  assert.strictEqual(at('APK.audio/System/BareMetal/Unheld/status').key, '');
});

test('every view draws from a catalog without throwing, and shows its counts', () => {
  const p = page();
  p.exec(`state.catalog = ${JSON.stringify(catalog)}; draw();`);
  const col = p.nodes.get('col-catalog').innerHTML;
  assert.ok(col.includes('published'), 'the catalog column says it was read');
  assert.ok(p.nodes.get('leaf-rows').innerHTML.includes('anything else'));
});

test('the subscriptions are the ones the bridge reports', () => {
  const p = page();
  assert.strictEqual(p.run('subscriptions()'), null);
  p.exec(`state.catalog = ${JSON.stringify(catalog)}`);
  assert.deepStrictEqual(p.run('subscriptions()'), catalog.subscriptions);
  assert.strictEqual(p.run('identityFilter()'), 'APK.audio/System/Protocols/+/Device/#');
  assert.strictEqual(p.run('apiVersion()'), 'v1.3');
  p.exec(`state.catalog.api_version = 'v1.9'`);
  assert.strictEqual(p.run('nodeBase()'), 'http://127.0.0.1:3218/x-nmos/node/v1.9');
});

test('an unknown catalog schema is not read', () => {
  const p = page();
  p.exec(`state.catalog = ${JSON.stringify({ ...catalog, schema: 'something-else@9' })}`);
  assert.strictEqual(p.run('topicMeaning("APK.audio/System/BareMetal/HAL_Fader/status")'), null);
  assert.strictEqual(p.run('busKeys()'), null);
});

test('no copy of the bridge rules, topic roots or a broker port is back in the script', () => {
  const script = inline.join('\n');
  for (const word of ['elementKey', 'joinIngest', 'sightingOf', 'presenceOnline', 'leafMeaning',
    'DISCOVERY_ROOT', 'PROTOCOLS_ROOT', 'BAREMETAL_ROOT', 'BUS_WS_PORT', ':9001', 'mqtt.min.js',
    "'APK.audio/Discovery/+/+'", 'lastOnline']) {
    assert.ok(!script.includes(word), `bridge.html's script carries ${word} again`);
  }
  assert.ok(html.includes('<script src="/FrontEnd/shared/apk-bus.js"></script>'));
});
