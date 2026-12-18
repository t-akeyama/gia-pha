/* Chuyển dữ liệu giữa Supabase và cấu trúc cây mà giao diện dùng (giống GiaPhaParser.parse).
   Có thêm: đọc GEDCOM và đổi dữ liệu cây sang các dòng để nhập vào Supabase. */
(function (root) {
  "use strict";
  var LA_MA = ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX"];
  var EVENT_PREFIX = { gio: "Giỗ ", sinh_nhat: "Sinh nhật ", hop_mat: "Họp mặt ", thanh_minh: "Thanh minh ", khac: "" };

  // ---------- Supabase → cây ----------
  function toData(json, urls) {
    urls = urls || {};
    var people = [], byId = {}, roots = [], issues = {}, chiLabels = {};
    json.persons.forEach(function (r) {
      var p = {
        id: r.id, ten: r.full_name, con: [], raw: r,
        gioiTinh: r.gender || "", daMat: !!r.is_deceased, conNuoi: !!r.is_adopted, anHoSo: !!r.is_hidden
      };
      if (r.restricted) {
        p.an = true;
        p.anLyDo = r.is_hidden ? "Hồ sơ này đang được ẩn." : "Thông tin chi tiết của người còn sống chỉ hiện cho người có quyền xem.";
      } else {
        p.tenKhac = r.other_names; p.namSinh = r.birth_date; p.ngayMat = r.death_date; p.ngayGio = r.death_anniv;
        p.queQuan = r.hometown; p.ngheNghiep = r.occupation; p.mo = r.burial; p.tieuSu = r.biography; p.ghiChu = r.notes;
        p.tranhChap = r.dispute_note;
        if (r.avatar_path) p.anh = /^https?:|^data:/.test(r.avatar_path) ? r.avatar_path : urls[r.avatar_path];
      }
      people.push(p); byId[p.id] = p;
    });
    // vợ / chồng
    var unionsBy = {};
    (json.unions || []).forEach(function (u) { if (!u.restricted) (unionsBy[u.person_id] = unionsBy[u.person_id] || []).push(u); });
    people.forEach(function (p) {
      var us = (unionsBy[p.id] || []).sort(function (a, b) { return a.order_no - b.order_no; });
      p.hon = us;
      if (!us.length || p.an) return;
      p.voChong = us.map(function (u) {
        var sp = u.spouse_id && byId[u.spouse_id] ? byId[u.spouse_id].ten : (u.spouse_name || "không rõ tên");
        var extra = [];
        if (u.spouse_death_anniv) extra.push("giỗ " + u.spouse_death_anniv);
        if (u.spouse_details) extra.push(u.spouse_details);
        if (u.status === "divorced") extra.push("đã ly hôn");
        return (u.label ? u.label + ": " : "") + sp + (extra.length ? " (" + extra.join(", ") + ")" : "");
      }).join("; ");
    });
    // quan hệ cha mẹ – con
    people.forEach(function (p) {
      var r = p.raw;
      if (r.parent_id && byId[r.parent_id]) { p.cha = r.parent_id; byId[r.parent_id].con.push(p); }
      else if (r.unplaced_under && byId[r.unplaced_under]) { p.chuaRoCha = true; var h = byId[r.unplaced_under]; (h.chuaRo = h.chuaRo || []).push(p); }
      else roots.push(p);
    });
    // đời, chi
    function walk(p, doi, chi) {
      if (p.raw.branch_no != null) { chi = p.raw.branch_no; p.tenChi = p.raw.branch_label || ("Chi " + (LA_MA[chi] || chi) + " – " + p.ten); }
      p.doi = doi; p.chi = chi;
      p.con.forEach(function (c) { walk(c, doi ? doi + 1 : null, chi); });
      (p.chuaRo || []).forEach(function (c) { walk(c, null, chi); });
    }
    roots.forEach(function (r, i) {
      var c = i === 0 ? 0 : -i;
      walk(r, 1, c);
      if (r.raw.branch_no == null) chiLabels[c] = r.raw.branch_label || "Dòng " + r.ten;
    });
    people.forEach(function (p) { if (p.doi === undefined) { p.doi = null; } if (p.chi === undefined) p.chi = 0; });
    // mục cần kiểm tra
    (json.issues || []).forEach(function (it) {
      issues[it.no] = { text: it.content, resolved: it.status === "resolved", resolution: it.resolution, id: it.id };
      if (it.status !== "resolved") (it.person_ids || []).forEach(function (pid) { var p = byId[pid]; if (p) (p.kiemTra = p.kiemTra || []).push(String(it.no)); });
    });
    // tài liệu
    (json.documents || []).forEach(function (d) {
      var p = d.person_id && byId[d.person_id]; if (!p || p.an) return;
      (p.taiLieu = p.taiLieu || []).push(d.url ? { ten: d.title, url: d.url } : { ten: d.title, docId: d.id });
    });
    // sự kiện → lịch
    var extraGio = (json.events || []).filter(function (e) { return e.day && e.month; }).map(function (e) {
      return { d: e.day, m: e.month, year: e.year || null, solar: !e.is_lunar, label: e.title, prefix: EVENT_PREFIX[e.kind] || "", sub: [e.location, e.notes].filter(Boolean).join(" · "), id: e.person_id && byId[e.person_id] ? e.person_id : null, event: e };
    });
    return { people: people, roots: roots, issues: issues, byId: byId, chiLabels: chiLabels, extraGio: extraGio, tree: json.tree, access: json.access, role: json.role, documents: json.documents || [], events: json.events || [] };
  }

  // ---------- GEDCOM → cây (cùng cấu trúc với GiaPhaParser) ----------
  function fromGedcom(text) {
    var recs = {}, cur = null, sub = null, sub2 = null;
    text.replace(/^\uFEFF/, "").split(/\r?\n/).forEach(function (line) {
      var m = /^\s*(\d+)\s+(@[^@]+@\s+)?(\w+)(?:\s(.*))?$/.exec(line); if (!m) return;
      var lv = +m[1], xref = m[2] && m[2].trim(), tag = m[3], val = m[4] || "";
      if (lv === 0) { cur = xref ? (recs[xref] = { type: tag, f: [] }) : null; sub = null; return; }
      if (!cur) return;
      if (lv === 1) { sub = { tag: tag, val: val, f: [] }; cur.f.push(sub); sub2 = null; }
      else if (sub && lv === 2) {
        if (tag === "CONT" || tag === "CONC") sub.val += (tag === "CONT" ? "\n" : "") + val;
        else { sub2 = { tag: tag, val: val }; sub.f.push(sub2); }
      } else if (sub2 && lv === 3 && (tag === "CONT" || tag === "CONC")) sub2.val += (tag === "CONT" ? "\n" : "") + val;
    });
    function get(r, tag) { return r.f.filter(function (x) { return x.tag === tag; }); }
    function sub1(x, tag) { var y = x && x.f.filter(function (z) { return z.tag === tag; })[0]; return y ? y.val : ""; }
    var people = [], byX = {};
    Object.keys(recs).forEach(function (x) {
      var r = recs[x]; if (r.type !== "INDI") return;
      var name = (get(r, "NAME")[0] || { val: "Không rõ tên" }).val;
      var nm = /^(.*?)\/(.*?)\/(.*)$/.exec(name);
      if (nm) name = [nm[2], nm[1], nm[3]].map(function (s) { return s.trim(); }).filter(Boolean).join(" ");
      var p = { id: x, ten: name || "Không rõ tên", con: [], gioiTinh: (sub1({ f: r.f }, "SEX") || "").toUpperCase() === "F" ? "nu" : "nam" };
      var b = get(r, "BIRT")[0], d = get(r, "DEAT")[0], bu = get(r, "BURI")[0];
      if (b) p.ngaySinh = sub1(b, "DATE") || undefined;
      if (d) { p.daMat = true; p.ngayMat = sub1(d, "DATE") || undefined; var dn = sub1(d, "NOTE"); var gm = /giỗ[^:]*:\s*(\d{1,2}\/\d{1,2})/i.exec(dn); if (gm) p.ngayGio = gm[1]; }
      if (bu) p.mo = sub1(bu, "PLAC") || undefined;
      var oc = get(r, "OCCU")[0]; if (oc) p.ngheNghiep = oc.val;
      var notes = get(r, "NOTE").map(function (n) { return n.val; }).filter(function (v) { return v && v.charAt(0) !== "@"; });
      if (notes.length) p.ghiChu = notes.join("\n");
      p._famc = get(r, "FAMC").map(function (f) { return { fam: f.val, adopted: /adopted/i.test(sub1(f, "PEDI")) }; });
      p._fams = get(r, "FAMS").map(function (f) { return f.val; });
      people.push(p); byX[x] = p;
    });
    // gia đình: chọn người "trong họ" (có cha mẹ trong tệp) làm cha/mẹ chính; người kia ghi là vợ/chồng
    var spouses = {};
    Object.keys(recs).forEach(function (x) {
      var r = recs[x]; if (r.type !== "FAM") return;
      var h = byX[sub1(r, "HUSB")], w = byX[sub1(r, "WIFE")];
      var main = h && h._famc.length ? h : (w && w._famc.length ? w : (h || w)), other = main === h ? w : h;
      get(r, "CHIL").forEach(function (c) {
        var ch = byX[c.val]; if (!ch || !main || ch.cha) return;
        ch.cha = main.id; main.con.push(ch);
        if (ch._famc.some(function (f) { return f.fam === x && f.adopted; })) ch.conNuoi = true;
      });
      if (main && other) (spouses[main.id] = spouses[main.id] || []).push(other);
    });
    // người chỉ là vợ/chồng (không có cha mẹ, không có con riêng ngoài gia đình đó) thì gộp thành thông tin vợ/chồng
    var drop = {};
    Object.keys(spouses).forEach(function (mid) {
      var main = byX[mid];
      main._spouses = spouses[mid].map(function (s) {
        if (!s.cha && !s.con.length && s._fams.length <= 1) {
          drop[s.id] = 1;
          return { spouse_name: s.ten, spouse_details: [s.ngaySinh && "sinh " + s.ngaySinh, s.ngayMat && "mất " + s.ngayMat, s.mo && "mộ: " + s.mo, s.ghiChu].filter(Boolean).join("; ") || null, spouse_death_anniv: s.ngayGio || null };
        }
        return { spouse_id: s.id };
      });
    });
    people = people.filter(function (p) { return !drop[p.id]; });
    var roots = people.filter(function (p) { return !p.cha; });
    return { people: people, roots: roots, issues: {}, byId: people.reduce(function (o, p) { o[p.id] = p; return o; }, {}) };
  }

  // ---------- cây → các dòng để nhập Supabase ----------
  function splitSpouses(s) {
    var out = [], depth = 0, cur = "";
    for (var i = 0; i < s.length; i++) {
      var c = s[i];
      if (c === "(") depth++; if (c === ")") depth--;
      if (c === ";" && depth === 0) { out.push(cur.trim()); cur = ""; } else cur += c;
    }
    if (cur.trim()) out.push(cur.trim());
    return out;
  }
  function toRows(tree, treeId, opts) {
    opts = opts || {};
    var uuid = function () { return crypto.randomUUID(); };
    var idMap = {}, levels = [], unions = [], docs = [], links = [], issues = [];
    tree.people.forEach(function (p) { idMap[p.id] = uuid(); });
    var chiHeads = {};
    tree.people.forEach(function (p) { if (p.tenChi) chiHeads[p.chi] = p; });
    function rowOf(p, order) {
      var anh = p.anh ? (/^https?:/.test(p.anh) ? p.anh : (opts.baseUrl ? new URL(p.anh, opts.baseUrl).href : p.anh)) : null;
      return {
        id: idMap[p.id], tree_id: treeId, full_name: p.ten, other_names: p.tenKhac || null,
        gender: p.gioiTinh === "nu" ? "nu" : (p.gioiTinh === "nam" ? "nam" : null), is_deceased: !!p.daMat,
        birth_date: p.ngaySinh || p.namSinh || null, death_date: p.ngayMat || null, death_anniv: p.ngayGio || null,
        hometown: p.queQuan || null, occupation: p.ngheNghiep || null, burial: p.mo || null, biography: p.tieuSu || null, notes: p.ghiChu || null,
        avatar_path: anh, parent_id: p.cha ? idMap[p.cha] : null, is_adopted: !!p.conNuoi, birth_order: order,
        unplaced_under: p.chuaRoCha && chiHeads[p.chi] ? idMap[chiHeads[p.chi].id] : null,
        branch_no: p.tenChi && p.chi > 0 ? p.chi : null, branch_label: p.tenChi || null, is_hidden: !!p.an
      };
    }
    // xếp theo tầng để cha/mẹ luôn được thêm trước con
    var seen = {};
    function place(p, depth, order) {
      if (seen[p.id]) return; seen[p.id] = 1;
      (levels[depth] = levels[depth] || []).push(rowOf(p, order));
      p.con.forEach(function (c, i) { place(c, depth + 1, i + 1); });
    }
    tree.roots.forEach(function (r, i) { place(r, 0, i + 1); });
    var rest = tree.people.filter(function (p) { return !seen[p.id]; });
    var guard = 0;
    while (rest.length && guard++ < 50) { // người "chưa rõ cha" gắn với đầu chi đã có
      rest.forEach(function (p, i) { if (!p.cha) place(p, levels.length, i + 1); });
      rest = rest.filter(function (p) { return !seen[p.id]; });
    }
    tree.people.forEach(function (p) {
      if (p._spouses) p._spouses.forEach(function (s, i) { unions.push({ tree_id: treeId, person_id: idMap[p.id], spouse_id: s.spouse_id ? idMap[s.spouse_id] : null, spouse_name: s.spouse_name || null, spouse_details: s.spouse_details || null, spouse_death_anniv: s.spouse_death_anniv || null, order_no: i + 1 }); });
      else if (p.voChong) splitSpouses(p.voChong).forEach(function (s, i) { unions.push({ tree_id: treeId, person_id: idMap[p.id], spouse_name: s, order_no: i + 1 }); });
      (p.taiLieu || []).forEach(function (t) { docs.push({ tree_id: treeId, title: t.ten, url: t.url, person_id: idMap[p.id], kind: "khac" }); });
    });
    Object.keys(tree.issues || {}).forEach(function (k) {
      var id = uuid(), it = tree.issues[k];
      issues.push({ id: id, tree_id: treeId, no: +k, content: typeof it === "string" ? it : it.text });
      tree.people.forEach(function (p) { if ((p.kiemTra || []).indexOf(String(k)) >= 0) links.push({ person_id: idMap[p.id], issue_id: id }); });
    });
    return { levels: levels.filter(Boolean), unions: unions, documents: docs, issues: issues, personIssues: links, count: tree.people.length };
  }


  // Phần "Giới thiệu" do quản trị viên viết. Cú pháp đơn giản (mọi chữ đều được thoát HTML trước):
  //   dòng trống: sang đoạn mới · "## Tiêu đề" · "> câu thơ" (nhiều dòng liền nhau thành một khổ)
  //   "- mục" (danh sách) · **chữ đậm** · ![chú thích](đường dẫn ảnh) – nhiều ảnh liền nhau thành bộ ảnh
  //   "(nhỏ) ..." : đoạn chữ nhỏ, màu nhạt
  function introHtml(text) {
    var e = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
    var inline = function (s) { return e(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>"); };
    var safeUrl = function (u) { u = u.trim(); return /^https?:\/\//i.test(u) || /^[\w\-.\/%]+$/.test(u) && !/^\/\//.test(u) ? u : null; };
    var img = /^!\[([^\]]*)\]\(([^)\s]+)\)$/;
    var out = [];
    String(text || "").replace(/\r/g, "").split(/\n\s*\n/).forEach(function (block) {
      var lines = block.split("\n").map(function (l) { return l.trim(); }).filter(Boolean);
      if (!lines.length) return;
      var all = function (re) { return lines.every(function (l) { return re.test(l); }); };
      if (all(img)) {
        var pics = lines.map(function (l) { var m = img.exec(l), u = safeUrl(m[2]); return u ? { alt: m[1], src: u } : null; }).filter(Boolean);
        if (pics.length === 1) out.push('<figure class="photo"><img src="' + e(pics[0].src) + '" alt="' + e(pics[0].alt) + '" loading="lazy">' + (pics[0].alt ? "<figcaption>" + e(pics[0].alt) + "</figcaption>" : "") + "</figure>");
        else if (pics.length) out.push('<div class="gallery">' + pics.map(function (x) { return '<img src="' + e(x.src) + '" alt="' + e(x.alt) + '" loading="lazy">'; }).join("") + "</div>");
        return;
      }
      lines.forEach(function (l, i) {
        var prev = out[out.length - 1];
        if (/^#{1,3}\s/.test(l)) out.push("<h3>" + inline(l.replace(/^#+\s*/, "")) + "</h3>");
        else if (/^>/.test(l)) { var v = inline(l.replace(/^>\s?/, "")); if (i && /^>/.test(lines[i - 1]) && /<\/blockquote>$/.test(prev)) out[out.length - 1] = prev.replace(/<\/blockquote>$/, "<br>" + v + "</blockquote>"); else out.push('<blockquote class="verse">' + v + "</blockquote>"); }
        else if (/^[-•]\s/.test(l)) { var li = "<li>" + inline(l.replace(/^[-•]\s*/, "")) + "</li>"; if (i && /^[-•]\s/.test(lines[i - 1]) && /<\/ul>$/.test(prev)) out[out.length - 1] = prev.replace(/<\/ul>$/, li + "</ul>"); else out.push('<ul class="timeline">' + li + "</ul>"); }
        else if (/^\(nhỏ\)\s*/.test(l)) out.push('<p class="muted small">' + inline(l.replace(/^\(nhỏ\)\s*/, "")) + "</p>");
        else if (i && /<\/p>$/.test(prev) && !/^[#>\-•(]/.test(lines[i - 1])) out[out.length - 1] = prev.replace(/<\/p>$/, " " + inline(l) + "</p>");
        else out.push("<p>" + inline(l) + "</p>");
      });
    });
    return out.join("\n");
  }

  root.GiaPhaSB = { introHtml: introHtml, toData: toData, fromGedcom: fromGedcom, toRows: toRows, splitSpouses: splitSpouses };
})(this);
