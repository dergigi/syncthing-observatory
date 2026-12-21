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
  const sections = groups.map((group,i) => {
    if (!group.length) return "";
    group.sort((a,b) => a.name.localeCompare(b.name));
    return '<section class="device-group"><h2>' + headings[i] + ' · ' + group.length +
      '</h2><div class="grid">' + group.map(item => {
        const {report,links,seen} = item;
        const state = report ? stale(report) ? badge("Stale","hold") : badge("Reporting","good") :
          links.length ? badge("Connected","good") : badge(seen.length ? "No connection" : "Unknown");
        const note = report ? 'Last report ' + time(report.updated) : links.length ?
          'Connected to ' + esc(links.join(", ")) : seen.length ? 'Known to ' + esc(seen.join(", ")) : 'Last known report only';
        const shared = rows.filter(row => item.folders.has(row.id));
        return '<article><div class="line"><h3>' + esc(item.name) + '</h3>' + state +
          '</div><small>' + esc(item.id.slice(0,7)) + ' · ' + note + '</small><div class="shares">' +
          (shared.map(folder).join("") || '<small>No known shared folders</small>') + '</div></article>';
      }).join("") + '</div></section>';
  }).join("");
  return '<p>Overview shows devices that report directly. Peer connections and shared folders come from those reports. A peer can be online elsewhere.</p>' +
    (sections || empty("No matching device reports."));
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
  if (mapVisible) diskMap.render();
  else $("#content").innerHTML = [overview, storage, activity, activity, devices][view](filtered);
  if ($(".panel")) $(".panel").scrollLeft = scroll;
  if ($("dialog").open) detail();
  if (focusedId) {
    const index = rows.find(row => row.id === focusedId)?.index;
    const scope = $("dialog").open ? "#detail" : "#content";
    $(scope + ' [data-pin="' + index + '"]')?.focus({preventScroll:true});
  }
}
nav.forEach((button,index) => button.onclick = () => {
  view = index;
  nav.forEach(b => b.setAttribute("aria-pressed", String(b === button)));
  render();
});
$("input").oninput = render;
$("#content").onclick = e => {
  if (view === 1 && diskMap.enabled) return diskMap.click(e);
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
poll();
