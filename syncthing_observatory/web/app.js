"use strict";
const $ = selector => document.querySelector(selector);
const nav = [...document.querySelectorAll("nav button")];
const esc = value => String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;")
  .replaceAll(">", "&gt;").replaceAll('"', "&quot;");
const count = n => n == null ? "—" : n.toLocaleString();
const time = n => new Date(n * 1000).toLocaleTimeString();
function bytes(n) {
  if (n == null) return "—";
  const i = Math.max(0, Math.min(5, Math.floor(Math.log10(n || 1) / 3)));
  return (n / 1000 ** i).toLocaleString(undefined, {maximumFractionDigits: 1}) +
    " " + ["B", "KB", "MB", "GB", "TB", "PB"][i];
}
const badge = (text, tone = "") => '<span class="status ' + tone + '">' + esc(text) + '</span>';
const meter = (fraction, tone, name) => '<progress class="' + tone + '" max="1" value="' +
  Math.min(1, Math.max(0, fraction)) + '" aria-label="' + name + '"></progress>';
let reports = [], rows = [], view = 0, selected = null, disconnected = false;
const pinKey = "syncthing-observatory.pins";
function loadPins() {
  try {
    const saved = JSON.parse(localStorage.getItem(pinKey));
    if (Array.isArray(saved)) return new Set(saved.filter(id => typeof id === "string"));
  } catch { /* Keep pinning available when browser storage is disabled. */ }
  return new Set();
}
let pins = loadPins();
function pinButton(row) {
  const pinned = pins.has(row.id);
  return '<button class="pin" data-pin="' + row.index + '" aria-pressed="' + pinned +
    '" aria-label="Pin ' + esc(row.name) + '" title="' + (pinned ? "Unpin folder" : "Pin folder") + '">' +
    '<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true" stroke="currentColor" ' +
    'stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">' +
    '<path d="M14 3l7 7-3 1-4 4v4l-9-9h4l4-4zM10 14l-7 7"/></svg></button>';
}
function togglePin(row) {
  if (pins.has(row.id)) pins.delete(row.id);
  else pins.add(row.id);
  try {
    localStorage.setItem(pinKey, JSON.stringify([...pins]));
    $("#pin-warning").hidden = true;
  } catch {
    $("#pin-warning").hidden = false;
  }
  render();
}
window.addEventListener("storage", event => {
  if (event.key === pinKey || event.key === null) {
    pins = loadPins();
    render();
  }
});
const stale = r => disconnected || r.error || Date.now()/1000 - r.updated > (r.local ? 90 : 180);
const status = f => {
  if (f.issue) return badge(f.issue, f.issue === "Local changes" ? "hold" : "bad");
  if (f.state === "paused") return badge("Paused", "hold");
  if (f.state === "idle") return f.needTotalItems || f.needBytes || f.needDeletes ?
    badge("Waiting", "hold") : badge("Up to date", "good");
  if (!f.state || f.state === "unknown") return badge("Unknown");
  const names = {"sync-preparing":"Preparing", syncing:"Syncing", scanning:"Scanning"};
  return badge(names[f.state] || f.state, "busy");
};
const isTransfer = f => !f.issue && f.state !== "paused" &&
  (f.state?.startsWith("sync") || f.needTotalItems || f.needBytes || f.needDeletes);
const matches = (...words) => words.join(" ").toLowerCase().includes($("input").value.trim().toLowerCase());
const entries = r => Object.entries(r.data?.folders || {});
const hasIssue = f => f.issue || f.state === "unknown";
let issueDevice = null;
const folder = row => '<button class="folder" data-index="' + row.index + '">' + esc(row.name) + '</button>';
const empty = text => '<p class="empty">' + text + '</p>';
function volumeName(v) {
  const kind = v.internal == null ? "" : v.internal ? "Internal" : "External";
  return esc([kind, v.name].filter(Boolean).join(" · ") || "Volume");
}
function disk(v) {
  return '<div class="disk"><h3>' + volumeName(v) + '</h3><div class="line"><b>' + bytes(v.free) + ' free</b><span>of ' +
    bytes(v.total) + '</span></div>' + meter(1 - v.free / v.total,
    v.free / v.total < .05 ? "low" : "", "Space used or reserved") + '</div>';
}
function issueLink(r, total) {
  const label = count(total) + (total === 1 ? " issue" : " issues");
  return '<a class="status bad issue-link" href="#issues/' + encodeURIComponent(r.data.id) +
    '" aria-label="View ' + label + ' on ' + esc(r.label) + '">' + label + '</a>';
}
function source(r) {
  const d = r.data, bad = entries(r).filter(([,f]) => hasIssue(f)).length;
  const state = !d ? badge(r.error || "Connecting", r.error ? "bad" : "") :
    stale(r) ? badge("Stale", "hold") : bad ? issueLink(r, bad) : badge("Reporting", "good");
  return '<article><div class="line"><h2>' + esc(r.label) + '</h2>' + state + '</div>' +
    (d ? '<p>' + (r.local ? "Local" : "Synced report") + ' · ' + entries(r).length + ' folders · ' +
      Object.values(d.links).filter(Boolean).length + ' connections · ' +
      (stale(r) ? new Date(r.updated*1000).toLocaleString() : time(r.updated)) + '</p>' +
      Object.values(d.volumes).map(disk).join("") : "") +
    (r.error ? '<p>' + esc(r.error) + '</p>' : '') + '</article>';
}
function progress(f) {
  if (!isTransfer(f)) return "";
  return (f.globalBytes && f.needBytes != null ?
    meter(1 - f.needBytes/f.globalBytes, "transfer", "Estimated bytes complete") : "") +
    '<small>' + bytes(f.needBytes) + ' left · ' + count(f.needFiles) + ' files</small>';
}
function overview(filtered) {
  if (!reports.some(r => r.data)) {
    if (disconnected) return empty("Waiting for the local Observatory server. It will reconnect automatically.");
    if (!reports.some(r => r.error)) return empty("Looking for Syncthing…");
    return empty("Start Syncthing under the same user account as Observatory and check that its web interface is enabled. Retrying automatically.");
  }
  if (!rows.length) return empty("Add a folder in Syncthing to see it here.");
  if (!filtered.length) return empty("No matching folders reported.");
  const local = !stale(reports[0]) ? reports[0].data : null;
  const peers = local ? Object.keys(local.links).filter(id => local.links[id] &&
    !reports.some(r => r.data?.id === id && !stale(r))) : [];
  const intro = local ? '<div class="peer-intro"><p>' + peers.length +
    ' connected peers. Estimates come from this device’s index.</p><a href="#devices">View swarm</a></div>' : '';
  return intro + '<div class="panel"><table><thead><tr><th>Folder</th>' +
    reports.map(r => '<th>' + esc(r.label) + (r.data && !stale(r) ? '' : ' · unavailable') + '</th>').join("") +
    peers.map(id => '<th>' + esc(local.names[id] || id.slice(0,7)) + '<small>Peer estimate</small></th>').join("") +
    '</tr></thead><tbody>' + filtered.map(row => '<tr><td><div class="folder-name">' + pinButton(row) +
      '<div>' + folder(row) + '<small>' + bytes(row.size) + ' indexed</small></div></div></td>' +
      reports.map(r => {
        const f = r.data?.folders[row.id];
        return '<td>' + (!r.data ? "Unknown" : !f ? "—" : '<button data-index="' + row.index + '">' +
          (stale(r) ? badge("Stale") : status(f) + progress(f)) + '</button>') + '</td>';
      }).join("") + peers.map(id => {
        const peer = local.folders[row.id]?.peers[id];
        if (!peer) return '<td>—</td>';
        const value = peer.remoteState === "valid" && peer.completion != null ?
          Math.floor(peer.completion*100)/100 + "%" : esc(peer.remoteState || "Unknown");
        return '<td><button data-index="' + row.index + '">' + value + '</button></td>';
      }).join("") + '</tr>').join("") + '</tbody></table></div>';
}
function storage() {
  const cards = [];
  for (const r of reports) {
    const volumes = [];
    for (const [id,v] of Object.entries(r.data?.volumes || {})) {
      const folders = entries(r).filter(([,f]) => f.volume === id).sort((a,b) => b[1].localBytes-a[1].localBytes);
      if (!matches(r.label, v.name, ...folders.map(([,f]) => f.label))) continue;
      volumes.push('<section class="volume">' + disk(v) +
        '<p>Indexed locally</p>' + folders.map(([key,f]) => '<div class="row line">' +
          folder(rows.find(row => row.id === key)) + '<span>' + bytes(f.localBytes) + '</span></div>').join("") + '</section>');
    }
    if (volumes.length) cards.push('<article><div class="line"><h2>' + esc(r.label) +
      (stale(r) ? " · stale" : "") + '</h2>' + badge(volumes.length + (volumes.length === 1 ? " volume" : " volumes")) +
      '</div>' + volumes.join("") + '</article>');
  }
  return '<p>Only disks with accessible folder paths are listed. Nested folders can overlap. Red bars indicate less than 5% available.</p><br>' +
    '<div class="grid">' + cards.join("") + '</div>' + (cards.length ? '' : empty("No matching disks reported."));
}
const advice = {
  "Low disk space":"Check free space on the folder and database volumes against Syncthing’s minimums.",
  "Access denied":"Check the service account’s access to this volume.",
  "Missing path":"Check the mount and configured path before creating a folder.",
  "Missing marker":"Verify the correct disk is mounted and the folder marker is intact.",
  "Local changes":"Compare local changes with a trusted copy before reverting anything.",
  "Transfer errors":"Inspect failed items in the source’s Syncthing interface."
};
function activity(filtered) {
  const cards = [];
  if (issueDevice && !reports.some(r => r.data?.id === issueDevice))
    return empty("No report available for this device.");
  for (const r of reports) {
    if (issueDevice && r.data?.id !== issueDevice) continue;
    if (!r.data || stale(r)) {
      if (view === 3 && matches(r.label)) cards.push('<article><h2>' + esc(r.label) + '</h2><p>' +
        esc(r.error || "No recent report") + '</p></article>');
      continue;
    }
    for (const row of filtered) {
      const f = r.data.folders[row.id];
      if (!f || !(view === 2 ? isTransfer(f) || f.state === "paused" : hasIssue(f))) continue;
      cards.push('<article><div class="line">' + folder(row) + status(f) + '</div><b>' +
        esc(r.label) + '</b>' + progress(f) + '<p>' + (view === 3 ?
          advice[f.issue] || "Check folder status in Syncthing." : f.state === "paused" ?
          "Syncthing is paused. External copies are not tracked." :
          count(f.localFiles) + ' files indexed here · ' + bytes(f.localBytes)) + '</p></article>');
    }
  }
  return cards.length ? '<div class="grid">' + cards.join("") + '</div>' :
    empty(view === 2 ? "No matching transfers in current reports." : "No matching issues reported.");
}
let chosenDevice = null, deviceGroup = -1;
let includeKnown = false;
const typeIcons = {
  Server:'<rect x="3" y="3" width="18" height="7" rx="2"/><rect x="3" y="14" width="18" height="7" rx="2"/><path d="M7 6.5h2M7 17.5h2"/>',
  NAS:'<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 7v7m4-7v7m4-7v7M8 17h.1m4 0h.1m4 0h.1"/>',
  Laptop:'<rect x="4" y="4" width="16" height="12" rx="2"/><path d="M4 16l-2 3h20l-2-3"/>',
  Desktop:'<rect x="2" y="4" width="20" height="13" rx="2"/><path d="M12 17v4m-5 0h10"/>',
  Computer:'<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m6 9 3 3-3 3m6 0h4"/>',
  Phone:'<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18.5h2"/>',
  Tablet:'<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M12 18.5h.1"/>',
  Unknown:'<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 4 3c-1 .5-1 1-1 2m0 3h.1"/>'
};
const types = Object.keys(typeIcons);
const typeKey = "syncthing-observatory.device-types";
function loadTypes() {
  try {
    const saved = JSON.parse(localStorage.getItem(typeKey));
    return new Map(Object.entries(saved || {}).filter(([,type]) => types.includes(type)));
  } catch { return new Map(); }
}
let overrides = loadTypes(), typeWarning = false;
function classify(item) {
  const manual = overrides.get(item.id);
  if (manual) return {type:manual, origin:"This browser"};
  const saved = reports.map(r => r.deviceTypes?.[item.id]).find(type => types.includes(type));
  if (saved) return {type:saved, origin:"Inventory"};
  const patterns = [
    ["Tablet", /\b(tablet|ipad\w*|galaxy tab)\b/],
    ["Phone", /\b(phone|iphone\w*|smartphone|pixel *(?:[0-9]\w*|fold)|galaxy [asz]\d+\w*)\b/],
    ["NAS", /\b(nas|diskstation|truenas|qnap|synology)\b/],
    ["Laptop", /\b(notebook|laptop|macbook\w*|thinkpad\w*|chromebook|elitebook)\b/],
    ["Desktop", /\b(desktop|imac|mac mini|workstation)\b/],
    ["Server", /\b(server|vps|homeserver|fileserver)\b/],
    ["Computer", /\bpc\b/]
  ];
  const names = [...item.names].join(" ").replaceAll("_"," ").toLowerCase();
  const guesses = patterns.filter(([,pattern]) => pattern.test(names));
  return guesses.length === 1 ? {type:guesses[0][0],origin:"Estimated"} : {type:"Unknown",origin:"Unclassified"};
}
function typeEditor(item) {
  return '<label class="type-picker">Device type<select data-type-id="' + esc(item.id) + '">' +
    '<option value="">Automatic</option>' + types.map(type => '<option' +
      (overrides.get(item.id) === type ? " selected" : "") + '>' + type + '</option>').join("") +
    '</select></label><small>' + (typeWarning ? "Temporary · storage unavailable" :
      overrides.has(item.id) ? "Saved in this browser" : item.type + " · " + item.origin) + '</small>';
}
function swarm(known, visible) {
  const selected = known.get(chosenDevice);
  const links = new Map(), adjacent = new Set();
  for (const r of reports) {
    if (!r.data || stale(r)) continue;
    const from = r.data.id;
    for (const to of Object.keys(r.data.names)) {
      if (from === to || !known.has(to)) continue;
      const live = r.data.links[to];
      const incident = from === chosenDevice || to === chosenDevice;
      if (!live && !(incident && (includeKnown || (!selected?.report && !selected?.links.length)))) continue;
      const key = JSON.stringify([from,to].sort());
      if (!links.has(key) || live) links.set(key,{from,to,live,incident});
      if (incident) adjacent.add(from === chosenDevice ? to : from);
    }
  }
  const all = [...known.values()].sort((a,b) => a.name.localeCompare(b.name) || a.id.localeCompare(b.id));
  const sources = all.filter(x => x.report);
  const peers = all.filter(x => !x.report && x.links.length);
  const quiet = all.filter(x => !x.report && !x.links.length &&
    (includeKnown || x === selected || ((deviceGroup === 2 || $("input").value.trim()) && visible.includes(x))));
  const positions = new Map();
  const width = Math.max(1000,Math.ceil(peers.length/2)*148,sources.length*110);
  const height = Math.max(444,Math.ceil(peers.length/2)*77,sources.length*70);
  function orbit(group,rx,ry,angle) {
    group.forEach((item,i) => {
      const theta = angle + 2*Math.PI*i/group.length;
      positions.set(item.id,[width/2+rx*Math.cos(theta),height/2-9+ry*Math.sin(theta)]);
    });
  }
  orbit(sources,sources.length === 1 ? 0 : width*.155,height*.195,
    sources.length === 2 ? Math.PI : -Math.PI/2);
  if (sources.length === 1) positions.set(sources[0].id,[width/2,height/2-9]);
  orbit(peers,width/2-99,height/2-47,-Math.PI/2);
  const columns = Math.floor(width/166);
  quiet.forEach((item,i) => positions.set(item.id,
    [(i%columns+.5)*width/columns,height+44+Math.floor(i/columns)*78]));
  const fullHeight = height+Math.ceil(quiet.length/columns)*78+(quiet.length ? 18 : 0);
  const filter = new Set(visible.map(item => item.id));
  const edges = [...links.values()].sort((a,b) => Number(a.incident)-Number(b.incident));
  const live = edges.filter(link => link.live && (!selected || link.incident)).length;
  const paths = edges.map(({from,to,live,incident}) => {
    if (!positions.has(from) || !positions.has(to)) return "";
    const [x,y] = positions.get(from), [u,v] = positions.get(to);
    const bend = (known.get(from).report && known.get(to).report) ? 0 : Math.abs(u-x) > width*.42 ? .26 : .115;
    const path = 'M' + x + ' ' + y + ' Q' + ((x+u)/2+(y-v)*bend) + ' ' +
      ((y+v)/2+(u-x)*bend) + ' ' + u + ' ' + v;
    const dim = selected ? !incident : !filter.has(from) && !filter.has(to);
    return '<path class="wire' + (dim ? ' faint' : incident ? ' linked' : '') +
      (live ? '' : ' configured') + '" d="' + path + '"/>';
  }).join("");
  function priority(item) {
    if (!selected) return Number(filter.has(item.id));
    return item === selected ? 2 : Number(adjacent.has(item.id));
  }
  const nodes = all.filter(item => positions.has(item.id)).sort((a,b) => priority(a)-priority(b)).map(item => {
    const [x,y] = positions.get(item.id);
    const direct = !!item.report;
    const r = direct ? 21 : 15;
    const inactive = direct ? stale(item.report) : !item.links.length;
    const label = item.name.length > 21 ? item.name.slice(0,19) + '…' : item.name;
    const span = Math.min(163, Math.max(56, label.length*7.7+16));
    const name = esc(item.name);
    return '<g transform="translate(' + x + ' ' + y + ')" class="vertex' +
      (direct ? ' direct' : '') + (inactive ? ' quiet' : '') + (!priority(item) ? ' faint' : '') +
      '" role="button" tabindex="0" data-device="' + esc(item.id) + '" aria-pressed="' +
      (selected === item) + '" aria-label="' + name + ', ' + item.type + ', ' + item.origin + '"><title>' +
      name + ' · ' + item.type + ' · ' + item.origin + ' · ' + esc(item.id.slice(0,7)) +
      '</title><circle class="halo" r="' + (r+5) + '"/><circle class="core" r="' + r + '"/>' +
      '<svg x="-10.5" y="-10.5" width="21" height="21">' + deviceIcon(item.type) + '</svg>' +
      '<rect x="' + (-span/2) + '" y="' + (r+4) + '" width="' + span + '" height="21" rx="6"/>' +
      '<text y="' + (r+19) + '" text-anchor="middle">' + esc(label) + '</text></g>';
  }).join("");
  return '<section class="swarm" aria-label="Swarm connections"><div class="swarm-top"><div><h2>' +
    (selected ? esc(selected.name) : "Swarm") + '</h2><span>' + live +
    (live === 1 ? ' live connection' : ' live connections') + '</span></div><div>' +
    (selected ? typeEditor(selected) + '<button data-reset>Show all</button>' : '') +
    '<button data-known aria-pressed="' + includeKnown + '">Include inactive peers</button></div></div>' +
    '<div class="network"><svg width="' + width + '" viewBox="0 0 ' + width + ' ' + fullHeight + '" aria-label="Select a device to highlight its connections">' +
    paths + nodes + '</svg></div><div class="map-key"><span>Direct report</span><span>Peer</span>' +
    '<span>Live connection</span>' + (edges.some(edge => !edge.live) ? '<span>Configured only</span>' : '') +
    '<small>Only links seen by reporting devices are shown.</small></div></section>';
}
const deviceIcon = type => '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
  typeIcons[type] + '</svg>';
function devicePanel(item) {
  const {id,report,folders} = item;
  const direct = !!report;
  const icon = '<span class="device-icon">' + deviceIcon(item.type) + '</span>';
  const identity = '<div class="identity">' + icon + '<div><h2>' + esc(item.name) + '</h2><p>' +
    item.type + ' · ' + (direct ? (stale(report) ? "Last report " : "Direct report at ") + time(report.updated) :
    item.links.length ? "Connected peer" : "No connection observed") + '</p></div></div>';
  const links = direct ? Object.entries(report.data.links).filter(([,on]) => on).map(([peer]) =>
    reports.find(r => r.data?.id === peer)?.label || report.data.names[peer] || peer.slice(0,7)) : item.links;
  const summary = direct ? (stale(report) ? "Last observed connections" : "Connected peers") :
    links.length ? "Connected to" : "Known to";
  const partners = direct || links.length ? links : item.seen;
  const connections = '<div class="routes"><h3>' + summary + '</h3><div>' +
    (partners.map(name => '<span>' + esc(name) + '</span>').join("") || "None reported") + '</div></div>';
  const shares = rows.filter(row => folders.has(row.id)).map(row => {
    const f = report?.data.folders[row.id];
    const notes = [];
    if (!direct) for (const r of reports) {
      const peer = r.data?.folders[row.id]?.peers[id];
      if (!peer || stale(r) || !r.data.links[id] || peer.remoteState !== "valid" || peer.completion == null) continue;
      notes.push(esc(r.label) + ' ' + Math.floor(peer.completion*100)/100 + '%');
    }
    return '<div class="device-share"><div>' + pinButton(row) + folder(row) + '</div>' +
      (f ? '<span>' + bytes(f.localBytes) + '</span>' + (stale(report) ? badge("Stale") : status(f)) :
        '<small>' + (notes.join(" · ") || "No estimate") + '</small>') + '</div>';
  }).join("");
  return '<section class="device-profile"><div class="device-heading">' + identity +
    '<span class="id-prefix" title="' + esc(id) + '">' + esc(id.slice(0,7)) + '</span></div>' +
    connections + '<div class="device-folders"><div class="line"><h3>Shared folders (' + folders.size +
    ')</h3><small>' + (direct ? "Local index" : "Estimates by source") + '</small></div>' +
    (shares || empty("No shared folders reported.")) + '</div></section>';
}
function devices() {
  const known = new Map();
  function device(id, name) {
    if (!known.has(id)) known.set(id, {id, names:new Set(), links:[], seen:[], folders:new Set()});
    const item = known.get(id);
    if (name) item.names.add(name);
    return item;
  }
  for (const r of reports) {
    if (!r.data) continue;
    const d = r.data;
    device(d.id, r.label).report = r;
    for (const [id,name] of Object.entries(d.names)) {
      const peer = device(id, name);
      if (id === d.id || stale(r)) continue;
      peer.seen.push(r.label);
      if (d.links[id]) peer.links.push(r.label);
    }
    for (const [id,f] of entries(r)) {
      for (const member of [d.id, ...Object.keys(f.peers)]) device(member).folders.add(id);
    }
  }
  const groups = [[],[],[]];
  for (const item of known.values()) {
    const labels = [...item.folders].map(id => rows.find(row => row.id === id)?.name);
    item.name = item.report?.label || [...item.names][0] || item.id.slice(0,7);
    Object.assign(item, classify(item));
    if (!matches(...item.names, item.id, item.type, ...labels)) continue;
    groups[item.report ? 0 : item.links.length ? 1 : 2].push(item);
  }
  const headings = ["Direct reports", "Connected peers", "Other known peers"];
  groups.forEach(group => group.sort((a,b) => a.name.localeCompare(b.name)));
  const visible = deviceGroup < 0 ? groups.flat() : groups[deviceGroup];
  const current = visible.find(item => item.id === chosenDevice) || visible[0];
  const filters = ["All", "Direct", "Connected peers", "Other peers"].map((label,i) =>
    '<button data-group="' + (i-1) + '" aria-pressed="' + (deviceGroup === i-1) + '">' +
    label + ' <b>' + (i ? groups[i-1].length : groups.flat().length) + '</b></button>').join("");
  const roster = groups.map((group,i) => {
    if (!group.length || (deviceGroup >= 0 && deviceGroup !== i)) return "";
    return '<h3>' + headings[i] + '</h3>' + group.map(item => {
      const state = item.report && stale(item.report) ? "old" : i === 2 ? "away" : "on";
      return '<button data-device="' + esc(item.id) + '" aria-pressed="' + (current === item) + '">' +
        '<span class="roster-icon">' + deviceIcon(item.type) + '<i class="presence ' + state + '"></i></span><span>' + esc(item.name) +
        '<small>' + item.type + (item.origin === "Estimated" ? "?" : "") + ' · ' + esc(item.id.slice(0,7)) + '</small></span><b title="Shared folders">' +
        item.folders.size + '</b></button>';
    }).join("");
  }).join("");
  return (known.size ? swarm(known,visible) : '') + '<div class="device-filter">' + filters + '</div>' + (current ?
    '<div class="directory"><div class="roster">' + roster + '</div>' + devicePanel(current) + '</div>' :
    empty("No devices match this filter.")) +
    '<p class="device-note">Direct reports include local storage. A peer without a connection here may be online elsewhere.</p>';
}
function detail() {
  const row = rows.find(x => x.id === selected);
  if (!row) return;
  const peers = new Map(), direct = [];
  for (const r of reports) {
    const f = r.data?.folders[row.id];
    if (!f) continue;
    direct.push('<div class="row"><div class="line"><b>' + esc(r.label) + '</b>' +
      (stale(r) ? badge("Stale", "hold") : status(f)) + '</div><p>' +
      (r.data.volumes[f.volume] ? volumeName(r.data.volumes[f.volume]) + ' · ' : '') + esc(f.mode) + ' · ' +
      (f.state === "paused" ? "Syncthing paused. External copies are not tracked." :
       count(f.localFiles) + ' local files · ' + bytes(f.localBytes) + ' indexed · ' +
       bytes(f.needBytes) + ' needed · ' + count(f.needDeletes) + ' pending deletions') + '</p>' +
       (stale(r) ? "Last report " + time(r.updated) : progress(f)) + '</div>');
    if (stale(r)) continue;
    for (const [id,p] of Object.entries(f.peers)) {
      if (reports.some(other => other.data?.id === id && !stale(other))) continue;
      const item = peers.get(id) || {name:r.data.names[id] || id.slice(0,7), observations:[]};
      const valid = p.remoteState === "valid" && p.completion != null;
      const value = !r.data.links[id] ? "Disconnected" : valid ?
        (Math.floor(p.completion*100)/100) + "% · " + bytes(p.needBytes) + " left" : p.remoteState || "Unknown";
      item.observations.push(esc(r.label) + " → " + esc(value));
      peers.set(id,item);
    }
  }
  $("#detail").innerHTML = '<div class="folder-name">' + pinButton(row) +
    '<h2 id="name">' + esc(row.name) + '</h2></div><p>' + esc(row.id) +
    '</p><h3>Direct reports</h3>' + direct.join("") +
    '<h3>Peer estimates</h3><p>Each line shows what one device reports. An index cannot verify disk contents.</p>' +
    ([...peers.entries()].map(([id,p]) => '<div class="row"><b>' + esc(p.name) + '</b> · ' +
      esc(id.slice(0,7)) + '<p>' + p.observations.join("<br>") + '</p></div>').join("") || empty("No additional peers."));
}
function render() {
  const focused = document.activeElement;
  const focusedId = rows[focused.dataset.pin]?.id;
  const live = reports.filter(r => r.data && !stale(r)).length;
  $("#live").className = reports.length && live === reports.length ? "ok" : "warn";
  $("#live").textContent = disconnected ? "Observatory disconnected" : live + " of " + reports.length + " sources live";
  $("#sources").hidden = view === 1 || view === 4 || !!issueDevice;
  $("#sources").innerHTML = $("#sources").hidden ? "" : reports.map(source).join("");
  if (focused.matches(".issue-link"))
    [...document.querySelectorAll(".issue-link")].find(a => a.href === focused.href)?.focus({preventScroll:true});
  const unique = new Map();
  for (const r of reports) for (const [id,f] of entries(r)) {
    const row = unique.get(id) || {id, name:f.label, words:[], active:false, size:null};
    row.words.push(r.label, f.label, id, ...Object.keys(f.peers).map(i => r.data.names[i]));
    if (!stale(r) && isTransfer(f)) row.active = true;
    if (f.globalBytes != null && !stale(r)) row.size = Math.max(row.size || 0, f.globalBytes);
    unique.set(id,row);
  }
  const order = new Map([...pins].map((id,i) => [id, i]));
  const rank = row => order.get(row.id) ?? pins.size;
  rows = [...unique.values()].sort((a,b) =>
    rank(a)-rank(b) || b.active-a.active || a.name.localeCompare(b.name));
  rows.forEach((row,index) => row.index = index);
  const filtered = rows.filter(row => matches(...row.words));
  $("#title").textContent = ["Folders · " + filtered.length, "Storage", "Transfers & paused folders", "Issues", "Devices"][view];
  $("#all-issues").hidden = !issueDevice;
  if (issueDevice) {
    const report = reports.find(r => r.data?.id === issueDevice);
    $("#title").textContent += " · " + (report?.label || "Device unavailable");
  }
  const scroll = $(".panel")?.scrollLeft || 0;
  $("#storage-mode").hidden = view !== 1;
  const mapVisible = view === 1 && diskMap.enabled;
  $("input").hidden = mapVisible;
  const rosterTop = $(".roster")?.scrollTop || 0;
  const mapLeft = $(".network")?.scrollLeft;
  const mapFocus = focused.closest(".network");
  const profileTop = $(".device-profile")?.scrollTop || 0;
  if (mapVisible) diskMap.render();
  else $("#content").innerHTML = [overview, storage, activity, activity, devices][view](filtered);
  if ($(".network")) {
    const network = $(".network");
    network.scrollLeft = mapLeft ?? (network.scrollWidth-network.clientWidth)/2;
  }
  if ($(".roster")) {
    $(".roster").scrollTop = rosterTop;
    $(".device-profile").scrollTop = profileTop;
    if (focused.dataset.device || focused.dataset.group) {
      const attr = focused.dataset.device ? "device" : "group";
      const scope = mapFocus ? ".network " : attr === "device" ? ".roster " : "";
      $(scope + '[data-' + attr + '="' + CSS.escape(focused.dataset[attr]) + '"]')?.focus({preventScroll:true});
    }
  }
  if ($(".panel")) $(".panel").scrollLeft = scroll;
  if ($("dialog").open) detail();
  if (focusedId) {
    const index = rows.find(row => row.id === focusedId)?.index;
    const scope = $("dialog").open ? "#detail" : "#content";
    $(scope + ' [data-pin="' + index + '"]')?.focus({preventScroll:true});
  }
}
const pages = ["overview","storage","transfers","issues","devices"];
function showPage() {
  const [page, device] = location.hash.slice(1).split("/");
  view = Math.max(0, pages.indexOf(page));
  issueDevice = page === "issues" && device ? device : null;
  nav.forEach((b,i) => b.setAttribute("aria-pressed", String(i === view)));
  $("input").value = "";
  render();
  if (issueDevice) {
    $("#title").focus({preventScroll:true});
    window.scrollTo(0, 0);
  }
}
nav.forEach((button,index) => button.onclick = () => {
  location.hash = pages[index];
});
window.onhashchange = showPage;
$("input").oninput = () => {
  if (view === 4) chosenDevice = null;
  render();
};
$("#content").onkeydown = e => {
  if (view !== 4 || e.target.matches("select")) return;
  if (e.key === "Escape") { chosenDevice = null; render(); }
  if (e.target.matches(".vertex") && ["Enter"," "].includes(e.key)) {
    e.preventDefault();
    e.target.dispatchEvent(new MouseEvent("click",{bubbles:true}));
  }
};
$("#content").onchange = e => {
  const id = e.target.dataset.typeId;
  if (!id) return;
  if (types.includes(e.target.value)) overrides.set(id,e.target.value);
  else overrides.delete(id);
  try {
    localStorage.setItem(typeKey,JSON.stringify(Object.fromEntries(overrides)));
    typeWarning = false;
  } catch { typeWarning = true; }
  render();
  $(".swarm [aria-pressed=true].vertex")?.focus({preventScroll:true});
};
window.addEventListener("storage", event => {
  if (event.key === typeKey || event.key === null) {
    overrides = loadTypes();
    render();
  }
});
$("#content").onclick = e => {
  if (view === 1 && diskMap.enabled) return diskMap.click(e);
  if (e.target.closest("[data-known]")) { includeKnown = !includeKnown; render(); return; }
  if (e.target.closest("[data-reset]")) {
    chosenDevice = null;
    deviceGroup = -1;
    $("input").value = "";
    render();
    return;
  }
  const peer = e.target.closest("[data-device]");
  const group = e.target.closest("[data-group]");
  const onMap = peer?.closest(".network");
  if (peer || group) {
    if (peer) chosenDevice = onMap && chosenDevice === peer.dataset.device ? null : peer.dataset.device;
    if (onMap) { deviceGroup = -1; $("input").value = ""; }
    if (group) {
      chosenDevice = null;
      deviceGroup = Number(group.dataset.group);
      if ($(".roster")) $(".roster").scrollTop = 0;
    }
    if ($(".device-profile")) $(".device-profile").scrollTop = 0;
    render();
    if (onMap) {
      const row = $('.roster [aria-pressed=true]');
      if (row) $(".roster").scrollTop += row.getBoundingClientRect().top - $(".roster").getBoundingClientRect().top - 45;
    } else if (peer) {
      const node = $('.network [aria-pressed=true]');
      const map = $(".network");
      if (node) map.scrollLeft += node.getBoundingClientRect().left - map.getBoundingClientRect().left - map.clientWidth/2 + node.getBoundingClientRect().width/2;
      if (map.getBoundingClientRect().top < 0) $(".swarm").scrollIntoView({block:"start"});
    }
    return;
  }
  const pin = e.target.closest("[data-pin]");
  if (pin) return togglePin(rows[pin.dataset.pin]);
  const button = e.target.closest("[data-index]");
  if (!button) return;
  selected = rows[button.dataset.index].id;
  detail();
  $("dialog").showModal();
  $("dialog").scrollTop = 0;
};
$("#detail").onclick = e => {
  const pin = e.target.closest("[data-pin]");
  if (pin) togglePin(rows[pin.dataset.pin]);
};
async function poll() {
  try {
    const result = await fetch("/api/snapshot", {headers:{"X-Observatory":"1"}, signal:AbortSignal.timeout(5000)});
    if (!result.ok) throw Error();
    reports = await result.json();
    disconnected = false;
  } catch {
    disconnected = true;
  }
  if (!document.activeElement?.matches("[data-type-id]")) render();
  setTimeout(poll, 5000);
}
window.onhashchange();
poll();
