---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Phiếu nhập kho nguyên vật liệu — luật nghiệp vụ

> 📐 **ĐÍCH ĐẾN — CHƯA THI CÔNG.** Tiền tố mã `VTNK-`. Module `nong-nghiep` (Manager Green, nhánh `projects/manager-green/dev`), Pha 3 (kho vật tư). Luật kho dùng chung: [`../_chung-kho/business-rules.md`](../_chung-kho/business-rules.md). Nhãn `⏳ P?-Qnn` là **giả định đã chọn** theo quyết định người dùng 28/11/2026 (mọi câu còn mở lấy đề xuất mặc định đơn giản nhất): không chặn thi công, xem lại khi thử tay; câu hỏi gốc và phương án khác ở [`../_chung-kho/gia-dinh-pha-3-5.md`](../_chung-kho/gia-dinh-pha-3-5.md). Nhãn **(đọc từ giao diện)** là điều quan sát trực tiếp ở hệ thống nguồn ngày 27/11/2026.

| | |
| --- | --- |
| **Nguồn thấy** | Danh sách: Số phiếu nhập, Loại nghiệp vụ, Số lượng NVL, Ngày nhập kho, Ngày chứng từ, Trạng thái; lọc theo Thời gian, Loại nghiệp vụ, Trạng thái. Form `Thêm mới phiếu nhập kho`: Loại nghiệp vụ* (mặc định `Nhập khác`), Số phiếu nhập kho, Ngày nhập kho*, Ghi chú ≤1000, Tệp đính kèm; bộ chọn `Danh mục` + `Loại nguyên vật liệu`; bảng dòng: Kho nhập*, Tên NVL*, Số lô (Batch)*, Số lượng*, Đơn vị tính nhập*, Hạn sử dụng*; nút `Thêm dòng`, `Lưu`, `Ghi sổ`, `Hủy` |
| **Mâu thuẫn nguồn** | Bộ lọc có 6 loại nghiệp vụ (`Nhập lại`, `Nhập điều chuyển`, `Nhập khác`, `Nhập từ Nhà Cung cấp`, `Nhập từ Nhóm sản xuất`, `Chốt sổ năm tài chính`), nhưng form Thêm chỉ chọn được 3 (`Nhập lại`, `Nhập khác`, `Nhập từ Nhà Cung cấp`) — các loại còn lại có vẻ hệ thống sinh (P3-Q12). Ngày chứng từ có trên danh sách nhưng **không có** trên form Thêm |
| **Trạng thái** | Đã chốt hướng 28/11/2026, chưa thi công; mục `⏳` là giả định |

## 1. Bối cảnh và phạm vi

Ghi nhận vật tư vào kho: mua từ nhà cung cấp, nhập lại, nhập khác. Phiếu gồm nhiều dòng, mỗi dòng một kho, một vật tư, một lô.

**Có:** thêm, sửa, xoá phiếu `Khởi tạo`; Ghi sổ; tìm, lọc; đính kèm tệp.

**KHÔNG:** loại nhập do hệ thống sinh (điều chuyển, kiểm kê, chốt sổ — chứng từ gốc ở menu khác) · nhập nông sản (`../nong-san-phieu-nhap/`) · giá nhập, tiền (P3-Q09) · tồn đầu kỳ.

## 2. Từ vựng

| Thuật ngữ | Nghĩa |
| --- | --- |
| Nhập khác / Nhập lại / Nhập từ NCC / Nhập từ NSX | Chữ của nguồn; nghĩa từng loại ⏳ P3-Q13 |
| Ngày nhập kho | Ngày hàng vào kho |
| Số lượng NVL | Cột danh sách — số **dòng** hay tổng số lượng? chưa rõ ⏳ P3-Q13 |

## 3. User Story

### VTNK-US-01 — Lập phiếu nhập và ghi sổ

> Là thủ kho, tôi muốn lập phiếu nhập gồm nhiều vật tư theo lô và hạn sử dụng rồi ghi sổ, để tồn kho tăng đúng hàng vừa nhận.

Luật tăng tồn: KHO-US-01, KHO-AC-01.1…01.10 (dùng nguyên). AC riêng phiếu nhập:

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| VTNK-AC-01.1 | Form Thêm | Nhìn | `Loại nghiệp vụ` mặc định `Nhập khác`; chỉ chọn được `Nhập lại`, `Nhập khác`, `Nhập từ Nhà Cung cấp` ⏳ P3-Q12 |
| VTNK-AC-01.2 | Chọn Danh mục `Phân bón`, Loại NVL `Phân bón vô cơ` | Mở ô Tên NVL ở dòng | Chỉ hiện NVL thuộc danh mục/loại đó (bộ chọn lọc danh sách, không tự thêm dòng) |
| VTNK-AC-01.3 | Chọn NVL có đơn vị gốc `kg` | Mở ô `Đơn vị tính nhập` | Chỉ hiện đơn vị được phép ⏳ P3-Q08 |
| VTNK-AC-01.4 | Dòng 1 điền đủ | Bấm `Thêm dòng` | Có dòng 2 trống, dòng 1 giữ nguyên |
| VTNK-AC-01.5 | Phiếu có 3 dòng | Xoá dòng 2 | Còn 2 dòng, STT đánh lại |
| VTNK-AC-01.6 | Hạn sử dụng **trước** Ngày nhập kho | Lưu | Từ chối VTNK-TB-01; **chưa quyết** có chặn hay không — P3-Q10 (đề xuất chặn) |
| VTNK-AC-01.7 | Ô `Số phiếu nhập kho` | Nhìn | Hiện "Tự sinh khi lưu" (KHO-AC-03.1), không gõ được |
| VTNK-AC-01.11 | Form Thêm | Nhìn ngày | Chỉ **một** ngày: `Ngày nhập kho` (ngày chứng từ duy nhất, KHO-BR-21); **không** có `Ngày chứng từ` riêng |
| VTNK-AC-01.12 ⏳ P3-Q13 | Loại `Nhập lại` | Lập phiếu | Là loại tạo tay như `Nhập khác` (nhận lại vật tư đã xuất); **không** buộc chọn phiếu xuất gốc ở bản đầu |
| VTNK-AC-01.8 | Đính kèm tệp `.exe`; hoặc một tệp 51 MB; hoặc tệp thứ 11 vào phiếu đã có 10 tệp | Chọn tệp, bấm `Lưu` | Từ chối VTNK-TB-02 (= KHO-TB-09, KHO-BR-23) nêu tên tệp hoặc giới hạn 10 tệp; phiếu chưa được lưu |
| VTNK-AC-01.13 | Đính 10 tệp `.pdf`, mỗi tệp 40 MB (tổng 400 MB) | Bấm `Lưu`, rồi mở lại phiếu | Lưu được; mở lại thấy đủ 10 tệp (**không** có trần tổng dung lượng — KHO-BR-23) |
| VTNK-AC-01.9 | Bấm `Hủy` khi đã nhập dở | — | Hỏi bỏ thay đổi (CH-TB-08) |
| VTNK-AC-01.10 | `Quản lý theo lô hàng` bật; hai dòng cùng (kho, NVL, lô) trong một phiếu | Ghi sổ | Cả hai cộng vào cùng một lô; tồn = tổng |

### VTNK-US-02 — Tìm và lọc phiếu nhập

> Là thủ kho, tôi muốn tìm phiếu theo số phiếu, thời gian, loại, trạng thái.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| VTNK-AC-02.1 | Có phiếu `PN-…-001` | Gõ một phần số phiếu, `Tìm kiếm` | Hiện đúng phiếu khớp |
| VTNK-AC-02.2 | Lọc Thời gian từ–đến | Tìm | Chỉ phiếu có `Ngày nhập kho` trong khoảng (đầu mút gồm) ⏳ (ngày nào được lọc — nguồn ghi "Thời gian") |
| VTNK-AC-02.3 | Lọc Trạng thái `Đã ghi sổ` | Tìm | Chỉ phiếu đã ghi sổ |
| VTNK-AC-02.4 | Không khớp | Tìm | CH-TB-10 |
| VTNK-AC-02.5 | Có phiếu loại `Nhập điều chuyển` do hệ thống sinh | Mở | Xem được; không Sửa/Xoá (KHO-BR-11) |

## 4. Business Rule

| # | Luật | Vi phạm | Căn cứ |
| --- | --- | --- | --- |
| VTNK-BR-01 | Dòng nhập **bắt buộc**: kho nhập, NVL, số lượng, đơn vị tính nhập; **số lô** khi `Quản lý theo lô hàng` bật; **hạn sử dụng** khi `Quản lý hạn sử dụng` bật (mặc định cả hai tắt, KHO-BR-18); cùng lô khác hạn bị từ chối (KHO-BR-17) | CH-TB-04, KHO-TB-08 | Đọc từ giao diện (dấu `*` ở nguồn đang bật công tắc); mặc định tắt: quyết định 28/11 |
| VTNK-BR-02 ⏳ P3-Q12 | Loại tạo tay: `Nhập lại`, `Nhập khác`, `Nhập từ Nhà Cung cấp`; còn lại do hệ thống sinh | KHO-TB-03 | Nguồn (form) + giả định |
| VTNK-BR-03 ⏳ P3-Q10 | Hạn sử dụng không trước ngày nhập kho | VTNK-TB-01 | Giả định |
| VTNK-BR-04 | Chỉ chọn được kho `Hoạt động` và NVL `Hoạt động` | — | KHO-BR-08 |
| VTNK-BR-05 | Phiếu có ≥ 1 dòng | KHO-TB-01 | KHO-BR-01 |

## 5. Quyền (đề xuất)

`nong-nghiep.material-receipts.` `read`, `create`, `update`, `delete`, **`post`**, `export` (chưa thấy trong nguồn, chỉ đề xuất).

## 6. Dữ liệu

| Thực thể | Trường | Ghi chú |
| --- | --- | --- |
| Phiếu nhập | số phiếu, loại nghiệp vụ, ngày nhập kho, ngày chứng từ (?), ghi chú, tệp, trạng thái | ngày chứng từ: P3-Q12 |
| Dòng nhập | kho, NVL, số lô, số lượng, đơn vị nhập, hạn sử dụng | |

## 7. Thông báo

| # | Tình huống | Hiểu |
| --- | --- | --- |
| VTNK-TB-01 | Hạn sử dụng trước ngày nhập | Nêu dòng sai |
| VTNK-TB-02 | Tệp sai loại / một tệp quá 50 MB / quá 10 tệp | Như KHO-TB-09 |
| VTNK-TB-03 | Ghi sổ thành công | Đã ghi sổ; nêu số dòng |

Chung: `KHO-TB-01…07`, `CH-TB`.

## 8. Giả định đang dùng và câu hỏi còn mở

P3-Q02, Q05, Q07, Q08, Q10, Q12, Q13, Q15, Q16; P3-Q33, Q34 (bộ loại tệp đính kèm, KHO-BR-23).
