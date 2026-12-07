---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Menu Điểm danh — luật nghiệp vụ (buổi học và điểm danh)

> 📐 **ĐÍCH ĐẾN — CHƯA THI CÔNG.** Tiền tố mã `DD-`. Tổng quan, luật chung `CH-`, câu hỏi mở: [`../README.md`](../README.md). Sơ đồ quan hệ: [`../erd.md`](../erd.md). Mọi mục đã chốt (người dùng 20/11/2026, hoặc duyệt đề xuất mặc định 21/11/2026 — nhãn `Q-nn` chỉ nguồn quyết định, xem [`../README.md`](../README.md) §8); `⏳ Q-nn` là phần còn mở.

| | |
| --- | --- |
| **Phân loại** | Module (menu của dự án `trung-tam-day-them`) |
| **Ngày** | 2026-11-20 |
| **Trạng thái** | Đã chốt, chưa thi công — câu hỏi nghiệp vụ của menu đã duyệt 21/11/2026 (README §8) |

## 1. Bối cảnh và phạm vi

Giáo vụ (và giáo viên, nếu có đăng nhập) điểm danh mỗi buổi để biết tỉ lệ đi học. **Vắng chỉ ghi nhận: không trừ tiền, không học bù** (người dùng chốt) — menu này là chủ của luật đó.

**Có:** mở buổi học theo lớp + ngày, điểm danh từng học sinh, sửa điểm danh đã lưu, xem lại buổi.

**KHÔNG:** trừ tiền, học bù, thông báo phụ huynh khi vắng · nghỉ lễ, dạy bù, lịch nghỉ · sinh buổi học tự động theo lịch (Q-20) · điểm số, nhận xét.

| Thuật ngữ | Nghĩa |
| --- | --- |
| Buổi học | Một lần lớp học diễn ra vào một ngày cụ thể; đơn vị để điểm danh |
| Điểm danh | Ghi nhận mỗi học sinh ở một buổi là **Có mặt** / **Vắng có phép** / **Vắng không phép** |

## 2. User Story

### DD-US-01 — Điểm danh theo buổi

> Là giáo vụ, tôi muốn điểm danh mỗi buổi (có mặt, vắng có phép, vắng không phép), để biết tỉ lệ đi học. Vắng chỉ ghi nhận.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| DD-AC-01.1 (Q-20) | Lớp `Toán 9A` có An (vào 15/09/2026) và Bình (vào 20/09/2026) | Mở điểm danh lớp này, ngày 16/09/2026 | Hiện **chỉ An**, trạng thái chọn sẵn `Có mặt` |
| DD-AC-01.2 | Đang điểm danh ngày 16/09/2026 | Đổi An thành `Vắng có phép`, Lưu | CH-TB-02; mở lại buổi này An là `Vắng có phép` |
| DD-AC-01.3 | An có khoản phải thu tháng 09/2026 là 800.000 | Điểm danh An `Vắng không phép` | Số phải thu của An **vẫn 800.000**; không có khoản trừ, không có buổi học bù nào được tạo |
| DD-AC-01.4 | Buổi 16/09/2026 đã lưu | Mở lại, đổi An về `Có mặt`, Lưu | Cập nhật buổi cũ; **không** tạo buổi thứ hai cùng ngày cho lớp |
| DD-AC-01.5 (Q-20) | Hôm nay 20/11/2026 | Chọn ngày 21/11/2026 | Không lưu; DD-TB-01 |
| DD-AC-01.6 | An ra lớp ngày 10/09/2026 | Mở điểm danh ngày 16/09/2026 | An **không** có trong danh sách |
| DD-AC-01.7 (Q-20) | Ngày 16/09/2026 là Thứ tư, lớp học Thứ ba, năm | Mở điểm danh ngày đó | Mở được (lịch chỉ để gợi ý ngày, không chặn) |
| DD-AC-01.8 | Lớp chưa có học sinh ghi danh hiệu lực ngày chọn | Mở điểm danh | Hiện danh sách trống kèm CH-TB-09; không tạo buổi rỗng khi chưa Lưu |
| DD-AC-01.9 | Tài khoản chỉ có `trung-tam.attendance.read` | Mở màn | Xem buổi đã lưu được; **không** có Lưu điểm danh |
| DD-AC-01.10 (Q-01) 📐 | Tài khoản giáo viên Trần Văn Bình (nếu có đăng nhập) | Mở màn điểm danh | Chỉ thấy lớp mình dạy; không thấy lớp giáo viên khác |

**Ca biên:** hai người sửa cùng buổi cùng lúc (người lưu sau phải thấy dữ liệu của người lưu trước, không đè im lặng); dấu tiếng Việt trong tên học sinh; học sinh vào lớp đúng ngày điểm danh (có mặt trong danh sách).

## 3. Business Rule

| # | Luật | Vi phạm thì sao | Căn cứ |
| --- | --- | --- | --- |
| DD-BR-01 | Điểm danh mỗi học sinh ở mỗi buổi là `Có mặt`, `Vắng có phép` hoặc `Vắng không phép`. **Vắng chỉ ghi nhận: không trừ tiền, không đổi số phải thu, không học bù** | — | Chốt |
| DD-BR-02 | Một buổi điểm danh gồm đúng các học sinh có **ghi danh hiệu lực vào ngày buổi học** (định nghĩa ở menu Ghi danh). Mỗi học sinh tối đa một dòng điểm danh trong một buổi. Mỗi lớp tối đa **một buổi mỗi ngày**. Buổi đã điểm danh giữ ghi danh của học sinh đó nằm trong khoảng ngày: sửa ngày vào/ra của ghi danh để buổi đã điểm danh nằm ngoài bị chặn (`GD-BR-07`) | — | Chốt 21/11/2026 (Q-20); chặn sửa ngày: Q-35 |
| DD-BR-03 | Buổi học được mở khi điểm danh: người dùng chọn lớp và ngày; lịch học chỉ để gợi ý, không chặn ngày ngoài lịch; **không điểm danh ngày tương lai**; mặc định chọn sẵn `Có mặt` cho mọi học sinh; người có quyền sửa được sửa buổi cũ (có nhật ký, không khoá theo thời gian) | Ngày tương lai: DD-TB-01 | Chốt 21/11/2026 (Q-20) |
| DD-BR-04 📐 | Giáo viên (nếu có đăng nhập) **chỉ điểm danh lớp mình dạy**. Cơ chế giới hạn dữ liệu theo "lớp của mình" chưa nằm trong quyền theo màn × thao tác của Core (cần architect) | — | Chốt (yêu cầu, có điều kiện); bản đầu giáo viên không đăng nhập — chốt 21/11/2026 (Q-01); cơ chế giới hạn khi có đăng nhập thuộc architect ở giai đoạn đó |

## 4. Quyền

| Hành động | Khoá |
| --- | --- |
| Xem buổi, điểm danh đã lưu | `trung-tam.attendance.read` |
| **Điểm danh** buổi mới (Thêm) | `trung-tam.attendance.create` |
| Sửa điểm danh đã lưu | `trung-tam.attendance.update` |

Không có Xoá: buổi và điểm danh không xoá; sửa trạng thái thay vì xoá.

## 5. Dữ liệu

Bảng **`class_session`** và **`attendance`** thuộc menu này. Cột chung và quy ước: [`../erd.md`](../erd.md) §1.

**`class_session` — Buổi học**

| Cột | Kiểu | Bắt buộc | Ghi chú |
| --- | --- | --- | --- |
| `class_id` | `uuid` FK → `class` | Có | Menu Lớp học |
| `session_date` | `date` | Có | Không ở tương lai (DD-BR-03) |
| `note` | `varchar(500)` | Không | |

**`attendance` — Điểm danh**

| Cột | Kiểu | Bắt buộc | Ghi chú |
| --- | --- | --- | --- |
| `session_id` | `uuid` FK → `class_session` | Có | |
| `enrollment_id` | `uuid` FK → `enrollment` | Có | Ghi danh phải thuộc **cùng lớp** với buổi và hiệu lực ngày buổi (DD-BR-02) — kiểm ở ứng dụng, không FK ghép |
| `status` | `varchar(20)` | Có | `present` (Có mặt) · `excused` (Vắng có phép) · `unexcused` (Vắng không phép); `ck_attendance_status` |
| `note` | `varchar(500)` | Không | |

| Ràng buộc | Mục đích | Luật |
| --- | --- | --- |
| Unique `ux_class_session_tenant_class_date_active` (`tenant_id`, `class_id`, `session_date`) | Một buổi mỗi lớp mỗi ngày | DD-BR-02 |
| Unique `ux_attendance_tenant_session_enrollment_active` (`tenant_id`, `session_id`, `enrollment_id`) | Một dòng điểm danh mỗi học sinh mỗi buổi | DD-BR-02 |
| Index gợi ý `ix_attendance_tenant_enrollment` (`tenant_id`, `enrollment_id`) | Tỉ lệ đi học (ghi cho menu Báo cáo, đã bỏ 27/11/2026 — Q-66). Trang chủ doanh thu không dùng index này (đi từ buổi học sang điểm danh theo `session_id`). **Giữ** — `backend-expert` kết luận 27/11/2026: cần cho phép đếm điểm danh của ghi danh khi xoá ghi danh (GD-BR-06) và cho khoá ngoại `fk_attendance_enrollment_id` | — |

## 6. Thông báo riêng của menu

| # | Tình huống | Người dùng cần hiểu điều gì |
| --- | --- | --- |
| DD-TB-01 | Điểm danh ngày tương lai | Chỉ điểm danh ngày đã tới |

## 7. Câu hỏi còn mở

Toàn bộ ở [`../README.md`](../README.md) §7 (còn mở); quyết định đã chốt: §8. Liên quan menu này: Q-24 (phần độ dài `varchar` của bảng dữ liệu).
