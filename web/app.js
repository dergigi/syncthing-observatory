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
const pinKey = "syncthing-dashboard.pins";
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
const stale = r => disconnected || r.error || Date.now()/1000 - r.updated > 65;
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
function source(r) {
  const d = r.data, bad = entries(r).filter(([,f]) => f.issue || f.state === "unknown").length;
  const state = !d ? badge(r.error || "Connecting", r.error ? "bad" : "") :
    stale(r) ? badge("Stale", "hold") : bad ? badge(bad + " issues", "bad") : badge("Reporting", "good");
  return '<article><div class="line"><h2>' + esc(r.label) + '</h2>' + state + '</div>' +
    (d ? '<p>' + entries(r).length + ' folders · ' + Object.values(d.links).filter(Boolean).length +
      ' connections · ' + time(r.updated) + '</p>' + Object.values(d.volumes).map(disk).join("") : "") +
    (r.error ? '<p>' + esc(r.error) + '</p>' : '') + '</article>';
}
function progress(f) {
  if (!isTransfer(f)) return "";
  return (f.globalBytes && f.needBytes != null ?
    meter(1 - f.needBytes/f.globalBytes, "transfer", "Estimated bytes complete") : "") +
    '<small>' + bytes(f.needBytes) + ' left · ' + count(f.needFiles) + ' files</small>';
}
function overview(filtered) {
  if (!filtered.length) return empty("No matching folders reported.");
  return '<div class="panel"><table><thead><tr><th>Folder</th>' +
    reports.map(r => '<th>' + esc(r.label) + (r.data && !stale(r) ? '' : ' · unavailable') + '</th>').join("") +
    '</tr></thead><tbody>' + filtered.map(row => '<tr><td><div class="folder-name">' + pinButton(row) +
      '<div>' + folder(row) + '<small>' + bytes(row.size) + ' indexed</small></div></div></td>' +
      reports.map(r => {
        const f = r.data?.folders[row.id];
        return '<td>' + (!r.data ? "Unknown" : !f ? "—" : '<button data-index="' + row.index + '">' +
          (stale(r) ? badge("Stale") : status(f) + progress(f)) + '</button>') + '</td>';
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
  for (const r of reports) {
    if (!r.data || stale(r)) {
      if (view === 3 && matches(r.label)) cards.push('<article><h2>' + esc(r.label) + '</h2><p>' +
        esc(r.error || "No recent report") + '</p></article>');
      continue;
    }
    for (const row of filtered) {
      const f = r.data.folders[row.id];
      if (!f || !(view === 2 ? isTransfer(f) || f.state === "paused" : f.issue || f.state === "unknown")) continue;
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
const deviceIcon = direct => '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
  (direct ? '<rect x="3" y="3" width="18" height="7" rx="2"/><rect x="3" y="14" width="18" height="7" rx="2"/><path d="M7 6.5h2M7 17.5h2"/>' :
    '<circle cx="12" cy="5" r="3"/><circle cx="5" cy="18" r="3"/><circle cx="19" cy="18" r="3"/><path d="M10 8l-4 7m8-7 4 7M8 18h8"/>') + '</svg>';
function devicePanel(item) {
  const {id,report,folders} = item;
  const direct = !!report;
  const icon = '<span class="device-icon">' + deviceIcon(direct) + '</span>';
  const identity = '<div class="identity">' + icon + '<div><h2>' + esc(item.name) + '</h2><p>' +
    (direct ? (stale(report) ? "Last report " : "Direct report at ") + time(report.updated) :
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
    if (!matches(...item.names, item.id, ...labels)) continue;
    item.name = item.report?.label || [...item.names][0] || item.id.slice(0,7);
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
        '<span class="presence ' + state + '"></span><span>' + esc(item.name) +
        '<small>' + esc(item.id.slice(0,7)) + '</small></span><b title="Shared folders">' +
        item.folders.size + '</b></button>';
    }).join("");
  }).join("");
  return '<div class="device-filter">' + filters + '</div>' + (current ?
    '<div class="directory"><div class="roster">' + roster + '</div>' + devicePanel(current) + '</div>' :
    empty("No devices match this filter.")) +
    '<p class="device-note">Only direct reports appear in Overview. A peer without a connection here may be online elsewhere.</p>';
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
      if (reports.some(other => other.data?.id === id)) continue;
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
  $("#live").textContent = disconnected ? "Dashboard disconnected" : live + " of " + reports.length + " sources live";
  $("#sources").hidden = view === 1 || view === 4;
  $("#sources").innerHTML = $("#sources").hidden ? "" : reports.map(source).join("");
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
  const scroll = $(".panel")?.scrollLeft || 0;
  $("#storage-mode").hidden = view !== 1;
  const mapVisible = view === 1 && diskMap.enabled;
  $("input").hidden = mapVisible;
  const rosterTop = $(".roster")?.scrollTop || 0;
  const profileTop = $(".device-profile")?.scrollTop || 0;
  if (mapVisible) diskMap.render();
  else $("#content").innerHTML = [overview, storage, activity, activity, devices][view](filtered);
  if ($(".roster")) {
    $(".roster").scrollTop = rosterTop;
    $(".device-profile").scrollTop = profileTop;
    if (focused.dataset.device || focused.dataset.group) {
      const attr = focused.dataset.device ? "device" : "group";
      $('[data-' + attr + '="' + CSS.escape(focused.dataset[attr]) + '"]')?.focus({preventScroll:true});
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
function showPage(index) {
  view = index;
  nav.forEach((b,i) => b.setAttribute("aria-pressed", String(i === view)));
  $("input").value = "";
  render();
}
nav.forEach((button,index) => button.onclick = () => {
  location.hash = pages[index];
});
window.onhashchange = () => showPage(Math.max(0,pages.indexOf(location.hash.slice(1))));
$("input").oninput = render;
$("#content").onclick = e => {
  if (view === 1 && diskMap.enabled) return diskMap.click(e);
  const peer = e.target.closest("[data-device]");
  const group = e.target.closest("[data-group]");
  if (peer || group) {
    if (peer) chosenDevice = peer.dataset.device;
    if (group) {
      deviceGroup = Number(group.dataset.group);
      if ($(".roster")) $(".roster").scrollTop = 0;
    }
    if ($(".device-profile")) $(".device-profile").scrollTop = 0;
    render();
    if (peer && matchMedia("(max-width:680px)").matches) $(".device-profile").scrollIntoView({block:"start"});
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
    const result = await fetch("/api/snapshot", {headers:{"X-Dashboard":"1"}, signal:AbortSignal.timeout(5000)});
    if (!result.ok) throw Error();
    reports = await result.json();
    disconnected = false;
  } catch {
    disconnected = true;
  }
  render();
  setTimeout(poll, 5000);
}
window.onhashchange();
poll();
