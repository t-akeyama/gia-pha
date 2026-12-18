/* =====================================================================
   DỮ LIỆU GIA PHẢ HỌ PHẠM CÔNG
   Đây là file DUY NHẤT cần sửa khi muốn bổ sung / chỉnh sửa gia phả.
   Cách sửa: giữ nguyên dấu ` ở đầu và cuối phần dữ liệu; mỗi người một dòng;
   thụt vào 2 dấu cách cho mỗi đời con. Xem hướng dẫn chi tiết trong README.md.
   ===================================================================== */

/* Cấu hình hiển thị */
window.GIA_PHA_CAU_HINH = {
  /* true = hiện năm sinh của người còn sống; false = chỉ hiện năm sinh người đã mất */
  hienNamSinhNguoiConSong: false,
  /* true = hiện ngày sinh, quê quán, nghề nghiệp của người còn sống (nếu có ghi) */
  hienChiTietNguoiConSong: false,
  /* Kho GitHub chứa trang này: dùng cho nút "Góp ý / báo sai" và "Lịch sử chỉnh sửa" */
  khoGitHub: "t-akeyama/gia-pha",
  /* Email nhận góp ý (để trống "" nếu không dùng) */
  emailGopY: ""
};

window.GIA_PHA_DU_LIEU = `
# DỮ LIỆU GIA PHẢ HỌ PHẠM CÔNG – trích từ file Word "GIA PHẢ HỌ PHẠM CÔNG 2021"
# Cú pháp: mỗi người một dòng, thụt 2 dấu cách cho mỗi đời con.
#   Tên ; gt: nam|nu ; vo: ... ; chong: ... ; sinh: ... ; gio: ... ; mo: ... ; mat: co ; ghichu: ... ; kt: số mục cần kiểm tra
#   "gio" = ngày giỗ (âm lịch, như ghi trong file). "mat: co" = file ghi đã mất/chết.
#   Dòng bắt đầu bằng "@chi" đánh dấu người đứng đầu một chi.
#   Dòng bắt đầu bằng "?" = người có trong file nhưng CHƯA RÕ là con của ai.

Phạm Công Khánh ; gt: nam ; vo: Bà Khánh cả, không rõ tên (giỗ 7/10, mộ ngôi số 8 gò Mả Dứa); bà Khánh hai, không rõ tên (giỗ 20/8, mộ ngôi số 4 gò Trà Lịch) ; gio: 25/7 ; mo: Ngôi số 1, Mả Lạo Nam ; mat: co ; ghichu: Cụ Thượng Thượng Tổ, lập nghiệp tại làng Tống Thỏ. Cụ có 2 người vợ, sinh 13 người con (6 trai, 7 gái), nay gọi là 13 chi. ; kt: 1,2
  @chi 1 | Chi I – Cụ Phạm Công Nha
  Phạm Công Nha ; gt: nam ; mat: co ; ghichu: Ngày giỗ và mộ cụ ông, cụ bà đều thất lạc. ; kt: 3
    Phạm Công Đại ; gt: nam ; vo: cụ bà (không rõ tên; mộ ngôi số 4 Mả Lạo Nam) ; mo: Ngôi số 3, Mả Lạo Nam ; mat: co ; ghichu: Vị trí theo sơ đồ chi 1 và bài văn tế; phần giải thích không ghi cụ Đại là con cụ Nha. Các con dưới đây phần giải thích ghi là con cụ Nha. ; kt: 3
      Phạm Công Tiêm ; gt: nam ; mat: co ; kt: 4
      Phạm Công Cộng ; gt: nam ; mat: co
        Phạm Thị Hòa ; gt: nu ; ghichu: Lấy chồng ở Quảng Ninh
      Phạm Công Quảng ; gt: nam ; mat: co
      Phạm Công Ảm ; gt: nam ; mat: co
      Phạm Công Chữ ; gt: nam ; mat: co ; kt: 4
      Phạm Công Hán ; gt: nam ; mat: co ; mo: Thất lạc trong kháng chiến, chưa xác định
        Phạm Công Bắc ; gt: nam ; vo: Phạm Thị Chăm ; ghichu: Cháu đích tôn chi 1. Gia đình ở Hải Phòng. Từng được ông Phạm Công Kiền (chi 6) nuôi ăn tông tử, sau trả về chi 1. ; kt: 5
          Phạm Thị Thanh Sơn ; gt: nu ; ghichu: Phần giải thích ghi "Phạm Thị Sơn"
          Phạm Công Việt ; gt: nam ; vo: Đỗ Thị Hồng ; ghichu: Trưởng họ từ 25/7 Canh Tý (28/8/2020), Chủ tịch Hội đồng gia tộc
            Phạm Công Minh ; gt: nam
            Phạm Khánh Vân ; gt: nu
          Phạm Công Cường ; gt: nam ; vo: Nguyễn Thị Liên
            Phạm Công Nam Hải ; gt: nam
            Phạm Thị Nam Hà ; gt: nu
          Phạm Thị Hoàn ; gt: nu
      Phạm Thị Tý ; gt: nu ; mat: co ; ghichu: Cô Ba Chiểu

  @chi 2 | Chi II – Cụ Phạm Công Nẩn
  Phạm Công Nẩn ; gt: nam ; gio: 15/5 ; mo: Ngôi số 2, Mả Lạo Bắc ; mat: co ; kt: 6
    Phạm Công Sóc ; gt: nam ; vo: bà cụ Sóc (không rõ tên; mộ ngôi số 3 Mả Lạo Giữa) ; gio: 16/5 ; mo: Ngôi số 2, Mả Lạo Giữa ; mat: co ; ghichu: File ghi cả ông và bà cụ Sóc đều mất ngày 16/5. ; kt: 7
      Phạm Công Thoại ; gt: nam ; vo: Phạm Thị Mên / Niên (giỗ 2/5, mộ ngôi số 7 Mả Lạo Giữa) ; gio: 13/2 ; mo: Ngôi số 6, Mả Lạo Giữa ; mat: co ; kt: 8
        Phạm Thị Nhớn ; gt: nu ; ghichu: Mẹ ông Dự (Gia Lễ)
        Phạm Thị Bé ; gt: nu ; ghichu: Mẹ ông Đua và ông Nhiếp
        Phạm Công Rẫn ; gt: nam ; vo: có vợ (không ghi tên) ; gio: 27/2 ; mo: Ngôi số 9, Mả Lạo Giữa ; mat: co ; kt: 9
          Phạm Công Trưởng ; gt: nam ; gio: 25/7 ; mat: co ; ghichu: Bảng ngày giỗ ghi "Phạm Công Trương (con ông Rân)"
        Phạm Công Nhụ ; gt: nam ; vo: Phạm Thị Tuyến (giỗ 25/9, mộ ngôi số 1 Mả Lạo Giữa) ; ghichu: Trưởng họ (năm 2000, 81 tuổi). Cháu đích tôn chi 2. Ông sinh 9 con (5 trai, 4 gái). ; kt: 10
          Phạm Công Du ; gt: nam ; vo: Phạm Thị Mẫn (phần bổ sung 2021 ghi "Mãn") ; ghichu: Con cả. Trưởng họ đến năm 2020; trưởng chi 2, Phó chủ tịch Hội đồng gia tộc.
            Phạm Công Trị ; gt: nam ; vo: Nguyễn Thị Bích Hạnh
              Phạm Công Minh ; gt: nam
              Phạm Công Bảo Phúc ; gt: nam
            Phạm Thị Nguyên ; gt: nu
            Phạm Công Trình ; gt: nam ; vo: Tạ Thị Hà
              Phạm Hà Linh ; gt: nu
              Phạm Công Thái Sơn ; gt: nam
          Phạm Thị Thời ; gt: nu ; ghichu: Đã đi xây dựng gia đình
          Phạm Thị Thái ; gt: nu ; ghichu: Đã đi xây dựng gia đình
          Phạm Công Bình ; gt: nam ; vo: Phạm Thị Lý
            Phạm Công Ninh ; gt: nam
            Phạm Công Thủy ; gt: nam
            Phạm Công Duy ; gt: nam ; vo: Đô Thị Liên (có thể là "Đỗ" – cần kiểm tra)
              Phạm Hải Nam ; gt: nam ; kt: 11
          Phạm Công Hạ ; gt: nam ; vo: Nguyễn Thị Sáu
            Phạm Công Huy ; gt: nam ; vo: Nguyễn Thị Thương
              Phạm Công An Khôi ; gt: nam ; kt: 11
            Phạm Công Hoàng ; gt: nam
          Phạm Công Đông ; gt: nam ; gio: 27/12 ; mo: Ngôi số 10, Mả Lạo Giữa ; mat: co
          Phạm Công Sử ; gt: nam ; vo: Vũ Thị Thơ (phần bổ sung 2021 ghi "Đỗ Thị Thơ") ; kt: 12
            Phạm Công Thắng ; gt: nam ; vo: Nguyễn Thị Khánh Khuyên ; ghichu: Phần bổ sung 2021 ghi "Thăng"
            Phạm Công An ; gt: nam
          Phạm Thị Thuận ; gt: nu ; ghichu: Sơ đồ ghi "Phạm Thị Thuần". Đã đi xây dựng gia đình.
          Phạm Thị The ; gt: nu ; ghichu: Chỉ có trong sơ đồ, không có trong phần giải thích ; kt: 10
        Phạm Thị Hướng ; gt: nu ; ghichu: Vợ ông Đạm đội 6
      Phạm Công Xanh ; gt: nam ; gio: 6/2 ; mo: Ngôi số 8, Mả Lạo Giữa ; mat: co
      Phạm Thị Nam ; gt: nu ; ghichu: Mẹ ông Bàng (sơ đồ ghi "Méo Bảng")
      Phạm Thị Ty ; gt: nu ; ghichu: Mẹ ông Phóng (sơ đồ ghi "Méo Fóng")
    Phạm Công Kẽm ; gt: nam ; vo: bà cụ Kẽm (không rõ tên; giỗ 21/5, mộ ngôi số 5 Mả Lạo Giữa) ; gio: 4/4 ; mo: Ngôi số 4, Mả Lạo Giữa ; mat: co ; kt: 13
      Phạm Thị Gái ; gt: nu ; ghichu: Bà cả Tôn, đã lấy chồng
  ? 2 | Phạm Công Linh ; gt: nam ; vo: Bùi Thị Thanh Quyên ; ghichu: Chỉ có trong phần bổ sung 2021 (chi 2), không ghi là con ai ; kt: 14
    Phạm Thị Thu ; gt: nu
    Phạm Thị Thảo ; gt: nu
  ? 2 | Phạm Công Long ; gt: nam ; vo: Phạm Thị Tính ; ghichu: Chỉ có trong phần bổ sung 2021 (chi 2), không ghi là con ai ; kt: 14
    Phạm Thị Trang ; gt: nu
    Phạm Hoàng Dũng ; gt: nam
  ? 2 | Phạm Công Lợi ; gt: nam ; ghichu: Chỉ có trong sơ đồ chi 2, không rõ vị trí ; kt: 14

  @chi 3 | Chi III – Cụ Phạm Công Ngọc
  Phạm Công Ngọc ; gt: nam ; mat: co
    Phạm Thị …… ; gt: nu ; ghichu: Không rõ tên. Mẹ ông Chiến và ông Quốc ; kt: 15
    Phạm Thị …… ; gt: nu ; ghichu: Không rõ tên. Vợ cả cụ Phó Nhượng ; kt: 15
    Phạm Công Húc ; gt: nam ; vo: cụ bà (không rõ tên; mộ ngôi số 3 dãy mộ Mả Dứa) ; mat: co ; ghichu: Cụ đồ Húc
      Phạm Công San ; gt: nam ; vo: bà …… (không rõ tên) ; mat: co ; mo: Ngôi số 7 dãy mộ Mả Dứa (vợ ngôi số 8) ; ghichu: Nay gia đình không còn ai.
        Phạm Công Thục ; gt: nam ; mat: co ; ghichu: Chết từ bé
      Phạm Công Nhiễm ; gt: nam ; vo: bà …… (không rõ tên) ; gio: 28/2 ; mo: Ngôi số 11 ; mat: co ; ghichu: Không có con đẻ; có con gái riêng của vợ là chị Phạm Thị Gái (lấy chồng ở xã Đông Hoằng, có 2 con gái Bùi Thị Mỹ, Bùi Thị Chân). ; kt: 16
      Phạm Thị Đông ; gt: nu ; ghichu: Lấy chồng ở Vũ Đông, Vũ Thư (sơ đồ ghi "Bà Đồng")

  @chi 4 | Chi IV – Cụ Phạm Công Bính
  Phạm Công Bính ; gt: nam ; vo: cụ bà (không rõ tên; giỗ 4/5, mộ ngôi số 0 gò Trại Cao) ; gio: 1/6 ; mo: Ngôi số 2, Mả Lạo Nam ; mat: co ; ghichu: Hai cụ sinh 5 người con.
    Phạm Công Rính ; gt: nam ; vo: bà cụ Rính (không rõ tên; giỗ 30/10, mộ ngôi số 12 Trà Lịch) ; gio: 25/2 ; mo: Ngôi số 14, gò Trà Lịch ; mat: co ; ghichu: Con trai cả. Sinh 7 con (4 trai, 3 gái). Bảng ngày giỗ viết "Dính". Con cháu chắt nội hiện có 18 người (năm 2000). ; kt: 17
      Phạm Công Nghiễm ; gt: nam ; vo: bà Nghiễn ; gio: 7/3 ; mo: Ngôi số 10, gò Trà Lịch ; mat: co ; ghichu: Bảng ghi "Nghiễn". 4 người con đều đã chết ở Hải Phòng, không có con cái.
        Phạm Công Hiệu ; gt: nam ; mat: co
        Phạm Công Nguyện ; gt: nam ; mat: co
        Phạm Thị Phiến ; gt: nu ; mat: co
        Phạm Thị Hơn ; gt: nu ; mat: co
      Phạm Công Lực ; gt: nam ; gio: 26/9 ; mo: Ngôi số 13, gò Trà Lịch ; mat: co ; ghichu: Chết ở miền Nam
      Phạm Công Thiếu ; gt: nam ; mat: co ; ghichu: Chết ở miền Nam
      Phạm Thị Nga ; gt: nu ; ghichu: Mẹ cả ông Tường
      Phạm Thị Gầy ; gt: nu ; ghichu: Mẹ ông Hồi, ông Địch
      Phạm Thị Cáy ; gt: nu ; ghichu: Mẹ ông Bùi, ông Tráng
      Phạm Công Lưỡng ; gt: nam ; vo: Phạm Thị Hạt (giỗ 22/1, mộ ngôi số 1 gò Mả Dứa) ; gio: 5/3 ; mo: Ngôi số 9, gò Trà Lịch ; mat: co ; ghichu: Con thứ 6. Sinh 5 con. Bảng ngày giỗ tháng ghi vợ là "Phạm Thị Họt (mẹ ông Thập)". ; kt: 18
        Phạm Công Lũng ; gt: nam ; vo: bà …… (không rõ tên; sau đi xuất giá ở Hoàng Diệu) ; gio: 27/12 ; mo: Nghĩa trang huyện Đông Hưng ; mat: co ; ghichu: Liệt sĩ chống Pháp
          Phạm Thị Hoa ; gt: nu ; ghichu: Lấy chồng ở Thái Nguyên
          Phạm Thị Lý ; gt: nu ; ghichu: Lấy chồng ở Hoàng Diệu
        Phạm Thị Lĩnh ; gt: nu ; ghichu: Vợ ông Phạm Văn Phường đội 8
        Phạm Thị Thò ; gt: nu ; gio: 14/4 ; mo: Gò Trà Lịch (ngôi 7 hoặc 8) ; mat: co ; ghichu: Chết khi còn bé ; kt: 19
        Phạm Thị Thè ; gt: nu ; gio: 13/3 ; mo: Gò Trà Lịch (ngôi 7 hoặc 8) ; mat: co ; ghichu: Chết khi còn bé ; kt: 19
        Phạm Công Thập ; gt: nam ; vo: Bùi Thị Hợp ; ghichu: Trưởng chi (năm 2000, 73 tuổi). Cháu đích tôn cụ Rính. Sinh 8 con (4 trai, 4 gái).
          Phạm Công Thiên ; gt: nam ; vo: Trần Thị Xuân ; ghichu: Con cả
            Phạm Hồng Hải ; gt: nam ; vo: Đỗ Thị Khuyên ; ghichu: Trưởng chi 4, Phó chủ tịch Hội đồng gia tộc (2020). Gia đình ở Hà Nội.
              Phạm Hồng Ngọc ; gt: nam
              Phạm Hồng Phúc ; gt: nam
            Phạm Công Hoan ; gt: nam ; vo: Nguyễn Thị Lành ; ghichu: Gia đình ở TP Thái Bình
              Phạm Thanh Trúc ; gt: nu ; kt: 20
              Phạm Gia Hân ; gt: nu ; kt: 20
          Phạm Thị Thơi ; gt: nu ; mo: Mả Lạo Bắc ; mat: co ; ghichu: Ốm mất năm 1999
          Phạm Thị Thảnh ; gt: nu ; ghichu: Lấy chồng là Phạm Đắc Minh đội 8
          Phạm Công Trường ; gt: nam ; vo: Phạm Thị Thu
            Phạm Công Sơn ; gt: nam
          Phạm Thị Hướng ; gt: nu
          Phạm Công Trướng ; gt: nam ; vo: Phạm Thị Bẩy
            Phạm Công Bình ; gt: nam
            Phạm Công Phượng ; gt: nam ; kt: 20
          Phạm Công Thuận ; gt: nam ; vo: Phạm Thị Nhung
            Phạm Công Thái ; gt: nam
            Phạm Thị Thanh ; gt: nu
          Phạm Thị Thuận ; gt: nu ; ghichu: Lấy chồng ở Vũ Thư
    Phạm Công Gừng ; gt: nam ; mat: co ; ghichu: Chết khi còn bé
    Phạm Công Nghệ ; gt: nam ; mat: co ; ghichu: Chết khi còn bé
    Phạm Công Oanh ; gt: nam ; vo: Bà cả: Phạm Thị Đỗi (giỗ 15/6, mộ ngôi số 3 Mả Dứa); bà hai: Phạm Thị Tùy (giỗ 12/5, mộ ngôi số 5 Mả Lạo Bắc) ; gio: 6/1 ; mo: Ngôi số 5, Mả Lạo Nam ; mat: co ; ghichu: Sinh 13 người con (bà cả 5, bà hai 8). Con cháu chắt còn sống 56 người (năm 2000). Chắt đích tôn: Phạm Công Lý. ; kt: 21
      Phạm Công Lung ; gt: nam ; vo: Phạm Thị Bé (giỗ 15/7, mộ ngôi số 2 Mả Dứa) ; gio: 1/10 ; mo: Ngôi số 7, Mả Dứa ; mat: co ; ghichu: Con cả cụ Oanh (bà cả) ; kt: 22
        Phạm Công Lừng ; gt: nam ; vo: Phạm Thị Bún (giỗ 2/12) ; gio: 19/1 ; mo: Ngôi số 6+7 Mả Dứa (2 vợ chồng) ; mat: co ; ghichu: Phần liệt kê con cụ Lung viết "Lùng". Sinh 7 con (3 trai, 4 gái). ; kt: 22
          Phạm Công Lý ; gt: nam ; vo: Vũ Thị Thanh ; ghichu: Con cả. Chắt đích tôn cụ Oanh.
            Phạm Công Trực ; gt: nam ; vo: Phạm Thị Hồng Lụa
              Phạm Thị Thùy Trang ; gt: nu
              Phạm Thị Thúy Trinh ; gt: nu ; ghichu: Bảng bổ sung ghi "Thùy Trinh" ; kt: 20
            Phạm Công Chính ; gt: nam ; vo: Nguyễn Thị Thu Ngọc
              Phạm Nguyễn Minh Anh ; gt: nam
              Phạm Công Thành ; gt: nam
            Phạm Công Nghĩa ; gt: nam ; vo: Hà Thị Thu Lành
              Phạm Hà Công Minh ; gt: nam
              Phạm Hà Mỹ An ; gt: nu
          Phạm Thị Ý ; gt: nu ; ghichu: Đã lấy chồng
          Phạm Thị Thơ ; gt: nu ; ghichu: Đã lấy chồng
          Phạm Thị Huế ; gt: nu ; ghichu: Đã lấy chồng
          Phạm Thị Mai ; gt: nu ; ghichu: Đi tu tại chùa huyện Vũ Thư
          Phạm Công Nhị ; gt: nam ; vo: Phạm Thị Hải ; ghichu: Phụ trách khuyến học, khuyến tài (2020)
            Phạm Thị Thủy ; gt: nu
            Phạm Thị Thảo ; gt: nu
            Phạm Công Hiến ; gt: nam
          Phạm Công Tam ; gt: nam ; vo: Phạm Thị Hiền
            Phạm Thị Dung ; gt: nu
            Phạm Thị Hằng ; gt: nu
            Phạm Thị Phương ; gt: nu
        Phạm Công Vang ; gt: nam ; vo: Bà cả: Phí Thị Rậu (giỗ 9/4, mộ ngôi số 2 Mả Lạo Giữa); bà kế: Khổng Thị Huyên ; gio: 1/4 ; mo: Ngôi số 3, Mả Lạo Giữa ; mat: co ; ghichu: 2 vợ, 8 con. ; kt: 23
          Phạm Công Giẩy ; gt: nam ; mat: co ; ghichu: Con bà cả. Chết khi còn bé
          Phạm Thị Mùi ; gt: nu ; ghichu: Con bà cả. Đã lấy chồng
          Phạm Thị Hợi ; gt: nu ; ghichu: Con bà cả. Đã lấy chồng
          Phạm Công Hồng ; gt: nam ; vo: Vũ Thị Lê ; ghichu: Con bà kế
            Phạm Thị Hà ; gt: nu
            Phạm Công Sơn ; gt: nam
          Phạm Thị Quế ; gt: nu ; ghichu: Con bà kế. Đã lấy chồng
          Phạm Thị Huệ ; gt: nu ; mat: co ; ghichu: Con bà kế. Chết khi còn bé
          Phạm Thị Hóa ; gt: nu ; ghichu: Con bà kế. Ở nhà
          Phạm Thị Thu ; gt: nu ; ghichu: Con bà kế. Ở nhà
        Phạm Công Tiễn ; gt: nam ; mat: co ; ghichu: Chết khi còn bé
        Phạm Công Thúc ; gt: nam ; mat: co ; ghichu: Chết khi còn bé
      Phạm Công Tần ; gt: nam ; ghichu: Con bà cả. Đi Sài Gòn từ bé, nay không rõ
      Phạm Thị Nhớn ; gt: nu ; ghichu: Con bà cả. Vợ ông Đậu
      Phạm Thị Cháu ; gt: nu ; ghichu: Con bà cả. Mẹ bà Lãn và bà Lân
      Phạm Thị Ổn ; gt: nu ; ghichu: Con bà cả. Mẹ ông Huấn
      Phạm Công Tu ; gt: nam ; vo: Vũ Thị …… (con cụ Phó Nhượng; giỗ 4/5, mộ ngôi số 5 Trà Lịch) ; gio: 15/4 ; mo: Ngôi số 4, Trà Lịch ; mat: co ; ghichu: Con bà hai. Có 1 con trai cho nhà cứu bần năm đói 1945, nay không rõ tin tức (không ghi tên).
        Phạm Thị Hạt ; gt: nu ; mo: Ngôi số 6, Trà Lịch ; mat: co ; ghichu: Chết khi còn nhỏ
      Phạm Công Tề ; gt: nam ; vo: Bùi Thị Lạng (giỗ 15/1, mộ thất lạc) ; gio: 25/4 ; mo: Ngôi số 6, Trà Lịch ; mat: co ; ghichu: Con bà hai. Được ăn tông tử cho cụ Phạm Công Tín (dòng cụ Phạm Công Danh). Cả gia đình chết hết năm 1945. ; kt: 24
        Phạm Công Tễ ; gt: nam ; mat: co
        Phạm Công Tề ; gt: nam ; mat: co ; ghichu: Trùng tên với cha ; kt: 24
        Phạm Thị Nhỡ ; gt: nu ; mat: co
        Phạm Thị Sẹo ; gt: nu ; mat: co
        Phạm Thị Rùa ; gt: nu ; ghichu: Lấy chồng là ông Lương ở Nam Hà ; kt: 24
      Phạm Công Sô ; gt: nam ; ghichu: Con bà hai. Đi Sài Gòn từ 1945, nay không rõ tin tức
      Phạm Công Sa ; gt: nam ; vo: Vũ Thị Chính (giỗ 22/11, mộ ngôi số 4 Trà Lịch) ; gio: 28/12 ; mo: Ngôi số 1, gò Trà Lịch ; mat: co ; ghichu: Con bà hai. Sinh 7 con (3 trai, 4 gái).
        Phạm Công Mên ; gt: nam ; sinh: 1941 ; vo: Hà Thị Nhiễu (sinh 1940) ; ghichu: Con cả. Người viết và in ấn gia phả. Gia đình ở phường Thành Công, Ba Đình, Hà Nội. ; kt: 25
          Phạm Thị Ngọc Lan ; gt: nu ; sinh: 1967 ; ghichu: Đã lấy chồng
          Phạm Minh Tuấn ; gt: nam ; sinh: 1968 ; vo: Phạm Thị Kim Dung (sinh 1975) ; ghichu: Phần giải thích ghi "Phạm Công Tuấn", vợ "Phạm Thị Dung" ; kt: 26
            Phạm Minh Sơn ; gt: nam ; sinh: 1999 ; ghichu: Phần giải thích ghi "Phạm Công Sơn" ; kt: 26
            Phạm Quang Minh ; gt: nam ; sinh: 2001
          Phạm Thị Thu Hương ; gt: nu ; sinh: 1970 ; ghichu: Đã lấy chồng
          Phạm Hùng Thắng ; gt: nam ; sinh: 1972 ; vo: Nguyễn Thị Thu Giang (sinh 1974) ; ghichu: Phần giải thích ghi "Phạm Công Thắng" ; kt: 26
            Phạm Quỳnh Trang ; gt: nu ; sinh: 2001
            Phạm Hoàng Duy ; gt: nam ; sinh: 2005
        Phạm Công Hảo ; gt: nam ; vo: Phạm Thị Mùi ; ghichu: Gia đình hiến 60m² đất xây nhà thờ họ. Bà Mùi là thành viên Hội đồng gia tộc, quản lý nhà thờ.
          Phạm Thị Hưng ; gt: nu
          Phạm Thị Hái ; gt: nu ; ghichu: Đã lấy chồng
          Phạm Thị Hoàn ; gt: nu
          Phạm Công Huy ; gt: nam ; vo: Hà Thị Thanh Lam
            Phạm Công Duy Nam ; gt: nam
            Phạm Công Hải Nam ; gt: nam
        Phạm Thị Mến ; gt: nu ; ghichu: Lấy chồng là Phạm Văn Hô
        Phạm Thị Miến ; gt: nu ; ghichu: Lấy chồng là Phạm Văn Lưu
        Phạm Thị Xuân ; gt: nu ; ghichu: Lấy chồng là Hà Văn Long
        Phạm Thị Tẽo ; gt: nu ; gio: 19/9 (năm 1962) ; mo: Ngôi số 3, Trà Lịch ; mat: co ; ghichu: Chết khi còn bé ; kt: 27
        Phạm Công Cao ; gt: nam ; gio: 9/4 ; mo: Ngôi số 5, gò Trà Lịch ; mat: co ; ghichu: Chết khi còn nhỏ
      Phạm Công Rụy ; gt: nam ; vo: Phạm Thị Tý (giỗ 7/8, mộ ngôi số 2 gò Trà Lịch) ; gio: 24/12 ; mo: Ngôi số 4, Mả Dứa ; mat: co ; ghichu: Con thứ 5 cụ Oanh (bà hai). Sinh 5 con.
        Phạm Công Khiếu ; gt: nam ; mat: co ; ghichu: Chết khi còn bé
        Phạm Công Trách ; gt: nam ; mat: co ; ghichu: Chết khi còn bé
        Phạm Thị Ruy ; gt: nu ; mat: co ; ghichu: Chết khi còn bé
        Phạm Thị Đào ; gt: nu ; ghichu: Con thứ 4. Lấy chồng là Phạm Bình Vinh đội 8
        Phạm Công Thạch ; gt: nam ; vo: Phạm Thị Ry (phần 2021 ghi "Ri") ; ghichu: Con út
          Phạm Công Thanh ; gt: nam ; vo: Vũ Thị Huyền
            Phạm Công Minh ; gt: nam
            Phạm Công Thế Anh ; gt: nam
          Phạm Thị Thúy ; gt: nu ; ghichu: Đã lấy chồng
          Phạm Công Thuấn ; gt: nam ; vo: Phạm Thị Quyên
            Phạm Công Nhật Long ; gt: nam
            Phạm Ngọc Thảo Vy ; gt: nu
      Phạm Công Xuyết ; gt: nam ; vo: Vũ Thị Thân ; gio: 23/10 ; mo: Ngôi số 3 ; mat: co ; ghichu: Con trai thứ 6 cụ Oanh (bà hai). Năm 1972 sưu tầm, viết khái quát gia phả. ; kt: 28
        Phạm Công Chuyết ; gt: nam ; vo: Đặng Thị Thoa ; ghichu: Con cả. Thư ký các cuộc họp họ.
          Phạm Thị Vân ; gt: nu ; ghichu: Lấy chồng là Phạm Tiến Kiểm đội 3
          Phạm Công Tân ; gt: nam ; vo: Nguyễn Thị Anh
            Phạm Công Quý Lộc ; gt: nam
            Phạm Thảo Lan ; gt: nu ; kt: 29
          Phạm Thị Thủy ; gt: nu
          Phạm Thị Thịnh ; gt: nu ; ghichu: Lấy chồng là Nguyễn Văn Tho ở Hoàng Diệu
          Phạm Thị Thiện ; gt: nu
        Phạm Thị Triết ; gt: nu ; ghichu: Lấy chồng là Vũ Văn Khải, xã Đông Quang, Đông Hưng
        Phạm Công Biết ; gt: nam ; mat: co ; ghichu: Liệt sĩ chống Mỹ, hy sinh ngày 1/10/1972 tại Lào ; kt: 30
        Phạm Công Hoành ; gt: nam ; vo: Khổng Thị Trung
          Phạm Thị Hiếu ; gt: nu
          Phạm Thị Hương ; gt: nu
          Phạm Công Thái ; gt: nam ; vo: Nguyễn Thị Diên
            Phạm Thái Minh ; gt: nam
        Phạm Công Tróc ; gt: nam ; gio: 19/5 ; mat: co
      Phạm Thị Bé ; gt: nu ; ghichu: Con bà hai. Lấy chồng về quê ngoại tỉnh Ninh Bình, nay không rõ tin tức
      Phạm Thị Gái ; gt: nu ; gio: 26/3 ; mo: Mả Dứa ; mat: co ; ghichu: Cô Chi. Con bà hai. "Chết cả nhà". ; kt: 31
    Phạm Công Khiêm ; gt: nam ; mat: co ; ghichu: Chết khi còn bé

  @chi 5 | Chi V – Cụ Phạm Công Phiên
  Phạm Công Phiên ; gt: nam ; mat: co ; ghichu: Toàn bộ ngày giỗ không rõ, các ngôi mộ đều thất lạc. ; kt: 32
    Phạm Công Đán ; gt: nam ; mat: co
      Phạm Công Luân ; gt: nam ; mat: co
        Phạm Thị Giắng ; gt: nu ; ghichu: Vợ ông Phạm Đăng Quyến. Chi không còn con cháu nam nên bà Giắng chịu trách nhiệm thờ cúng và việc họ.

  @chi 6 | Chi VI – Cụ Phạm Công Miền
  Phạm Công Miền ; gt: nam ; vo: cụ bà (không rõ tên; mộ ngôi số 4 Mả Lạo Bắc) ; gio: …… (không rõ) ; mo: Ngôi số 3, Mả Lạo Bắc ; mat: co ; ghichu: Phần tổng hợp viết "Miễn". ; kt: 33
    Phạm Công Cán ; gt: nam ; vo: cụ bà (không rõ tên; mộ ngôi số 9 gò Mả Dứa) ; gio: …… (không rõ) ; mo: Ngôi số 8, Mả Dứa ; mat: co
      Phạm Công Tiên ; gt: nam ; vo: cụ bà (không rõ tên; mộ ngôi số 1 Mả Lạo Nam, phía ngoài) ; gio: …… (không rõ) ; mo: Chết ở nơi khác, không rõ phần mộ ; mat: co ; ghichu: Trong cùng đoạn văn có chỗ viết "Tiến". ; kt: 34
        Phạm Công Kiền ; gt: nam ; vo: Phạm Thị Mít (hiện ở Quảng Ninh) ; gio: 11/1 ; mo: Ngôi số 5, gò Mả Dứa ; mat: co ; ghichu: Con trai cả. Không có con đẻ; nuôi ông Phạm Công Bắc (chi 1, sau trả về chi 1) và anh Phạm Văn Giêng (tức Dương), cháu ngoại.
          Phạm Văn Giêng (Phạm Dương) ; gt: nam ; connuoi: co ; vo: Khổng Thị …… ; ghichu: Con nuôi (cháu ngoại) ông Kiền. Người kế tiếp chi 6.
            Phạm Long ; gt: nam
            Phạm Thành ; gt: nam
        Phạm Công Diệp ; gt: nam
        Phạm Công Kiến ; gt: nam ; mo: Ngôi số 2, Mả Lạo Nam (phía ngoài) ; mat: co

  @chi 7 | Chi VII – Cụ Phạm Thị Đông
  Phạm Thị Đông ; gt: nu ; mat: co ; ghichu: Lấy chồng về chi phái họ Nguyễn Công. Sinh 3 người con: cụ Nguyễn Thị Nhắt (đẻ ra cụ Đắc Chức, Đắc Lự – bố ông La, Đắc Nhận – bố ông Ngân, ông Chứng, ông Cớ; ông Đắc Chức đẻ ra Đắc Phức, Đắc Vậng); cụ Nguyễn Công Biều (đẻ ra cụ Nguyễn Công Lái – bố các ông Nguyễn Nhẽ, Quỳnh, Chiên); cụ Nguyễn Công Lai (đẻ ra cụ Nguyễn Công Vóc …). Nay ông Nguyễn Công Cược theo giỗ tế và việc họ Phạm Công.

  @chi 8 | Chi VIII – Cụ Phạm Thị Hiện
  Phạm Thị Hiện ; gt: nu ; gio: 6/2 ; mo: Ngôi số 1, gò Mả Lạo Bắc ; mat: co ; ghichu: Không lập gia đình. Họ phong là Bà cô tổ, hiệu Niêng Huệ. ; kt: 35

  @chi 9 | Chi IX – Cụ Phạm Thị …… (không rõ tên)
  Phạm Thị …… ; gt: nu ; mat: co ; ghichu: Lấy chồng về chi phái họ … (không rõ). Nay con cháu là các cụ Tào và cụ Thích Bà; con gái cụ Tào là bà Cần ở thị xã Thái Bình.

  @chi 10 | Chi X – Cụ Phạm Thị …… (không rõ tên)
  Phạm Thị …… ; gt: nu ; mat: co ; ghichu: Lấy chồng về chi phái họ Phạm Thiền…… Nay con cháu là chi cháu cụ Miện.

  @chi 11 | Chi XI – Cụ Phạm Thị …… (không rõ tên)
  Phạm Thị …… ; gt: nu ; mat: co ; ghichu: Lấy chồng về thôn Gia Lễ. Nay cháu chắt là dải ông Bát (thôn Gia Lễ).

  @chi 12 | Chi XII – Cụ Phạm Thị …… (không rõ tên)
  Phạm Thị …… ; gt: nu ; mat: co ; ghichu: Lấy chồng về thôn Tống Thỏ. Nay con cháu của cụ là Hấn.

  @chi 13 | Chi XIII – Cụ Phạm Thị …… (không rõ tên)
  Phạm Thị …… ; gt: nu ; mat: co ; ghichu: Lấy chồng về chi phái họ Công. Nay con cháu là Công Lụa, Công Gấm.

Phạm Công Danh ; gt: nam ; mat: co ; ghichu: Em ruột cụ Phạm Công Khánh. Các cụ đã qua đời, không rõ ngày giỗ, mộ đã thất lạc.
  Phạm Công Tín ; gt: nam ; mat: co ; ghichu: Cụ Hàn Tín. Có vợ, không có con. Ông Phạm Công Tề (con cụ Phạm Công Oanh, chi 4) được ăn tông tử.

# ---------------------------------------------------------------
# CÁC CHỖ THIẾU / MÂU THUẪN CẦN KIỂM TRA (số trùng với "kt" ở trên)
!1 Tên cụ tổ viết 2 cách: "Phạm Công Khánh" (phần lớn văn bản) và "Phạm Công Khanh" (phần tổng hợp, nghị quyết 2001). Trang web dùng "Khánh".
!2 Mộ 2 bà vợ cụ Khánh: bảng tổng hợp ghi bà cả mộ số 8 gò Mả Dứa, bà hai mộ số 4 gò Trà Lịch; nhưng sơ đồ mộ ghi bà cả là ngôi số 2 dãy Mả Dứa, bà hai là ngôi số 11 dãy 14 ngôi Trà Lịch.
!3 Chi 1: phần giải thích ghi cụ Nha sinh trực tiếp 7 người con (Tiêm, Cộng, Quảng, Ảm, Chữ, Hán, Tý). Sơ đồ chi 1 và bài văn tế có thêm cụ Phạm Công Đại ở giữa (Nha → Đại → các con). Theo xác nhận của gia đình, trang web xếp theo sơ đồ (có cụ Đại, đời 3).
!4 Chi 1: phần giải thích ghi tên "Tiêm" và "Chữ"; sơ đồ ghi "Thiên" và "Quỹ"; văn tế ghi "Tiểm" và "Qũi".
!5 Ông Phạm Công Bắc: bảng mộ chi 1 ghi "đang sống ở Hải Phòng", nhưng bài văn tế (ghi năm 2011) có "Hiển khảo Phạm Công Húy Bắc chân linh". Chưa rõ ông đã mất chưa và ngày giỗ.
!6 Tên cụ tổ chi 2 viết 3 cách: "Nẩn" (phần giải thích), "Mẩn" (bảng mộ chi 2), "Uẩn" (văn tế).
!7 Chi 2: file ghi cả ông và bà cụ Sóc đều mất ngày 16/5 (có thể trùng nhầm); bảng giỗ không có ngày giỗ bà cụ Sóc.
!8 Vợ cụ Thoại: phần giải thích ghi "Phạm Thị Mên"; bảng mộ và bảng giỗ ghi "Phạm Thị Niên". Ngoài ra câu "Ông cụ Thoại chết ngày 2/5 mộ là ngôi số 7" có lẽ là của bà cụ Thoại.
!9 Tên con trai cụ Thoại viết nhiều cách: "Rẫn", "Rần", "Rân", "Dẫn", "Dần".
!10 Con ông Phạm Công Nhụ: phần giải thích ghi 9 con nhưng liệt kê trùng ("Phạm Thị Thái", "Phạm Công Bình" mỗi tên 2 lần) và thiếu ông Sử. Sơ đồ ghi đủ 9: Du, Thời, Thái, Bình, Hạ, Đông, Sử, Thuần, "Thị The". Bản nháp theo sơ đồ cho tên "Phạm Thị The" – cần xác nhận tên đúng.
!11 Phần bổ sung 2021: bảng chi 2 ghi "Phạm Hải Nam – Phạm Công An Khôi" (tức An Khôi là con Hải Nam), nhưng mục "Gia đình ông Phạm Công Huy" ghi An Khôi là con ông Huy (vợ Nguyễn Thị Thương). Bản nháp theo mục gia đình.
!12 Vợ ông Phạm Công Sử: "Vũ Thị Thơ" (phần giải thích) hay "Đỗ Thị Thơ" (phần 2021). Con trai: "Thắng" hay "Thăng".
!13 Ngày giỗ cụ Kẽm ông: phần giải thích và bảng mộ ghi 4/4; bảng giỗ theo tháng vừa ghi "Ông Cụ Kém 4-4" vừa ghi "Cụ Phạm Công Kẽm 21-5" (21/5 là giỗ bà cụ Kẽm).
!14 Chi 2: ông Phạm Công Linh, ông Phạm Công Long (phần bổ sung 2021) và "Phạm Công Lợi" (sơ đồ) không ghi là con ai.
!15 Chi 3: hai người con gái cụ Ngọc không ghi tên (để "Phạm Thị……."). Vợ ông San và vợ ông Nhiễm cũng không ghi tên.
!16 Mộ ông Nhiễm: bảng chi 3 ghi ngôi số 11 Mả Lạo Nam; sơ đồ ghi ngôi số 11 dãy 11 ngôi gò Mả Lạo Giữa. Sơ đồ chi 3 còn có tên "Phạm Công Thức" không thấy trong phần giải thích.
!17 Tên cụ "Rính" (phần giải thích) / "Dính" (bảng giỗ, sơ đồ mộ). Con cụ là "Nghiễm" hay "Nghiễn" (viết cả hai).
!18 Vợ cụ Lưỡng: "Phạm Thị Hạt" (phần giải thích, bảng mộ) hay "Phạm Thị Họt" (bảng giỗ). Sơ đồ mộ lẻ Mả Dứa ghi "Bà cụ Trưởng Lưỡng".
!19 Ngày giỗ hai bà Thò, Thè bị đảo: phần giải thích ghi Thò 14/4, Thè 13/3; bảng giỗ theo tháng ghi Thò 13/3, Thè 14/4. Số mộ 7, 8 cũng ghi khác nhau giữa các bảng. Bảng mộ chi cụ Rính còn có dòng "Phạm Thị Thơm" không có thông tin nào khác.
!20 Một số con cháu ghi giới tính không khớp số lượng: ông Hoan "sinh 2 người con" (Thanh Trúc, Gia Hân – không ghi trai/gái); ông Trướng sinh "Phạm Công Bình và Phạm Công Phượng" (không ghi trai/gái); con ông Trực ghi "Thúy Trinh" (mục gia đình) và "Thùy Trinh" (bảng 2021). Giới tính trong bản nháp chỉ suy từ tên đệm "Thị/Công" khi file không ghi – cần xác nhận.
!21 Vợ cả cụ Oanh: tên "Phạm Thị Đỗi" chỉ có trong sơ đồ mộ Mả Dứa; văn tế ghi "Đời". Bà hai: "Tùy" (phần giải thích) / "Tùng" (bảng giỗ).
!22 Con cả cụ Lung viết "Lùng" ở chỗ liệt kê, "Lừng" ở chỗ khác. Mộ ông Lung: phần giải thích ghi ngôi số 7 Mả Dứa, sơ đồ dãy mộ Mả Dứa ghi ngôi số 1; vợ ông Lung ghi "bà Lụng", mộ số 2 (phần giải thích) / số 4 (sơ đồ).
!23 Vợ cả ông Vang: "Phí Thị Rậu" (phần giải thích) / "Phạm Thị Dân" (sơ đồ mộ).
!24 Gia đình ông Tề: con trai cũng tên "Phạm Công Tề" (trùng tên cha); file ghi "cả gia đình chết hết năm 1945" nhưng lại ghi con gái Rùa lấy chồng ông Lương ở Nam Hà. Sơ đồ mộ ghi các con "Dùy Tỳ, Dùy Nhỡ, Dùa Sẹo"; văn tế ghi "Rùa, Rùa nhỡ, Rùa bé". Bà Tề: "Bùi Thị Lạng" / "Bùi Thị Lang"; bảng mộ cụ Oanh có dòng "Bà Rễ 15/1" có lẽ là bà Tề.
!25 Tuổi ông Mên: nghị quyết năm 2000 ghi 58 tuổi, phần gia đình ghi sinh năm 1941.
!26 Gia đình ông Mên: phần giải thích (năm 2000) ghi "Phạm Công Tuấn", vợ "Phạm Thị Dung", con "Phạm Công Sơn"; "Phạm Công Thắng", vợ "Nguyễn Thu Giang". Phần bổ sung ghi "Phạm Minh Tuấn", "Phạm Thị Kim Dung", "Phạm Minh Sơn", "Phạm Hùng Thắng", "Nguyễn Thị Thu Giang". Bản nháp dùng tên trong phần bổ sung (có năm sinh).
!27 Phạm Thị Tẽo: bảng giỗ ghi "19-9-1962"; sơ đồ mộ Trà Lịch ghi "Chị Phạm Thị Tẽo" ngôi số 3, bảng mộ cụ Oanh ghi "Chị Thỏ, giỗ 22/9, ngôi số 3" – có thể là cùng một người.
!28 Ông Xuyết: ngày giỗ 23/10 (phần giải thích, bảng tháng) hay 23/12 (bảng mộ chi cụ Oanh). Mộ: "ngôi số 3 gồ mả Lạo" (phần giải thích) hay ngôi số 3 Mả Dứa (bảng mộ, sơ đồ mộ lẻ).
!29 Con ông Phạm Công Tân: mục gia đình ghi "Phạm Công Quý Lộc, Phạm Thảo Lan"; bảng bổ sung 2021 ghi "Phạm Hồng Ngọc, Phạm Công Qúy Lộc".
!30 Liệt sĩ Phạm Công Biết: hy sinh 1/10/1972 (dương lịch?), bảng giỗ tháng 10 ghi 1-10; bảng mộ chi cụ Oanh ghi giỗ 19/5; bảng tháng 11 có dòng "Phạm Công Biết" để trống.
!31 Bà Phạm Thị Gái (cô Chi): mộ "số 2 mả Dứa" (phần giải thích), "số 1 Mả Dứa" và tên "Bà Gáo" (bảng mộ), sơ đồ mộ lẻ ghi ngôi số 2.
!32 QUAN TRỌNG – Chi 5: mục "CHI V" ghi Phiên → Đán → Luân → bà Giắng. Nhưng mục kế tiếp "CHI THỨ ......" (và sơ đồ) lại ghi: cụ Phạm Công Phan sinh 4 người con, cụ cả là Phạm Công Phiên (Phiên sinh 5 con: bà Sản, bà Thống, bà Miên/Miện, bà Nhoản, ông Trấn), cụ bà Phó Chánh (sinh bà Thỏ), …, cụ thứ tư Phạm Công Luân (sinh bà Giắng). Sơ đồ còn có "Phạm Thị Chính", "Phạm Thị Lan", "Cụ Tiến Ru", "Ông Vấn". Văn tế không có Phiên ở hàng Cao Tổ mà có "Phan" ở hàng Tằng Tổ. Hai phiên bản không khớp nhau; bản nháp đang theo mục "CHI V".
!33 Cụ tổ chi 6: "Miền" (phần giải thích) / "Miễn" (phần tổng hợp). Mộ cụ ông, cụ bà: Mả Lạo Bắc số 3, 4 (phần giải thích, sơ đồ) hay Mả Lạo Nam số 3, 4 (bảng mộ chi 6).
!34 Chi 6: "Phạm Công Tiên" / "Tiến". Bảng mộ chi 6 ghi "Bà cụ Trểu" ngôi số 1 Mả Lạo Nam, sơ đồ ghi ngôi đó là "Bà vợ ông Phạm Công Tiên". Chi 6 ghi "có 8 người, 4 trai 4 gái" nhưng file chỉ kể tên được ít hơn.
!35 Hiệu bà cô tổ: "Niêng Huệ", "Niêng Huê", "Niêng Huế", "Núy Huệ" (văn tế). Bảng tổng hợp ghi "Bà Cổ Tô (Niêng Huê)".
!36 Số đời: tài liệu năm 2000 ghi "7 đời"; sau phần bổ sung 2021 một số nhánh (chi 2, chi 4) đã có người ở đời thứ 8 (tính cụ Khánh là đời 1). Văn bản cuối ghi "91 chân linh của 6 đời".
!37 Phần quy chế ghi "8 phái, 5 chi" và "Hơn 400 năm", khác với phần đầu ("13 chi", "khoảng 150–200 năm").
!38 Đổi ngày âm – dương trong file chưa khớp: nghị quyết họp họ ghi "25/7 năm Tân Tỵ, tức ngày 20/8/2001" nhưng 20/8/2001 là ngày 2/7 âm lịch (25/7 Tân Tỵ là 12/9/2001); biên bản bàn giao ghi "25/7 Canh Tý, tức 28/8/2020" nhưng 28/8/2020 là ngày 10/7 âm lịch (25/7 Canh Tý là 12/9/2020). Ngày "30/2 Canh Thìn, tức 4/4/2000" thì khớp.
`;
