// Part of the APK.audio project — http://APK.audio — made by Anthony Kuzub
// MIT Licence. Free, for everyone, for ever. Full text in LICENSE at the root.
"use strict";
/* ---------------------------------------------------------------- testing

   THE TOOL'S OWN CATALOGUE, READ OFF THE TOOL. The AMWA NMOS Testing Tool
   renders its landing page with two hidden inputs — `hidden_specs` (every
   specification, its versions and its APIs) and `hidden_tests` (every suite,
   the specifications it needs and every test method with its description) —
   and it answers `Access-Control-Allow-Origin: *`, so this page reads them
   rather than carrying a copy that would go stale the day the image is bumped.

   The image is pinned by digest in the compose file precisely so the gate's
   meaning cannot change without a commit. A transcribed suite list here would
   have broken that: the pin would hold and the drawing of it would not. */
const testing = { specs: null, tests: null, order: [], suite: '', running: false, result: null };

function testingBase() { return `http://${($('host').value || '127.0.0.1').trim()}:${TESTING_PORT}`; }
function facadeBase()  { return `http://${($('host').value || '127.0.0.1').trim()}:${FACADE_PORT}`; }

async function loadTesting() {
  const base = testingBase();
  $('tt-addr').textContent = base.replace(/^http:\/\//, '');
  $('suites').innerHTML = `<div class="empty">reading ${esc(base)} …</div>`;
  try {
    const response = await fetch(`${base}/`, { cache: 'no-store' });
    if (!response.ok) throw new Error(`answered ${response.status}`);
    const doc = new DOMParser().parseFromString(await response.text(), 'text/html');
    const read = (name) => {
      const el = doc.querySelector(`input[name="${name}"]`);
      if (!el) throw new Error(`the tool's page carries no ${name}`);
      return JSON.parse(el.value);
    };
    testing.specs = read('hidden_specs');
    testing.tests = read('hidden_tests');
    /* The ORDER is the tool's own <select>, not Object.keys — the tool groups
       BCP before IS in the markup and alphabetising would silently reorder
       somebody else's catalogue. */
    testing.order = Array.from(doc.querySelectorAll('select#test option')).map(o => o.value)
      .filter(v => testing.tests[v]);
    Object.keys(testing.tests).forEach(k => { if (testing.order.indexOf(k) === -1) testing.order.push(k); });
    $('testing-context').innerHTML = '';
    paintSuites();
  }
  catch (err) {
    $('suites').innerHTML = '';
    $('suite-count').textContent = '';
    if (window.APKSoftapp) {
      APKSoftapp.showProblem('plugin_down', { into: $('testing-context'), subject: 'NMOS testing tool',
        detail: `${base}/ — ${err && err.message || err}`, onRetry: loadTesting,
        fix: ["Start it: docker compose -f 'APK:PODS/Server:Discovery:NMOS/Docker/docker-compose.yml' up -d nmos-testing",
              'The suite catalogue is read from the tool itself; nothing is cached, so there is no list until it answers.'] });
      $('suite-detail').innerHTML = '';
      return;
    }
    $('testing-context').innerHTML = `
      <div class="down-panel">
        <strong>The testing tool did not answer.</strong>
        <p><code>${esc(base)}/</code> — ${esc(err && err.message || err)}. The suite catalogue is
        read from the tool itself, so there is nothing to draw until it is up. Nothing is cached:
        this is not a stale list, it is no list.</p>
        <pre>docker compose -f 'APK:PODS/Server:Discovery:NMOS/Docker/docker-compose.yml' up -d nmos-testing</pre>
      </div>`;
    $('suite-detail').innerHTML = '';
  }
}

function paintSuites() {
  $('suite-count').textContent = `· ${testing.order.length}`;
  $('suites').innerHTML = testing.order.map(id => {
    const suite = testing.tests[id];
    const n = (suite.test_methods || []).length;
    return `
      <div class="suite ${id === testing.suite ? 'on' : ''}" data-suite="${esc(id)}">
        <div><div class="sid">${esc(id)}</div><div class="sname">${esc(suite.name || '')}</div></div>
        <div class="sn">${n || '—'}</div>
      </div>`;
  }).join('');
}

/* One endpoint row per specification the suite names — the tool wants the arrays
   it POSTs to be that long, and a suite that names four gets four. */
function endpointRows(suite) {
  return (suite.specs || []).map((spec, i) => {
    const api = ((testing.specs[spec.spec_key] || {}).apis || {})[spec.api_key] || {};
    const versions = (testing.specs[spec.spec_key] || {}).versions || [];
    const preferred = (testing.specs[spec.spec_key] || {}).default_version || newestVersion(versions);
    const known = DUT[spec.api_key];
    const alts = DUT_ALTERNATES[spec.api_key] || (known ? [known] : []);
    const hostField = alts.length > 1
      ? `<select class="field ep-host" data-i="${i}">${alts.map(a =>
          `<option value="${esc(a.host)}:${esc(a.port)}">${esc(a.host)}:${esc(a.port)} — ${esc(a.what)}</option>`
        ).join('')}</select>`
      : `<input class="field ep-host" data-i="${i}" value="${known ? esc(known.host) + ':' + esc(known.port) : ''}"
                placeholder="host:port — this bench stands nothing up for it">`;
    return `
      <div class="ep">
        <div class="who">${esc(api.name || spec.api_key)}
          <small>${esc(spec.spec_key)} · ${esc(spec.api_key)}</small></div>
        ${hostField}
        <select class="field ep-version" data-i="${i}">
          ${versions.map(v => `<option ${v === preferred ? 'selected' : ''}>${esc(v)}</option>`).join('')}
        </select>
        <input class="field ep-path" data-i="${i}" placeholder="urlpath" value="">
      </div>`;
  }).join('');
}

function paintSuiteDetail() {
  const id = testing.suite;
  const suite = testing.tests[id];
  if (!suite) { $('suite-detail').innerHTML = ''; return; }

  const methods = suite.test_methods || [];
  const described = {};
  (suite.test_descriptions || []).forEach(line => {
    const cut = String(line).indexOf(':');
    if (cut > 0) described[line.slice(0, cut).trim()] = line.slice(cut + 1).trim();
  });
  const unmapped = (suite.specs || []).filter(s => !DUT[s.api_key] && !DUT_ALTERNATES[s.api_key]);
  const facade = (suite.specs || []).some(s => s.api_key === 'testquestion');

  $('suite-detail').innerHTML = `
    ${listCard('suite-run', '🚦', `${id} — ${suite.name || ''}`,
      'what it is pointed at, and what it is asked to run', null, `
      ${endpointRows(suite)}
      ${unmapped.length ? `<div class="empty">This bench stands nothing up for
        ${esc(unmapped.map(s => s.spec_key + '/' + s.api_key).join(', '))} — those rows are blank
        on purpose. A guessed port would be a run against nothing, reported as a failure of the
        thing that was never there.</div>` : ''}
      ${facade ? `<div class="empty">This is a CONTROLLER suite: it asks a person questions
        through the Testing Façade at <a href="${esc(facadeBase())}" target="_blank" rel="noopener"
        style="color:#79c0ff">${esc(facadeBase().replace(/^http:\/\//, ''))}</a>. Start it here,
        then answer it there — a run with nobody at the façade times out at
        CONTROLLER_TESTING_TIMEOUT.</div>` : ''}
      <div class="runbar">
        <label class="opt">test
          <select class="field" id="which-test">
            ${methods.map(m => `<option value="${esc(m)}">${esc(m)}${described[m] ? ' — ' + esc(described[m]).slice(0, 60) : ''}</option>`).join('')}
          </select>
        </label>
        <button class="tool go" id="run-suite">run</button>
        <a class="tool" href="${esc(testingBase())}/" target="_blank" rel="noopener"
           style="text-decoration:none">open the tool ↗</a>
        <span class="stamp" id="run-stamp"></span>
      </div>`)}
    <div id="run-result"></div>
    ${listCard('suite-methods', '🧪', 'Test methods', `every test ${esc(id)} carries, as the suite describes them`,
      methods.length, methods.map(m => `
        <div class="row">
          <span class="dot idle"></span>
          <div><div class="label mono" style="color:#79c0ff">${esc(m)}</div>
            <div class="meta">${esc(described[m] || 'no description in the suite')}</div></div>
        </div>`).join('') || '<div class="empty">the suite declares no test methods.</div>')}`;
}

/* THE LAUNCH. POST /api is the tool's own runner endpoint and it answers with
   the whole run — config, endpoints, per-test state and duration. It is
   SYNCHRONOUS: a 50-test suite holds the request open for as long as the run
   takes, which is why there is no timeout on this fetch and why the button says
   so while it waits. */
async function runSuite() {
  if (testing.running) return;
  const id = testing.suite;
  const suite = testing.tests[id];
  const detail = $('suite-detail');
  const hosts = Array.from(detail.querySelectorAll('.ep-host')).map(el => el.value.trim());
  const versions = Array.from(detail.querySelectorAll('.ep-version')).map(el => el.value);
  const paths = Array.from(detail.querySelectorAll('.ep-path')).map(el => el.value.trim());

  const blank = hosts.findIndex(h => !h);
  if (blank !== -1) {
    $('run-stamp').innerHTML = `<span class="s-warn">endpoint ${blank + 1} has no address —
      this bench does not stand that API up.</span>`;
    return;
  }

  const body = {
    suite: id,
    host: hosts.map(h => h.split(':')[0]),
    port: hosts.map(h => parseInt(h.split(':')[1], 10) || 80),
    version: versions,
    selector: hosts.map(() => null),
    urlpath: paths.map(p => p || null),
    output: 'json',
    test: $('which-test').value
  };

  testing.running = true;
  $('run-suite').disabled = true;
  $('run-stamp').innerHTML = `<span class="s-dim">running ${esc(id)} · ${esc(body.test)} —
    the tool answers when the run is over, not while it runs…</span>`;
  const started = performance.now();
  try {
    const response = await fetch(`${testingBase()}/api`, {
      method: 'POST', cache: 'no-store',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    if (!response.ok) throw new Error(`the tool answered ${response.status}`);
    paintRun(await response.json(), Math.round(performance.now() - started));
    $('run-stamp').textContent = '';
  }
  catch (err) {
    if (window.APKSoftapp) {
      APKSoftapp.showProblem('fetch_failed', { into: $('run-result'), subject: `${id} — the run did not complete`,
        detail: String(err && err.message || err), onRetry: runSuite,
        fix: ['The endpoint addresses are reached from INSIDE the testing container: a refusal usually means a service name it cannot resolve.',
              '127.0.0.1 in an endpoint row is the container talking to itself — use the service name instead.'] });
      $('run-stamp').textContent = '';
      return;
    }
    $('run-result').innerHTML = `
      <div class="down-panel"><strong>The run did not complete.</strong>
      <p>${esc(err && err.message || err)}. The addresses above are reached from INSIDE the
      testing container, so a refusal here usually means a service name it cannot resolve —
      <code>127.0.0.1</code> in an endpoint row is the container talking to itself.</p></div>`;
    $('run-stamp').textContent = '';
  }
  finally { testing.running = false; const b = $('run-suite'); if (b) b.disabled = false; }
}

function paintRun(run, wall) {
  const results = run.results || [];
  const tally = {};
  results.forEach(r => { tally[r.state] = (tally[r.state] || 0) + 1; });
  const cls = (s) => ({
    'Pass': 'st-pass', 'Fail': 'st-fail', 'Warning': 'st-warn', 'Error': 'st-fail',
    'Not Implemented': 'st-warn', 'Manual': 'st-manual', 'Optional': 'st-optional'
  })[s] || 'st-na';

  const verdict = Object.keys(tally).sort().map(k =>
    `<span class="${cls(k)}"><b>${tally[k]}</b> ${esc(k)}</span>`).join('');
  const endpoints = (run.endpoints || []).map(e =>
    `${e.host}:${e.port} ${e.version}${e.urlpath ? ' ' + e.urlpath : ''}`).join('  ·  ');

  $('run-result').innerHTML = listCard('run', '📋',
    `${run.suite || testing.suite} — result`,
    `${endpoints} · ${(run.duration || 0).toFixed(2)} s in the tool, ${wall} ms round trip`,
    results.length, `
      <div class="verdict">${verdict || '<span class="s-dim">the run returned no tests</span>'}</div>
      ${results.map(r => `
        <div class="row">
          <span class="dot ${r.state === 'Pass' ? 'ok' : (r.state === 'Fail' || r.state === 'Error') ? 'bad'
                            : (r.state === 'Warning' ? 'warn' : 'idle')}"></span>
          <div>
            <div class="label"><span class="state ${cls(r.state)}">${esc(r.state)}</span>
              <span class="mono" style="color:#79c0ff;margin-left:8px">${esc(r.name)}</span>
              <span style="margin-left:8px">${esc(r.description || '')}</span></div>
            ${r.detail ? `<div class="meta">${esc(r.detail)}</div>` : ''}
          </div>
        </div>`).join('')}`);
}

/* ---------------------------------------------------------------- wiring */

/* The host and the port list are the reader's, and they survive the window
   being closed. 127.0.0.1 is the DEFAULT and not an assumption about where this
   page is open: every port in that compose file is published `127.0.0.1:` on
   purpose, because an IS-05 Connection API is a media router with no
   authentication in front of it, so loopback is the only address the stack HAS.
   Point it elsewhere when tunnelling and nothing else needs editing. */
function remember() {
  try {
    localStorage.setItem('apk.nmos.crawler.host', $('host').value);
    localStorage.setItem('apk.nmos.crawler.ports', $('ports').value);
    localStorage.setItem('apk.nmos.crawler.deep', $('deep').checked ? '1' : '');
  } catch (e) { /* a private window is allowed to refuse; the crawl still runs */ }
}
function recall() {
  let host = '127.0.0.1', ports = SEED_PORTS.join(' '), deep = false;
  try {
    host = localStorage.getItem('apk.nmos.crawler.host') || host;
    ports = localStorage.getItem('apk.nmos.crawler.ports') || ports;
    deep = !!localStorage.getItem('apk.nmos.crawler.deep');
  } catch (e) { /* fall through to the seeds */ }
  $('host').value = host; $('ports').value = ports; $('deep').checked = deep;
}

document.querySelectorAll('.views button').forEach(button => {
  button.addEventListener('click', () => {
    document.querySelectorAll('.views button').forEach(b => b.classList.toggle('active', b === button));
    const want = button.dataset.view;
    document.querySelectorAll('.view').forEach(v => v.classList.toggle('active', v.id === `view-${want}`));
    if (want === 'testing' && !testing.tests) loadTesting();
    /* Geometry only exists once the view is on screen. */
    if (want === 'map') requestAnimationFrame(drawEdges);
  });
});

document.addEventListener('click', (event) => {
  const box = event.target.closest('[data-mkind]');
  if (box) {
    const id = box.dataset.mid;
    if (box.dataset.mkind === 'port')   { map.port = (map.port === id) ? '' : id; }
    if (box.dataset.mkind === 'node')   { map.node = id; map.device = ''; map.showAll = false; }
    if (box.dataset.mkind === 'device') { map.device = id; }
    if (box.dataset.mkind === 'more')   { map.showAll = true; }
    if (box.dataset.mkind !== 'kid') paintMap();
    return;
  }
  const head = event.target.closest('.list-head');
  if (head) {
    const key = head.dataset.toggle;
    if (shut.has(key)) shut.delete(key); else shut.add(key);
    head.parentElement.classList.toggle('shut', shut.has(key));
    return;
  }
  const suite = event.target.closest('.suite');
  if (suite) {
    testing.suite = suite.dataset.suite;
    paintSuites();
    paintSuiteDetail();
    return;
  }
  if (event.target.id === 'run-suite') runSuite();
});

$('crawl').addEventListener('click', () => { if (!state.running) { remember(); crawl(); } });
$('stop').addEventListener('click', () => { state.abort = true; paintProgress(); });
$('host').addEventListener('change', () => { remember(); testing.tests = null; $('tt-addr').textContent =
  testingBase().replace(/^http:\/\//, ''); });
$('ports').addEventListener('change', remember);
$('deep').addEventListener('change', remember);
$('expand').addEventListener('click', () => {
  shut.clear();
  document.querySelectorAll('.list').forEach(l => l.classList.remove('shut'));
});
$('collapse').addEventListener('click', () => {
  document.querySelectorAll('.list').forEach(l => { shut.add(l.dataset.list); l.classList.add('shut'); });
});

/* The bench's port list first (bench-endpoints.js), then the walk. A typed or
   remembered port list still wins over both. */
(async () => {
  adoptBench(window.NmosBench ? await window.NmosBench.load()
    : { source: 'fallback', detail: 'bench-endpoints.js did not load' });
  $('ports').title = BENCH_SOURCE.source === 'docktor'
    ? 'Seeded from the ports the NMOS stack declares (DockTor, /api/os/endpoints)'
    : `Seeded from the fallback list — ${BENCH_SOURCE.detail || 'no answer'}`;
  recall();
  crawl();
})();
/* The ? help (F1): what the crawler reads, writes and lets you do. */
if (window.APKSoftapp) APKSoftapp.describe({
  name: 'NMOS Crawler',
  does: 'Asks every port on a host for /x-nmos/, walks whatever answers down to its resources, and collates them into one set of lists, a map and the test points it touched.',
  inputs: [
    { name: 'Port list', from: '/api/os/endpoints (DockTor, via WEB.OsApi); a fallback list when it does not answer', kind: 'http' },
    { name: 'NMOS APIs', from: 'http://<host>:<port>/x-nmos/… on each port, paged collections walked to the end', kind: 'http' },
    { name: 'Testing tool catalogue', from: `http://<host>:${TESTING_PORT}/ (nmos-testing)`, kind: 'http' },
    { name: 'Host, ports, deep', from: 'typed in the header; remembered in this browser', kind: 'value' },
  ],
  outputs: [
    { name: 'Lists / Map / Test points', to: 'drawn on this page; nothing is written to any API', kind: 'page' },
    { name: 'Suite run', to: `POST http://<host>:${TESTING_PORT}/api — the result is drawn under Testing`, kind: 'http' },
  ],
  controls: [
    { name: 'crawl / stop', how: 'walk the host and ports now, or stop a walk part way' },
    { name: 'host, ports', how: 'the address and the ports to ask; a port not on the list can be typed' },
    { name: 'deep, budget', how: 'enter every version, and cap how many reads one crawl may make' },
    { name: 'Lists / Map / Test points / Testing', how: 'switch view; click a port, node or device on the Map to focus it' },
    { name: 'expand all / collapse all', how: 'open or shut every list' },
    { name: 'Testing → a suite → run', how: 'run one nmos-testing suite against the endpoints you fill in' },
  ],
  problems: ['fetch_failed', 'timeout', 'bad_json', 'device_unreachable', 'plugin_down'],
});
