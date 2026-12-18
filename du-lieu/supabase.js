/* Kết nối Supabase cho trang ung-dung.html.
   Điền 2 giá trị lấy ở Supabase: Project Settings → API (hoặc nút "Connect").
   - url: Project URL, dạng https://xxxx.supabase.co
   - key: khóa công khai "anon" / "publishable" (KHÔNG dùng khóa service_role / secret).
   Khóa công khai được phép để ở đây: quyền truy cập do các chính sách bảo mật trong supabase/schema.sql kiểm soát. */
window.GIA_PHA_SUPABASE = {
  url: "https://spelewnzdjqgbsdvycyr.supabase.co",
  key: "sb_publishable_5LUl5sTWtcccKwPBiV4TIQ_UMnTWIbA",
  // cây hiện cho khách khi mở trang (không cần đăng nhập)
  cayMacDinh: "855c175e-0676-4a40-8e09-a49055f5a047"
};
