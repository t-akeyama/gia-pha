/* Đọc dữ liệu gia phả dạng văn bản (xem du-lieu/gia-pha.txt) thành cây dữ liệu. */
(function (root) {
  "use strict";

  var KEYS = { gt: "gioiTinh", vo: "voChong", chong: "voChong", sinh: "namSinh", gio: "ngayGio", mo: "mo", mat: "daMat", ghichu: "ghiChu", kt: "kiemTra" };

  function parse(text) {
    var people = [], roots = [], issues = {}, stack = [], pendingChi = null, id = 0;
    text.split(/\r?\n/).forEach(function (raw, lineNo) {
      if (!raw.trim() || /^\s*#/.test(raw)) return;
      var line = raw.replace(/\s+$/, "");
      var m = /^!(\d+)\s+(.*)$/.exec(line.trim());
      if (m) { issues[m[1]] = m[2]; return; }
      var indent = line.match(/^ */)[0].length;
      var level = Math.floor(indent / 2);
      var body = line.trim();

      m = /^@chi\s+(\d+)\s*\|\s*(.*)$/.exec(body);
      if (m) { pendingChi = { so: +m[1], ten: m[2] }; return; }

      var chuaRo = null;
      m = /^\?\s*(\d+)\s*\|\s*(.*)$/.exec(body);
      if (m) { chuaRo = +m[1]; body = m[2]; }

      var parts = body.split(/\s;\s/);
      var p = { id: "p" + (++id), ten: parts[0].trim(), con: [], dong: lineNo + 1 };
      parts.slice(1).forEach(function (kv) {
        var i = kv.indexOf(":");
        if (i < 0) return;
        var k = kv.slice(0, i).trim(), v = kv.slice(i + 1).trim();
        if (!KEYS[k]) return;
        if (k === "kt") v = v.split(/\s*,\s*/).filter(Boolean);
        if (k === "mat") v = v === "co";
        if (k === "gt") v = v === "nu" ? "nu" : "nam";
        p[KEYS[k]] = v;
      });

      stack.length = level;
      var parent = level > 0 ? stack[level - 1] : null;
      p.doi = parent ? parent.doi + 1 : 1;
      if (chuaRo) { p.chuaRoCha = true; p.doi = null; }
      else if (parent && parent.chuaRoCha) p.doi = null;
      if (parent) { p.cha = parent.id; parent.con.push(p); } else roots.push(p);

      if (pendingChi && !chuaRo) { p.chi = pendingChi.so; p.tenChi = pendingChi.ten; pendingChi = null; }
      else if (chuaRo) p.chi = chuaRo;
      else if (parent) p.chi = parent.chi;
      if (chuaRo) { p.cha = null; if (parent) parent.con.pop(); }

      stack[level] = p;
      people.push(p);
    });
    // người "chưa rõ cha" gắn vào chi tương ứng
    var chiHeads = {};
    people.forEach(function (p) { if (p.tenChi) chiHeads[p.chi] = p; });
    people.forEach(function (p) {
      if (p.chuaRoCha && chiHeads[p.chi]) { (chiHeads[p.chi].chuaRo = chiHeads[p.chi].chuaRo || []).push(p); }
      if (!p.chuaRoCha && p.chi == null) p.chi = 0;
    });
    roots = roots.filter(function (p) { return !p.chuaRoCha; });
    return { people: people, roots: roots, issues: issues, byId: people.reduce(function (o, p) { o[p.id] = p; return o; }, {}) };
  }

  var api = { parse: parse };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.GiaPhaParser = api;
})(this);
