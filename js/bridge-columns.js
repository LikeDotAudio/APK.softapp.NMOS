// Part of the APK.audio project — http://APK.audio — made by Anthony Kuzub
// MIT Licence. Free, for everyone, for ever. Full text in LICENSE at the root.
"use strict";
/* ================================================================= drawing */

const NUM = (value) => value == null
  ? '<div class="v none">—</div>'
  : `<div class="v">${value}</div>`;

function countCell(value, label) {
  return `<div class="c">${NUM(value)}<div class="k">${esc(label)}</div></div>`;
}

/* ------------------------------------------------------------ column one */
function drawBus() {
  const WORD = {
    idle: ['unknown', 'not started'],
    loading: ['unknown', 'fetching the client'],
    connecting: ['unknown', 'connecting'],
    open: ['ok', 'subscribed'],
    closed: ['down', 'dropped'],
    error: ['down', 'error'],
    nolib: ['down', 'no client']
  }[bus.status] || ['unknown', bus.status];

  const keys = busKeys();
  const messages = [...bus.topics.values()].reduce((sum, t) => sum + t.count, 0);
  const read = bus.status === 'open';

  document.getElementById('col-bus').innerHTML = `
    <div class="box">
      <div class="box-head">
        <span class="name">DataBus</span>
        <span class="badge">MQTT</span>
        <span class="addr">${esc(bus.url || 'via /FrontEnd/shared/apk-bus.js')}</span>
      </div>
      <div class="box-what">
        The broker every agent on the bench publishes to. This browser holds the same
        subscriptions the bridge holds, so what is counted here is what the bridge is being handed.
        Identity topics are folded into the presence join and not listed.
      </div>
      <div class="lines">
        <div class="l"><i class="dot ${WORD[0]}"></i><span class="k">this page&rsquo;s connection</span>
          <span class="v s-${WORD[0]}">${esc(WORD[1])}</span></div>
        ${(subscriptions() || []).map(topic => `
        <div class="l"><i class="dot ${read ? 'ok' : 'unknown'}"></i><span class="k">subscribed</span>
          <span class="v mono">${esc(topic)}</span></div>`).join('')}
        ${bus.detail ? `<div class="l"><i class="dot down"></i><span class="k">detail</span>
          <span class="v s-down">${esc(bus.detail)}</span></div>` : ''}
      </div>
      <div class="counts">
        ${countCell(read ? bus.topics.size : null, 'topics seen' + (bus.capped ? ' (capped)' : ''))}
        ${countCell(read ? messages : null, 'messages')}
        ${countCell(read ? bus.identityMessages : null, 'identity messages joined')}
        ${countCell(keys ? keys.size : null, 'elements the bridge holds')}
        ${countCell(subscriptions() ? subscriptions().length : null, 'subscriptions')}
      </div>
      <div class="cite">Counted since this tab connected, not since the bridge did — a retained
        topic arrives once, a telemetry stream arrives forever.</div>
    </div>`;
}

/* ------------------------------------------------------------ column two */
function drawCatalog() {
  const ok = catalogOk();
  const c = state.catalog || {};
  const discovery = ok ? (c.discovery || []) : null;
  const waiting = discovery ? discovery.filter(d => !d.registerable).length : null;
  document.getElementById('col-catalog').innerHTML = `
    <div class="box ${ok ? '' : 'declared'}">
      <div class="box-head">
        <span class="name">the catalog</span>
        <span class="badge ${ok ? 'good' : 'warn'}">${ok ? 'published' : state.catalogState === 'ok' ? 'unknown schema' : 'not read'}</span>
        <span class="addr">${esc(catalogUrl())}</span>
      </div>
      <div class="box-what">
        State inside the bridge process, as the bridge publishes it (<code>Catalog::decisions()</code>).
        Every count here is the bridge&rsquo;s own; this page decides nothing.
      </div>
      <div class="counts">
        ${countCell(ok ? (c.elements || []).length : null, 'elements held')}
        ${countCell(discovery ? discovery.length : null, 'presence topics joined')}
        ${countCell(waiting, 'waiting on identity / presence')}
        ${countCell(ok ? (c.leaves || []).length : null, 'leaf rules seen')}
      </div>
      <div class="rules">
        <div><b>Two roots, twelve refused.</b> An element is hardware, or a box some hunter found.
          It is not a process.</div>
        <div><b>Direction is measured where it can be</b>, inferred from a joined class or model
          where it cannot &mdash; and every resource says which (<code>direction-basis</code>).</div>
        <div><b>Identity is known, or it is not registered.</b> The join&rsquo;s verdict per presence
          topic is in the Bus view.</div>
        <div><b>Declared is not alive.</b> Only <code>status</code> and <code>telemetry</code> make it live.</div>
      </div>
      <div class="cite">${ok ? `bridge ${esc(c.bridge_version || '?')} · IS-04 ${esc(c.api_version || '?')}`
        : 'The bridge did not answer /x-catalog — nothing is said about its catalog.'}</div>
    </div>`;
}

/* ---------------------------------------------------------- column three */
function drawNode() {
  const self = state.self;
  const lamp = state.selfState === 'ok' ? 'ok' : (state.selfState === 'partial' ? 'partial' : 'down');
  const count = (name) => Array.isArray(state.node[name]) ? state.node[name].length : null;
  const endpoint = self && self.api && Array.isArray(self.api.endpoints) ? self.api.endpoints[0] : null;

  document.getElementById('col-node').innerHTML = `
    <div class="box ours">
      <div class="box-head">
        <span class="name">APK-NMOS-Bridge</span>
        <span class="badge ours">APK.audio</span>
        <span class="addr">${HOST}:${NODE_PORT}</span>
      </div>
      <div class="box-what">
        Its own IS-04 Node API — read-only, and the reason the registration is not a lie. A node
        that registers an <code>href</code> and serves nothing has published an address that
        refuses connections.
      </div>
      <div class="lines">
        <div class="l"><i class="dot ${lamp}"></i><span class="k">/self</span>
          <span class="v s-${lamp}">${state.selfState === 'ok' ? 'answered'
            : state.selfState === 'partial' ? 'answered · opaque' : 'no answer'}</span></div>
        <div class="l"><i class="dot ${self ? 'ok' : 'unknown'}"></i><span class="k">label</span>
          <span class="v mono">${self ? esc(self.label) : '—'}</span></div>
        <div class="l"><i class="dot ${self ? 'ok' : 'unknown'}"></i><span class="k">node id</span>
          <span class="v mono">${self ? esc(self.id) : '—'}</span></div>
        <div class="l"><i class="dot ${self ? 'ok' : 'unknown'}"></i><span class="k">registered href</span>
          <span class="v mono">${self ? esc(self.href) : '—'}</span></div>
        <div class="l"><i class="dot ${endpoint ? 'ok' : 'unknown'}"></i><span class="k">api endpoint</span>
          <span class="v mono">${endpoint ? esc(`${endpoint.protocol}://${endpoint.host}:${endpoint.port}`) : '—'}</span></div>
        <div class="l"><i class="dot ${self ? 'ok' : 'unknown'}"></i><span class="k">resource version</span>
          <span class="v mono">${self ? esc(self.version) : '—'}</span></div>
      </div>
      <div class="counts">
        ${countCell(count('devices'), 'devices')}
        ${countCell(count('senders'), 'senders')}
        ${countCell(count('receivers'), 'receivers')}
        ${countCell(count('sources'), 'sources')}
      </div>
      <div class="cite">${self && self.href && self.href.indexOf('nmos-bridge') !== -1
        ? 'The <code>href</code> names the container, not loopback: that is the address the AMWA '
          + 'testing tool resolves on this stack&rsquo;s own network. A person on the host reaches '
          + 'the same API through the published port.'
        : 'The <code>href</code> is what a controller following the registry will actually dial.'}</div>
    </div>`;
}

/* ----------------------------------------------------------- column four */
function drawRegistry() {
  const lamp = state.registryState === 'ok' ? 'ok'
    : state.registryState === 'partial' ? 'partial' : 'down';
  const held = registryHeld();
  const hasNode = registryHasOurNode();
  const regLamp = state.registryRegistrationState === 'ok' ? 'ok'
    : state.registryRegistrationState === 'partial' ? 'partial' : 'down';

  document.getElementById('col-registry').innerHTML = `
    <div class="box core">
      <div class="box-head">
        <span class="name">NMOS-Registry</span>
        <span class="badge">NMOS furniture</span>
        <span class="addr">${HOST}:${REGISTRY_REGISTRATION} / :${REGISTRY_QUERY}</span>
      </div>
      <div class="box-what">
        Where the bridge POSTs itself in and where a controller reads it back. The lease is 12
        seconds and the bridge renews every 2 — a node that misses it is garbage-collected together
        with every resource underneath it.
      </div>
      <div class="lines">
        <div class="l"><i class="dot ${regLamp}"></i><span class="k">registration api :${REGISTRY_REGISTRATION}</span>
          <span class="v s-${regLamp}">${state.registryRegistrationState === 'ok' ? 'open'
            : state.registryRegistrationState === 'partial' ? 'answered · opaque' : 'no answer'}</span></div>
        <div class="l"><i class="dot ${lamp}"></i><span class="k">query api :${REGISTRY_QUERY}</span>
          <span class="v s-${lamp}">${state.registryState === 'ok' ? 'answered'
            : state.registryState === 'partial' ? 'answered · opaque' : 'no answer'}</span></div>
        <div class="l"><i class="dot ${hasNode === null ? 'unknown' : hasNode ? 'ok' : 'offline'}"></i>
          <span class="k">our node&rsquo;s lease</span>
          <span class="v ${hasNode === null ? 's-unknown' : hasNode ? 's-ok' : 's-offline'}">${
            hasNode === null ? 'not read' : hasNode ? 'held' : 'NOT HELD'}</span></div>
      </div>
      <div class="counts">
        ${countCell(Array.isArray(state.registryNodes) ? state.registryNodes.length : null, 'nodes in the register')}
        ${countCell(held ? held.size : null, 'our devices held')}
      </div>
      <div class="cite">Counted for this node id alone. The register also holds the mock node and
        the test registry, which are the specification&rsquo;s furniture and not ours.</div>
    </div>`;
}

/* ------------------------------------------------------------- the arrows */
/* Each gutter carries the loss across it, and "—" where one side was not read.
   A gap that cannot be computed must not render as zero. */
/* `null` is NOT zero here, and the chip has to say so in colour as well as in
   words: `none lost` is a measurement that came out at zero, `— not read` is a
   measurement that could not be made, and only the first is a fact about the
   bench. Amber for the second, agreeing with the `down-panel warn` that
   `drawGaps` renders for the same condition. See the gap-chip ruling in the
   stylesheet. PLAN-915.02. */
function gapBadge(lost) {
  if (lost === null) return '<span class="gap none">— not read</span>';
  if (lost === 0) return '<span class="gap clean">none lost</span>';
  return `<span class="gap lost">${lost} lost</span>`;
}

function drawArrows() {
  const published = publishedKeys();
  const onBus = busKeys();
  const held = registryHeld();
  const devices = state.node.devices;

  const busLost = (published && onBus)
    ? [...onBus.keys()].filter(key => !published.has(key)).length : null;
  const registryLost = (held && Array.isArray(devices))
    ? devices.filter(d => !held.has(d.id)).length : null;

  document.getElementById('gut-1').innerHTML =
    `<span class="arrow">&#9654;</span>${gapBadge(busLost)}`;
  document.getElementById('gut-2').innerHTML = '<span class="arrow">&#9654;</span>';
  document.getElementById('gut-3').innerHTML =
    `<span class="arrow">&#9654;</span>${gapBadge(registryLost)}`;
}

/* ---------------------------------------------------------------- the gaps */
function drawGaps() {
  const host = document.getElementById('gaps');
  const published = publishedKeys();
  const onBus = busKeys();
  const held = registryHeld();
  const devices = state.node.devices;
  const panels = [];

  /* GAP ONE: on the bus, not on the Node API. */
  if (!published || !onBus) {
    panels.push(`
      <div class="down-panel warn">
        <strong>Bus &rarr; bridge: not comparable.</strong>
        <p>${!onBus
          ? 'The bridge&rsquo;s catalog (/x-catalog) was not read, so there is no catalog side to compare.'
          : 'The bridge&rsquo;s device list was not read, so there is no Node API side to compare.'}
           This is an absent measurement, not an empty result.</p>
      </div>`);
  } else {
    const missing = [...onBus.entries()].filter(([key]) => !published.has(key));
    if (missing.length) {
      panels.push(`
        <div class="down-panel">
          <strong>${missing.length} element${missing.length === 1 ? '' : 's'} the bridge&rsquo;s
            catalog holds that it is not publishing.</strong>
          <p>Its <code>/x-catalog</code> names ${missing.length === 1 ? 'this key' : 'these keys'} and
             no Device on <code>${HOST}:${NODE_PORT}</code> carries
             <code>apk.audio/element-key</code> for ${missing.length === 1 ? 'it' : 'them'}. There
             are three causes and they are not the same fault:</p>
          <ul>
            <li><b>Not folded yet</b> &mdash; the topic arrived seconds ago. It will appear on the
                next cycle.</li>
            <li><b>Refused at registration</b> &mdash; the registry or the Node API rebuild has not
                taken it yet; <code>docker logs</code> below names the POST that failed.</li>
            <li><b>Forgotten</b> &mdash; <code>Catalog::sweep</code> drops an element that has been
                live and has not been seen for <code>forget_after_seconds</code> (300&nbsp;s). A
                <b>retained</b> record whose <code>status</code> says <code>identified</code> counts
                as a sighting exactly once, on the delivery the broker makes at connect, and nothing
                republishes it &mdash; so it is registered, then deregistered five minutes later,
                and the retained topic stays on the bus the whole time. That is the shape below when
                the same protocol has many rows and none of them is published.</li>
          </ul>
          <ul>${missing.map(([key, topics]) => `
            <li><code>${esc(key)}</code> &mdash; ${topics.length} topic${topics.length === 1 ? '' : 's'},
                first <code>${esc(topics[0])}</code></li>`).join('')}</ul>
        </div>`);
    }
  }

  /* GAP TWO: on the Node API, not in the registry. */
  if (!held || !Array.isArray(devices)) {
    panels.push(`
      <div class="down-panel warn">
        <strong>Bridge &rarr; registry: not comparable.</strong>
        <p>${!Array.isArray(devices)
          ? 'The bridge&rsquo;s device list was not read.'
          : 'The Query API on ' + HOST + ':' + REGISTRY_QUERY + ' was not read.'}
           Nothing can be said about what the registry is holding.</p>
      </div>`);
  } else {
    const missing = devices.filter(d => !held.has(d.id));
    if (missing.length) {
      panels.push(`
        <div class="down-panel">
          <strong>${missing.length} device${missing.length === 1 ? '' : 's'} the bridge is serving
            that the registry is not holding.</strong>
          <p>The bridge answers for ${devices.length} and the register has ${held.size} under this
             node id. Registration is parent-first and each resource is POSTed on its own, so a
             registry that refused one, or garbage-collected it after a missed lease, leaves exactly
             this shape &mdash; a Node API that is complete and a register that is not.</p>
          <ul>${missing.map(d => `
            <li><code>${esc(d.label)}</code> &mdash; <span class="mono">${esc(d.id)}</span></li>`).join('')}</ul>
          <pre>docker logs APK-NMOS-Bridge --tail 80</pre>
        </div>`);
    }
  }

  if (!panels.length) {
    panels.push(`
      <div class="box" style="padding:14px 16px">
        <strong style="color:var(--good)">Nothing was lost between any two links that were read.</strong>
        <div class="box-what" style="padding:8px 0 0">
          Every element this tab saw named on the bus has a Device on the bridge, and every Device
          the bridge serves is in the register under its node id.
        </div>
      </div>`);
  }
  host.innerHTML = panels.join('');
}

