---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Menu Lịch sử thông báo — luật nghiệp vụ

> 📐 **ĐÍCH ĐẾN — CHƯA THI CÔNG.** Tiền tố mã `LSTB-`. Luật chung `CH-`: [`../README.md`](../README.md) §4 (áp CH-BR-01, 08, 09). Thông báo hệ thống: [`../thong-bao-he-thong/`](../thong-bao-he-thong/business-rules.md). Câu hỏi: [`../README.md`](../README.md). Mục ghi *Chốt* là người dùng hoặc kiến trúc sư đã quyết;  là **giả định** (đề xuất mặc định, chưa duyệt, không chặn thi công); *Nguồn* = thấy ở VNPT Green.

| | |
| --- | --- |
| **Phân loại** | Module `nong-nghiep` — Pha 6, Quản lý thông báo |
| **Ngày** | 2026-11-27 (đọc giao diện) · 2026-11-28 (người dùng chốt, kiến trúc sư ADR-0176) |
| **Trạng thái** | Đã đặc tả, chưa thi công — `⏳` là **giả định** (không chặn thi công), liệt kê ở [`../README.md`](../README.md) §7 |

## 1. Bối cảnh và phạm vi

Nhật ký **chỉ đọc** các lần gửi thông báo: gửi cho ai, qua kênh nào, lúc nào, thành công hay thất bại.

**Có:** thẻ số, danh sách, tìm, lọc, xem chi tiết một lần gửi.

**Bản đầu (ADR-0181 quyết định 7):** chỉ kênh `IN_APP`, mọi dòng trạng thái `SUCCESS` (kênh trong ứng dụng ghi cùng giao dịch với việc gửi nên hoặc cả lần gửi có, hoặc không dòng nào); thẻ **Thất bại luôn `0`**; loại thông báo chỉ `SYSTEM`; bộ lọc *Doanh nghiệp liên kết*, *Nhóm sản xuất* không có (⏳ P6-Q17).

**KHÔNG:** kênh ngoài ứng dụng (SMS, Email, Zalo OA: chốt ngoài phạm vi, nên bộ lọc *Kênh gửi* chỉ có `Hệ thống`) · sửa, xoá, **gửi lại** (⏳ P6-Q13) · lọc theo **doanh nghiệp liên kết** và **nhóm sản xuất** (⏳ P6-Q12: bản đầu không có) · xuất tệp (nguồn không có nút) · thông báo nghiệp vụ tự sinh (⏳ P6-Q13).

**Nguồn đã đọc:** màn 41 (rỗng): ba thẻ số **Đã gửi / Thành công / Thất bại**; cột STT, Thời gian cuối gửi thông báo, Đối tượng, Tiêu đề thông báo, Đã gửi, Kênh gửi, Trạng thái, Thao tác; ô tìm *tiêu đề, đối tượng*; lọc Thời gian (từ–đến), Kênh gửi, **Doanh nghiệp liên kết**, **Nhóm sản xuất**, **Loại thông báo** (*Thông báo hệ thống*, *Thông báo nghiệp vụ*), Trạng thái (*Thành công*, *Thất bại*). Ý nghĩa cột **Đã gửi** (số lượng?) **không rõ**. Dữ liệu mẫu là minh hoạ.

## 2. User Story

### LSTB-US-01 — Xem lịch sử gửi

> Là quản trị đơn vị, tôi muốn biết thông báo đã gửi cho ai và có thành công không.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| LSTB-AC-01.1 (⏳ P6-Q13) | Thông báo `TB-002` gửi tới 10 người (bản đầu: 10 thành công, 0 thất bại) | Mở màn | Ba thẻ: Đã gửi `10`, Thành công `10`, Thất bại `0` (tính theo bộ lọc thời gian đang áp) |
| LSTB-AC-01.2 (⏳ P6-Q13) | Như trên | Xem bảng | Mỗi lần gửi tới một người một dòng: Thời gian gửi, Đối tượng (tên người nhận), Tiêu đề, Kênh `Hệ thống`, Trạng thái |
| LSTB-AC-01.3 (CH-BR-09) | Như trên | Gõ tiêu đề hoặc tên người nhận | Chỉ dòng khớp |
| LSTB-AC-01.4 | Có lần gửi trong nhiều ngày | Lọc Từ ngày–Đến ngày | Chỉ lần gửi trong khoảng; thẻ số đổi theo |
| LSTB-AC-01.5 | Như trên | Lọc Trạng thái = `Thất bại` | Chỉ dòng thất bại |
| LSTB-AC-01.6 (⏳ P6-Q13) | Có thông báo hệ thống | Lọc Loại thông báo = `Thông báo nghiệp vụ` | Bản đầu: không có dòng (chưa có sự kiện nghiệp vụ nào) |
| LSTB-AC-01.7 (CH-TB-09) | Chưa gửi gì | Mở màn | CH-TB-09; ba thẻ `0` (Nguồn: 0/0/0) |
| LSTB-AC-01.8 (CH-BR-01) | Đơn vị khác có lịch sử | Mở màn | Chỉ thấy lịch sử của đơn vị mình |
| LSTB-AC-01.9 (CH-BR-08) | Không có `nong-nghiep.notice-history.read` | Xem menu | Không thấy menu |

### LSTB-US-02 — Xem chi tiết một lần gửi thất bại

> **Bản đầu không phát sinh dòng thất bại** (kênh trong ứng dụng ghi cùng giao dịch với việc gửi — ADR-0181 quyết định 7). Các AC dưới đây **giữ cho kênh ngoài về sau**, chưa kiểm ở bản đầu.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| LSTB-AC-02.1 (⏳ P6-Q13) | Một dòng `Thất bại` | Bấm xem chi tiết | Hiện lý do thất bại (ví dụ kênh chưa hỗ trợ, người nhận không hợp lệ), nội dung đã gửi; chỉ đọc |
| LSTB-AC-02.2 (⏳ P6-Q13) | Dòng `Thất bại` | Nhìn thao tác | **Không** có Gửi lại |

## 3. Business Rule

| # | Luật | Vi phạm thì sao | Căn cứ |
| --- | --- | --- | --- |
| LSTB-BR-01 | Lịch sử **chỉ đọc**, không sửa/xoá | — | Nguồn (chỉ có xem) |
| LSTB-BR-02 | Một dòng = một lần gửi tới **một người nhận** qua **một kênh** | — | ⏳ P6-Q13 |
| LSTB-BR-03 | Thẻ số tính trên các dòng khớp bộ lọc thời gian; Đã gửi = Thành công + Thất bại | — | Nguồn (ba thẻ); ⏳ P6-Q13 |
| LSTB-BR-04 | **Loại thông báo**: *Thông báo hệ thống* (soạn ở menu Thông báo hệ thống) và *Thông báo nghiệp vụ* (tự sinh; bản đầu chưa có) | — | Nguồn (2 giá trị); ⏳ P6-Q13 |

## 4. Quyền

`nong-nghiep.notice-history.read`.

## 5. Dữ liệu

`notice_log`: `system_notice_id` (trống với thông báo nghiệp vụ), `notice_type`, `channel`, `recipient_user_id` (id trần), `title`, `status`, `error_reason`, `sent_at`. Cột chung README §6.

## 6. Thông báo riêng

Dùng `CH-TB`.

## 7. Giả định còn lại

Giả định (⏳) áp cho menu này: P6-Q12, P6-Q13. Nội dung từng giả định, đề xuất mặc định và lý do: [`../README.md`](../README.md) §7. Quyết định đã chốt: §8.
