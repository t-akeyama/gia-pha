# Gia phả họ Phạm Công – trang web

**Xem trang web:** <https://t-akeyama.github.io/gia-pha/>

Trang web gia phả họ Phạm Công (thôn Tống Thỏ, xã Đông Mỹ, thành phố Thái Bình), làm từ bản gia phả sửa năm 2021.
Trang chỉ gồm các file tĩnh (HTML, CSS, JavaScript), không cần máy chủ hay cơ sở dữ liệu, đăng miễn phí được trên GitHub Pages.

## Các file

| File / thư mục | Nội dung |
|---|---|
| `index.html` | Trang chính |
| `du-lieu/gia-pha.js` | **Toàn bộ dữ liệu gia phả** – file duy nhất cần sửa khi bổ sung, chỉnh sửa |
| `css/style.css` | Giao diện |
| `js/parser.js`, `js/app.js` | Chương trình hiển thị (không cần sửa) |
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

- Dòng `@chi 4 | Chi IV – ...` đánh dấu đầu một chi.
- Dòng bắt đầu bằng `? 2 | ...` là người chưa rõ là con của ai trong chi 2.
- Cuối file là danh sách **“cần kiểm tra”**, mỗi mục một dòng bắt đầu bằng `!số`. Khi đã đối chiếu xong một mục, xóa dòng đó và xóa số đó ở mục `kt:` của những người liên quan.
- **Đời** được tính tự động theo vị trí thụt dòng (cụ Phạm Công Khánh là Đời 1).
- Không dùng dấu ` (dấu huyền ngược) trong dữ liệu.

### Quyền riêng tư
Kho để **công khai** nên ai có địa chỉ đều xem được. Ở đầu file `du-lieu/gia-pha.js` có dòng:

```
hienNamSinhNguoiConSong: false
```

Để `false` thì trang **không hiện năm sinh của người còn sống**. Đổi thành `true` nếu gia đình muốn hiện.
