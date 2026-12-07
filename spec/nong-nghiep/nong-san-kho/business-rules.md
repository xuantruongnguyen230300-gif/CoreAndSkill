---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Kho nông sản — luật nghiệp vụ

> 📐 **ĐÍCH ĐẾN — CHƯA THI CÔNG.** Tiền tố mã `NSKH-`. Module `nong-nghiep` (Manager Green, nhánh `projects/manager-green/dev`), Pha 5 (kho nông sản). Luật kho dùng chung: [`../_chung-kho/business-rules.md`](../_chung-kho/business-rules.md). Nhãn `⏳ P?-Qnn` là **giả định đã chọn** theo quyết định người dùng 28/11/2026 (mọi câu còn mở lấy đề xuất mặc định đơn giản nhất): không chặn thi công, xem lại khi thử tay; câu hỏi gốc và phương án khác ở [`../_chung-kho/gia-dinh-pha-3-5.md`](../_chung-kho/gia-dinh-pha-3-5.md). Nhãn **(đọc từ giao diện)** là điều quan sát trực tiếp ở hệ thống nguồn ngày 27/11/2026.

| | |
| --- | --- |
| **Nguồn thấy** | Danh sách `Danh sách Kho nông sản`: Mã kho, Tên kho, Địa chỉ, Người phụ trách, Trạng thái; lọc từ khoá, Trạng thái. Form `Thêm mới Kho Nông sản`: **Mã kho** (không dấu `*`), Tên kho nông sản*, Tỉnh/Thành phố*, Xã/Phường*, Địa chỉ chi tiết*, Diện tích kho* m², Sức chứa kho* tấn, Người phụ trách*, Mô tả ≤500, Hoạt động; `Lưu`, `Lưu và Thêm mới` |
| **Khác kho vật tư** | Ô `Mã kho` **không bắt buộc** ở nông sản (hợp với cấu hình mã tự động), bắt buộc ở vật tư; danh sách lọc không có `Người phụ trách`; thứ tự trường khác. Còn lại **giống nhau trường–trường** |
| **Trạng thái** | Đã chốt hướng 28/11/2026, chưa thi công; mục `⏳` là giả định |

## 1. Bối cảnh và phạm vi

Khai báo kho chứa nông sản. Về nghiệp vụ trùng gần hết với kho vật tư; nếu P3-Q01 chọn **gộp** thì hai menu chỉ là hai cách mở cùng một danh mục kho (lọc theo loại hàng).

**Có:** thêm, sửa, tìm, lọc, đặt hoạt động / ngừng, xoá kho chưa phát sinh.

**KHÔNG:** như `../vat-tu-kho/`.

## 2. User Story

### NSKH-US-01 — Thêm, sửa, ngừng, xoá kho

> Là quản trị kho, tôi muốn quản lý danh sách kho nông sản, để chứng từ nhập xuất nông sản chọn đúng kho.

AC dùng lại nguyên `VTKH-AC-01.2…01.8` và `VTKH-AC-02.1…02.8` (thay "vật tư" bằng "nông sản"). AC riêng:

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| NSKH-AC-01.1 ⏳ P3-Q15 | Cấu hình mã kho **tự động** | Mở form Thêm | Ô `Mã kho` hiện mã tự sinh hoặc để trống, **không** bắt buộc nhập; sau Lưu, kho có mã duy nhất |
| NSKH-AC-01.2 ⏳ P3-Q15 | Cấu hình `Tự khai báo mã kho` | Lưu không nhập mã | **Giả định** — đề xuất: bắt buộc nhập mã ở chế độ này |
| NSKH-AC-01.3 ⏳ P5-Q04 | Công tắc `Sử dụng Kho Nhóm sản xuất` tắt | Mở form Thêm | Chỉ thêm kho cấp công ty; **không** chọn được nhóm sản xuất |
| NSKH-AC-01.4 ⏳ P5-Q04 | Công tắc bật | Mở form Thêm | Có thể chọn kho thuộc nhóm sản xuất (ô chọn nhóm — **không thấy ở form nguồn**, P5-Q04) |
| NSKH-AC-01.5 ⏳ P3-Q01 | Đã có kho `K01` ở kho vật tư; gộp hai loại hàng | Thêm kho nông sản mã `K01` | Từ chối nếu trùng mã trong cùng danh mục chung; nếu tách riêng thì được |
| NSKH-AC-01.6 | Lọc theo Người phụ trách ở danh sách nông sản | Nhìn bộ lọc | **Giả định** có hay không (nguồn khác nhau) — đề xuất có, giống vật tư |

## 3. Business Rule

Như `VTKH-BR-01…05`, với khác biệt:

| # | Luật | Vi phạm | Căn cứ |
| --- | --- | --- | --- |
| NSKH-BR-01 ⏳ P3-Q15 | Mã kho không bắt buộc nhập khi cấu hình mã tự động | — | Nguồn (không `*`) |
| NSKH-BR-02 ⏳ P3-Q21 | Người phụ trách: như P3-Q21 | — | |
| NSKH-BR-03 ⏳ P5-Q04 | Kho nhóm SX chỉ tạo khi công tắc bật | NSKH-TB-01 | Nguồn (công tắc) + giả định |

## 4. Quyền (đề xuất)

`nong-nghiep.produce-warehouses.` `read`, `create`, `update`, `delete`.

## 5. Dữ liệu

Cùng bảng **Kho** với kho vật tư (đã chốt gộp lõi 28/11/2026), cột `loại hàng` = nông sản. Địa chỉ: năm cột `province_code`, `province_name`, `ward_code`, `ward_name`, `address_detail` (ADR-0178), như kho vật tư (`VTKH-BR-04`).

## 6. Thông báo

`CH-TB`, `KHO-TB-05`; thêm `NSKH-TB-01`: kho nhóm SX chưa được bật trong cấu hình.

## 7. Giả định đang dùng và câu hỏi còn mở

P3-Q01, Q15, Q18, Q21; P5-Q04.
