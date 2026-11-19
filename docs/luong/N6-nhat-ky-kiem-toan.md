---
kind: luat
scope: core
verified: chua-doi-chieu
---

# `N6` — Ghi nhật ký kiểm toán

📐 **ĐÍCH ĐẾN — CHƯA THI CÔNG.**

> Bảng nhật ký kiểm toán đã được đặc tả đầy đủ. Đường đọc — màn *Nhật ký hoạt động* — đã chốt ngày 2026-11-18 ([ADR-0161](../adr/0161-man-nhat-ky-hoat-dong-chi-doc-khoang-thoi-gian-bat-buoc-loc-don-vi-tuong-minh-them-ghi-sua-nguoi-dung-va-bo-co.md)) — có mã, **test chưa chạy** (đối chiếu 2026-11-18).

---

## 1. Ai bắt đầu, ở đâu

**Không ai trực tiếp.** Nhật ký sinh ra như tác dụng phụ của những thao tác được xếp là đáng ghi lại.

## 2. Điều kiện trước

| Cần có | Ghi chú |
| --- | --- |
| Một thao tác thuộc diện phải ghi | Danh sách thao tác đó nằm ở [`../wiki-core/be/10-data-retention.md`](../wiki-core/be/10-data-retention.md) §5 |
| Ngữ cảnh đơn vị và người thực hiện | Bản ghi mang cả `tenant_id` lẫn định danh người thao tác |

## 3. Các bước

| # | Ai làm | Hệ thống làm gì | Chi tiết ở |
| --- | --- | --- | --- |
| 1 | Handler | Thực hiện thao tác nghiệp vụ | [`../quy-uoc/be-cqrs-handler.md`](../quy-uoc/be-cqrs-handler.md) |
| 2 | Hệ thống | Ghi một dòng vào bảng nhật ký: thời điểm, người thao tác, mã hành động, đối tượng, giá trị trước và sau, địa chỉ IP, mã lần gọi | [`../database/schema-core.md`](../database/schema-core.md) §9.4 |
| 3 | Hệ thống | **Không bao giờ** sửa hoặc xoá dòng đã ghi | cùng trên §3 |
| 4 | Người có `core.audit.read` | Đọc lại nhật ký của đơn vị mình: lọc theo khoảng thời gian bắt buộc, người làm, loại thao tác; mở chi tiết một dòng | [`../contracts/audit-logs.md`](../contracts/audit-logs.md) — có mã, test chưa chạy |

### Vì sao bảng này chỉ được ghi thêm

Sửa hay xoá một dòng nhật ký là **phá bằng chứng**. Bảng mang ràng buộc khoá ngoại tới đơn vị ở dạng `ON DELETE RESTRICT`, nghĩa là **không xoá được một đơn vị khi nhật ký của nó còn** — đó là chủ đích, không phải phiền toái: một đơn vị biến mất cùng toàn bộ dấu vết của nó là thứ không ai điều tra được.

Nó cũng khớp với luồng `V3`: đơn vị **ngưng hoạt động**, không bị xoá.

### Thời gian giữ

Nhật ký giữ **dài hơn hẳn** dữ liệu nghiệp vụ, vì lý do tuân thủ chứ không vì lý do kỹ thuật ([`../wiki-core/be/10-data-retention.md`](../wiki-core/be/10-data-retention.md) §5). Nghĩa là bảng này sẽ là **bảng lớn nhất hệ** theo thời gian, và chỉ mục của nó đã được đặt theo `(tenant_id, occurred_at DESC)` cho đúng kiểu truy vấn *"xem gần đây nhất của đơn vị này"*.

## 4. Hỏng ở đâu — và ai thấy gì

| Ca | Biểu hiện |
| --- | --- |
| Quên ghi nhật ký cho một thao tác | **Không ai thấy gì**, và chỉ phát hiện khi cần điều tra một sự việc — tức đúng lúc không còn cứu được |
| Ghi nhật ký **ngoài** transaction của thao tác | Thao tác rollback mà nhật ký vẫn ghi ⇒ bằng chứng về một việc chưa xảy ra. Cùng lớp lỗi với bước 2 của luồng `N5` |
| Thao tác xuyên đơn vị chỉ ghi một dòng | Một trong hai đơn vị không thấy việc đã chạm tới nó — xem §5 |
| Bảng phình quá lớn | Truy vấn danh sách chậm dần. Chỉ mục đã đặt đúng chiều, nhưng không có cơ chế chuyển dữ liệu cũ sang kho lạnh |

## 5. Quan hệ với đơn vị

**Thuộc đơn vị.** Bản ghi mang `tenant_id`, chỉ mục dẫn đầu bằng `tenant_id`, khoá ngoại tới bảng đơn vị ở dạng `ON DELETE RESTRICT`.

Một câu cần cẩn thận: bản ghi ghi lại **người thao tác** và **đối tượng bị tác động**. Hai thứ đó thuộc cùng một đơn vị trong mọi luồng hiện có — **trừ** nhóm `V2`, `V3`, `V4`, nơi người thao tác là tài khoản vận hành thuộc **đơn vị hệ thống** còn đối tượng thuộc **một đơn vị khác**.

Với tạo đơn vị (`V2`), ngưng và bật lại đơn vị (`V3`) và khôi phục mật khẩu (`V4`), nhật ký ghi **hai** dòng: một ở đơn vị hệ thống, một ở đơn vị đích — dòng thứ hai mang người thao tác là tài khoản vận hành và được đánh dấu xuyên đơn vị ([`../contracts/tenants.md`](../contracts/tenants.md) §5 · [`../adr/0029-dat-lai-mat-khau-ho-va-khoi-phuc-xuyen-don-vi.md`](../adr/0029-dat-lai-mat-khau-ho-va-khoi-phuc-xuyen-don-vi.md)). Cột biểu diễn điều đó thuộc [`../database/schema-core.md`](../database/schema-core.md) §9.4.

## 6. Câu chưa trả lời được

Hai câu cũ của luồng này đã có trả lời ([ADR-0161](../adr/0161-man-nhat-ky-hoat-dong-chi-doc-khoang-thoi-gian-bat-buoc-loc-don-vi-tuong-minh-them-ghi-sua-nguoi-dung-va-bo-co.md)):

1. **Ai được đọc nhật ký?** Người giữ `core.audit.read`, chỉ nhật ký của đơn vị đang làm việc. Nhật ký của đơn vị hệ thống chưa có đường đọc qua giao diện — người dùng chốt chưa làm.
2. **Có ghi việc ĐỌC không?** Xuất dữ liệu có ([`../wiki-core/be/10-data-retention.md`](../wiki-core/be/10-data-retention.md) §5.4); đọc nhật ký thì không. Tải tệp (luồng `N2`) vẫn chưa ghi.

Còn mở: chính sách lưu giữ cho bảng này — [`../wiki-core/be/10-data-retention.md`](../wiki-core/be/10-data-retention.md) §8.
