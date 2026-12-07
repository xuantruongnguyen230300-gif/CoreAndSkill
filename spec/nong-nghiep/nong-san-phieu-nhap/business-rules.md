---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Phiếu nhập kho nông sản — luật nghiệp vụ

> 📐 **ĐÍCH ĐẾN — CHƯA THI CÔNG.** Tiền tố mã `NSNK-`. Module `nong-nghiep` (Manager Green, nhánh `projects/manager-green/dev`), Pha 5 (kho nông sản). Luật kho dùng chung: [`../_chung-kho/business-rules.md`](../_chung-kho/business-rules.md). Nhãn `⏳ P?-Qnn` là **giả định đã chọn** theo quyết định người dùng 28/11/2026 (mọi câu còn mở lấy đề xuất mặc định đơn giản nhất): không chặn thi công, xem lại khi thử tay; câu hỏi gốc và phương án khác ở [`../_chung-kho/gia-dinh-pha-3-5.md`](../_chung-kho/gia-dinh-pha-3-5.md). Nhãn **(đọc từ giao diện)** là điều quan sát trực tiếp ở hệ thống nguồn ngày 27/11/2026.

| | |
| --- | --- |
| **Nguồn thấy** | Danh sách: Số phiếu nhập, Loại nghiệp vụ, Kho nhận, Tổng khối lượng, Ngày nhập kho, Trạng thái (`Khởi tạo` / **`Chờ duyệt kho nhận`** / `Đã ghi sổ`); lọc Ngày nhập kho từ–đến, Loại nghiệp vụ (`Nhập lại`, `Nhập thu mua`, `Nhập từ Nhóm sản xuất`, `Nhập điều chuyển`, `Nhập kiểm kê`, `Nhập khác`, `Nhập thu hoạch`), Trạng thái. Form: Loại nghiệp vụ* (mặc định `Nhập khác`; chọn được `Nhập lại`, `Nhập khác`), Số phiếu nhập* ("Hệ thống tự sinh"), Kho nhận*, Ngày nhập kho*, **Nguồn nhập/Đối tượng giao*** (`Thu mua từ Đại lý`, `Thu mua từ Nông hộ liên kết`, `Nhập mua từ Nhà cung cấp / Đối tác ngoài`), Ngày chứng từ, Ghi chú ≤500, tệp (≤5 tệp pdf/xlsx/png/jpeg, ≤50 MB); dòng: Tên sản phẩm*, Số lô hàng*, ĐVT, Số lượng*, **Phân loại sản phẩm**, **Mùa vụ**, Hạn sử dụng (không `*`); nút `Thêm dòng`, `Hủy`, `Lưu nháp`, `Ghi sổ` |
| **Mâu thuẫn nguồn** | Bộ lọc 7 loại, form chọn tay 2 loại (các loại `thu mua`, `thu hoạch`, `từ NSX`, `điều chuyển`, `kiểm kê` — hệ thống sinh? P5-Q05). `Số phiếu nhập*` bắt buộc nhưng tự sinh. `Hạn sử dụng` **không bắt buộc** ở nông sản, bắt buộc ở vật tư (P5-Q11) |
| **Trạng thái** | Đã chốt hướng 28/11/2026, chưa thi công; mục `⏳` là giả định |

## 1. Bối cảnh và phạm vi

Ghi nhận nông sản vào kho: thu mua, thu hoạch, từ nhóm sản xuất, điều chuyển, kiểm kê, nhập khác.

**Có:** lập, sửa, xoá phiếu `Khởi tạo`; Ghi sổ; phiếu `Chờ duyệt kho nhận`; tìm, lọc.

**KHÔNG:** thu mua, thu hoạch (Pha 4 — chỉ **liên kết** ở P5-Q05) · điều chuyển (`../nong-san-dieu-chuyen/`) · kiểm kê · nhập vật tư.

## 2. Từ vựng

| Thuật ngữ | Nghĩa |
| --- | --- |
| Chờ duyệt kho nhận | Phiếu nhập đã lập nhưng kho nhận chưa xác nhận ⏳ P5-Q06 |
| Nguồn nhập / Đối tượng giao | Ai giao hàng: đại lý, nông hộ liên kết, nhà cung cấp/đối tác ngoài |
| Tổng khối lượng | Tổng số lượng các dòng (đơn vị ⏳ P5-Q11/ P3-Q08) |

## 3. User Story

### NSNK-US-01 — Lập phiếu nhập nông sản và ghi sổ

> Là thủ kho nông sản, tôi muốn lập phiếu nhập theo lô, phân loại, mùa vụ rồi ghi sổ, để tồn nông sản tăng đúng và truy được mùa vụ.

Luật tăng tồn: KHO-AC-01.1…01.10. AC riêng:

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| NSNK-AC-01.1 ⏳ P5-Q05 | Form Thêm | Mở ô Loại nghiệp vụ | Chỉ có `Nhập lại`, `Nhập khác` |
| NSNK-AC-01.2 | Chưa chọn Kho nhận | Ghi sổ | Từ chối, đúng ô |
| NSNK-AC-01.3 | Chưa chọn Nguồn nhập/Đối tượng giao | Lưu nháp | Từ chối, đúng ô (bắt buộc theo nguồn) |
| NSNK-AC-01.4 | `Quản lý hạn sử dụng / Hạn bảo quản` **tắt** (giá trị hiện có ở tài khoản đọc) | Dòng không nhập Hạn sử dụng, Ghi sổ | Được; lô không có hạn |
| NSNK-AC-01.4a ⏳ P5-Q11 | `Quản lý hạn sử dụng / Hạn bảo quản` **bật** | Dòng không nhập Hạn sử dụng, Ghi sổ | Từ chối, đúng ô: **bắt buộc khi công tắc bật**, nhất quán với vật tư (giả định: nguồn không đánh `*` ở cột hạn của nông sản) |
| NSNK-AC-01.5 | `Quản lý theo Phân loại sản phẩm` **bật**; dòng không chọn phân loại | Lưu | Từ chối, đúng ô (công tắc ghi "bắt buộc ghi nhận phân loại khi nhập kho"); đọc từ giao diện |
| NSNK-AC-01.5a ⏳ P5-Q02 | Phân loại bật; dòng chọn phân loại `Loại 1` | Ghi sổ | Tồn tách theo phân loại (cùng lô khác phân loại là hai dòng tồn) — **chiều tồn hay chỉ nhãn**: P5-Q02 |
| NSNK-AC-01.6 | `Theo dõi kho theo mùa vụ` **bật**; nhập Cải ngọt cho mùa vụ M1 100 kg, cho M2 50 kg | Ghi sổ cả hai | Tồn tách theo mùa vụ: M1 = 100, M2 = 50 (đọc từ giao diện: "theo dõi nhập, xuất, kiểm kê, tồn kho đầu kỳ theo từng mùa vụ") |
| NSNK-AC-01.7 | Mùa vụ chọn thuộc nhóm SX khác kho | — | **Giả định** có chặn — P5-Q03 |
| NSNK-AC-01.8 | Đính kèm tệp `.exe`; hoặc một tệp 51 MB; hoặc tệp thứ 11 vào phiếu đã có 10 tệp | Chọn tệp, bấm `Lưu nháp` | Từ chối NSNK-TB-01 (= KHO-TB-09, KHO-BR-23) nêu tên tệp hoặc giới hạn 10 tệp; phiếu chưa được lưu |
| NSNK-AC-01.9 | Đính kèm tệp `.docx` 2 MB và 8 tệp `.pdf` mỗi tệp 40 MB (tổng trên 300 MB) | Bấm `Lưu nháp`, rồi mở lại | Lưu được; mở lại thấy đủ 9 tệp (bộ loại tệp chung KHO-BR-23: nhận `.docx`, **không** trần tổng dung lượng) |
| NSNK-AC-01.11 | Form Thêm | Nhìn ngày | Chỉ **một** ngày: `Ngày nhập kho` (KHO-BR-21); nguồn có thêm `Ngày chứng từ` — **bỏ** (giả định đơn giản nhất) |
| NSNK-AC-01.10 | Cột `Tổng khối lượng` | Nhìn danh sách | Bằng tổng số lượng các dòng |

### NSNK-US-02 — Nhập từ thu mua, thu hoạch

> Là thủ kho, tôi muốn nhập kho đúng lượng đã thu mua hoặc thu hoạch, để khối lượng trên kho khớp chứng từ nguồn. ⏳ P5-Q05

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| NSNK-AC-02.1 ⏳ P5-Q05 | Phiếu thu mua `Hoàn thành` 120 kg chưa nhập kho | Lập phiếu `Nhập thu mua` chọn phiếu thu mua đó | Dòng tự điền sản phẩm, số lượng 120, hạn sử dụng từ phiếu thu mua; thủ kho nhập Kho nhận và Số lô |
| NSNK-AC-02.2 ⏳ P5-Q05 | Phiếu thu mua 120 kg đã nhập kho đủ | Lập thêm phiếu nhập từ nó | Từ chối NSNK-TB-02 (đã nhập đủ) |
| NSNK-AC-02.3 ⏳ P5-Q05 | Phiếu thu mua 120 kg | Lập phiếu nhập 130 | Từ chối NSNK-TB-02 (vượt) |
| NSNK-AC-02.4 ⏳ P5-Q05 | Phiếu thu mua **nháp** | Chọn làm nguồn | Không chọn được |
| NSNK-AC-02.5 ⏳ P5-Q05 | Phiếu nhập `Nhập thu mua` đã ghi sổ | Xem phiếu thu mua nguồn | Hiện đã nhập kho bao nhiêu |

### NSNK-US-03 — Phiếu chờ duyệt kho nhận

> Là người phụ trách kho nhận, tôi muốn xác nhận hàng chuyển đến, để chỉ khi tôi xác nhận tồn kho mình mới tăng. ⏳ P5-Q06, P5-Q07

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| NSNK-AC-03.1 ⏳ P5-Q06 | Phiếu `Nhập điều chuyển` `Chờ duyệt kho nhận` cho Kho B | Người có quyền `receive-approve` ở Kho B duyệt | `Đã ghi sổ`; tồn Kho B tăng |
| NSNK-AC-03.2 ⏳ P5-Q06 | Phiếu chờ duyệt | Xem tồn Kho B | **Chưa** tăng |
| NSNK-AC-03.3 ⏳ P5-Q06 | Tài khoản không có quyền `receive-approve` | Mở phiếu | Không có nút duyệt |
| NSNK-AC-03.7 ⏳ P5-Q06 | Phiếu chờ của Kho B (người phụ trách: P1) và của Kho C (người phụ trách: P2); P1 có `receive-approve` | P1 mở phiếu của Kho B, rồi phiếu của Kho C | Duyệt được phiếu Kho B; **không** duyệt được phiếu Kho C (không có nút; địa chỉ chi tiết trả CH-TB-11 kiểu) |
| NSNK-AC-03.8 ⏳ P5-Q06 | Tài khoản quản trị đơn vị (cờ bypass của Core) | Mở phiếu chờ của kho bất kỳ | Duyệt được mọi kho |
| NSNK-AC-03.9 ⏳ P5-Q06 | Kho B đổi người phụ trách từ P1 sang P3 khi phiếu đang chờ | P1 rồi P3 mở phiếu | Chỉ P3 duyệt được (theo người phụ trách **hiện tại**) |
| NSNK-AC-03.4 ⏳ P5-Q07 | Kho B từ chối nhận | Từ chối kèm lý do | **Giả định** — hàng về lại Kho A (đề xuất) |
| NSNK-AC-03.5 | Hai người cùng duyệt | — | Người sau thấy KHO-TB-04 |
| NSNK-AC-03.6 ⏳ P5-Q06 | Phiếu `Chờ duyệt kho nhận` | Sửa, xoá | Không được (KHO-BR-11) |

## 4. Business Rule

| # | Luật | Vi phạm | Căn cứ |
| --- | --- | --- | --- |
| NSNK-BR-01 | Bắt buộc: loại nghiệp vụ, kho nhận, ngày nhập, nguồn nhập; dòng: sản phẩm, số lượng; **số lô** khi `Quản lý theo lô hàng` bật; **phân loại** khi công tắc phân loại bật; **mùa vụ** khi `Theo dõi kho theo mùa vụ` bật. Số phiếu **tự sinh khi Lưu** (ô hiện "Tự sinh khi lưu") | CH-TB-04 | Đọc từ giao diện; mặc định tắt: quyết định 28/11 |
| NSNK-BR-02 ⏳ P5-Q05 | Loại tạo tay: `Nhập lại`, `Nhập khác`; các loại khác hệ thống sinh hoặc buộc chọn chứng từ nguồn | KHO-TB-03 | Nguồn + giả định |
| NSNK-BR-03 ⏳ P5-Q05 | Số lượng nhập từ phiếu thu mua/thu hoạch cộng dồn **không vượt** số lượng nguồn | NSNK-TB-03 | Duyệt phiếu của kho không phụ trách | Chỉ người phụ trách kho nhận hoặc quản trị đơn vị duyệt được |
| NSNK-TB-02 | Giả định |
| NSNK-BR-04 ⏳ P5-Q06 | Chỉ phiếu loại điều chuyển/từ nhóm SX vào `Chờ duyệt kho nhận`, **giữa hai kho cùng đơn vị** (KHO-BR-16); các loại khác ghi sổ thẳng | — | Giả định; phạm vi đơn vị: quyết định 28/11 |
| NSNK-BR-06 ⏳ P5-Q06 | **Phạm vi duyệt kho nhận theo từng kho**: người có `receive-approve` chỉ duyệt phiếu chờ của **kho mình là người phụ trách** (người phụ trách hiện tại của kho nhận); quản trị đơn vị duyệt mọi kho | NSNK-TB-03 | Giả định đơn giản nhất 28/11/2026 |
| NSNK-BR-05 ⏳ P5-Q11 | Hạn sử dụng **theo công tắc** `Quản lý hạn sử dụng / Hạn bảo quản`: tắt thì không có/không bắt buộc; bật thì **bắt buộc** (như vật tư) | CH-TB-04 | Đọc từ giao diện (công tắc); "bật thì bắt buộc" là giả định vì nguồn không đánh `*` |

## 5. Quyền (đề xuất)

`nong-nghiep.produce-receipts.` `read`, `create`, `update`, `delete`, **`post`**, **`receive-approve`** (duyệt kho nhận).

## 6. Dữ liệu

| Thực thể | Trường | Ghi chú |
| --- | --- | --- |
| Phiếu nhập nông sản | số phiếu, loại, kho nhận, ngày nhập, nguồn nhập, ngày chứng từ, ghi chú, tệp, trạng thái, tham chiếu chứng từ nguồn | |
| Dòng | sản phẩm, lô, đơn vị, số lượng, phân loại, mùa vụ, hạn sử dụng | |

## 7. Thông báo

| # | Tình huống | Hiểu |
| --- | --- | --- |
| NSNK-TB-01 | Quá 10 tệp / sai loại / một tệp quá 50 MB | Như KHO-TB-09 |
| NSNK-TB-02 | Vượt/đã đủ số lượng của chứng từ nguồn | Nêu số còn có thể nhập |

## 8. Giả định đang dùng và câu hỏi còn mở

P5-Q02 (phần tồn tách), Q05, Q06, Q07, Q11 (phần bật); P3-Q02, Q05, Q07, Q08; P3-Q33, Q34 (bộ loại tệp đính kèm, KHO-BR-23); nguồn từng nhận `xlsx`.
