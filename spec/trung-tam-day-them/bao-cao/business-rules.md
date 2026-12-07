---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Báo cáo — định nghĩa số liệu (menu Báo cáo nhanh đã bỏ)

> 📐 **ĐÍCH ĐẾN — CHƯA THI CÔNG.** Tiền tố mã `BC-`. Tổng quan, luật chung `CH-`, câu hỏi mở: [`../README.md`](../README.md). Sơ đồ quan hệ: [`../erd.md`](../erd.md). Mọi mục đã chốt (người dùng 20/11/2026, hoặc duyệt đề xuất mặc định 21/11/2026 — nhãn `Q-nn` chỉ nguồn quyết định, xem [`../README.md`](../README.md) §8); `⏳ Q-nn` là phần còn mở.
>
> **Đổi ngày 27/11/2026 (người dùng yêu cầu): menu "Báo cáo nhanh" bị bỏ**, màn thay thế là trang chủ doanh thu — [`../trang-chu/business-rules.md`](../trang-chu/business-rules.md) (tiền tố `TC-`). **Tệp này còn là nguồn đối chiếu duy nhất của định nghĩa số liệu** (`BC-BR-01…05`) mà trang chủ tái dùng; **không** xoá hay đổi nghĩa các định nghĩa này. `BC-US-01` và các `BC-AC-01.x` mô tả màn đã bỏ: **giữ nguyên mã và nội dung, đánh dấu số phận từng AC** ở cột *Số phận* (mã đã cấp không dùng lại cho nghĩa khác). Số phận của phần màn cũ chưa có ở trang mới: **người dùng đã quyết 27/11/2026** (Q-54 giữ liên kết "Xem tất cả" ở trang chủ; Q-66, Q-67, Q-68 bỏ) — README §8 mục J.

| | |
| --- | --- |
| **Phân loại** | Module (menu của dự án `trung-tam-day-them`) |
| **Ngày** | 2026-11-20 |
| **Trạng thái** | Định nghĩa số liệu đã chốt (người dùng 20/11/2026; duyệt 21/11/2026, README §8), chưa thi công. **Menu đã bỏ 27/11/2026**; phần màn cũ không chuyển sang trang chủ đã được người dùng quyết (Q-54, Q-66, Q-67, Q-68 — README §8 mục J) |

## 1. Bối cảnh và phạm vi

> **Cập nhật 27/11/2026.** Menu Báo cáo nhanh đã bỏ; đoạn dưới là phạm vi **của bản duyệt 20–21/11/2026**, giữ làm nguồn gốc của các định nghĩa. Trang thay thế: [`../trang-chu/business-rules.md`](../trang-chu/business-rules.md).

Chủ trung tâm cần nắm nhanh tình hình mà không lật sổ. Menu này **chỉ đọc** dữ liệu của các menu khác; **không có bảng riêng**, không ghi gì.

**Có:** học sinh đang học; sĩ số từng lớp (chỉ thống kê, không giới hạn); thu tiền theo tháng (phải thu / đã thu / còn nợ); danh sách nợ (dùng lại màn nợ của menu Học phí); tỉ lệ đi học.

**KHÔNG:** báo cáo tuỳ biến, biểu đồ nâng cao · doanh thu theo giáo viên, lương · dự báo · xuất báo cáo định dạng riêng ngoài danh sách (Q-23).

## 2. User Story

### BC-US-01 — Xem báo cáo nhanh (màn đã bỏ 27/11/2026)

> Là chủ trung tâm, tôi muốn xem nhanh số học sinh đang học, sĩ số lớp, thu tiền theo tháng, danh sách nợ và tỉ lệ đi học, để nắm tình hình mà không cần lật sổ. Mọi con số chỉ để xem, không giới hạn gì.

| # | Cho trước | Khi | Thì | Số phận (27/11/2026) |
| --- | --- | --- | --- | --- |
| BC-AC-01.1 (Q-25) | 100 học sinh `Đang học`, 5 `Bảo lưu`, 7 `Nghỉ` | Mở báo cáo | Học sinh đang học = 100 | Giữ làm ví dụ định nghĩa `BC-BR-02`; trang chủ dùng lại: `TC-AC-01.5` |
| BC-AC-01.2 (Q-25) | Lớp `Toán 9A` có 45 ghi danh còn hiệu lực hôm nay, 3 ghi danh đã có ngày ra trước hôm nay | Xem sĩ số lớp | 45; không cảnh báo hay giới hạn | **Bỏ (Q-66)** — trang chủ không có sĩ số lớp; AC đóng băng, không còn màn thể hiện |
| BC-AC-01.3 (Q-25) | Tháng 09/2026: phải thu 10.000.000; đã thu 7.500.000 | Xem thu tiền tháng 09/2026 | Hiện Phải thu 10.000.000 · Đã thu 7.500.000 · Còn nợ 2.500.000 | Giữ làm ví dụ định nghĩa `BC-BR-04`; trang chủ dùng lại: `TC-AC-01.1` |
| BC-AC-01.4 | Có khoản còn nợ | Mở danh sách nợ từ báo cáo | Cùng số liệu với màn nợ của menu Học phí (`HP-US-04`) | **Chuyển (Q-54)** — liên kết "Xem tất cả" của khối học sinh còn nợ ở trang chủ sang danh sách nợ Học phí: `TC-AC-06.12` |
| BC-AC-01.5 (Q-25) | Lớp `Toán 9A` tháng 09/2026: 2 buổi, 10 học sinh mỗi buổi; 18 lượt `Có mặt`, 1 `Vắng có phép`, 1 `Vắng không phép` | Xem tỉ lệ đi học | 90% (18 / 20) | Giữ làm ví dụ định nghĩa `BC-BR-05` **theo từng lớp**; trang chủ gộp toàn trung tâm theo lượt: `TC-AC-01.7` (Q-57); **tỉ lệ từng lớp: bỏ (Q-66)** |
| BC-AC-01.6 | Lớp chưa có buổi nào được điểm danh | Xem tỉ lệ đi học | Hiện "chưa có dữ liệu"; không lỗi chia cho 0 | Giữ làm ví dụ định nghĩa; trang chủ dùng lại: `TC-AC-01.8` |
| BC-AC-01.7 | Tháng chưa có khoản phải thu nào | Xem thu tiền tháng đó | Hiện 0 · 0 · 0 | Giữ làm ví dụ định nghĩa; trang chủ dùng lại: `TC-AC-01.4` |
| BC-AC-01.8 | Tài khoản không có `trung-tam.reports.read` | Xem menu; gõ địa chỉ màn Báo cáo | Không thấy mục Báo cáo; địa chỉ bị chặn | Quyền của màn đã bỏ; trang chủ không cần quyền xem — đổi Q-53 ở J-6 (`TC-AC-07.9`) |
| BC-AC-01.9 | Tài khoản có `trung-tam.reports.read` nhưng không có `trung-tam.reports.export` | Mở báo cáo | Xem được; không có nút Xuất | **Bỏ (Q-67)** — không còn xuất; AC đóng băng |
| BC-AC-01.10 (Q-40) | Tài khoản có `trung-tam.reports.export`; báo cáo thu tiền tháng 09/2026 | Xuất báo cáo | Tệp có tiêu đề cột bằng tiếng Việt; tháng hiện `09/2026`, mọi ngày hiện `dd/MM/yyyy` | **Bỏ (Q-67)** — không còn xuất; AC đóng băng |

## 3. Business Rule

| # | Luật | Vi phạm thì sao | Căn cứ |
| --- | --- | --- | --- |
| BC-BR-01 | Báo cáo chỉ **thống kê**, không giới hạn gì (kể cả sĩ số) và không thay đổi dữ liệu | — | Chốt |
| BC-BR-02 | **Học sinh đang học** = số học sinh trạng thái `Đang học` | — | Chốt (báo cáo); định nghĩa chốt 21/11/2026 (Q-25) |
| BC-BR-03 | **Sĩ số lớp** = số ghi danh hiệu lực (định nghĩa ở menu Ghi danh) **tại ngày xem**, mặc định hôm nay. **Định nghĩa còn hiệu lực nhưng hiện không có nơi hiển thị** (Q-66: trang chủ doanh thu bỏ sĩ số lớp; người dùng chốt không thêm chỗ hiển thị mới) | — | Chốt (báo cáo); định nghĩa chốt 21/11/2026 (Q-25) |
| BC-BR-04 | **Thu tiền tháng M** hiện: phải thu, đã thu, còn nợ của các khoản **thuộc tháng học phí M** (số liệu từ menu Học phí: tổng đã thu và còn nợ theo `HP-BR-05`, `HP-BR-13`) | — | Chốt (báo cáo); định nghĩa chốt 21/11/2026 (Q-25) |
| BC-BR-05 | **Tỉ lệ đi học** = số lượt `Có mặt` / tổng số lượt điểm danh trong kỳ; lượt vắng có phép và vắng không phép đều **không** tính là đi học. Chia cho 0 thì hiện "chưa có dữ liệu" | — | Chốt (báo cáo); định nghĩa chốt 21/11/2026 (Q-25) |

## 4. Quyền

> Khoá của bản duyệt 20–21/11/2026 cho màn đã bỏ; nhãn tài nguyên `trung-tam.reports` nay là "Trang chủ doanh thu" (J-1, 27/11/2026); địa chỉ cũ `/trung-tam/reports` chuyển hướng về `/trang-chu` (J-2). 27/11/2026: ~~`trung-tam.reports.read` là khoá xem trang chủ doanh thu (Q-53)~~ **đã đổi (J-6): trang hiện với mọi người dùng của đơn vị; `trung-tam.reports.read` gỡ**; **`trung-tam.reports.export` không còn nơi dùng** (Q-67); nhãn "Trang chủ doanh thu" (J-1) không còn đối tượng — việc gỡ khoá khỏi dữ liệu quyền thuộc `backend-expert`.

| Hành động | Khoá |
| --- | --- |
| Xem báo cáo | `trung-tam.reports.read` |
| Xuất (Q-23) | `trung-tam.reports.export` |

Danh sách nợ mở từ báo cáo vẫn cần `trung-tam.receivables.read` (quyền của menu Học phí).

## 5. Dữ liệu

**Không có bảng riêng.** Báo cáo đọc từ `student`, `class`, `enrollment`, `class_session`, `attendance`, `receivable`, `payment` — bảng và cột do các menu sở hữu ghi ở [`../erd.md`](../erd.md) §3. Index phục vụ báo cáo nằm ở tệp menu sở hữu bảng (`ix_attendance_tenant_enrollment` ở Điểm danh; `ix_receivable_tenant_month`, `ix_payment_tenant_receivable` ở Học phí; `ix_enrollment_tenant_class` ở Ghi danh).

## 6. Thông báo riêng của menu

Không có thông báo riêng; dùng `CH-TB` (README §5).

## 7. Câu hỏi còn mở

Toàn bộ ở [`../README.md`](../README.md) §7 (còn mở); quyết định đã chốt: §8. Các câu đã chốt: Q-23, Q-25. Đổi 27/11/2026: Q-53…Q-70 đã chốt (README §8 mục J, gồm số phận phần màn cũ: Q-54, Q-66, Q-67, Q-68; hợp đồng API gỡ `summary`, `classes`, xuất: Q-70).
