// Part of the APK.audio project — http://APK.audio — made by Anthony Kuzub
// MIT Licence. Free, for everyone, for ever. Full text in LICENSE at the root.
"use strict";

/* ==========================================================================
   ADDRESSES

   Two of the three are loopback and one is not, and the difference is not a
   style choice. Every port Server:Discovery:NMOS publishes is bound to
   127.0.0.1 on purpose; the BROKER is Storage-Broker in the sibling MQTT stack,
   published on every interface, so the websocket address is the host this page
   was served from — the same answer comMQTT/connectionPool.js gives.
   ====================================================================== */

const HOST = '127.0.0.1';
/* THE PORTS ARE THE BENCH'S (2026-10-30, owner decision): read once from
   DockTor's label list via WEB.OsApi `/api/os/endpoints` (bench-endpoints.js)
   — the bridge's Node API row, the Query and Registration rows NMOS-Dev
   declares. The numbers below are the FALLBACK for a 503 (DockTor
   unreachable) or a list with no NMOS rows, and the page says which it used. */
const FALLBACK_PORTS = { node: 3218, query: 3211, registration: 3210 };   // bridge/config.ini, NMOS compose
let NODE_PORT = FALLBACK_PORTS.node;
let REGISTRY_QUERY = FALLBACK_PORTS.query;
let REGISTRY_REGISTRATION = FALLBACK_PORTS.registration;
let BENCH_SOURCE = { source: 'fallback', detail: 'not asked yet' };

/* Which port list the page is drawing from, said every time. */
function benchSay() {
  return BENCH_SOURCE.source === 'docktor' ? 'ports from DockTor'
    : `ports: fallback (${BENCH_SOURCE.detail || 'no answer'})`;
}

function adoptBench(result) {
  BENCH_SOURCE = result;
  if (result.source !== 'docktor') return false;
  const b = result.bench;
  NODE_PORT = b.bridgeNode || FALLBACK_PORTS.node;
  REGISTRY_QUERY = b.query || FALLBACK_PORTS.query;
  REGISTRY_REGISTRATION = b.registration || FALLBACK_PORTS.registration;
  return true;
}
/* The IS-04 version is the BRIDGE's, read off /x-catalog `api_version` once it
   answers; 'v1.3' is only the fallback for a bridge that has not (nmos.rs). */
const API_VERSION_FALLBACK = 'v1.3';
const apiVersion = () => (state.catalog && state.catalog.api_version) || API_VERSION_FALLBACK;
const nodeBase = () => `http://${HOST}:${NODE_PORT}/x-nmos/node/${apiVersion()}`;
const queryBase = () => `http://${HOST}:${REGISTRY_QUERY}/x-nmos/query/${apiVersion()}`;
const POLL_MS = 5000;
const catalogUrl = () => `http://${HOST}:${NODE_PORT}/x-catalog`;
const CATALOG_SCHEMA = 'apk.audio/nmos-bridge-catalog@1';   // bridge/src/catalog.rs DECISIONS_SCHEMA

/* An upper bound on what this page will remember. A bare-metal telemetry burst
   is unbounded and a tab that holds every topic it ever saw is a leak dressed
   as a feature; the counter below the table says when the cap was reached, so a
   truncated view never renders as a complete one. */
const MAX_TOPICS = 1500;

/* The twelve families the bridge does not read. Transcribed from the module
   header of bridge/src/element.rs together with contracts/src/topics/tree.ts —
   there is no API that reports a subscription decision, and a page that guessed
   this list would be describing a policy nobody wrote. */
const UNREAD = [
  ['APK.audio/System/Protocols/{proto}/{...path} — except Device/…, read only through its presence_topic link', 'An AGENT — software this repository runs. Registering one would put apk:audio:mqtt in a plant controller’s device list beside a real oscilloscope.'],
  ['APK.audio/System/Agents/{agent}', 'Liveness about that same software, not a thing on the bench.'],
  ['APK.audio/System/Config/{agent}', 'An agent’s own settings. Same reason.'],
  ['APK.audio/Gui/{...panelPath}/{field}', 'A DRAWING of a thing, which is not the thing. capturePoint’s own note in tree.ts already separates the two.'],
  ['APK.audio/Komand/cmd · state · monitor', 'Instrument verbs in flight. The instrument is already an element by another road; the verb is traffic, not a device.'],
  ['APK.audio/System/CapturePoints/{category}/{key}/{terminal}', 'A terminal on an element, below the granularity NMOS registers.'],
  ['APK.audio/System/Captures/{kind}/{capture}', 'A measurement that was taken, not a thing that takes it.'],
  ['APK.audio/System/DataMigration/{source}/{key}', 'Rows moving between stores.'],
  ['APK.audio/System/RepositoryManager/{...path}', 'This repository, talking about itself.'],
  ['APK.audio/System/FileBrowser/{key} · Counters/{agent} · Log/{source}/{level}', 'Housekeeping about the software.'],
  ['APK.audio/Audio/WebRTC/{room}/{role} · MIDI/{device}/{channel}/{control}', 'Live media sessions. A session is not a registrable device.'],
  ['APK.audio/Time/Mark · Tests/{suite}/{...path}', 'One clock tick and one test run. Neither is a box.']
];

/* WHY each leaf means what it means — prose for a reader, keyed by leaf. The
   MEANING itself (direction, evidence) is the bridge's, read off /x-catalog
   `leaves[]`; a leaf the bridge reports that has no note here still renders. */
const LEAF_NOTES = {
  status: 'The element emitting. Proof it is running.',
  telemetry: 'The element emitting, at rate. Same proof.',
  command: 'The element being addressed. A widget wrote it, so it proves nothing about whether anything is listening.',
  control: 'Same.',
  enable: 'A sticky setpoint written by a widget. It proves a panel exists, not that the element is alive.',
  config: 'A declaration and nothing more. Declared is not alive.',
  '*': 'Traffic about the element, so the element exists. Evidence of nothing else. The segment is still stripped.'
};

/* --------------------------------------------------------------- escaping */
/* Every label, topic and version below came off the wire — from a broker any
   agent on the bench can publish to, and from a registry any node can register
   into. It is remote text in a page that builds its DOM from template strings,
   so it is escaped at the point of insertion without exception. */
const esc = (text) => String(text == null ? '' : text)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

const first = (tags, key) => {
  const value = tags && tags[key];
  return Array.isArray(value) ? (value[0] == null ? '' : String(value[0])) : '';
};
const all = (tags, key) => {
  const value = tags && tags[key];
  return Array.isArray(value) ? value.map(String) : [];
};

/* ================================================= the bridge's decisions

   Everything below READS /x-catalog; nothing re-derives a rule. Null whenever
   the catalog was not read, which is never the same as an empty catalog.
   ====================================================================== */
const catalogOk = () => !!(state.catalog && state.catalog.schema === CATALOG_SCHEMA);

/* topic -> { key, origin } for every topic an element the bridge holds stands on. */
function catalogTopics() {
  if (!catalogOk()) return null;
  const index = new Map();
  (state.catalog.elements || []).forEach(e => (e.topics || []).forEach(t => index.set(t, e)));
  return index;
}

/* presence topic -> the join's verdict on it. */
function catalogVerdicts() {
  if (!catalogOk()) return null;
  return new Map((state.catalog.discovery || []).map(d => [d.presence_topic, d]));
}

function leafRule(leaf) {
  if (!catalogOk()) return null;
  const rules = state.catalog.leaves || [];
  return rules.find(r => r.leaf === leaf) || rules.find(r => r.leaf === '*') || null;
}

/* What the bridge says about one topic this tab saw: the element it folded it
   into (and the leaf's meaning), or the join's verdict, or nothing. */
function topicMeaning(topic) {
  const index = catalogTopics();
  const verdicts = catalogVerdicts();
  if (!index || !verdicts) return null;
  const verdict = verdicts.get(topic);
  if (verdict) {
    return { key: verdict.registerable ? (index.get(topic) || {}).key || '' : '', leaf: '',
      says: verdict.registerable
        ? `joined — ${verdict.what || 'identified'}, ${verdict.online ? 'online' : 'offline'}`
        : verdict.verdict };
  }
  const element = index.get(topic);
  if (!element) return { key: '', leaf: '', says: 'the bridge holds no element on this topic' };
  if (element.origin === 'discovery') return { key: element.key, leaf: '', says: 'joined identity' };
  const leaf = topic.slice(topic.lastIndexOf('/') + 1);
  const rule = leafRule(leaf);
  return { key: element.key, leaf, says: rule ? rule.direction : '—' };
}

/* ============================================================ read the wire */

/* One read, four outcomes kept apart. A CORS rejection and a dead port throw
   the same TypeError, so the no-cors retry is what tells "answered but not
   readable" from "nothing there" — the same probe crawler.html uses, and for the
   same reason: a listening socket is not a working API. */
async function probeJson(url) {
  try {
    const response = await fetch(url, { cache: 'no-store' });
    if (!response.ok) return { state: 'error', detail: `HTTP ${response.status}` };
    return { state: 'ok', body: await response.json() };
  } catch (err) {
    try {
      await fetch(url, { mode: 'no-cors', cache: 'no-store' });
      return { state: 'partial', detail: 'answered, body not readable' };
    } catch (err2) {
      return { state: 'down', detail: String((err2 && err2.message) || err2) };
    }
  }
}

/* ------------------------------------------------------------------- state */

const state = {
  self: null,            // the bridge's /self document, or null
  selfState: 'unknown',
  node: {},              // collection name -> array, only where the read worked
  nodeState: 'unknown',
  registryNodes: null,   // array, or null when nothing was read
  registryDevices: null,
  registryState: 'unknown',
  registryRegistrationState: 'unknown',
  catalog: null,         // the bridge's /x-catalog document, or null
  catalogState: 'unknown'
};

/* The bus, held separately: it arrives by push and survives a poll cycle. */
const bus = {
  status: 'idle',        // idle | loading | connecting | open | closed | error | nolib
  detail: '',
  url: '',
  topics: new Map(),     // topic -> { count, last }
  capped: false,
  identityMessages: 0,   // messages on the bridge's identity filter (…/Device/#)
  link: null,            // the APKBus link
  subscribed: new Map()  // filter -> unsubscribe()
};

async function readAll() {
  const jobs = [];

  /* The catalog FIRST: it names the IS-04 version every read below uses. */
  const catalogRead = await probeJson(catalogUrl());
  state.catalogState = catalogRead.state;
  state.catalog = catalogRead.state === 'ok' ? catalogRead.body : null;

  jobs.push(probeJson(`${nodeBase()}/self`).then(result => {
    state.selfState = result.state;
    state.self = result.state === 'ok' ? result.body : null;
  }));

  /* THE FIVE COLLECTIONS ARE READ SEPARATELY AND KEPT SEPARATELY. A partial
     read is not folded into a total: if `senders` answers and `receivers` does
     not, the page shows one count and one dash, because averaging them into a
     number is how a half-read bridge renders as a healthy one. */
  ['devices', 'sources', 'flows', 'senders', 'receivers'].forEach(name => {
    jobs.push(probeJson(`${nodeBase()}/${name}`).then(result => {
      if (result.state === 'ok' && Array.isArray(result.body)) {
        state.node[name] = result.body;
      } else {
        delete state.node[name];
      }
      if (name === 'devices') state.nodeState = result.state;
    }));
  });

  jobs.push(probeJson(`${queryBase()}/nodes`).then(result => {
    state.registryState = result.state;
    state.registryNodes = result.state === 'ok' && Array.isArray(result.body) ? result.body : null;
  }));
  jobs.push(probeJson(`${queryBase()}/devices`).then(result => {
    state.registryDevices = result.state === 'ok' && Array.isArray(result.body) ? result.body : null;
  }));
  /* The Registration API is probed and never read. It answers a version list
     and nothing else useful to a reader; what matters is that the door the
     bridge POSTs through is open, and a closed one explains an empty registry
     while the bridge itself looks perfectly healthy. */
  jobs.push(probeJson(`http://${HOST}:${REGISTRY_REGISTRATION}/x-nmos/registration/`)
    .then(result => { state.registryRegistrationState = result.state; }));

  await Promise.all(jobs);
}

/* ---------------------------------------------------------------- the bus */

/* THE BUS, THROUGH THE SHARED HELPER (2026-10-30 audit). `APKBus.connect`
   (WEB.Frontend-Assets /FrontEnd/shared/apk-bus.js) shares the OS shell's
   session when framed, else dials `oa_bus_url`, else the page origin's /mqtt
   with ws or wss by protocol — and loads the one vendored mqtt.js. No port and
   no loader live here any more. A page with no helper says `nolib`, one with
   no reachable broker says so, and neither is reported as "the bus is down". */
const subscriptions = () => (catalogOk() && Array.isArray(state.catalog.subscriptions))
  ? state.catalog.subscriptions : null;
const identityFilter = () => (subscriptions() || []).find(f => f.includes('/Device/')) || null;

function onMessage(topic, text) {
  const idf = identityFilter();
  if (idf && window.APKBus.topicMatches(idf, topic)) { bus.identityMessages += 1; return; }
  const existing = bus.topics.get(topic);
  if (existing) {
    existing.count += 1;
    existing.last = Date.now();
    existing.empty = !text;
    return;
  }
  if (bus.topics.size >= MAX_TOPICS) { bus.capped = true; return; }
  bus.topics.set(topic, { count: 1, last: Date.now(), empty: !text });
}

/* The bridge's own filters, once its catalog has said what they are. Re-run
   every cycle: a bridge that changes its subscriptions is followed. */
function syncSubscriptions() {
  const want = subscriptions();
  if (!bus.link || !want) return;
  want.forEach(filter => {
    if (!bus.subscribed.has(filter)) bus.subscribed.set(filter, bus.link.subscribe(filter, onMessage, { qos: 0 }));
  });
  [...bus.subscribed.keys()].filter(f => !want.includes(f)).forEach(f => {
    bus.subscribed.get(f)();
    bus.subscribed.delete(f);
  });
}

async function connectBus() {
  if (!window.APKBus) {
    bus.status = 'nolib';
    bus.detail = '/FrontEnd/shared/apk-bus.js was not reachable from this page';
    draw();
    return;
  }
  bus.status = 'connecting';
  draw();
  /* A READER, exactly as the bridge is: a client id that names the page — an
     anonymous id in a broker log is a reader nobody can identify later. */
  const link = await window.APKBus.connect({
    clientId: `apk-nmos-bridge-gui-${Math.random().toString(16).slice(2, 10)}`,
    clean: true
  });
  if (!link) {
    bus.status = 'error';
    bus.detail = 'no broker is reachable from this page (not framed in the OS, no oa_bus_url, no /mqtt on this origin)';
    draw();
    return;
  }
  bus.link = link;
  bus.url = link.url || (link.shared ? 'the OS shell session' : '');
  const opened = () => { bus.status = 'open'; bus.detail = ''; syncSubscriptions(); draw(); };
  link.on('connect', (url) => { if (url) bus.url = url; opened(); });
  link.on('error', (err) => { bus.status = 'error'; bus.detail = String((err && err.message) || err); draw(); });
  link.on('close', () => {
    if (bus.status === 'open') { bus.status = 'closed'; bus.detail = 'the connection dropped'; draw(); }
  });
  if (link.connected) opened();
}

/* ============================================================== derivations */

/* The element keys the bridge is publishing, off the Devices' own tags. Read
   from the tag rather than re-derived from the label: the label is lossy by
   construction — `/` becomes `:` and anything outside [A-Za-z0-9._:-] becomes
   `-` — so two different topics can produce one label, and comparing on it
   would report a match that is not there. */
function publishedKeys() {
  const devices = state.node.devices;
  if (!Array.isArray(devices)) return null;
  return new Set(devices.map(d => first(d.tags, 'apk.audio/element-key')).filter(Boolean));
}

/* The element keys the bridge's CATALOG holds (its own decision), with the
   topics each stands on. Null when /x-catalog was not read, which is not the
   same as an empty catalog. */
function busKeys() {
  if (!catalogOk()) return null;
  return new Map((state.catalog.elements || []).map(e => [e.key, e.topics || []]));
}

/* Which of the bridge's own devices the registry is holding. Matched on the
   IS-04 resource id, which both sides carry unchanged — `resource_id()` derives
   it from the element key, so a device that re-registered under a new label is
   still the same row. */
function registryHeld() {
  if (!Array.isArray(state.registryDevices)) return null;
  const nodeId = state.self && state.self.id;
  const held = new Set();
  state.registryDevices.forEach(d => {
    if (!nodeId || d.node_id === nodeId) held.add(d.id);
  });
  return held;
}

function registryHasOurNode() {
  if (!Array.isArray(state.registryNodes) || !state.self) return null;
  return state.registryNodes.some(n => n.id === state.self.id);
}

