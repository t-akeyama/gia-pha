(function () {
  "use strict";

  var cfg = window.GIA_PHA_CAU_HINH || {};
  var data = GiaPhaParser.parse(window.GIA_PHA_DU_LIEU || "");
  var people = data.people, byId = data.byId, issues = data.issues;
  var CHI_LA_MA = ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII"];

  // ---------- tiện ích ----------
  function $(s, el) { return (el || document).querySelector(s); }
  function $$(s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function norm(s) { return String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase(); }
  function chiName(n) { return n > 0 ? "Chi " + CHI_LA_MA[n] : (n === 0 ? "Cụ Thượng Thượng Tổ" : "Dòng cụ Phạm Công Danh"); }
  function conSong(p) { return !p.daMat; }
  function hienChiTiet(p) { return !p.an && (p.daMat || cfg.hienChiTietNguoiConSong); }
  function namSinh(p) { return !p.an && p.namSinh && (p.daMat || cfg.hienNamSinhNguoiConSong) ? p.namSinh : ""; }
  function flagHtml(p) { return p.kiemTra && p.kiemTra.length ? '<span class="flag" title="Có thông tin cần kiểm tra">⚠ ' + p.kiemTra.join(", ") + "</span>" : ""; }
  function matTag(p) { return (p.daMat ? '<span class="tag">đã mất</span>' : "") + (p.conNuoi ? '<span class="tag">con nuôi</span>' : ""); }
  function spouseLabel(p) { return p.gioiTinh === "nu" ? "Chồng" : "Vợ"; }
  function spouseShort(p) { return p.an || !p.voChong ? "" : p.voChong.replace(/\s*\(.*$/, ""); }
  function parentOf(p) { return p.cha ? byId[p.cha] : null; }
  function ancestors(p) { var a = [], q = parentOf(p); while (q) { a.unshift(q); q = parentOf(q); } return a; }
  function short(name) { return name.replace(/^Phạm (Công |Thị )?/, ""); }
  function honorific(p) { return p.gioiTinh === "nu" ? "bà" : "ông"; }
  function chiHead(n) { return people.filter(function (p) { return p.tenChi && p.chi === n; })[0]; }
  function descendants(p) { var out = []; (function walk(q) { q.con.concat(q.chuaRo || []).forEach(function (c) { out.push(c); walk(c); }); })(p); return out; }
  function fmtDate(d) { return d.getDate() + "/" + (d.getMonth() + 1) + "/" + d.getFullYear(); }
  var THU = ["Chủ nhật", "Thứ hai", "Thứ ba", "Thứ tư", "Thứ năm", "Thứ sáu", "Thứ bảy"];

  // ---------- tabs ----------
  var tabs = ["theo-doi", "theo-chi", "so-do", "tra-cuu", "quan-he", "ngay-gio", "kiem-tra", "gioi-thieu"];
  var onShow = {};
  function showTab() {
    var h = location.hash.replace("#", "");
    var tab = tabs.indexOf(h) >= 0 ? h : (/^van-de-/.test(h) ? "kiem-tra" : "theo-doi");
    tabs.forEach(function (t) { document.getElementById(t).hidden = t !== tab; });
    $$(".tabs a").forEach(function (a) { a.classList.toggle("active", a.dataset.tab === tab); if (a.dataset.tab === tab) a.scrollIntoView({ block: "nearest", inline: "nearest" }); });
    if (onShow[tab]) onShow[tab]();
    if (/^van-de-/.test(h)) { var el = document.getElementById(h); if (el) el.scrollIntoView({ block: "center" }); }
  }
  function goTab(t) { if (location.hash !== "#" + t) location.hash = t; else showTab(); }
  window.addEventListener("hashchange", showTab);

  // ---------- thẻ người ----------
  function card(p) {
    var par = parentOf(p), meta = [];
    if (par) meta.push((p.gioiTinh === "nu" ? "Con gái " : "Con trai ") + honorific(par) + " " + short(par.ten));
    if (spouseShort(p)) meta.push(spouseLabel(p) + ": " + spouseShort(p));
    var ns = namSinh(p); if (ns) meta.push("Sinh " + ns);
    return '<button type="button" class="card ' + (p.gioiTinh === "nu" ? "nu" : "") + '" data-id="' + p.id + '">' +
      '<span class="name">' + esc(p.ten) + "</span>" + matTag(p) + flagHtml(p) +
      (meta.length ? '<span class="meta">' + esc(meta.join(" · ")) + "</span>" : "") + "</button>";
  }
  function groupedCards(list) {
    var groups = {}, html = "";
    list.forEach(function (p) { (groups[p.chi] = groups[p.chi] || []).push(p); });
    Object.keys(groups).map(Number).sort(function (a, b) { return (a < 0 ? 99 : a) - (b < 0 ? 99 : b); }).forEach(function (c) {
      html += '<div class="chi-group"><h3>' + esc(chiName(c)) + '</h3><div class="cards">' + groups[c].map(card).join("") + "</div></div>";
    });
    return html;
  }

  // ---------- theo đời ----------
  var gens = {};
  people.forEach(function (p) { if (p.doi) (gens[p.doi] = gens[p.doi] || []).push(p); });
  var genKeys = Object.keys(gens).map(Number).sort(function (a, b) { return a - b; });
  var unknownGen = people.filter(function (p) { return !p.doi; });

  function renderGen(g) {
    $$("#chon-doi button").forEach(function (b) { b.setAttribute("aria-selected", b.dataset.g === String(g)); });
    var list = g === "?" ? unknownGen : gens[g];
    var html = '<p class="gen-intro">' + (g === "?" ? "Chưa xác định được đời" : "Đời " + g) + " – " + list.length + " người</p>";
    if (g === "?") html += '<p class="muted">Những người có trong gia phả nhưng tài liệu không ghi rõ là con của ai.</p>';
    $("#noi-dung-doi").innerHTML = html + groupedCards(list);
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
  function countDesc(p) { return descendants(p).length; }
  function node(p) {
    var sp = spouseShort(p) ? ' <span class="sp">– ' + spouseLabel(p).toLowerCase() + ": " + esc(spouseShort(p)) + "</span>" : "";
    var ns = namSinh(p) ? ' <span class="sp">(' + namSinh(p) + ")</span>" : "";
    var li = '<li><button type="button" class="node' + (p.daMat ? " dead" : "") + '" data-id="' + p.id + '">' +
      '<span class="doi">' + (p.doi ? "Đ" + p.doi : "Đ?") + '</span><span class="n">' + esc(p.ten) + "</span>" + ns + matTag(p) + flagHtml(p) + sp + "</button>";
    if (p.con.length) li += "<ul>" + p.con.map(node).join("") + "</ul>";
    if (p.chuaRo && p.chuaRo.length) li += '<div class="unknown-parent">Chưa rõ là con của ai trong chi này:<ul class="tree">' + p.chuaRo.map(node).join("") + "</ul></div>";
    return li + "</li>";
  }
  var khanh = data.roots[0];
  var treeHtml = '<details class="chi" open><summary>Đời 1 – Cụ Thượng Thượng Tổ</summary><div class="tree-body"><ul class="tree"><li>' +
    '<button type="button" class="node dead" data-id="' + khanh.id + '"><span class="doi">Đ1</span><span class="n">' + esc(khanh.ten) + "</span>" + matTag(khanh) + flagHtml(khanh) + "</button>" +
    '<div class="sp" style="margin:4px 0 0 6px">' + esc(khanh.ghiChu || "") + "</div></li></ul></div></details>";
  khanh.con.forEach(function (h) {
    treeHtml += '<details class="chi" data-chi="' + h.chi + '"><summary><span>' + esc(h.tenChi) + '</span><span class="count">' + (1 + countDesc(h)) + " người</span></summary>" +
      '<div class="tree-body"><ul class="tree">' + node(h) + "</ul></div></details>";
  });
  data.roots.slice(1).forEach(function (r) {
    treeHtml += '<details class="chi" data-chi="-1"><summary><span>Dòng cụ ' + esc(r.ten) + ' (em cụ Khánh)</span><span class="count">' + (1 + countDesc(r)) + " người</span></summary>" +
      '<div class="tree-body"><ul class="tree">' + node(r) + "</ul></div></details>";
  });
  $("#cay-chi").innerHTML = treeHtml;
  $("#mo-tat-ca").onclick = function () { $$("details.chi").forEach(function (d) { d.open = true; }); };
  $("#dong-tat-ca").onclick = function () { $$("details.chi").forEach(function (d) { d.open = false; }); };
  $("#in-cay").onclick = function () { $$("details.chi").forEach(function (d) { d.open = true; }); window.print(); };

  // ---------- chọn người (ô gợi ý dùng chung) ----------
  var searchIndex = people.map(function (p) { return { p: p, k: norm(p.ten + " " + (p.tenKhac || "") + " " + spouseShort(p)) }; });
  function findPeople(qRaw, limit) {
    var q = norm(qRaw.trim()); if (q.length < 2) return [];
    var words = q.split(/\s+/);
    var score = function (x) { var n = norm(x.p.ten); return words.every(function (w) { return n.indexOf(w) >= 0; }) ? (norm(short(x.p.ten)) === q ? 2 : 1) : 0; };
    return searchIndex.filter(function (x) { return words.every(function (w) { return x.k.indexOf(w) >= 0; }); })
      .sort(function (a, b) { return score(b) - score(a); }).slice(0, limit || 40).map(function (x) { return x.p; });
  }
  function describe(p) {
    var par = parentOf(p);
    return esc(chiName(p.chi)) + (p.doi ? " · Đời " + p.doi : "") + (par ? " · con " + honorific(par) + " " + esc(short(par.ten)) : "") +
      (spouseShort(p) ? " · " + spouseLabel(p).toLowerCase() + ": " + esc(spouseShort(p)) : "");
  }
  function picker(input, box, onPick) {
    function hide() { box.hidden = true; }
    input.addEventListener("input", function () {
      var res = findPeople(input.value);
      if (input.value.trim().length < 2) return hide();
      box.innerHTML = res.length ? res.map(function (p) {
        return '<button type="button" data-pick="' + p.id + '">' + esc(p.ten) + matTag(p) + flagHtml(p) + '<span class="sub">' + describe(p) + "</span></button>";
      }).join("") : '<div class="empty">Không tìm thấy tên phù hợp.</div>';
      box.hidden = false;
    });
    box.addEventListener("click", function (e) {
      var b = e.target.closest("[data-pick]"); if (!b) return;
      e.stopPropagation(); hide(); onPick(byId[b.dataset.pick]);
    });
    input.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { input.value = ""; hide(); }
      if (e.key === "Enter") { var f = box.querySelector("[data-pick]"); if (f) f.click(); }
    });
    document.addEventListener("click", function (e) { if (!box.contains(e.target) && e.target !== input) hide(); });
  }
  picker($("#tim"), $("#ket-qua-tim"), function (p) { $("#tim").value = ""; openPerson(p.id); });

  // ---------- tra cứu nâng cao ----------
  var fChi = $("#loc-chi"), fDoi = $("#loc-doi");
  fChi.innerHTML = '<option value="">Tất cả các chi</option>' + khanh.con.map(function (h) { return '<option value="' + h.chi + '">' + esc(h.tenChi) + "</option>"; }).join("") + '<option value="0">Cụ Thượng Thượng Tổ (Đời 1)</option><option value="-1">Dòng cụ Phạm Công Danh</option>';
  fDoi.innerHTML = '<option value="">Tất cả các đời</option>' + genKeys.map(function (g) { return '<option value="' + g + '">Đời ' + g + "</option>"; }).join("") + '<option value="?">Chưa rõ đời</option>';
  function runFilter() {
    var q = norm($("#loc-chu").value.trim()), chi = fChi.value, doi = fDoi.value, gt = $("#loc-gt").value, tt = $("#loc-tt").value, kt = $("#loc-kt").checked;
    var words = q ? q.split(/\s+/) : [];
    var list = people.filter(function (p) {
      if (chi !== "" && String(p.chi) !== chi) return false;
      if (doi === "?" ? p.doi : (doi !== "" && String(p.doi) !== doi)) return false;
      if (gt && p.gioiTinh !== gt) return false;
      if (tt === "song" && !conSong(p)) return false;
      if (tt === "mat" && !p.daMat) return false;
      if (kt && !(p.kiemTra && p.kiemTra.length)) return false;
      if (words.length) {
        var text = norm([p.ten, p.tenKhac, spouseShort(p), p.an ? "" : p.ghiChu, p.mo, p.ngayGio, hienChiTiet(p) ? p.queQuan : "", hienChiTiet(p) ? p.ngheNghiep : "", namSinh(p)].join(" "));
        if (!words.every(function (w) { return text.indexOf(w) >= 0; })) return false;
      }
      return true;
    });
    $("#ket-qua-loc").innerHTML = '<p class="gen-intro">' + list.length + " người phù hợp</p>" + (list.length ? groupedCards(list) : "");
  }
  ["#loc-chu", "#loc-chi", "#loc-doi", "#loc-gt", "#loc-tt", "#loc-kt"].forEach(function (s) { $(s).addEventListener("input", runFilter); $(s).addEventListener("change", runFilter); });
  $("#loc-xoa").onclick = function () { $("#loc-form").reset(); runFilter(); };
  runFilter();

  // ---------- quan hệ giữa hai người ----------
  var relA = null, relB = null;
  function setRel(which, p) {
    if (which === "a") relA = p; else relB = p;
    $("#qh-" + which).value = p ? p.ten : "";
    $("#qh-" + which + "-mo-ta").innerHTML = p ? describe(p) : "";
    renderRel();
  }
  picker($("#qh-a"), $("#qh-a-goi-y"), function (p) { setRel("a", p); });
  picker($("#qh-b"), $("#qh-b-goi-y"), function (p) { setRel("b", p); });
  $("#qh-doi-cho").onclick = function () { var t = relA; setRel("a", relB); setRel("b", t); };
  function termUp(n, anc) {
    var nu = anc && anc.gioiTinh === "nu";
    if (n === 1) return nu ? "mẹ" : "cha";
    if (n === 2) return nu ? "bà" : "ông";
    if (n === 3) return nu ? "cụ bà" : "cụ ông";
    if (n === 4) return nu ? "kỵ bà" : "kỵ ông";
    return "tổ tiên trên " + n + " đời";
  }
  function relation(a, b) {
    if (a === b) return { text: "Hai lựa chọn là cùng một người." };
    var pa = ancestors(a).concat([a]), pb = ancestors(b).concat([b]);
    var i = 0; while (i < pa.length && i < pb.length && pa[i] === pb[i]) i++;
    if (i === 0) return { text: "Không tìm thấy tổ tiên chung của hai người trong gia phả. (Dòng cụ Phạm Công Danh là em ruột cụ Phạm Công Khánh, nhưng gia phả không ghi tên cha của hai cụ.)" };
    var lca = pa[i - 1], da = pa.length - i, db = pb.length - i; // số đời từ tổ tiên chung xuống A, B
    var A = "<b>" + esc(a.ten) + "</b>", B = "<b>" + esc(b.ten) + "</b>", L = "<b>" + esc(lca.ten) + "</b>";
    var t, sideNote = "";
    function noiNgoai(desc, steps) { if (steps < 2) return ""; var par = parentOf(desc); return par && par.gioiTinh === "nu" ? " (bên ngoại)" : " (bên nội)"; }
    if (da === 0) t = A + " là " + termUp(db, a) + noiNgoai(b, db) + " của " + B + " – trên " + db + " đời.";
    else if (db === 0) t = B + " là " + termUp(da, b) + noiNgoai(a, da) + " của " + A + " – trên " + da + " đời.";
    var ae = a.gioiTinh === "nu" && b.gioiTinh === "nu" ? "chị em" : (a.gioiTinh !== "nu" && b.gioiTinh !== "nu" ? "anh em" : "anh chị em");
    if (da === 0 || db === 0) {} else if (da === 1 && db === 1) {
      t = A + " và " + B + " là " + ae + " ruột, cùng là con của " + L + ".";
      sideNote = "Gia phả không ghi đủ thứ tự sinh, nên trang không xác định ai là anh/chị, ai là em. Nếu " + esc(short(lca.ten)) + " có nhiều vợ thì có thể là anh chị em khác mẹ – xem ghi chú từng người.";
    } else if (da === db) {
      t = A + " và " + B + " là " + ae + " họ cùng đời (Đời " + a.doi + "), chung " + termUp(da, lca) + " là " + L + ".";
      sideNote = "Hai người cách tổ tiên chung " + da + " đời. Vai anh/em trong họ tính theo thứ bậc của nhánh trên, gia phả chưa ghi đủ để xác định.";
    } else {
      var up = da < db ? a : b, down = da < db ? b : a, dUp = Math.min(da, db), diff = Math.abs(da - db);
      var U = "<b>" + esc(up.ten) + "</b>", D = "<b>" + esc(down.ten) + "</b>";
      if (dUp === 1 && diff === 1) {
        var parentDown = parentOf(down), ngoai = parentDown && parentDown.gioiTinh === "nu";
        var vai = up.gioiTinh === "nu" ? (ngoai ? "bác hoặc dì" : "bác hoặc cô") : (ngoai ? "cậu" : "bác hoặc chú");
        t = U + " là " + vai + " ruột của " + D + " (anh chị em ruột với " + esc(parentDown.ten) + ").";
      } else {
        t = U + " thuộc vai trên " + diff + " đời so với " + D + ". Hai người có tổ tiên chung là " + L + ".";
      }
    }
    var line = function (list) { return list.map(function (p) { return '<button type="button" data-id="' + p.id + '">' + esc(short(p.ten)) + "</button>"; }).join(" → "); };
    var path = '<div class="lineage">' + line(pa.slice(i - 1)) + "</div>" + '<div class="lineage">' + line(pb.slice(i - 1)) + "</div>";
    return { text: t, note: sideNote, path: path, lca: lca };
  }
  function renderRel() {
    var out = $("#qh-ket-qua");
    if (!relA || !relB) { out.innerHTML = '<p class="muted">Chọn đủ hai người để xem quan hệ.</p>'; return; }
    var r = relation(relA, relB);
    out.innerHTML = '<div class="rel-card"><p class="rel-main">' + r.text + "</p>" + (r.note ? '<p class="muted small">' + r.note + "</p>" : "") +
      (r.path ? "<h3>Đường dẫn từ tổ tiên chung</h3>" + r.path : "") + "</div>";
  }
  renderRel();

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
  var today = new Date();
  gio.forEach(function (g) { var n = AmLich.nextOccurrence(g.d, g.m, today); g.next = n && n.date; });
  var months = [];
  for (var i = 1; i <= 12; i++) months.push(gio.filter(function (g) { return g.m === i; }).sort(function (a, b) { return a.d - b.d; }));
  function gioItem(g, showWeekday) {
    var dl = g.next ? (showWeekday ? THU[g.next.getDay()] + ", " : "") + fmtDate(g.next) : "";
    return '<li><span class="day">' + g.d + "/" + g.m + '</span><span class="who"><button type="button" data-id="' + g.id + '">' + esc(g.label) + "</button>" +
      '<span class="sub">' + esc(g.sub) + (g.note ? " · " + esc(g.note) : "") + "</span></span>" +
      (dl ? '<span class="solar" title="Ngày dương lịch lần tới">' + dl + "</span>" : "") + "</li>";
  }
  var soon = gio.filter(function (g) { return g.next && (g.next - today) / 864e5 <= 60; }).sort(function (a, b) { return a.next - b.next; });
  var homNayAm = AmLich.solarToLunar(today.getDate(), today.getMonth() + 1, today.getFullYear());
  $("#hom-nay").textContent = "Hôm nay " + THU[today.getDay()] + ", " + fmtDate(today) + " – tức ngày " + homNayAm[0] + "/" + homNayAm[1] + (homNayAm[3] ? " (nhuận)" : "") + " năm " + AmLich.canChiNam(homNayAm[2]) + " âm lịch.";
  $("#gio-sap-toi").innerHTML = soon.length ? '<ul class="soon">' + soon.map(function (g) { return gioItem(g, true); }).join("") + "</ul>" : '<p class="muted">Không có ngày giỗ nào trong 60 ngày tới.</p>';
  $("#lich-gio").innerHTML = '<div class="months">' + months.map(function (list, idx) {
    if (!list.length) return "";
    return '<div class="month"><h3>Tháng ' + (idx + 1) + " âm lịch</h3><ul>" + list.map(function (g) { return gioItem(g, false); }).join("") + "</ul></div>";
  }).join("") + "</div>";
  $("#tai-lich").onclick = function () { GiaPhaXuat.taiLich(gio); };

  // ---------- cần kiểm tra ----------
  var issuePeople = {};
  people.forEach(function (p) { (p.kiemTra || []).forEach(function (k) { (issuePeople[k] = issuePeople[k] || []).push(p); }); });
  $("#ds-kiem-tra").innerHTML = Object.keys(issues).sort(function (a, b) { return a - b; }).map(function (k) {
    var ps = issuePeople[k] || [];
    return '<li id="van-de-' + k + '" value="' + k + '">' + esc(issues[k]) +
      (ps.length ? '<div class="people">' + ps.map(function (p) { return '<button type="button" class="link" data-id="' + p.id + '">' + esc(p.ten) + " · " + esc(chiName(p.chi)) + "</button>"; }).join("") + "</div>" : "") + "</li>";
  }).join("");

  // ---------- thống kê ----------
  $("#thong-ke").innerHTML = [
    [people.length, "người có tên trên trang này"],
    [genKeys.length, "đời (tính cả bổ sung 2021)"],
    [13, "chi (6 chi trai, 7 chi gái)"],
    [193, "người sinh ra trong họ (theo gia phả, năm 2000)"],
    [114, "người còn sống (theo gia phả, năm 2000)"]
  ].map(function (s) { return '<div class="stat"><b>' + s[0] + "</b><span>" + s[1] + "</span></div>"; }).join("");

  // ---------- góp ý ----------
  function gopYUrl(title, body) {
    if (cfg.khoGitHub) return "https://github.com/" + cfg.khoGitHub + "/issues/new?title=" + encodeURIComponent(title) + "&body=" + encodeURIComponent(body);
    if (cfg.emailGopY) return "mailto:" + cfg.emailGopY + "?subject=" + encodeURIComponent(title) + "&body=" + encodeURIComponent(body);
    return "";
  }
  function gopYMau(p) {
    return "Người: " + p.ten + " (" + chiName(p.chi) + (p.doi ? ", Đời " + p.doi : "") + ")\n" +
      "Thông tin hiện ghi trên trang: " + [p.voChong && spouseLabel(p) + ": " + p.voChong, p.ngayGio && "giỗ " + p.ngayGio, p.mo && "mộ: " + p.mo].filter(Boolean).join("; ") + "\n\n" +
      "Nội dung cần sửa / bổ sung:\n\n\nNguồn (ai cho biết, giấy tờ nào):\n\nNgười góp ý (tên, quan hệ trong họ):\n";
  }
  (function footerLinks() {
    var links = [];
    var u = gopYUrl("Đề xuất bổ sung thành viên mới", "Họ tên người mới:\nLà con của (ghi tên cha/mẹ trên trang):\nVợ/chồng:\nNăm sinh / ngày mất / ngày giỗ (nếu có):\nGhi chú:\n\nNguồn:\nNgười đề xuất:\n");
    if (u) links.push('<a href="' + esc(u) + '" target="_blank" rel="noopener">Đề xuất thêm người mới</a>');
    var u2 = gopYUrl("Báo thông tin sai", "Trang / người có thông tin sai:\nNội dung sai:\nNội dung đúng:\nNguồn:\nNgười báo:\n");
    if (u2) links.push('<a href="' + esc(u2) + '" target="_blank" rel="noopener">Báo thông tin sai</a>');
    if (cfg.khoGitHub) {
      links.push('<a href="https://github.com/' + esc(cfg.khoGitHub) + '/commits/main/du-lieu/gia-pha.js" target="_blank" rel="noopener">Lịch sử chỉnh sửa dữ liệu</a>');
      links.push('<a href="https://github.com/' + esc(cfg.khoGitHub) + '/issues" target="_blank" rel="noopener">Các góp ý đang chờ duyệt</a>');
    }
    links.push('<button type="button" class="linkbtn" id="tai-gedcom">Tải dữ liệu GEDCOM</button>');
    links.push('<button type="button" class="linkbtn" id="tai-json">Tải dữ liệu JSON (sao lưu)</button>');
    $("#lien-ket-chan").innerHTML = links.join(" · ");
    $("#tai-gedcom").onclick = function () { GiaPhaXuat.taiGedcom(data, { chiName: chiName, namSinh: namSinh, hienChiTiet: hienChiTiet }); };
    $("#tai-json").onclick = function () { GiaPhaXuat.taiJson(data); };
  })();

  // ---------- chi tiết một người ----------
  var dlg = $("#chi-tiet");
  function personBtn(p) { return '<button type="button" data-id="' + p.id + '">' + esc(p.ten) + (p.daMat ? " (đã mất)" : "") + "</button>"; }
  function openPerson(id) {
    var p = byId[id]; if (!p) return;
    var par = parentOf(p), anc = ancestors(p);
    var sibs = par ? par.con.filter(function (c) { return c !== p; }) : [];
    var rows = [];
    rows.push(["Thuộc", chiName(p.chi) + (p.doi ? " · Đời " + p.doi : " · chưa rõ đời")]);
    if (p.an) {
      rows.push(["Hồ sơ", '<span class="muted">Gia đình đã chọn ẩn thông tin chi tiết của người này.</span>']);
    } else {
      if (p.tenKhac) rows.push(["Tên khác", esc(p.tenKhac)]);
      if (namSinh(p)) rows.push(["Năm sinh", esc(namSinh(p))]);
      if (p.ngaySinh && hienChiTiet(p)) rows.push(["Ngày sinh", esc(p.ngaySinh)]);
      if (p.ngayMat) rows.push(["Ngày mất", esc(p.ngayMat)]);
      if (p.queQuan && hienChiTiet(p)) rows.push(["Quê quán", esc(p.queQuan)]);
      if (p.ngheNghiep && hienChiTiet(p)) rows.push(["Nghề nghiệp", esc(p.ngheNghiep)]);
      if (p.voChong) rows.push([spouseLabel(p), esc(p.voChong)]);
      if (p.ngayGio) {
        var g = /(\d{1,2})\/(\d{1,2})/.exec(p.ngayGio), nx = g && AmLich.nextOccurrence(+g[1], +g[2], new Date());
        rows.push(["Ngày giỗ", esc(p.ngayGio) + " (âm lịch)" + (nx ? '<br><span class="muted small">Lần tới: ' + THU[nx.date.getDay()] + ", " + fmtDate(nx.date) + "</span>" : "")]);
      }
      if (p.mo) rows.push(["Phần mộ", esc(p.mo)]);
      if (p.tieuSu) rows.push(["Tiểu sử", esc(p.tieuSu)]);
      if (p.ghiChu) rows.push(["Ghi chú", esc(p.ghiChu)]);
      if (p.taiLieu && p.taiLieu.length) rows.push(["Tài liệu", '<ul class="docs">' + p.taiLieu.map(function (t) { return '<li><a href="' + esc(t.url) + '" target="_blank" rel="noopener">' + esc(t.ten) + "</a></li>"; }).join("") + "</ul>"]);
    }
    if (par) rows.push([p.conNuoi ? "Cha / mẹ nuôi" : "Cha / mẹ", '<div class="ct-links">' + personBtn(par) + "</div>"]);
    if (p.chuaRoCha) rows.push(["Cha / mẹ", '<span class="flag">⚠ Tài liệu không ghi rõ</span>']);
    if (p.con.length) rows.push(["Các con (" + p.con.length + ")", '<div class="ct-links">' + p.con.map(personBtn).join("") + "</div>"]);
    if (sibs.length) rows.push(["Anh chị em", '<div class="ct-links">' + sibs.map(personBtn).join("") + "</div>"]);
    var html = (p.anh && !p.an ? '<img class="avatar" src="' + esc(p.anh) + '" alt="' + esc(p.ten) + '">' : "") +
      '<h2 class="ct-head" id="ct-ten">' + esc(p.ten) + "</h2>" +
      '<p class="ct-sub">' + (p.gioiTinh === "nu" ? "Nữ" : "Nam") + (p.daMat ? " · đã mất" : "") + (p.conNuoi ? " · con nuôi" : "") + "</p>";
    if (anc.length) html += '<div class="lineage">' + anc.map(function (a) { return '<button type="button" data-id="' + a.id + '">' + esc(short(a.ten)) + "</button>"; }).join(" → ") + " → <b>" + esc(short(p.ten)) + "</b></div>";
    html += '<dl class="ct-list">' + rows.map(function (r) { return "<dt>" + r[0] + "</dt><dd>" + r[1] + "</dd>"; }).join("") + "</dl>";
    if (p.kiemTra && p.kiemTra.length) {
      html += '<div class="ct-issues"><b>⚠ Cần kiểm tra</b>' + p.kiemTra.map(function (k) {
        return '<p><a href="#van-de-' + k + '" data-close>Mục ' + k + "</a>: " + esc(issues[k] || "") + "</p>";
      }).join("") + "</div>";
    }
    var u = gopYUrl("Góp ý: " + p.ten, gopYMau(p));
    html += '<div class="ct-actions">' +
      '<button type="button" data-act="so-do" data-pid="' + p.id + '">Xem trên sơ đồ</button>' +
      '<button type="button" data-act="quan-he" data-pid="' + p.id + '">Tìm quan hệ với người khác</button>' +
      (u ? '<a class="btnlike" href="' + esc(u) + '" target="_blank" rel="noopener">Góp ý / báo sai</a>' : "") + "</div>";
    $("#ct-noi-dung").innerHTML = html;
    if (!dlg.open) { if (dlg.showModal) dlg.showModal(); else dlg.setAttribute("open", ""); }
    $(".dialog-body", dlg).scrollTop = 0;
  }
  function closeDlg() { if (dlg.close) dlg.close(); else dlg.removeAttribute("open"); }
  dlg.addEventListener("click", function (e) {
    if (e.target === dlg) return closeDlg();
    if (e.target.closest("[data-close]")) closeDlg();
    var act = e.target.closest("[data-act]");
    if (act) {
      var p = byId[act.dataset.pid]; closeDlg();
      if (act.dataset.act === "so-do") { GiaPhaSoDo.focus(p); goTab("so-do"); }
      if (act.dataset.act === "quan-he") { setRel("a", p); goTab("quan-he"); $("#qh-b").focus(); }
    }
  });
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-id]");
    if (b) { e.preventDefault(); openPerson(b.dataset.id); }
  });

  // ---------- sơ đồ ----------
  GiaPhaSoDo.init({ data: data, root: $("#so-do-khung"), select: $("#so-do-goc"), chiName: chiName, short: short, onOpen: openPerson, chiHead: chiHead });
  onShow["so-do"] = function () { GiaPhaSoDo.show(); };
  picker($("#so-do-tim"), $("#so-do-goi-y"), function (p) { $("#so-do-tim").value = ""; GiaPhaSoDo.focus(p); });

  window.GiaPha = { data: data, openPerson: openPerson, relation: relation };
  showTab();
})();
