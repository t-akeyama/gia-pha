# Gia phả họ Phạm Công – trang web

**Địa chỉ:** <https://t-akeyama.github.io/gia-pha/>

Gia phả họ Phạm Công (thôn Tống Thỏ, xã Đông Mỹ, thành phố Thái Bình), làm từ bản gia phả sửa năm 2021.
Trang đăng miễn phí trên GitHub Pages; dữ liệu lưu trên **Supabase** (cơ sở dữ liệu có gói miễn phí).

## Ai thấy gì
- **Khách** (không đăng nhập): xem cây theo đời, theo chi, sơ đồ, quan hệ, ngày giỗ. Thấy tên mọi người và đầy đủ thông tin người đã khuất; người còn sống **chỉ hiện tên**.
- **Thành viên được mời** (đăng nhập): thấy thêm chi tiết người còn sống, mục cần kiểm tra, tài liệu; gửi góp ý.
- **Người biên tập / quản trị viên:** sửa dữ liệu ngay trên trang, duyệt góp ý, xem lịch sử, mời người.

Che thông tin được làm **ở máy chủ**: thông tin bị che không được gửi tới trình duyệt của khách.
Quản trị viên đổi mức công khai ở **Quản lý → Cài đặt cây và quyền riêng tư**.

## Tính năng
- **Theo đời / Theo chi / Sơ đồ** (kéo, phóng to, chọn nhánh, tải ảnh PNG/SVG), **Tra cứu** nâng cao, **Quan hệ** giữa hai người, **Ngày giỗ** (âm → dương, 60 ngày tới, tải lịch .ics nhắc trước một ngày), **Cần kiểm tra**, xuất GEDCOM/JSON.

- **Tài khoản:** đăng ký bằng email và mật khẩu, đăng nhập bằng liên kết gửi qua email, quên mật khẩu, **xác thực 2 lớp** (mã 6 số từ ứng dụng Google Authenticator / Microsoft Authenticator).
- **Nhiều cây gia phả** trong một ứng dụng; mỗi người chỉ thấy cây mình được mời vào.
- **Vai trò:** *Quản trị viên* (toàn quyền, mời người, đổi vai trò, cài đặt riêng tư), *Người biên tập* (thêm, sửa, xóa, duyệt góp ý), *Người xem* (chỉ xem và gửi góp ý). Quyền được kiểm tra **ở máy chủ** (Row Level Security), không chỉ ẩn nút trên giao diện.
- **Sửa trên web:** thêm người gốc, thêm con, sửa hồ sơ, xóa; nhiều vợ/chồng (vợ cả, vợ kế, tái hôn, ly hôn) kèm ngày giỗ; con nuôi; người chưa rõ cha mẹ; số chi; ẩn hồ sơ; ghi chú tranh chấp; ảnh đại diện. Không cho tạo vòng lặp (một người là tổ tiên của chính mình), không xóa người còn con.
- **Góp ý chờ duyệt:** người xem gửi góp ý / báo sai / đề xuất thêm người, có thể kèm giá trị đề xuất; người biên tập bấm “Duyệt và áp dụng” hoặc từ chối kèm lý do.
- **Lịch sử chỉnh sửa:** ai sửa gì, lúc nào, giá trị cũ → mới; quản trị viên **khôi phục** được hồ sơ đã sửa hoặc đã xóa.
- **Mục cần kiểm tra:** thêm, sửa, đánh dấu đã giải quyết.
- **Tài liệu, ảnh:** tải lên kho riêng (tối đa 20 MB/tệp), chỉ thành viên mở được, mỗi lần mở dùng liên kết tạm 10 phút.
- **Sự kiện, nhắc lịch:** họp họ, thanh minh, sinh nhật, giỗ… theo âm hoặc dương lịch; tất cả có trong tab Ngày giỗ và tệp lịch .ics.
- **Chia sẻ:** lời mời theo email hoặc liên kết dùng một lần (có hạn); **liên kết chỉ xem** có hạn, thu hồi được, chọn che thông tin người còn sống; hoặc bật công khai cả cây.
- **Quyền riêng tư:** người ngoài chỉ thấy tên người còn sống (khi bật chế độ che); hồ sơ đã ẩn không bao giờ lộ ra ngoài người biên tập. Việc che được làm ở máy chủ, nên dữ liệu ẩn không hề được gửi về trình duyệt.
- **Nhập / xuất:** nhập từ trang công khai, tệp GEDCOM, tệp văn bản, bản sao lưu; xuất GEDCOM, JSON, lịch .ics, ảnh sơ đồ; **sao lưu** toàn bộ cây thành tệp JSON và khôi phục vào cây mới.


## Cách dùng hằng ngày
- **Đăng nhập:** bấm **Đăng nhập** ở góc trên trang.
- **Sửa một người:** bấm vào tên → **Sửa** / **Thêm con** / **Xóa**.
- **Thêm người đứng đầu một dòng mới:** **Quản lý → + Thêm người đứng đầu dòng**.
- **Mời bà con:** **Quản lý → Mời người tham gia** → chép liên kết → gửi qua Zalo.
- **Duyệt góp ý:** **Quản lý → Góp ý chờ duyệt**.
- **Sao lưu:** **Quản lý → Sao lưu** (nên làm mỗi tháng, cất tệp vào Google Drive).

### Lưu ý khi dùng gói miễn phí của Supabase
- **Tạm dừng khi không dùng:** dự án miễn phí bị tạm dừng nếu khoảng một tuần không có ai truy cập. Khi đó trang báo không kết nối được; vào Supabase bấm **Restore project** là chạy lại, dữ liệu vẫn còn.
- **Sao lưu:** gói miễn phí không cho tải bản sao lưu tự động. Hãy định kỳ (ví dụ mỗi tháng) vào **Quản lý → Sao lưu** tải tệp JSON và cất ở nơi an toàn (Google Drive, USB…). Ảnh/tài liệu đã tải lên nằm ở **Storage → tai-lieu** trong Supabase.
- **Email:** máy chủ email có sẵn của Supabase chỉ gửi được vài email mỗi giờ (xác nhận đăng ký, quên mật khẩu). Nếu nhiều người đăng ký cùng lúc, nên cài SMTP riêng tại **Authentication → Emails → SMTP Settings** (ví dụ dùng Gmail với “mật khẩu ứng dụng”, hoặc dịch vụ Resend/Brevo có gói miễn phí).
- **Giới hạn gói miễn phí:** khoảng 500 MB dữ liệu, 1 GB tệp tải lên – thừa cho một dòng họ.


## Cài đặt (đã làm xong – ghi lại để tham khảo)
1. Tạo dự án trên <https://supabase.com> (gói Free, vùng Singapore).
2. **SQL Editor** → chạy toàn bộ `supabase/schema.sql` (chạy lại nhiều lần vẫn an toàn, không mất dữ liệu – dùng khi có bản cập nhật cấu trúc).
3. **Authentication → URL Configuration:** Site URL `https://t-akeyama.github.io/gia-pha/`, Redirect URLs `https://t-akeyama.github.io/gia-pha/**`.
4. Điền Project URL, khóa *publishable* và mã cây hiện cho khách (`cayMacDinh`) vào `du-lieu/supabase.js`. **Không bao giờ** đưa khóa *secret* / *service_role* vào kho.

## Các file

| File / thư mục | Nội dung |
|---|---|
| `index.html` | Trang gia phả (khách xem, thành viên đăng nhập, quản lý) |
| `ung-dung.html` | Chuyển hướng về `index.html` (giữ cho các liên kết cũ) |
| `du-lieu/supabase.js` | Địa chỉ dự án Supabase, khóa công khai, cây mặc định |
| `supabase/schema.sql` | Cấu trúc cơ sở dữ liệu và quy tắc bảo mật |
| `css/style.css` | Giao diện |
| `js/` | `app.js` các màn xem, `ung-dung.js` đăng nhập và quản lý, `sb-du-lieu.js` chuyển đổi dữ liệu và GEDCOM, `so-do.js` sơ đồ, `am-lich.js` lịch âm–dương, `xuat.js` xuất file, `parser.js` đọc tệp văn bản kiểu cũ khi nhập |
| `vendor/supabase.js` | Thư viện Supabase 2.120.1 (giấy phép MIT, `vendor/supabase-LICENSE`) |
| `anh/` | Biểu tượng họ, ảnh nhà thờ, khu mộ |

## Về dữ liệu cũ trên GitHub
Trước đây toàn bộ gia phả nằm trong tệp `du-lieu/gia-pha.js` công khai. Tệp đã bị xóa khỏi trang, nhưng **lịch sử của kho GitHub vẫn còn bản cũ** và ai biết cách vẫn xem được. Nếu muốn xóa hẳn, có thể xóa lịch sử kho (cần làm cẩn thận) hoặc chuyển kho sang riêng tư (GitHub Pages với kho riêng tư cần gói trả phí).
