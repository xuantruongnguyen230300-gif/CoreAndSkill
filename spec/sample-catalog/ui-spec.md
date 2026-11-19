---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# `sample-catalog` / `students` (Danh mục › Học sinh) — nghiệp vụ màn hình

> **Chỉ giữ nghiệp vụ của màn hình** — dữ liệu nào hiện, thao tác nào có, điều kiện nghiệp vụ để hiện. Bố cục, component, trạng thái màn, responsive, câu chữ hiển thị, khoá dịch và đường dẫn của màn nằm ở spec màn dưới [`../../docs/Design/Screens/`](../../docs/Design/Screens/) — `design-expert` viết. Dấu `[Đ]` là mục lấy theo đề xuất, người dùng chưa duyệt riêng (Q-7 ở `business-rules.md`, đổi được sau).

Luật nghiệp vụ ở [`business-rules.md`](business-rules.md); ở đây trỏ mã AC/BR, không viết lại. **Gác bằng sáu khoá `sample-catalog.students.{read,create,update,delete,export,import}`** (§6 của tệp đó, US-15): thiếu khoá thì nút ẩn; thiếu `read` thì không thấy menu và địa chỉ bị chặn. Route: `/sample-catalog/students` (danh sách), `/sample-catalog/students/:id` (chi tiết). Màn chỉ có thông tin của học sinh.

**Mục đích là kiểm component Core.** Spec màn phải có chỗ cho mỗi kiểu dữ liệu/ô sau ít nhất một lần:

| Kiểu | Chỗ xuất hiện |
| --- | --- |
| Ô chữ một dòng | Mã, Họ tên, Số điện thoại, Email, Địa chỉ (form) |
| Ô nhiều dòng | Ghi chú (form) |
| Chọn ngày | Ngày sinh, Ngày nhập học (form) |
| Chọn một trong danh sách có tìm | Lớp (form); Lớp chọn nhiều ở bảng lọc |
| Nhóm nút tròn | Giới tính (form, bảng lọc); *Đã nghỉ/Bảo lưu* khi tắt công tắc |
| Công tắc | *Đang theo học* (form) |
| Ô tích / nhóm ô tích | *Đồng ý nhận thông báo* (form); Khối, Trạng thái (bảng lọc) |
| Nhãn trạng thái | Cột Trạng thái; đầu trang chi tiết |
| Hình đại diện | Cột Họ tên; đầu trang chi tiết |
| Liên kết | Mã học sinh ở danh sách |

Không có: tab, dòng thời gian (chi tiết chỉ còn phần Thông tin — người dùng bỏ Nhật ký sửa, 17/11/2026), ô tải tệp đính kèm học sinh (Core chưa có mã; ô chọn tệp của form nhập M-05 không phải ô tải tệp đính kèm), nhóm phân đoạn lọc nhanh (Q-8 theo đề xuất: không).

---

## 1. Danh sách màn hình

| Mã | Tên | Spec màn |
| --- | --- | --- |
| M-01 | Danh sách học sinh | [`docs/Design/Screens/30-sample-catalog-students.md`](../../docs/Design/Screens/30-sample-catalog-students.md) |
| M-02 | Thêm / Sửa học sinh (hộp thoại hay trang riêng do spec màn chọn) | [`docs/Design/Screens/30-sample-catalog-students.md`](../../docs/Design/Screens/30-sample-catalog-students.md) |
| M-03 | Chi tiết học sinh | [`docs/Design/Screens/30-sample-catalog-students.md`](../../docs/Design/Screens/30-sample-catalog-students.md) |
| M-05 | Form nhập học sinh từ tệp (mở từ nút Nhập), kèm thông báo kết quả và tệp dòng lỗi | [`docs/Design/Screens/30-sample-catalog-students.md`](../../docs/Design/Screens/30-sample-catalog-students.md) |

Cả ba màn M-01, M-02, M-03 chỉ vào được khi có khoá `read` (thiếu thì không thấy menu, địa chỉ bị chặn: AC-15.8, 15.9). M-04 (hộp chọn phụ huynh) đã bỏ cùng phụ huynh; số không dùng lại. Mục menu *Danh mục › Học sinh* (US-13): *Danh mục* là nhóm, *Học sinh* vào M-01; vị trí và biểu tượng do spec màn chọn trong bảng biểu tượng Core.

## 2. `M-01 — Danh sách học sinh`

### 2.1 Mục đích

Tìm, lọc, xem, chọn và thao tác (đơn lẻ hoặc hàng loạt) trên học sinh; xuất tệp `csv`/`xlsx`/`xls`; nhập học sinh từ tệp; đi tới chi tiết hoặc form.

### 2.2 Dữ liệu hiển thị

| Trường | Nguồn | Định dạng | Ghi chú |
| --- | --- | --- | --- |
| Mã học sinh | Học sinh | `HS` + 4 số | **Liên kết** sang M-03 (AC-01.5). Luôn hiện |
| Họ tên | Học sinh | Chữ, kèm hình đại diện chữ cái đầu | Luôn hiện; tên dài không lệch cột khác (AC-01.7) |
| Ngày sinh | Học sinh | `dd/MM/yyyy` | |
| Giới tính | Học sinh | `Nam` / `Nữ` | |
| Lớp | Học sinh | Ví dụ `9A2` | |
| Khối | Suy từ Lớp | `6` … `12` | |
| Trạng thái | Học sinh | Nhãn `Đang học` / `Đã nghỉ` / `Bảo lưu` | Ba nhãn phân biệt được |
| Ngày nhập học | Học sinh | `dd/MM/yyyy` | |
| Số điện thoại | Học sinh | 10 số | **Ẩn mặc định** `[Đ]` |
| Email | Học sinh | Chữ | **Ẩn mặc định** `[Đ]`; trống hiện như chưa có |
| Địa chỉ | Học sinh | Chữ | **Ẩn mặc định** `[Đ]`; trống hiện như chưa có |
| Cột chọn | — | Ô tích theo học sinh | Chọn-tất-cả chỉ chọn trang đang xem (AC-06.3) |
| Tổng, trang, cỡ trang | Kết quả sau tìm/lọc | Cỡ 20/50/100 | AC-01.1, AC-04.8 |

Cột luôn hiện, không tắt được: Mã học sinh, Họ tên (AC-05.2). Cột **không sắp xếp được**: Khối, Ngày nhập học, Số điện thoại, Địa chỉ (AC-04.12).

### 2.3 Hành động

| Hành động | Điều kiện hiện | Kết quả | AC liên quan |
| --- | --- | --- | --- |
| Tìm | Luôn | BR-16; về trang 1 | AC-02.1 … 02.9 |
| Lọc: Lớp, Khối, Trạng thái, Giới tính | Luôn | BR-17; về trang 1; bỏ chọn | AC-03.1 … 03.10 |
| Sắp xếp theo cột | Chỉ ở cột sắp xếp được: Mã, Họ tên, Ngày sinh, Giới tính, Lớp, Trạng thái, Email | BR-18 | AC-04.1 … 04.7, 04.11, 04.12 |
| Đổi cỡ trang, sang trang | Luôn | BR-19 | AC-04.8, 04.9 |
| Cài đặt cột | Luôn | Ẩn/hiện cột | AC-05.1, 05.2 |
| Chế độ xem (lưu, áp, đặt mặc định…) | Luôn | Theo bộ quản lý chế độ xem Core | AC-05.3 … 05.5 |
| Thêm | Có khoá `create` | Mở M-02 chế độ Thêm | AC-08.* |
| Xem chi tiết | Menu dòng; liên kết ở Mã | Mở M-03 | AC-01.5, 10.1 |
| Sửa | Menu dòng; có khoá `update` | Mở M-02 chế độ Sửa | AC-09.* |
| Xoá (một dòng) | Menu dòng; có khoá `delete` | Xác nhận nêu họ tên và mã (TB-05), xoá | AC-10.3 |
| Chọn / bỏ chọn dòng | Luôn; không từ chối dòng thứ 101 | BR-20 | AC-06.* |
| **Xoá** (hàng loạt) | Có khoá `delete`; vô hiệu khi chưa chọn, khi chọn quá 100 (TB-14) hoặc ở phạm vi "tất cả N kết quả" | Xác nhận nêu số lượng (TB-05), xoá | AC-07.1 … 07.3, 07.8, 07.9 |
| **Xuất** / **Xuất N** | Có khoá `export`; nhãn *Xuất N* khi đã chọn N dòng; *Xuất* ở phạm vi "tất cả N kết quả"; **vô hiệu** khi 0 dòng (lý do TB-15) hoặc chọn quá 100 (lý do TB-14) | Hiện lựa chọn ba định dạng `csv`, `xlsx`, `xls`; chọn một thì tải tệp theo BR-24 (cột = trường của form *Thêm*, không Khối; ô công thức bị vô hiệu); TB-18 | AC-12.*, 06.8, 06.9 |
| **Nhập** | Có khoá `import`; nút chỉ có biểu tượng | Mở form nhập M-05; xong form đóng, lưới tải lại, giữ trang | AC-14.1, 14.24, 14.28 |
| Xoá tìm kiếm và bộ lọc | Chỉ khi tìm/lọc không ra kết quả (TB-21) | Về mặc định | AC-02.4 |
| Thêm mới (từ trạng thái rỗng) | Chỉ khi rỗng thật (TB-20) **và** có khoá `create` | Mở M-02 chế độ Thêm | AC-01.10 |

Hàng loạt: chỉ còn *Xoá* (hành động nguy hiểm); *Chuyển nghỉ học* đã gỡ 17/11/2026.

### 2.4 Mặc định của danh sách

| Mặc định | Giá trị | AC/BR |
| --- | --- | --- |
| Sắp xếp | Mã học sinh tăng dần | BR-18, AC-01.1 |
| Cỡ trang | 20 | BR-19 |
| Bộ lọc bật sẵn | Không | AC-01.1 |
| Cột hiện | Mã, Họ tên, Ngày sinh, Giới tính, Lớp, Khối, Trạng thái, Ngày nhập học | AC-01.2 |

### 2.5 Bàn phím và accessibility

- Chưa có yêu cầu riêng của người dùng ngoài chuẩn chung.

## 3. `M-02 — Thêm / Sửa học sinh`

### 3.1 Mục đích

Nhập hoặc chỉnh thông tin một học sinh, đủ kiểu ô nhập, có kiểm hợp lệ.

### 3.2 Dữ liệu hiển thị (các ô của form)

| Trường | Kiểu ô | Bắt buộc | Thêm | Sửa | Luật |
| --- | --- | --- | --- | --- | --- |
| Mã học sinh | Chữ | Có | Nhập được | **Chỉ đọc** | BR-02 |
| Họ tên | Chữ | Có | Nhập được | Nhập được | BR-03 |
| Ngày sinh | Chọn ngày | Có | Trống | Điền sẵn | BR-04 |
| Giới tính | Nhóm nút tròn `Nam`/`Nữ` | Có | Chưa chọn | Điền sẵn | BR-05 |
| Lớp | Chọn trong danh sách có tìm (21 lớp) | Có | Trống | Điền sẵn | BR-06 |
| Khối | Chữ chỉ đọc theo Lớp | — | Trống tới khi chọn lớp | Theo lớp | BR-06 |
| Đang theo học | Công tắc | Có | **Bật** | Theo trạng thái | BR-07 |
| Đã nghỉ / Bảo lưu | Nhóm nút tròn | Có, **chỉ hiện khi tắt công tắc** | Ẩn | Ẩn nếu `Đang học`, điền sẵn nếu khác | BR-07, AC-08.15 |
| Số điện thoại | Chữ | Có | Trống | Điền sẵn | BR-09 |
| Email | Chữ | Không | Trống | Điền sẵn | BR-10 |
| Địa chỉ | Chữ | Không | Trống | Điền sẵn | BR-26 `[Đ]` |
| Ngày nhập học | Chọn ngày | Có | Hôm nay `[Đ]` | Điền sẵn | BR-11 |
| Đồng ý nhận thông báo | Một ô tích | Không | Chưa tích | Điền sẵn | BR-27 `[Đ]` |
| Ghi chú | Nhiều dòng, tối đa 500 ký tự | Không | Trống | Điền sẵn | BR-15 |

### 3.3 Hành động

| Hành động | Điều kiện hiện | Kết quả | AC liên quan |
| --- | --- | --- | --- |
| Lưu | Luôn; **vô hiệu trong lúc đang lưu** | Kiểm hợp lệ → lưu, đóng, TB-01 (Thêm) / TB-02 (Sửa) / TB-19 (Sửa không đổi); không hợp lệ thì không lưu, lỗi cạnh từng ô, con trỏ về ô lỗi đầu | AC-08.2 … 08.22, AC-09.2 … 09.8 |
| Huỷ | Luôn | Chưa đổi thì đóng; đã đổi thì hỏi TB-17 | AC-08.20, 09.9 |
| Bật/tắt *Đang theo học* | Luôn | Hiện/ẩn lựa chọn *Đã nghỉ/Bảo lưu*; bật lại thì bỏ giá trị đã chọn | AC-08.15 |

Lỗi "mã trùng" (TB-07) hiện **ở ô Mã** sau khi bấm Lưu, như lỗi nhận từ máy chủ; ô khác giữ nguyên (AC-08.5).

### 3.4 Bàn phím và accessibility

- Chưa có yêu cầu riêng.

## 4. `M-03 — Chi tiết học sinh`

### 4.1 Mục đích

Xem trọn thông tin của một học sinh; sửa hoặc xoá từ đây.

### 4.2 Dữ liệu hiển thị

| Trường | Nguồn | Định dạng | Ghi chú |
| --- | --- | --- | --- |
| Đầu trang | Học sinh | Hình đại diện, họ tên, mã, nhãn trạng thái | AC-11.1 |
| Phần **Thông tin** | Học sinh | Mã, Họ tên, Ngày sinh, Giới tính, Lớp, Khối, Trạng thái, Số điện thoại, Email, Địa chỉ, Ngày nhập học, Đồng ý nhận thông báo (`Có`/`Không`), Ghi chú (giữ xuống dòng) | Trống hiện như chưa có (AC-11.2, 11.3, 11.6, 11.7) |
| Trạng thái "không tìm thấy" | — | TB-16 + đường về danh sách | AC-11.8 |

### 4.3 Hành động

| Hành động | Điều kiện hiện | Kết quả | AC liên quan |
| --- | --- | --- | --- |
| Quay lại danh sách | Luôn | Về M-01, giữ tìm/lọc/sắp xếp/trang trước đó | AC-11.10 |
| Sửa | Học sinh có tồn tại **và** có khoá `update` | Mở M-02 chế độ Sửa; lưu xong cập nhật không cần tải lại | AC-09.1, 09.10 |
| Xoá | Học sinh có tồn tại **và** có khoá `delete` | Xác nhận TB-05; xong về M-01 | AC-10.5 |

### 4.4 Bàn phím và accessibility

- Chưa có yêu cầu riêng.

## 4a. `M-05 — Form nhập học sinh từ tệp`

### 4a.1 Mục đích

Thêm nhiều học sinh một lần từ tệp `csv`, `xlsx`, `xls`; chỉ thêm mới (BR-28). Nút Nhập (chỉ biểu tượng) mở **form nhập**: ô chọn tệp, nút *Tải tệp mẫu*, [Huỷ] [Nhập]. Không bước kiểm trước, không xem trước (người dùng chốt 17–18/11/2026, BR-32). Phần nhìn thấy gồm: form nhập, lỗi cả tệp dưới ô chọn tệp, thông báo kết quả (toast hay thông báo ở lại có nút), tệp tải về. Hình thức, câu chữ, cỡ form do spec màn quyết.

### 4a.2 Dữ liệu hiển thị

| Dữ liệu | Nguồn | Ghi chú |
| --- | --- | --- |
| Ô chọn tệp; nút *Tải tệp mẫu*; *Huỷ*; *Nhập* (vô hiệu khi chưa chọn tệp; chữ *Đang xử lý*, không "…", khi đang xử lý) | BR-32 | AC-14.1, 14.65, 14.67 |
| Tệp mẫu `hoc-sinh-mau-nhap.xlsx` | BR-33 | AC-14.20 … 14.23, 14.69 |
| Lỗi cả tệp ngay dưới ô chọn tệp (sai đuôi, không đọc được, không dòng dữ liệu, quá 20 MB, quá 50.000 dòng, thiếu/lặp cột); xoá khi chọn tệp khác | TB-24, 25, 26, 32, 33 | AC-14.1a, 14.1b, 14.2, 14.3, 14.4, 14.7, 14.9, 14.19e, 14.66, 14.68; không ghi gì |
| Toast kết quả khi không dòng lỗi: "Đã thêm N" (+ tên cột bị bỏ qua nếu có) | TB-34 | AC-14.49, 14.8 |
| Thông báo ở lại khi có dòng lỗi: "Đã thêm N · M dòng lỗi" + nút *Tải dòng lỗi* (+ tên cột bị bỏ qua nếu có) | TB-35 | AC-14.32, 14.33, 14.51, 14.59 |
| Tệp dòng lỗi: các cột của tệp mẫu + cột `Lỗi`, mọi dòng lỗi (chi tiết: `exports.md` §2.2) | BR-35 | AC-14.53 … 14.63 |

### 4a.3 Hành động

| Hành động | Điều kiện | Kết quả | AC liên quan |
| --- | --- | --- | --- |
| Mở form nhập (nút Nhập) | Có khoá `import` | Mở form; chưa lỗi, chưa chọn tệp | AC-14.1, 14.65 |
| Chọn tệp | Trong form | Xoá lỗi cũ; *Nhập* bấm được | AC-14.66 |
| Nhập | **Vô hiệu** khi chưa chọn tệp; vô hiệu trong lúc đang xử lý | Form vẫn mở, chữ *Đang xử lý*; lỗi cả tệp thì hiện dưới ô chọn tệp, không ghi gì; xong thì form đóng, lưới tải lại, giữ trang | AC-14.67, 14.1a … 14.4, 14.24, 14.28 |
| Huỷ | Trong form | Đóng form, không thêm gì | AC-14.64, 14.68 |
| Tải tệp mẫu | Trong form | Tải `.xlsx` một dòng tiêu đề; form vẫn mở; không thêm học sinh | AC-14.20 … 14.23, 14.69 |
| Tải dòng lỗi | Chỉ khi có dòng lỗi (thông báo ở lại) | Tải tệp dòng lỗi; **không tự tải**, người dùng quyết định | AC-14.52, 14.53 |
| Đóng thông báo ở lại | Thông báo có dòng lỗi | Mất thông báo; không tải gì | AC-14.51, 14.52 |

---

## 5. Câu hỏi còn mở

Không còn câu hỏi chặn thi công. Chờ người dùng: cột chọn dòng khi thiếu cả `delete` lẫn `export` (Q-17, `business-rules.md` §9). Phần nhập, xuất không còn câu hỏi mở (chi tiết tệp dòng lỗi: `exports.md` §2.2); xem `business-rules.md` §9. Q-14 đã đóng (bỏ Nhật ký sửa). Q-7 (địa chỉ, đồng ý nhận thông báo, cột ẩn mặc định) và Q-8 (không có nhóm phân đoạn lọc nhanh) lấy theo đề xuất, người dùng chưa duyệt riêng; xem [`business-rules.md`](business-rules.md) §9.
