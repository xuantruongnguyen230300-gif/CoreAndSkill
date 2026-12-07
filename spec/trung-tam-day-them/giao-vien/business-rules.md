---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Menu Giáo viên — luật nghiệp vụ

> 📐 **ĐÍCH ĐẾN — CHƯA THI CÔNG.** Tiền tố mã `GV-`. Tổng quan, luật chung `CH-`, câu hỏi mở: [`../README.md`](../README.md). Sơ đồ quan hệ: [`../erd.md`](../erd.md). Mọi mục đã chốt (người dùng 20/11/2026, hoặc duyệt đề xuất mặc định 21/11/2026 — nhãn `Q-nn` chỉ nguồn quyết định, xem [`../README.md`](../README.md) §8); `⏳ Q-nn` là phần còn mở.

| | |
| --- | --- |
| **Phân loại** | Module (menu của dự án `trung-tam-day-them`) |
| **Ngày** | 2026-11-20 · sửa 2026-11-23 (xem chi tiết, nhập tệp) |
| **Trạng thái** | Đã chốt, chưa thi công — câu hỏi nghiệp vụ của menu đã duyệt 21/11/2026 (README §8); phần 23/11/2026 (xem chi tiết, nhập tệp) đã chốt, chi tiết đã duyệt (Q-45…Q-52, README §8 mục H) |

## 1. Bối cảnh và phạm vi

Quản trị cần danh sách giáo viên để gán vào lớp. Giáo viên có đăng nhập hệ thống hay không: bản đầu là **không**, chỉ chừa cột liên kết (chốt 21/11/2026, Q-01).

**Có:** danh sách, thêm, sửa, xoá giáo viên; **xem chi tiết** (GV-US-02); **nhập hàng loạt từ tệp Excel** (GV-US-03); họ tên, SĐT, môn dạy, trạng thái.

**KHÔNG:** lương, hợp đồng · tài khoản đăng nhập của giáo viên (📐, Q-01) · lịch dạy tổng hợp (xem Lớp học) — cũng **không** hiện lớp đang dạy trong hộp chi tiết · điểm danh theo giáo viên (menu Điểm danh) · nhập tệp để **cập nhật** hay xoá giáo viên có sẵn (CH-BR-09) · **xuất** danh sách giáo viên ra tệp (không có).

## 2. User Story

### GV-US-01 — Quản lý giáo viên

> Là quản trị, tôi muốn lập danh sách giáo viên (họ tên, SĐT, môn dạy, trạng thái), để gán giáo viên cho lớp.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| GV-AC-01.1 (Q-03) | Đã có môn `Toán`, `Lý` | Thêm giáo viên `Trần Văn Bình`, SĐT `0987654321`, môn dạy `Toán` và `Lý` | CH-TB-01; danh sách hiện giáo viên kèm hai môn |
| GV-AC-01.2 | Form Thêm giáo viên | Để trống Họ tên, Lưu | Không lưu; CH-TB-04 ở ô Họ tên |
| GV-AC-01.3 (Q-18) | Giáo viên `Trần Văn Bình` đang dạy lớp `Toán 9A` | Đổi trạng thái thành `Đã nghỉ` | Lưu được; ô chọn giáo viên khi tạo lớp **mới** không còn thấy ông; lớp `Toán 9A` vẫn hiện tên ông |
| GV-AC-01.4 (Q-15) | Giáo viên đang được gán cho một lớp | Xoá | Không xoá; CH-TB-06 nêu lớp đang dùng |
| GV-AC-01.5 | Danh sách giáo viên | Gõ `tran van binh` | Hiện `Trần Văn Bình` |
| GV-AC-01.6 | Chưa có giáo viên nào | Mở màn | CH-TB-09 có nút Thêm khi có quyền; tìm không ra thì CH-TB-10 |
| GV-AC-01.7 | Tài khoản chỉ có `trung-tam.teachers.read` | Mở màn | Xem, tìm được; **không** có Thêm, Sửa, Xoá |

### GV-US-02 — Xem chi tiết giáo viên

> Là quản trị, tôi muốn mở một giáo viên ra xem đầy đủ mà không sợ sửa nhầm, để biết nhanh giáo viên đó dạy môn nào và còn đang dạy không.

Luật chung và AC của mọi menu: [`../README.md`](../README.md) CH-US-02 (CH-AC-02.1…02.10, CH-BR-06…08). Dưới đây là phần riêng của Giáo viên.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| GV-AC-02.1 | `Trần Văn Bình`, SĐT `0987654321`, môn dạy `Toán` và `Lý`, ghi chú `Dạy buổi tối`, trạng thái `Đang dạy` | Bấm icon xem của ông | Hộp chỉ đọc hiện đủ: Họ tên `Trần Văn Bình`, SĐT `0987654321`, Môn dạy `Toán`, `Lý`, Ghi chú `Dạy buổi tối`, Trạng thái `Đang dạy` (nhãn tiếng Việt, không `active`) |
| GV-AC-02.2 | Giáo viên dạy môn `Toán`; môn đó vừa được sửa tên thành `Toán nâng cao` | Bấm icon xem của giáo viên | Môn dạy hiện `Toán nâng cao` (MH-BR-02) |
| GV-AC-02.3 | Giáo viên không có môn dạy nào | Bấm icon xem | Ô Môn dạy trống (CH-AC-02.7); không báo lỗi |
| GV-AC-02.4 | Tài khoản có `trung-tam.teachers.read`, **không** có `trung-tam.subjects.read` | Bấm icon xem của giáo viên có môn dạy | Vẫn thấy tên các môn dạy, như cột Môn dạy của lưới; không có nút Sửa nếu thiếu `update` |

### GV-US-03 — Nhập giáo viên từ tệp Excel

> Là quản trị, tôi muốn nhập danh sách giáo viên cùng môn dạy từ một tệp Excel, để không phải gõ và chọn môn từng người.

Luồng, thông báo, tệp dòng lỗi, giới hạn, quyền: [`../README.md`](../README.md) CH-US-03 (CH-AC-03.1…03.15, CH-BR-09…17). Dưới đây là phần riêng của Giáo viên.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| GV-AC-03.1 (Q-48) | Hộp nhập Giáo viên | Tải tệp mẫu | Dòng tiêu đề có đúng bốn cột: `Họ tên`, `SĐT`, `Môn dạy`, `Ghi chú`; **không** có cột `Trạng thái`. Tên tệp `giao-vien-mau-nhap.xlsx` |
| GV-AC-03.2 (Q-48) | Đã có môn `Toán`, `Lý` (mỗi tên đúng một môn) | Nhập tệp một dòng: Họ tên `Trần Văn Bình`, SĐT `0987654321`, Môn dạy `Toán, Lý` | Thêm được; `Trần Văn Bình` hiện với hai môn `Toán`, `Lý` và trạng thái `Đang dạy` |
| GV-AC-03.3 | Đã có môn `Toán`, **chưa có** môn `Hoá` | Nhập dòng có Môn dạy `Hoá` | Dòng lỗi, **không** thêm giáo viên; cột Lỗi nêu tên môn `Hoá` không tồn tại (GV-TB-01) |
| GV-AC-03.4 | Đã có môn `Toán` | Nhập dòng có Môn dạy `Toán, Hoá` (Hoá chưa có) | Cả dòng là dòng lỗi: giáo viên **không** được thêm, kể cả với riêng môn `Toán` |
| GV-AC-03.5 | Có **hai** môn cùng tên `Toán` (tên môn được trùng — Q-16) | Nhập dòng có Môn dạy `Toán` | Dòng lỗi, **không** thêm; cột Lỗi nêu tên môn `Toán` trùng nên không xác định được môn nào (GV-TB-02); hệ thống **không** tự chọn một trong hai |
| GV-AC-03.6 | Một môn `Sử` đã bị xoá, không còn môn nào tên `Sử` | Nhập dòng có Môn dạy `Sử` | Dòng lỗi như môn không tồn tại (GV-TB-01) |
| GV-AC-03.7 | Ô Môn dạy để trống | Nhập | Thêm được, giáo viên không có môn dạy (GV-BR-01) |
| GV-AC-03.8 (Q-47) | Đã có môn `Toán`, `Lý` | Nhập ba dòng có Môn dạy: `toán` · `Toán,   Lý` (khoảng trắng thừa) · `Toán, toán` | Dòng 1 thêm được với môn `Toán`; dòng 2 thêm được với `Toán`, `Lý`; dòng 3 là dòng lỗi (một môn ghi hai lần, GV-TB-03) |
| GV-AC-03.9 | Tệp có dòng Họ tên để trống | Nhập | Dòng lỗi, cột Lỗi nêu `Họ tên` bắt buộc (CH-TB-04) |
| GV-AC-03.10 (Q-46) | Đã có `Trần Văn Bình`, SĐT `0987654321` | Nhập dòng `Trần Văn Bình`, SĐT `0987654321`; và dòng `Trần Văn Bình`, SĐT `0911111111` | Dòng thứ nhất là dòng lỗi CH-TB-16; dòng thứ hai thêm được. Giáo viên có sẵn **không đổi** (kể cả môn dạy) |
| GV-AC-03.11 | Tài khoản có `trung-tam.teachers.create` nhưng không có `trung-tam.teachers.import` | Nhìn thanh công cụ | **Không** có nút Nhập (CH-AC-03.2) |
| GV-AC-03.12 (Q-50) | Tài khoản có `teachers.import` và `teachers.create`, **không** có `subjects.read` | Nhập tệp có cột Môn dạy là tên một môn đang có | Nhập được, giáo viên được gán môn đó |

**Ca biên:** tên môn chứa dấu phẩy (không nhập được qua tệp — Q-47); giáo viên và môn cùng nằm trong một tệp **không** thể: môn phải có sẵn trước khi nhập giáo viên (nhập Môn học trước, hoặc thêm môn ở màn Môn học).

## 3. Business Rule

| # | Luật | Vi phạm thì sao | Căn cứ |
| --- | --- | --- | --- |
| GV-BR-01 | **Họ tên bắt buộc**; SĐT, môn dạy, ghi chú không bắt buộc | CH-TB-04 | Chốt 21/11/2026 (Q-18) |
| GV-BR-02 | Trạng thái giáo viên: **Đang dạy** / **Đã nghỉ**. Giáo viên `Đã nghỉ` không được chọn cho lớp **mới**; vẫn hiện ở lớp cũ (menu Lớp học áp luật này) | — | Chốt 21/11/2026 (Q-18) |
| GV-BR-03 | Một giáo viên dạy **nhiều** môn (chọn từ danh mục môn học); môn dạy chỉ là **thông tin**, không chặn gán giáo viên vào lớp của môn khác | — | Chốt 21/11/2026 (Q-03) |
| GV-BR-04 | Giáo viên đang được gán cho lớp không xoá được (`CH-BR-03`) | CH-TB-06 | Chốt 21/11/2026 (Q-15) |
| GV-BR-05 📐 | Nếu giáo viên có đăng nhập, mỗi giáo viên gắn tối đa một tài khoản và mỗi tài khoản gắn tối đa một giáo viên. Cột liên kết có từ bản đầu, để trống | — | Chốt 21/11/2026 (Q-01) |
| GV-BR-06 (Q-48) | **Cột tệp nhập** của Giáo viên = các trường của form Thêm: `Họ tên` (**bắt buộc**), `SĐT`, `Môn dạy`, `Ghi chú` (không bắt buộc). Trạng thái **không** là cột: giáo viên nhập vào luôn `Đang dạy` (như form Thêm). Mọi luật GV-BR-01 áp cho từng dòng | Thiếu cột `Họ tên`: CH-TB-14. Dòng sai: dòng lỗi | Chốt 23/11/2026 (G-3); chi tiết cột: Q-48 |
| GV-BR-07 (Q-47) | **Cột Môn dạy ghi TÊN môn**, nhiều môn ngăn bằng dấu phẩy. Mỗi tên được tra trong các môn **chưa xoá** của trung tâm: đúng **một** môn → gán cho giáo viên; **không có** môn nào tên đó → lỗi dòng; **từ hai** môn trùng tên (môn được trùng tên — MH-BR-01) → lỗi dòng, **không** tự chọn một môn. Một tên sai làm **cả dòng** lỗi (giáo viên của dòng đó không được thêm). Ô trống → không môn. Cách so tên, môn ghi lặp, tên có dấu phẩy: Q-47 | GV-TB-01, GV-TB-02, GV-TB-03 | Tên không tồn tại, trùng → lỗi dòng: chốt 23/11/2026 (G-3); phần còn lại: Q-47 |
| GV-BR-08 (Q-46) | **Nhận diện dòng trùng khi nhập**: hai giáo viên là một khi giống nhau cả `Họ tên` và `SĐT` (so không phân biệt hoa/thường, bỏ khoảng trắng hai đầu, có phân biệt dấu; ô trống chỉ giống ô trống). Chỉ so với giáo viên chưa xoá và các dòng **đã thêm** trước đó trong cùng tệp. Dòng trùng **không** sửa giáo viên có sẵn (kể cả môn dạy). **Không** áp cho form Thêm (trùng họ tên hợp lệ) | CH-TB-16 | Q-46 (người dùng chốt 23/11/2026; bộ cột suy từ cách nhận diện học sinh ở Q-13) |

## 4. Quyền

| Hành động | Khoá |
| --- | --- |
| Xem (danh sách, tìm, **hộp chi tiết**) | `trung-tam.teachers.read` |
| Thêm | `trung-tam.teachers.create` |
| Sửa (kể cả đổi trạng thái, môn dạy; nút Sửa trong hộp chi tiết) | `trung-tam.teachers.update` |
| Xoá | `trung-tam.teachers.delete` |
| Nhập từ tệp (tải tệp mẫu, nhập) — cần **kèm** `trung-tam.teachers.create` (CH-BR-15, Q-50). **Khoá mới**, chưa có ở danh mục quyền của module | `trung-tam.teachers.import` |

## 5. Dữ liệu

Bảng **`teacher`** và **`teacher_subject`** thuộc menu này. Cột chung và quy ước: [`../erd.md`](../erd.md) §1.

**`teacher` — Giáo viên**

| Cột | Kiểu | Bắt buộc | Ghi chú |
| --- | --- | --- | --- |
| `full_name` | `varchar(200)` | Có | `core.vi_vn` |
| `phone` | `varchar(20)` | Không | |
| `status` | `varchar(20)` | Có | `active` (Đang dạy) · `inactive` (Đã nghỉ); mặc định `active`; `ck_teacher_status`; Q-18 |
| `note` | `varchar(1000)` | Không | |
| `user_id` | `uuid` | Không | 📐 id trần tới `core.app_user`, **không FK**; chừa chỗ cho giáo viên có đăng nhập (Q-01); bản đầu để trống |

**`teacher_subject` — Môn giáo viên dạy** (Q-03)

| Cột | Kiểu | Bắt buộc | Ghi chú |
| --- | --- | --- | --- |
| `teacher_id` | `uuid` FK → `teacher` | Có | |
| `subject_id` | `uuid` FK → `subject` | Có | `subject` thuộc menu Môn học |

**Ràng buộc**

| Ràng buộc | Mục đích | Luật |
| --- | --- | --- |
| Unique `ux_teacher_subject_tenant_pair_active` (`tenant_id`, `teacher_id`, `subject_id`) | Không lặp một môn của một giáo viên | GV-BR-03 |
| Unique `ux_teacher_tenant_user_id_active` (`tenant_id`, `user_id`) `WHERE user_id IS NOT NULL` | Một tài khoản gắn tối đa một giáo viên 📐 | GV-BR-05 |

## 6. Thông báo riêng của menu

Thông báo chung dùng `CH-TB` (README §5). Thông báo riêng của nhập tệp — hiện ở cột **Lỗi** của tệp dòng lỗi (Q-47):

| # | Tình huống | Người dùng cần hiểu điều gì |
| --- | --- | --- |
| GV-TB-01 | Tên môn trong ô Môn dạy không có môn nào (GV-BR-07) | Nêu **tên môn** không tồn tại; gợi ý thêm môn ở màn Môn học trước rồi nhập lại |
| GV-TB-02 | Tên môn trong ô Môn dạy khớp từ hai môn trở lên (GV-BR-07) | Nêu **tên môn** bị trùng nên không xác định được môn nào; gợi ý đổi tên một trong các môn trùng |
| GV-TB-03 (Q-47) | Một môn ghi hai lần trong ô Môn dạy | Nêu tên môn bị ghi lặp |

## 7. Câu hỏi còn mở

Toàn bộ ở [`../README.md`](../README.md) §7 (còn mở); quyết định đã chốt: §8. Liên quan menu này: Q-24 (phần độ dài `varchar` của bảng dữ liệu). Đã duyệt 23/11/2026 (§8 mục H): Q-45 (luồng nhập) · Q-46 (nhận diện dòng trùng) · Q-47 (khớp tên môn) · Q-48 (cột tệp, trạng thái mặc định) · Q-49 (giới hạn tệp) · Q-50 (quyền nhập) · Q-51, Q-52 (hộp chi tiết).
