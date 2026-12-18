/* Ứng dụng gia phả có đăng nhập (Supabase): tài khoản, nhiều cây, phân quyền, sửa dữ liệu,
   góp ý chờ duyệt, lịch sử, tài liệu, sự kiện, lời mời, liên kết chia sẻ, nhập / sao lưu. */
(function () {
  "use strict";

  // ---------- tiện ích ----------
  function $(s, el) { return (el || document).querySelector(s); }
  function $$(s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function val(form, name) { var el = form.elements[name]; if (!el) return null; if (el.type === "checkbox") return el.checked; var v = String(el.value).trim(); return v === "" ? null : v; }
  function fmtTime(iso) { var d = new Date(iso); return d.toLocaleDateString("vi-VN") + " " + d.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" }); }
  function slug(s) { return String(s || "gia-pha").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/gi, "d").replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "").toLowerCase() || "gia-pha"; }
  var VAI = { admin: "Quản trị viên", editor: "Người biên tập", viewer: "Người xem" };
  var LOAI_SK = { gio: "Ngày giỗ", sinh_nhat: "Sinh nhật", hop_mat: "Họp mặt", thanh_minh: "Thanh minh", khac: "Khác" };
  var LOAI_TL = { anh: "Ảnh", giay_to: "Giấy tờ", gia_pha_giay: "Gia phả giấy", thu_tu: "Thư từ", tai_lieu_lich_su: "Tài liệu lịch sử", khac: "Khác" };
  var BANG = { persons: "hồ sơ", unions: "vợ/chồng", issues: "mục cần kiểm tra", person_issues: "gắn mục kiểm tra", events: "sự kiện", documents: "tài liệu", trees: "cài đặt cây", tree_members: "thành viên" };
  var HANH_DONG = { insert: "thêm", update: "sửa", delete: "xóa" };
  var TRUONG = { full_name: "Họ tên", other_names: "Tên khác", gender: "Giới tính", is_deceased: "Đã mất", birth_date: "Ngày/năm sinh", death_date: "Ngày mất", death_anniv: "Ngày giỗ",
    hometown: "Quê quán", occupation: "Nghề nghiệp", burial: "Phần mộ", biography: "Tiểu sử", notes: "Ghi chú", avatar_path: "Ảnh", parent_id: "Cha/mẹ", is_adopted: "Con nuôi",
    birth_order: "Thứ tự", unplaced_under: "Tạm xếp", branch_no: "Số chi", branch_label: "Tên chi", is_hidden: "Ẩn hồ sơ", dispute_note: "Đang xác minh",
    spouse_name: "Tên vợ/chồng", label: "Danh xưng", spouse_details: "Thông tin vợ/chồng", spouse_death_anniv: "Giỗ vợ/chồng", status: "Tình trạng", content: "Nội dung", title: "Tiêu đề", name: "Tên", role: "Vai trò",
    public_mode: "Công khai", viewers_see_living: "Người xem thấy người sống", require_mfa: "Bắt buộc 2 lớp", description: "Mô tả", resolution: "Cách giải quyết" };

  function errMsg(e) {
    var m = (e && (e.message || e.error_description || e.msg)) || String(e);
    var map = [
      [/Invalid login credentials/i, "Sai email hoặc mật khẩu."],
      [/Email not confirmed/i, "Email chưa được xác nhận. Hãy mở thư xác nhận trong hộp thư của bạn."],
      [/User already registered/i, "Email này đã có tài khoản. Hãy đăng nhập hoặc dùng “Quên mật khẩu”."],
      [/Password should be at least/i, "Mật khẩu quá ngắn (cần ít nhất 8 ký tự)."],
      [/rate limit|too many/i, "Bạn thao tác quá nhanh. Đợi một lát rồi thử lại."],
      [/Invalid TOTP|invalid.*code/i, "Mã xác thực không đúng hoặc đã hết hạn."],
      [/row-level security|permission denied|violates row-level/i, "Bạn không có quyền thực hiện việc này (hoặc cây bắt buộc xác thực 2 lớp)."],
      [/persons_parent_id_fkey|violates foreign key.*persons/i, "Người này còn con trong gia phả. Hãy chuyển hoặc xóa các con trước."],
      [/Failed to fetch|NetworkError/i, "Không kết nối được máy chủ Supabase. Kiểm tra mạng, địa chỉ dự án, hoặc dự án đang tạm dừng."],
      [/duplicate key.*issues_tree_id_no/i, "Số mục này đã có. Hãy chọn số khác."]
    ];
    for (var i = 0; i < map.length; i++) if (map[i][0].test(m)) return map[i][1];
    return m;
  }
  var toastTimer;
  function toast(msg, isErr) {
    var t = $("#thong-bao"); t.textContent = msg; t.className = "toast" + (isErr ? " err" : ""); t.hidden = false;
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.hidden = true; }, isErr ? 7000 : 3500);
  }
  var htDlg = $("#hop-thoai");
  function openDialog(title, html) {
    $("#ht-noi-dung").innerHTML = '<h2 id="ht-tieu-de" class="ct-head">' + esc(title) + "</h2>" + html;
    if (!htDlg.open) { if (htDlg.showModal) htDlg.showModal(); else htDlg.setAttribute("open", ""); }
    $(".dialog-body", htDlg).scrollTop = 0;
    return $("#ht-noi-dung");
  }
  function closeDialog() { if (htDlg.close) htDlg.close(); else htDlg.removeAttribute("open"); }
  htDlg.addEventListener("click", function (e) { if (e.target === htDlg || e.target.closest("[data-dong]")) closeDialog(); });
  function busy(btn, on) { if (!btn) return; btn.disabled = on; if (on) { btn.dataset.t = btn.textContent; btn.textContent = "Đang xử lý…"; } else if (btn.dataset.t) btn.textContent = btn.dataset.t; }
  async function run(btn, fn) {
    busy(btn, true);
    try { return await fn(); } catch (e) { console.error(e); toast(errMsg(e), true); } finally { busy(btn, false); }
  }
  function must(res) { if (res.error) throw res.error; return res.data; }
  function copy(text) {
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(function () { toast("Đã chép liên kết."); }, function () { prompt("Chép liên kết này:", text); });
    else prompt("Chép liên kết này:", text);
  }
  function pageUrl(params) {
    var u = new URL(location.href); u.hash = ""; u.search = ""; u.pathname = u.pathname.replace(/(index|ung-dung)\.html$/, "");
    Object.keys(params || {}).forEach(function (k) { u.searchParams.set(k, params[k]); });
    return u.href;
  }

  // ---------- cấu hình ----------
  var conf = window.GIA_PHA_SUPABASE || {};
  var url = conf.url || localStorage.getItem("gp-sb-url"), key = conf.key || localStorage.getItem("gp-sb-key"), cayMacDinh = conf.cayMacDinh || null;
  var params = new URLSearchParams(location.search);
  var shareToken = params.get("xem"), inviteToken = params.get("moi");
  var sb, user = null, recovery = false;
  var treeId = null, json = null, data = null, started = false, members = [], canEdit = false, isAdmin = false, isMember = false;

  function screen(html) {
    $("#noi-dung-chinh").hidden = true; $("#thanh-tab").hidden = true;
    var s = $("#man-hinh"); s.hidden = false; s.innerHTML = '<div class="screen-card">' + html + "</div>";
    return s;
  }
  function userBar() {
    $("#thanh-tk").hidden = false;
    $("#tk-ten").textContent = user ? user.email : "Khách";
    $("#tk-vai").textContent = json ? (json.role ? VAI[json.role] : (json.access === "masked" || json.access === "full" ? "Chỉ xem" : "")) : "";
    $("#tk-vai").hidden = !json;
    $("#tk-dang-xuat").hidden = !user; $("#tk-dang-nhap").hidden = !!user; $("#tk-doi-cay").hidden = !user;
  }

  // ---------- màn hình cài đặt kết nối ----------
  function screenSetup() {
    var s = screen('<h2>Kết nối Supabase</h2><p>Trang này chưa được gắn với dự án Supabase. Người quản lý trang hãy điền thông tin trong tệp <code>du-lieu/supabase.js</code> (xem hướng dẫn trong README).</p>' +
      '<p class="muted small">Để thử nhanh trên máy này, bạn có thể nhập tạm ở đây (chỉ lưu trong trình duyệt này):</p>' +
      '<form id="f-ket-noi" class="form"><label>Project URL<input name="url" placeholder="https://xxxx.supabase.co" required></label>' +
      '<label>Khóa công khai (anon / publishable)<input name="key" required></label><button class="primary">Lưu và kết nối</button></form>');
    $("#f-ket-noi", s).onsubmit = function (e) {
      e.preventDefault();
      localStorage.setItem("gp-sb-url", val(this, "url").replace(/\/+$/, "")); localStorage.setItem("gp-sb-key", val(this, "key"));
      location.reload();
    };
  }

  // ---------- đăng nhập ----------
  function screenAuth(mode, note) {
    mode = mode || "dang-nhap";
    var tabsHtml = [["dang-nhap", "Đăng nhập"], ["dang-ky", "Tạo tài khoản"], ["lien-ket", "Đăng nhập bằng email"], ["quen", "Quên mật khẩu"]].map(function (t) {
      return '<button type="button" data-mode="' + t[0] + '" aria-selected="' + (t[0] === mode) + '">' + t[1] + "</button>";
    }).join("");
    var form = {
      "dang-nhap": '<label>Email<input name="email" type="email" autocomplete="email" required></label><label>Mật khẩu<input name="pw" type="password" autocomplete="current-password" required></label><button class="primary">Đăng nhập</button>',
      "dang-ky": '<label>Tên hiển thị<input name="name" autocomplete="name" placeholder="Ví dụ: Phạm Công An – chi 4"></label><label>Email<input name="email" type="email" autocomplete="email" required></label><label>Mật khẩu (ít nhất 8 ký tự)<input name="pw" type="password" minlength="8" autocomplete="new-password" required></label><button class="primary">Tạo tài khoản</button>',
      "lien-ket": '<p class="muted small">Nhận một liên kết đăng nhập qua email, không cần mật khẩu.</p><label>Email<input name="email" type="email" autocomplete="email" required></label><button class="primary">Gửi liên kết</button>',
      "quen": '<p class="muted small">Nhận email có liên kết để đặt mật khẩu mới.</p><label>Email<input name="email" type="email" autocomplete="email" required></label><button class="primary">Gửi email đặt lại mật khẩu</button>'
    }[mode];
    var s = screen((note || "") + '<h2>Tài khoản gia phả</h2><div class="chips" id="auth-tabs">' + tabsHtml + '</div><form id="f-auth" class="form">' + form + '</form><p id="auth-msg" class="muted"></p>' +
      '<p class="muted small">Tài khoản chỉ dùng để xác định bạn là ai. Bạn chỉ xem được cây gia phả mà quản trị viên đã mời bạn vào (hoặc cây đã bật công khai).</p>');
    $("#auth-tabs", s).onclick = function (e) { var b = e.target.closest("[data-mode]"); if (b) screenAuth(b.dataset.mode, note); };
    var redirect = pageUrl(inviteToken ? { moi: inviteToken } : (treeId ? { cay: treeId } : {}));
    $("#f-auth", s).onsubmit = function (e) {
      e.preventDefault(); var f = this, btn = f.querySelector("button"), msg = $("#auth-msg");
      run(btn, async function () {
        var email = val(f, "email");
        if (mode === "dang-nhap") { must(await sb.auth.signInWithPassword({ email: email, password: val(f, "pw") })); }
        else if (mode === "dang-ky") {
          var r = must(await sb.auth.signUp({ email: email, password: val(f, "pw"), options: { emailRedirectTo: redirect, data: { display_name: val(f, "name") || email.split("@")[0] } } }));
          if (!r.session) { msg.textContent = "Đã tạo tài khoản. Hãy mở email xác nhận vừa gửi tới " + email + " rồi quay lại đăng nhập."; return; }
        } else if (mode === "lien-ket") {
          must(await sb.auth.signInWithOtp({ email: email, options: { emailRedirectTo: redirect } }));
          msg.textContent = "Đã gửi liên kết đăng nhập tới " + email + ". Mở email trên thiết bị này để đăng nhập."; return;
        } else {
          must(await sb.auth.resetPasswordForEmail(email, { redirectTo: pageUrl({}) }));
          msg.textContent = "Nếu email này có tài khoản, bạn sẽ nhận được liên kết đặt lại mật khẩu."; return;
        }
        await route();
      });
    };
  }
  function screenNewPassword() {
    var s = screen('<h2>Đặt mật khẩu mới</h2><form id="f-mk" class="form"><label>Mật khẩu mới (ít nhất 8 ký tự)<input name="pw" type="password" minlength="8" autocomplete="new-password" required></label><button class="primary">Lưu mật khẩu</button></form>');
    $("#f-mk", s).onsubmit = function (e) {
      e.preventDefault(); var f = this;
      run(f.querySelector("button"), async function () { must(await sb.auth.updateUser({ password: val(f, "pw") })); recovery = false; toast("Đã đổi mật khẩu."); history.replaceState(null, "", pageUrl({})); await route(); });
    };
  }
  async function screenMfa() {
    var factors = must(await sb.auth.mfa.listFactors()).totp.filter(function (f) { return f.status === "verified"; });
    var s = screen('<h2>Xác thực 2 lớp</h2><p>Mở ứng dụng xác thực (Google Authenticator, Microsoft Authenticator…) và nhập mã 6 số.</p>' +
      '<form id="f-mfa" class="form"><label>Mã xác thực<input name="code" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" maxlength="6" required></label><button class="primary">Xác nhận</button></form>' +
      '<p><button type="button" class="linkbtn" id="mfa-thoat">Đăng xuất</button></p>');
    $("#mfa-thoat", s).onclick = signOut;
    $("#f-mfa", s).onsubmit = function (e) {
      e.preventDefault(); var f = this;
      run(f.querySelector("button"), async function () { must(await sb.auth.mfa.challengeAndVerify({ factorId: factors[0].id, code: val(f, "code") })); await route(); });
    };
  }
  async function signOut() { await sb.auth.signOut(); user = null; json = null; location.href = pageUrl({}); }

  // ---------- lời mời ----------
  async function screenInvite() {
    var info = must(await sb.rpc("invite_info", { p_token: inviteToken }));
    if (!info) { screen('<h2>Lời mời không tồn tại</h2><p>Liên kết mời không đúng. Hãy xin quản trị viên gửi lại.</p><p><button type="button" class="primary" id="tiep">Tiếp tục</button></p>').querySelector("#tiep").onclick = function () { inviteToken = null; history.replaceState(null, "", pageUrl({})); route(); }; return; }
    if (!user) return screenAuth("dang-ky", '<div class="callout"><b>Bạn được mời vào gia phả “' + esc(info.tree_name) + "”</b> với vai trò " + esc(VAI[info.role]) + ". Hãy tạo tài khoản" + (info.email ? " bằng email <b>" + esc(info.email) + "</b>" : "") + " hoặc đăng nhập để nhận lời mời.</div>");
    var s = screen("<h2>Lời mời tham gia gia phả</h2><p>Bạn được mời vào <b>" + esc(info.tree_name) + "</b> với vai trò <b>" + esc(VAI[info.role]) + "</b>.</p>" +
      (info.valid ? '<button type="button" class="primary" id="nhan">Nhận lời mời</button>' : '<p class="flag">Lời mời đã hết hạn, đã dùng hoặc đã bị hủy.</p><button type="button" id="nhan-bo">Tiếp tục</button>'));
    if (info.valid) $("#nhan", s).onclick = function () {
      run(this, async function () {
        var id = must(await sb.rpc("accept_invite", { p_token: inviteToken }));
        inviteToken = null; toast("Đã nhận lời mời."); await openTree(id);
      });
    };
    else $("#nhan-bo", s).onclick = function () { inviteToken = null; history.replaceState(null, "", pageUrl({})); route(); };
  }

  // ---------- chọn / tạo cây ----------
  async function chooseTree(force) {
    var list = must(await sb.rpc("my_trees"));
    var last = params.get("cay") || localStorage.getItem("gp-cay");
    if (!force) {
      var hit = list.filter(function (t) { return t.id === last; })[0];
      if (hit) return openTree(hit.id);
      if (list.length === 1) return openTree(list[0].id);
      if (last && params.get("cay")) { try { return await openTree(last); } catch (e) { /* không phải thành viên, cây không công khai */ } }
      if (!list.length && cayMacDinh) { try { return await openTree(cayMacDinh); } catch (e) { /* cây mặc định không công khai */ } }
    }
    userBar();
    var s = screen("<h2>Chọn cây gia phả</h2>" + (list.length ? '<ul class="tree-list">' + list.map(function (t) {
      return '<li><button type="button" data-cay="' + t.id + '"><b>' + esc(t.name) + '</b><span class="muted small">' + esc(VAI[t.role]) + " · " + t.persons + " người</span></button></li>";
    }).join("") + "</ul>" : '<p class="muted">Bạn chưa thuộc cây gia phả nào. Hãy tạo cây mới, hoặc xin người quản lý dòng họ gửi lời mời.</p>') +
      '<h3>Tạo cây mới</h3><form id="f-tao-cay" class="form"><label>Tên cây gia phả<input name="name" required placeholder="Ví dụ: Gia phả họ Phạm Công – Tống Thỏ"></label>' +
      '<label>Mô tả ngắn<input name="description" placeholder="Thôn, xã, tỉnh…"></label><button class="primary">Tạo cây</button></form>' +
      '<p class="muted small">Người tạo cây là quản trị viên. Sau khi tạo, vào mục Quản lý → Nhập dữ liệu để nhập gia phả có sẵn, hoặc thêm người đầu tiên.</p>');
    s.onclick = function (e) { var b = e.target.closest("[data-cay]"); if (b) run(b, function () { return openTree(b.dataset.cay); }); };
    $("#f-tao-cay", s).onsubmit = function (e) {
      e.preventDefault(); var f = this;
      run(f.querySelector("button"), async function () {
        var t = must(await sb.from("trees").insert({ name: val(f, "name"), description: val(f, "description") }).select().single());
        toast("Đã tạo cây."); await openTree(t.id); location.hash = "quan-ly";
      });
    };
  }

  // ---------- mở cây ----------
  async function signedUrls(paths) {
    var out = {}; paths = paths.filter(function (p, i) { return p && !/^https?:|^data:/.test(p) && paths.indexOf(p) === i; });
    if (!paths.length || !user) return out;
    var r = await sb.storage.from("tai-lieu").createSignedUrls(paths, 3600);
    (r.data || []).forEach(function (x) { if (x.signedUrl) out[x.path] = x.signedUrl; });
    return out;
  }
  async function openTree(id) {
    var res = await sb.rpc("get_tree", { p_tree: id, p_share: shareToken || null });
    if (res.error) throw res.error;
    json = res.data; treeId = id;
    var urls = await signedUrls(json.persons.map(function (p) { return p.avatar_path; }));
    data = GiaPhaSB.toData(json, urls);
    canEdit = json.access === "edit"; isAdmin = canEdit && json.role === "admin"; isMember = !!json.role;
    if (!shareToken) { localStorage.setItem("gp-cay", id); history.replaceState(null, "", pageUrl({ cay: id }) + location.hash); }
    members = isMember ? (must(await sb.rpc("tree_members_list", { p_tree: id })) || []) : [];
    $("#ten-cay").textContent = json.tree.name; $("#mo-ta-cay").textContent = json.tree.description || "";
    document.title = json.tree.name + " – gia phả";
    userBar();
    $("#man-hinh").hidden = true; $("#noi-dung-chinh").hidden = false; $("#thanh-tab").hidden = false;
    $('.tabs a[data-tab="quan-ly"]').hidden = !user;
    $('.tabs a[data-tab="kiem-tra"]').hidden = json.access === "masked";
    if (!started) { started = true; GiaPhaApp.start(data, appOpts()); }
    else GiaPhaApp.setData(data);
    renderIntro(); renderAdmin();
  }
  async function reload() { if (treeId) await openTree(treeId); }

  function appOpts() {
    var tabs = ["theo-doi", "theo-chi", "so-do", "tra-cuu", "quan-he", "ngay-gio", "kiem-tra", "gioi-thieu", "quan-ly"];
    return {
      cfg: { hienNamSinhNguoiConSong: true, hienChiTietNguoiConSong: true },
      tabs: tabs, title: json.tree.name, fileName: slug(json.tree.name), calName: "Ngày giỗ – " + json.tree.name,
      short: function (n) { var w = n.split(/\s+/); return n.length > 15 && w.length > 2 ? w.slice(1).join(" ") : n; },
      personActions: function (p) {
        if (canEdit) return '<button type="button" data-act="sua" data-pid="' + p.id + '">Sửa</button><button type="button" data-act="them-con" data-pid="' + p.id + '">Thêm con</button><button type="button" data-act="xoa" data-pid="' + p.id + '" class="danger">Xóa</button>';
        if (isMember) return '<button type="button" data-act="gop-y" data-pid="' + p.id + '">Góp ý / báo sai</button>';
        return "";
      },
      onAction: function (act, p) {
        if (act === "sua") { GiaPha.closeDialog(); personForm(p); }
        if (act === "them-con") { GiaPha.closeDialog(); personForm(null, { parent: p }); }
        if (act === "xoa") deletePerson(p);
        if (act === "gop-y") { GiaPha.closeDialog(); suggestionForm(p); }
      },
      issueActions: function (k, it) { return canEdit ? '<div class="row-actions"><button type="button" class="linkbtn" data-issue="' + it.id + '">Sửa / giải quyết</button></div>' : ""; },
      footerLinks: function () { return isMember && !canEdit ? ['<button type="button" class="linkbtn" id="gop-y-chung">Gửi góp ý / đề xuất thêm người</button>'] : []; }
    };
  }

  // ---------- giới thiệu ----------
  function renderIntro() {
    $("#gt-noi-dung").innerHTML = json.tree.intro ? GiaPhaSB.introHtml(json.tree.intro) : (isAdmin ? '<p class="muted">Chưa có bài giới thiệu dòng họ. Quản trị viên viết ở tab Quản lý → “Giới thiệu dòng họ”.</p>' : "");
    // Tạm thời: máy chủ chưa cập nhật schema.sql (chưa có cột intro) thì dùng bài có sẵn trong kho
    if (!("intro" in json.tree) && treeId === cayMacDinh) fetch("du-lieu/gioi-thieu-tam.txt").then(function (r) { return r.ok ? r.text() : ""; }).then(function (t) { if (t) $("#gt-noi-dung").innerHTML = GiaPhaSB.introHtml(t); });
    $("#gt-mo-ta").innerHTML = json.tree.description ? "<p>" + esc(json.tree.description) + "</p>" : '<p class="muted">Chưa có mô tả.</p>';
    var docs = (json.documents || []).filter(function (d) { return !d.person_id; });
    $("#gt-tai-lieu").innerHTML = docs.length ? "<h3>Tài liệu của dòng họ</h3>" + docList(docs, false) : "";
  }
  function docList(docs, withDelete) {
    return '<ul class="doc-list">' + docs.map(function (d) {
      var p = d.person_id && data.byId[d.person_id];
      return "<li>" + (d.url ? '<a href="' + esc(d.url) + '" target="_blank" rel="noopener">' : '<a href="#" data-doc="' + d.id + '">') + esc(d.title) + "</a>" +
        ' <span class="tag">' + esc(LOAI_TL[d.kind] || "") + "</span>" + (p ? ' <button type="button" class="linkbtn" data-id="' + p.id + '">' + esc(p.ten) + "</button>" : "") +
        (d.description ? '<div class="muted small">' + esc(d.description) + "</div>" : "") +
        (withDelete && d.is_public ? ' <span class="tag">khách xem được</span>' : "") +
        (withDelete && d.url ? ' <button type="button" class="linkbtn" data-cong-khai="' + d.id + '">' + (d.is_public ? "Chỉ thành viên xem" : "Cho khách xem") + "</button>" : "") +
        (withDelete ? ' <button type="button" class="linkbtn danger" data-xoa-tl="' + d.id + '">Xóa</button>' : "") + "</li>";
    }).join("") + "</ul>";
  }
  document.addEventListener("click", function (e) {
    var a = e.target.closest("[data-doc]");
    if (a) {
      e.preventDefault(); e.stopPropagation();
      var d = (json.documents || []).filter(function (x) { return x.id === a.dataset.doc; })[0]; if (!d) return;
      var w = window.open("about:blank", "_blank");
      sb.storage.from("tai-lieu").createSignedUrl(d.storage_path, 600).then(function (r) {
        if (r.error) { if (w) w.close(); toast(errMsg(r.error), true); } else if (w) w.location = r.data.signedUrl; else location.href = r.data.signedUrl;
      });
    }
    var iss = e.target.closest("[data-issue]"); if (iss) issueForm(iss.dataset.issue);
    if (e.target.id === "gop-y-chung") suggestionForm(null);
  }, true);

  // ---------- biểu mẫu hồ sơ ----------
  function descendantsIds(p) { var s = {}; (function w(q) { s[q.id] = 1; q.con.concat(q.chuaRo || []).forEach(w); })(p); return s; }
  function issueNosOf(pid) { return (json.issues || []).filter(function (i) { return (i.person_ids || []).indexOf(pid) >= 0; }).map(function (i) { return i.no; }); }
  function unionRow(u) {
    u = u || {};
    return '<fieldset class="union" data-union="' + (u.id || "") + '"><div class="grid2">' +
      '<label>Danh xưng<input name="u_label" value="' + esc(u.label || "") + '" placeholder="Bà cả, bà kế, chồng…"></label>' +
      '<label>Họ tên vợ/chồng<input name="u_name" value="' + esc(u.spouse_name || "") + '"></label>' +
      '<label>Ngày giỗ (âm lịch)<input name="u_gio" value="' + esc(u.spouse_death_anniv || "") + '" placeholder="d/m"></label>' +
      '<label>Tình trạng<select name="u_status">' + [["married", "Vợ chồng"], ["widowed", "Góa"], ["divorced", "Đã ly hôn"], ["unknown", "Chưa rõ"]].map(function (o) { return '<option value="' + o[0] + '"' + (u.status === o[0] ? " selected" : "") + ">" + o[1] + "</option>"; }).join("") + "</select></label>" +
      '</div><label>Thông tin khác (năm sinh, quê, phần mộ…)<input name="u_details" value="' + esc(u.spouse_details || "") + '"></label>' +
      '<button type="button" class="linkbtn danger" data-bo-union>Bỏ người này</button></fieldset>';
  }
  function personForm(p, ctx) {
    ctx = ctx || {};
    var r = p ? p.raw : { gender: "nam" }, isNew = !p;
    var parent = isNew ? ctx.parent || null : (r.parent_id ? data.byId[r.parent_id] : null);
    var anchor = r.unplaced_under ? data.byId[r.unplaced_under] : null;
    function f(name, label, type, extra) { return "<label>" + label + '<input name="' + name + '" type="' + (type || "text") + '" value="' + esc(r[name] == null ? "" : r[name]) + '"' + (extra || "") + "></label>"; }
    function cb(name, label) { return '<label class="check"><input type="checkbox" name="' + name + '"' + (r[name] ? " checked" : "") + "> " + label + "</label>"; }
    function ta(name, label) { return "<label>" + label + '<textarea name="' + name + '" rows="3">' + esc(r[name] || "") + "</textarea></label>"; }
    var body = openDialog(isNew ? (parent ? "Thêm con của " + parent.ten : "Thêm người") : "Sửa hồ sơ: " + p.ten,
      '<form id="f-nguoi" class="form">' +
      f("full_name", "Họ tên *", "text", " required") + f("other_names", "Tên khác / tên húy / hiệu") +
      '<div class="grid2"><label>Giới tính<select name="gender"><option value="nam"' + (r.gender === "nam" ? " selected" : "") + '>Nam</option><option value="nu"' + (r.gender === "nu" ? " selected" : "") + '>Nữ</option><option value=""' + (!r.gender ? " selected" : "") + ">Chưa rõ</option></select></label>" +
      f("birth_order", "Thứ tự trong anh chị em", "number", ' min="1"') + "</div>" +
      cb("is_deceased", "Đã mất") +
      '<div class="grid2">' + f("birth_date", "Ngày / năm sinh") + f("death_date", "Ngày / năm mất") + f("death_anniv", "Ngày giỗ âm lịch (d/m)", "text", ' placeholder="12/3"') + f("hometown", "Quê quán") + "</div>" +
      f("occupation", "Nghề nghiệp") + f("burial", "Phần mộ") + ta("biography", "Tiểu sử") + ta("notes", "Ghi chú") +
      "<h3>Cha / mẹ trong gia phả</h3>" +
      '<div class="search"><input id="pf-cha" type="search" autocomplete="off" placeholder="Gõ tên để chọn…" value="' + esc(parent ? parent.ten : "") + '"><div id="pf-cha-gy" class="search-results" hidden></div></div>' +
      '<p class="muted small" id="pf-cha-mo">' + (parent ? "Đang chọn: " + esc(parent.ten) : "Để trống nếu là người đứng đầu một dòng.") + ' <button type="button" class="linkbtn" id="pf-cha-bo">Bỏ chọn</button></p>' +
      cb("is_adopted", "Con nuôi / thừa tự") +
      '<details class="sub"><summary>Chưa rõ cha mẹ – tạm xếp trong nhánh của…</summary><div class="search"><input id="pf-tam" type="search" autocomplete="off" placeholder="Gõ tên người đứng đầu nhánh…" value="' + esc(anchor ? anchor.ten : "") + '"><div id="pf-tam-gy" class="search-results" hidden></div></div>' +
      '<p class="muted small">Dùng khi tài liệu chỉ biết người này thuộc nhánh nào mà không rõ là con ai. Chỉ có tác dụng khi để trống cha/mẹ.</p></details>' +
      "<h3>Vợ / chồng</h3><div id=\"pf-unions\">" + (p && p.hon || []).map(unionRow).join("") + '</div><button type="button" id="pf-them-union">+ Thêm vợ / chồng</button>' +
      '<details class="sub"><summary>Chi, ẩn hồ sơ, kiểm tra, ảnh</summary>' +
      '<div class="grid2">' + f("branch_no", "Là người đứng đầu chi số", "number", ' min="1"') + f("branch_label", "Tên chi", "text", ' placeholder="Chi I – Cụ …"') + "</div>" +
      cb("is_hidden", "Ẩn hồ sơ này (chỉ người biên tập thấy chi tiết)") +
      f("dispute_note", "Đang có tranh chấp / cần xác minh (ghi rõ)") +
      '<label>Mục cần kiểm tra liên quan (số mục, cách nhau dấu phẩy)<input name="issue_nos" value="' + esc(p ? issueNosOf(p.id).join(", ") : "") + '"></label>' +
      '<label>Ảnh đại diện<input name="avatar" type="file" accept="image/*"></label>' + (r.avatar_path ? cb("bo_anh", "Xóa ảnh hiện tại") : "") + "</details>" +
      '<p class="form-actions"><button class="primary" type="submit">Lưu</button> <button type="button" data-dong>Hủy</button></p><p id="pf-loi" class="flag" hidden></p></form>');
    var form = $("#f-nguoi", body), chosen = parent ? parent.id : null, chosenAnchor = anchor ? anchor.id : null;
    var excl = p ? descendantsIds(p) : {};
    GiaPha.picker($("#pf-cha", body), $("#pf-cha-gy", body), function (q) { chosen = q.id; $("#pf-cha", body).value = q.ten; $("#pf-cha-mo", body).firstChild.textContent = "Đang chọn: " + q.ten + " "; }, function (q) { return !excl[q.id]; });
    GiaPha.picker($("#pf-tam", body), $("#pf-tam-gy", body), function (q) { chosenAnchor = q.id; $("#pf-tam", body).value = q.ten; }, function (q) { return !excl[q.id]; });
    $("#pf-cha-bo", body).onclick = function () { chosen = null; $("#pf-cha", body).value = ""; $("#pf-cha-mo", body).firstChild.textContent = "Không có cha/mẹ trong gia phả. "; };
    $("#pf-tam", body).addEventListener("input", function () { if (!this.value.trim()) chosenAnchor = null; });
    $("#pf-them-union", body).onclick = function () { $("#pf-unions", body).insertAdjacentHTML("beforeend", unionRow({ label: parent ? "" : "", order_no: 0 })); };
    $("#pf-unions", body).onclick = function (e) { if (e.target.closest("[data-bo-union]")) e.target.closest("fieldset").remove(); };
    form.onsubmit = function (e) {
      e.preventDefault();
      var err = $("#pf-loi", body); err.hidden = true;
      run(form.querySelector('[type="submit"]'), async function () {
        try { await savePerson(p, form, chosen, chosenAnchor); }
        catch (ex) { err.textContent = errMsg(ex); err.hidden = false; throw ex; }
      });
    };
  }
  async function savePerson(p, form, parentId, anchorId) {
    var id = p ? p.id : crypto.randomUUID();
    var row = {
      full_name: val(form, "full_name"), other_names: val(form, "other_names"), gender: val(form, "gender"),
      is_deceased: val(form, "is_deceased"), birth_date: val(form, "birth_date"), death_date: val(form, "death_date"),
      death_anniv: val(form, "death_anniv"), hometown: val(form, "hometown"), occupation: val(form, "occupation"), burial: val(form, "burial"),
      biography: val(form, "biography"), notes: val(form, "notes"), parent_id: parentId || null, is_adopted: val(form, "is_adopted"),
      birth_order: val(form, "birth_order") ? +val(form, "birth_order") : null, unplaced_under: parentId ? null : (anchorId || null),
      branch_no: val(form, "branch_no") ? +val(form, "branch_no") : null, branch_label: val(form, "branch_label"),
      is_hidden: val(form, "is_hidden"), dispute_note: val(form, "dispute_note")
    };
    if (row.death_anniv && !/^\d{1,2}\/\d{1,2}/.test(row.death_anniv)) throw new Error("Ngày giỗ cần ghi dạng ngày/tháng âm lịch, ví dụ 12/3.");
    if (row.union_id === undefined && p && p.raw.union_id && parentId !== p.raw.parent_id) row.union_id = null;
    if (p) must(await sb.from("persons").update(row).eq("id", id));
    else { row.id = id; row.tree_id = treeId; must(await sb.from("persons").insert(row)); }
    // vợ / chồng
    var keep = [], order = 0, ops = [];
    $$("fieldset.union", form).forEach(function (fs) {
      var u = { label: fs.querySelector('[name="u_label"]').value.trim() || null, spouse_name: fs.querySelector('[name="u_name"]').value.trim() || null,
        spouse_death_anniv: fs.querySelector('[name="u_gio"]').value.trim() || null, spouse_details: fs.querySelector('[name="u_details"]').value.trim() || null,
        status: fs.querySelector('[name="u_status"]').value, order_no: ++order };
      if (!u.spouse_name && !u.label && !u.spouse_details && !u.spouse_death_anniv) return;
      if (fs.dataset.union) {
        keep.push(fs.dataset.union);
        var prev = (p.hon || []).filter(function (x) { return x.id === fs.dataset.union; })[0] || {};
        if (Object.keys(u).some(function (k) { return (prev[k] == null ? null : prev[k]) !== u[k]; })) ops.push(sb.from("unions").update(u).eq("id", fs.dataset.union));
      }
      else { u.tree_id = treeId; u.person_id = id; ops.push(sb.from("unions").insert(u)); }
    });
    var old = p ? (p.hon || []).map(function (u) { return u.id; }).filter(function (x) { return keep.indexOf(x) < 0; }) : [];
    if (old.length) ops.push(sb.from("unions").delete().in("id", old));
    (await Promise.all(ops)).forEach(must);
    // mục cần kiểm tra
    var nos = (val(form, "issue_nos") || "").split(/[^\d]+/).filter(Boolean).map(Number);
    var byNo = {}; (json.issues || []).forEach(function (i) { byNo[i.no] = i.id; });
    var unknown = nos.filter(function (n) { return !byNo[n]; });
    var want = nos.filter(function (n) { return byNo[n]; }).map(function (n) { return byNo[n]; });
    var have = p ? (json.issues || []).filter(function (i) { return (i.person_ids || []).indexOf(id) >= 0; }).map(function (i) { return i.id; }) : [];
    var del = have.filter(function (x) { return want.indexOf(x) < 0; }), add = want.filter(function (x) { return have.indexOf(x) < 0; });
    if (del.length) must(await sb.from("person_issues").delete().eq("person_id", id).in("issue_id", del));
    if (add.length) must(await sb.from("person_issues").insert(add.map(function (x) { return { person_id: id, issue_id: x }; })));
    // ảnh
    var file = form.elements.avatar && form.elements.avatar.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) throw new Error("Ảnh lớn hơn 5 MB. Hãy chọn ảnh nhỏ hơn.");
      var path = treeId + "/anh/" + id + "-" + Date.now() + "." + (file.name.split(".").pop() || "jpg").toLowerCase();
      must(await sb.storage.from("tai-lieu").upload(path, file, { contentType: file.type }));
      must(await sb.from("persons").update({ avatar_path: path }).eq("id", id));
    } else if (val(form, "bo_anh")) must(await sb.from("persons").update({ avatar_path: null }).eq("id", id));
    closeDialog();
    await reload();
    GiaPha.openPerson(id);
    toast(unknown.length ? "Đã lưu. Không có mục kiểm tra số " + unknown.join(", ") + " – hãy tạo mục trước." : "Đã lưu.", !!unknown.length);
  }
  async function deletePerson(p) {
    if (p.con.length || (p.chuaRo || []).length) { toast("Người này còn " + (p.con.length + (p.chuaRo || []).length) + " người con / người tạm xếp. Hãy chuyển hoặc xóa họ trước.", true); return; }
    if (!confirm("Xóa hồ sơ " + p.ten + "?\nQuản trị viên có thể khôi phục lại trong mục Quản lý → Lịch sử chỉnh sửa.")) return;
    try { must(await sb.from("persons").delete().eq("id", p.id)); GiaPha.closeDialog(); await reload(); toast("Đã xóa " + p.ten + "."); }
    catch (e) { toast(errMsg(e), true); }
  }

  // ---------- góp ý ----------
  function suggestionForm(p) {
    var body = openDialog(p ? "Góp ý về " + p.ten : "Gửi góp ý",
      '<form id="f-gop-y" class="form"><label>Loại góp ý<select name="kind">' + (p ? '<option value="sua">Sửa / bổ sung thông tin</option><option value="bao_sai">Báo thông tin sai</option>' : "") + '<option value="them">' + (p ? "Thêm con của " + esc(p.ten) : "Đề xuất thêm người") + "</option></select></label>" +
      '<label>Nội dung *<textarea name="content" rows="4" required placeholder="Ghi rõ thông tin đúng và nguồn (ai cho biết, giấy tờ nào)."></textarea></label>' +
      '<details class="sub"' + (p ? "" : " open") + '><summary>Đề xuất giá trị cụ thể (không bắt buộc)</summary><p class="muted small">Nếu điền, người duyệt có thể bấm “Duyệt và áp dụng” để cập nhật ngay.</p>' +
      '<label>Họ tên<input name="full_name"></label><div class="grid2"><label>Ngày / năm sinh<input name="birth_date"></label><label>Ngày / năm mất<input name="death_date"></label>' +
      '<label>Ngày giỗ âm lịch<input name="death_anniv" placeholder="d/m"></label><label>Phần mộ<input name="burial"></label></div><label>Ghi chú<input name="notes"></label></details>' +
      '<p class="form-actions"><button class="primary" type="submit">Gửi góp ý</button> <button type="button" data-dong>Hủy</button></p></form>');
    var form = $("#f-gop-y", body);
    form.onsubmit = function (e) {
      e.preventDefault();
      run(form.querySelector('[type="submit"]'), async function () {
        var kind = val(form, "kind"), prop = {};
        ["full_name", "birth_date", "death_date", "death_anniv", "burial", "notes"].forEach(function (k) { var v = val(form, k); if (v) prop[k] = v; });
        if (prop.death_date || prop.death_anniv) prop.is_deceased = true;
        if (kind === "them") { if (!prop.full_name) throw new Error("Hãy ghi họ tên người được đề xuất thêm."); if (p) prop.parent_id = p.id; }
        must(await sb.from("suggestions").insert({ tree_id: treeId, person_id: kind === "them" ? null : (p ? p.id : null), kind: kind, content: val(form, "content"), proposed: Object.keys(prop).length ? prop : null, created_by: user.id }));
        closeDialog(); toast("Đã gửi góp ý. Người quản lý sẽ xem và duyệt."); renderAdmin();
      });
    };
  }

  // ---------- mục cần kiểm tra ----------
  function issueForm(id) {
    var it = (json.issues || []).filter(function (i) { return i.id === id; })[0];
    var nextNo = (json.issues || []).reduce(function (m, i) { return Math.max(m, i.no); }, 0) + 1;
    var body = openDialog(it ? "Mục cần kiểm tra số " + it.no : "Thêm mục cần kiểm tra",
      '<form id="f-muc" class="form"><label>Số mục<input name="no" type="number" min="1" required value="' + (it ? it.no : nextNo) + '"></label>' +
      '<label>Nội dung *<textarea name="content" rows="4" required>' + esc(it ? it.content : "") + "</textarea></label>" +
      '<label>Tình trạng<select name="status"><option value="open">Đang cần kiểm tra</option><option value="resolved"' + (it && it.status === "resolved" ? " selected" : "") + ">Đã giải quyết</option></select></label>" +
      '<label>Cách giải quyết / kết luận<textarea name="resolution" rows="2">' + esc(it ? it.resolution || "" : "") + "</textarea></label>" +
      '<p class="muted small">Gắn mục với người: mở hồ sơ người đó → Sửa → “Mục cần kiểm tra liên quan”.</p>' +
      '<p class="form-actions"><button class="primary" type="submit">Lưu</button> ' + (it ? '<button type="button" class="danger" id="xoa-muc">Xóa mục</button> ' : "") + '<button type="button" data-dong>Hủy</button></p></form>');
    var form = $("#f-muc", body);
    form.onsubmit = function (e) {
      e.preventDefault();
      run(form.querySelector('[type="submit"]'), async function () {
        var row = { no: +val(form, "no"), content: val(form, "content"), status: val(form, "status"), resolution: val(form, "resolution") };
        if (it) must(await sb.from("issues").update(row).eq("id", it.id)); else { row.tree_id = treeId; must(await sb.from("issues").insert(row)); }
        closeDialog(); await reload(); toast("Đã lưu.");
      });
    };
    if (it) $("#xoa-muc", body).onclick = function () {
      if (!confirm("Xóa mục " + it.no + "?")) return;
      run(this, async function () { must(await sb.from("issues").delete().eq("id", it.id)); closeDialog(); await reload(); toast("Đã xóa."); });
    };
  }

  // ---------- trang Quản lý ----------
  function section(id, title, body, open) { return '<details class="ql" id="' + id + '"' + (open ? " open" : "") + "><summary>" + title + '</summary><div class="ql-body">' + body + "</div></details>"; }
  function renderAdmin() {
    var box = $("#ql-noi-dung");
    if (!user) { box.innerHTML = '<p class="muted">Đăng nhập để quản lý.</p>'; return; }
    var openNow = {}; $$("details.ql", box).forEach(function (d) { if (d.open) openNow[d.id] = 1; });
    var html = '<p class="muted">Bạn là <b>' + esc(VAI[json.role] || "khách") + "</b> của cây này." + (json.role && !canEdit && json.role !== "viewer" ? ' <span class="flag">Cây bắt buộc xác thực 2 lớp: hãy bật ở mục “Tài khoản” rồi đăng nhập lại để sửa dữ liệu.</span>' : "") + "</p>";
    if (canEdit) {
      html += '<div class="ql-quick"><button type="button" class="primary" id="ql-them-goc">+ Thêm người đứng đầu dòng</button> <button type="button" id="ql-them-muc">+ Thêm mục cần kiểm tra</button></div>';
      html += section("ql-gop-y", "Góp ý chờ duyệt", '<div data-load="gopy">Đang tải…</div>', true);
      html += section("ql-su-kien", "Sự kiện và nhắc lịch", eventsHtml());
      html += section("ql-tai-lieu", "Tài liệu, ảnh", docsAdminHtml());
      html += section("ql-lich-su", "Lịch sử chỉnh sửa", '<div data-load="lichsu">Đang tải…</div>');
      html += section("ql-nhap", "Nhập dữ liệu", importHtml(), !data.people.length);
      html += section("ql-sao-luu", "Sao lưu", '<p>Tải toàn bộ dữ liệu của cây (hồ sơ, vợ chồng, mục kiểm tra, sự kiện, danh sách tài liệu, góp ý) thành một tệp JSON để cất giữ. Nên làm định kỳ, ví dụ mỗi tháng.</p><button type="button" id="sao-luu">Tải bản sao lưu (.json)</button> <p class="muted small">Tệp ảnh/tài liệu đã tải lên nằm trong kho Supabase Storage; hãy tải riêng nếu cần. Có thể khôi phục bản sao lưu vào một cây trống qua mục “Nhập dữ liệu”.</p>');
    } else if (isMember) {
      html += section("ql-gop-y-cua-toi", "Góp ý của tôi", '<p><button type="button" id="gop-y-moi">Gửi góp ý / đề xuất thêm người</button></p><div data-load="gopy-toi">Đang tải…</div>', true);
    }
    if (isAdmin) {
      html += section("ql-gioi-thieu", "Giới thiệu dòng họ", introFormHtml());
      html += section("ql-cai-dat", "Cài đặt cây và quyền riêng tư", settingsHtml());
      html += section("ql-thanh-vien", "Thành viên và vai trò", membersHtml());
      html += section("ql-loi-moi", "Mời người tham gia", '<form id="f-moi" class="form inline"><label>Email người được mời (để trống = ai có liên kết cũng dùng được, 1 lần)<input name="email" type="email"></label>' +
        '<label>Vai trò<select name="role"><option value="viewer">Người xem</option><option value="editor">Người biên tập</option><option value="admin">Quản trị viên</option></select></label>' +
        '<label>Hiệu lực (ngày)<input name="days" type="number" min="1" max="90" value="14"></label><button class="primary">Tạo lời mời</button></form><div data-load="loimoi">Đang tải…</div>');
      html += section("ql-chia-se", "Liên kết chia sẻ chỉ xem", '<p class="muted small">Người có liên kết xem được cây mà không cần tài khoản. Hồ sơ đã ẩn không bao giờ lộ qua liên kết.</p><form id="f-chia-se" class="form inline"><label>Ghi chú<input name="label" placeholder="Ví dụ: gửi họ ngoại"></label>' +
        '<label>Mức xem<select name="mode"><option value="masked">Che thông tin người còn sống</option><option value="full">Đầy đủ</option></select></label><label>Hết hạn sau (ngày, để trống = không hết hạn)<input name="days" type="number" min="1"></label><button class="primary">Tạo liên kết</button></form><div data-load="chiase">Đang tải…</div>');
    } else if (isMember) {
      html += section("ql-thanh-vien", "Thành viên", membersHtml());
    }
    html += section("ql-tai-khoan", "Tài khoản của bạn", '<div data-load="taikhoan">Đang tải…</div>');
    box.innerHTML = html;
    $$("details.ql", box).forEach(function (d) { if (openNow[d.id]) d.open = true; });
    bindAdmin(box);
    $$("[data-load]", box).forEach(function (el) { var d = el.closest("details"); var go = function () { if (!el.dataset.done) { el.dataset.done = 1; loaders[el.dataset.load](el); } }; if (d.open) go(); d.addEventListener("toggle", function () { if (d.open) go(); }); });
  }

  function eventsHtml() {
    var evs = json.events || [];
    return '<p class="muted small">Ngày giỗ ghi trong hồ sơ từng người đã tự có trong lịch. Ở đây thêm các sự kiện khác: họp mặt, thanh minh, sinh nhật, giỗ người không có hồ sơ… Tất cả hiện ở tab Ngày giỗ và trong tệp lịch .ics.</p>' +
      '<form id="f-su-kien" class="form inline"><label>Loại<select name="kind">' + Object.keys(LOAI_SK).map(function (k) { return '<option value="' + k + '">' + LOAI_SK[k] + "</option>"; }).join("") + "</select></label>" +
      '<label>Tên sự kiện *<input name="title" required placeholder="Họp họ đầu xuân"></label>' +
      '<label>Ngày *<input name="day" type="number" min="1" max="31" required></label><label>Tháng *<input name="month" type="number" min="1" max="12" required></label>' +
      '<label>Lịch<select name="lunar"><option value="1">Âm lịch</option><option value="0">Dương lịch</option></select></label>' +
      '<label>Năm (để trống = hằng năm)<input name="year" type="number" min="1800" max="2200"></label><label>Địa điểm<input name="location"></label><label>Ghi chú<input name="notes"></label>' +
      '<label>Gắn với người (không bắt buộc)<span class="search"><input id="sk-nguoi" type="search" autocomplete="off" placeholder="Gõ tên…"><span id="sk-nguoi-gy" class="search-results" hidden></span></span></label>' +
      '<button class="primary">Thêm sự kiện</button></form>' +
      (evs.length ? '<ul class="admin-list">' + evs.map(function (e) {
        var p = e.person_id && data.byId[e.person_id];
        return "<li><b>" + esc(e.title) + '</b> <span class="tag">' + esc(LOAI_SK[e.kind]) + "</span> " + e.day + "/" + e.month + (e.year ? "/" + e.year : "") + " " + (e.is_lunar ? "âm lịch" : "dương lịch") +
          (e.location ? " · " + esc(e.location) : "") + (p ? " · " + esc(p.ten) : "") + ' <button type="button" class="linkbtn danger" data-xoa-sk="' + e.id + '">Xóa</button></li>';
      }).join("") + "</ul>" : '<p class="muted">Chưa có sự kiện nào.</p>');
  }
  function docsAdminHtml() {
    return '<form id="f-tai-lieu" class="form inline"><label>Tiêu đề *<input name="title" required></label><label>Loại<select name="kind">' + Object.keys(LOAI_TL).map(function (k) { return '<option value="' + k + '">' + LOAI_TL[k] + "</option>"; }).join("") + "</select></label>" +
      '<label>Tệp (tối đa 20 MB)<input name="file" type="file"></label><label>…hoặc đường dẫn web<input name="url" type="url" placeholder="https://"></label><label>Mô tả<input name="description"></label>' +
      '<label>Gắn với người (để trống = tài liệu chung của dòng họ)<span class="search"><input id="tl-nguoi" type="search" autocomplete="off" placeholder="Gõ tên…"><span id="tl-nguoi-gy" class="search-results" hidden></span></span></label>' +
      '<label class="check"><input type="checkbox" name="is_public"> Khách (không đăng nhập) cũng xem được – chỉ áp dụng cho tài liệu dạng đường dẫn web; tệp tải lên luôn chỉ thành viên xem</label>' +
      '<button class="primary">Thêm tài liệu</button></form>' + ((json.documents || []).length ? docList(json.documents, true) : '<p class="muted">Chưa có tài liệu nào.</p>');
  }
  function importHtml() {
    var empty = !data.people.length;
    return (empty ? "" : '<p class="flag">Cây này đã có ' + data.people.length + " người. Dữ liệu nhập sẽ được thêm vào bên cạnh, không thay thế. Nên nhập vào một cây trống.</p>") +
      '<p>Chọn tệp gia phả: <b>.ged</b> (GEDCOM từ phần mềm gia phả khác), <b>.json</b> (bản sao lưu của trang này), hoặc <b>.txt</b> (định dạng văn bản cũ của trang tĩnh).</p>' +
      '<p><input type="file" id="nhap-tep" accept=".ged,.json,.txt,.js"> <button type="button" id="nhap-tep-nut">Nhập tệp</button></p>' +
      '<p id="nhap-tien-do" class="muted"></p>';
  }
  function introFormHtml() {
    if (!("intro" in json.tree)) return '<p class="muted">Chưa dùng được: hãy chạy lại tệp supabase/schema.sql trong Supabase → SQL Editor rồi tải lại trang.</p>';
    return '<p class="muted small">Bài này hiện ở tab Giới thiệu, ai xem được cây đều đọc được. Cách viết: để một dòng trống giữa các đoạn; <code>## Tiêu đề</code>; <code>&gt; câu thơ</code> (mỗi câu một dòng); <code>- mục</code> cho danh sách; <code>**chữ đậm**</code>; ' +
      '<code>![chú thích](đường dẫn ảnh)</code> để chèn ảnh (nhiều dòng ảnh liền nhau thành bộ ảnh; đường dẫn ảnh lấy từ web hoặc dạng <code>anh/ten-anh.jpg</code> trong kho GitHub); <code>(nhỏ) …</code> cho ghi chú chữ nhỏ.</p>' +
      '<form id="f-gioi-thieu" class="form"><label>Nội dung<textarea name="intro" rows="16" spellcheck="false">' + esc(json.tree.intro || "") + "</textarea></label>" +
      '<p class="form-actions"><button type="button" id="gt-xem-truoc">Xem trước</button> <button class="primary">Lưu bài giới thiệu</button></p></form><div id="gt-xem" class="prose preview" hidden></div>';
  }
  function settingsHtml() {
    var t = json.tree;
    var pub = pageUrl({ cay: treeId });
    return '<form id="f-cai-dat" class="form"><label>Tên cây<input name="name" required value="' + esc(t.name) + '"></label><label>Mô tả<textarea name="description" rows="2">' + esc(t.description || "") + "</textarea></label>" +
      '<label>Người ngoài (không đăng nhập) xem được<select name="public_mode"><option value="off">Không – chỉ thành viên được mời</option><option value="masked"' + (t.public_mode === "masked" ? " selected" : "") + '>Có – che chi tiết người còn sống</option><option value="full"' + (t.public_mode === "full" ? " selected" : "") + ">Có – đầy đủ (trừ hồ sơ ẩn)</option></select></label>" +
      '<label class="check"><input type="checkbox" name="viewers_see_living"' + (t.viewers_see_living ? " checked" : "") + "> Người xem (viewer) thấy chi tiết người còn sống</label>" +
      '<label class="check"><input type="checkbox" name="require_mfa"' + (t.require_mfa ? " checked" : "") + "> Bắt buộc xác thực 2 lớp với người biên tập và quản trị</label>" +
      '<p class="form-actions"><button class="primary">Lưu cài đặt</button></p></form>' +
      (t.public_mode !== "off" ? '<p>Liên kết công khai: <a href="' + esc(pub) + '">' + esc(pub) + "</a></p>" : "") +
      '<h3>Xóa cây</h3><p class="muted small">Xóa vĩnh viễn toàn bộ hồ sơ, lịch sử, tài liệu của cây. Hãy tải bản sao lưu trước.</p><button type="button" class="danger" id="xoa-cay">Xóa cây này…</button>';
  }
  function membersHtml() {
    return '<table class="admin-table"><thead><tr><th>Người</th><th>Vai trò</th><th></th></tr></thead><tbody>' + members.map(function (m) {
      var me = user && m.user_id === user.id;
      return "<tr><td>" + esc(m.display_name || "") + (m.email ? '<div class="muted small">' + esc(m.email) + "</div>" : "") + (me ? ' <span class="tag">bạn</span>' : "") + "</td><td>" +
        (isAdmin ? '<select data-vai="' + m.user_id + '">' + Object.keys(VAI).map(function (r) { return '<option value="' + r + '"' + (m.role === r ? " selected" : "") + ">" + VAI[r] + "</option>"; }).join("") + "</select>" : esc(VAI[m.role])) + "</td><td>" +
        (isAdmin || me ? '<button type="button" class="linkbtn danger" data-bo-tv="' + m.user_id + '">' + (me ? "Rời cây" : "Bỏ khỏi cây") + "</button>" : "") + "</td></tr>";
    }).join("") + "</tbody></table>";
  }
  function memberName(uid) { var m = members.filter(function (x) { return x.user_id === uid; })[0]; return m ? (m.display_name || m.email || "thành viên") : (uid ? "người không còn trong cây" : "hệ thống"); }

  var loaders = {
    gopy: async function (el) {
      var list = must(await sb.from("suggestions").select("*").eq("tree_id", treeId).order("created_at", { ascending: false }).limit(100));
      var pending = list.filter(function (s) { return s.status === "pending"; }), done = list.filter(function (s) { return s.status !== "pending"; });
      function item(s) {
        var p = s.person_id && data.byId[s.person_id], prop = s.proposed || {};
        var par = prop.parent_id && data.byId[prop.parent_id];
        return '<li class="sugg"><div><span class="tag">' + ({ sua: "Sửa", bao_sai: "Báo sai", them: "Thêm người" })[s.kind] + "</span> " + (p ? '<button type="button" class="linkbtn" data-id="' + p.id + '">' + esc(p.ten) + "</button>" : "") +
          ' <span class="muted small">' + esc(memberName(s.created_by)) + " · " + fmtTime(s.created_at) + "</span></div><p>" + esc(s.content) + "</p>" +
          (Object.keys(prop).length ? '<p class="muted small">Đề xuất: ' + Object.keys(prop).map(function (k) { return esc(TRUONG[k] || (k === "parent_id" ? "Là con của" : k)) + " = " + esc(k === "parent_id" ? (par ? par.ten : "?") : String(prop[k])); }).join("; ") + "</p>" : "") +
          (s.status === "pending" ? '<div class="row-actions">' + (Object.keys(prop).length ? '<button type="button" class="primary" data-duyet="' + s.id + '" data-apply="1">Duyệt và áp dụng</button> ' : "") +
            '<button type="button" data-duyet="' + s.id + '" data-apply="0">Đã xử lý (không áp dụng tự động)</button> <button type="button" class="danger" data-tu-choi="' + s.id + '">Từ chối</button></div>'
            : '<p class="muted small">' + (s.status === "approved" ? "Đã duyệt" : "Đã từ chối") + " bởi " + esc(memberName(s.reviewed_by)) + (s.reviewed_at ? " · " + fmtTime(s.reviewed_at) : "") + (s.review_note ? " – " + esc(s.review_note) : "") + "</p>") + "</li>";
      }
      el.innerHTML = (pending.length ? '<ul class="admin-list">' + pending.map(item).join("") + "</ul>" : '<p class="muted">Không có góp ý nào đang chờ.</p>') +
        (done.length ? "<details><summary>Đã xử lý (" + done.length + ')</summary><ul class="admin-list">' + done.map(item).join("") + "</ul></details>" : "");
      var sum = $("#ql-gop-y > summary"); if (sum) sum.innerHTML = "Góp ý chờ duyệt" + (pending.length ? ' <span class="badge">' + pending.length + "</span>" : "");
    },
    "gopy-toi": async function (el) {
      var list = must(await sb.from("suggestions").select("*").eq("tree_id", treeId).eq("created_by", user.id).order("created_at", { ascending: false }));
      el.innerHTML = list.length ? '<ul class="admin-list">' + list.map(function (s) {
        return "<li>" + esc(s.content) + ' <span class="tag">' + ({ pending: "Chờ duyệt", approved: "Đã duyệt", rejected: "Không duyệt" })[s.status] + '</span> <span class="muted small">' + fmtTime(s.created_at) + "</span>" + (s.review_note ? '<div class="muted small">Phản hồi: ' + esc(s.review_note) + "</div>" : "") + "</li>";
      }).join("") + "</ul>" : '<p class="muted">Bạn chưa gửi góp ý nào.</p>';
    },
    lichsu: async function (el, before) {
      var q = sb.from("audit_log").select("*").eq("tree_id", treeId).order("id", { ascending: false }).limit(60);
      if (before) q = q.lt("id", before);
      var rows = must(await q);
      var html = rows.map(function (a) {
        var o = a.old_data || {}, n = a.new_data || {}, name = n.full_name || o.full_name || n.name || o.name || n.title || o.title || n.spouse_name || o.spouse_name || (n.no || o.no ? "mục " + (n.no || o.no) : "");
        if (!name && (a.table_name === "unions" || a.table_name === "person_issues")) { var pp = data.byId[n.person_id || o.person_id]; name = pp ? pp.ten : ""; }
        var changes = "";
        if (a.action === "update") changes = Object.keys(n).filter(function (k) { return ["updated_at", "updated_by"].indexOf(k) < 0 && JSON.stringify(n[k]) !== JSON.stringify(o[k]); }).map(function (k) {
          var show = function (v) { if (v == null || v === "") return "(trống)"; if (typeof v === "boolean") return v ? "có" : "không"; if ((k === "parent_id" || k === "unplaced_under" || k === "spouse_id") && data.byId[v]) return data.byId[v].ten; return String(v).length > 80 ? String(v).slice(0, 80) + "…" : String(v); };
          return "<li>" + esc(TRUONG[k] || k) + ": " + esc(show(o[k])) + " → <b>" + esc(show(n[k])) + "</b></li>";
        }).join("");
        var canRestore = isAdmin && a.table_name === "persons" && a.old_data;
        return '<li><span class="muted small">' + fmtTime(a.at) + "</span> <b>" + esc(memberName(a.actor)) + "</b> " + esc(HANH_DONG[a.action] || a.action) + " " + esc(BANG[a.table_name] || a.table_name) + (name ? " <i>" + esc(name) + "</i>" : "") +
          (changes ? '<ul class="changes">' + changes + "</ul>" : "") + (canRestore ? ' <button type="button" class="linkbtn" data-khoi-phuc="' + a.id + '">' + (a.action === "delete" ? "Khôi phục người này" : "Quay về bản trước") + "</button>" : "") + "</li>";
      }).join("");
      var list = before ? el.querySelector("ul.audit") : null;
      if (list) list.insertAdjacentHTML("beforeend", html);
      else el.innerHTML = rows.length ? '<ul class="audit admin-list">' + html + "</ul>" : '<p class="muted">Chưa có thay đổi nào.</p>';
      var more = el.querySelector("[data-them-ls]"); if (more) more.remove();
      if (rows.length === 60) el.insertAdjacentHTML("beforeend", '<button type="button" data-them-ls="' + rows[rows.length - 1].id + '">Xem cũ hơn</button>');
    },
    loimoi: async function (el) {
      var list = must(await sb.from("invites").select("*").eq("tree_id", treeId).order("created_at", { ascending: false }));
      el.innerHTML = list.length ? '<ul class="admin-list">' + list.map(function (i) {
        var st = i.revoked ? "đã hủy" : (i.accepted_at ? "đã nhận bởi " + memberName(i.accepted_by) : (new Date(i.expires_at) < new Date() ? "hết hạn" : "còn hiệu lực đến " + new Date(i.expires_at).toLocaleDateString("vi-VN")));
        var live = !i.revoked && !i.accepted_at && new Date(i.expires_at) > new Date();
        return "<li>" + esc(i.email || "Ai có liên kết") + ' <span class="tag">' + esc(VAI[i.role]) + '</span> <span class="muted small">' + esc(st) + "</span>" +
          (live ? ' <button type="button" class="linkbtn" data-chep="' + esc(pageUrl({ moi: i.token })) + '">Chép liên kết</button> <button type="button" class="linkbtn danger" data-huy-moi="' + i.id + '">Hủy</button>' : "") + "</li>";
      }).join("") + "</ul>" : '<p class="muted">Chưa có lời mời nào.</p>';
    },
    chiase: async function (el) {
      var list = must(await sb.from("share_links").select("*").eq("tree_id", treeId).order("created_at", { ascending: false }));
      el.innerHTML = list.length ? '<ul class="admin-list">' + list.map(function (l) {
        var live = !l.revoked && (!l.expires_at || new Date(l.expires_at) > new Date());
        return "<li>" + esc(l.label || "Liên kết") + ' <span class="tag">' + (l.mode === "full" ? "đầy đủ" : "che người sống") + '</span> <span class="muted small">' + (l.revoked ? "đã thu hồi" : (l.expires_at ? "hết hạn " + new Date(l.expires_at).toLocaleDateString("vi-VN") : "không hết hạn")) + "</span>" +
          (live ? ' <button type="button" class="linkbtn" data-chep="' + esc(pageUrl({ cay: treeId, xem: l.token })) + '">Chép liên kết</button> <button type="button" class="linkbtn danger" data-thu-hoi="' + l.id + '">Thu hồi</button>' : "") + "</li>";
      }).join("") + "</ul>" : '<p class="muted">Chưa có liên kết nào.</p>';
    },
    taikhoan: async function (el) {
      var f = must(await sb.auth.mfa.listFactors());
      var aal = must(await sb.auth.mfa.getAuthenticatorAssuranceLevel());
      var totp = (f.totp || []).filter(function (x) { return x.status === "verified"; });
      el.innerHTML = "<p>Email: <b>" + esc(user.email) + "</b></p>" +
        '<form id="f-ten" class="form inline"><label>Tên hiển thị<input name="name" value="' + esc(memberName(user.id)) + '"></label><button>Lưu tên</button></form>' +
        '<form id="f-doi-mk" class="form inline"><label>Mật khẩu mới<input name="pw" type="password" minlength="8" autocomplete="new-password" required></label><button>Đổi mật khẩu</button></form>' +
        "<h3>Xác thực 2 lớp</h3>" + (totp.length ? '<p>Đã bật (' + esc(totp[0].friendly_name || "ứng dụng xác thực") + "). Phiên hiện tại: " + (aal.currentLevel === "aal2" ? "đã xác thực 2 lớp" : "chưa nhập mã 2 lớp") + '.</p><button type="button" class="danger" data-tat-mfa="' + totp[0].id + '">Tắt xác thực 2 lớp</button>'
          : '<p class="muted">Chưa bật. Nên bật cho quản trị viên và người biên tập: khi đăng nhập cần thêm mã 6 số từ điện thoại.</p><button type="button" id="bat-mfa">Bật xác thực 2 lớp</button><div id="mfa-dk"></div>') +
        (isMember ? reminderHtml() : "");
    }
  };

  function reminderHtml() {
    if (!("my_reminder" in json)) return '<h3>Email nhắc giỗ</h3><p class="muted">Chưa dùng được: quản trị viên cần chạy lại tệp supabase/schema.sql trong Supabase.</p>';
    var r = json.my_reminder || { on: false, days: 3 };
    return '<h3>Email nhắc giỗ</h3><p class="muted small">Khoảng 7 giờ sáng, trang tự gửi email tới <b>' + esc(user.email) + "</b> khi sắp đến ngày giỗ (trong hồ sơ) hoặc sự kiện của cây “" + esc(json.tree.name) + "”. Chỉ áp dụng cho cây này; mỗi cây cài riêng.</p>" +
      '<form id="f-nhac" class="form inline"><label class="check"><input type="checkbox" name="on"' + (r.on ? " checked" : "") + "> Nhận email nhắc giỗ</label>" +
      '<label>Báo trước<select name="days">' + [0, 1, 2, 3, 5, 7, 10, 14].map(function (n) { return '<option value="' + n + '"' + (r.days === n ? " selected" : "") + ">" + (n ? n + " ngày" : "đúng ngày") + "</option>"; }).join("") + "</select></label>" +
      '<button>Lưu</button> <button type="button" id="nhac-thu">Gửi thử cho tôi</button></form>';
  }
  function bindAdmin(box) {
    var skPerson = null, tlPerson = null;
    if ($("#sk-nguoi", box)) GiaPha.picker($("#sk-nguoi", box), $("#sk-nguoi-gy", box), function (p) { skPerson = p.id; $("#sk-nguoi", box).value = p.ten; });
    if ($("#tl-nguoi", box)) GiaPha.picker($("#tl-nguoi", box), $("#tl-nguoi-gy", box), function (p) { tlPerson = p.id; $("#tl-nguoi", box).value = p.ten; });
    box.onsubmit = function (e) {
      var f = e.target; e.preventDefault();
      var btn = f.querySelector("button:not([type=button])") || f.querySelector("button");
      run(btn, async function () {
        if (f.id === "f-su-kien") {
          if (!$("#sk-nguoi", box).value.trim()) skPerson = null;
          must(await sb.from("events").insert({ tree_id: treeId, kind: val(f, "kind"), title: val(f, "title"), day: +val(f, "day"), month: +val(f, "month"), is_lunar: val(f, "lunar") === "1", year: val(f, "year") ? +val(f, "year") : null, location: val(f, "location"), notes: val(f, "notes"), person_id: skPerson }));
          await reload(); toast("Đã thêm sự kiện.");
        }
        if (f.id === "f-tai-lieu") {
          if (!$("#tl-nguoi", box).value.trim()) tlPerson = null;
          var file = f.elements.file.files[0], link = val(f, "url"), path = null;
          if (!file && !link) throw new Error("Hãy chọn tệp hoặc nhập đường dẫn.");
          if (file) {
            if (file.size > 20 * 1024 * 1024) throw new Error("Tệp lớn hơn 20 MB.");
            path = treeId + "/tai-lieu/" + Date.now() + "-" + slug(file.name.replace(/\.[^.]+$/, "")) + "." + (file.name.split(".").pop() || "bin").toLowerCase();
            must(await sb.storage.from("tai-lieu").upload(path, file, { contentType: file.type || "application/octet-stream" }));
          }
          must(await sb.from("documents").insert({ tree_id: treeId, title: val(f, "title"), kind: val(f, "kind"), description: val(f, "description"), storage_path: path, url: path ? null : link, is_public: !path && val(f, "is_public"), person_id: tlPerson }));
          await reload(); toast("Đã thêm tài liệu.");
        }
        if (f.id === "f-cai-dat") {
          must(await sb.from("trees").update({ name: val(f, "name"), description: val(f, "description"), public_mode: val(f, "public_mode"), viewers_see_living: val(f, "viewers_see_living"), require_mfa: val(f, "require_mfa") }).eq("id", treeId));
          await reload(); toast("Đã lưu cài đặt.");
        }
        if (f.id === "f-moi") {
          var days = +(val(f, "days") || 14);
          var inv = must(await sb.from("invites").insert({ tree_id: treeId, email: val(f, "email"), role: val(f, "role"), expires_at: new Date(Date.now() + days * 864e5).toISOString() }).select().single());
          var link = pageUrl({ moi: inv.token });
          openDialog("Lời mời đã tạo", '<p>Gửi liên kết này cho người được mời (qua Zalo, tin nhắn, email…). Liên kết dùng được 1 lần' + (inv.email ? ", chỉ với tài khoản email " + esc(inv.email) : "") + ".</p><p class=\"copy-box\">" + esc(link) + '</p><button type="button" class="primary" data-chep="' + esc(link) + '">Chép liên kết</button>');
          f.reset(); var l = $('[data-load="loimoi"]', box); l.dataset.done = ""; loaders.loimoi(l);
        }
        if (f.id === "f-chia-se") {
          var d2 = val(f, "days");
          var sl = must(await sb.from("share_links").insert({ tree_id: treeId, label: val(f, "label"), mode: val(f, "mode"), expires_at: d2 ? new Date(Date.now() + d2 * 864e5).toISOString() : null }).select().single());
          var link2 = pageUrl({ cay: treeId, xem: sl.token });
          openDialog("Liên kết chia sẻ", '<p class="copy-box">' + esc(link2) + '</p><button type="button" class="primary" data-chep="' + esc(link2) + '">Chép liên kết</button>');
          f.reset(); var l2 = $('[data-load="chiase"]', box); loaders.chiase(l2);
        }
        if (f.id === "f-gioi-thieu") {
          must(await sb.from("trees").update({ intro: f.elements.intro.value.replace(/\s+$/, "") || null }).eq("id", treeId));
          await reload(); toast("Đã lưu bài giới thiệu.");
        }
        if (f.id === "f-nhac") {
          must(await sb.rpc("set_my_reminder", { p_tree: treeId, p_on: val(f, "on"), p_days: +val(f, "days") }));
          json.my_reminder = { on: val(f, "on"), days: +val(f, "days") };
          toast(val(f, "on") ? "Đã bật email nhắc: báo trước " + val(f, "days") + " ngày." : "Đã tắt email nhắc giỗ.");
        }
        if (f.id === "f-ten") { must(await sb.from("profiles").update({ display_name: val(f, "name") }).eq("id", user.id)); toast("Đã lưu tên."); members = must(await sb.rpc("tree_members_list", { p_tree: treeId })); }
        if (f.id === "f-doi-mk") { must(await sb.auth.updateUser({ password: val(f, "pw") })); f.reset(); toast("Đã đổi mật khẩu."); }
        if (f.id === "f-mfa-xn") {
          must(await sb.auth.mfa.challengeAndVerify({ factorId: f.dataset.factor, code: val(f, "code") }));
          await reload(); toast("Đã bật xác thực 2 lớp.");
        }
      });
    };
    box.onclick = function (e) {
      var t = e.target.closest("button"); if (!t) return;
      var d = t.dataset;
      if (t.id === "ql-them-goc") personForm(null, {});
      if (t.id === "ql-them-muc") issueForm(null);
      if (t.id === "gop-y-moi") suggestionForm(null);
      if (d.chep) copy(d.chep);
      if (t.id === "gt-xem-truoc") { var pv = $("#gt-xem", box); pv.innerHTML = GiaPhaSB.introHtml($("#f-gioi-thieu", box).elements.intro.value) || '<p class="muted">(trống)</p>'; pv.hidden = false; }
      if (d.congKhai) run(t, async function () {
        var doc = json.documents.filter(function (x) { return x.id === d.congKhai; })[0]; if (!doc) return;
        must(await sb.from("documents").update({ is_public: !doc.is_public }).eq("id", doc.id));
        await reload(); toast(doc.is_public ? "Chỉ thành viên xem được tài liệu này." : "Khách cũng xem được tài liệu này.");
      });
      if (t.id === "nhac-thu") run(t, async function () {
        var r = await sb.functions.invoke("nhac-gio", { body: { thu: true, tree: treeId } });
        if (r.error) {
          var msg = null; try { msg = (await r.error.context.json()).error; } catch (er) { /* không đọc được */ }
          throw new Error(msg || "Chưa gửi được. Có thể chức năng gửi email chưa được cài trên Supabase (xem hướng dẫn trong README).");
        }
        toast(r.data.sent ? "Đã gửi thư thử tới " + r.data.to + " (" + r.data.items + " ngày giỗ/sự kiện trong 30 ngày tới). Xem cả hộp thư Spam." : (r.data.message || "Không có gì để gửi."));
      });
      if (d.xoaSk) run(t, async function () { if (!confirm("Xóa sự kiện này?")) return; must(await sb.from("events").delete().eq("id", d.xoaSk)); await reload(); toast("Đã xóa."); });
      if (d.xoaTl) run(t, async function () {
        var doc = json.documents.filter(function (x) { return x.id === d.xoaTl; })[0]; if (!doc || !confirm("Xóa tài liệu “" + doc.title + "”?")) return;
        must(await sb.from("documents").delete().eq("id", doc.id));
        if (doc.storage_path) await sb.storage.from("tai-lieu").remove([doc.storage_path]);
        await reload(); toast("Đã xóa.");
      });
      if (d.duyet || d.tuChoi) run(t, async function () {
        var note = d.tuChoi ? prompt("Lý do từ chối (người gửi sẽ thấy):", "") : null;
        if (d.tuChoi && note === null) return;
        must(await sb.rpc("review_suggestion", { p_id: d.duyet || d.tuChoi, p_approve: !!d.duyet, p_note: note, p_apply: d.apply === "1" }));
        await reload(); toast(d.duyet ? "Đã duyệt." : "Đã từ chối.");
      });
      if (d.themLs) loaders.lichsu(t.closest("[data-load]"), +d.themLs);
      if (d.khoiPhuc) run(t, async function () { if (!confirm("Khôi phục hồ sơ về bản này?")) return; var id = must(await sb.rpc("restore_person", { p_audit_id: +d.khoiPhuc })); await reload(); toast("Đã khôi phục."); GiaPha.openPerson(id); });
      if (d.huyMoi) run(t, async function () { must(await sb.from("invites").update({ revoked: true }).eq("id", d.huyMoi)); loaders.loimoi(t.closest("[data-load]")); });
      if (d.thuHoi) run(t, async function () { must(await sb.from("share_links").update({ revoked: true }).eq("id", d.thuHoi)); loaders.chiase(t.closest("[data-load]")); });
      if (d.boTv) run(t, async function () {
        var me = d.boTv === user.id;
        if (!confirm(me ? "Rời khỏi cây này? Bạn sẽ không xem được nữa cho tới khi được mời lại." : "Bỏ " + memberName(d.boTv) + " khỏi cây?")) return;
        must(await sb.from("tree_members").delete().eq("tree_id", treeId).eq("user_id", d.boTv));
        if (me) { localStorage.removeItem("gp-cay"); location.href = pageUrl({}); return; }
        await reload(); toast("Đã bỏ khỏi cây.");
      });
      if (t.id === "xoa-cay") run(t, async function () {
        var name = prompt("Gõ chính xác tên cây để xác nhận xóa vĩnh viễn:\n" + json.tree.name);
        if (name !== json.tree.name) { if (name !== null) toast("Tên không khớp, chưa xóa.", true); return; }
        var folders = ["anh", "tai-lieu"];
        for (var fi = 0; fi < folders.length; fi++) {
          for (;;) {
            var r = await sb.storage.from("tai-lieu").list(treeId + "/" + folders[fi], { limit: 1000 });
            if (r.error || !r.data.length) break;
            await sb.storage.from("tai-lieu").remove(r.data.map(function (x) { return treeId + "/" + folders[fi] + "/" + x.name; }));
            if (r.data.length < 1000) break;
          }
        }
        must(await sb.from("trees").delete().eq("id", treeId));
        localStorage.removeItem("gp-cay"); toast("Đã xóa cây."); location.href = pageUrl({});
      });
      if (t.id === "bat-mfa") run(t, async function () {
        var en = must(await sb.auth.mfa.enroll({ factorType: "totp", friendlyName: "Ứng dụng xác thực " + new Date().toLocaleDateString("vi-VN") }));
        $("#mfa-dk", box).innerHTML = '<p>Quét mã QR bằng ứng dụng xác thực (Google Authenticator, Microsoft Authenticator…), hoặc nhập mã bí mật:</p><img class="qr" alt="Mã QR" src="' + esc(en.totp.qr_code) + '"><p class="copy-box">' + esc(en.totp.secret) + "</p>" +
          '<form id="f-mfa-xn" class="form inline" data-factor="' + en.id + '"><label>Mã 6 số trong ứng dụng<input name="code" inputmode="numeric" maxlength="6" required></label><button class="primary">Xác nhận bật</button></form>';
        t.hidden = true;
      });
      if (d.tatMfa) run(t, async function () { if (!confirm("Tắt xác thực 2 lớp?")) return; must(await sb.auth.mfa.unenroll({ factorId: d.tatMfa })); await reload(); toast("Đã tắt."); });
      if (t.id === "sao-luu") run(t, backup);
      if (t.id === "nhap-tep-nut") run(t, async function () { var file = $("#nhap-tep", box).files[0]; if (!file) throw new Error("Hãy chọn tệp."); await importFile(file); });
    };
    box.onchange = function (e) {
      var s = e.target.closest("[data-vai]"); if (!s) return;
      run(null, async function () { must(await sb.from("tree_members").update({ role: s.value }).eq("tree_id", treeId).eq("user_id", s.dataset.vai)); await reload(); toast("Đã đổi vai trò."); }).then(function () { if (s.isConnected) s.value = (members.filter(function (m) { return m.user_id === s.dataset.vai; })[0] || {}).role || s.value; });
    };
  }
  document.addEventListener("click", function (e) { var c = e.target.closest("#ht-noi-dung [data-chep]"); if (c) copy(c.dataset.chep); });

  // ---------- sao lưu / nhập ----------
  async function selectAll(table, col) {
    var out = [];
    for (var from = 0; ; from += 1000) {
      var rows = must(await sb.from(table).select("*").eq(col || "tree_id", treeId).range(from, from + 999));
      out = out.concat(rows); if (rows.length < 1000) break;
    }
    return out;
  }
  async function backup() {
    var b = { dinhDang: "gia-pha-supabase", phienBan: 1, xuatLuc: new Date().toISOString(), cay: json.tree };
    var tables = ["persons", "unions", "issues", "events", "documents", "suggestions"];
    for (var i = 0; i < tables.length; i++) b[tables[i]] = await selectAll(tables[i]);
    var ids = b.issues.map(function (x) { return x.id; });
    b.person_issues = ids.length ? must(await sb.from("person_issues").select("*").in("issue_id", ids)) : [];
    GiaPhaXuat.download("sao-luu-" + slug(json.tree.name) + "-" + new Date().toISOString().slice(0, 10) + ".json", JSON.stringify(b, null, 1), "application/json");
  }
  async function insertRows(rows) {
    var prog = $("#nhap-tien-do"), done = 0, total = rows.count;
    for (var i = 0; i < rows.levels.length; i++) {
      for (var j = 0; j < rows.levels[i].length; j += 400) {
        must(await sb.from("persons").insert(rows.levels[i].slice(j, j + 400)));
        done += Math.min(400, rows.levels[i].length - j); if (prog) prog.textContent = "Đã nhập " + done + "/" + total + " người…";
      }
    }
    var chunks = async function (table, list) { for (var k = 0; k < list.length; k += 500) must(await sb.from(table).insert(list.slice(k, k + 500))); };
    var maxNo = (json.issues || []).reduce(function (m, x) { return Math.max(m, x.no); }, 0);
    rows.issues.forEach(function (x) { x.no += maxNo; });
    await chunks("unions", rows.unions); await chunks("issues", rows.issues); await chunks("person_issues", rows.personIssues); await chunks("documents", rows.documents);
    if (rows.events) await chunks("events", rows.events);
    if (prog) prog.textContent = "Xong: đã nhập " + total + " người.";
  }
  function confirmImport(n) { return confirm("Nhập " + n + " người vào cây “" + json.tree.name + "”?" + (data.people.length ? "\nCây đang có " + data.people.length + " người; dữ liệu mới sẽ được thêm bên cạnh." : "")); }
  async function importFile(file) {
    var text = await file.text(), rows;
    if (/\.ged$/i.test(file.name) || /^\uFEFF?0 HEAD/.test(text)) {
      var t = GiaPhaSB.fromGedcom(text); rows = GiaPhaSB.toRows(t, treeId);
    } else if (/^\s*\{/.test(text)) {
      rows = fromBackup(JSON.parse(text));
    } else {
      var m = /GIA_PHA_DU_LIEU\s*=\s*`([\s\S]*?)`/.exec(text); // tệp du-lieu/gia-pha.js cũ
      var t2 = GiaPhaParser.parse(m ? m[1] : text); rows = GiaPhaSB.toRows(t2, treeId, { baseUrl: location.href });
    }
    if (!rows.count) throw new Error("Không đọc được người nào trong tệp.");
    if (!confirmImport(rows.count)) return;
    await insertRows(rows); await reload(); toast("Đã nhập dữ liệu.");
  }
  function fromBackup(b) {
    if (b.dinhDang !== "gia-pha-supabase") throw new Error("Tệp JSON này không phải bản sao lưu của ứng dụng (hãy chọn tệp .ged hoặc bản sao lưu .json tải từ mục Sao lưu).");
    var map = {}, nid = function (old) { if (!old) return null; return map[old] || (map[old] = crypto.randomUUID()); };
    var byId = {}; b.persons.forEach(function (p) { byId[p.id] = p; });
    var depth = function (p) { var d = 0, q = p, g = 0; while (q && (q.parent_id || q.unplaced_under) && g++ < 500) { q = byId[q.parent_id || q.unplaced_under]; d++; } return d; };
    var levels = [];
    b.persons.forEach(function (p) {
      var r = Object.assign({}, p, { id: nid(p.id), tree_id: treeId, parent_id: nid(p.parent_id), unplaced_under: nid(p.unplaced_under), union_id: null, created_by: undefined, updated_by: undefined, created_at: undefined, updated_at: undefined });
      Object.keys(r).forEach(function (k) { if (r[k] === undefined) delete r[k]; });
      var d = depth(p); (levels[d] = levels[d] || []).push(r);
    });
    var strip = function (x, extra) { var r = Object.assign({}, x, extra); delete r.created_at; delete r.created_by; delete r.uploaded_by; return r; };
    return {
      count: b.persons.length, levels: levels.filter(Boolean),
      unions: b.unions.map(function (u) { return strip(u, { id: undefined, tree_id: treeId, person_id: nid(u.person_id), spouse_id: nid(u.spouse_id) }); }).map(function (u) { delete u.id; return u; }),
      issues: b.issues.map(function (i) { return strip(i, { id: nid(i.id), tree_id: treeId }); }),
      personIssues: b.person_issues.map(function (x) { return { person_id: nid(x.person_id), issue_id: nid(x.issue_id) }; }),
      documents: b.documents.filter(function (d) { return d.url; }).map(function (d) { var r = strip(d, { tree_id: treeId, person_id: nid(d.person_id), event_id: null, branch_person_id: nid(d.branch_person_id) }); delete r.id; return r; }),
      events: b.events.map(function (e) { var r = strip(e, { tree_id: treeId, person_id: nid(e.person_id) }); delete r.id; return r; })
    };
  }
  // ---------- điều hướng ----------
  async function route() {
    var s = (await sb.auth.getSession()).data.session;
    user = s ? s.user : null;
    if (user) {
      var aal = (await sb.auth.mfa.getAuthenticatorAssuranceLevel()).data;
      if (aal && aal.nextLevel === "aal2" && aal.currentLevel !== "aal2") return screenMfa();
    }
    if (recovery && user) return screenNewPassword();
    if (inviteToken) return screenInvite();
    var cay = params.get("cay") || (user ? null : cayMacDinh);
    if (!user) {
      if (cay) { try { await openTree(cay); return; } catch (e) { if (shareToken) { screen("<h2>Không mở được</h2><p>" + esc(errMsg(e)) + "</p><p>Liên kết có thể đã hết hạn hoặc bị thu hồi.</p>"); return; } } }
      return screenAuth();
    }
    if (shareToken && cay) return openTree(cay);
    return chooseTree(false);
  }

  function boot() {
    if (!url || !key) return screenSetup();
    if (!window.supabase) { screen("<h2>Lỗi</h2><p>Không tải được thư viện Supabase (vendor/supabase.js).</p>"); return; }
    sb = window.supabase.createClient(url, key, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } });
    window.GiaPhaSupabase = sb;
    recovery = /type=recovery/.test(location.hash);
    sb.auth.onAuthStateChange(function (ev) { if (ev === "PASSWORD_RECOVERY" && !recovery) { recovery = true; setTimeout(route, 0); } });
    $("#tk-dang-xuat").onclick = signOut;
    $("#tk-dang-nhap").onclick = function () { shareToken = null; screenAuth("dang-nhap", '<p><button type="button" class="linkbtn" onclick="location.reload()">← Quay lại xem gia phả</button></p>'); };
    $("#tk-doi-cay").onclick = function () { chooseTree(true).catch(function (e) { toast(errMsg(e), true); }); };
    screen('<p class="muted">Đang tải…</p>');
    route().catch(function (e) { console.error(e); screen("<h2>Có lỗi</h2><p>" + esc(errMsg(e)) + '</p><p><button type="button" onclick="location.reload()">Thử lại</button></p>'); });
  }
  boot();
})();
