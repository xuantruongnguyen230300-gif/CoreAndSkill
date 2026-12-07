---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Menu Loài cây trồng — luật nghiệp vụ

> 📐 **ĐÍCH ĐẾN — CHƯA THI CÔNG.** Tiền tố mã `LCT-`. Tổng quan, luật chung `CH-` (danh mục), thông báo chung: [`../README.md`](../README.md) §4. Câu hỏi: [`../README.md`](../README.md). Mục ghi *Chốt* là người dùng hoặc kiến trúc sư đã quyết; mục gắn `⏳ P1-Qnn` là **giả định** (đề xuất mặc định đơn giản nhất, chưa duyệt, không chặn thi công); mục ghi *Nguồn* là thấy trên giao diện VNPT Green.

| | |
| --- | --- |
| **Phân loại** | Module `nong-nghiep` — Pha 1, nhóm Danh mục về Nông nghiệp |
| **Ngày** | 2026-11-27 (đọc giao diện) · 2026-11-28 (người dùng chốt, kiến trúc sư ADR-0176) |
| **Trạng thái** | Đã đặc tả, chưa thi công — `⏳` là **giả định** (không chặn thi công), liệt kê ở [`../README.md`](../README.md) §7 |

## 1. Bối cảnh và phạm vi

Loài cây (Tía tô, Rau muống, Cải ngọt…), có tên khoa học, thuộc một nhóm nuôi trồng, kèm đơn vị sản lượng, thời gian sinh trưởng và các giai đoạn sinh trưởng. Là ô chọn của giống, sản phẩm, nhóm sản xuất, dịch bệnh và (Pha 2) quy trình, mùa vụ. Cùng danh mục với *Loài nuôi trồng* ở các màn khác (⏳ P1-Q15).

**Có:** danh sách, tìm, lọc, thêm, sửa, xem chi tiết, ngừng hoạt động, xoá (khi chưa dùng), **Thêm từ hệ thống**, **nhập từ tệp**, **xuất ra tệp**.

**KHÔNG:** màn quản lý thư viện danh mục mẫu trong mã module (đã quyết P1-Q03) · đồng bộ ngược giữa bản kế thừa và bản gốc (đã quyết P1-Q02).

**Nguồn đã đọc:** Màn 43 (11 dòng ở trang 1, 15 loài; vd `00556` Thuốc dòi — *Pouzolzia zeylanica (L.) Benn.* — Cây rau — *Doanh nghiệp*; `00221` Tía tô — *Perilla frutescens (L.) Britton* — *DN kế thừa*); nút *Nhập dữ liệu*, *Xuất dữ liệu*, *Thêm từ hệ thống*, *Thêm mới*; bộ lọc Nguồn, Nhóm cây trồng, Trạng thái. **Đọc thêm 27/11/2026** (ghi chú [1]–[3] ở tệp đọc giao diện (ngoài repo); ảnh tệp đọc giao diện (ngoài repo)): hộp *Thêm mới Loài cây trồng từ hệ thống* (446 loài chung, chọn nhiều, lọc *Dữ liệu chưa thêm/đã thêm*); hộp *Chi tiết* và hộp *Cập nhật* của loài với đủ trường ở §2 LCT-US-02.

**Dữ liệu mẫu trong AC lấy từ nguồn** (ví dụ `00556` — Thuốc dòi).

## 2. User Story

### LCT-US-01 — Xem và tìm loài cây trồng

> Là người dùng có quyền xem, tôi muốn xem danh sách loài cây trồng của đơn vị và tìm nhanh một bản ghi, để chọn đúng bản ghi khi lập danh mục hay chứng từ.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| LCT-AC-01.1 | Đơn vị có loài cây trồng `00556` (Thuốc dòi) và `00221` (Tía tô) | Mở màn | Bảng có đúng các cột: Mã loài cây trồng, Tên loài cây trồng, Tên khoa học, Nhóm cây trồng, Nguồn dữ liệu, Trạng thái, Thao tác; mỗi dòng hiện mã và tên bản ghi; **Nguồn dữ liệu** của mỗi dòng là *Doanh nghiệp* hoặc *DN kế thừa* |
| LCT-AC-01.2 (CH-BR-09) | Như trên | Gõ `tía` vào ô tìm theo Mã/Tên | Chỉ còn dòng mà mã hoặc tên chứa `tía` (không phân biệt hoa/thường, dấu) |
| LCT-AC-01.3 (CH-TB-10) | Như trên | Gõ `zzzz` vào ô tìm | Bảng không có dòng; hiện CH-TB-10 (không phải CH-TB-09) |
| LCT-AC-01.4 | Đơn vị có cả bản ghi nguồn *Doanh nghiệp* và *DN kế thừa* | Lọc Nguồn dữ liệu = *DN kế thừa* | Chỉ còn dòng *DN kế thừa* |
| LCT-AC-01.5 | Có bản ghi *Hoạt động* và *Ngừng hoạt động* | Lọc Trạng thái = *Ngừng hoạt động* | Chỉ còn dòng *Ngừng hoạt động* |
| LCT-AC-01.6 (CH-TB-09) | Đơn vị chưa có bản ghi nào | Mở màn | Hiện CH-TB-09; có nút Thêm mới và *Thêm từ hệ thống* nếu có quyền |
| LCT-AC-01.7 (CH-BR-01) | Đơn vị khác có bản ghi `00556` | Người dùng đơn vị này mở màn, gõ `00556` vào ô tìm | Không thấy bản ghi của đơn vị khác |
| LCT-AC-01.8 (CH-BR-08) | Tài khoản không có `nong-nghiep.crop-species.read` | Xem menu; gõ địa chỉ màn | Không thấy mục menu; địa chỉ bị chặn |

### LCT-US-02 — Thêm loài cây trồng

> Là người dùng có quyền thêm, tôi muốn thêm một loài cây trồng của riêng đơn vị, để đơn vị có bản ghi mà nguồn chung không có.

Form Thêm/Cập nhật (**Nguồn**, đọc 27/11/2026): **Nhóm cây trồng\***, **Mã loài cây trồng\***, **Tên loài cây trồng\***, Tên khoa học, **Đơn vị sản lượng\*** (ô chọn: kg, tạ, tấn, yến), **Đơn vị cơ sở\*** (ô chọn: cây, công, gốc, ha, m²), Thời gian sinh trưởng (ngày), Thời gian thu hoạch (ngày), Thời gian nghỉ (ngày), Nguồn trích dẫn, Mô tả (tối đa 1.000 ký tự), bảng **Giai đoạn sinh trưởng** (Tên giai đoạn, Mô tả giai đoạn; nút *Thêm giai đoạn*), ô *Hoạt động*. Dấu \* là bắt buộc theo nguồn; giới hạn kiểu/độ dài ⏳ P1-Q12.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| LCT-AC-02.1 (⏳ P1-Q09) | Form Thêm | Nhập Nhóm `Cây rau`, Mã `ZZ-001`, Tên `Bản mới`, Đơn vị sản lượng `tấn`, Đơn vị cơ sở `ha`, Lưu | CH-TB-01; bản ghi hiện ở bảng với Nguồn dữ liệu = *Doanh nghiệp*, Trạng thái = *Hoạt động* |
| LCT-AC-02.2 (CH-TB-04) | Form Thêm | Để trống một trong **Nhóm, Mã, Tên, Đơn vị sản lượng, Đơn vị cơ sở**, Lưu | Không lưu; báo CH-TB-04 đúng ô trống |
| LCT-AC-02.3 (CH-TB-12, ⏳ P1-Q09) | Đã có bản ghi mã `00556` | Thêm bản ghi mã `00556` (hoặc có khoảng trắng hai đầu) | Không lưu; CH-TB-12 nêu mã |
| LCT-AC-02.4 (⏳ P1-Q09) | Đơn vị khác đã có mã `ZZ-001` | Thêm mã `ZZ-001` ở đơn vị này | Lưu được; hai đơn vị độc lập |
| LCT-AC-02.5 (CH-BR-06) | Đã có bản ghi tên `Thuốc dòi` mã `00556` | Thêm bản ghi tên `Thuốc dòi` mã `ZZ-002` | Lưu được; bảng có hai dòng cùng tên, khác mã |
| LCT-AC-02.6 | Đã có bản ghi `ZZ-001`; bản ghi này đã bị xoá | Thêm lại mã `ZZ-001` | Lưu được (xoá mềm không giữ mã) |
| LCT-AC-02.7 (CH-TB-08) | Form Thêm đã nhập dở | Bấm Huỷ | Hiện CH-TB-08; chọn ở lại thì giữ nguyên, chọn bỏ thì đóng form, không lưu |
| LCT-AC-02.8 (CH-BR-08) | Tài khoản chỉ có `read` | Nhìn màn | Không có nút Thêm mới |
| LCT-AC-02.9 | Có nhóm `Cây rau` | Thêm loài, chọn nhóm `Cây rau` | Lưu được; cột Nhóm cây trồng hiện `Cây rau` |
| LCT-AC-02.10 | Nhóm `Cây rau` Ngừng hoạt động | Mở ô chọn Nhóm ở form Thêm | `Cây rau` không có trong ô chọn |

### LCT-US-03 — Sửa, ngừng hoạt động và xoá loài cây trồng

> Là người dùng có quyền sửa, tôi muốn chỉnh hoặc ngừng dùng một loài cây trồng, để danh mục luôn đúng mà chứng từ cũ không bị hỏng.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| LCT-AC-03.1 | Bản ghi nguồn *Doanh nghiệp* | Sửa Tên rồi Lưu | CH-TB-02; mọi chỗ chọn bản ghi này hiện tên mới (cùng một bản ghi) |
| LCT-AC-03.2 (CH-BR-04, Nguồn 27/11/2026) | Bản ghi *DN kế thừa* | Mở form Sửa, đổi Tên, Lưu | Lưu được như bản ghi *Doanh nghiệp* (nguồn: ô của dòng kế thừa không bị khoá); Nguồn dữ liệu vẫn là *DN kế thừa* |
| LCT-AC-03.3 (CH-BR-02, ⏳ P1-Q10) | Bản ghi `00556` đang *Hoạt động* | Tắt *Hoạt động*, Lưu | CH-TB-02; bản ghi vẫn hiện ở bảng với Trạng thái *Ngừng hoạt động*; **không** hiện ở ô chọn của form thêm mới ở nơi khác; bản ghi/chứng từ cũ đã dùng nó vẫn hiện tên |
| LCT-AC-03.4 (CH-BR-02) | Bản ghi *Ngừng hoạt động* | Bật lại *Hoạt động*, Lưu | Hiện lại ở ô chọn |
| LCT-AC-03.5 (CH-BR-07, ⏳ P1-Q10) | Bản ghi nguồn *Doanh nghiệp*, chưa được dùng | Xoá, xác nhận CH-TB-05 | CH-TB-03; bản ghi biến khỏi bảng |
| LCT-AC-03.6 (CH-TB-06, ⏳ P1-Q10) | Loài `Tía tô` đã gắn với giống, sản phẩm hoặc nhóm sản xuất `Nhóm SX Rau tía tô` | Xoá | Không xoá; CH-TB-06 nêu nơi đang dùng, gợi ý Ngừng hoạt động |
| LCT-AC-03.7 (CH-TB-11) | Bản ghi X đã bị người khác xoá sau lúc bảng tải | Bấm Sửa X | Không mở form; CH-TB-11 |
| LCT-AC-03.8 (CH-BR-08) | Tài khoản có `update` nhưng không có `delete` | Nhìn dòng | Có Sửa, **không** có Xoá |
| LCT-AC-03.9 | Bản ghi `00556` | Bấm *Xem chi tiết* | Hộp chỉ đọc hiện đủ các trường của form, không có nút Lưu; tài khoản chỉ có `read` thấy hộp này nhưng không có Sửa |

### LCT-US-04 — Thêm loài cây trồng từ hệ thống

> Là người dùng có quyền thêm, tôi muốn lấy loài cây trồng có sẵn của hệ thống về đơn vị, để khỏi gõ lại danh mục chuẩn.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| LCT-AC-04.1 (đã quyết P1-Q02) | Thư viện mẫu có `00556`, đơn vị chưa có | Bấm *Thêm từ hệ thống*, chọn `00556`, xác nhận | CH-TB-01; đơn vị có bản ghi cùng mã, cùng tên, Nguồn dữ liệu = *DN kế thừa*, Trạng thái *Hoạt động* |
| LCT-AC-04.2 (CH-BR-03) | Đơn vị đã kế thừa `00556` | Mở hộp *Thêm từ hệ thống* (bộ lọc mặc định *Dữ liệu chưa thêm*) | `00556` **không** còn trong danh sách |
| LCT-AC-04.3 (CH-TB-12) | Đơn vị đã tự thêm bản ghi mã `00556` (nguồn *Doanh nghiệp*) | Chọn bản ghi chung cùng mã `00556` | Không thêm; CH-TB-12 (mã đã có) |
| LCT-AC-04.4 (CH-TB-17) | Đơn vị đã có mọi bản ghi của thư viện mẫu | Bấm *Thêm từ hệ thống* | CH-TB-17 |
| LCT-AC-04.5 (đã quyết P1-Q02) | Đã kế thừa `00556`; sau đó bản gốc ở thư viện mẫu đổi tên | Xem bản của đơn vị | Tên **không** đổi theo |
| LCT-AC-04.6 (Nguồn, đọc 27/11/2026) | Có quyền *Thêm từ hệ thống* | Bấm nút | Mở hộp *Thêm mới Loài cây trồng từ hệ thống* có: ô tìm, bộ lọc *Nhóm cây trồng*, bộ lọc *Dữ liệu chưa thêm* (mặc định) / *Dữ liệu đã thêm*, danh sách kết quả mỗi dòng gồm ô tick, tên loài kèm tên khoa học và mã; ô *Chọn tất cả (0/N)*; phân trang 10/20/30/40/50/100; nút Hủy, Lưu |
| LCT-AC-04.7 (Nguồn) | Hộp *Thêm từ hệ thống*, bộ lọc *Dữ liệu chưa thêm* | Tick 3 loài, Lưu | Đơn vị có thêm đúng 3 bản ghi (chọn **nhiều** một lần), Nguồn *DN kế thừa* |
| LCT-AC-04.8 (Nguồn) | Đơn vị đã kế thừa `Tía tô` | Đổi bộ lọc sang *Dữ liệu đã thêm* | Danh sách hiện `Tía tô` (và các loài đã kế thừa) |
| LCT-AC-04.9 (CH-BR-08) | Tài khoản có `create` nhưng không có `add-from-system` | Nhìn thanh công cụ | **Không** có nút *Thêm từ hệ thống* |

### LCT-US-05 — Nhập và xuất loài cây trồng

> Là người dùng có quyền, tôi muốn nhập danh sách từ tệp Excel và xuất danh sách ra tệp, để lập hay đối chiếu danh mục nhanh. Khuôn: CH-BR-10 (⏳ P1-Q11).

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| LCT-AC-05.1 | Tài khoản có `import` và `create` | Bấm Tải tệp mẫu | Tệp `.xlsx` chỉ một dòng tiêu đề tiếng Việt = các trường form Thêm (trừ nguồn, trạng thái) |
| LCT-AC-05.2 | Tệp 3 dòng hợp lệ | Nhập | CH-TB-14 nêu số 3; 3 bản ghi Nguồn *Doanh nghiệp*, *Hoạt động* |
| LCT-AC-05.3 | Tệp 5 dòng, dòng 2 thiếu Tên | Nhập | 4 dòng thêm, dòng 2 không thêm; CH-TB-15 (4 thêm, 1 lỗi) kèm Tải dòng lỗi; tệp lỗi có cột **Lỗi** nêu `Tên` bắt buộc |
| LCT-AC-05.4 (CH-BR-10) | Đã có bản ghi mã `00556` | Nhập tệp có một dòng mã `00556` | Dòng lỗi (trùng mã); bản ghi có sẵn **không đổi** |
| LCT-AC-05.5 (CH-TB-16) | Tệp thiếu cột **Mã** | Nhập | Hộp ở lại; CH-TB-16 nêu cột thiếu; không thêm gì |
| LCT-AC-05.6 (CH-BR-08) | Có `create` nhưng không có `import` | Nhìn thanh công cụ | Không có nút Nhập |
| LCT-AC-05.7 | Bảng đang lọc Nguồn = *DN kế thừa* | Bấm Xuất dữ liệu | Tệp `.xlsx` chỉ có các dòng đang lọc; tiêu đề và nhãn bằng tiếng Việt; cột = cột của bảng; ngày `dd/MM/yyyy` |
| LCT-AC-05.8 (CH-BR-08) | Tài khoản không có `export` | Nhìn thanh công cụ | Không có nút Xuất dữ liệu |

### LCT-US-06 — Lọc loài theo nhóm

> Là người dùng, tôi muốn lọc loài theo nhóm, để xem riêng loài của một nhóm.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| LCT-AC-06.1 | Có loài thuộc `Cây rau` và `Cây củ và cây có thân, rễ, củ làm lương thực/thực phẩm` (vd `Khoai lang`) | Lọc Nhóm cây trồng = `Cây rau` | Không còn dòng `Khoai lang`; còn `Tía tô`, `Rau muống`… |
| LCT-AC-06.2 | Đã lọc Nhóm | Gõ `khoai` vào ô tìm | Kết quả là giao của hai điều kiện (không còn `Khoai lang` nếu nhóm lọc là `Cây rau`) |

### LCT-US-07 — Giai đoạn sinh trưởng và thời gian của loài

> Là người dùng, tôi muốn ghi các giai đoạn sinh trưởng và số ngày của loài, để quy trình sản xuất (Pha 2) dựa vào.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| LCT-AC-07.1 | Form Thêm/Sửa loài | Bấm *Thêm giai đoạn*, nhập Tên `Nảy mầm`, Mô tả `Gieo đến nảy mầm`, Lưu loài | Hộp chi tiết hiện *Giai đoạn sinh trưởng* `1`, bảng STT `1`, Tên giai đoạn `Nảy mầm`, Mô tả giai đoạn `Gieo đến nảy mầm` |
| LCT-AC-07.2 | Loài chưa nhập giai đoạn | Mở chi tiết | *Giai đoạn sinh trưởng* `0` và dòng *Không có dữ liệu* |
| LCT-AC-07.3 | Loài có 4 giai đoạn | Mở chi tiết | Bảng 4 dòng, STT 1…4 theo thứ tự đã nhập |
| LCT-AC-07.4 | Form Sửa, có dòng giai đoạn | Xoá một dòng giai đoạn rồi Lưu loài | Chi tiết chỉ còn các dòng còn lại; STT đánh lại từ 1 (⏳ P1-Q12) |
| LCT-AC-07.5 | Dòng giai đoạn để trống Tên | Lưu loài | Không lưu; CH-TB-04 chỉ đúng dòng (⏳ P1-Q12) |
| LCT-AC-07.6 | Loài chưa nhập Thời gian sinh trưởng, thu hoạch, nghỉ | Mở chi tiết | Ba ô hiện `-` kèm đơn vị `ngày` |
| LCT-AC-07.7 | Form Thêm | Nhập Thời gian sinh trưởng `90` | Lưu; chi tiết hiện `90` `ngày`; nhập `-5` hoặc `abc` thì không lưu (⏳ P1-Q12) |
| LCT-AC-07.8 | Loài có mô tả 88 ký tự | Mở form Sửa | Bộ đếm hiện `88/1000` |
| LCT-AC-07.9 | Tài khoản chỉ có `read` | Mở chi tiết | Thấy đủ các trường; không có Sửa |

## 3. Business Rule

Luật chung của danh mục: `CH-BR-01…12` ở [`../README.md`](../README.md) §4 (tenant, hoạt động/ngừng, nguồn dữ liệu, mã, tên, xoá khi đang dùng, quyền, tìm/lọc, nhập/xuất, nhật ký). Dưới đây là phần **riêng** của menu.

| # | Luật | Vi phạm thì sao | Căn cứ |
| --- | --- | --- | --- |
| LCT-BR-01 | Mỗi loài thuộc **đúng một** nhóm nuôi trồng (chọn từ danh mục Nhóm nuôi trồng, chỉ nhóm *Hoạt động*) | Trống: CH-TB-04 | Nguồn (ô *Nhóm cây trồng\**); số nhóm: ⏳ P1-Q15 |
| LCT-BR-02 | **Tên khoa học** không bắt buộc, không duy nhất | — | Nguồn (không dấu \*); không duy nhất ⏳ P1-Q12 |
| LCT-BR-03 | **Đơn vị sản lượng** và **Đơn vị cơ sở** bắt buộc, chọn từ danh sách cố định (Đơn vị sản lượng: kg, tạ, tấn, yến; Đơn vị cơ sở: cây, công, gốc, ha, m²), không gõ tự do | Trống: CH-TB-04 | Nguồn (ô chọn, dấu \*); đã trả lời P1-Q14 |
| LCT-BR-04 | **Thời gian sinh trưởng, thu hoạch, nghỉ**: số ngày, tuỳ chọn, số nguyên ≥ 0; để trống hiển thị `-` | Số âm hoặc chữ: báo số ngày ≥ 0 | Nguồn (ô, đơn vị *ngày*, hiển thị `-`); kiểu/giới hạn ⏳ P1-Q12 |
| LCT-BR-05 | **Giai đoạn sinh trưởng**: 0..n dòng, mỗi dòng Tên giai đoạn (bắt buộc), Mô tả giai đoạn (tuỳ chọn); số thứ tự theo thứ tự thêm; loài chưa có giai đoạn nào hiển thị `0` và *Không có dữ liệu* | Tên giai đoạn trống: CH-TB-04 | Nguồn (bảng, số lượng); bắt buộc tên ⏳ P1-Q12 |
| LCT-BR-06 | **Mô tả** ≤ 1.000 ký tự, **Nguồn trích dẫn** tuỳ chọn | Quá dài: báo tối đa 1.000 | Nguồn (bộ đếm 0/1000) |
| LCT-BR-07 | **Tên giai đoạn lặp** trong một loài **không bị chặn** | — | Giả định ⏳ P1-Q37 |

**"Đang được dùng" (CH-BR-07) với loài cây trồng:** có **giống cây trồng**, **sản phẩm nông nghiệp**, **nhóm sản xuất**, **dịch bệnh** (loài mắc bệnh) trỏ tới loài này; (Pha 2) quy trình, mùa vụ trỏ tới loài này — BA Pha 2 bổ sung khi định nghĩa.

## 4. Quyền

| Hành động | Khoá (gợi ý, chốt khi thi công) |
| --- | --- |
| Xem (danh sách, hộp chi tiết) | `nong-nghiep.crop-species.read` |
| Thêm | `nong-nghiep.crop-species.create` |
| Sửa | `nong-nghiep.crop-species.update` |
| Xoá | `nong-nghiep.crop-species.delete` |
| Nhập từ tệp (cần kèm `create`) | `nong-nghiep.crop-species.import` |
| Xuất ra tệp | `nong-nghiep.crop-species.export` |
| Thêm từ hệ thống (cần kèm `create`) | `nong-nghiep.crop-species.add-from-system` |

## 5. Dữ liệu

Bảng của menu này (tên gợi ý `crop_species`). Cột chung (id, tenant, kiểm toán, xoá mềm), xem [`../README.md`](../README.md) §6. Độ dài chữ là **đề xuất khởi điểm**, chốt khi thi công.

| Cột | Kiểu | Bắt buộc | Ghi chú |
| --- | --- | --- | --- |
| `code` | `varchar(50)` | Có | CH-BR-05; duy nhất theo đơn vị (chưa xoá) |
| `name` | `varchar(200)` | Có | CH-BR-06; không unique |
| `scientific_name` | `varchar(200)` | Không | Tên khoa học |
| `crop_group_id` | `uuid` FK | Có | Nhóm nuôi trồng; ⏳ P1-Q15 (một nhóm) |
| `yield_unit`, `base_unit` | `varchar(20)` | Có | Đơn vị sản lượng, đơn vị cơ sở (ô chọn cố định, P1-Q14 đã trả lời) |
| `growth_days`, `harvest_days`, `rest_days` | `integer` | Không | Số ngày, ≥ 0 (⏳ P1-Q12) |
| `citation` | `varchar(500)` | Không | Nguồn trích dẫn |
| `description` | `varchar(1000)` | Không | Mô tả |
| bảng con `crop_species_stage` (`crop_species_id`, `sort_order`, `name`, `description`) | — | — | Giai đoạn sinh trưởng, 0..n dòng |
| `source` | `varchar(20)` | Có | `ENTERPRISE` (Doanh nghiệp) hoặc `INHERITED` (DN kế thừa); CH-BR-03 |
| `library_key` | `varchar(100)` | Không | `key` của bản mẫu đã sao chép (`null` với bản tự tạo); duy nhất theo đơn vị trên bản chưa xoá — xoá mềm bản kế thừa thì bản mẫu hiện lại ở *chưa thêm* (ADR-0178 quyết định 7) |
| `is_active` | `boolean` | Có | Mặc định `true`; CH-BR-02 |

## 6. Thông báo riêng của menu

Dùng các mã `CH-TB` chung; menu này không khai thông báo riêng.

## 7. Giả định còn lại

Giả định (⏳) áp cho menu này: P1-Q09, P1-Q10, P1-Q11, P1-Q12, P1-Q15. Nội dung từng giả định, đề xuất mặc định và lý do: [`../README.md`](../README.md) §7. Quyết định đã chốt: §8.

## 8. Thư viện mẫu (bản mẫu của nút *Thêm từ hệ thống*)

Thư viện là **tệp JSON nhúng trong mã module** (`<khoá tài nguyên>.json`, ADR-0178 quyết định 6); mỗi bản mẫu có `key` ổn định — **không bao giờ đổi hay dùng lại** — và đúng các trường của lệnh Thêm. Đơn vị sao chép bản mẫu thành bản của mình (`source` = `INHERITED`, `library_key` = `key`), nhận ra bản đã kế thừa **theo `key`, không theo mã**. Danh sách dưới đây là **bản mẫu khởi điểm** (giả định ⏳ P1-Q32): lấy từ dữ liệu đọc được trên giao diện VNPT Green 27/11/2026; `backend-expert` chuyển thành tệp.

| `key` (gợi ý) | Mã | Tên | Tên khoa học | `cropGroupKey` | Đơn vị sản lượng | Đơn vị cơ sở |
| --- | --- | --- | --- | --- | --- | --- |
| `crop-species.00556` | 00556 | Thuốc dòi | Pouzolzia zeylanica (L.) Benn. | `crop-group.tt01.02` | tấn | ha |
| `crop-species.00563` | 00563 | Húng cây | Mentha arvensis | `crop-group.tt01.02` | tấn | ha |
| `crop-species.00465` | 00465 | Cải thìa (Cải chíp) | Brassica rapa subsp. chinensis (L.) Hanelt | `crop-group.tt01.02` | tấn | ha |
| `crop-species.00221` | 00221 | Tía tô | Perilla frutescens (L.) Britton | `crop-group.tt01.02` | tấn | ha |
| `crop-species.00212` | 00212 | Rau ngót | Sauropus androgynus (L.) Merr. | `crop-group.tt01.02` | tấn | ha |
| `crop-species.00072` | 00072 | Rau muống | Ipomoea aquatica Forssk. | `crop-group.tt01.02` | tấn | ha |
| `crop-species.00052` | 00052 | Khoai lang | Ipomoea batatas (L.) Lam. | `crop-group.tt01.04` | tấn | ha |
| `crop-species.00071` | 00071 | Rau dền | Amaranthus L. | `crop-group.tt01.02` | tấn | ha |
| `crop-species.00210` | 00210 | Rau diếp cá | Houttuynia cordata Thunb. | `crop-group.tt01.02` | tấn | ha |
| `crop-species.00046` | 00046 | Mồng tơi | Basella alba L. | `crop-group.tt01.02` | tấn | ha |
| `crop-species.00044` | 00044 | Húng quế | Ocimum basilicum L. | `crop-group.tt01.02` | tấn | ha |
| `crop-species.00184` | 00184 | Húng lủi | Mentha aquatica L. | `crop-group.tt01.02` | tấn | ha |
| `crop-species.00109` | 00109 | Cải bẹ | Brassica juncea (L.) Czern. | `crop-group.tt01.02` | tấn | ha |
| `crop-species.00042` | 00042 | Hành | Allium cepa L. | `crop-group.tt01.02` | tấn | ha |
| `crop-species.00111` | 00111 | Cải ngọt | Brassica rapa L. subsp. chinensis (L.) Hanelt | `crop-group.tt01.02` | tấn | ha |

15 loài này là toàn bộ loài thấy ở đơn vị VNPT đã đọc (7 do đơn vị tự thêm, 8 kế thừa). Thời gian sinh trưởng, thu hoạch, nghỉ, mô tả, giai đoạn: **để trống** (nguồn chỉ có ở một loài, `Thuốc dòi`, mô tả và 4 giai đoạn — không đưa vào thư viện).

**Sao chép kèm bản cha** (ADR-0178 quyết định 8): bản mẫu của danh mục này tham chiếu nhóm nuôi trồng bằng khoá `…Key`. Khi sao chép, đơn vị đã kế thừa bản cha thì dùng bản đó; **chưa có thì sao luôn bản cha trong cùng giao dịch**, bản cha cũng qua luật mã trùng (CH-BR-05) và trọn-hoặc-không. 

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| LCT-AC-08.1 (Chốt ADR-0178) | Đơn vị chưa có nhóm `Cây rau` | Thêm từ hệ thống loài `Tía tô` | Đơn vị có **hai** bản mới: nhóm `Cây rau` và loài `Tía tô`, cùng nguồn *DN kế thừa*; loài trỏ tới nhóm vừa sao; thông báo nêu đã thêm 2 |
| LCT-AC-08.2 | Đơn vị đã kế thừa nhóm `Cây rau` | Thêm từ hệ thống loài `Tía tô` và `Rau muống` | Thêm đúng **2** loài, cùng trỏ tới **một** nhóm `Cây rau` có sẵn (không tạo nhóm thứ hai) |
| LCT-AC-08.3 (CH-TB-12) | Đơn vị đã **tự tạo** nhóm mã `TT01.02` (nguồn *Doanh nghiệp*) | Thêm từ hệ thống loài `Tía tô` | **Không thêm gì** (trọn hoặc không); CH-TB-12 nêu mã `TT01.02` của nhóm mẫu |
| LCT-AC-08.4 | Đơn vị đã kế thừa loài `Tía tô` rồi **xoá** (xoá mềm) | Mở hộp *Thêm từ hệ thống* | `Tía tô` hiện lại ở *Dữ liệu chưa thêm*; thêm lại được |

**Cột bảng dữ liệu:** `source` (`ENTERPRISE`/`INHERITED`) và `library_key` — xem mục 5; thêm tay và nhập tệp luôn ra `ENTERPRISE`, `library_key` rỗng.
