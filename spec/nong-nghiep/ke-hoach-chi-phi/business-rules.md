---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Menu Kế hoạch chi phí — luật nghiệp vụ

> 📐 **ĐÍCH ĐẾN — CHƯA THI CÔNG.** Tiền tố `KHCP-`. Tổng quan, luồng, vai trò, ERD, luật chung `P2-`, quyết định đã chốt và bảng giả định: README của feature `nong-nghiep`, mục *Pha 2* (BA gộp ở bước cuối). **Nguồn chỉ cho thấy tên cột và "Tổng dự toán"; cách tính hoàn toàn chưa biết. Bảng quyền cho thấy menu chỉ có "Xem Danh sách" và "Xem chi tiết" (đọc từ giao diện VNPT Green 27/11/2026) — chỉ đọc.** Mọi AC về số tiền là **giả định** GĐ P2-Q23, Q24.

| | |
| --- | --- |
| **Phân loại** | Module `nong-nghiep` (Pha 2) |
| **Ngày** | 2026-11-27, chốt thêm 2026-11-28 |
| **Trạng thái** | Nháp nhập vào `spec/` 28/11/2026; chưa thi công. Câu chưa có đáp án đã lấy đề xuất mặc định (nhãn `GĐ P2-Qnn`), không chặn thi công; mục 8 liệt kê |

## 1. Bối cảnh và phạm vi

Kế hoạch chi phí cho biết **mùa vụ này dự định tốn bao nhiêu tiền** (tổng dự toán), cùng quy mô (nông hộ, vườn, diện tích).

**Có (đề xuất):** danh sách + thẻ tổng + tìm + lọc (thời gian, nhóm sản xuất, mùa vụ); xem chi tiết chỉ đọc (dự toán theo nhân công, vật tư).

**KHÔNG:** thêm tay (nguồn không có nút Thêm mới) · sửa tay con số dự toán · chi phí **thực tế**, so sánh dự toán – thực tế, hạch toán (nguồn chỉ có "Tổng dự toán"; GĐ P2-Q24 hỏi có cần) · thu chi kho (Pha 3).

## 2. Từ vựng

| Thuật ngữ | Nghĩa |
| --- | --- |
| Kế hoạch chi phí | Bản ghi gắn 1–1 với một mùa vụ đã khởi chạy (GĐ P2-Q23) |
| Tổng dự toán | Tổng tiền dự tính cho mùa vụ, **đồng Việt Nam** (nguồn hiện "VNĐ") |
| Định mức | Mức hao phí trên một **ha** (nguồn: đơn vị cơ sở "ha") |
| Loại chi phí nhân công | Phân loại công lao động (nguồn chưa rõ lấy từ đâu — GĐ P2-Q24) |

## 3. User Story

### KHCP-US-01 — Xem danh sách kế hoạch chi phí

> Là quản lý nhóm sản xuất, tôi muốn xem tổng dự toán của từng mùa vụ, để biết cần chuẩn bị bao nhiêu tiền.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| KHCP-AC-01.1 | Mở màn | Xem phần đầu | Thẻ: Tổng kế hoạch, Tổng dự toán (đơn vị VNĐ), Nông hộ, Vườn ("-" khi chưa có) |
| KHCP-AC-01.2 | Danh sách | Mở | Cột (không có cột STT — GĐ P2-Q55): Nhóm sản xuất, Tên kế hoạch chi phí, Mùa vụ, Ngày bắt đầu, Ngày kết thúc dự kiến, Tổng dự toán, Số nông hộ, Số vườn, Diện tích, Thao tác |
| KHCP-AC-01.3 | Bộ lọc | Dùng | Tìm theo tên kế hoạch chi phí hoặc tên mùa vụ; Thời gian (Từ ngày → Đến ngày); Nhóm sản xuất; Mùa vụ |
| KHCP-AC-01.4 | Hai kế hoạch dự toán 10.000.000 và 5.000.000 đ | Xem thẻ Tổng dự toán | 15.000.000 đ (cộng các dòng đang lọc) |
| KHCP-AC-01.5 | Số tiền | Xem | Hiện số nguyên đồng, có phân cách hàng nghìn; không số lẻ |
| KHCP-AC-01.6 | Màn | Tìm nút Thêm mới | Không có (đúng nguồn) |
| KHCP-AC-01.7 | Lọc ra rỗng | Xem | "Không có dữ liệu" |
| KHCP-AC-01.8 (GĐ P2-Q01) | Tài khoản nông hộ (vai trò gợi ý không có `read` của Kế hoạch chi phí) | Xem menu; gõ địa chỉ màn | Không thấy menu; địa chỉ bị chặn |

### KHCP-US-02 — Dự toán chốt khi mùa vụ khởi chạy

> Là quản lý nhóm sản xuất, tôi muốn dự toán tự tính khi khởi chạy mùa vụ, để không phải làm bảng tính ngoài.

Mọi AC GĐ P2-Q23, Q24 (đề xuất mặc định: vật tư dự toán = định mức/ha × diện tích × đơn giá trong Ngân hàng giá tại lúc khởi chạy; nhân công dự toán = định mức giờ/ha × diện tích × đơn giá giờ của loại chi phí nhân công; công việc phát sinh không cộng sau khi đã chốt).

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| KHCP-AC-02.1 (GĐ P2-Q23) | Mùa vụ M Khởi tạo | Khởi chạy thành công | Có **một** kế hoạch chi phí của M, tên mặc định theo tên mùa vụ |
| KHCP-AC-02.2 (GĐ P2-Q24) | Quy trình có 1 công việc dùng 2 kg phân/ha, đơn giá phân 20.000 đ/kg; vườn 0,5 ha | Khởi chạy | Dự toán vật tư của công việc cho vườn đó = 2 × 0,5 × 20.000 = 20.000 đ |
| KHCP-AC-02.3 (GĐ P2-Q24) | Công việc có định mức nhân công 8 giờ/ha, đơn giá giờ 25.000 đ; vườn 0,5 ha | Khởi chạy | Dự toán nhân công = 8 × 0,5 × 25.000 = 100.000 đ |
| KHCP-AC-02.4 (GĐ P2-Q24) | Vật tư của công việc **chưa có đơn giá** trong Ngân hàng giá | Khởi chạy | Khởi chạy vẫn được; dòng đó tính 0 và được **đánh dấu "thiếu đơn giá"** (đề xuất); không chặn khởi chạy |
| KHCP-AC-02.5 (GĐ P2-Q24) | Công việc không có định mức, không vật tư | Khởi chạy | Dự toán của công việc = 0 |
| KHCP-AC-02.6 (GĐ P2-Q23) | Sau khởi chạy, đơn giá vật tư trong Ngân hàng giá đổi | Mở kế hoạch | Tổng dự toán **không đổi** (đã chốt lúc khởi chạy) |
| KHCP-AC-02.7 (GĐ P2-Q23) | Sau khởi chạy, thêm công việc phát sinh | Mở kế hoạch | Tổng dự toán **không đổi**; chi phí phát sinh không nằm trong dự toán |
| KHCP-AC-02.8 | Mùa vụ M chưa khởi chạy | Mở danh sách | Không có kế hoạch chi phí của M |

### KHCP-US-03 — Xem chi tiết kế hoạch chi phí

> Là quản lý nhóm sản xuất, tôi muốn biết tổng dự toán gồm những khoản nào, để rà soát chi phí.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| KHCP-AC-03.1 (GĐ P2-Q23) | Một kế hoạch | Bấm Xem | Hộp **chỉ đọc**: tổng dự toán; dự toán nhân công; dự toán vật tư; chi tiết theo công việc × vườn; mục "thiếu đơn giá" nếu có |
| KHCP-AC-03.2 | Hộp mở | Tìm nút Sửa | Không có (nguồn chỉ có quyền xem) |
| KHCP-AC-03.3 | Tổng dự toán của kế hoạch | So với tổng các dòng chi tiết | Bằng nhau, không lệch |
| KHCP-AC-03.4 (GĐ P2-Q53) | Một kế hoạch chi phí | Bấm Xem | Mở **trang** chi tiết chỉ đọc (không hộp); lọc Thời gian ở danh sách xét theo **giao** khoảng [bắt đầu, kết thúc dự kiến] (GĐ P2-Q46) |

## 4. Business Rule

| # | Luật | Vi phạm thì sao | Căn cứ |
| --- | --- | --- | --- |
| KHCP-BR-01 | Kế hoạch chi phí **không tạo tay**; sinh khi mùa vụ khởi chạy; một mùa vụ một kế hoạch | — | Nguồn (không có Thêm mới); phần còn lại GĐ P2-Q23 |
| KHCP-BR-02 | Tiền là đồng Việt Nam, số nguyên, không âm | — | Quy ước Core (dự án trước) + nguồn "VNĐ" |
| KHCP-BR-03 | Tổng dự toán = tổng dự toán nhân công + dự toán vật tư theo công việc theo quy trình × vườn; chốt lúc khởi chạy | — | GĐ P2-Q24 |
| KHCP-BR-04 | Đơn giá vật tư lấy từ Ngân hàng giá (Pha 1) tại lúc khởi chạy; thiếu đơn giá thì tính 0 và đánh dấu | — | GĐ P2-Q24 |
| KHCP-BR-05 | Kế hoạch chi phí chỉ đọc | Không có nút sửa | Nguồn (quyền chỉ Xem Danh sách, Xem chi tiết) |
| KHCP-BR-06 | Số nông hộ, số vườn, diện tích: tính từ vườn của mùa vụ | — | GĐ P2-Q06 |
| KHCP-BR-07 | Chi phí là dữ liệu nhạy cảm của cả mùa vụ; vai trò Nông hộ không được cấp quyền xem | Nút/menu ẩn | GĐ P2-Q01 |

## 5. Quyền

Tên quyền ở nguồn: **Xem Danh sách, Xem chi tiết** (quyền xem **riêng** khỏi Kế hoạch sản xuất và Mùa vụ, nên tách quyền xem chi phí đã có sẵn — đọc từ giao diện VNPT Green 27/11/2026). Mẫu `nong-nghiep.cost-plans.<thao-tác>`.

| Hành động | Permission (đề xuất) |
| --- | --- |
| Vào màn, xem danh sách, xem chi tiết | `read` |

## 6. Dữ liệu

| Thực thể | Trường | Bắt buộc | Ràng buộc |
| --- | --- | --- | --- |
| Kế hoạch chi phí | Mùa vụ, Nhóm sản xuất | Có | 1–1 với mùa vụ |
| | Tên kế hoạch chi phí | Có | Mặc định theo tên mùa vụ |
| | Tổng dự toán | Tính | Số nguyên ≥ 0 |
| | Số nông hộ, Số vườn, Diện tích | Tính | Từ mùa vụ |
| Dòng dự toán | Công việc, Vườn, loại (nhân công/vật tư), Số tiền, Cờ thiếu đơn giá | Tính | GĐ P2-Q24 |

## 7. Thông báo cho người dùng

| # | Tình huống | Người dùng cần hiểu điều gì |
| --- | --- | --- |
| KHCP-TB-01 | Khởi chạy xong nhưng có vật tư thiếu đơn giá | Bao nhiêu dòng thiếu đơn giá; dự toán hiện đang thấp hơn thực tế |

## 8. Giả định đã áp và câu hỏi còn mở

| Mã giả định | Việc nó quyết định |
| --- | --- |
| P2-Q23 | Kế hoạch chi phí sinh từ đâu, cập nhật khi nào |
| P2-Q24 | Công thức dự toán, đơn giá nhân công, thiếu đơn giá, chi phí thực tế |
| P2-Q06 | Số vườn, diện tích |
| P2-Q46, Q53 | Lọc thời gian giao; chi tiết là trang → KHCP-AC-03.4 |
| P2-Q55 | Không cột STT |
