---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Menu Ban quản lý — luật nghiệp vụ

> 📐 **ĐÍCH ĐẾN — CHƯA THI CÔNG.** Tiền tố mã `BQL-`. Luật chung `CH-`: [`../README.md`](../README.md) §4. Câu hỏi: [`../README.md`](../README.md). **Nguồn (đọc 27/11/2026, tệp ghi chú đọc giao diện (ngoài repo), mục [4], từ lần đọc của BA Pha 2 tệp đọc giao diện của BA Pha 2 (ngoài repo)):** tab *Ban quản lý* của chi tiết nhóm có tiêu đề *Danh sách thành viên ban quản lý*, nút **Thêm thành viên**, ô tìm, bộ lọc **Chọn vai trò**, bảng cột **STT, Tên thành viên, Loại vai trò, Vai trò, Thao tác**; rỗng (chưa có thành viên); hành động *Gán vai trò ban quản lý* trên dòng nông hộ. **Đọc thêm 27/11/2026** (mục [11]; `nhom-bql-them.txt`, `nhom-gan-bql.txt`, `nhom-them.txt`): hộp **Thêm thành viên** có ô tìm **theo tên, số điện thoại hoặc email** (tìm người dùng/nông hộ có tài khoản), nút Lưu; hộp **Gán vai trò ban quản lý** (từ dòng nông hộ) hiện tên nông hộ + ô bắt buộc *Chọn vai trò ban quản lý* ("vai trò ban quản lý nhóm sản xuất", danh sách không đọc được); form Thêm nhóm có khối **Danh sách thành viên ban quản lý** (*Đã chọn n thành viên*). **Chưa biết:** giá trị của *Loại vai trò* và *Vai trò*; thành viên chỉ là nông hộ hay người dùng bất kỳ. Phần còn lại ⏳ P1-Q22.

| | |
| --- | --- |
| **Phân loại** | Module `nong-nghiep` — Pha 1, Vận hành sản xuất |
| **Ngày** | 2026-11-27 (đọc giao diện) · 2026-11-28 (người dùng chốt, kiến trúc sư ADR-0176) |
| **Trạng thái** | Đã đặc tả, chưa thi công — `⏳` là **giả định** (không chặn thi công), liệt kê ở [`../README.md`](../README.md) §7 |

## 1. Bối cảnh và phạm vi

**Ban quản lý** là những người đứng đầu một nhóm sản xuất (trưởng nhóm, phó nhóm…). Hiểu theo đề xuất: một dòng = một nông hộ của nhóm + loại vai trò + vai trò.

**Có:** xem ban quản lý của nhóm (cột Tên thành viên, Loại vai trò, Vai trò — *Nguồn*); **Thêm thành viên** từ tab và *Gán vai trò ban quản lý* từ dòng nông hộ — *Nguồn*; (đề xuất) sửa vai trò, **gỡ** khỏi ban quản lý.

**KHÔNG:** quyền hệ thống do vai trò ban quản lý (quyền theo vai trò của Core, ⏳ P1-Q08) · thành viên không phải nông hộ (nhân viên đơn vị) · lịch sử nhiệm kỳ · nhập/xuất tệp.

Dữ liệu mẫu trong AC là **minh hoạ**.

## 2. User Story

### BQL-US-01 — Xem ban quản lý của nhóm

> Là cán bộ quản lý, tôi muốn xem ai trong ban quản lý của một nhóm.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| BQL-AC-01.1 (Nguồn: cột; ⏳ P1-Q22: giá trị) | Nhóm `NSX-PL06` có thành viên `Nguyễn Thị Xuân` với Loại vai trò `Điều hành` và Vai trò `Trưởng nhóm` (giá trị minh hoạ) | Mở tab Ban quản lý của nhóm | Bảng có cột Tên thành viên, Loại vai trò, Vai trò, Thao tác; một dòng `Nguyễn Thị Xuân` / `Điều hành` / `Trưởng nhóm` |
| BQL-AC-01.1b (Nguồn) | Tab Ban quản lý | Nhìn thanh công cụ | Có nút *Thêm thành viên*, ô tìm, bộ lọc *Chọn vai trò*, nút *Xóa bộ lọc*, *Tìm kiếm* |
| BQL-AC-01.1c (Nguồn) | Có hai thành viên khác vai trò | Lọc *Vai trò* = `Trưởng nhóm` | Chỉ thành viên đó |
| BQL-AC-01.2 (CH-TB-09) | Nhóm chưa có ban quản lý | Mở tab | CH-TB-09 |
| BQL-AC-01.3 (CH-BR-08) | Không có `nong-nghiep.management-boards.read` | Mở chi tiết nhóm | Không thấy tab Ban quản lý |

### BQL-US-02 — Gán và gỡ thành viên ban quản lý

> Là cán bộ quản lý, tôi muốn gán nông hộ vào ban quản lý và gỡ ra khi đổi người.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| BQL-AC-02.1 (⏳ P1-Q22) | Nhóm có nông hộ `Lê Văn Lý` Hoạt động | Gán `Lê Văn Lý`, Loại vai trò `Điều hành`, Vai trò `Phó nhóm`, Lưu | CH-TB-01; hiện ở tab Ban quản lý |
| BQL-AC-02.2 | Form Gán | Mở ô chọn nông hộ | Chỉ nông hộ **Hoạt động của đúng nhóm này** chưa nằm trong ban quản lý |
| BQL-AC-02.3 (CH-TB-04) | Form Gán | Không chọn nông hộ hoặc để trống Loại vai trò hoặc Vai trò | Không lưu; CH-TB-04 |
| BQL-AC-02.4 (⏳ P1-Q22) | `Lê Văn Lý` đã là thành viên | Gán lần hai (cùng nhóm) | Không có trong ô chọn; nếu gửi trùng thì CH-TB-12 |
| BQL-AC-02.5 (⏳ P1-Q22) | Thành viên `Lê Văn Lý` | Sửa Vai trò thành `Trưởng nhóm` | CH-TB-02 |
| BQL-AC-02.6 | Thành viên `Lê Văn Lý` | Gỡ, xác nhận CH-TB-05 | CH-TB-03; **nông hộ vẫn thuộc nhóm** |
| BQL-AC-02.7 (⏳ P1-Q29) | Nông hộ thành viên bị Ngừng hoạt động, hoặc bị *Loại bỏ khỏi nhóm*, hoặc chuyển sang nhóm khác | Mở tab Ban quản lý | Dòng của hộ đó bị **gỡ hẳn** khỏi ban quản lý (không đánh dấu) |
| BQL-AC-02.8 (CH-BR-08) | Chỉ có `read` | Nhìn tab | Không có Gán, Sửa, Gỡ |

## 3. Business Rule

| # | Luật | Vi phạm thì sao | Căn cứ |
| --- | --- | --- | --- |
| BQL-BR-01 | Mỗi thành viên có **Loại vai trò** và **Vai trò** (hai thông tin riêng, đều hiện ở bảng); thành viên là **một nông hộ của nhóm**; *Loại vai trò* và *Vai trò* chọn từ danh sách (giá trị ⏳ P1-Q22; tạm: chữ tự do ≤ 100 cho cả hai) | CH-TB-04 | Nguồn (cột, bộ lọc Vai trò); thành viên là nông hộ và giá trị ⏳ P1-Q22 |
| BQL-BR-06 | **Loại vai trò** và **Vai trò** là **chữ tự do ≤ 100 ký tự**, bắt buộc, cho tới khi biết danh sách giá trị. Thêm thành viên **chỉ ở tab Ban quản lý của nhóm đã tạo**; form Thêm nhóm **không** có khối chọn thành viên (bản đầu bỏ) | CH-TB-04 | ⏳ P1-Q22, P1-Q29 |
| BQL-BR-02 | Một nông hộ giữ **tối đa một** vai trò trong một nhóm | CH-TB-12 | ⏳ P1-Q22 |
| BQL-BR-03 | Gán vào ban quản lý **không sinh quyền** hệ thống | — | ⏳ P1-Q08, P1-Q22 |
| BQL-BR-04 | Nông hộ rời nhóm hoặc Ngừng hoạt động thì không còn là thành viên | — | ⏳ P1-Q22 |
| BQL-BR-05 | Không có số lượng tối đa/tối thiểu thành viên | — | ⏳ P1-Q22 |

## 4. Quyền

`nong-nghiep.management-boards.read` · `create` (gán) · `update` · `delete` (gỡ) (gợi ý).

## 5. Dữ liệu

Bảng `management_board_member`. Cột chung: README §6.

| Cột | Kiểu | Bắt buộc | Ghi chú |
| --- | --- | --- | --- |
| `production_group_id` | `uuid` FK | Có | |
| `household_id` | `uuid` FK | Có | Nông hộ của chính nhóm này |
| `role_type` | `varchar(100)` | Có | Loại vai trò (⏳ P1-Q22) |
| `role_name` | `varchar(100)` | Có | Vai trò (⏳ P1-Q22) |

Unique `(production_group_id, household_id)` trên bản ghi chưa xoá.

## 6. Thông báo riêng

Dùng `CH-TB` (CH-TB-12: nông hộ đã trong ban quản lý).

## 7. Giả định còn lại

Giả định (⏳) áp cho menu này: P1-Q08, P1-Q22. Nội dung từng giả định, đề xuất mặc định và lý do: [`../README.md`](../README.md) §7. Quyết định đã chốt: §8.
