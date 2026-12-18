# Gia phả họ Phạm Công – trang web

**Xem trang web:** <https://t-akeyama.github.io/gia-pha/>

Trang web gia phả họ Phạm Công (thôn Tống Thỏ, xã Đông Mỹ, thành phố Thái Bình), làm từ bản gia phả sửa năm 2021.
Kho gồm hai phần, cùng đăng miễn phí trên GitHub Pages:

1. **Trang công khai** (`index.html`): file tĩnh, không cần máy chủ, ai có địa chỉ đều xem được. Dữ liệu nằm trong `du-lieu/gia-pha.js`.
2. **Ứng dụng có đăng nhập** (`ung-dung.html`): dữ liệu lưu trên **Supabase** (dịch vụ cơ sở dữ liệu có gói miễn phí). Có tài khoản, mời người tham gia, phân quyền, sửa trực tiếp trên web, duyệt góp ý, lịch sử chỉnh sửa, tải ảnh/tài liệu, nhiều cây gia phả. Cần làm thêm vài bước cài đặt – xem mục **“Ứng dụng có đăng nhập (Supabase)”** ở cuối.

## Tính năng

- **Theo đời / Theo chi:** xem toàn bộ gia phả theo đời (Đời 1–8) hoặc theo cây từng chi; in hoặc lưu PDF.
- **Sơ đồ:** cây gia phả đồ họa, kéo để di chuyển, phóng to/thu nhỏ (chuột hoặc hai ngón tay), chọn chi/nhánh, tìm người trên sơ đồ, tải ảnh PNG/SVG.
- **Tra cứu:** lọc theo chi, đời, giới tính, tình trạng, người có thông tin cần kiểm tra; tìm theo từ khóa trong tên, vợ/chồng, ghi chú, phần mộ.
- **Quan hệ:** chọn hai người để xem tổ tiên chung, cách nhau mấy đời, cách gọi (ông, cụ, anh em họ…) và đường dẫn tổ tiên.
- **Ngày giỗ:** lịch giỗ theo tháng âm lịch, tự đổi sang ngày dương lịch lần tới, danh sách giỗ trong 60 ngày tới, tải file lịch (.ics) để điện thoại nhắc trước một ngày.
- **Hồ sơ từng người:** dòng dõi, cha mẹ, con, anh chị em, vợ/chồng, ngày giỗ, phần mộ, ghi chú, ảnh, tiểu sử, tài liệu đính kèm; nút “Góp ý / báo sai”.
- **Cần kiểm tra:** danh sách các chỗ thiếu hoặc mâu thuẫn trong bản gia phả gốc.
- **Xuất dữ liệu:** GEDCOM (mở được bằng các phần mềm gia phả), JSON (sao lưu).
- **Quyền riêng tư:** ẩn năm sinh / chi tiết của người còn sống; ẩn hồ sơ từng người.

## Các file

| File / thư mục | Nội dung |
|---|---|
| `index.html` | Trang công khai (đọc `du-lieu/gia-pha.js`) |
| `ung-dung.html` | Ứng dụng có đăng nhập (đọc dữ liệu từ Supabase) |
| `du-lieu/supabase.js` | Địa chỉ dự án Supabase và khóa công khai – điền một lần |
| `supabase/schema.sql` | Cấu trúc cơ sở dữ liệu và các quy tắc bảo mật – chạy một lần trong Supabase |
| `vendor/supabase.js` | Thư viện Supabase (bản 2.120.1, giấy phép MIT – `vendor/supabase-LICENSE`) |
| `du-lieu/gia-pha.js` | **Toàn bộ dữ liệu gia phả** – file duy nhất cần sửa khi bổ sung, chỉnh sửa |
| `css/style.css` | Giao diện |
| `js/` | Chương trình (không cần sửa): `parser.js` đọc dữ liệu văn bản, `app.js` giao diện xem chung cho cả hai trang, `trang-tinh.js` khởi động trang công khai, `so-do.js` sơ đồ, `am-lich.js` đổi lịch âm–dương, `xuat.js` xuất file, `sb-du-lieu.js` chuyển đổi dữ liệu Supabase / GEDCOM, `ung-dung.js` đăng nhập và quản lý |
| `anh/` | Biểu tượng họ, ảnh nhà thờ, ảnh khu mộ |
| `.nojekyll` | File trống, giúp GitHub Pages đăng nguyên trạng (không bắt buộc) |

Xem thử trên máy: bấm đúp vào `index.html` để mở bằng trình duyệt.

---

## Hướng dẫn đăng lên GitHub Pages (miễn phí)

Nên làm trên **máy tính** (dùng Chrome hoặc Edge), vì cần kéo thả cả thư mục.

### Bước 1 – Tạo tài khoản GitHub
1. Vào <https://github.com> → bấm **Sign up**.
2. Nhập email, mật khẩu, chọn **tên người dùng** (ví dụ `phamcongtoc`). Tên này sẽ nằm trong địa chỉ trang web.
3. Xác nhận email theo thư GitHub gửi tới.

### Bước 2 – Tạo kho (repository)
1. Đăng nhập, bấm dấu **+** ở góc trên bên phải → **New repository**.
2. **Repository name**: ví dụ `gia-pha` (viết không dấu, không khoảng trắng).
3. Chọn **Public** (gói miễn phí chỉ đăng được trang từ kho công khai).
4. **Không** đánh dấu “Add a README file”. Bấm **Create repository**.

### Bước 3 – Tải file lên
1. Giải nén file `gia-pha.zip` ra máy. Mở thư mục `gia-pha` vừa giải nén.
2. Ở trang kho vừa tạo, bấm dòng chữ **uploading an existing file** (hoặc **Add file → Upload files**).
3. Chọn **tất cả** những gì bên trong thư mục `gia-pha` (`index.html`, `README.md`, các thư mục `anh`, `css`, `du-lieu`, `js`) và **kéo thả** vào khung trên trang GitHub.
   - Lưu ý: kéo các file/thư mục **bên trong**, không kéo cả thư mục `gia-pha`, để `index.html` nằm ngay ở ngoài cùng của kho.
   - File `.nojekyll` bị ẩn trên máy nên có thể không được tải lên – không sao.
4. Chờ tải xong, kéo xuống dưới, bấm nút xanh **Commit changes**.
5. Kiểm tra: trang kho phải hiện `index.html` và các thư mục `anh`, `css`, `du-lieu`, `js`.

### Bước 4 – Bật GitHub Pages
1. Trong kho, bấm **Settings** (Cài đặt) ở thanh trên cùng.
2. Ở cột bên trái, bấm **Pages**.
3. Mục **Build and deployment** → **Source**: chọn **Deploy from a branch**.
4. Mục **Branch**: chọn **main**, thư mục **/ (root)** → bấm **Save**.
5. Chờ 1–3 phút rồi tải lại trang Settings → Pages. Khi thấy dòng **“Your site is live at …”** là xong.

Địa chỉ trang sẽ có dạng:

```
https://<tên-người-dùng>.github.io/<tên-kho>/
```

ví dụ `https://phamcongtoc.github.io/gia-pha/`. Gửi địa chỉ này cho bà con trong họ.

### Khi cần sửa hoặc bổ sung gia phả
1. Vào kho trên GitHub → mở thư mục `du-lieu` → bấm file `gia-pha.js`.
2. Bấm biểu tượng **cây bút** (Edit this file) ở góc phải.
3. Sửa nội dung (xem cách ghi ở dưới), rồi bấm **Commit changes…** → **Commit changes**.
4. Sau 1–2 phút trang web tự cập nhật (nếu chưa thấy, tải lại trang bằng Ctrl+F5).

---

## Cách ghi dữ liệu trong `du-lieu/gia-pha.js`

Mỗi người một dòng. **Con thụt vào 2 dấu cách so với cha/mẹ**. Các thông tin cách nhau bằng ` ; ` (dấu chấm phẩy có cách hai bên):

```
        Phạm Công Thập ; gt: nam ; vo: Bùi Thị Hợp ; ghichu: Trưởng chi
          Phạm Công Thiên ; gt: nam ; vo: Trần Thị Xuân
            Phạm Hồng Hải ; gt: nam ; vo: Đỗ Thị Khuyên
```

| Mục | Ý nghĩa | Ví dụ |
|---|---|---|
| `gt:` | giới tính: `nam` hoặc `nu` | `gt: nu` |
| `vo:` / `chong:` | vợ hoặc chồng (ghi ngày giỗ trong ngoặc để hiện trên lịch giỗ) | `vo: Vũ Thị Chính (giỗ 22/11)` |
| `sinh:` | năm sinh | `sinh: 1941` |
| `gio:` | ngày giỗ âm lịch (ngày/tháng) | `gio: 25/7` |
| `mo:` | phần mộ | `mo: Ngôi số 1, Mả Lạo Nam` |
| `mat: co` | người đã mất | |
| `ghichu:` | ghi chú | |
| `kt:` | số mục “cần kiểm tra” (ở cuối file) | `kt: 3, 4` |
| `ngaysinh:` / `ngaymat:` | ngày sinh / ngày mất (ghi rõ âm hay dương) | `ngaymat: 12/3/1995 (dương lịch)` |
| `que:` | quê quán | `que: Tống Thỏ, Đông Mỹ, Thái Bình` |
| `nghe:` | nghề nghiệp | `nghe: Giáo viên` |
| `ten_khac:` | tên khác, tên húy, hiệu | `ten_khac: Cụ đồ Húc` |
| `anh:` | ảnh đại diện (đặt file ảnh trong thư mục `anh/`) | `anh: anh/pham-cong-men.jpg` |
| `tieusu:` | tiểu sử ngắn | |
| `tailieu:` | tài liệu đính kèm, mỗi tài liệu `Tên = đường dẫn`, cách nhau bằng ` \| ` | `tailieu: Giấy khai sinh = anh/gks.jpg \| Bằng liệt sĩ = anh/bls.jpg` |
| `connuoi: co` | con nuôi / thừa tự | |
| `an: co` | ẩn hồ sơ (chỉ hiện tên trên cây) | |

- Dòng `@chi 4 | Chi IV – ...` đánh dấu đầu một chi.
- Dòng bắt đầu bằng `? 2 | ...` là người chưa rõ là con của ai trong chi 2.
- Cuối file là danh sách **“cần kiểm tra”**, mỗi mục một dòng bắt đầu bằng `!số`. Khi đã đối chiếu xong một mục, xóa dòng đó và xóa số đó ở mục `kt:` của những người liên quan.
- **Đời** được tính tự động theo vị trí thụt dòng (cụ Phạm Công Khánh là Đời 1).
- Không dùng dấu ` (dấu huyền ngược) trong dữ liệu.

### Góp ý và duyệt chỉnh sửa
- Người xem bấm **“Góp ý / báo sai”** trong hồ sơ một người (hoặc “Đề xuất thêm người mới” ở cuối trang). Trang mở sẵn một mẫu góp ý trên GitHub (người góp ý cần tài khoản GitHub miễn phí).
- Người quản lý xem các góp ý ở mục **Issues** của kho, kiểm tra nguồn, rồi sửa `du-lieu/gia-pha.js` và đóng góp ý đó. Như vậy chỉ người quản lý mới thay đổi được dữ liệu.
- Mọi lần sửa đều được GitHub lưu lại (ai sửa, lúc nào, sửa gì): xem bằng liên kết **“Lịch sử chỉnh sửa dữ liệu”** ở cuối trang.
- Muốn có thêm người cùng quản lý: trong kho vào **Settings → Collaborators → Add people** để mời họ (họ sẽ sửa được toàn bộ kho).
- Nếu không muốn dùng GitHub cho góp ý, ghi email vào `emailGopY` trong phần cấu hình và xóa giá trị `khoGitHub` (để `""`); nút góp ý sẽ mở thư điện tử.

### Quyền riêng tư
Kho để **công khai** nên ai có địa chỉ đều xem được. Ở đầu file `du-lieu/gia-pha.js` có dòng:

```
hienNamSinhNguoiConSong: false
```

Để `false` thì trang **không hiện năm sinh của người còn sống**. Đổi thành `true` nếu gia đình muốn hiện.
Tương tự, `hienChiTietNguoiConSong: false` ẩn ngày sinh, quê quán, nghề nghiệp của người còn sống.

**Lưu ý quan trọng:** các tùy chọn trên chỉ ẩn thông tin **trên giao diện trang web**. Vì kho để công khai, ai biết cách vẫn đọc được toàn bộ file `du-lieu/gia-pha.js`. Vì vậy **không ghi vào dữ liệu** những thông tin nhạy cảm (số điện thoại, địa chỉ nhà, số giấy tờ…) của người còn sống. Muốn giới hạn người xem thật sự thì cần chuyển sang hệ thống có đăng nhập (xem mục dưới).

## Ứng dụng có đăng nhập (Supabase)

### Có những gì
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

### Cài đặt (làm một lần, khoảng 15 phút)

**Bước 1 – Tạo dự án Supabase**
1. Vào <https://supabase.com> → **Start your project** → đăng ký (có thể dùng luôn tài khoản GitHub).
2. **New project**: đặt tên (ví dụ `gia-pha`), đặt **mật khẩu cơ sở dữ liệu** (ghi lại, cất kỹ), **Region** chọn *Southeast Asia (Singapore)*, gói **Free** → **Create new project**. Chờ 1–2 phút.

**Bước 2 – Tạo cơ sở dữ liệu**
1. Trong kho GitHub, mở file `supabase/schema.sql` → bấm nút **Copy raw file** (biểu tượng hai tờ giấy).
2. Trong Supabase, cột trái bấm **SQL Editor** → **New query** → dán vào → bấm **Run**. Thấy “Success. No rows returned” là xong. (Chạy lại lần nữa cũng không sao, không mất dữ liệu.)

**Bước 3 – Cho phép đăng nhập từ trang của bạn**
1. **Authentication → URL Configuration**:
   - **Site URL:** `https://t-akeyama.github.io/gia-pha/ung-dung.html`
   - **Redirect URLs** → **Add URL:** `https://t-akeyama.github.io/gia-pha/**`
2. **Authentication → Sign In / Providers → Email**: giữ bật **Confirm email** (người đăng ký phải xác nhận email).
3. Xác thực 2 lớp (TOTP) đã bật sẵn trong Supabase; mỗi người tự bật cho tài khoản của mình trong mục **Quản lý → Tài khoản của bạn**.

**Bước 4 – Gắn trang với dự án**
1. Trong Supabase bấm nút **Connect** (hoặc **Project Settings → API Keys**), chép **Project URL** và khóa **publishable** (hoặc **anon public**).
2. Trong kho GitHub mở `du-lieu/supabase.js` → bút chì (Edit) → điền vào giữa hai dấu ngoặc kép:
   ```
   url: "https://xxxx.supabase.co",
   key: "sb_publishable_…"
   ```
   → **Commit changes**.
   - Khóa *publishable/anon* là khóa công khai, được phép để trong trang web. **Tuyệt đối không** dán khóa *secret* / *service_role* vào đây.

**Bước 5 – Tạo cây và nhập dữ liệu**
1. Mở <https://t-akeyama.github.io/gia-pha/ung-dung.html> → **Tạo tài khoản** → mở email xác nhận.
2. Đăng nhập → **Tạo cây mới** (ví dụ “Gia phả họ Phạm Công – Tống Thỏ”). Bạn là quản trị viên.
3. Mục **Quản lý → Nhập dữ liệu → “Nhập dữ liệu từ trang tĩnh”**: 243 người, 38 mục cần kiểm tra được chép vào cây.
4. **Quản lý → Tài khoản của bạn → Bật xác thực 2 lớp** (nên làm với quản trị viên).

**Bước 6 – Mời bà con**
- **Quản lý → Mời người tham gia**: chọn vai trò → **Tạo lời mời** → **Chép liên kết** → gửi qua Zalo / tin nhắn. Người nhận mở liên kết, tạo tài khoản và bấm “Nhận lời mời”.
- Hoặc **Liên kết chia sẻ chỉ xem** cho người không cần tài khoản.

### Lưu ý khi dùng gói miễn phí của Supabase
- **Tạm dừng khi không dùng:** dự án miễn phí bị tạm dừng nếu khoảng một tuần không có ai truy cập. Khi đó trang báo không kết nối được; vào Supabase bấm **Restore project** là chạy lại, dữ liệu vẫn còn.
- **Sao lưu:** gói miễn phí không cho tải bản sao lưu tự động. Hãy định kỳ (ví dụ mỗi tháng) vào **Quản lý → Sao lưu** tải tệp JSON và cất ở nơi an toàn (Google Drive, USB…). Ảnh/tài liệu đã tải lên nằm ở **Storage → tai-lieu** trong Supabase.
- **Email:** máy chủ email có sẵn của Supabase chỉ gửi được vài email mỗi giờ (xác nhận đăng ký, quên mật khẩu). Nếu nhiều người đăng ký cùng lúc, nên cài SMTP riêng tại **Authentication → Emails → SMTP Settings** (ví dụ dùng Gmail với “mật khẩu ứng dụng”, hoặc dịch vụ Resend/Brevo có gói miễn phí).
- **Giới hạn gói miễn phí:** khoảng 500 MB dữ liệu, 1 GB tệp tải lên – thừa cho một dòng họ.

### Trang công khai sau khi chuyển sang Supabase
Trang `index.html` vẫn đọc file `du-lieu/gia-pha.js` công khai và **không tự cập nhật** theo dữ liệu sửa trong ứng dụng. Có hai cách:
- Giữ trang công khai làm “bản in” cho người ngoài, và **xóa bớt thông tin của người còn sống** trong `du-lieu/gia-pha.js` (vì file này ai cũng đọc được);
- Hoặc chỉ dùng ứng dụng: bật **Quản lý → Cài đặt cây → Người ngoài xem được: che chi tiết người còn sống**, rồi gửi liên kết công khai trong mục đó thay cho trang cũ.

### Kiểm thử đã làm
Cơ sở dữ liệu và ứng dụng đã được chạy thử trên Supabase chạy cục bộ: phân quyền từng vai trò (kể cả gọi thẳng API), lời mời, liên kết chia sẻ, che người còn sống, góp ý và duyệt, lịch sử và khôi phục, tải tài liệu, xác thực 2 lớp, quên mật khẩu, đăng nhập bằng email, nhập 243 người, sao lưu – khôi phục, nhập lại GEDCOM.
