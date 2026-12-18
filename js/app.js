(function () {
  "use strict";

  var cfg = window.GIA_PHA_CAU_HINH || {};
  var data = GiaPhaParser.parse(window.GIA_PHA_DU_LIEU || "");
  var people = data.people, byId = data.byId, issues = data.issues;
  var CHI_LA_MA = ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII"];

  // ---------- tiện ích ----------
  function $(s, el) { return (el || document).querySelector(s); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function norm(s) { return String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase(); }
  function chiName(n) { return n ? "Chi " + CHI_LA_MA[n] : "Dòng cụ Phạm Công Danh"; }
  function namSinh(p) { return p.namSinh && (p.daMat || cfg.hienNamSinhNguoiConSong) ? p.namSinh : ""; }
  function flagHtml(p) { return p.kiemTra && p.kiemTra.length ? '<span class="flag" title="Có thông tin cần kiểm tra">⚠ ' + p.kiemTra.join(", ") + "</span>" : ""; }
  function matTag(p) { return p.daMat ? '<span class="tag">đã mất</span>' : ""; }
  function spouseLabel(p) { return p.gioiTinh === "nu" ? "Chồng" : "Vợ"; }
  function parentOf(p) { return p.cha ? byId[p.cha] : null; }
  function ancestors(p) { var a = [], q = parentOf(p); while (q) { a.unshift(q); q = parentOf(q); } return a; }
  function short(name) { return name.replace(/^Phạm (Công |Thị )?/, ""); }
  function honorific(p) { return p.gioiTinh === "nu" ? "bà" : "ông"; }

  // ---------- tabs ----------
  var tabs = ["theo-doi", "theo-chi", "ngay-gio", "kiem-tra", "gioi-thieu"];
  function showTab() {
    var h = location.hash.replace("#", "");
    var tab = tabs.indexOf(h) >= 0 ? h : (/^van-de-/.test(h) ? "kiem-tra" : "theo-doi");
    tabs.forEach(function (t) { document.getElementById(t).hidden = t !== tab; });
    document.querySelectorAll(".tabs a").forEach(function (a) { a.classList.toggle("active", a.dataset.tab === tab); });
    if (/^van-de-/.test(h)) { var el = document.getElementById(h); if (el) el.scrollIntoView({ block: "center" }); }
  }
  window.addEventListener("hashchange", showTab);

  // ---------- theo đời ----------
  var gens = {};
  people.forEach(function (p) { if (p.doi) (gens[p.doi] = gens[p.doi] || []).push(p); });
  var genKeys = Object.keys(gens).map(Number).sort(function (a, b) { return a - b; });
  var unknownGen = people.filter(function (p) { return !p.doi; });

  function card(p) {
    var par = parentOf(p);
    var meta = [];
    if (par) meta.push((p.gioiTinh === "nu" ? "Con gái " : "Con trai ") + honorific(par) + " " + short(par.ten));
    if (p.voChong) meta.push(spouseLabel(p) + ": " + p.voChong.replace(/\s*\(.*$/, ""));
    var ns = namSinh(p); if (ns) meta.push("Sinh " + ns);
    return '<button type="button" class="card ' + (p.gioiTinh === "nu" ? "nu" : "") + '" data-id="' + p.id + '">' +
      '<span class="name">' + esc(p.ten) + "</span>" + matTag(p) + flagHtml(p) +
      (meta.length ? '<span class="meta">' + esc(meta.join(" · ")) + "</span>" : "") + "</button>";
  }

  function renderGen(g) {
    document.querySelectorAll("#chon-doi button").forEach(function (b) { b.setAttribute("aria-selected", b.dataset.g === String(g)); });
    var list = g === "?" ? unknownGen : gens[g];
    var groups = {};
    list.forEach(function (p) { (groups[p.chi] = groups[p.chi] || []).push(p); });
    var html = '<p class="gen-intro">' + (g === "?" ? "Chưa xác định được đời" : "Đời " + g) + " – " + list.length + " người</p>";
    if (g === "?") html += '<p class="muted">Những người có trong gia phả nhưng tài liệu không ghi rõ là con của ai.</p>';
    Object.keys(groups).map(Number).sort(function (a, b) { return (a || 99) - (b || 99); }).forEach(function (c) {
      html += '<div class="chi-group"><h3>' + esc(chiName(c)) + '</h3><div class="cards">' + groups[c].map(card).join("") + "</div></div>";
    });
    $("#noi-dung-doi").innerHTML = html;
  }

  $("#chon-doi").innerHTML = genKeys.map(function (g) {
    return '<button type="button" role="tab" data-g="' + g + '">Đời ' + g + " <small>(" + gens[g].length + ")</small></button>";
  }).join("") + (unknownGen.length ? '<button type="button" role="tab" data-g="?">Chưa rõ đời <small>(' + unknownGen.length + ")</small></button>" : "");
  $("#chon-doi").addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    renderGen(b.dataset.g === "?" ? "?" : Number(b.dataset.g));
  });
  renderGen(genKeys[0]);

  // ---------- theo chi ----------
  function countDesc(p) { return p.con.reduce(function (n, c) { return n + 1 + countDesc(c); }, 0) + (p.chuaRo || []).reduce(function (n, c) { return n + 1 + countDesc(c); }, 0); }
  function node(p) {
    var sp = p.voChong ? ' <span class="sp">– ' + spouseLabel(p).toLowerCase() + ": " + esc(p.voChong.replace(/\s*\(.*$/, "")) + "</span>" : "";
    var ns = namSinh(p) ? ' <span class="sp">(' + namSinh(p) + ")</span>" : "";
    var li = '<li><button type="button" class="node' + (p.daMat ? " dead" : "") + '" data-id="' + p.id + '">' +
      '<span class="doi">' + (p.doi ? "Đ" + p.doi : "Đ?") + '</span><span class="n">' + esc(p.ten) + "</span>" + ns + matTag(p) + flagHtml(p) + sp + "</button>";
    if (p.con.length) li += "<ul>" + p.con.map(node).join("") + "</ul>";
    if (p.chuaRo && p.chuaRo.length) {
      li += '<div class="unknown-parent">Chưa rõ là con của ai trong chi này:<ul class="tree">' + p.chuaRo.map(node).join("") + "</ul></div>";
    }
    return li + "</li>";
  }
  var khanh = data.roots[0];
  var treeHtml = '<details class="chi" open><summary>Đời 1 – Cụ Thượng Thượng Tổ</summary><div class="tree-body"><ul class="tree"><li>' +
    '<button type="button" class="node dead" data-id="' + khanh.id + '"><span class="doi">Đ1</span><span class="n">' + esc(khanh.ten) + "</span>" + matTag(khanh) + flagHtml(khanh) + "</button>" +
    '<div class="sp" style="margin:4px 0 0 6px">' + esc(khanh.ghiChu || "") + "</div></li></ul></div></details>";
  khanh.con.forEach(function (h) {
    treeHtml += '<details class="chi"><summary><span>' + esc(h.tenChi) + '</span><span class="count">' + (1 + countDesc(h)) + " người</span></summary>" +
      '<div class="tree-body"><ul class="tree">' + node(h) + "</ul></div></details>";
  });
  data.roots.slice(1).forEach(function (r) {
    treeHtml += '<details class="chi"><summary><span>Dòng cụ ' + esc(r.ten) + ' (em cụ Khánh)</span><span class="count">' + (1 + countDesc(r)) + " người</span></summary>" +
      '<div class="tree-body"><ul class="tree">' + node(r) + "</ul></div></details>";
  });
  $("#cay-chi").innerHTML = treeHtml;
  $("#mo-tat-ca").onclick = function () { document.querySelectorAll("details.chi").forEach(function (d) { d.open = true; }); };
  $("#dong-tat-ca").onclick = function () { document.querySelectorAll("details.chi").forEach(function (d) { d.open = false; }); };

  // ---------- ngày giỗ ----------
  var gio = [];
  function addGio(str, label, sub, p) {
    var m = /(\d{1,2})\/(\d{1,2})/.exec(str || "");
    if (m) gio.push({ d: +m[1], m: +m[2], label: label, sub: sub, id: p.id, note: /\(năm \d+\)/.test(str) ? str : "" });
  }
  people.forEach(function (p) {
    if (p.ngayGio) addGio(p.ngayGio, p.ten, chiName(p.chi) + (p.doi ? " · Đời " + p.doi : ""), p);
    if (p.voChong) {
      var re = /([^;()]+?)\s*\(([^()]*?giỗ\s+\d{1,2}\/\d{1,2}[^()]*)\)/g, m;
      while ((m = re.exec(p.voChong))) {
        var who = m[1].replace(/^\s*(bà|Bà)\s+(cả|hai|kế)\s*:\s*/, "").trim();
        who = who.charAt(0).toUpperCase() + who.slice(1);
        var gm = /giỗ\s+(\d{1,2}\/\d{1,2})/.exec(m[2]);
        addGio(gm[1], who, (p.gioiTinh === "nu" ? "Chồng bà " : "Vợ cụ ") + p.ten + " · " + chiName(p.chi), p);
      }
    }
  });
  var months = [];
  for (var i = 1; i <= 12; i++) months.push(gio.filter(function (g) { return g.m === i; }).sort(function (a, b) { return a.d - b.d; }));
  $("#lich-gio").innerHTML = '<div class="months">' + months.map(function (list, idx) {
    if (!list.length) return "";
    return '<div class="month"><h3>Tháng ' + (idx + 1) + "</h3><ul>" + list.map(function (g) {
      return '<li><span class="day">' + g.d + "/" + g.m + '</span><span class="who"><button type="button" data-id="' + g.id + '">' + esc(g.label) + "</button>" +
        '<span class="sub">' + esc(g.sub) + (g.note ? " · " + esc(g.note) : "") + "</span></span></li>";
    }).join("") + "</ul></div>";
  }).join("") + "</div>";

  // ---------- cần kiểm tra ----------
  var issuePeople = {};
  people.forEach(function (p) { (p.kiemTra || []).forEach(function (k) { (issuePeople[k] = issuePeople[k] || []).push(p); }); });
  $("#ds-kiem-tra").innerHTML = Object.keys(issues).sort(function (a, b) { return a - b; }).map(function (k) {
    var ps = issuePeople[k] || [];
    return '<li id="van-de-' + k + '" value="' + k + '">' + esc(issues[k]) +
      (ps.length ? '<div class="people">' + ps.map(function (p) { return '<button type="button" class="link" data-id="' + p.id + '">' + esc(p.ten) + " · " + esc(chiName(p.chi)) + "</button>"; }).join("") + "</div>" : "") + "</li>";
  }).join("");

  // ---------- thống kê ----------
  var living = people.filter(function (p) { return !p.daMat; }).length;
  $("#thong-ke").innerHTML = [
    [people.length, "người có tên trên trang này"],
    [genKeys.length, "đời (tính cả bổ sung 2021)"],
    [13, "chi (6 chi trai, 7 chi gái)"],
    [193, "người sinh ra trong họ (theo gia phả, năm 2000)"],
    [114, "người còn sống (theo gia phả, năm 2000)"]
  ].map(function (s) { return '<div class="stat"><b>' + s[0] + "</b><span>" + s[1] + "</span></div>"; }).join("");
  void living;

  // ---------- chi tiết một người ----------
  var dlg = $("#chi-tiet");
  function personBtn(p) { return '<button type="button" data-id="' + p.id + '">' + esc(p.ten) + (p.daMat ? " (đã mất)" : "") + "</button>"; }
  function openPerson(id) {
    var p = byId[id]; if (!p) return;
    var par = parentOf(p), anc = ancestors(p);
    var sibs = par ? par.con.filter(function (c) { return c !== p; }) : [];
    var rows = [];
    rows.push(["Thuộc", chiName(p.chi) + (p.doi ? " · Đời " + p.doi : " · chưa rõ đời")]);
    if (namSinh(p)) rows.push(["Năm sinh", namSinh(p)]);
    if (p.voChong) rows.push([spouseLabel(p), esc(p.voChong)]);
    if (p.ngayGio) rows.push(["Ngày giỗ", esc(p.ngayGio) + " (âm lịch)"]);
    if (p.mo) rows.push(["Phần mộ", esc(p.mo)]);
    if (p.ghiChu) rows.push(["Ghi chú", esc(p.ghiChu)]);
    if (par) rows.push(["Cha / mẹ", '<div class="ct-links">' + personBtn(par) + "</div>"]);
    if (p.chuaRoCha) rows.push(["Cha / mẹ", '<span class="flag">⚠ Tài liệu không ghi rõ</span>']);
    if (p.con.length) rows.push(["Các con (" + p.con.length + ")", '<div class="ct-links">' + p.con.map(personBtn).join("") + "</div>"]);
    if (sibs.length) rows.push(["Anh chị em", '<div class="ct-links">' + sibs.map(personBtn).join("") + "</div>"]);
    var html = '<h2 class="ct-head" id="ct-ten">' + esc(p.ten) + "</h2>" +
      '<p class="ct-sub">' + (p.gioiTinh === "nu" ? "Nữ" : "Nam") + (p.daMat ? " · đã mất" : "") + "</p>";
    if (anc.length) html += '<div class="lineage">' + anc.map(function (a) { return '<button type="button" data-id="' + a.id + '">' + esc(short(a.ten)) + "</button>"; }).join(" → ") + " → <b>" + esc(short(p.ten)) + "</b></div>";
    html += '<dl class="ct-list">' + rows.map(function (r) { return "<dt>" + r[0] + "</dt><dd>" + r[1] + "</dd>"; }).join("") + "</dl>";
    if (p.kiemTra && p.kiemTra.length) {
      html += '<div class="ct-issues"><b>⚠ Cần kiểm tra</b>' + p.kiemTra.map(function (k) {
        return '<p><a href="#van-de-' + k + '" data-close>Mục ' + k + "</a>: " + esc(issues[k] || "") + "</p>";
      }).join("") + "</div>";
    }
    $("#ct-noi-dung").innerHTML = html;
    if (!dlg.open) { if (dlg.showModal) dlg.showModal(); else dlg.setAttribute("open", ""); }
    $(".dialog-body", dlg).scrollTop = 0;
  }
  function closeDlg() { if (dlg.close) dlg.close(); else dlg.removeAttribute("open"); }
  dlg.addEventListener("click", function (e) {
    if (e.target === dlg) return closeDlg();
    if (e.target.closest("[data-close]")) closeDlg();
  });

  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-id]");
    if (b) { e.preventDefault(); hideSearch(); openPerson(b.dataset.id); }
  });

  // ---------- tìm kiếm ----------
  var input = $("#tim"), box = $("#ket-qua-tim");
  var index = people.map(function (p) { return { p: p, k: norm(p.ten + " " + (p.voChong || "")) }; });
  function hideSearch() { box.hidden = true; }
  input.addEventListener("input", function () {
    var q = norm(input.value.trim());
    if (q.length < 2) return hideSearch();
    var words = q.split(/\s+/);
    var score = function (x) { var n = norm(x.p.ten); return words.every(function (w) { return n.indexOf(w) >= 0; }) ? (norm(short(x.p.ten)) === q ? 2 : 1) : 0; };
    var res = index.filter(function (x) { return words.every(function (w) { return x.k.indexOf(w) >= 0; }); })
      .sort(function (a, b) { return score(b) - score(a); })
      .slice(0, 40);
    box.innerHTML = res.length ? res.map(function (x) {
      var p = x.p, par = parentOf(p);
      return '<button type="button" data-id="' + p.id + '">' + esc(p.ten) + matTag(p) + flagHtml(p) +
        '<span class="sub">' + esc(chiName(p.chi)) + (p.doi ? " · Đời " + p.doi : "") + (par ? " · con " + honorific(par) + " " + esc(short(par.ten)) : "") +
        (p.voChong ? " · " + spouseLabel(p).toLowerCase() + ": " + esc(p.voChong.replace(/\s*\(.*$/, "")) : "") + "</span></button>";
    }).join("") : '<div class="empty">Không tìm thấy tên phù hợp.</div>';
    box.hidden = false;
  });
  input.addEventListener("keydown", function (e) { if (e.key === "Escape") { input.value = ""; hideSearch(); } });
  document.addEventListener("click", function (e) { if (!e.target.closest(".search")) hideSearch(); });

  showTab();
})();
