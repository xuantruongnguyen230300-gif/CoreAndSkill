---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Điều chuyển kho nông sản — luật nghiệp vụ

> 📐 **ĐÍCH ĐẾN — CHƯA THI CÔNG.** Tiền tố mã `NSDC-`. Module `nong-nghiep` (Manager Green, nhánh `projects/manager-green/dev`), Pha 5 (kho nông sản). Luật kho dùng chung: [`../_chung-kho/business-rules.md`](../_chung-kho/business-rules.md). Nhãn `⏳ P?-Qnn` là **giả định đã chọn** theo quyết định người dùng 28/11/2026 (mọi câu còn mở lấy đề xuất mặc định đơn giản nhất): không chặn thi công, xem lại khi thử tay; câu hỏi gốc và phương án khác ở [`../_chung-kho/gia-dinh-pha-3-5.md`](../_chung-kho/gia-dinh-pha-3-5.md). Nhãn **(đọc từ giao diện)** là điều quan sát trực tiếp ở hệ thống nguồn ngày 27/11/2026.

| | |
| --- | --- |
| **Nguồn thấy** | Màn `Điều chuyển kho` (menu cùng tên). Danh sách: Số phiếu điều chuyển, Số lượng nông sản, Ngày điều chuyển, **Ghi chú**, Trạng thái (`Khởi tạo` / `Đã điều chuyển`); lọc Thời gian, Trạng thái. Khi đọc, màn hiện tiêu đề `Lỗi` — có thể trang chưa tải đúng; **chưa đọc được form** |
| **Đã đọc (27/11/2026)** | Khi mở màn ở tài khoản đọc hiện: **"Không khả dụng chức năng Lập điều chuyển — Hệ thống hiện tại chỉ ghi nhận 0 Kho vật lý đang hoạt động. Cần có tối thiểu 2 Kho vật lý hoạt động để thực hiện điều chuyển kho nông sản."** và thông báo `Lỗi`: "Tính năng này chỉ khả dụng khi cấu hình Kho vật lý." Không có nút `Thêm mới` khi chưa đủ điều kiện. Danh sách: Số phiếu điều chuyển, Số lượng nông sản, Ngày điều chuyển, Ghi chú, Trạng thái, Thao tác. (Điều chuyển **vật tư** ở tài khoản này vẫn hiện nút `Thêm mới`, không thấy điều kiện này.) |
| **Từ nguồn khác** | Phiếu nhập nông sản có loại `Nhập điều chuyển` và trạng thái `Chờ duyệt kho nhận`; phiếu xuất có `Xuất điều chuyển` ⇒ điều chuyển nông sản **có thể** sinh hai chứng từ và có bước kho nhận duyệt (P5-Q06). Điều chuyển vật tư thì chỉ `Khởi tạo` → `Đã điều chuyển` |
| **Tệp đính kèm** | Form điều chuyển nông sản chưa đọc được nên **nguồn không cho biết** có khối tệp. Người dùng chốt 02/12/2026: **có khối tệp**, như điều chuyển vật tư và mọi chứng từ kho (KHO-BR-23) |
| **Trạng thái** | Đã chốt hướng 28/11/2026, chưa thi công; mục `⏳` là giả định |

## 1. Bối cảnh và phạm vi

Chuyển nông sản từ kho này sang kho khác.

**Có:** lập phiếu; thực hiện điều chuyển; kho nhận duyệt (giả định); tìm, lọc.

**KHÔNG:** chuyển vật tư · chuyển giữa các đơn vị khác nhau (P5-Q08) · vận tải.

## 2. User Story

### NSDC-US-01 — Điều chuyển nông sản và duyệt ở kho nhận

> Là thủ kho, tôi muốn chuyển nông sản sang kho khác và kho nhận xác nhận đã nhận, để tồn mỗi kho đúng hàng thật có. ⏳ P5-Q06, P5-Q07

Phiếu có cấu trúc dòng như `../vat-tu-dieu-chuyen/` (kho xuất, sản phẩm, lô, số lượng, ĐVT, kho nhận, phân loại, mùa vụ) — **giả định**, form chưa đọc.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| NSDC-AC-01.1 ⏳ P5-Q06 | Kho A tồn L01 = 100; phiếu `Khởi tạo` chuyển 30 sang Kho B | Bấm `Lưu` | Tồn A, B **không đổi** |
| NSDC-AC-01.2 ⏳ P5-Q06 | Như trên | Thực hiện điều chuyển | `Đã điều chuyển`; sinh `Xuất điều chuyển` đã ghi sổ (A còn 70) và `Nhập điều chuyển` ở `Chờ duyệt kho nhận` cho Kho B (B **chưa** tăng) |
| NSDC-AC-01.3 ⏳ P5-Q06 | Phiếu nhập `Chờ duyệt kho nhận` | Kho B duyệt | `Đã ghi sổ`; B tăng 30 |
| NSDC-AC-01.4 ⏳ P5-Q07 | Kho B từ chối | Xác nhận | **Giả định** (đề xuất: hàng về lại Kho A bằng chứng từ ngược sinh tự động, ghi lý do) |
| NSDC-AC-01.5 ⏳ P5-Q06 | Hàng đã xuất khỏi A, chưa duyệt ở B | Xem tồn | A = 70; B chưa tăng; số 30 "đang chuyển" hiện ở phiếu, **không** tính vào kho nào |
| NSDC-AC-01.6 ⏳ P3-Q04 | A tồn 100 | Chuyển 150 | Từ chối KHO-TB-02 |
| NSDC-AC-01.7 | Kho xuất = kho nhận | Lưu | Từ chối VTDC-TB-01 |
| NSDC-AC-01.8 | Phiếu `Đã điều chuyển` | Sửa, xoá | Không được |
| NSDC-AC-01.9 ⏳ P5-Q06 | Tài khoản không có quyền duyệt kho nhận | Mở phiếu nhập chờ duyệt | Không có nút duyệt |
| NSDC-AC-01.10 | Cột `Ghi chú` ở danh sách | Nhìn | Hiện ghi chú của phiếu (theo nguồn) |
| NSDC-AC-01.11 | Phiếu điều chuyển nông sản `Khởi tạo` (có **khối tệp**, như mọi chứng từ kho — KHO-BR-23) | Đính tệp `.pdf` 20 MB và ảnh `.png` 3 MB, bấm `Lưu`, rồi mở lại | Lưu được; mở lại thấy đủ hai tệp |
| NSDC-AC-01.12 ⏳ P5-Q14 | Phiếu điều chuyển có tệp, đã `Đã điều chuyển` | Người duyệt kho nhận **chỉ có** quyền `receive-approve` (không có quyền đọc điều chuyển nông sản) mở phiếu nhập `Nhập điều chuyển` chờ duyệt | Phiếu nhập **không có** khối tệp; không xem được tệp của phiếu điều chuyển (**giả định**, chưa xác nhận) |
| NSDC-AC-01.13 | Đính tệp `.exe`; hoặc một tệp 51 MB; hoặc tệp thứ 11 vào phiếu đã có 10 tệp | Chọn tệp, bấm `Lưu` | Từ chối KHO-TB-09 nêu tên tệp hoặc giới hạn 10 tệp; phiếu chưa được lưu |

### NSDC-US-03 — Điều kiện được lập điều chuyển nông sản

> Là thủ kho, tôi muốn biết khi nào lập được điều chuyển, để không thao tác vô ích. *(đọc từ giao diện)*

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| NSDC-AC-03.1 | Đơn vị có 0 kho vật lý đang hoạt động | Mở màn Điều chuyển kho | Hiện thông báo "Không khả dụng chức năng Lập điều chuyển" nêu số kho vật lý đang hoạt động (0) và yêu cầu tối thiểu 2; **không** có nút lập phiếu |
| NSDC-AC-03.2 | Đơn vị có đúng 1 kho vật lý đang hoạt động | Mở màn | Như trên, nêu 1 kho |
| NSDC-AC-03.3 | Đơn vị có 2 kho vật lý đang hoạt động | Mở màn | Có nút lập phiếu |
| NSDC-AC-03.4 | Kho công ty cấu hình là `Kho ảo` | Mở màn | Hiện "Tính năng này chỉ khả dụng khi cấu hình Kho vật lý"; không lập được |
| NSDC-AC-03.5 | Một trong hai kho vật lý chuyển sang `Ngừng hoạt động` (còn 1) | Mở màn | Như NSDC-AC-03.2 |
| NSDC-AC-03.6 ⏳ P3-Q17 | Điều chuyển **vật tư** | Đơn vị có 0 kho vật lý | **Không** áp điều kiện ≥ 2 kho vật lý (nguồn không báo; giả định đơn giản nhất); chỉ cần kho xuất ≠ kho nhập, cả hai `Hoạt động` |

### NSDC-US-02 — Tìm phiếu điều chuyển

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| NSDC-AC-02.1 | Lọc `Khởi tạo` | Tìm | Chỉ phiếu chưa thực hiện |
| NSDC-AC-02.2 | Không khớp | Tìm | CH-TB-10 |

## 3. Business Rule

| # | Luật | Vi phạm | Căn cứ |
| --- | --- | --- | --- |
| NSDC-BR-01 | Kho xuất ≠ kho nhận | VTDC-TB-01 | BA đề nghị |
| NSDC-BR-04 | Điều chuyển nông sản **chỉ giữa các kho vật lý** và cần **tối thiểu 2 kho vật lý đang hoạt động**; kho ảo không tham gia | NSDC-TB-02 | Đọc từ giao diện |
| NSDC-BR-02 ⏳ P5-Q06 | Điều chuyển nông sản **hai bước**: xuất (trừ ngay) → nhập chờ kho nhận duyệt (cộng khi duyệt) | — | Nguồn gợi ý (trạng thái, loại); giả định |
| NSDC-BR-03 ⏳ P5-Q07 | Hàng đang chuyển không thuộc kho nào; từ chối thì hoàn về kho xuất | — | Giả định |

## 4. Quyền (đề xuất)

`nong-nghiep.produce-transfers.` `read`, `create`, `update`, `delete`, **`post`**; duyệt kho nhận: `nong-nghiep.produce-receipts.receive-approve`.

## 5. Dữ liệu

Phiếu điều chuyển (số phiếu, ngày, ghi chú, **tệp**, trạng thái) + dòng; liên kết hai chứng từ sinh ra (`Xuất điều chuyển`, `Nhập điều chuyển`).

## 6. Thông báo

`VTDC-TB-01`, `KHO-TB-01…07`, `KHO-TB-09` (tệp); thêm `NSDC-TB-01`: kho nhận chưa duyệt (nêu phiếu nhập chờ); `NSDC-TB-02`: không đủ kho vật lý (nêu số kho đang có và số tối thiểu 2).

## 7. Giả định đang dùng và câu hỏi còn mở

P5-Q06, Q07, Q08, Q14 (tệp ở phiếu nào); P3-Q04, Q05, Q07; P3-Q33, Q34 (bộ loại tệp đính kèm, KHO-BR-23).
