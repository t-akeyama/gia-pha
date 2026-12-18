/* Xuất dữ liệu: lịch giỗ (.ics), GEDCOM (.ged), JSON. */
(function (root) {
  "use strict";

  function download(name, content, mime) {
    var blob = content instanceof Blob ? content : new Blob([content], { type: (mime || "text/plain") + ";charset=utf-8" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }

  // ---------- Lịch .ics ----------
  function icsEsc(s) { return String(s).replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n"); }
  function fold(line) {
    // gập dòng dài theo chuẩn iCalendar (75 byte), không cắt giữa ký tự UTF-8
    var out = [], cur = "", bytes = 0, limit = 75;
    for (var i = 0; i < line.length; i++) {
      var ch = line[i], b = unescape(encodeURIComponent(ch)).length;
      if (bytes + b > limit) { out.push(cur); cur = " "; bytes = 1; limit = 75; }
      cur += ch; bytes += b;
    }
    out.push(cur);
    return out.join("\r\n");
  }
  function ymd(d) { return d.getFullYear() + String(d.getMonth() + 1).padStart(2, "0") + String(d.getDate()).padStart(2, "0"); }
  function buildIcs(gio, years, now) {
    now = now || new Date();
    var stamp = now.toISOString().replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z");
    var lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Gia pha ho Pham Cong//VI", "CALSCALE:GREGORIAN", "METHOD:PUBLISH",
      "X-WR-CALNAME:Ngày giỗ họ Phạm Công", "X-WR-TIMEZONE:Asia/Ho_Chi_Minh"];
    var ly = AmLich.solarToLunar(now.getDate(), now.getMonth() + 1, now.getFullYear())[2];
    var today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    gio.forEach(function (g, idx) {
      for (var y = ly; y < ly + years + 1; y++) {
        var s = AmLich.lunarToSolar(g.d, g.m, y, 0); if (!s) continue;
        if (g.d === 30) { var chk = AmLich.solarToLunar(s[0], s[1], s[2]); if (chk[1] !== g.m) s = AmLich.lunarToSolar(29, g.m, y, 0); }
        var d = new Date(s[2], s[1] - 1, s[0]); if (d < today) continue;
        var d2 = new Date(d); d2.setDate(d2.getDate() + 1);
        lines.push("BEGIN:VEVENT",
          "UID:gio-" + g.id + "-" + idx + "-" + y + "@gia-pha-pham-cong",
          "DTSTAMP:" + stamp,
          "DTSTART;VALUE=DATE:" + ymd(d), "DTEND;VALUE=DATE:" + ymd(d2),
          fold("SUMMARY:" + icsEsc("Giỗ " + g.label + " (" + g.d + "/" + g.m + " âm lịch)")),
          fold("DESCRIPTION:" + icsEsc(g.sub + ". Ngày " + g.d + "/" + g.m + " năm " + AmLich.canChiNam(y) + " âm lịch.")),
          "TRANSP:TRANSPARENT",
          "BEGIN:VALARM", "ACTION:DISPLAY", "TRIGGER:-PT15H", fold("DESCRIPTION:" + icsEsc("Ngày mai giỗ " + g.label)), "END:VALARM",
          "END:VEVENT");
      }
    });
    lines.push("END:VCALENDAR");
    return lines.join("\r\n") + "\r\n";
  }

  // ---------- GEDCOM 5.5.1 ----------
  function gedLines(level, tag, text) {
    // chia ghi chú dài bằng CONT (xuống dòng) và CONC (nối tiếp, mỗi dòng ≤ 200 ký tự)
    var out = [], parts = String(text).split(/\r?\n/);
    parts.forEach(function (part, i) {
      var first = true;
      do {
        var chunk = part.slice(0, 200); part = part.slice(200);
        if (i === 0 && first) out.push(level + " " + tag + (chunk ? " " + chunk : ""));
        else out.push((level + 1) + " " + (first ? "CONT" : "CONC") + (chunk ? " " + chunk : ""));
        first = false;
      } while (part.length);
    });
    return out;
  }
  function gedName(ten) {
    var m = /^(Phạm|Nguyễn|Bùi|Vũ|Đỗ|Trần|Hà|Khổng|Phí|Đặng|Tạ)\s+(.*)$/.exec(ten);
    return m ? m[2] + " /" + m[1] + "/" : ten;
  }
  function buildGedcom(data, h) {
    var L = ["0 HEAD", "1 SOUR GIA-PHA-PHAM-CONG", "2 NAME Gia pha ho Pham Cong", "1 GEDC", "2 VERS 5.5.1", "2 FORM LINEAGE-LINKED", "1 CHAR UTF-8", "1 LANG Vietnamese",
      "1 NOTE Xuat tu trang gia pha ho Pham Cong. Vo/chong chi ghi dang ghi chu vi gia pha goc khong tach rieng tung nguoi."];
    var fam = {};
    data.people.forEach(function (p) { if (p.con.length) fam[p.id] = "@F" + p.id.slice(1) + "@"; });
    data.people.forEach(function (p) {
      var id = "@I" + p.id.slice(1) + "@";
      L.push("0 " + id + " INDI");
      L.push("1 NAME " + gedName(p.ten.replace(/\s*\(.*\)\s*$/, "")));
      L.push("1 SEX " + (p.gioiTinh === "nu" ? "F" : "M"));
      if (h.namSinh(p)) L.push("1 BIRT", "2 DATE " + h.namSinh(p));
      if (p.daMat) {
        L.push("1 DEAT Y");
        if (p.ngayGio) L = L.concat(gedLines(2, "NOTE", "Ngày giỗ (âm lịch): " + p.ngayGio));
      }
      if (p.mo) { L.push("1 BURI"); L = L.concat(gedLines(2, "PLAC", p.mo)); }
      if (p.queQuan && h.hienChiTiet(p)) L = L.concat(gedLines(1, "NOTE", "Quê quán: " + p.queQuan));
      if (p.ngheNghiep && h.hienChiTiet(p)) L = L.concat(gedLines(1, "OCCU", p.ngheNghiep));
      var notes = [h.chiName(p.chi) + (p.doi ? ", Đời " + p.doi : "")];
      if (p.voChong && !p.an) notes.push((p.gioiTinh === "nu" ? "Chồng: " : "Vợ: ") + p.voChong);
      if (p.ghiChu && !p.an) notes.push(p.ghiChu);
      if (p.kiemTra && p.kiemTra.length) notes.push("Cần kiểm tra mục: " + p.kiemTra.join(", "));
      L = L.concat(gedLines(1, "NOTE", notes.join("\n")));
      if (p.cha) L.push("1 FAMC @F" + p.cha.slice(1) + "@", p.conNuoi ? "2 PEDI adopted" : "2 PEDI birth");
      if (fam[p.id]) L.push("1 FAMS " + fam[p.id]);
    });
    data.people.forEach(function (p) {
      if (!fam[p.id]) return;
      L.push("0 " + fam[p.id] + " FAM", "1 " + (p.gioiTinh === "nu" ? "WIFE" : "HUSB") + " @I" + p.id.slice(1) + "@");
      p.con.forEach(function (c) { L.push("1 CHIL @I" + c.id.slice(1) + "@"); });
    });
    L.push("0 TRLR");
    return L.join("\r\n") + "\r\n";
  }

  function buildJson(data) {
    function strip(p) {
      var o = {};
      Object.keys(p).forEach(function (k) { if (["con", "chuaRo", "dong"].indexOf(k) < 0) o[k] = p[k]; });
      return o;
    }
    return JSON.stringify({ nguon: "Gia phả họ Phạm Công", xuatLuc: new Date().toISOString(), nguoi: data.people.map(strip), canKiemTra: data.issues }, null, 2);
  }

  root.GiaPhaXuat = {
    download: download, buildIcs: buildIcs, buildGedcom: buildGedcom, buildJson: buildJson,
    taiLich: function (gio) { download("ngay-gio-ho-pham-cong.ics", buildIcs(gio, 3), "text/calendar"); },
    taiGedcom: function (data, h) { download("gia-pha-ho-pham-cong.ged", buildGedcom(data, h), "text/plain"); },
    taiJson: function (data) { download("gia-pha-ho-pham-cong.json", buildJson(data), "application/json"); }
  };
})(this);
