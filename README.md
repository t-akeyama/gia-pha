# Gia phả họ Phạm Công – trang web

**Xem trang web:** <https://t-akeyama.github.io/gia-pha/>

Trang web gia phả họ Phạm Công (thôn Tống Thỏ, xã Đông Mỹ, thành phố Thái Bình), làm từ bản gia phả sửa năm 2021.
Trang chỉ gồm các file tĩnh (HTML, CSS, JavaScript), không cần máy chủ hay cơ sở dữ liệu, đăng miễn phí được trên GitHub Pages.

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
| `index.html` | Trang chính |
| `du-lieu/gia-pha.js` | **Toàn bộ dữ liệu gia phả** – file duy nhất cần sửa khi bổ sung, chỉnh sửa |
| `css/style.css` | Giao diện |
| `js/` | Chương trình hiển thị (không cần sửa): `parser.js` đọc dữ liệu, `app.js` giao diện, `so-do.js` sơ đồ, `am-lich.js` đổi lịch âm–dương, `xuat.js` xuất file |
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

## Những gì trang tĩnh không làm được

Trang này chạy trên GitHub Pages: miễn phí, không cần máy chủ, nhưng **không có đăng nhập**. Các chức năng sau cần máy chủ và cơ sở dữ liệu nên chưa có:
- đăng nhập, phân quyền người xem / biên tập viên / quản trị ngay trên trang, xác thực nhiều lớp;
- giới hạn ai được xem (chia sẻ bằng liên kết có quyền truy cập);
- sửa dữ liệu trực tiếp trên trang web (hiện sửa qua file trên GitHub);
- tải ảnh, tài liệu lên ngay từ trang web (hiện thêm file vào thư mục `anh/` trên GitHub);
- gửi nhắc lịch qua email / tin nhắn (hiện dùng file lịch .ics trên điện thoại);
- nhập dữ liệu từ file GEDCOM (hiện chỉ xuất được).
