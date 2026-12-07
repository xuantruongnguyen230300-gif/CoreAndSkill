---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Phiếu xuất kho nguyên vật liệu — luật nghiệp vụ

> 📐 **ĐÍCH ĐẾN — CHƯA THI CÔNG.** Tiền tố mã `VTXK-`. Module `nong-nghiep` (Manager Green, nhánh `projects/manager-green/dev`), Pha 3 (kho vật tư). Luật kho dùng chung: [`../_chung-kho/business-rules.md`](../_chung-kho/business-rules.md). Nhãn `⏳ P?-Qnn` là **giả định đã chọn** theo quyết định người dùng 28/11/2026 (mọi câu còn mở lấy đề xuất mặc định đơn giản nhất): không chặn thi công, xem lại khi thử tay; câu hỏi gốc và phương án khác ở [`../_chung-kho/gia-dinh-pha-3-5.md`](../_chung-kho/gia-dinh-pha-3-5.md). Nhãn **(đọc từ giao diện)** là điều quan sát trực tiếp ở hệ thống nguồn ngày 27/11/2026.

| | |
| --- | --- |
| **Nguồn thấy** | Danh sách: Số phiếu xuất, Loại nghiệp vụ, Kho xuất, Số lượng NVL, Ngày xuất kho, Đối tượng nhận, Trạng thái; lọc Loại nghiệp vụ, Trạng thái, Thời gian, Năm tài chính. Form: Số phiếu xuất kho, Loại nghiệp vụ*, Thời gian xuất kho, Thời gian cập nhật, Ghi chú ≤1000, Tệp đính kèm (chỉ **pdf**, ≤50 MB); bảng dòng: Kho xuất*, Tên NVL*, Số lô*, **Tồn kho**, Số lượng*, Đơn vị tính xuất*, Hạn sử dụng; nút `Thêm dòng`, `Lưu`, `Ghi sổ`, `Hủy` |
| **Mâu thuẫn nguồn** | Bộ lọc có 10 loại xuất (`Chốt sổ năm tài chính`, `Xuất cấp phát cho Nhóm sản xuất`, `Xuất trả Nhà cung cấp`, `Xuất hủy`, `Xuất sử dụng`, `Xuất trả`, `Xuất khác`, `Xuất điều chuyển`, `Xuất kiểm kê`, `Xuất cấp phát cho Nông hộ`); form Thêm chỉ chọn 3 (`Xuất cấp phát cho Nhóm sản xuất`, `Xuất hủy`, `Xuất trả`). Danh sách có cột `Đối tượng nhận` nhưng **form không có ô chọn đối tượng nhận** (P3-Q14). Form có `Thời gian cập nhật` — nghĩa chưa rõ |
| **Trạng thái** | Đã chốt hướng 28/11/2026, chưa thi công; mục `⏳` là giả định |

## 1. Bối cảnh và phạm vi

Ghi nhận vật tư rời kho: cấp phát cho nhóm sản xuất/nông hộ, huỷ, trả nhà cung cấp…

**Có:** lập, sửa, xoá phiếu `Khởi tạo`; Ghi sổ; tìm, lọc.

**Bản đầu chỉ Trồng trọt:** bộ chọn `Danh mục` chỉ gồm giống cây trồng, thuốc bảo vệ thực vật, phân bón, thiết bị – dụng cụ (nguồn còn giống vật nuôi, thuốc thú y, thức ăn chăn nuôi, thuỷ sản — ngoài phạm vi).

**KHÔNG:** loại xuất do hệ thống sinh (điều chuyển, kiểm kê, chốt sổ, cấp phát nông hộ — từ yêu cầu cấp phát) · xuất nông sản (`../nong-san-phieu-xuat/`) · giá trị tiền.

## 2. Từ vựng

| Thuật ngữ | Nghĩa |
| --- | --- |
| Đối tượng nhận | Nhóm sản xuất hoặc nông hộ nhận vật tư — **chọn ở đâu chưa rõ** ⏳ P3-Q14 |
| Tồn kho (cột dòng) | Số tồn của lô đang chọn tại kho xuất |
| Xuất hủy, xuất trả, xuất sử dụng | Chữ của nguồn; nghĩa ⏳ P3-Q13 |

## 3. User Story

### VTXK-US-01 — Lập phiếu xuất và ghi sổ

> Là thủ kho, tôi muốn xuất vật tư theo lô cho nhóm sản xuất, nông hộ hoặc để huỷ, để tồn kho giảm đúng và biết ai nhận.

Luật trừ tồn, không âm kho: KHO-AC-02.1…02.8. AC riêng:

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| VTXK-AC-01.1 ⏳ P3-Q12 | Form Thêm | Mở ô Loại nghiệp vụ | Chỉ có `Xuất cấp phát cho Nhóm sản xuất`, `Xuất hủy`, `Xuất trả` |
| VTXK-AC-01.2 | Chưa chọn Kho xuất ở dòng | Mở ô Tên NVL | Chưa chọn được NVL (hoặc danh sách rỗng) — phải chọn kho xuất trước |
| VTXK-AC-01.3 ⏳ P3-Q03 | Đã chọn Kho A, Phân NPK | Mở ô Số lô | Chỉ hiện lô **có tồn > 0** tại Kho A |
| VTXK-AC-01.4 | Chọn lô L01 (hạn 31/12/2027) | Nhìn dòng | Cột Hạn sử dụng **tự điền** 31/12/2027, không sửa được |
| VTXK-AC-01.5 ⏳ P3-Q08 | Chọn lô L01 tồn 150 kg; chọn Đơn vị tính xuất `tạ` | Nhìn cột Tồn kho | **Giả định** hiển thị theo đơn vị nào — P3-Q08 |
| VTXK-AC-01.6 ⏳ P3-Q14 | Form Thêm, loại `Xuất cấp phát cho Nhóm sản xuất` | Nhìn | Có ô **Đối tượng nhận** (nhóm sản xuất, bắt buộc); loại `Xuất hủy`, `Xuất trả` thì **không** có ô này |
| VTXK-AC-01.6a ⏳ P3-Q14 | Loại cấp phát cho nhóm sản xuất, chưa chọn Đối tượng nhận | Lưu | Từ chối VTXK-TB-02, đúng ô |
| VTXK-AC-01.6b | Phiếu `Xuất cấp phát cho Nông hộ` do yêu cầu cấp phát sinh ra | Mở | `Đối tượng nhận` = nông hộ, **không đổi**; kho, lô, số lượng chọn được khi còn `Khởi tạo` (KHO-BR-11) |
| VTXK-AC-01.7 ⏳ P3-Q14 | Phiếu cấp phát đã ghi sổ cho Nhóm SX N1 | Xem danh sách | Cột `Đối tượng nhận` = N1 |
| VTXK-AC-01.8 | Loại `Xuất hủy` | Lưu không ghi chú | Được (nguồn không bắt buộc lý do ở NVL; kho nông sản bắt buộc `Lý do hủy` từng dòng) — P3-Q13 hỏi có áp lý do cho NVL |
| VTXK-AC-01.9 | Đính kèm ảnh `.png` 3 MB và tệp `.pdf` 45 MB | Bấm `Lưu` | Lưu được (bộ loại tệp chung KHO-BR-23, **không còn chỉ pdf**) |
| VTXK-AC-01.12 | Đính kèm tệp `.exe`; hoặc một tệp 51 MB; hoặc tệp thứ 11 vào phiếu đã có 10 tệp | Chọn tệp, bấm `Lưu` | Từ chối VTXK-TB-01 (= KHO-TB-09) nêu tên tệp hoặc giới hạn 10 tệp; phiếu chưa được lưu |
| VTXK-AC-01.10 | Hai người cùng Ghi sổ một phiếu | — | KHO-AC-01.7 |
| VTXK-AC-01.11 | Bấm `Hủy` khi nhập dở | — | CH-TB-08 |

### VTXK-US-02 — Tìm và lọc phiếu xuất

> Là thủ kho, tôi muốn tìm phiếu xuất theo mã, loại, thời gian, năm tài chính, trạng thái.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| VTXK-AC-02.1 | Lọc Năm tài chính = 2026 | Tìm | Chỉ phiếu thuộc năm 2026 (năm theo ngày bắt đầu năm tài chính ở cấu hình nghiệp vụ) |
| VTXK-AC-02.2 | Lọc Loại = `Xuất hủy` | Tìm | Chỉ phiếu xuất hủy |
| VTXK-AC-02.3 | Không khớp | Tìm | CH-TB-10 |
| VTXK-AC-02.4 | Phiếu `Xuất điều chuyển` do hệ thống sinh | Mở | Xem được, không Sửa/Xoá (KHO-BR-11) |

## 4. Business Rule

| # | Luật | Vi phạm | Căn cứ |
| --- | --- | --- | --- |
| VTXK-BR-01 | Dòng xuất bắt buộc: kho xuất, NVL, số lượng, đơn vị tính xuất; **số lô** khi `Quản lý theo lô hàng` bật | CH-TB-04 | Đọc từ giao diện; mặc định tắt: quyết định 28/11 |
| VTXK-BR-02 ⏳ P3-Q12 | Loại tạo tay: `Xuất cấp phát cho Nhóm sản xuất`, `Xuất hủy`, `Xuất trả`; còn lại hệ thống sinh | KHO-TB-03 | Nguồn + giả định |
| VTXK-BR-03 ⏳ P3-Q14 | Loại `Xuất cấp phát cho Nhóm sản xuất` phải có đối tượng nhận là nhóm sản xuất; loại `Xuất cấp phát cho Nông hộ` có đối tượng nhận là nông hộ (do yêu cầu cấp phát sinh); chỉ ghi nhận xuất, **không** tạo tồn ở kho ảo của bên nhận | VTXK-TB-02 | Giả định đơn giản nhất |
| VTXK-BR-04 | Số lượng xuất không vượt tồn lô | KHO-TB-02 | KHO-BR-03 |
| VTXK-BR-05 | Hạn sử dụng lấy từ lô, không nhập tay | — | Nguồn: cột không có `*` |

## 5. Quyền (đề xuất)

`nong-nghiep.material-issues.` `read`, `create`, `update`, `delete`, **`post`**.

## 6. Dữ liệu

| Thực thể | Trường | Ghi chú |
| --- | --- | --- |
| Phiếu xuất | số phiếu, loại, thời gian xuất, đối tượng nhận (loại + id), ghi chú, tệp, trạng thái | |
| Dòng xuất | kho, NVL, lô, số lượng, đơn vị xuất | tồn, hạn lấy từ lô |

## 7. Thông báo

| # | Tình huống | Hiểu |
| --- | --- | --- |
| VTXK-TB-01 | Tệp sai loại / một tệp quá 50 MB / quá 10 tệp | Như KHO-TB-09 |
| VTXK-TB-02 | Thiếu đối tượng nhận | Phải chọn nhóm sản xuất hoặc nông hộ nhận |

Chung: `KHO-TB-01…07`.

## 8. Giả định đang dùng và câu hỏi còn mở

P3-Q03, Q04, Q05, Q06, Q07, Q08, Q12, Q13, Q14, Q16, Q20; P3-Q33, Q34 (bộ loại tệp đính kèm, KHO-BR-23).
