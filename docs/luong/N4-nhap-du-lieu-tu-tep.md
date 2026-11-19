---
kind: luat
scope: core
verified: chua-doi-chieu
---

# `N4` — Nhập dữ liệu từ tệp

📐 **ĐÍCH ĐẾN — CHƯA THI CÔNG.**

> Chọn tệp trong một form nhỏ rồi bấm *Nhập*. Lỗi cả tệp trả ngay ở request; các dòng **luôn** chạy nền: request trả `jobId`, kết quả hỏi qua bản ghi việc. Dòng đúng được ghi, dòng lỗi về người dùng bằng tệp dòng lỗi. Không có bước kiểm trước, không có đường đồng bộ để chọn nhầm.

---

## 1. Ai bắt đầu, ở đâu

Người dùng đã đăng nhập, từ nút **Nhập** trên một màn danh sách.

## 2. Điều kiện trước

| Cần có | Ghi chú |
| --- | --- |
| Quyền nhập riêng của tài nguyên **và** quyền tạo bản ghi của nó | Nhập là ghi hàng loạt, không phải đọc; nhập không cho làm nhiều hơn tạo từng bản ghi — [`../contracts/exports.md`](../contracts/exports.md) §2 |
| Tệp đúng định dạng | CSV hoặc Excel |
| Số dòng không vượt trần `Core:Import:MaxRows` | Vượt thì bị từ chối ngay, không tạo việc — giá trị ở [`../wiki-core/be/15-import-export.md`](../wiki-core/be/15-import-export.md) §6 |

## 3. Các bước

| # | Ai làm | Hệ thống làm gì | Chi tiết ở |
| --- | --- | --- | --- |
| 1 | Người dùng | Bấm nút Nhập — chỉ icon — mở form nhập; *Tải tệp mẫu*: `POST /api/v1/<khu>/<tài nguyên>/import/template` — tiêu đề là nhãn các trường của form *Thêm* —, điền dữ liệu | [`../contracts/exports.md`](../contracts/exports.md) §2.1 |
| 2 | Người dùng | Chọn tệp ở ô chọn tệp của form, bấm *Nhập*; FE gửi `POST …/import`, form ở lại tới khi việc xong — lỗi cả tệp hiện dưới ô chọn tệp | [`../contracts/exports.md`](../contracts/exports.md) §2.2 |
| 3 | BE | Kiểm định dạng, tiêu đề, đếm số dòng **trước** mọi việc khác; lỗi cả tệp ⇒ dừng và báo, không ghi gì | cùng trên |
| 4 | BE | Lưu tệp gốc vào kho tạm, tạo bản ghi việc, trả `jobId` | [`../quy-uoc/be-cqrs-handler.md`](../quy-uoc/be-cqrs-handler.md) §10.3 |
| 5 | Việc nền | Mỗi dòng gửi lệnh tạo của tài nguyên, một transaction; thu **mọi lỗi của từng dòng** thay vì dừng ở dòng đầu tiên hỏng; dựng tệp dòng lỗi | [`../wiki-core/be/15-import-export.md`](../wiki-core/be/15-import-export.md) §3.2, §4, §6 |
| 6 | FE | Hỏi `GET /api/v1/core/jobs/{id}` theo chu kỳ tới khi việc kết thúc; đóng form, tải lại lưới; báo *Đã thêm N*, kèm *M dòng lỗi* và nút tải tệp dòng lỗi khi có | [`../contracts/jobs.md`](../contracts/jobs.md) §1 |
| 7 | Người dùng | Tải tệp dòng lỗi, sửa ngay trên tệp đó, nhập lại chính nó — cột lỗi bị bỏ qua, dòng đã vào bị bỏ qua nhờ khoá tự nhiên | [`../contracts/exports.md`](../contracts/exports.md) §2.2, mục *Tệp dòng lỗi* |

### Vì sao lỗi theo từng dòng, không dừng ở dòng đầu tiên

Một tệp 500 dòng sai 3 dòng mà dừng ở dòng đầu tiên hỏng thì người dùng phải nhập lại **sáu lần** để tìm hết lỗi. Trả cả danh sách một lượt là khác biệt giữa một công cụ dùng được và một công cụ ai cũng né.

### Một ràng buộc dễ quên

**Tệp gốc phải được giữ lại tới khi việc kết thúc** ([`../wiki-core/be/15-import-export.md`](../wiki-core/be/15-import-export.md) §6) — nếu không, việc chạy lại sau một lần hỏng sẽ không còn gì để đọc.

## 4. Hỏng ở đâu — và người dùng thấy gì

> 📖 Loại lỗi và HTTP status của từng mã: [`../contracts/exports.md`](../contracts/exports.md) §2. Bảng dưới chỉ giữ `code`.

| Ca | Mã lỗi | Thấy gì |
| --- | --- | --- |
| Vượt trần số dòng | `CORE.IMPORT.TOO_MANY_ROWS` | Nên nêu số dòng thực tế và giới hạn |
| Vài dòng sai dữ liệu | không phải lỗi của request lẫn của việc | Thông báo *Đã thêm N · M dòng lỗi* kèm nút tải tệp dòng lỗi — mỗi dòng lỗi kèm mọi lý do, theo tên cột |
| Tệp sai định dạng | lỗi kiểm hợp lệ | |
| Tệp không đọc được giữa chừng | việc `failed`, lý do ở `error` của việc | [`../contracts/jobs.md`](../contracts/jobs.md) §1 |
| Nhập hai lần cùng một tệp | `CORE.IMPORT.DUPLICATE_ROW` là lý do của từng dòng trong tệp dòng lỗi | Dòng trùng khoá tự nhiên bị bỏ qua, không nhân đôi — [`../contracts/exports.md`](../contracts/exports.md) §2 |

## 5. Quan hệ với đơn vị

**Thuộc đơn vị.** Mọi dòng ghi ra đều mang `tenant_id` của người nhập.

Rủi ro riêng: tệp nhập có thể **chứa sẵn một cột định danh**, và nếu định danh đó trỏ tới bản ghi của đơn vị khác thì thao tác nhập trở thành thao tác **sửa dữ liệu đơn vị khác**. Bộ lọc đơn vị chặn được khi đọc; phần ghi phải kiểm tường minh.

Việc nền chạy **ngoài** request nên không thừa hưởng ngữ cảnh đơn vị từ phiên — cùng câu hỏi của luồng `N5`, trả lời ở §6.

## 6. Câu chưa trả lời được

Không còn câu riêng của luồng này. Ngữ cảnh đơn vị và người kích hoạt đi theo dòng outbox tới việc nền ([`../quy-uoc/be-architecture.md`](../quy-uoc/be-architecture.md) §1.1, mục *Danh tính và đơn vị khi không có request*); chống trùng: §4; theo dõi việc nền: `GET /api/v1/core/jobs/{id}` ([`../contracts/jobs.md`](../contracts/jobs.md)).
