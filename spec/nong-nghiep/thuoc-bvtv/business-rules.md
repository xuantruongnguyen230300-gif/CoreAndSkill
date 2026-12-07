---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Menu Thuốc bảo vệ thực vật — luật nghiệp vụ

> 📐 **ĐÍCH ĐẾN — CHƯA THI CÔNG.** Tiền tố mã `TBV-`. Tổng quan, luật chung `CH-` (danh mục), thông báo chung: [`../README.md`](../README.md) §4. Câu hỏi: [`../README.md`](../README.md). Mục ghi *Chốt* là người dùng hoặc kiến trúc sư đã quyết; mục gắn `⏳ P1-Qnn` là **giả định** (đề xuất mặc định đơn giản nhất, chưa duyệt, không chặn thi công); mục ghi *Nguồn* là thấy trên giao diện VNPT Green.

| | |
| --- | --- |
| **Phân loại** | Module `nong-nghiep` — Pha 1, nhóm Danh mục về Vật tư, nguyên vật liệu |
| **Ngày** | 2026-11-27 (đọc giao diện) · 2026-11-28 (người dùng chốt, kiến trúc sư ADR-0176) |
| **Trạng thái** | Đã đặc tả, chưa thi công — `⏳` là **giả định** (không chặn thi công), liệt kê ở [`../README.md`](../README.md) §7 |

## 1. Bối cảnh và phạm vi

Thuốc BVTV (tên thương mại), thuộc một phân loại, chứa một hoặc nhiều hoạt chất, do một doanh nghiệp vật tư đầu vào cung cấp. Là vật tư của phiếu kho, công việc và quy định xử lý dịch bệnh (Pha 2–3).

**Có:** danh sách, tìm, lọc, thêm, sửa, xem chi tiết, ngừng hoạt động, xoá (khi chưa dùng), **Thêm từ hệ thống**, **nhập từ tệp**, **xuất ra tệp**.

**KHÔNG:** màn quản lý thư viện danh mục mẫu trong mã module (đã quyết P1-Q03) · đồng bộ ngược giữa bản kế thừa và bản gốc (đã quyết P1-Q02).

**Nguồn đã đọc:** Màn 47 (rỗng): cột; bộ lọc Nguồn, Phân loại thuốc (13), Doanh nghiệp vật tư đầu vào (40), Hình thức lưu hành, Trạng thái. **Form Thêm đọc 27/11/2026** (tệp đọc giao diện (ngoài repo), ghi chú [8]): thông tin cơ bản + bảng *Hoạt chất* + bảng *Đối tượng phòng trừ*.

**Dữ liệu mẫu trong AC là minh hoạ** (nguồn không có dòng dữ liệu nào cho danh mục này).

## 2. User Story

### TBV-US-01 — Xem và tìm thuốc bảo vệ thực vật

> Là người dùng có quyền xem, tôi muốn xem danh sách thuốc bảo vệ thực vật của đơn vị và tìm nhanh một bản ghi, để chọn đúng bản ghi khi lập danh mục hay chứng từ.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| TBV-AC-01.1 | Đơn vị có thuốc bảo vệ thực vật `THUOC-001` (Thuốc trừ sâu sinh học A) và `THUOC-002` (Thuốc trừ bệnh B) | Mở màn | Bảng có đúng các cột: Mã thuốc, Tên thuốc, Phân loại thuốc, Hoạt chất, Doanh nghiệp vật tư đầu vào, Hình thức lưu hành, Nguồn dữ liệu, Trạng thái, Thao tác; mỗi dòng hiện mã và tên bản ghi; **Nguồn dữ liệu** của mỗi dòng là *Doanh nghiệp* hoặc *DN kế thừa* |
| TBV-AC-01.2 (CH-BR-09) | Như trên | Gõ `sinh học` vào ô tìm theo Mã/Tên | Chỉ còn dòng mà mã hoặc tên chứa `sinh học` (không phân biệt hoa/thường, dấu) |
| TBV-AC-01.3 (CH-TB-10) | Như trên | Gõ `zzzz` vào ô tìm | Bảng không có dòng; hiện CH-TB-10 (không phải CH-TB-09) |
| TBV-AC-01.4 | Đơn vị có cả bản ghi nguồn *Doanh nghiệp* và *DN kế thừa* | Lọc Nguồn dữ liệu = *DN kế thừa* | Chỉ còn dòng *DN kế thừa* |
| TBV-AC-01.5 | Có bản ghi *Hoạt động* và *Ngừng hoạt động* | Lọc Trạng thái = *Ngừng hoạt động* | Chỉ còn dòng *Ngừng hoạt động* |
| TBV-AC-01.6 (CH-TB-09) | Đơn vị chưa có bản ghi nào | Mở màn | Hiện CH-TB-09; có nút Thêm mới và *Thêm từ hệ thống* nếu có quyền |
| TBV-AC-01.7 (CH-BR-01) | Đơn vị khác có bản ghi `THUOC-001` | Người dùng đơn vị này mở màn, gõ `THUOC-001` vào ô tìm | Không thấy bản ghi của đơn vị khác |
| TBV-AC-01.8 (CH-BR-08) | Tài khoản không có `nong-nghiep.pesticides.read` | Xem menu; gõ địa chỉ màn | Không thấy mục menu; địa chỉ bị chặn |

### TBV-US-02 — Thêm thuốc bảo vệ thực vật

> Là người dùng có quyền thêm, tôi muốn thêm một thuốc bảo vệ thực vật của riêng đơn vị, để đơn vị có bản ghi mà nguồn chung không có.

Form Thêm (**Nguồn**, đọc 27/11/2026): **Mã thuốc\***, **Tên thuốc\***, **Phân loại thuốc\*** (13), **Đơn vị tính\*** (yến, tạ, ml, lít, m³, kg, tấn), Dạng thuốc (chữ), Dạng đóng gói (bao, thùng, chai, lọ, ống), **Hình thức lưu hành\*** (*Công bố lưu hành* / *Tự sản xuất dùng nội bộ*), **Xuất xứ\*** (chữ tự do ≤ 100; nguồn có ô chọn nước), **Doanh nghiệp vật tư đầu vào\***, bảng **Hoạt chất** (nút *Thêm dòng*; cột Hoạt chất, Hàm lượng, Đơn vị, Chất chính), bảng **Đối tượng phòng trừ** (nút *Thêm dòng*; cột Nhóm cây trồng, Loài cây trồng, Dịch bệnh dịch hại, Thời gian cách ly (ngày), Thời gian tái nhập (ngày)), Nguồn trích dẫn, Mô tả (≤ 1.000), Hình ảnh (nhiều tệp jpg, png ≤ 50 MB), Hoạt động.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| TBV-AC-02.1 (⏳ P1-Q09) | Form Thêm | Mã `ZZ-001`, Tên `Bản mới`, Phân loại `Thuốc trừ sâu`, Đơn vị tính `lít`, Hình thức lưu hành `Công bố lưu hành`, Xuất xứ `Việt Nam`, chọn một Doanh nghiệp vật tư đầu vào, Lưu | CH-TB-01; bản ghi hiện ở bảng với Nguồn dữ liệu = *Doanh nghiệp*, Trạng thái = *Hoạt động* |
| TBV-AC-02.2 (CH-TB-04) | Form Thêm | Để trống một trong **Mã, Tên, Phân loại, Đơn vị tính, Hình thức lưu hành, Xuất xứ, Doanh nghiệp vật tư đầu vào**, Lưu | Không lưu; báo CH-TB-04 đúng ô trống |
| TBV-AC-02.3 (CH-TB-12, ⏳ P1-Q09) | Đã có bản ghi mã `THUOC-001` | Thêm bản ghi mã `thuoc-001` (hoặc có khoảng trắng hai đầu) | Không lưu; CH-TB-12 nêu mã |
| TBV-AC-02.4 (⏳ P1-Q09) | Đơn vị khác đã có mã `ZZ-001` | Thêm mã `ZZ-001` ở đơn vị này | Lưu được; hai đơn vị độc lập |
| TBV-AC-02.5 (CH-BR-06) | Đã có bản ghi tên `Thuốc trừ sâu sinh học A` mã `THUOC-001` | Thêm bản ghi tên `Thuốc trừ sâu sinh học A` mã `ZZ-002` | Lưu được; bảng có hai dòng cùng tên, khác mã |
| TBV-AC-02.6 | Đã có bản ghi `ZZ-001`; bản ghi này đã bị xoá | Thêm lại mã `ZZ-001` | Lưu được (xoá mềm không giữ mã) |
| TBV-AC-02.7 (CH-TB-08) | Form Thêm đã nhập dở | Bấm Huỷ | Hiện CH-TB-08; chọn ở lại thì giữ nguyên, chọn bỏ thì đóng form, không lưu |
| TBV-AC-02.8 (CH-BR-08) | Tài khoản chỉ có `read` | Nhìn màn | Không có nút Thêm mới |
| TBV-AC-02.9 | Có hoạt chất `Abamectin` | Thêm dòng Hoạt chất `Abamectin`, Hàm lượng `18`, Đơn vị `g/l`, tick *Chất chính*, Lưu thuốc | Lưu được; cột Hoạt chất của bảng hiện `Abamectin` |
| TBV-AC-02.10 | Có loài `Tía tô`, dịch bệnh `Sâu tơ` | Thêm dòng Đối tượng phòng trừ: Nhóm `Cây rau`, Loài `Tía tô`, Dịch bệnh `Sâu tơ`, Cách ly `7`, Tái nhập `1`, Lưu | Lưu được; mở chi tiết thấy đúng dòng |
| TBV-AC-02.11 | Dòng Đối tượng phòng trừ | Để trống Loài, Lưu | Không lưu; CH-TB-04 chỉ dòng/ô đó |
| TBV-AC-02.12 | Form Thêm | Nhập Xuất xứ `Việt Nam` | Lưu được; ô là chữ tự do ≤ 100 ký tự (101 ký tự thì không lưu) |
| TBV-AC-02.13 | Form Thêm | Mở ô Dạng đóng gói | Có `bao`, `thùng`, `chai`, `lọ`, `ống` |

### TBV-US-03 — Sửa, ngừng hoạt động và xoá thuốc bảo vệ thực vật

> Là người dùng có quyền sửa, tôi muốn chỉnh hoặc ngừng dùng một thuốc bảo vệ thực vật, để danh mục luôn đúng mà chứng từ cũ không bị hỏng.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| TBV-AC-03.1 | Bản ghi nguồn *Doanh nghiệp* | Sửa Tên rồi Lưu | CH-TB-02; mọi chỗ chọn bản ghi này hiện tên mới (cùng một bản ghi) |
| TBV-AC-03.2 (CH-BR-04, Nguồn 27/11/2026) | Bản ghi *DN kế thừa* | Mở form Sửa, đổi Tên, Lưu | Lưu được như bản ghi *Doanh nghiệp* (nguồn: ô của dòng kế thừa không bị khoá); Nguồn dữ liệu vẫn là *DN kế thừa* |
| TBV-AC-03.3 (CH-BR-02, ⏳ P1-Q10) | Bản ghi `THUOC-001` đang *Hoạt động* | Tắt *Hoạt động*, Lưu | CH-TB-02; bản ghi vẫn hiện ở bảng với Trạng thái *Ngừng hoạt động*; **không** hiện ở ô chọn của form thêm mới ở nơi khác; bản ghi/chứng từ cũ đã dùng nó vẫn hiện tên |
| TBV-AC-03.4 (CH-BR-02) | Bản ghi *Ngừng hoạt động* | Bật lại *Hoạt động*, Lưu | Hiện lại ở ô chọn |
| TBV-AC-03.5 (CH-BR-07, ⏳ P1-Q10) | Bản ghi nguồn *Doanh nghiệp*, chưa được dùng | Xoá, xác nhận CH-TB-05 | CH-TB-03; bản ghi biến khỏi bảng |
| TBV-AC-03.6 (CH-TB-06, ⏳ P1-Q10) | Thuốc `THUOC-001` đã có trong phiếu nhập kho hoặc công việc | Xoá | Không xoá; CH-TB-06 nêu nơi đang dùng, gợi ý Ngừng hoạt động |
| TBV-AC-03.7 (CH-TB-11) | Bản ghi X đã bị người khác xoá sau lúc bảng tải | Bấm Sửa X | Không mở form; CH-TB-11 |
| TBV-AC-03.8 (CH-BR-08) | Tài khoản có `update` nhưng không có `delete` | Nhìn dòng | Có Sửa, **không** có Xoá |
| TBV-AC-03.9 | Bản ghi `THUOC-001` | Bấm *Xem chi tiết* | Hộp chỉ đọc hiện đủ các trường của form, không có nút Lưu; tài khoản chỉ có `read` thấy hộp này nhưng không có Sửa |

### TBV-US-04 — Thêm thuốc bảo vệ thực vật từ hệ thống

> Là người dùng có quyền thêm, tôi muốn lấy thuốc bảo vệ thực vật có sẵn của hệ thống về đơn vị, để khỏi gõ lại danh mục chuẩn.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| TBV-AC-04.1 (đã quyết P1-Q02) | Thư viện mẫu có `THUOC-001`, đơn vị chưa có | Bấm *Thêm từ hệ thống*, chọn `THUOC-001`, xác nhận | CH-TB-01; đơn vị có bản ghi cùng mã, cùng tên, Nguồn dữ liệu = *DN kế thừa*, Trạng thái *Hoạt động* |
| TBV-AC-04.2 (CH-BR-03) | Đơn vị đã kế thừa `THUOC-001` | Mở danh sách chọn của *Thêm từ hệ thống* | `THUOC-001` **không** còn trong danh sách chọn |
| TBV-AC-04.3 (CH-TB-12) | Đơn vị đã tự thêm bản ghi mã `THUOC-001` (nguồn *Doanh nghiệp*) | Chọn bản ghi chung cùng mã `THUOC-001` | Không thêm; CH-TB-12 (mã đã có) |
| TBV-AC-04.4 (CH-TB-17) | Đơn vị đã có mọi bản ghi của thư viện mẫu | Bấm *Thêm từ hệ thống* | CH-TB-17 |
| TBV-AC-04.5 (đã quyết P1-Q02) | Đã kế thừa `THUOC-001`; sau đó bản gốc ở thư viện mẫu đổi tên | Xem bản của đơn vị | Tên **không** đổi theo |
| TBV-AC-04.6 (CH-BR-08) | Tài khoản có `create` nhưng không có `add-from-system` | Nhìn thanh công cụ | **Không** có nút *Thêm từ hệ thống* |

### TBV-US-05 — Nhập và xuất thuốc bảo vệ thực vật

> Là người dùng có quyền, tôi muốn nhập danh sách từ tệp Excel và xuất danh sách ra tệp, để lập hay đối chiếu danh mục nhanh. Khuôn: CH-BR-10 (⏳ P1-Q11).

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| TBV-AC-05.1 | Tài khoản có `import` và `create` | Bấm Tải tệp mẫu | Tệp `.xlsx` chỉ một dòng tiêu đề tiếng Việt = các trường form Thêm (trừ nguồn, trạng thái) |
| TBV-AC-05.2 | Tệp 3 dòng hợp lệ | Nhập | CH-TB-14 nêu số 3; 3 bản ghi Nguồn *Doanh nghiệp*, *Hoạt động* |
| TBV-AC-05.3 | Tệp 5 dòng, dòng 2 thiếu Tên | Nhập | 4 dòng thêm, dòng 2 không thêm; CH-TB-15 (4 thêm, 1 lỗi) kèm Tải dòng lỗi; tệp lỗi có cột **Lỗi** nêu `Tên` bắt buộc |
| TBV-AC-05.4 (CH-BR-10) | Đã có bản ghi mã `THUOC-001` | Nhập tệp có một dòng mã `THUOC-001` | Dòng lỗi (trùng mã); bản ghi có sẵn **không đổi** |
| TBV-AC-05.5 (CH-TB-16) | Tệp thiếu cột **Mã** | Nhập | Hộp ở lại; CH-TB-16 nêu cột thiếu; không thêm gì |
| TBV-AC-05.6 (CH-BR-08) | Có `create` nhưng không có `import` | Nhìn thanh công cụ | Không có nút Nhập |
| TBV-AC-05.7 | Bảng đang lọc Nguồn = *DN kế thừa* | Bấm Xuất dữ liệu | Tệp `.xlsx` chỉ có các dòng đang lọc; tiêu đề và nhãn bằng tiếng Việt; cột = cột của bảng; ngày `dd/MM/yyyy` |
| TBV-AC-05.8 (CH-BR-08) | Tài khoản không có `export` | Nhìn thanh công cụ | Không có nút Xuất dữ liệu |

### TBV-US-06 — Lọc thuốc

> Là người dùng, tôi muốn lọc thuốc theo phân loại, doanh nghiệp và hình thức lưu hành.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| TBV-AC-06.1 | Có thuốc `Thuốc trừ sâu` và `Thuốc trừ bệnh` | Lọc Phân loại thuốc = `Thuốc trừ sâu` | Chỉ còn thuốc trừ sâu |
| TBV-AC-06.2 | Có thuốc của hai doanh nghiệp | Lọc theo Doanh nghiệp vật tư đầu vào | Chỉ thuốc của doanh nghiệp đó |
| TBV-AC-06.3 | Có thuốc Công bố lưu hành và Tự sản xuất | Lọc Hình thức lưu hành = `Tự sản xuất dùng nội bộ` | Chỉ thuốc tự sản xuất |
| TBV-AC-06.4 | Gõ `Abamectin` vào ô tìm | Tìm | Hiện thuốc có hoạt chất `Abamectin` dù tên thuốc không chứa chữ này |

## 3. Business Rule

Luật chung của danh mục: `CH-BR-01…12` ở [`../README.md`](../README.md) §4 (tenant, hoạt động/ngừng, nguồn dữ liệu, mã, tên, xoá khi đang dùng, quyền, tìm/lọc, nhập/xuất, nhật ký). Dưới đây là phần **riêng** của menu.

| # | Luật | Vi phạm thì sao | Căn cứ |
| --- | --- | --- | --- |
| TBV-BR-01 | **Phân loại thuốc** bắt buộc, một trong 13 giá trị cố định: Thuốc trừ sâu, Thuốc trừ bệnh, Thuốc trừ cỏ, Thuốc trừ chuột, Thuốc điều hoà sinh trưởng, Chất dẫn dụ côn trùng, Thuốc trừ ốc, Chất hỗ trợ (chất trải), Thuốc trừ mối, Thuốc bảo quản lâm sản, Thuốc khử trùng kho, Thuốc bảo quản nông sản sau thu hoạch, Thuốc xử lý hạt giống | CH-TB-04 | Nguồn |
| TBV-BR-02 | **Đơn vị tính** và **Hình thức lưu hành** bắt buộc, chọn từ danh sách; **Xuất xứ** bắt buộc, **chữ tự do ≤ 100 ký tự** (nguồn có ô chọn nước, bản đầu gõ tự do; gợi ý Việt Nam, Trung Quốc, Nhật Bản, Hàn Quốc, Thái Lan, Ấn Độ… không ép); **Doanh nghiệp vật tư đầu vào** bắt buộc | CH-TB-04 | Nguồn (dấu \*); Xuất xứ chữ tự do ⏳ P1-Q31; DN vật tư ⏳ P1-Q18 |
| TBV-BR-03 | **Hoạt chất**: bảng 0..n dòng; mỗi dòng chọn một hoạt chất (danh mục Hoạt chất, *Hoạt động*) — **Hoạt chất** và **Đơn vị** bắt buộc; **Hàm lượng** (số ≥ 0) và cờ **Chất chính** tuỳ chọn; **Đơn vị hàm lượng là chữ tự do ≤ 20 ký tự**; một hoạt chất không lặp hai dòng trong một thuốc | CH-TB-04 chỉ dòng | Đã trả lời P1-Q16; ô bắt buộc, đơn vị chữ tự do, không lặp: ⏳ P1-Q30 |
| TBV-BR-04 | **Đối tượng phòng trừ**: bảng 0..n dòng; mỗi dòng **Dịch bệnh, dịch hại** bắt buộc (chọn từ danh mục); Nhóm cây trồng, Loài cây trồng, Thời gian cách ly (ngày), Thời gian tái nhập (ngày) tuỳ chọn, số nguyên ≥ 0 | CH-TB-04 chỉ dòng | Nguồn (bảng); ô bắt buộc ⏳ P1-Q30 |
| TBV-BR-05 | **Hình ảnh** tuỳ chọn, nhiều tệp jpg/png ≤ 50 MB; **Mô tả** ≤ 1.000 | Sai tệp: báo | Nguồn |
| TBV-BR-06 | Tìm kiếm (CH-BR-09) khớp thêm **tên hoạt chất** của thuốc | — | Nguồn |

**"Đang được dùng" (CH-BR-07) với thuốc bảo vệ thực vật:** có **phiếu kho**, **công việc/quy trình**, **quy định xử lý dịch bệnh**, **giá ở ngân hàng giá** trỏ tới thuốc.

## 4. Quyền

| Hành động | Khoá (gợi ý, chốt khi thi công) |
| --- | --- |
| Xem (danh sách, hộp chi tiết) | `nong-nghiep.pesticides.read` |
| Thêm | `nong-nghiep.pesticides.create` |
| Sửa | `nong-nghiep.pesticides.update` |
| Xoá | `nong-nghiep.pesticides.delete` |
| Nhập từ tệp (cần kèm `create`) | `nong-nghiep.pesticides.import` |
| Xuất ra tệp | `nong-nghiep.pesticides.export` |
| Thêm từ hệ thống (cần kèm `create`) | `nong-nghiep.pesticides.add-from-system` |

## 5. Dữ liệu

Bảng của menu này (tên gợi ý `pesticide`). Cột chung (id, tenant, kiểm toán, xoá mềm), xem [`../README.md`](../README.md) §6. Độ dài chữ là **đề xuất khởi điểm**, chốt khi thi công.

| Cột | Kiểu | Bắt buộc | Ghi chú |
| --- | --- | --- | --- |
| `code` | `varchar(50)` | Có | CH-BR-05; duy nhất theo đơn vị (chưa xoá) |
| `name` | `varchar(200)` | Có | CH-BR-06; không unique |
| `class` | `varchar(60)` | Có | Phân loại thuốc (13 giá trị cố định) |
| `unit` | `varchar(20)` | Có | yến, tạ, ml, lít, m³, kg, tấn |
| `dosage_form`, `package_form` | `varchar(100)`, `varchar(20)` | Không | Dạng thuốc (chữ); dạng đóng gói bao/thùng/chai/lọ/ống |
| `distribution_form` | `varchar(30)` | Có | `PUBLISHED` / `INTERNAL` |
| `origin_country` | `varchar(100)` | Có | Xuất xứ, chữ tự do (⏳ P1-Q31) |
| `supplier_id` | `uuid` FK | Có | Doanh nghiệp vật tư đầu vào (⏳ P1-Q18) |
| bảng con `pesticide_ingredient` | — | — | `active_ingredient_id`, `content`, `unit` (chữ ≤ 20), `is_main` |
| bảng con `pesticide_target` | — | — | `crop_group_id`, `crop_species_id`, `disease_id`, `pre_harvest_days`, `reentry_days` |
| `citation`, `description`, ảnh | — | Không | Nguồn trích dẫn, mô tả, hình ảnh |
| `source` | `varchar(20)` | Có | `ENTERPRISE` (Doanh nghiệp) hoặc `INHERITED` (DN kế thừa); CH-BR-03 |
| `library_key` | `varchar(100)` | Không | `key` của bản mẫu đã sao chép (`null` với bản tự tạo); duy nhất theo đơn vị trên bản chưa xoá — xoá mềm bản kế thừa thì bản mẫu hiện lại ở *chưa thêm* (ADR-0178 quyết định 7) |
| `is_active` | `boolean` | Có | Mặc định `true`; CH-BR-02 |

## 6. Thông báo riêng của menu

Dùng các mã `CH-TB` chung; menu này không khai thông báo riêng.

## 7. Giả định còn lại

Giả định (⏳) áp cho menu này: P1-Q09, P1-Q10, P1-Q11, P1-Q12, P1-Q18. Nội dung từng giả định, đề xuất mặc định và lý do: [`../README.md`](../README.md) §7. Quyết định đã chốt: §8.

## 8. Thư viện mẫu (bản mẫu của nút *Thêm từ hệ thống*)

Thư viện là **tệp JSON nhúng trong mã module** (`<khoá tài nguyên>.json`, ADR-0178 quyết định 6); mỗi bản mẫu có `key` ổn định — **không bao giờ đổi hay dùng lại** — và đúng các trường của lệnh Thêm. Đơn vị sao chép bản mẫu thành bản của mình (`source` = `INHERITED`, `library_key` = `key`), nhận ra bản đã kế thừa **theo `key`, không theo mã**. Danh sách dưới đây là **bản mẫu khởi điểm** (giả định ⏳ P1-Q32): lấy từ dữ liệu đọc được trên giao diện VNPT Green 27/11/2026; `backend-expert` chuyển thành tệp.

**Thư viện rỗng ở bản đầu** (giả định ⏳ P1-Q32). Lý do: Kho chung thật có hàng nghìn thuốc BVTV (có số đăng ký, hoạt chất, doanh nghiệp, đối tượng phòng trừ) — **không có trong tay**; dữ liệu sai thì nguy hiểm hơn để trống. Cơ chế vẫn thi công: hộp *Thêm từ hệ thống* hiện CH-TB-17 ("đơn vị đã có đủ bản mẫu" — dùng khi không còn bản nào để thêm). Người dùng cung cấp tệp thì thêm vào, không cần đổi mã.

**Sao chép kèm bản cha** (ADR-0178 quyết định 8): bản mẫu của danh mục này tham chiếu hoạt chất (mỗi dòng của bảng *Hoạt chất*) bằng khoá `…Key`. Khi sao chép, đơn vị đã kế thừa bản cha thì dùng bản đó; **chưa có thì sao luôn bản cha trong cùng giao dịch**, bản cha cũng qua luật mã trùng (CH-BR-05) và trọn-hoặc-không. **Doanh nghiệp vật tư đầu vào không có trong thư viện** (không có thư viện doanh nghiệp): bản thuốc kế thừa **để trống** ô doanh nghiệp, và form Sửa **buộc điền** trước khi lưu thay đổi (giả định ⏳ P1-Q32).

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| TBV-AC-08.1 (⏳ P1-Q32) | Thư viện mẫu của danh mục rỗng | Bấm *Thêm từ hệ thống* | Hộp mở, danh sách rỗng, hiện CH-TB-17 |
| TBV-AC-08.2 (Chốt ADR-0178) | Thư viện có bản mẫu tham chiếu bản cha mà đơn vị chưa có | Sao chép | Bản cha được sao kèm trong cùng giao dịch (như LCT-AC-08.1); mã bản cha trùng bản đã có thì không thêm gì (như LCT-AC-08.3) |

**Cột bảng dữ liệu:** `source` (`ENTERPRISE`/`INHERITED`) và `library_key` — xem mục 5; thêm tay và nhập tệp luôn ra `ENTERPRISE`, `library_key` rỗng.
