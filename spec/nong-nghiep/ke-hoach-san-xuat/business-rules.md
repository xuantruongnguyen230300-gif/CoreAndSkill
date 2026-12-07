---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Menu Kế hoạch sản xuất — luật nghiệp vụ

> 📐 **ĐÍCH ĐẾN — CHƯA THI CÔNG.** Tiền tố `KHSX-`. Tổng quan, luồng, vai trò, ERD, luật chung `P2-`, quyết định đã chốt và bảng giả định: README của feature `nong-nghiep`, mục *Pha 2* (BA gộp ở bước cuối). **Nguồn mỏng ở menu này:** màn không có nút Thêm mới, danh sách rỗng. **Đã đọc từ bảng quyền (đọc từ giao diện VNPT Green 27/11/2026): chỉ có "Xem Danh sách" và "Xem chi tiết"** — tức chỉ đọc. Phần "sinh khi nào, quan hệ mùa vụ" vẫn là **giả định GĐ P2-Q22**.

| | |
| --- | --- |
| **Phân loại** | Module `nong-nghiep` (Pha 2) |
| **Ngày** | 2026-11-27, chốt thêm 2026-11-28 |
| **Trạng thái** | Nháp nhập vào `spec/` 28/11/2026; chưa thi công. Câu chưa có đáp án đã lấy đề xuất mặc định (nhãn `GĐ P2-Qnn`), không chặn thi công; mục 8 liệt kê |

## 1. Bối cảnh và phạm vi

Kế hoạch sản xuất là **bức tranh tổng hợp một mùa vụ đã khởi chạy**: mùa vụ nào, quy trình nào, từ ngày nào tới ngày nào, bao nhiêu nông hộ, bao nhiêu vườn, diện tích bao nhiêu. Người dùng xem để biết nhóm đang sản xuất những gì.

**Có (đề xuất):** danh sách + thẻ tổng + tìm + lọc theo thời gian; xem chi tiết **chỉ đọc**.

**KHÔNG:** thêm tay kế hoạch (nguồn không có nút Thêm mới) · sửa số liệu (số do mùa vụ quyết định) · chi phí (menu Kế hoạch chi phí) · lập kế hoạch thu mua (Pha 3).

## 2. Từ vựng

| Thuật ngữ | Nghĩa |
| --- | --- |
| Kế hoạch sản xuất | Bản ghi gắn 1–1 với một mùa vụ đã khởi chạy (GĐ P2-Q22: có thể chỉ là cách nhìn, không bảng riêng) |
| Số vườn | Số vườn của mùa vụ (nguồn gọi chung) |

## 3. User Story

### KHSX-US-01 — Xem danh sách kế hoạch sản xuất

> Là quản lý nhóm sản xuất, tôi muốn xem các kế hoạch sản xuất của mình, để biết quy mô từng mùa vụ đã chạy.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| KHSX-AC-01.1 | Mở màn | Xem phần đầu | Bốn thẻ: Tổng kế hoạch, Tổng nông hộ, Tổng vườn, Tổng sản lượng dự kiến ("-" nếu chưa có) |
| KHSX-AC-01.2 | Danh sách | Mở | Cột (không có cột STT — GĐ P2-Q55): Tên kế hoạch sản xuất, Tên mùa vụ, Quy trình sản xuất, Ngày bắt đầu, Ngày kết thúc dự kiến, Số nông hộ, Số vườn, Diện tích, Thao tác |
| KHSX-AC-01.3 | Bộ lọc | Dùng | Tìm theo tên kế hoạch hoặc tên mùa vụ; lọc Thời gian (Từ ngày → Đến ngày) |
| KHSX-AC-01.4 | Có hai kế hoạch, một bắt đầu 01/03, một 01/07 | Lọc Từ 01/06 Đến 31/08 | Chỉ hiện kế hoạch bắt đầu 01/07 (xét theo **giao** khoảng [bắt đầu, kết thúc dự kiến]: GĐ P2-Q46) |
| KHSX-AC-01.5 | Không có kế hoạch nào | Mở | "Không có dữ liệu"; các thẻ tổng bằng 0 hoặc "-" |
| KHSX-AC-01.6 | Màn | Tìm nút Thêm mới | Không có (đúng nguồn) |
| KHSX-AC-01.7 | Tài khoản thiếu `read` | Gõ địa chỉ màn | Bị chặn theo Core |
| KHSX-AC-01.8 (GĐ P2-Q01) | Tài khoản nông hộ (vai trò gợi ý không có `read` của Kế hoạch sản xuất) | Xem menu; gõ địa chỉ màn | Không thấy menu; địa chỉ bị chặn như Core chặn tuyến thiếu quyền |

### KHSX-US-02 — Kế hoạch tự xuất hiện khi mùa vụ khởi chạy

> Là quản lý nhóm sản xuất, tôi muốn kế hoạch sản xuất có sẵn ngay khi tôi khởi chạy mùa vụ, để không phải nhập lại.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| KHSX-AC-02.1 (GĐ P2-Q22) | Mùa vụ M "Tía tô vụ xuân" Khởi tạo | Khởi chạy thành công | Xuất hiện **đúng một** kế hoạch sản xuất của M, tên mặc định "Tía tô vụ xuân" (đề xuất: bằng tên mùa vụ) |
| KHSX-AC-02.2 (GĐ P2-Q22) | M còn Khởi tạo | Mở danh sách kế hoạch | **Không** có kế hoạch của M |
| KHSX-AC-02.3 (GĐ P2-Q22) | M bị Đã huỷ | Mở danh sách | Kế hoạch của M còn để xem; (đề xuất: không bị xoá) |
| KHSX-AC-02.4 (GĐ P2-Q22) | M đổi Ngày kết thúc dự kiến (mùa vụ Trong mùa vụ) | Mở kế hoạch | Ngày kết thúc dự kiến trong kế hoạch đổi theo, không lệch |
| KHSX-AC-02.5 | Khởi chạy M lần thứ hai (bấm trùng) | Xem | Vẫn một kế hoạch, không sinh bản sao |

### KHSX-US-03 — Xem chi tiết một kế hoạch

> Là quản lý nhóm sản xuất, tôi muốn mở một kế hoạch ra xem các vườn và công việc, để hiểu kế hoạch gồm những gì.

Nguồn không cho thấy màn chi tiết (cột Thao tác chưa thấy gì). Toàn bộ story là **đề xuất** GĐ P2-Q22.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| KHSX-AC-03.1 (GĐ P2-Q22) | Một kế hoạch | Bấm Xem | **Trang** chi tiết **chỉ đọc**: thông tin mùa vụ, quy trình + phiên bản, danh sách nông hộ–vườn–diện tích, và **cây quy trình đã chốt** (giai đoạn/công đoạn/công việc) kèm ngày dự kiến theo công việc **mẫu** — không phải từng dòng công việc đã sinh (đó là màn Công việc) (GĐ P2-Q53) |
| KHSX-AC-03.2 | Hộp chi tiết mở | Tìm nút Sửa, Lưu | Không có (nguồn chỉ có quyền xem) |
| KHSX-AC-03.3 | Kế hoạch đã bị mùa vụ chuyển sang dữ liệu khác sau lúc tải | Bấm Xem | Hiện dữ liệu hiện tại; nếu mùa vụ bị xoá, P2-TB-04 |

## 4. Business Rule

| # | Luật | Vi phạm thì sao | Căn cứ |
| --- | --- | --- | --- |
| KHSX-BR-01 | Kế hoạch sản xuất **không tạo tay**; sinh khi mùa vụ khởi chạy; một mùa vụ có đúng một kế hoạch | — | Nguồn (không có nút Thêm mới); phần còn lại GĐ P2-Q22 |
| KHSX-BR-02 | Số nông hộ, số vườn, diện tích là số **tính** từ vườn của mùa vụ (khớp cột cùng tên ở Mùa vụ) | — | GĐ P2-Q22, Q06 |
| KHSX-BR-03 | Kế hoạch chỉ đọc; thay đổi phải làm ở Mùa vụ hoặc Công việc | Không có nút sửa | Nguồn (quyền chỉ Xem Danh sách, Xem chi tiết) |
| KHSX-BR-04 | Kế hoạch không có trạng thái riêng | — | Nguồn (không có cột Trạng thái) |
| KHSX-BR-05 | Kế hoạch sản xuất là dữ liệu của **cả mùa vụ**, không lọc theo nông hộ; vai trò Nông hộ không được cấp quyền xem | Nút/menu ẩn | GĐ P2-Q01 |

## 5. Quyền

Tên quyền ở nguồn: **Xem Danh sách, Xem chi tiết** — không có gì khác (đọc từ giao diện VNPT Green 27/11/2026). Mẫu `nong-nghiep.production-plans.<thao-tác>`.

| Hành động | Permission (đề xuất) |
| --- | --- |
| Vào màn, xem danh sách, xem chi tiết | `read` |

## 6. Dữ liệu

| Thực thể | Trường | Bắt buộc | Ràng buộc |
| --- | --- | --- | --- |
| Kế hoạch sản xuất | Mùa vụ | Có | 1–1 |
| | Tên kế hoạch sản xuất | Có | Mặc định = tên mùa vụ GĐ P2-Q22 |
| | Quy trình sản xuất, Ngày bắt đầu, Ngày kết thúc dự kiến | Lấy từ mùa vụ | Không lưu riêng nếu là "cách nhìn" |
| | Số nông hộ, Số vườn, Diện tích | Tính | Từ vườn của mùa vụ |

## 7. Thông báo cho người dùng

Chỉ dùng thông báo chung `P2-TB-01…05`. Không có thông báo riêng của menu này.

## 8. Giả định đã áp và câu hỏi còn mở

| Mã giả định | Việc nó quyết định |
| --- | --- |
| P2-Q22 | Kế hoạch sinh từ đâu, bảng riêng hay cách nhìn, thao tác dòng, cách xét lọc ngày → cả menu |
| P2-Q05 | Khởi chạy sinh kế hoạch lúc nào |
| P2-Q06 | Số vườn, diện tích tính từ đâu |
| P2-Q46, Q53 | Lọc thời gian giao; chi tiết là trang, ngày theo công việc mẫu → KHSX-AC-01.4, 03.1 |
| P2-Q55 | Không cột STT |
