"use strict";
const diskMap = (() => {
  const palette = ["#28c5ac","#61affd","#af97ff","#ffaf68","#f37898","#f7d362","#8fd88e","#5acddd","#ba87c4"];
  const modes = [...document.querySelectorAll("#storage-mode button")];
  const volumeKey = (device,id) => JSON.stringify([device,id]);
  const tau = 2 * Math.PI;
  let key, volumes, current, roots, choice, scan, trail = [], nodes, active = true;
  function setMode(i) {
    active = i === 0;
    modes.forEach((b,j) => b.setAttribute("aria-pressed", String(j === i)));
  }
  function open(target) {
    key = target;
    reset();
    setMode(0);
  }
  modes.forEach((button,i) => button.onclick = () => {
    setMode(i);
    render();
  });
  const point = (r,a) => [250 + r*Math.sin(a), 250 - r*Math.cos(a)].join(",");
  function arc(start,end,inner,outer,color,attrs = "") {
    if (end <= start) return "";
    end = Math.min(end,start+tau-.00001);
    const large = end-start > Math.PI ? 1 : 0;
    return '<path fill="' + color + '" ' + attrs + ' d="M' + point(outer,start) +
      ' A' + outer + ' ' + outer + ' 0 ' + large + ' 1 ' + point(outer,end) +
      ' L' + point(inner,end) + ' A' + inner + ' ' + inner + ' 0 ' + large +
      ' 0 ' + point(inner,start) + 'Z"/>';
  }
  function slices(items,start,end,level,step,base) {
    let a = start, markup = "";
    const sum = items.reduce((v,n) => v+n.bytes,0);
    items.forEach((n,i) => {
      const b = sum ? a + (end-start)*n.bytes/sum : a;
      const color = base || n.color || palette[i % palette.length];
      const index = nodes.push({n,color})-1;
      const radius = 89 + level*step;
      if (b-a > .001) {
        const gap = Math.min(.009, (b-a)*.06);
        markup += arc(a+gap/2,b-gap/2,radius,radius+step-2,color,
          'data-node="' + index + '" fill-opacity="' + (level ? .96-.1*level-.06*(i%3) : 1) + '"');
        if (n.children?.length && level < 3) markup += slices(n.children,a,b,level+1,step,color);
      }
      a = b;
    });
    return markup;
  }
  const percent = (n,total) => total ? (100*n/total).toFixed(1) + "%" : "—";
  function pickVolume() {
    volumes = reports.flatMap((r,source) => Object.entries(r.data?.volumes || {}).map(([id,v]) =>
      ({id,v,r,source,key:volumeKey(r.data.id,id)})));
    if (key) return volumes.find(v => v.key === key);
    if (!volumes.length) return null;
    const fullest = [...volumes].sort((a,b) => a.v.free/a.v.total-b.v.free/b.v.total)[0];
    key = fullest.key;
    reset();
    return fullest;
  }
  function reset() { choice = null; scan = null; trail = []; }
  function branch(n,target) {
    if (n === target) return [n];
    for (const child of n.children) {
      const path = branch(child,target);
      if (path) return [n,...path];
    }
  }
  function click(e) {
    const button = e.target.closest("button,[data-node]");
    if (!button) return;
    const d = button.dataset;
    if (d.volume != null) {
      key = d.volume;
      if (history.state?.drive) history.replaceState({drive:key}, "");
      reset();
    } else if (d.up != null) {
      if (d.up === "root" || !trail.length) reset();
      else trail.pop();
    } else if (d.scan != null) {
      runScan();
      return;
    } else if (d.node != null) {
      const node = nodes[d.node].n;
      if (node.id) {
        choice = node.id;
        scan = null;
        trail = [];
      } else if (node.children?.length && scan?.tree) {
        trail = branch(scan.tree,node).slice(1);
      } else return;
    } else return;
    if ($(".slice-list")) $(".slice-list").scrollTop = 0;
    render();
  }
  async function runScan() {
    if (scan?.pending || !choice || stale(current.r) || !current.r.local) return;
    const params = new URLSearchParams({source:current.source,folder:choice});
    const request = scan = {pending:true};
    render();
    try {
      const response = await fetch("/api/tree?" + params, {headers:{"X-Observatory":"1"},signal:AbortSignal.timeout(56000)});
      if (!response.ok) throw Error();
      const result = await response.json();
      if (request !== scan) return;
      scan = result;
    } catch {
      if (request !== scan) return;
      scan = {error:"Couldn’t load directory sizes. Check the connection and try again."};
    }
    trail = [];
    if (view === 1 && active) render();
  }
  function mapMarkup() {
    const {v,r,id} = current;
    roots = entries(r).filter(([,f]) => f.volume === id).map(([fid,f]) =>
      ({id:fid,name:f.label,bytes:f.localBytes || 0,f})).sort((a,b) => b.bytes-a.bytes);
    roots.forEach((n,i) => n.color = palette[i%palette.length]);
    const chosen = roots.find(n => n.id === choice);
    if (!chosen) reset();
    const included = roots.filter(n => !n.f.nested);
    const total = included.reduce((sum,n) => sum+n.bytes,0);
    const over = total > v.used;
    const remainder = {name:"Unattributed",bytes:Math.max(0,v.used-total),color:"var(--disk-unattributed)"};
    const items = [...included, remainder];
    const focus = trail.at(-1) || scan?.tree;
    const list = focus ? focus.children : chosen ? [chosen] : items;
    const amount = focus ? focus.bytes : chosen ? chosen.bytes : v.used;
    const basis = focus || chosen ? amount : Math.max(v.used,total);
    nodes = [];
    const marks = slices(list,0,tau,0,focus ? 34 : 133);
    const center = focus ? "Scanned" : chosen ? "Indexed" : "Used";
    const heading = focus?.name || chosen?.name || v.name || "Volume";
    const unit = focus ? "Directory sizes" : chosen ? "Local index" : "Local folders";
    const title = '<div class="map-title"><div><p>' + esc(r.label) + (stale(r) ? " · stale" : "") +
      '</p><h2>' + esc(heading) + '</h2></div>' + (chosen ? '<button data-up="root">' + fa("folder-tree") + 'All folders</button>' :
      '<strong>' + percent(v.free,v.total) + ' free</strong>') + '</div>';
    const ring = arc(0,tau,230,238,"var(--disk-reserved)") +
      arc(0,tau*v.used/v.total,230,238,"var(--disk-used)") +
      arc(tau*(1-v.free/v.total),tau,230,238,"var(--disk-free)");
    const graph = '<div class="plot"><svg class="wheel" viewBox="0 0 500 500" role="img" aria-label="Disk usage by size">' +
      '<circle cx="250" cy="250" r="155" stroke="var(--disk-track)" fill="none" stroke-width="132"/>' +
      ring + marks + '</svg><button class="hub" data-up ' + (chosen ? 'title="Go back"' : 'disabled') +
      '><span>' + (chosen ? fa("arrow-left") : "") + center + '</span><b>' + bytes(amount) + '</b><span>' +
      (focus ? "in this folder" : "of " + bytes(v.total)) + '</span></button></div>';
    const legendHeader = '<div class="slice-head">' + sortButton("slices","name","Name") +
      sortButton("slices","size","Size") + sortButton("slices","share","Share") + '</div>';
    const legend = sorted("slices", list, {
      name:n => n.name, size:n => n.f ? n.f.localBytes : n.bytes, share:n => basis && n.bytes ? n.bytes/basis : null
    }).map(n => {
      const i = nodes.findIndex(x => x.n === n);
      const color = nodes[i]?.color || n.color;
      const actionable = (n.id && !chosen) || n.children?.length;
      return '<button class="slice-line" data-node="' + i + '"' + (actionable ? '' : ' disabled') +
        '><svg width="12" height="12" aria-hidden="true"><circle cx="6" cy="6" r="6" fill="' + color +
        '"/></svg><span>' + esc(n.name) + '</span><b>' + bytes(n.f ? n.f.localBytes : n.bytes) +
        '</b><small>' + (basis && n.bytes ? percent(n.bytes,basis) : "—") + '</small><i>' + (actionable ? fa("chevron-right") : '') + '</i></button>';
    }).join("");
    const controls = !chosen || !r.local ? '' : '<div class="scan-tools">' +
      (trail.length ? '<button data-up>' + fa("arrow-left") + 'Back</button>' : '') +
      '<button class="scan" data-scan ' + (stale(r) || chosen.f.state === "paused" || scan?.pending ? "disabled" : "") +
      '>' + fa(focus ? "arrows-rotate" : "magnifying-glass") + (scan?.pending ? "Scanning…" : focus ? "Scan again" : "Scan folder") + '</button></div>';
    const warning = !chosen ? [
      over && "Indexed sizes exceed disk usage",
      roots.some(n => n.f.nested) && "Nested shares excluded"
    ].filter(Boolean).join(" · ") : scan?.error || (scan?.partial ? "Partial scan" :
      chosen.f.state === "paused" ? "Paused" : !r.local ? "Remote report" : "");
    return '<div class="map-frame"><div class="chart">' + title + graph +
      '<div class="capacity"><span>Used ' + bytes(v.used) + '</span>' +
      (v.total-v.used-v.free > 0 ? '<span>Reserved ' + bytes(v.total-v.used-v.free) + '</span>' : '') +
      '<span>Free ' + bytes(v.free) + '</span></div></div>' +
      '<div class="breakdown"><div class="line"><h2>' + unit + '</h2>' + controls +
      '</div>' + (warning ? '<p role="status">' + esc(warning) + '</p>' : '') +
      (legend ? legendHeader : "") + '<div class="slice-list">' + (legend ||
      empty("No directory sizes available.")) + '</div></div></div>';
  }
  function draw() {
    current = pickVolume();
    const holder = $("#content");
    const bar = '<div class="volume-bar">' + volumes.map(({v,r,key:k}) =>
      '<button data-volume="' + esc(k) + '" aria-pressed="' + (k === key) + '"><strong>' + esc(r.label) +
      '</strong><span>' + fa("hard-drive") + volumeName(v) + '</span><small>' + bytes(v.free) + ' free of ' + bytes(v.total) +
      '</small>' + meter(1-v.free/v.total,v.free/v.total<.05?"low":"","Space used or reserved") + '</button>').join("") + '</div>';
    const html = bar + (current ? mapMarkup() : empty(key ? "Selected drive unavailable." : "Waiting for volume reports."));
    const previous = $(".volume-bar");
    if (previous && holder.lastMap === html) return;
    holder.lastMap = html;
    const top = $(".slice-list")?.scrollTop || 0, left = previous?.scrollLeft || 0;
    const focused = document.activeElement.dataset.volume;
    const reveal = !previous?.querySelector("[aria-pressed=true]");
    holder.innerHTML = html;
    if (current) $(".slice-list").scrollTop = top;
    $(".volume-bar").scrollLeft = left;
    if (reveal) $('.volume-bar [aria-pressed=true]')?.scrollIntoView({block:"nearest",inline:"center"});
    if (focused) $('[data-volume="' + CSS.escape(focused) + '"]')?.focus({preventScroll:true});
  }
  function highlight(e) {
    if (!active || !current || view !== 1 || !$(".hub")) return;
    const hit = e.target.closest("[data-node]");
    const index = hit?.dataset.node;
    if ((index ?? "") === ($(".plot").dataset.hover ?? "")) return;
    $(".plot").dataset.hover = index ?? "";
    document.querySelectorAll(".map-frame .lit").forEach(el => el.classList.remove("lit"));
    const hub = $(".hub");
    if (!hub.base) hub.base = hub.innerHTML;
    const n = nodes[index]?.n;
    if (!n) { hub.innerHTML = hub.base; return; }
    document.querySelectorAll('.map-frame [data-node="' + index + '"]').forEach(el => el.classList.add("lit"));
    hub.innerHTML = '<span>' + esc(n.name) + '</span><b>' + bytes(n.bytes) + '</b><span>' +
      (n.children?.length ? "Explore" : n.id && !choice ? "Select folder" : "") + '</span>';
  }
  document.addEventListener("pointerover",highlight);
  document.addEventListener("focusin",highlight);
  return {render:draw,click,open,volumeKey,get enabled(){return active;}};
})();
