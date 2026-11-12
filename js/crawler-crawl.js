// Part of the APK.audio project — http://APK.audio — made by Anthony Kuzub
// MIT Licence. Free, for everyone, for ever. Full text in LICENSE at the root.
"use strict";

/* ---------------------------------------------------------------- the bench

   THE PORTS COME FROM THE BENCH (2026-10-30, owner decision): DockTor's label
   list, relayed by WEB.OsApi at /api/os/endpoints and read by
   bench-endpoints.js — the ports the NMOS stack declares on its own container.
   The list below is the FALLBACK, used only when that relay does not answer
   (503: DockTor unreachable) or carries no NMOS rows; it was transcribed from
   `APK:PODS/Server:Discovery:NMOS/Docker/docker-compose.yml` publishes on loopback,
   including the four that carry no `/x-nmos/` at all — the WebSocket pair, the
   sandbox and the testing tool. They are seeded ANYWAY: "this port has no NMOS
   surface" is an answer to the question the crawler asks, and leaving them out
   would make the absence invisible rather than reported. */
const FALLBACK_SEED_PORTS = [3208, 3209, 3210, 3211, 3212, 3213, 3215, 3216, 3217, 3218, 10641, 5000, 5001];
let SEED_PORTS = FALLBACK_SEED_PORTS;
let BENCH_SOURCE = { source: 'fallback', detail: 'not asked yet' };

/* Ours, so it can be marked. The bridge publishes the DataBus as an IS-04 node;
   everything else on this bench is the specification's own furniture. */
let OURS_PORTS = new Set([3218]);                 // fallback; the bench's bridge row replaces it

/* Take the bench's own word for the ports, once, before the first crawl. */
function adoptBench(result) {
  BENCH_SOURCE = result;
  if (result.source !== 'docktor') return false;
  SEED_PORTS = result.bench.ports;
  if (result.bench.bridgeNode) OURS_PORTS = new Set([result.bench.bridgeNode]);
  return true;
}

/* The AMWA testing tool, and the bench addresses a RUNNER INSIDE IT can reach.
   Keyed by the tool's own api_key, which is what `hidden_tests` names. A key
   absent here is not an error — it is an API this bench does not stand up, and
   the endpoint row says exactly that rather than guessing a port. */
const TESTING_PORT = 5000;
const FACADE_PORT  = 5001;
const DUT = {
  'node':           { host: 'nmos-node',     port: 3212,  what: 'the mock node' },
  'query':          { host: 'nmos-registry', port: 3211,  what: 'the register, read back' },
  'registration':   { host: 'nmos-registry', port: 3210,  what: 'the register, written to' },
  'connection':     { host: 'nmos-node',     port: 3215,  what: 'IS-05 on the mock node' },
  'channelmapping': { host: 'nmos-node',     port: 3215,  what: 'IS-08, same port as IS-05' },
  'events':         { host: 'nmos-node',     port: 3216,  what: 'IS-07 on the mock node' },
  'system':         { host: 'nmos-registry', port: 10641, what: 'IS-09 on the registry' },
  'testquestion':   { host: 'nmos-testing',  port: 5001,  what: 'the Testing Façade — a person answers it' }
};
/* A second choice for `node`: our bridge is an IS-04 Node API too, and pointing
   IS-04-01 at it is the whole reason to have a crawler beside a test runner. */
const DUT_ALTERNATES = {
  'node': [
    { host: 'nmos-node',   port: 3212, what: 'the mock node' },
    { host: 'nmos-bridge', port: 3218, what: 'ours — the DataBus, published as NMOS' }
  ]
};

/* Which bucket a discovered collection lands in. The KEY IS THE PATH SEGMENT the
   API itself served, so an API that grows a collection this table does not know
   still gets a list — it is filed under its own name and drawn last. `self` is a
   Node API's own node resource, which is why it folds into `nodes`. */
const BUCKET = {
  self: 'nodes', nodes: 'nodes', devices: 'devices', sources: 'sources',
  flows: 'flows', senders: 'senders', receivers: 'receivers',
  subscriptions: 'subscriptions', global: 'systems'
};

/* How each list is drawn and in what order the rail lists them. The tint is
   carried into the card edge, the rail count and the vital tile, so one colour
   means one kind of resource everywhere on the page rather than per panel. */
const LISTS = [
  { key: 'nodes',         icon: '🖧',  name: 'Nodes',         tint: '#58a6ff', what: 'a host that registered itself' },
  { key: 'devices',       icon: '📦', name: 'Devices',       tint: '#a371f7', what: 'a logical thing on a node' },
  { key: 'senders',       icon: '📤', name: 'Senders',       tint: 'var(--good)', what: 'a thing that puts something out' },
  { key: 'receivers',     icon: '📥', name: 'Receivers',     tint: '#f0883e', what: 'a thing that takes something in' },
  { key: 'sources',       icon: '🎚️', name: 'Sources',       tint: '#39c5cf', what: 'where the essence comes from' },
  { key: 'flows',         icon: '🌊', name: 'Flows',          tint: '#db61a2', what: 'the essence itself, described' },
  { key: 'subscriptions', icon: '🔔', name: 'Subscriptions', tint: 'var(--warn)', what: 'a WebSocket a controller opened' },
  { key: 'systems',       icon: '🌐', name: 'System',        tint: '#7ee787', what: 'IS-09 global configuration' }
];

/* The two lists that are not buckets of resources, drawn with the same key. */
const META_LISTS = {
  ports: { icon: '🔌', tint: '#79c0ff' },
  tree:  { icon: '🌲', tint: '#ffa657' }
};

/* A collection this page has no card for still gets an icon where one is
   obvious — every entry below is an IS-08 document the mock node serves. An
   API that grows something not on this list keeps the question mark, which is
   the honest drawing of "served, and not understood here". */
const EXTRA_ICON = {
  activations: '⏱️', active: '▶️', caps: '🧩', channels: '🎚️',
  io: '🔀', parent: '🧬', properties: '🏷️', sourceid: '🆔',
  constraints: '📏', staged: '📝', single: '1️⃣', bulk: '📚'
};
const iconFor = (key) => {
  const known = LISTS.filter(l => l.key === key)[0];
  if (known) return known.icon;
  if (META_LISTS[key]) return META_LISTS[key].icon;
  return EXTRA_ICON[key] || '❓';
};
const tintFor = (key) => {
  const known = LISTS.filter(l => l.key === key)[0];
  if (known) return known.tint;
  return (META_LISTS[key] || {}).tint || '#8b949e';
};

/* One API, one mark. The name is the api_key the surface served itself as. */
const API_LOOK = {
  node:           { icon: '🖧',  tint: '#58a6ff' },
  query:          { icon: '🔍', tint: '#a371f7' },
  registration:   { icon: '📝', tint: 'var(--good)' },
  connection:     { icon: '🔗', tint: '#f0883e' },
  channelmapping: { icon: '🎛️', tint: '#39c5cf' },
  events:         { icon: '⚡', tint: 'var(--warn)' },
  system:         { icon: '🌐', tint: '#7ee787' }
};
const apiLook = (name) => API_LOOK[name] || { icon: '🧩', tint: '#8b949e' };

/* What a sender or a flow actually carries, and over what. Both come off the
   wire as `urn:x-nmos:format:audio`; the tail is what is drawn. */
const FORMAT_ICON = { audio: '🔊', video: '🎬', data: '🧾', mux: '🎞️' };
const TRANSPORT_ICON = { rtp: '📶', mqtt: '📡', websocket: '🔌', mxl: '🧵' };
const DIRECTION = {
  source:      { icon: '⬆️', cls: 'send' },
  destination: { icon: '⬇️', cls: 'recv' },
  undirected:  { icon: '↔️', cls: 'undir' }
};

const POLL_TIMEOUT_MS = 4000;
const PAGE_LIMIT = 100;
const PAGE_CEILING = 200;

/* ---------------------------------------------------------------- escaping */
/* Every label, id and description below came off the wire from a service that
   answered, and this page builds its DOM from template strings. Escaped at the
   point of insertion, without exception. */
const esc = (t) => String(t == null ? '' : t)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

const $ = (id) => document.getElementById(id);
const isUuidish = (s) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s);
const trimSlash = (s) => String(s).replace(/\/+$/, '');

/* v1.10 sorts after v1.9, which a string compare gets wrong. Nothing on this
   bench has a two-digit minor yet; getting it wrong later would silently collate
   an older version and report a smaller bench, so it is done numerically now. */
function newestVersion(versions) {
  const rank = (v) => {
    const m = /^v(\d+)\.(\d+)$/.exec(v);
    return m ? Number(m[1]) * 1000 + Number(m[2]) : -1;
  };
  return versions.slice().sort((a, b) => rank(b) - rank(a))[0] || '';
}

/* ------------------------------------------------------------- the crawl */

/* One read, and everything that happened during it. A test point is this record:
   nothing is thrown away, because a 404 on `/x-nmos/` is the finding that a port
   has no NMOS surface and a timeout is the finding that nothing is listening —
   two different facts that an exception would have flattened into one. */
const state = {
  running: false, abort: false, host: '', points: [], budget: 400,
  roots: [], buckets: {}, seen: new Map(), at: 0, deep: false, error: ''
};

async function touch(url, what, opaqueCheck) {
  if (state.points.length >= state.budget) { state.abort = true; }
  if (state.abort) return { ok: false, aborted: true, url, what };

  const point = {
    n: state.points.length + 1, url, what,
    status: 0, ms: 0, kind: '', yield: '', note: ''
  };
  state.points.push(point);
  paintProgress();

  const started = performance.now();
  const controller = new AbortController();
  const bell = setTimeout(() => controller.abort(), POLL_TIMEOUT_MS);
  try {
    const response = await fetch(url, { cache: 'no-store', signal: controller.signal });
    point.status = response.status;
    point.ms = Math.round(performance.now() - started);
    const type = response.headers.get('Content-Type') || '';
    if (!response.ok) {
      point.kind = 'refused';
      point.note = response.statusText || '';
      return { ok: false, url, what, status: response.status, point };
    }
    if (type.indexOf('json') === -1) {
      point.kind = 'not json';
      point.note = type.split(';')[0];
      return { ok: false, url, what, status: response.status, point };
    }
    const body = await response.json();
    return { ok: true, url, what, status: response.status, body,
             link: response.headers.get('Link') || '', point };
  }
  catch (err) {
    point.ms = Math.round(performance.now() - started);
    /* An aborted read and a refused connection are both "no answer" and they are
       kept apart: one is this page giving up after 4 s, the other is the kernel
       saying nothing is bound there. Reporting a timeout as a refusal would
       invent a fault on a slow bench. */
    point.kind = controller.signal.aborted ? 'timeout' : 'no answer';
    point.note = controller.signal.aborted ? `${POLL_TIMEOUT_MS} ms` : String(err && err.message || err);
    /* `Failed to fetch` is the browser saying one word for two different facts:
       nothing is bound there, and something answered but its CORS policy will
       not let this page read a byte. Those are not the same finding — the
       sandbox on :3208 is nginx, it is up, and it is unreadable by design — so
       the root probe asks a second time with `no-cors`. An opaque response that
       RESOLVES means something is listening; it says nothing about status, and
       it is never reported as healthy. */
    if (opaqueCheck && !controller.signal.aborted) {
      try {
        await fetch(url, { mode: 'no-cors', cache: 'no-store' });
        point.kind = 'answered · opaque';
        point.note = 'listening — CORS hides the body from this page';
      } catch (silent) { point.note = 'nothing answered at this address'; }
    }
    return { ok: false, url, what, error: point.note, opaque: point.kind === 'answered · opaque', point };
  }
  finally { clearTimeout(bell); }
}

/* One `rel` out of a Link header. An absent header is the END of a walk, not a
   failure — a same-origin proxy or an older registry would not send one, and
   nmos-cpp only exposes it cross-origin because it names Link in
   Access-Control-Expose-Headers. */
function linkRel(header, rel) {
  if (!header) return '';
  for (const part of String(header).split(',')) {
    if (part.indexOf(`rel="${rel}"`) === -1) continue;
    const open = part.indexOf('<'), close = part.indexOf('>');
    if (open !== -1 && close > open) return part.slice(open + 1, close);
  }
  return '';
}

/* A collection, walked to its end. `rel="prev"` is the traversal: the default
   paging.order=update returns newest-first, so prev walks toward older entries
   and next walks toward entries that have not been registered yet.
   Server:Discovery:NMOS/paging_audit.py asserts that at four page sizes. */
async function readCollection(url, what) {
  const rows = [];
  const walked = new Set();
  let next = `${url}?paging.limit=${PAGE_LIMIT}`;
  let pages = 0;
  let first = null;

  while (next && !walked.has(next) && pages < PAGE_CEILING && !state.abort) {
    walked.add(next);
    const answer = await touch(next, pages ? `${what} · page ${pages + 1}` : what);
    if (!first) first = answer;
    if (!answer.ok) break;
    pages += 1;
    const page = answer.body;
    if (!Array.isArray(page)) { first.body = page; break; }
    if (!page.length) break;
    page.forEach(row => rows.push(row));
    answer.point.yield = `${page.length} row${page.length === 1 ? '' : 's'}`;
    next = linkRel(answer.link, 'prev');
  }
  return { rows, pages, first };
}

/* THE WALK. Four levels, each one read rather than assumed:

     /x-nmos/                 -> ["node/"]                the APIs this port serves
     /x-nmos/node/            -> ["v1.0/", … "v1.3/"]     the versions it offers
     /x-nmos/node/v1.3/       -> ["self/","devices/", …]  the resources it holds
     /x-nmos/node/v1.3/senders  -> [ {…}, {…} ]           the resources themselves

   Only the newest version is entered for resources; the others are touched so
   the surface map is complete and marked `probe only`. */
async function crawl() {
  const host = ($('host').value || '127.0.0.1').trim();
  const ports = ($('ports').value || '').split(/[\s,]+/)
    .map(p => parseInt(p, 10)).filter(p => p > 0 && p < 65536);

  state.running = true; state.abort = false; state.host = host;
  state.points = []; state.roots = []; state.buckets = {}; state.seen = new Map();
  state.error = ''; state.at = Date.now();
  state.deep = $('deep').checked;
  state.budget = Math.max(20, parseInt($('budget').value, 10) || 400);
  $('crawl').disabled = true; $('stop').disabled = false;

  for (const port of ports) {
    if (state.abort) break;
    const base = `http://${host}:${port}`;
    const root = { port, base, ours: OURS_PORTS.has(port), apis: [], reached: false, why: '' };
    state.roots.push(root);

    const answer = await touch(`${base}/x-nmos/`, `port ${port} — is there an NMOS API here`, true);
    if (!answer.ok) {
      root.why = answer.point ? (answer.point.note || `HTTP ${answer.point.status}`) : 'not asked';
      root.opaque = !!answer.opaque;
      if (answer.point) answer.point.kind = answer.point.kind || 'no x-nmos';
      continue;
    }
    if (!Array.isArray(answer.body)) {
      root.why = 'answered, but not with an API list';
      answer.point.kind = 'not an index';
      continue;
    }
    root.reached = true;
    answer.point.kind = 'x-nmos root';
    answer.point.yield = answer.body.length ? answer.body.map(trimSlash).join(' ') : 'nothing';

    for (const entry of answer.body) {
      if (state.abort) break;
      const name = trimSlash(entry);
      const api = { name, base: `${base}/x-nmos/${name}`, versions: [], used: '', collections: [] };
      root.apis.push(api);

      const vAnswer = await touch(`${api.base}/`, `${name} — which versions`);
      if (!vAnswer.ok || !Array.isArray(vAnswer.body)) {
        api.why = vAnswer.ok ? 'no version list' : 'unreachable';
        continue;
      }
      api.versions = vAnswer.body.map(trimSlash);
      vAnswer.point.kind = 'version list';
      vAnswer.point.yield = api.versions.join(' ') || 'nothing';
      api.used = newestVersion(api.versions);

      for (const version of api.versions) {
        if (state.abort) break;
        const collate = version === api.used;
        const vIndex = await touch(`${api.base}/${version}/`,
          `${name} ${version} — what it holds${collate ? '' : ' (probe only)'}`);
        if (!vIndex.ok || !Array.isArray(vIndex.body)) continue;
        vIndex.point.kind = collate ? 'resource index' : 'resource index · probe only';
        vIndex.point.yield = vIndex.body.map(trimSlash).join(' ') || 'nothing';
        if (!collate) continue;

        for (const item of vIndex.body) {
          if (state.abort) break;
          await enter(root, api, version, trimSlash(item), `${api.base}/${version}/${trimSlash(item)}`);
        }
      }
    }
  }

  join();
  state.running = false;
  $('crawl').disabled = false; $('stop').disabled = true;
  paint();
}

/* One entry in a version index. Three shapes come back and they are told apart
   by what is IN the array, never by its name:

     an array of objects        a collection — collated
     an array of "<uuid>/"      an id index (IS-05 single/senders) — counted, and
                                entered only when `deep` is ticked
     an array of "word/"        a sub-index (IS-05 single, bulk) — walked
     a bare object              one resource (node self, IS-09 global) — collated */
async function enter(root, api, version, name, url, depth) {
  depth = depth || 0;
  if (depth > 3 || state.abort) return;

  const answer = await readCollection(url, `${api.name} ${version} ${name}`);
  const point = answer.first && answer.first.point;
  if (!answer.first || !answer.first.ok) return;

  const body = Array.isArray(answer.rows) && answer.rows.length ? answer.rows : answer.first.body;

  if (!Array.isArray(body)) {
    if (point) { point.kind = 'resource'; point.yield = '1'; }
    collect(root, api, version, name, [body]);
    return;
  }
  if (!body.length) {
    if (point) { point.kind = 'collection'; point.yield = '0 — empty'; }
    collect(root, api, version, name, []);
    return;
  }
  if (typeof body[0] === 'object') {
    if (point) { point.kind = 'collection'; point.yield = `${body.length}`; }
    collect(root, api, version, name, body);
    return;
  }

  /* Strings. Either an index of named folders, or an index of ids. */
  const items = body.map(trimSlash);
  const ids = items.filter(isUuidish);
  if (ids.length === items.length) {
    if (point) {
      point.kind = state.deep ? 'id index' : 'id index · counted, not entered';
      point.yield = `${items.length} id${items.length === 1 ? '' : 's'}`;
    }
    api.collections.push({ name, kind: 'ids', count: items.length, url });
    if (!state.deep) return;
    for (const id of ids) {
      if (state.abort) break;
      await enter(root, api, version, `${name}/${id}`, `${url}/${id}`, depth + 1);
    }
    return;
  }

  if (point) { point.kind = 'sub-index'; point.yield = items.join(' '); }
  for (const item of items) {
    if (state.abort) break;
    await enter(root, api, version, `${name}/${item}`, `${url}/${item}`, depth + 1);
  }
}

/* COLLATION — the one place. A resource is filed under its bucket ONCE and
   carries the list of places it was seen, so a sender the bridge serves on :3218
   and the registry serves back on :3211 is one row with two sightings rather
   than two rows that look like two senders. Identity is the resource `id`,
   which IS-04 makes stable across the registration round trip; anything with no
   id is filed under its URL, because dropping it would be a silent loss. */
function collect(root, api, version, name, rows) {
  const leaf = String(name).split('/').pop();
  const bucket = BUCKET[leaf] || leaf;
  if (!state.buckets[bucket]) state.buckets[bucket] = [];
  const where = { port: root.port, api: api.name, version, path: name, ours: root.ours };

  api.collections.push({ name, kind: 'rows', count: rows.length, bucket });

  rows.forEach(row => {
    if (!row || typeof row !== 'object') return;
    const id = row.id || `${root.port}:${name}`;
    const key = `${bucket}/${id}`;
    const already = state.seen.get(key);
    if (already) { already.where.push(where); return; }
    const record = { id, row, bucket, where: [where] };
    state.seen.set(key, record);
    state.buckets[bucket].push(record);
  });
}

/* THE JOIN. The child's pointer wins and the parent's array is folded in after,
   for the reason APK:OS/Registry/nmos-read/nmos-read.js sets out: IS-04 states
   the hierarchy twice and on this bench the two disagree — the bridge registers
   every Device with empty `senders`/`receivers` arrays and then registers the
   Senders pointing back at it. A controller that trusts the array sees devices
   with nothing on them while 42 senders sit there naming those exact devices. */
function join() {
  const byId = new Map();
  Object.keys(state.buckets).forEach(bucket => {
    state.buckets[bucket].forEach(rec => byId.set(rec.id, rec));
  });
  state.byId = byId;

  const group = (bucket, parentKey, declaredFrom, declaredKey) => {
    const out = new Map();
    const add = (parent, rec) => {
      if (!parent) return;
      if (!out.has(parent)) out.set(parent, []);
      const list = out.get(parent);
      if (!list.some(x => x.id === rec.id)) list.push(rec);
    };
    (state.buckets[bucket] || []).forEach(rec => add(rec.row[parentKey], rec));
    (state.buckets[declaredFrom] || []).forEach(parent => {
      (parent.row[declaredKey] || []).forEach(id => {
        const hit = byId.get(id);
        if (hit && hit.bucket === bucket) add(parent.id, hit);
      });
    });
    return out;
  };

  state.devicesOf   = group('devices', 'node_id', 'nodes', 'devices');
  state.sendersOf   = group('senders', 'device_id', 'devices', 'senders');
  state.receiversOf = group('receivers', 'device_id', 'devices', 'receivers');
  state.sourcesOf   = group('sources', 'device_id', 'devices', 'sources');
  state.flowsOf     = group('flows', 'device_id', 'devices', 'flows');

  /* A device whose node was never seen is an ORPHAN, kept and labelled rather
     than dropped: the registry collects a node's resources with the node, so an
     orphan is evidence of a sweep in progress or of a node that registered its
     children before itself. Dropping it would hide the very thing it proves. */
  const nodeIds = new Set((state.buckets.nodes || []).map(r => r.id));
  state.orphans = new Set((state.buckets.devices || [])
    .filter(d => d.row.node_id && !nodeIds.has(d.row.node_id))
    .map(d => d.id));

  /* ------------------------------------------------------------- the wires

     An ACTIVE subscription is the only wire IS-04 knows about, and it is stated
     TWICE: `receiver.subscription.sender_id` and `sender.subscription.receiver_id`
     are the same fact from the two ends, and they are free to disagree exactly
     as the Device `senders` array disagrees with the Sender `device_id` above.

     nmos-read.js reads one port and resolves this by taking either. This page
     collates across thirteen, so it DECIDES rather than inherits: the wire
     exists if either end says so, and `by` records which end did. A wire only
     one end asserts is drawn as such — it is a weaker statement than one both
     ends make, and flattening the two would throw away the only evidence.

     A DASH IS NOT A ZERO, and this is the easiest place in the page to break
     it. Three states, not two:
        unread  the resource carries no `subscription` key — never read
        idle    read, and names nobody — nothing is patched
        naming  read, and names the other end — a wire
     "nothing is patched" and "nothing was read" are the same empty panel and
     only one of them is a statement about the bench. */
  const wires = new Map();
  const census = { receivers: { unread: 0, idle: 0, naming: 0 },
                   senders:   { unread: 0, idle: 0, naming: 0 } };

  const claim = (senderId, receiverId, active, side, ports) => {
    if (!senderId || !receiverId) return;
    const key = `${senderId}>${receiverId}`;
    if (!wires.has(key)) {
      wires.set(key, { senderId, receiverId, active: false,
                       by: new Set(), ports: new Set() });
    }
    const w = wires.get(key);
    if (active) w.active = true;
    w.by.add(side);
    (ports || []).forEach(p => w.ports.add(p));
  };

  const readSubs = (bucket, pointer, side) => {
    (state.buckets[bucket] || []).forEach(rec => {
      const c = census[bucket];
      const sub = rec.row.subscription;
      /* Absent OR null: the registry did not tell us. `'subscription' in row`
         is the test, not truthiness — `{}` is a read that said nothing. */
      if (!('subscription' in rec.row) || sub == null) { c.unread++; return; }
      const other = sub[pointer];
      if (!other) { c.idle++; return; }
      c.naming++;
      const ports = rec.where.map(w => w.port);
      if (side === 'receiver') claim(other, rec.id, sub.active, side, ports);
      else claim(rec.id, other, sub.active, side, ports);
    });
  };
  readSubs('receivers', 'sender_id', 'receiver');
  readSubs('senders', 'receiver_id', 'sender');

  state.wires = [...wires.values()];
  state.wireCensus = census;
  state.wiresOfSender = new Map();
  state.wiresOfReceiver = new Map();
  state.wires.forEach(w => {
    if (!state.wiresOfSender.has(w.senderId)) state.wiresOfSender.set(w.senderId, []);
    if (!state.wiresOfReceiver.has(w.receiverId)) state.wiresOfReceiver.set(w.receiverId, []);
    state.wiresOfSender.get(w.senderId).push(w);
    state.wiresOfReceiver.get(w.receiverId).push(w);
  });
}

