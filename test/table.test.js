// Part of the APK.audio project — http://APK.audio — made by Anthony Kuzub
// MIT Licence. Free, for everyone, for ever. Full text in LICENSE at the root.
// THE ONE TABLE (ROAD-3494): bridge.html's four tables and crawler.html's one
// are static APKTable hosts. The vendored apk-table, in a stub DOM
// (apk-table-shim.cjs), stands each in under its id, with the tbody id the
// page's script writes its rows into.
//     node --test PODS/POD.THIN/Softapps/HARDWARE_AND_NETWORK/NMOS.Server/test/*.test.js
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const { loadApkTable } = require('./apk-table-shim.cjs');
const ROOT = path.join(__dirname, '..');

function standIn(file) {
  const html = fs.readFileSync(path.join(ROOT, file), 'utf8');
  const { window, document } = loadApkTable(path.join(ROOT, 'vendor/apk-table/apk-table.js'));
  const hosts = [...html.matchAll(/<div class="apk-table-host" data-apk-table-host="([^"]+)" data-apk-opts='([^']+)'>\s*<template data-apk-part="head">([\s\S]*?)<\/template>/g)];
  for (const [, id, opts, head] of hosts) {
    const host = document.body.appendChild(document.createElement('div'));
    host.setAttribute('data-apk-table-host', id);
    host.setAttribute('data-apk-opts', opts);
    const tpl = host.appendChild(document.createElement('template'));
    tpl.setAttribute('data-apk-part', 'head');
    const tr = tpl.appendChild(document.createElement('tr'));
    for (const [, label] of head.matchAll(/<th[^>]*>([^<]*)<\/th>/g)) tr.appendChild(document.createElement('th')).textContent = label;
  }
  window.APKTable.scan(document.body);
  return { html, window, document, hosts };
}

for (const [file, expect] of [
  ['bridge.html', { 'nmos-bridge-elements': 'element-rows', 'nmos-bridge-traffic': 'bus-rows', 'nmos-bridge-unread': 'unread-rows', 'nmos-bridge-leaves': 'leaf-rows' }],
  ['crawler.html', { 'nmos-crawler-points': 'point-rows' }],
]) {
  test(`${file}: every table stands in as its APKTable, its rows' tbody keeping its id`, () => {
    const { html, window, document, hosts } = standIn(file);
    assert.deepStrictEqual(hosts.map((h) => h[1]), Object.keys(expect));
    for (const [id, bodyId] of Object.entries(expect)) {
      const t = window.APKTable.get(id);
      assert.ok(t, `${id} registers`);
      assert.strictEqual(t.el.querySelector('tbody').getAttribute('id'), bodyId);
      assert.ok(t.columns().length > 1, `${id} has its columns`);
    }
    assert.strictEqual(document.body.querySelectorAll('table').length, hosts.length);
    const page = html + [...html.matchAll(/<script src="(js\/[^"]+)"><\/script>/g)].map(m => fs.readFileSync(path.join(ROOT, m[1]), 'utf8')).join('\n');
    assert.doesNotMatch(page, /<table|createElement\(['"]table/);
    assert.ok(html.indexOf('<script src="js/') > 0, 'the page script is in js/');
    assert.ok(html.indexOf('vendor/apk-table/apk-table.js') < html.indexOf('<script src="js/'), 'loads before the page script');
  });
}
