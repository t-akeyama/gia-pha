// @ts-nocheck – tệp gồm cả mã JavaScript chép từ js/am-lich.js
// Gửi email nhắc giỗ và sự kiện cho thành viên đã bật "Nhận email nhắc giỗ".
// Chạy mỗi ngày (lịch hẹn trong supabase/nhac-gio-lich.sql). Gửi thư qua Brevo (gói miễn phí 300 thư/ngày).
// Cần 2 "secret" của Edge Functions: BREVO_API_KEY và NHAC_GIO_NGUOI_GUI (email người gửi đã xác minh ở Brevo).
// Gọi nhiều lần trong ngày cũng không gửi trùng (bảng reminder_log).
import { createClient } from "npm:@supabase/supabase-js@2";

const SITE = Deno.env.get("NHAC_GIO_TRANG") ?? "https://t-akeyama.github.io/gia-pha/";
const MAIL_URL = Deno.env.get("NHAC_GIO_MAIL_URL") ?? "https://api.brevo.com/v3/smtp/email";
const THU = ["Chủ nhật", "Thứ hai", "Thứ ba", "Thứ tư", "Thứ năm", "Thứ sáu", "Thứ bảy"];
const LOAI: Record<string, string> = { gio: "Giỗ", sinh_nhat: "Sinh nhật", hop_mat: "Họp mặt", thanh_minh: "Thanh minh", khac: "" };
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type" };

type Item = { key: string; title: string; when: string; date: Date; note?: string };

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]!));
const fmt = (d: Date) => `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`;
const dayKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
function todayVN(): Date { const n = new Date(Date.now() + 7 * 3600e3); return new Date(n.getUTCFullYear(), n.getUTCMonth(), n.getUTCDate()); }
// deno-lint-ignore no-explicit-any
const tenCay = (t: any): string => (Array.isArray(t) ? t[0]?.name : t?.name) ?? "Gia phả";
function addDays(d: Date, k: number) { const x = new Date(d); x.setDate(x.getDate() + k); return x; }
function nextSolar(d: number, m: number, from: Date) {
  for (let k = 0; k < 9; k++) { const x = new Date(from.getFullYear() + k, m - 1, d); if (x.getMonth() === m - 1 && x >= from) return x; }
  return null;
}
function lunarDM(s: string | null) { const m = /(\d{1,2})\/(\d{1,2})/.exec(s ?? ""); return m && +m[2] >= 1 && +m[2] <= 12 && +m[1] >= 1 && +m[1] <= 30 ? [+m[1], +m[2]] : null; }

async function treeItems(sb: any, treeId: string, from: Date): Promise<Item[]> {
  const items: Item[] = [];
  const persons = (await sb.from("persons").select("id,full_name,death_anniv,is_deceased,is_hidden").eq("tree_id", treeId).eq("is_hidden", false).not("death_anniv", "is", null)).data ?? [];
  for (const p of persons) {
    const dm = lunarDM(p.death_anniv); if (!dm) continue;
    const n = AmLich.nextOccurrence(dm[0], dm[1], from); if (!n) continue;
    items.push({ key: "p:" + p.id, title: "Giỗ " + p.full_name, when: `${dm[0]}/${dm[1]} âm lịch`, date: n.date });
  }
  const unions = (await sb.from("unions").select("id,spouse_name,spouse_death_anniv,persons!unions_person_id_fkey(full_name,gender,is_hidden)").eq("tree_id", treeId).not("spouse_death_anniv", "is", null)).data ?? [];
  for (const u of unions) {
    const dm = lunarDM(u.spouse_death_anniv); if (!dm || !u.persons || u.persons.is_hidden) continue;
    const n = AmLich.nextOccurrence(dm[0], dm[1], from); if (!n) continue;
    const who = u.spouse_name || "không rõ tên";
    items.push({ key: "u:" + u.id, title: `Giỗ ${who} (${u.persons.gender === "nu" ? "chồng của" : "vợ của"} ${u.persons.full_name})`, when: `${dm[0]}/${dm[1]} âm lịch`, date: n.date });
  }
  const events = (await sb.from("events").select("*").eq("tree_id", treeId)).data ?? [];
  for (const e of events) {
    if (!e.day || !e.month) continue;
    let date: Date | null = null;
    if (e.year) {
      if (e.is_lunar) { const s = AmLich.lunarToSolar(e.day, e.month, e.year, 0); date = s ? new Date(s[2], s[1] - 1, s[0]) : null; }
      else date = new Date(e.year, e.month - 1, e.day);
      if (date && date < from) date = null;
    } else date = e.is_lunar ? AmLich.nextOccurrence(e.day, e.month, from)?.date ?? null : nextSolar(e.day, e.month, from);
    if (!date) continue;
    items.push({ key: "e:" + e.id, title: [LOAI[e.kind], e.title].filter(Boolean).join(": "), when: `${e.day}/${e.month} ${e.is_lunar ? "âm lịch" : "dương lịch"}`, date, note: [e.location, e.notes].filter(Boolean).join(" · ") });
  }
  return items.sort((a, b) => +a.date - +b.date);
}

function mailBody(treeName: string, items: Item[], today: Date, test: boolean) {
  const rows = items.map((i) => {
    const diff = Math.round((+i.date - +today) / 864e5);
    const khi = diff === 0 ? "hôm nay" : diff === 1 ? "ngày mai" : `còn ${diff} ngày`;
    return { html: `<li><b>${esc(i.title)}</b><br>${THU[i.date.getDay()]}, ${fmt(i.date)} (${esc(i.when)}) – <i>${khi}</i>${i.note ? "<br>" + esc(i.note) : ""}</li>`, text: `- ${i.title}: ${THU[i.date.getDay()]}, ${fmt(i.date)} (${i.when}) – ${khi}${i.note ? " – " + i.note : ""}` };
  });
  const lead = test ? "Đây là email thử. Các ngày giỗ và sự kiện trong 30 ngày tới:" : "Xin nhắc các ngày giỗ, sự kiện sắp tới của dòng họ:";
  const foot = `Bạn nhận email này vì đã bật "Nhận email nhắc giỗ" trong gia phả. Muốn tắt: mở ${SITE}, đăng nhập, vào Quản lý → Tài khoản của bạn.`;
  return {
    subject: test ? `[Thử] Nhắc giỗ – ${treeName}` : `Nhắc giỗ: ${items[0].title}${items.length > 1 ? ` và ${items.length - 1} việc khác` : ""}`,
    html: `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.5;color:#2a2420"><h2 style="color:#8a1c1c;font-family:Georgia,serif">${esc(treeName)}</h2><p>${lead}</p><ul>${rows.map((r) => r.html).join("")}</ul><p><a href="${SITE}" style="color:#8a1c1c">Mở gia phả</a></p><p style="color:#6f655c;font-size:12px">${esc(foot)}</p></div>`,
    text: `${treeName}\n\n${lead}\n${rows.map((r) => r.text).join("\n")}\n\nMở gia phả: ${SITE}\n\n${foot}\n`,
  };
}

async function send(to: string, treeName: string, m: { subject: string; html: string; text: string }) {
  const key = Deno.env.get("BREVO_API_KEY"), from = Deno.env.get("NHAC_GIO_NGUOI_GUI");
  if (!key || !from) throw new Error("Chưa cài BREVO_API_KEY và NHAC_GIO_NGUOI_GUI cho Edge Functions");
  const r = await fetch(MAIL_URL, {
    method: "POST", headers: { "api-key": key, "content-type": "application/json", accept: "application/json" },
    body: JSON.stringify({ sender: { email: from, name: "Gia phả – " + treeName.slice(0, 60) }, to: [{ email: to }], subject: m.subject, htmlContent: m.html, textContent: m.text }),
  });
  if (!r.ok) throw new Error("Gửi thư lỗi " + r.status + ": " + (await r.text()).slice(0, 200));
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const json = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...cors, "content-type": "application/json" } });
  const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
  const body = await req.json().catch(() => ({}));
  const today = todayVN();
  try {
    // Gửi thử cho chính người đang đăng nhập
    if (body.thu) {
      const token = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
      const { data: u } = await sb.auth.getUser(token);
      if (!u?.user) return json({ error: "Cần đăng nhập" }, 401);
      const { data: mem } = await sb.from("tree_members").select("tree_id,trees(name)").eq("tree_id", body.tree).eq("user_id", u.user.id).maybeSingle();
      if (!mem) return json({ error: "Bạn không phải thành viên của cây này" }, 403);
      const items = (await treeItems(sb, body.tree, today)).filter((i) => +i.date - +today <= 30 * 864e5);
      if (!items.length) return json({ sent: 0, message: "Không có ngày giỗ hay sự kiện nào trong 30 ngày tới." });
      await send(u.user.email!, tenCay(mem.trees), mailBody(tenCay(mem.trees), items, today, true));
      return json({ sent: 1, items: items.length, to: u.user.email });
    }
    // Chạy hằng ngày
    const { data: members } = await sb.from("tree_members").select("tree_id,user_id,nhac_truoc,trees(name)").eq("nhac_email", true);
    const ids = [...new Set((members ?? []).map((m: any) => m.user_id))];
    const emails = new Map<string, string>();
    if (ids.length) for (const p of (await sb.from("profiles").select("id,email").in("id", ids)).data ?? []) if (p.email) emails.set(p.id, p.email);
    const byTree = new Map<string, Item[]>();
    let sent = 0; const errors: string[] = [];
    for (const m of members ?? []) {
      if (!byTree.has(m.tree_id)) byTree.set(m.tree_id, await treeItems(sb, m.tree_id, today));
      const target = dayKey(addDays(today, m.nhac_truoc));
      const due = byTree.get(m.tree_id)!.filter((i) => dayKey(i.date) === target);
      if (!due.length) continue;
      const { data: log } = await sb.from("reminder_log").select("user_id").eq("user_id", m.user_id).eq("tree_id", m.tree_id).eq("for_date", dayKey(today)).maybeSingle();
      if (log) continue;
      let email = emails.get(m.user_id);
      if (!email) email = (await sb.auth.admin.getUserById(m.user_id)).data.user?.email;
      if (!email) continue;
      try {
        await send(email, tenCay(m.trees), mailBody(tenCay(m.trees), due, today, false));
        await sb.from("reminder_log").insert({ user_id: m.user_id, tree_id: m.tree_id, for_date: dayKey(today), item_keys: due.map((i) => i.key) });
        sent++;
      } catch (e) { errors.push(String(e)); }
    }
    return json({ date: dayKey(today), members: members?.length ?? 0, sent, errors });
  } catch (e) {
    return json({ error: String(e) }, 500);
  }
});

// ---------- Lịch âm (chép nguyên từ js/am-lich.js để chức năng chỉ có một tệp, dễ dán vào Supabase) ----------
/* Đổi ngày âm lịch Việt Nam (múi giờ +7) sang dương lịch.
   Thuật toán thiên văn theo Hồ Ngọc Đức (bản công bố tự do). */
const AmLich: any = (function () {
  "use strict";
  var PI = Math.PI, TZ = 7;
  function INT(d) { return Math.floor(d); }

  function jdFromDate(dd, mm, yy) {
    var a = INT((14 - mm) / 12), y = yy + 4800 - a, m = mm + 12 * a - 3;
    var jd = dd + INT((153 * m + 2) / 5) + 365 * y + INT(y / 4) - INT(y / 100) + INT(y / 400) - 32045;
    if (jd < 2299161) jd = dd + INT((153 * m + 2) / 5) + 365 * y + INT(y / 4) - 32083;
    return jd;
  }
  function jdToDate(jd) {
    var a, b, c;
    if (jd > 2299160) { a = jd + 32044; b = INT((4 * a + 3) / 146097); c = a - INT((b * 146097) / 4); }
    else { b = 0; c = jd + 32082; }
    var d = INT((4 * c + 3) / 1461), e = c - INT((1461 * d) / 4), m = INT((5 * e + 2) / 153);
    return [e - INT((153 * m + 2) / 5) + 1, m + 3 - 12 * INT(m / 10), b * 100 + d - 4800 + INT(m / 10)];
  }
  function newMoon(k) {
    var T = k / 1236.85, T2 = T * T, T3 = T2 * T, dr = PI / 180;
    var Jd1 = 2415020.75933 + 29.53058868 * k + 0.0001178 * T2 - 0.000000155 * T3;
    Jd1 += 0.00033 * Math.sin((166.56 + 132.87 * T - 0.009173 * T2) * dr);
    var M = 359.2242 + 29.10535608 * k - 0.0000333 * T2 - 0.00000347 * T3;
    var Mpr = 306.0253 + 385.81691806 * k + 0.0107306 * T2 + 0.00001236 * T3;
    var F = 21.2964 + 390.67050646 * k - 0.0016528 * T2 - 0.00000239 * T3;
    var C1 = (0.1734 - 0.000393 * T) * Math.sin(M * dr) + 0.0021 * Math.sin(2 * dr * M);
    C1 = C1 - 0.4068 * Math.sin(Mpr * dr) + 0.0161 * Math.sin(dr * 2 * Mpr);
    C1 = C1 - 0.0004 * Math.sin(dr * 3 * Mpr);
    C1 = C1 + 0.0104 * Math.sin(dr * 2 * F) - 0.0051 * Math.sin(dr * (M + Mpr));
    C1 = C1 - 0.0074 * Math.sin(dr * (M - Mpr)) + 0.0004 * Math.sin(dr * (2 * F + M));
    C1 = C1 - 0.0004 * Math.sin(dr * (2 * F - M)) - 0.0006 * Math.sin(dr * (2 * F + Mpr));
    C1 = C1 + 0.0010 * Math.sin(dr * (2 * F - Mpr)) + 0.0005 * Math.sin(dr * (2 * Mpr + M));
    var deltat = T < -11 ? 0.001 + 0.000839 * T + 0.0002261 * T2 - 0.00000845 * T3 - 0.000000081 * T * T3
      : -0.000278 + 0.000265 * T + 0.000262 * T2;
    return Jd1 + C1 - deltat;
  }
  function sunLongitude(jdn) {
    var T = (jdn - 2451545.0) / 36525, T2 = T * T, dr = PI / 180;
    var M = 357.52910 + 35999.05030 * T - 0.0001559 * T2 - 0.00000048 * T * T2;
    var L0 = 280.46645 + 36000.76983 * T + 0.0003032 * T2;
    var DL = (1.914600 - 0.004817 * T - 0.000014 * T2) * Math.sin(dr * M);
    DL = DL + (0.019993 - 0.000101 * T) * Math.sin(dr * 2 * M) + 0.000290 * Math.sin(dr * 3 * M);
    var L = (L0 + DL) * dr;
    L = L - PI * 2 * INT(L / (PI * 2));
    return L;
  }
  function getNewMoonDay(k) { return INT(newMoon(k) + 0.5 + TZ / 24); }
  function getSunLongitude(dayNumber) { return INT(sunLongitude(dayNumber - 0.5 - TZ / 24) / PI * 6); }
  function getLunarMonth11(yy) {
    var off = jdFromDate(31, 12, yy) - 2415021, k = INT(off / 29.530588853), nm = getNewMoonDay(k);
    if (getSunLongitude(nm) >= 9) nm = getNewMoonDay(k - 1);
    return nm;
  }
  function getLeapMonthOffset(a11) {
    var k = INT((a11 - 2415021.076998695) / 29.530588853 + 0.5), last, i = 1, arc = getSunLongitude(getNewMoonDay(k + i));
    do { last = arc; i++; arc = getSunLongitude(getNewMoonDay(k + i)); } while (arc !== last && i < 14);
    return i - 1;
  }

  /* Âm lịch -> dương lịch. Trả về [ngày, tháng, năm] hoặc null nếu không có ngày đó. */
  function lunarToSolar(lunarDay, lunarMonth, lunarYear, lunarLeap) {
    var a11, b11;
    if (lunarMonth < 11) { a11 = getLunarMonth11(lunarYear - 1); b11 = getLunarMonth11(lunarYear); }
    else { a11 = getLunarMonth11(lunarYear); b11 = getLunarMonth11(lunarYear + 1); }
    var k = INT(0.5 + (a11 - 2415021.076998695) / 29.530588853);
    var off = lunarMonth - 11;
    if (off < 0) off += 12;
    if (b11 - a11 > 365) {
      var leapOff = getLeapMonthOffset(a11), leapMonth = leapOff - 2;
      if (leapMonth < 0) leapMonth += 12;
      if (lunarLeap && lunarMonth !== leapMonth) return null;
      if (lunarLeap || off >= leapOff) off += 1;
    }
    var monthStart = getNewMoonDay(k + off);
    return jdToDate(monthStart + lunarDay - 1);
  }

  /* Dương lịch -> âm lịch: [ngày, tháng, năm, nhuận] */
  function solarToLunar(dd, mm, yy) {
    var dayNumber = jdFromDate(dd, mm, yy), k = INT((dayNumber - 2415021.076998695) / 29.530588853);
    var monthStart = getNewMoonDay(k + 1);
    if (monthStart > dayNumber) monthStart = getNewMoonDay(k);
    var a11 = getLunarMonth11(yy), b11 = a11, lunarYear;
    if (a11 >= monthStart) { lunarYear = yy; a11 = getLunarMonth11(yy - 1); }
    else { lunarYear = yy + 1; b11 = getLunarMonth11(yy + 1); }
    var lunarDay = dayNumber - monthStart + 1, diff = INT((monthStart - a11) / 29), lunarLeap = 0, lunarMonth = diff + 11;
    if (b11 - a11 > 365) {
      var leapMonthDiff = getLeapMonthOffset(a11);
      if (diff >= leapMonthDiff) { lunarMonth = diff + 10; if (diff === leapMonthDiff) lunarLeap = 1; }
    }
    if (lunarMonth > 12) lunarMonth -= 12;
    if (lunarMonth >= 11 && diff < 4) lunarYear -= 1;
    return [lunarDay, lunarMonth, lunarYear, lunarLeap];
  }

  /* Lần tới (kể cả hôm nay) của ngày âm d/m, tính từ ngày dương "tu" (Date). Nếu tháng thiếu không có ngày 30 thì lấy ngày cuối tháng. */
  function nextOccurrence(d, m, tu) {
    var today = new Date(tu.getFullYear(), tu.getMonth(), tu.getDate());
    var ly = solarToLunar(today.getDate(), today.getMonth() + 1, today.getFullYear())[2];
    for (var y = ly - 1; y <= ly + 2; y++) {
      var s = lunarToSolar(d, m, y, 0);
      if (!s) continue;
      if (d === 30) { var chk = solarToLunar(s[0], s[1], s[2]); if (chk[1] !== m) s = lunarToSolar(29, m, y, 0); }
      var dt = new Date(s[2], s[1] - 1, s[0]);
      if (dt >= today) return { date: dt, lunarYear: y };
    }
    return null;
  }

  var CAN = ["Giáp", "Ất", "Bính", "Đinh", "Mậu", "Kỷ", "Canh", "Tân", "Nhâm", "Quý"];
  var CHI = ["Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"];
  function canChiNam(y) { return CAN[(y + 6) % 10] + " " + CHI[(y + 8) % 12]; }

  var api = { lunarToSolar: lunarToSolar, solarToLunar: solarToLunar, nextOccurrence: nextOccurrence, canChiNam: canChiNam };
  return api;
})();
