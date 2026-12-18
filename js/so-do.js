/* Sơ đồ gia phả dạng cây: phóng to / thu nhỏ, kéo, chọn nhánh, tải ảnh. */
(function (root) {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  var W = 124, H = 50, GX = 12, GY = 48;
  var COLORS = { nam: "#8a1c1c", nu: "#a8761c", line: "#cbbfae", hl: "#8a1c1c", dead: "#f3efe8", live: "#ffffff", flag: "#d08a00" };
  var o, svg, g, state = { x: 0, y: 0, k: 1 }, rootPerson = null, rendered = false, layout = null, selected = null, needFit = true;

  function el(name, attrs, parent) {
    var e = document.createElementNS(NS, name);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function kids(p) { return p.con.concat(p.chuaRo || []); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function clip(s, n) { return s.length > n ? s.slice(0, n - 1) + "…" : s; }

  function doLayout(rootP) {
    var nodes = [], edges = [], nextX = 0, maxDepth = 0;
    (function place(p, depth, parentNode, dashed) {
      var n = { p: p, depth: depth, x: 0 };
      nodes.push(n); maxDepth = Math.max(maxDepth, depth);
      var cs = kids(p);
      if (!cs.length) { n.x = nextX; nextX += 1; }
      else {
        var childNodes = cs.map(function (c) { return place(c, depth + 1, n, (p.chuaRo || []).indexOf(c) >= 0); });
        n.x = (childNodes[0].x + childNodes[childNodes.length - 1].x) / 2;
      }
      if (parentNode) edges.push({ from: parentNode, to: n, dashed: dashed });
      return n;
    })(rootP, 0, null, false);
    nodes.forEach(function (n) { n.cx = n.x * (W + GX) + W / 2; n.cy = n.depth * (H + GY) + H / 2; });
    return { nodes: nodes, edges: edges, width: nextX * (W + GX) - GX, height: (maxDepth + 1) * (H + GY) - GY };
  }

  function draw() {
    layout = doLayout(rootPerson);
    while (g.firstChild) g.removeChild(g.firstChild);
    var pathIds = {};
    if (selected) { var q = selected; while (q) { pathIds[q.id] = 1; q = q.cha ? o.data.byId[q.cha] : null; } }
    var ge = el("g", { fill: "none" }, g);
    layout.edges.forEach(function (e) {
      var y1 = e.from.cy + H / 2, y2 = e.to.cy - H / 2, ym = (y1 + y2) / 2;
      var on = pathIds[e.to.p.id] && pathIds[e.from.p.id];
      el("path", {
        d: "M" + e.from.cx + "," + y1 + " V" + ym + " H" + e.to.cx + " V" + y2,
        stroke: on ? COLORS.hl : COLORS.line, "stroke-width": on ? 2.5 : 1.2, "stroke-dasharray": e.dashed ? "4 3" : "none"
      }, ge);
    });
    layout.nodes.forEach(function (n) {
      var p = n.p, isSel = selected === p;
      var gn = el("g", { transform: "translate(" + (n.cx - W / 2) + "," + (n.cy - H / 2) + ")", "data-node": p.id, style: "cursor:pointer" }, g);
      el("title", {}, gn).textContent = p.ten + (p.doi ? " – Đời " + p.doi : "") + (p.daMat ? " (đã mất)" : "");
      el("rect", { width: W, height: H, rx: 7, fill: p.daMat ? COLORS.dead : COLORS.live, stroke: isSel ? COLORS.hl : (p.gioiTinh === "nu" ? COLORS.nu : "#d9cfc1"), "stroke-width": isSel ? 3 : 1 }, gn);
      el("rect", { width: 4, height: H - 10, x: 0, y: 5, rx: 2, fill: p.gioiTinh === "nu" ? COLORS.nu : COLORS.nam }, gn);
      var t1 = el("text", { x: W / 2 + 2, y: 21, "text-anchor": "middle", "font-family": "Georgia, 'Times New Roman', serif", "font-size": 13, "font-weight": 700, fill: "#2a2420" }, gn);
      t1.textContent = clip(o.short(p.ten), 17);
      var sub = (p.doi ? "Đời " + p.doi : "Chưa rõ đời") + (p.daMat ? " · đã mất" : "") + (p.conNuoi ? " · con nuôi" : "");
      var t2 = el("text", { x: W / 2 + 2, y: 38, "text-anchor": "middle", "font-family": "system-ui, Arial, sans-serif", "font-size": 10.5, fill: "#6f655c" }, gn);
      t2.textContent = sub;
      if (p.kiemTra && p.kiemTra.length) el("circle", { cx: W - 8, cy: 8, r: 4, fill: COLORS.flag }, gn);
    });
    rendered = true;
  }

  function apply() { g.setAttribute("transform", "translate(" + state.x + "," + state.y + ") scale(" + state.k + ")"); }
  function box() { var r = svg.getBoundingClientRect(); return { w: r.width || 800, h: r.height || 500 }; }
  function fit() {
    var b = box(), pad = 20;
    var k = Math.min((b.w - pad * 2) / layout.width, (b.h - pad * 2) / layout.height, 1.2);
    state.k = Math.max(k, 0.04);
    state.x = (b.w - layout.width * state.k) / 2; state.y = pad;
    apply();
  }
  function startView() {
    // mở lần đầu: nếu xem toàn bộ làm chữ quá nhỏ thì hiện cỡ đọc được, căn cụ tổ ở giữa phía trên
    fit();
    if (state.k >= 0.4) return;
    var b = box(), top = layout.nodes[0];
    state.k = b.w < 600 ? 0.6 : 0.75;
    state.x = b.w / 2 - top.cx * state.k; state.y = 20; apply();
  }
  function zoomAt(f, px, py) {
    var k2 = Math.min(3, Math.max(0.04, state.k * f)); f = k2 / state.k;
    state.x = px - (px - state.x) * f; state.y = py - (py - state.y) * f; state.k = k2; apply();
  }
  function centerOn(p) {
    var n = layout.nodes.filter(function (n) { return n.p === p; })[0]; if (!n) return;
    var b = box(); state.k = Math.max(state.k, 0.85);
    state.x = b.w / 2 - n.cx * state.k; state.y = b.h / 2 - n.cy * state.k; apply();
  }

  function setRoot(p, keepView) {
    rootPerson = p;
    var v = p.tenChi || o.data.roots.indexOf(p) >= 0 ? p.id : "nhanh";
    if (v === "nhanh") {
      var opt = o.select.querySelector('option[value="nhanh"]');
      if (!opt) { opt = document.createElement("option"); opt.value = "nhanh"; o.select.appendChild(opt); }
      opt.textContent = "Nhánh của " + p.ten;
    }
    o.select.value = v;
    draw();
    if (!keepView) needFit = true;
  }

  function bind() {
    var pointers = {}, moved = 0, last = null, pinch = null, downNode = null;
    svg.addEventListener("pointerdown", function (e) {
      downNode = Object.keys(pointers).length ? null : e.target.closest("[data-node]");
      pointers[e.pointerId] = { x: e.clientX, y: e.clientY }; moved = 0;
      var ids = Object.keys(pointers);
      if (ids.length === 2) { var a = pointers[ids[0]], b = pointers[ids[1]]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y) }; }
      last = { x: e.clientX, y: e.clientY };
    });
    svg.addEventListener("pointermove", function (e) {
      if (!pointers[e.pointerId]) return;
      pointers[e.pointerId] = { x: e.clientX, y: e.clientY };
      var ids = Object.keys(pointers), r = svg.getBoundingClientRect();
      if (ids.length === 2 && pinch) {
        var a = pointers[ids[0]], b = pointers[ids[1]], d = Math.hypot(a.x - b.x, a.y - b.y);
        zoomAt(d / pinch.d, (a.x + b.x) / 2 - r.left, (a.y + b.y) / 2 - r.top); pinch.d = d; moved += 10;
      } else if (ids.length === 1 && last) {
        var dx = e.clientX - last.x, dy = e.clientY - last.y; moved += Math.abs(dx) + Math.abs(dy);
        if (moved > 6 && !svg.hasPointerCapture(e.pointerId)) svg.setPointerCapture(e.pointerId);
        state.x += dx; state.y += dy; apply(); last = { x: e.clientX, y: e.clientY };
      }
    });
    function up(e) {
      if (e.type === "pointerup" && moved <= 6 && downNode && Object.keys(pointers).length === 1) {
        var p = o.data.byId[downNode.getAttribute("data-node")]; selected = p; draw(); o.onOpen(p.id);
      }
      if (Object.keys(pointers).length <= 1) downNode = null;
      delete pointers[e.pointerId]; if (Object.keys(pointers).length < 2) pinch = null; var ids = Object.keys(pointers); last = ids.length ? pointers[ids[0]] : null; }
    svg.addEventListener("pointerup", up); svg.addEventListener("pointercancel", up);
    svg.addEventListener("wheel", function (e) {
      e.preventDefault(); var r = svg.getBoundingClientRect();
      zoomAt(Math.exp(-e.deltaY * (e.deltaMode ? 0.05 : 0.0015)), e.clientX - r.left, e.clientY - r.top);
    }, { passive: false });
    document.getElementById("so-do-to").onclick = function () { var b = box(); zoomAt(1.25, b.w / 2, b.h / 2); };
    document.getElementById("so-do-nho").onclick = function () { var b = box(); zoomAt(0.8, b.w / 2, b.h / 2); };
    document.getElementById("so-do-vua").onclick = fit;
    document.getElementById("so-do-nhanh").onclick = function () {
      if (!selected) { alert("Hãy bấm chọn một người trên sơ đồ (hoặc tìm tên) trước."); return; }
      setRoot(selected); fit();
    };
    document.getElementById("so-do-png").onclick = function () { exportImage("png"); };
    document.getElementById("so-do-svg").onclick = function () { exportImage("svg"); };
    o.select.addEventListener("change", function () {
      if (o.select.value === "nhanh") return;
      setRoot(o.data.byId[o.select.value]); startView();
    });
  }

  function standaloneSvg(scale) {
    var pad = 24, w = layout.width + pad * 2, h = layout.height + pad * 2 + 40;
    var s = el("svg", { xmlns: NS, width: Math.round(w * scale), height: Math.round(h * scale), viewBox: "0 0 " + w + " " + h });
    el("rect", { width: w, height: h, fill: "#fbf8f2" }, s);
    var title = el("text", { x: pad, y: 30, "font-family": "Georgia, serif", "font-size": 20, "font-weight": 700, fill: "#8a1c1c" }, s);
    title.textContent = (o.title || "Gia phả") + " – " + (rootPerson.tenChi || ("Nhánh của " + rootPerson.ten));
    var inner = g.cloneNode(true); inner.setAttribute("transform", "translate(" + pad + "," + (pad + 40) + ")");
    s.appendChild(inner);
    return s;
  }
  function exportImage(kind) {
    var name = "gia-pha-" + (rootPerson.tenChi || rootPerson.ten).normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/gi, "d").replace(/[^a-z0-9]+/gi, "-").toLowerCase();
    if (kind === "svg") { GiaPhaXuat.download(name + ".svg", new XMLSerializer().serializeToString(standaloneSvg(1)), "image/svg+xml"); return; }
    var maxSide = 8000, scale = Math.min(2, maxSide / (layout.width + 48), maxSide / (layout.height + 88));
    var s = standaloneSvg(scale), url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(s)], { type: "image/svg+xml" }));
    var img = new Image();
    img.onload = function () {
      var c = document.createElement("canvas"); c.width = +s.getAttribute("width"); c.height = +s.getAttribute("height");
      c.getContext("2d").drawImage(img, 0, 0); URL.revokeObjectURL(url);
      c.toBlob(function (b) { GiaPhaXuat.download(name + ".png", b, "image/png"); }, "image/png");
    };
    img.src = url;
  }

  var api = {
    init: function (opts) {
      var first = !o;
      o = opts;
      if (first) { svg = el("svg", { class: "so-do-svg", role: "img", "aria-label": "Sơ đồ gia phả" }, o.root); g = el("g", {}, svg); }
      var top = o.data.roots[0];
      selected = selected && o.data.byId[selected.id] || null;
      rendered = false; needFit = true;
      if (!top) { while (g.firstChild) g.removeChild(g.firstChild); o.select.innerHTML = ""; rootPerson = null; if (first) bind(); return; }
      var opts2 = '<option value="' + top.id + '">Toàn bộ dòng họ (từ ' + esc(top.ten) + ")</option>";
      top.con.forEach(function (h) { if (h.tenChi) opts2 += '<option value="' + h.id + '">' + esc(h.tenChi) + "</option>"; });
      o.data.roots.slice(1).forEach(function (r) { opts2 += '<option value="' + r.id + '">' + esc(o.chiName ? o.chiName(r.chi) : r.ten) + "</option>"; });
      o.select.innerHTML = opts2;
      var keep = rootPerson && o.data.byId[rootPerson.id];
      rootPerson = top;
      if (keep && keep !== top) setRoot(keep, true);
      if (first) bind();
      if (!document.getElementById("so-do").hidden) api.show();
    },
    show: function () {
      if (!rootPerson) return;
      if (!rendered) draw();
      if (needFit) { needFit = false; if (selected && layout.nodes.some(function (n) { return n.p === selected; })) { fit(); centerOn(selected); } else startView(); }
    },
    focus: function (p) {
      if (!p) return;
      selected = p;
      var head = p, q = p; while (q) { if (q.tenChi || !q.cha) { head = q; break; } q = o.data.byId[q.cha]; }
      if (head.chuaRoCha) head = o.chiHead(head.chi) || head;
      setRoot(head);
      if (!document.getElementById("so-do").hidden) { needFit = false; fit(); centerOn(p); }
    }
  };
  root.GiaPhaSoDo = api;
})(this);
