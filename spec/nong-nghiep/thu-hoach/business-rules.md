---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Thu hoạch — luật nghiệp vụ

> 📐 **ĐÍCH ĐẾN — CHƯA THI CÔNG.** Tiền tố mã `TH-`. Module `nong-nghiep` (Manager Green, nhánh `projects/manager-green/dev`), Pha 4 (thu mua và thu hoạch). Luật kho dùng chung: [`../_chung-kho/business-rules.md`](../_chung-kho/business-rules.md). Nhãn `⏳ P?-Qnn` là **giả định đã chọn** theo quyết định người dùng 28/11/2026 (mọi câu còn mở lấy đề xuất mặc định đơn giản nhất): không chặn thi công, xem lại khi thử tay; câu hỏi gốc và phương án khác ở [`../_chung-kho/gia-dinh-pha-3-5.md`](../_chung-kho/gia-dinh-pha-3-5.md). Nhãn **(đọc từ giao diện)** là điều quan sát trực tiếp ở hệ thống nguồn ngày 27/11/2026.

| | |
| --- | --- |
| **Nguồn thấy** | Màn `Thu hoạch` có hai nút `Thu hoạch theo kế hoạch`, `Thu hoạch khác` — **đã bấm thử (27/11/2026, `th-khac.txt`): là hai chế độ xem danh sách, không phải form.** Bộ lọc chung: từ khoá mùa vụ, Từ ngày → đến ngày, Mùa vụ, Nhóm sản xuất, Trạng thái (`Chưa diễn ra` / `Đang tiến hành` / `Hoàn thành`). **Chế độ `theo kế hoạch`:** cột STT, **Lần thu hoạch**, Ngày bắt đầu, Ngày kết thúc, Tổng nông hộ, Số lần thu hoạch, Sản lượng thu hoạch, Trạng thái, Thao tác. **Chế độ `khác`:** cột STT, **Nhóm sản xuất, Mùa vụ**, Ngày bắt đầu, Ngày kết thúc, Tổng nông hộ, Số lần thu hoạch, Sản lượng thu hoạch, Trạng thái, Thao tác. (Hai bộ cột đã gặp ở lần đọc trước **không còn mâu thuẫn**: mỗi chế độ một bộ.) **Không có nút Thêm mới** |
| **Không thấy** | Dòng dữ liệu; hộp chi tiết khi bấm `Thao tác`; ai ghi sản lượng. Màn **không có nút tạo** nên có thể là **màn tổng hợp** của thu hoạch được ghi nơi khác (công việc thu hoạch Pha 2, ứng dụng nông hộ) — suy luận, ⏳ P4-Q07 |
| **Trạng thái** | Đã chốt hướng 28/11/2026, chưa thi công; mục `⏳` là giả định |

## 1. Bối cảnh và phạm vi

Ghi nhận sản lượng thu hoạch của các nông hộ theo từng lần thu hoạch của mùa vụ. Từ đó phiếu thu mua chọn được `Lần thu hoạch` (`../phieu-thu-mua/`).

**Có:** xem, lọc; thu hoạch theo kế hoạch; thu hoạch khác (nội dung chưa rõ).

**KHÔNG:** dự báo sản lượng, công việc (Pha 2) · phiếu thu mua · nhập kho (P4-Q09).

## 2. Từ vựng

| Thuật ngữ | Nghĩa |
| --- | --- |
| Thu hoạch theo kế hoạch | Thu hoạch dựa trên kế hoạch nào đó — **chưa rõ kế hoạch nào** ⏳ P4-Q07 |
| Thu hoạch khác | Thu hoạch ngoài kế hoạch ⏳ P4-Q07 |
| Lần thu hoạch | Một lượt thu hoạch trong mùa vụ ⏳ P4-Q08 |
| Số lần thu hoạch | Số lượt đã có của mùa vụ |
| Tổng nông hộ | Số nông hộ có tham gia |

## 3. User Story

### TH-US-01 — Xem thu hoạch của mùa vụ

> Là cán bộ nhóm sản xuất, tôi muốn xem các lần thu hoạch của mùa vụ với số nông hộ và sản lượng, để biết còn bao nhiêu để thu mua.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| TH-AC-01.1 | Có hai mùa vụ M1, M2 | Lọc Mùa vụ = M1 | Chỉ dòng của M1 |
| TH-AC-01.2 | Lọc Trạng thái `Hoàn thành` | Tìm | Chỉ dòng hoàn thành |
| TH-AC-01.3 | Lọc Từ ngày–Đến ngày | Tìm | Dòng có khoảng thời gian giao với khoảng lọc ⏳ P4-Q08 (hoặc nằm trong) |
| TH-AC-01.4 | Không khớp | Tìm | CH-TB-10 |
| TH-AC-01.5 | Chưa có dữ liệu | Mở | CH-TB-09 |
| TH-AC-01.6 | Không có quyền `read` | Gõ địa chỉ màn | Bị chặn (CH-BR-04 kiểu) |

### TH-US-02 — Hai chế độ xem: theo kế hoạch / khác

> Là cán bộ thu mua, tôi muốn chuyển giữa thu hoạch theo kế hoạch và thu hoạch khác, để xem đúng nhóm số liệu làm căn cứ thu mua. ⏳ P4-Q07, P4-Q08

Nguồn **không cho thấy form ghi nhận** ở màn này; ai ghi, nhập theo nông hộ hay theo vườn, ở web hay ứng dụng nông hộ là câu hỏi (P4-Q07, P4-Q08). AC dưới đây chỉ nêu hành vi nhìn thấy ở nguồn:

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| TH-AC-02.1 (đọc từ giao diện) | Màn Thu hoạch | Nhìn thanh công cụ | Có hai nút `Thu hoạch theo kế hoạch`, `Thu hoạch khác`; **không** có `Thêm mới` |
| TH-AC-02.1a (đọc từ giao diện) | Bấm `Thu hoạch theo kế hoạch` | Nhìn bảng | Cột `Lần thu hoạch` thay cho `Nhóm sản xuất`, `Mùa vụ` |
| TH-AC-02.1b (đọc từ giao diện) | Bấm `Thu hoạch khác` | Nhìn bảng | Cột `Nhóm sản xuất`, `Mùa vụ`, không có `Lần thu hoạch` |
| TH-AC-02.2 ⏳ P4-Q08 | Sản lượng nhập âm hoặc chữ | Lưu | Từ chối, đúng ô |
| TH-AC-02.3 ⏳ P4-Q08 | Lần thu hoạch đã `Hoàn thành` | Sửa sản lượng | **Giả định** |

## 4. Business Rule

| # | Luật | Vi phạm | Căn cứ |
| --- | --- | --- | --- |
| TH-BR-01 | Trạng thái: `Chưa diễn ra`, `Đang tiến hành`, `Hoàn thành`; cách chuyển ⏳ P4-Q08 | — | Nguồn (giá trị); cách chuyển chưa biết |
| TH-BR-02 ⏳ P4-Q08 | Sản lượng tính bằng **kg** | — | Giả định |
| TH-BR-03 ⏳ P4-Q09 | Thu hoạch **không** tự tạo phiếu thu mua hay phiếu nhập kho | — | Giả định (đơn giản nhất) |
| TH-BR-05 ⏳ P4-Q07 | Bản ghi thu hoạch **cấp nhóm** (theo nhóm, mùa vụ) đọc được bởi nông hộ của nhóm nếu vai trò có `read`, **số liệu cấp nhóm không che** (tổng nông hộ, số lần, sản lượng cả nhóm); **dòng của từng nông hộ khác** thì hộ không thấy. Bản đầu **chỉ xem** — sản lượng do Pha 2 ghi | KHO-BR-15 | ADR-0179 + giả định đơn giản nhất 28/11/2026 |
| TH-BR-04 | Màn Thu hoạch có **hai chế độ**: theo kế hoạch (theo lần thu hoạch) và khác (theo nhóm sản xuất, mùa vụ) | — | Đọc từ giao diện |

Không điền thêm luật cho đủ khuôn.

## 5. Quyền (đề xuất)

`nong-nghiep.harvests.` `read`, `create`, `update`, `delete`.

## 6. Dữ liệu (mức nghiệp vụ, suy từ cột)

| Thực thể | Trường | Ghi chú |
| --- | --- | --- |
| Lần thu hoạch | nhóm SX, mùa vụ, loại (theo kế hoạch / khác), ngày bắt đầu/kết thúc, trạng thái | ⏳ P4-Q07 |
| Chi tiết thu hoạch | nông hộ (và vườn?), sản lượng | ⏳ P4-Q08 |

## 7. Thông báo

Chỉ dùng `CH-TB`; thông báo riêng chưa xác định vì chưa có form.

## 8. Giả định đang dùng và câu hỏi còn mở

P4-Q06, Q07, Q08, Q09.
