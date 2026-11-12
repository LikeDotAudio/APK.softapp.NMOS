// Part of the APK.audio project — http://APK.audio — made by Anthony Kuzub
// MIT Licence. Free, for everyone, for ever. Full text in LICENSE at the root.
"use strict";
/* ------------------------------------------------------------- the drawing */

const shut = new Set();          /* which lists the reader has folded away */
function listCard(key, icon, name, what, count, bodyHtml, cls) {
  const isShut = shut.has(key);
  const n = count == null ? '—' : String(count);
  return `
    <section class="list ${cls || ''} ${isShut ? 'shut' : ''}" id="list-${esc(key)}" data-list="${esc(key)}"
             style="--tint:${esc(tintFor(key))}">
      <div class="list-head" data-toggle="${esc(key)}">
        <span class="chev">▾</span>
        <span class="title">${icon} <span class="tint">${esc(name)}</span><small>${esc(what)}</small></span>
        <span class="count ${count ? '' : 'zero'}">${esc(n)}</span>
      </div>
      <div class="list-body">${bodyHtml}</div>
    </section>`;
}

const label = (row) => row.label || row.description || row.id || '(unlabelled)';

/* Where a resource was seen. Two sightings of one id is the collation working —
   the bridge served it and the registry served it back — so it is drawn as a
   fact rather than hidden. */
function sightings(rec) {
  const bits = rec.where.map(w => `${w.port}·${w.api}${w.version ? ' ' + w.version : ''}`);
  const dup = rec.where.length > 1 ? `<span class="tag dup">${rec.where.length} sightings</span>` : '';
  return `<code>${esc(bits.join('  '))}</code>${dup}`;
}

function tagsOf(row) {
  const t = row.tags || {};
  const pick = (k) => (t[k] && t[k][0]) || '';
  const cls = pick('apk.audio/class');
  const dir = pick('apk.audio/direction');
  const out = [];
  if (cls) out.push(`<span class="tag cls">${esc(cls)}</span>`);
  if (dir) {
    /* `undirected` is a third state and drawing it as a receiver was a lie of
       colour: the bridge publishes it for things that are neither. */
    const d = DIRECTION[dir] || { icon: '', cls: '' };
    out.push(`<span class="tag ${d.cls}">${d.icon} ${esc(dir)}</span>`);
  }
  if (row.format) {
    const f = String(row.format).split(':').pop();
    out.push(`<span class="tag fmt-${esc(f)}">${FORMAT_ICON[f] || ''} ${esc(f)}</span>`);
  }
  if (row.transport) {
    const tr = String(row.transport).split(':').pop();
    out.push(`<span class="tag tr-${esc(tr)}">${TRANSPORT_ICON[tr] || ''} ${esc(tr)}</span>`);
  }
  if (row.subscription && row.subscription.active) out.push(`<span class="tag send">▶️ active</span>`);
  return out.join('');
}

function resourceRow(rec, extra, icon) {
  return `
    <div class="row">
      <span class="dot ${rec.where.some(w => w.ours) ? 'warn' : 'ok'}"></span>
      <div>
        <div class="label">${icon ? `<span class="ico">${icon}</span>` : ''}${esc(label(rec.row))}${tagsOf(rec.row)}${extra || ''}</div>
        <div class="meta"><span class="id">${esc(rec.id)}</span> · ${sightings(rec)}</div>
      </div>
    </div>`;
}

function flatList(key) {
  const rows = state.buckets[key];
  if (!rows) return `<div class="empty">not read — no API on this bench served a <code>${esc(key)}</code> collection.</div>`;
  if (!rows.length) return `<div class="empty">read, and empty. Nothing is registered.</div>`;
  const icon = iconFor(key);
  return rows.map(r => resourceRow(r, '', icon)).join('');
}

/* The nested one: nodes, the devices on each, and the four child lists on each
   device. This is the list of lists the register actually describes. */
function treeList() {
  const nodes = state.buckets.nodes || [];
  if (!nodes.length) return `<div class="empty">no node answered.</div>`;

  const kidList = (key, title, recs) => {
    if (!recs || !recs.length) return '';
    const icon = iconFor(key);
    return `<div class="sub-head" style="color:${esc(tintFor(key))}">${icon} ${esc(title)} · ${recs.length}</div>` +
      recs.map(r => resourceRow(r, '', icon)).join('');
  };

  return nodes.map(node => {
    const devices = state.devicesOf.get(node.id) || [];
    const api = node.row.api || {};
    const versions = (api.versions || []).join(' ');
    const body = devices.length ? devices.map(dev => {
      const senders = state.sendersOf.get(dev.id) || [];
      const receivers = state.receiversOf.get(dev.id) || [];
      const sources = state.sourcesOf.get(dev.id) || [];
      const flows = state.flowsOf.get(dev.id) || [];
      const orphan = state.orphans.has(dev.id) ? '<span class="tag orph">orphan — its node was not seen</span>' : '';
      const kids = kidList('senders', 'Senders', senders) + kidList('receivers', 'Receivers', receivers) +
                   kidList('sources', 'Sources', sources) + kidList('flows', 'Flows', flows);
      return resourceRow(dev, orphan, iconFor('devices')) +
        (kids ? `<div class="kids">${kids}</div>`
              : `<div class="kids"><div class="empty">nothing hangs off this device.</div></div>`);
    }).join('') : `<div class="empty">this node registered no devices.</div>`;

    return `
      <div class="row head">
        <span class="dot ${node.where.some(w => w.ours) ? 'warn' : 'ok'}"></span>
        <div>
          <div class="label" style="color:${esc(tintFor('nodes'))};font-weight:700">
            <span class="ico">${iconFor('nodes')}</span>${esc(label(node.row))}
            ${node.where.some(w => w.ours) ? '<span class="tag ours">⭐ ours</span>' : ''}
            <span class="tag">📦 ${esc(devices.length)} device${devices.length === 1 ? '' : 's'}</span>
          </div>
          <div class="meta"><span class="id">${esc(node.id)}</span>
            ${node.row.href ? ` · <code>${esc(node.row.href)}</code>` : ''}
            ${versions ? ` · <code>${esc(versions)}</code>` : ''}
            · ${sightings(node)}</div>
        </div>
      </div>
      <div class="kids">${body}</div>`;
  }).join('');
}

/* The ports list — which of the seeded addresses turned out to carry an NMOS
   API, and what each one serves. A port that answered nothing keeps its row and
   says why, because "asked, and there is nothing there" is the answer. */
function portsList() {
  if (!state.roots.length) return `<div class="empty">no port was asked.</div>`;
  return state.roots.map(root => {
    const kids = root.reached && root.apis.length
      ? root.apis.map(api => {
          /* Summarised, not dumped. IS-08 serves five documents per input and
             per output, so a channel-mapping API alone lists sixty paths and
             the one number a reader wants — how much came back — is lost in
             them. The named buckets are printed; the rest are counted. */
          const named = api.collections.filter(c => c.bucket && BUCKET[String(c.name).split('/').pop()]);
          const rest = api.collections.filter(c => named.indexOf(c) === -1);
          const restRows = rest.reduce((n, c) => n + (c.count || 0), 0);
          const detail = api.collections.length
            ? [named.map(c => `${c.name} ${c.count}`).join(' · '),
               rest.length ? `${rest.length} other document${rest.length === 1 ? '' : 's'}, ${restRows} row${restRows === 1 ? '' : 's'}` : ''
              ].filter(Boolean).join(' · ')
            : (api.why || 'nothing under it');
          const look = apiLook(api.name);
          return `
            <div class="row">
              <span class="dot ${api.versions.length ? 'ok' : 'warn'}"></span>
              <div>
                <div class="label" style="color:${esc(look.tint)}">
                  <span class="ico">${look.icon}</span>${esc(api.name)}
                  ${api.used ? `<span class="tag">collated ${esc(api.used)}</span>` : ''}</div>
                <div class="meta"><code>${esc(api.versions.join(' ') || 'no versions')}</code> · ${esc(detail)}</div>
              </div>
            </div>`;
        }).join('')
      : `<div class="empty">${root.opaque
            ? 'something is listening here and CORS hides it from this page — it answered, ' +
              'and whether it answered with an NMOS API is not knowable from a browser'
            : esc(root.why || 'no /x-nmos/ on this port')}</div>`;

    return `
      <div class="row head">
        <span class="dot ${root.reached ? 'ok' : (root.opaque ? 'busy' : 'bad')}"></span>
        <div>
          <div class="label" style="color:var(--white);font-weight:700">
            <span class="ico">${root.reached ? '🔌' : (root.opaque ? '🕶️' : '🚫')}</span>
            <a href="${esc(root.base)}/x-nmos/" target="_blank" rel="noopener"
               style="color:#79c0ff;text-decoration:none">${esc(state.host)}:${esc(root.port)}</a>
            ${root.ours ? '<span class="tag ours">⭐ ours</span>' : ''}
            ${root.reached ? `<span class="tag send">✅ ${root.apis.length} API${root.apis.length === 1 ? '' : 's'}</span>`
                           : (root.opaque ? `<span class="tag orph">🕶️ answered · opaque</span>`
                                          : `<span class="tag">🚫 no NMOS surface</span>`)}
          </div>
        </div>
      </div>
      <div class="kids">${kids}</div>`;
  }).join('');
}

function paint() {
  if (!state.at) return;
  const known = LISTS.map(l => l.key);
  const extra = Object.keys(state.buckets).filter(k => known.indexOf(k) === -1).sort();
  const reached = state.roots.filter(r => r.reached).length;

  /* Vitals. A dash where nothing was read; a zero only where a collection
     answered and was empty. The two look identical on a bench that is down and
     only one of them is a fact about the equipment. */
  const vitals = [
    ['🔌 ports asked', state.roots.length, '#79c0ff'],
    ['✅ with x-nmos', reached, 'var(--good)'],
    ['🧩 APIs', state.roots.reduce((n, r) => n + r.apis.length, 0), '#a371f7'],
    ['📍 test points', state.points.length, 'var(--warn)']
  ].concat(LISTS.filter(l => state.buckets[l.key])
    .map(l => [`${l.icon} ${l.name.toLowerCase()}`, state.buckets[l.key].length, l.tint]));
  $('vitals').innerHTML = vitals.map(([k, v, tint]) =>
    `<div class="vital" style="--tint:${esc(tint)}"><div class="v ${v ? '' : 'none'}">${v == null ? '—' : v}</div><div class="k">${esc(k)}</div></div>`
  ).join('');

  const railRows = [['ports', iconFor('ports'), 'Ports', state.roots.length],
                    ['tree', iconFor('tree'), 'Node → Device', (state.buckets.nodes || []).length]]
    .concat(LISTS.map(l => [l.key, l.icon, l.name, state.buckets[l.key] ? state.buckets[l.key].length : null]))
    .concat(extra.map(k => [k, iconFor(k), k, state.buckets[k].length]));
  $('rail').innerHTML = railRows.map(([key, icon, name, n]) =>
    `<a href="#list-${esc(key)}" style="--tint:${esc(tintFor(key))}"><span>${icon}</span><span>${esc(name)}</span>
       <span class="n ${n == null ? 'none' : (n ? '' : 'zero')}">${n == null ? '—' : n}</span></a>`
  ).join('');

  const cards = [];
  cards.push(listCard('ports', iconFor('ports'), 'Ports', 'every address asked, and what it turned out to serve',
                      state.roots.length, portsList()));
  cards.push(listCard('tree', iconFor('tree'), 'Node → Device → Sender · Receiver · Source · Flow',
                      'the hierarchy IS-04 describes, joined on the child\'s pointer',
                      (state.buckets.nodes || []).length, treeList()));
  LISTS.forEach(l => cards.push(listCard(l.key, l.icon, l.name, l.what,
    state.buckets[l.key] ? state.buckets[l.key].length : null, flatList(l.key))));
  extra.forEach(k => cards.push(listCard(k, iconFor(k), k,
    'a collection this page has no drawing for — filed under the name the API served it as',
    state.buckets[k].length, flatList(k))));
  $('lists').innerHTML = cards.join('');

  paintPoints();
  paintMap();
  const when = new Date(state.at).toLocaleTimeString();
  $('stamp').textContent = `${reached}/${state.roots.length} ports · ${state.points.length} reads · ${when}`;

  if (!reached) {
    $('context').innerHTML = `
      <div class="down-panel">
        <strong>No port answered <code>/x-nmos/</code>.</strong>
        <p>Every address in the list above was asked and none of them served an NMOS API. That is
        a statement about ${esc(state.host)} and nothing else — the lists below are empty because
        nothing was read, not because the bench is empty.</p>
        <pre>docker compose -f 'APK:PODS/Server:Discovery:NMOS/Docker/docker-compose.yml' up -d --build</pre>
      </div>`;
  } else { $('context').innerHTML = ''; }
}

/* ------------------------------------------------------------------ the map

   FOUR BANDS AND ONE SELECTION. Ports, nodes, the selected node's devices, and
   the selected device's four child lists. The selection is the whole state of
   this view: it holds ids, never records, so a re-crawl that returns different
   resources cannot leave a stale object being drawn — an id that is gone simply
   selects nothing and the band says so. */
const map = { port: '', node: '', device: '', showAll: false };
const DEVICE_CAP = 40;   /* one node here answers 94; the rest are one click away */

const mbox = (kind, id, tint, name, sub, counts, cls) => `
  <div class="mnode ${cls || ''}" data-mkind="${esc(kind)}" data-mid="${esc(id)}"
       id="m-${esc(kind)}-${esc(id)}" style="--tint:${esc(tint)}" title="${esc(name)}">
    <div class="nm">${name === null ? '' : esc(name)}</div>
    ${sub ? `<div class="sub">${sub}</div>` : ''}
    ${counts ? `<div class="cnt">${counts}</div>` : ''}
  </div>`;

const band = (title, n, tint, bodyHtml) => `
  <div class="band" style="--tint:${esc(tint)}">
    <div class="band-head">${title}${n == null ? '' : `<span class="n">${esc(String(n))}</span>`}</div>
    <div class="band-scroll">${bodyHtml}</div>
  </div>`;

/* Which node did this port serve? Read off the sighting list every record
   already carries, so the edge is drawn from the same fact the Lists view
   prints as "3211·query v1.3" rather than from a second guess at it. */
const seenAt = (rec, port) => rec.where.some(w => String(w.port) === String(port));

function paintMap() {
  const wrap = $('map-wrap');
  if (!wrap) return;
  const nodes = state.buckets.nodes || [];

  $('map-legend').innerHTML = !state.at ? '' :
    LISTS.filter(l => state.buckets[l.key]).map(l =>
      `<span class="key" style="--tint:${esc(l.tint)}">${l.icon} ${esc(l.name.toLowerCase())}</span>`).join('') +
    `<span class="map-hint">a box changes what the band to its right is about</span>`;

  if (!state.at) {
    wrap.innerHTML = `<svg class="map-edges" id="map-edges"></svg>
      <div style="grid-column:1/-1"><p class="note">Nothing has been crawled yet. The map draws
      what the crawl collated — it asks for nothing of its own.</p></div>`;
    return;
  }

  /* The selection, healed against what the last crawl actually returned. */
  if (map.node && !nodes.some(n => n.id === map.node)) { map.node = ''; map.device = ''; }
  if (!map.node && nodes.length) map.node = nodes[0].id;
  const devices = map.node ? (state.devicesOf.get(map.node) || []) : [];
  if (map.device && !devices.some(d => d.id === map.device)) map.device = '';
  if (!map.device && devices.length) map.device = devices[0].id;

  /* ------------------------------------------------------------ band 1 */
  const portsBody = state.roots.map(root => {
    const marks = root.apis.map(a => apiLook(a.name).icon).join(' ');
    const tint = root.reached ? (root.ours ? '#f0883e' : '#79c0ff') : '#30363d';
    return mbox('port', String(root.port), tint,
      `${root.reached ? '🔌' : (root.opaque ? '🕶️' : '🚫')} ${state.host}:${root.port}${root.ours ? ' ⭐' : ''}`,
      root.reached ? `${marks} ${esc(root.apis.map(a => a.name).join(' · '))}`
                   : (root.opaque ? 'answered · opaque' : 'no NMOS surface'),
      '', (map.port && map.port !== String(root.port)) ? 'dim' : (map.port ? 'sel' : ''));
  }).join('') || `<div class="empty">no port was asked.</div>`;

  /* ------------------------------------------------------------ band 2 */
  const nodesBody = nodes.map(node => {
    const kids = (state.devicesOf.get(node.id) || []).length;
    const ours = node.where.some(w => w.ours);
    const hidden = map.port && !seenAt(node, map.port);
    return mbox('node', node.id, ours ? '#f0883e' : tintFor('nodes'),
      `${iconFor('nodes')} ${label(node.row)}${ours ? ' ⭐' : ''}`,
      `<code>${esc(node.where.map(w => w.port).join(' '))}</code>`,
      `📦 <b>${kids}</b> device${kids === 1 ? '' : 's'}`,
      `${hidden ? 'dim' : ''} ${node.id === map.node ? 'sel' : ''}`);
  }).join('') || `<div class="empty">no node answered.</div>`;

  /* ------------------------------------------------------------ band 3 */
  const shown = map.showAll ? devices : devices.slice(0, DEVICE_CAP);
  const counts = (id) => [['senders', state.sendersOf], ['receivers', state.receiversOf],
                          ['sources', state.sourcesOf], ['flows', state.flowsOf]]
    .map(([k, m]) => `${iconFor(k)} <b>${(m.get(id) || []).length}</b>`).join('  ');
  let devicesBody = shown.map(dev => mbox('device', dev.id,
      state.orphans.has(dev.id) ? 'var(--warn)' : tintFor('devices'),
      `${iconFor('devices')} ${label(dev.row)}`,
      state.orphans.has(dev.id) ? '⚠️ orphan — its node was not seen' : '',
      counts(dev.id), dev.id === map.device ? 'sel' : '')).join('');
  if (devices.length > shown.length) {
    devicesBody += `<div class="map-more" data-mkind="more" data-mid="all">▾ ${devices.length - shown.length} more device${devices.length - shown.length === 1 ? '' : 's'}</div>`;
  }
  if (!devices.length) devicesBody = `<div class="empty">${nodes.length ? 'this node registered no devices.' : 'nothing to open.'}</div>`;

  /* ------------------------------------------------------------ band 4 */
  const kidBands = [['senders', state.sendersOf], ['receivers', state.receiversOf],
                    ['sources', state.sourcesOf], ['flows', state.flowsOf]];
  let kidsBody = '';
  if (map.device) {
    kidsBody = kidBands.map(([key, holder]) => {
      const recs = holder.get(map.device) || [];
      if (!recs.length) return '';
      return `<div class="band-head" id="m-group-${esc(key)}" style="--tint:${esc(tintFor(key))};margin-top:6px">
                ${iconFor(key)} ${esc(key)}<span class="n">${recs.length}</span></div>` +
        recs.map(r => mbox('kid', r.id, tintFor(key), `${iconFor(key)} ${label(r.row)}`,
          tagsOf(r.row) || `<code>${esc(r.id)}</code>`, '', 'flat')).join('');
    }).join('');
  }
  if (!kidsBody) kidsBody = `<div class="empty">nothing hangs off this device.</div>`;

  /* ------------------------------------------------------------ band 5

     THE WIRES, AND THE TWO WAYS THIS PANEL CAN BE EMPTY. A patch made on a node
     that never registered is visible here and nowhere else in this shell, so an
     empty band must say WHICH emptiness it is: nothing was read, or nothing is
     patched. They are different findings and it would otherwise be one blank
     panel. A dash is not a zero. */
  const wc = state.wireCensus || { receivers: {}, senders: {} };
  const seen = (k) => (wc.receivers[k] || 0) + (wc.senders[k] || 0);
  const unread = seen('unread'), idle = seen('idle');
  let wiresBody;
  if (state.wires && state.wires.length) {
    wiresBody = state.wires.map(w => {
      const s = state.byId.get(w.senderId), r = state.byId.get(w.receiverId);
      const both = w.by.size > 1;
      return mbox('wire', `${w.senderId}>${w.receiverId}`,
        w.active ? 'var(--good)' : '#8b949e',
        `${iconFor('senders')} ${s ? label(s.row) : '(sender not collated)'}` +
        ` → ${iconFor('receivers')} ${r ? label(r.row) : '(receiver not collated)'}`,
        `<span class="tag ${w.active ? 'send' : ''}">${w.active ? '▶️ active' : '⏸️ inactive'}</span>` +
        `<span class="tag ${both ? 'cls' : 'dup'}">${both
            ? '🤝 both ends agree'
            : `☝️ ${[...w.by][0]} end only`}</span>`,
        `<code>${esc([...w.ports].join(' '))}</code>`, 'flat');
    }).join('');
  } else if (!unread && !idle) {
    wiresBody = `<div class="empty">no sender or receiver was collated — there is nothing to have a subscription.</div>`;
  } else if (idle) {
    wiresBody = `<div class="empty">🔎 <b>read, and nothing is patched.</b><br>` +
      `${idle} resource${idle === 1 ? '' : 's'} reported a subscription naming nobody` +
      `${unread ? `, and ${unread} carried no subscription field at all` : ''}.<br>` +
      `<small>This is a statement about the bench, not about the crawl.</small></div>`;
  } else {
    wiresBody = `<div class="empty">⚠️ <b>not read.</b><br>` +
      `${unread} resource${unread === 1 ? '' : 's'} carried no <code>subscription</code> field, ` +
      `and none reported one that was empty.<br>` +
      `<small>Nothing can be said about what is patched.</small></div>`;
  }
  const wireCount = state.wires ? state.wires.length : null;

  wrap.innerHTML = `<svg class="map-edges" id="map-edges"></svg>` +
    band('🔌 Ports', state.roots.length, '#79c0ff', portsBody) +
    band(`${iconFor('nodes')} Nodes`, nodes.length, tintFor('nodes'), nodesBody) +
    band(`${iconFor('devices')} Devices`, devices.length, tintFor('devices'), devicesBody) +
    band('🧷 On this device', null, '#8b949e', kidsBody) +
    band('🔗 Wires', wireCount, 'var(--good)', wiresBody);

  drawEdges();
}

/* THE EDGES, MEASURED. A hidden view has no geometry — every rect is zero — so
   this is called when the map is shown as well as when it is painted, and it
   bails rather than drawing a fan of curves into the top-left corner. */
function drawEdges() {
  const wrap = $('map-wrap'), svg = $('map-edges');
  if (!wrap || !svg || !wrap.closest('.view').classList.contains('active')) return;
  const frame = wrap.getBoundingClientRect();
  if (!frame.width) return;
  svg.setAttribute('viewBox', `0 0 ${frame.width} ${frame.height}`);

  const anchor = (id, side) => {
    const el = document.getElementById(id);
    if (!el) return null;
    const r = el.getBoundingClientRect();
    if (!r.width) return null;
    /* A box scrolled out of its band would otherwise be joined by a curve
       through the band's chrome; it is dropped instead. */
    const hold = el.closest('.band-scroll');
    if (hold) {
      const h = hold.getBoundingClientRect();
      if (r.bottom < h.top + 2 || r.top > h.bottom - 2) return null;
    }
    return { x: (side === 'right' ? r.right : r.left) - frame.left,
             y: r.top + r.height / 2 - frame.top };
  };

  const edges = [];
  const nodes = state.buckets.nodes || [];
  nodes.forEach(node => {
    node.where.forEach(w => edges.push([`m-port-${w.port}`, `m-node-${node.id}`,
      w.ours ? '#f0883e' : '#79c0ff', node.id === map.node ? .8 : .22]));
  });
  (map.node ? (state.devicesOf.get(map.node) || []) : []).forEach(dev => {
    edges.push([`m-node-${map.node}`, `m-device-${dev.id}`, tintFor('devices'),
      dev.id === map.device ? .85 : .25]);
  });
  ['senders', 'receivers', 'sources', 'flows'].forEach(key => {
    if (map.device) edges.push([`m-device-${map.device}`, `m-group-${key}`, tintFor(key), .8]);
  });

  svg.innerHTML = edges.map(([from, to, colour, alpha]) => {
    const a = anchor(from, 'right'), b = anchor(to, 'left');
    if (!a || !b) return '';
    const dx = Math.max(20, (b.x - a.x) * 0.45);
    return `<path d="M${a.x},${a.y} C${a.x + dx},${a.y} ${b.x - dx},${b.y} ${b.x},${b.y}"
              fill="none" stroke="${colour}" stroke-opacity="${alpha}" stroke-width="1.5"/>`;
  }).join('');
}

let edgeTick = 0;
window.addEventListener('resize', () => { clearTimeout(edgeTick); edgeTick = setTimeout(drawEdges, 120); });
document.addEventListener('scroll', () => { clearTimeout(edgeTick); edgeTick = setTimeout(drawEdges, 60); }, true);

function paintProgress() {
  const pct = Math.min(100, Math.round(100 * state.points.length / state.budget));
  $('barfill').style.width = state.running ? `${pct}%` : '0';
  $('progress').textContent = state.running
    ? `${state.points.length}/${state.budget} reads${state.abort ? ' — stopping' : ''}` : '';
}

function paintPoints() {
  const kindClass = (p) => {
    if (p.kind === 'no answer' || p.kind === 'timeout') return 's-bad';
    if (p.kind === 'answered · opaque') return 's-dim';
    if (p.kind === 'refused' || p.kind === 'no x-nmos' || p.kind === 'not json') return 's-warn';
    return 's-ok';
  };
  /* The mark says which of the four outcomes it was at a glance; the status
     code beside it stays, because a 404 and a 501 are not the same finding. */
  const kindIcon = (p) => ({ 's-bad': '❌', 's-dim': '🕶️', 's-warn': '⚠️', 's-ok': '✅' })[kindClass(p)];
  $('point-rows').innerHTML = state.points.length ? state.points.map(p => `
    <tr>
      <td class="num">${p.n}</td>
      <td class="mono"><a href="${esc(p.url)}" target="_blank" rel="noopener" style="color:#79c0ff">${esc(p.url.replace(/^http:\/\//, ''))}</a></td>
      <td>${esc(p.what)}</td>
      <td class="${kindClass(p)}">${kindIcon(p)} ${esc(p.status || '—')} ${esc(p.kind || '')}${p.note ? ` <span class="s-dim">${esc(p.note)}</span>` : ''}</td>
      <td class="num">${p.ms || '—'}</td>
      <td class="num">${esc(p.yield || '')}</td>
    </tr>`).join('') : `<tr><td colspan="6" class="s-dim">no crawl yet</td></tr>`;

  const ok = state.points.filter(p => p.status >= 200 && p.status < 300).length;
  const silent = state.points.filter(p => p.kind === 'no answer' || p.kind === 'timeout').length;
  const slow = state.points.reduce((m, p) => Math.max(m, p.ms || 0), 0);
  const total = state.points.reduce((n, p) => n + (p.ms || 0), 0);
  $('point-vitals').innerHTML = [
    ['reads', state.points.length], ['answered', ok],
    ['refused or absent', state.points.length - ok - silent], ['silent', silent],
    ['slowest ms', slow], ['total ms', total]
  ].map(([k, v]) => `<div class="vital"><div class="v ${v ? '' : 'none'}">${v}</div><div class="k">${esc(k)}</div></div>`).join('');
}

