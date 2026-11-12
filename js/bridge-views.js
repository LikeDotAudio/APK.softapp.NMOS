// Part of the APK.audio project — http://APK.audio — made by Anthony Kuzub
// MIT Licence. Free, for everyone, for ever. Full text in LICENSE at the root.
"use strict";
/* --------------------------------------------------------------- elements */

let elementFilter = 'all';

const FILTERS = [
  ['all',       'All'],
  ['live',      'Seen live'],
  ['declared',  'Declared only'],
  ['inferred',  'Direction inferred'],
  ['unheld',    'Not in the registry']
];

function drawElementFilters() {
  document.getElementById('element-filters').innerHTML = FILTERS.map(([id, label]) =>
    `<button data-filter="${id}" class="${elementFilter === id ? 'active' : ''}">${esc(label)}</button>`
  ).join('');
  document.querySelectorAll('#element-filters button').forEach(button => {
    button.onclick = () => { elementFilter = button.dataset.filter; drawElements(); drawElementFilters(); };
  });
}

/* The endpoint claim, per element. Read off the sender and the receiver rather
   than off the device: `endpoint-basis` differs between the two on purpose — a
   probe that has only ever emitted is `observed` outbound and `declared`
   inbound, which is the true statement about each. */
function endpointClaims(key) {
  const find = (name) => (state.node[name] || []).find(
    r => first(r.tags, 'apk.audio/element-key') === key);
  const sender = find('senders');
  const receiver = find('receivers');
  return {
    sender: sender ? first(sender.tags, 'apk.audio/endpoint-basis') : null,
    receiver: receiver ? first(receiver.tags, 'apk.audio/endpoint-basis') : null
  };
}

function claimBadge(word) {
  if (!word) return '<span class="badge">absent</span>';
  return word === 'observed'
    ? '<span class="badge good">observed</span>'
    : '<span class="badge warn">declared</span>';
}

function drawElements() {
  const body = document.getElementById('element-rows');
  const devices = state.node.devices;
  if (!Array.isArray(devices)) {
    body.innerHTML = `<tr><td colspan="9" class="empty">
      <span class="s-down">${HOST}:${NODE_PORT} was not read.</span> Nothing is listed, and that is
      not an empty bridge &mdash; no answer was obtained, so nothing can be said about what it
      publishes.</td></tr>`;
    return;
  }
  const held = registryHeld();

  const rows = devices.map(device => {
    const tags = device.tags || {};
    const key = first(tags, 'apk.audio/element-key');
    const origin = first(tags, 'apk.audio/origin');
    const direction = first(tags, 'apk.audio/direction');
    const basis = first(tags, 'apk.audio/direction-basis');
    const evidence = first(tags, 'apk.audio/evidence');
    const topics = all(tags, 'apk.audio/bus-topic');
    const claims = endpointClaims(key);
    const inRegistry = held ? held.has(device.id) : null;
    const live = evidence === 'status';

    return { device, key, origin, direction, basis, evidence, topics, claims, inRegistry, live };
  }).filter(row => {
    switch (elementFilter) {
      case 'live': return row.live;
      case 'declared': return !row.live;
      case 'inferred': return row.basis === 'inferred';
      case 'unheld': return row.inRegistry === false;
      default: return true;
    }
  });

  if (!rows.length) {
    body.innerHTML = `<tr><td colspan="9" class="empty">No element matches this filter.
      ${devices.length} device${devices.length === 1 ? ' is' : 's are'} published.</td></tr>`;
    return;
  }

  body.innerHTML = rows.map(row => `
    <tr>
      <td><i class="dot ${row.live ? 'live' : 'declared'}"></i></td>
      <td>
        <a href="${esc(`${nodeBase()}/devices/${row.device.id}`)}" target="_blank" rel="noopener"
           style="color:var(--white);font-weight:600;text-decoration:none">${esc(row.device.label)}</a>
        <span class="topic">${esc(row.device.description || '')}</span>
      </td>
      <td class="mono">${esc(row.origin || '—')}</td>
      <td>${esc(row.direction || '—')}</td>
      <td>${row.basis === 'inferred'
            ? '<span class="badge warn">inferred</span>'
            : `<span class="badge good">${esc(row.basis || '—')}</span>`}</td>
      <td class="${row.live ? 's-live' : 's-declared'}">${esc(row.evidence || '—')}</td>
      <td>out ${claimBadge(row.claims.sender)}<br>in&nbsp; ${claimBadge(row.claims.receiver)}</td>
      <td class="${row.inRegistry === null ? 's-unknown' : row.inRegistry ? 's-ok' : 's-offline'}">${
        row.inRegistry === null ? 'not read' : row.inRegistry ? 'held' : 'ABSENT'}</td>
      <td>${row.topics.length
            ? row.topics.map(t => `<span class="topic">${esc(t)}</span>`).join('')
            : '<span class="topic">—</span>'}</td>
    </tr>`).join('');
}

/* -------------------------------------------------------------- the bus view */

function drawBusView() {
  const host = document.getElementById('bus-state');
  if (bus.status !== 'open') {
    const why = {
      idle: 'The client has not been started yet.',
      loading: 'Fetching the vendored MQTT client.',
      connecting: `Connecting to <code>${esc(bus.url)}</code>.`,
      closed: 'The connection dropped and the client is retrying.',
      error: 'The connection failed.',
      nolib: 'No vendored MQTT client could be loaded from this page.'
    }[bus.status] || 'Not connected.';
    host.innerHTML = `
      <div class="down-panel ${bus.status === 'error' || bus.status === 'nolib' ? '' : 'warn'}">
        <strong>This tab is not reading the bus.</strong>
        <p>${why} ${bus.detail ? esc(bus.detail) : ''}</p>
        <p>The bridge&rsquo;s own connection is a different one and is not measured from here &mdash;
           what the Node API publishes is the evidence that it is reading the bus. The table below
           is this browser&rsquo;s subscription and nothing else.</p>
        <pre>docker compose -f 'APK:PODS/Server:Broker:MQTT/Docker/docker-compose.yml' up -d</pre>
      </div>`;
  } else {
    host.innerHTML = `
      <div class="box" style="padding:12px 14px;margin-bottom:14px">
        <strong style="color:var(--good)">Subscribed to <code>${esc(bus.url)}</code></strong>
        <div class="box-what" style="padding:6px 0 0">
          ${bus.topics.size} topic${bus.topics.size === 1 ? '' : 's'} seen since this tab connected.
          ${bus.capped ? `<span class="s-declared">The ${MAX_TOPICS}-topic cap was reached — this
            table is a sample, not the whole bus.</span>` : ''}
        </div>
      </div>`;
  }

  const published = publishedKeys();
  const rows = [...bus.topics.entries()]
    .map(([topic, seen]) => ({ topic, seen, meaning: topicMeaning(topic) }))
    .sort((a, b) => b.seen.last - a.seen.last);

  const body = document.getElementById('bus-rows');
  if (!rows.length) {
    body.innerHTML = `<tr><td colspan="8" class="empty">${
      bus.status === 'open'
        ? 'Subscribed, and nothing has arrived yet. Every message on these two roots is retained, so a quiet bus with things on it delivers on connect — this really is silence.'
        : 'Nothing was read.'}</td></tr>`;
    return;
  }

  body.innerHTML = rows.map(({ topic, seen, meaning }) => {
    const key = meaning && meaning.key;
    const isPublished = (key && published) ? published.has(key) : null;
    const age = Math.max(0, Math.round((Date.now() - seen.last) / 1000));
    return `
      <tr>
        <td><i class="dot ${key ? (isPublished ? 'ok' : 'declared') : ''}"></i></td>
        <td class="mono">${esc(topic)}${seen.empty
          ? ' <span class="badge warn">cleared</span>' : ''}</td>
        <td class="mono">${key ? esc(key) : `<span class="moot">${meaning ? 'no element' : 'catalog not read'}</span>`}</td>
        <td class="mono">${meaning && meaning.leaf ? esc(meaning.leaf) : '—'}</td>
        <td class="${meaning && !meaning.leaf ? 'moot' : ''}">${meaning ? esc(meaning.says) : '—'}</td>
        <td class="mono">${seen.count}</td>
        <td class="mono">${age}s ago</td>
        <td class="${isPublished === null ? 's-unknown' : isPublished ? 's-ok' : 's-offline'}">${
          isPublished === null ? 'not read' : isPublished ? 'yes' : 'no'}</td>
      </tr>`;
  }).join('');
}

function drawStatic() {
  document.getElementById('unread-rows').innerHTML = UNREAD.map(([family, why]) => `
    <tr><td class="mono">${esc(family)}</td><td>${esc(why)}</td></tr>`).join('');
}

/* The leaf vocabulary, as the bridge reports it for the leaves it has seen. */
function drawLeaves() {
  const body = document.getElementById('leaf-rows');
  if (!catalogOk()) {
    body.innerHTML = '<tr><td colspan="4" class="empty">The bridge&rsquo;s /x-catalog was not read.</td></tr>';
    return;
  }
  body.innerHTML = (state.catalog.leaves || []).map(({ leaf, direction, evidence }) => `
    <tr>
      <td class="mono">${esc(leaf === '*' ? 'anything else' : leaf)}</td>
      <td>${esc(direction)}</td>
      <td class="${evidence === 'status' ? 's-live' : evidence === 'config' ? 's-declared' : 'moot'}">${esc(evidence)}</td>
      <td>${esc(LEAF_NOTES[leaf] || '')}</td>
    </tr>`).join('');
}

/* ------------------------------------------------------------- the context */
/* Three different faults, three different panels. A reader must not have to
   guess which one they are looking at. */
function drawContext() {
  const host = document.getElementById('context');

  if (location.protocol === 'https:') {
    host.innerHTML = `
      <div class="down-panel">
        <strong>This page is served over HTTPS, and every address here is plain HTTP or ws:// on
          the bench.</strong>
        <p>The browser blocks those reads as mixed content before they reach the network, so every
           lamp below will say <em>no answer</em> whatever the bridge is doing. That is a fact about
           this page&rsquo;s origin, not about the service.</p>
        <p>Open it from the local portal instead &mdash; the shell on <code>127.0.0.1:8080</code> or
           a checkout&rsquo;s <code>server.py</code>.</p>
      </div>`;
    return;
  }

  if (state.selfState === 'ok') { host.innerHTML = ''; return; }
  if (state.selfState === 'unknown') { host.innerHTML = ''; return; }

  host.innerHTML = `
    <div class="down-panel">
      <strong>The bridge did not answer on <code>${HOST}:${NODE_PORT}</code>.</strong>
      <p>Its Node API is the only read that says what it is publishing, so nothing below is a
         statement about the bus &mdash; it is the absence of one.</p>
      <pre>docker compose -f 'APK:PODS/Server:Discovery:NMOS/Docker/docker-compose.yml' up -d --build
docker logs APK-NMOS-Bridge --tail 80</pre>
      <p><code>--build</code>, every time: nothing in that stack is bind-mounted, so a config edit
         does not reach a running container until the image is rebuilt.</p>
      <p>A bridge that is up and cannot reach the broker looks exactly like this from the outside
         only in its counts &mdash; it answers <code>/self</code> and serves an empty device list.
         <code>Connection refused (os error 111)</code> in those logs is the broker address, not
         the registry.</p>
    </div>`;
}

function drawStamp() {
  const parts = [];
  const devices = state.node.devices;
  parts.push(Array.isArray(devices) ? `${devices.length} published` : 'bridge unread');
  const held = registryHeld();
  parts.push(held ? `${held.size} registered` : 'registry unread');
  parts.push(bus.status === 'open' ? `${bus.topics.size} topics` : 'bus unread');
  parts.push(benchSay());
  document.getElementById('stamp').textContent =
    `${parts.join(' · ')} · ${new Date().toLocaleTimeString()}`;
}

function draw() {
  drawContext();
  drawBus();
  drawCatalog();
  drawNode();
  drawRegistry();
  drawArrows();
  drawGaps();
  drawElements();
  drawBusView();
  drawLeaves();
  drawStamp();
}

/* ------------------------------------------------------------------ shell */

/* The view is in the address, so a window opened at `#/elements` opens on the
   elements — the same arrangement the Scanalyzer displays use. */
const VIEWS = ['bridge', 'elements', 'bus'];

function showView(name) {
  const view = VIEWS.includes(name) ? name : 'bridge';
  VIEWS.forEach(id => {
    document.getElementById(`view-${id}`).classList.toggle('active', id === view);
  });
  document.querySelectorAll('.views button').forEach(button => {
    button.classList.toggle('active', button.dataset.view === view);
  });
}

function viewFromHash() {
  return String(location.hash || '').replace(/^#\/?/, '');
}

document.querySelectorAll('.views button').forEach(button => {
  button.onclick = () => { location.hash = `#/${button.dataset.view}`; };
});
window.addEventListener('hashchange', () => showView(viewFromHash()));

let benchAsked = false;
async function cycle() {
  if (!benchAsked) {
    benchAsked = true;
    adoptBench(window.NmosBench ? await window.NmosBench.load()
      : { source: 'fallback', detail: 'bench-endpoints.js did not load' });
  }
  await readAll();
  syncSubscriptions();
  draw();
}

document.getElementById('refresh').onclick = cycle;

showView(viewFromHash());
drawStatic();
drawElementFilters();
draw();
cycle();
connectBus();
setInterval(() => { if (document.getElementById('live').checked) cycle(); }, POLL_MS);
/* The ? help (F1): what the bridge view reads and lets you do. */
if (window.APKSoftapp) APKSoftapp.describe({
  name: 'NMOS Bridge',
  does: 'Draws APK-NMOS-Bridge end to end: the DataBus it reads, its catalog, the Node API it serves and the registry it registers into, with the two gaps named.',
  inputs: [
    { name: 'Port list', from: '/api/os/endpoints (DockTor, via WEB.OsApi); fallback ports when it does not answer', kind: 'http' },
    { name: "The bridge's catalog", from: `http://${HOST}:<node>/x-catalog`, kind: 'http' },
    { name: 'Node API', from: `http://${HOST}:<node>/x-nmos/node/… (self, devices, senders, …)`, kind: 'http' },
    { name: 'Registry', from: `http://${HOST}:<query>/x-nmos/query/… and the registration API`, kind: 'http' },
    { name: 'Bus traffic', from: "this browser's own subscription to the filters the bridge's /x-catalog lists", kind: 'bus' },
  ],
  outputs: [
    { name: 'Bridge / Elements / Bus views', to: 'drawn on this page; it publishes nothing and registers nothing', kind: 'page' },
  ],
  controls: [
    { name: 'Bridge / Elements / Bus', how: 'switch view (also #/elements, #/bus in the address)' },
    { name: 'Refresh', how: 'read every link of the chain again now' },
    { name: 'live', how: `re-read every ${POLL_MS / 1000} s while ticked` },
  ],
  problems: ['fetch_failed', 'device_unreachable', 'bad_json', 'plugin_down', 'bus_missing'],
});
