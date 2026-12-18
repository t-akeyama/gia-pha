/* Khởi động trang tĩnh: đọc dữ liệu từ du-lieu/gia-pha.js. */
(function () {
  "use strict";
  var data = GiaPhaParser.parse(window.GIA_PHA_DU_LIEU || "");
  GiaPhaApp.start(data, {
    cfg: window.GIA_PHA_CAU_HINH || {},
    title: "Gia phả họ Phạm Công",
    noCommonAncestor: "Không tìm thấy tổ tiên chung của hai người trong gia phả. (Dòng cụ Phạm Công Danh là em ruột cụ Phạm Công Khánh, nhưng gia phả không ghi tên cha của hai cụ.)",
    stats: function (d) {
      var doi = {}; d.people.forEach(function (p) { if (p.doi) doi[p.doi] = 1; });
      return [
        [d.people.length, "người có tên trên trang này"],
        [Object.keys(doi).length, "đời (tính cả bổ sung 2021)"],
        [13, "chi (6 chi trai, 7 chi gái)"],
        [193, "người sinh ra trong họ (theo gia phả, năm 2000)"],
        [114, "người còn sống (theo gia phả, năm 2000)"]
      ];
    }
  });
})();
