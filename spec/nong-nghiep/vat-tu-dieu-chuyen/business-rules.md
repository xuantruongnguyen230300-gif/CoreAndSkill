---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Phiếu điều chuyển kho nguyên vật liệu — luật nghiệp vụ

> 📐 **ĐÍCH ĐẾN — CHƯA THI CÔNG.** Tiền tố mã `VTDC-`. Module `nong-nghiep` (Manager Green, nhánh `projects/manager-green/dev`), Pha 3 (kho vật tư). Luật kho dùng chung: [`../_chung-kho/business-rules.md`](../_chung-kho/business-rules.md). Nhãn `⏳ P?-Qnn` là **giả định đã chọn** theo quyết định người dùng 28/11/2026 (mọi câu còn mở lấy đề xuất mặc định đơn giản nhất): không chặn thi công, xem lại khi thử tay; câu hỏi gốc và phương án khác ở [`../_chung-kho/gia-dinh-pha-3-5.md`](../_chung-kho/gia-dinh-pha-3-5.md). Nhãn **(đọc từ giao diện)** là điều quan sát trực tiếp ở hệ thống nguồn ngày 27/11/2026.

| | |
| --- | --- |
| **Nguồn thấy** | Menu tên `Phiếu yêu cầu điều chuyển kho`, màn tên `Phiếu điều chuyển kho`. Danh sách: Số phiếu điều chuyển, Số lượng NVL, Ngày điều chuyển, Trạng thái (`Khởi tạo` / `Đã điều chuyển`). Form: Số phiếu điều chuyển, Ngày điều chuyển*, Ghi chú ≤1000, Tệp (doc, docx, pdf, png, jpeg, csv; ≤50 MB); bảng dòng: **Kho xuất***, Tên NVL*, Số lô*, Hạn sử dụng, Số lượng*, ĐVT xuất kho*, **Kho nhập***, ĐVT nhập kho*; nút `Thêm dòng`, `Huỷ`, **`Lưu`** (không có `Ghi sổ`) |
| **Mâu thuẫn nguồn** | Tên menu là "yêu cầu" điều chuyển nhưng trạng thái chỉ `Khởi tạo` → `Đã điều chuyển`, không có bước duyệt. Mỗi **dòng** có kho xuất và kho nhập riêng (một phiếu có thể chuyển nhiều cặp kho) |
| **Trạng thái** | Đã chốt hướng 28/11/2026, chưa thi công; mục `⏳` là giả định |

## 1. Bối cảnh và phạm vi

Chuyển vật tư từ kho này sang kho khác của đơn vị.

**Có:** lập, sửa, xoá phiếu `Khởi tạo`; thực hiện điều chuyển; tìm, lọc.

**KHÔNG:** điều chuyển nông sản (`../nong-san-dieu-chuyen/`, có bước chờ duyệt kho nhận) · điều chuyển giữa các đơn vị khác nhau (P5-Q08) · vận chuyển, hàng đang đi đường.

## 2. Từ vựng

| Thuật ngữ | Nghĩa |
| --- | --- |
| Đã điều chuyển | Hàng đã trừ khỏi kho xuất và cộng vào kho nhập ⏳ P3-Q17 |
| ĐVT xuất / ĐVT nhập | Đơn vị tính ở kho xuất / kho nhập; quy đổi ⏳ P3-Q08 |

## 3. User Story

### VTDC-US-01 — Điều chuyển vật tư giữa kho

> Là thủ kho, tôi muốn chuyển vật tư từ kho này sang kho khác, để số tồn mỗi kho khớp thực tế sau khi chuyển. ⏳ P3-Q17

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| VTDC-AC-01.1 ⏳ P3-Q17 | Kho A tồn L01 = 100; dòng: Kho xuất A, L01, 30, Kho nhập B; phiếu `Khởi tạo` | Bấm `Lưu` | Trạng thái `Khởi tạo`; tồn A, B **không đổi** |
| VTDC-AC-01.2 ⏳ P3-Q17 | Như trên | Bấm `Điều chuyển` (tên nút do spec màn đặt; nguồn chỉ có `Lưu`) | `Đã điều chuyển`; tồn A L01 = 70; tồn B L01 = 30 (cùng số lô và hạn sử dụng) |
| VTDC-AC-01.3 ⏳ P3-Q04 | Kho A tồn L01 = 100 | Điều chuyển 150 | Từ chối KHO-TB-02; không kho nào đổi |
| VTDC-AC-01.4 | Kho xuất = Kho nhập ở một dòng | Lưu | Từ chối VTDC-TB-01 |
| VTDC-AC-01.5 | Kho nhập đang `Ngừng hoạt động` | Chọn kho nhập | Không chọn được (KHO-BR-08) |
| VTDC-AC-01.6 ⏳ P3-Q08 | Dòng: ĐVT xuất `tạ`, ĐVT nhập `kg` | Điều chuyển 1 tạ | Kho nhập tăng theo quy đổi bảng danh mục; nếu chưa có quy đổi → KHO-TB-06 |
| VTDC-AC-01.7 | Phiếu `Đã điều chuyển` | Mở | Không Sửa, Xoá (KHO-BR-05) |
| VTDC-AC-01.11 ⏳ P3-Q17 | Đơn vị chưa có kho nào | Mở màn Điều chuyển vật tư | Vẫn có nút Thêm (nguồn không báo điều kiện kho vật lý như nông sản); lập phiếu cần kho xuất ≠ kho nhập, cả hai `Hoạt động` |
| VTDC-AC-01.8 | Phiếu không dòng | Lưu | KHO-TB-01 |
| VTDC-AC-01.9 | Hai người cùng thực hiện một phiếu | — | Chỉ một lần có hiệu lực (KHO-AC-01.7) |
| VTDC-AC-01.10 ⏳ P3-Q17 | Lô L01 dùng ở kho nhập đã tồn có cùng L01 | Điều chuyển | Cộng dồn vào lô L01 sẵn có |
| VTDC-AC-01.12 | Đính tệp `.pdf` 20 MB và ảnh `.png` 3 MB vào phiếu `Khởi tạo` | Bấm `Lưu`, rồi mở lại | Lưu được; mở lại thấy đủ hai tệp (bộ loại tệp chung KHO-BR-23) |
| VTDC-AC-01.13 | Đính tệp `.exe`; hoặc một tệp 51 MB; hoặc tệp thứ 11 vào phiếu đã có 10 tệp | Chọn tệp, bấm `Lưu` | Từ chối KHO-TB-09 nêu tên tệp hoặc giới hạn 10 tệp; phiếu chưa được lưu |
| VTDC-AC-01.14 | Phiếu `Đã điều chuyển` có tệp | Mở | Xem và tải được tệp; **không** thêm, bớt tệp (KHO-BR-05) |

### VTDC-US-02 — Tìm phiếu điều chuyển

> Là thủ kho, tôi muốn tìm theo mã phiếu, ngày điều chuyển, trạng thái.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| VTDC-AC-02.1 | Lọc `Đã điều chuyển` | Tìm | Chỉ phiếu đã điều chuyển |
| VTDC-AC-02.2 | Không khớp | Tìm | CH-TB-10 |
| VTDC-AC-02.3 | Cột `Số lượng NVL` | Nhìn | Hiện số liệu theo nghĩa ⏳ P3-Q13 (số dòng hay tổng số lượng) |

## 4. Business Rule

| # | Luật | Vi phạm | Căn cứ |
| --- | --- | --- | --- |
| VTDC-BR-01 | Mỗi dòng: kho xuất, NVL, số lượng, ĐVT xuất, kho nhập, ĐVT nhập **bắt buộc**; **lô** khi `Quản lý theo lô hàng` bật | CH-TB-04 | Đọc từ giao diện; mặc định tắt: quyết định 28/11 |
| VTDC-BR-02 | Kho xuất ≠ kho nhập | VTDC-TB-01 | Hiển nhiên về nghiệp vụ; BA đề nghị |
| VTDC-BR-03 ⏳ P3-Q17 | Điều chuyển **một bước**, không cần kho nhận duyệt (khác nông sản) | — | Nguồn thiếu nút duyệt; giả định |
| VTDC-BR-04 ⏳ P3-Q17 | Số lượng nhập vào kho nhập = số lượng xuất sau quy đổi; **hao hụt khi chuyển không ghi** | — | Giả định |

## 5. Quyền (đề xuất)

`nong-nghiep.material-transfers.` `read`, `create`, `update`, `delete`, **`post`** (thực hiện điều chuyển).

## 6. Dữ liệu

| Thực thể | Trường |
| --- | --- |
| Phiếu điều chuyển | số phiếu, ngày điều chuyển, ghi chú, tệp, trạng thái |
| Dòng | kho xuất, NVL, lô, hạn, số lượng, ĐVT xuất, kho nhập, ĐVT nhập |

## 7. Thông báo

| # | Tình huống | Hiểu |
| --- | --- | --- |
| VTDC-TB-01 | Kho xuất trùng kho nhập | Hai kho phải khác nhau; nêu dòng |

Chung: `KHO-TB-01…07`.

## 8. Giả định đang dùng và câu hỏi còn mở

P3-Q04, Q05, Q07, Q08, Q13, Q17; P3-Q33, Q34 (bộ loại tệp đính kèm, KHO-BR-23; nguồn từng nhận `.doc` và `csv`).
