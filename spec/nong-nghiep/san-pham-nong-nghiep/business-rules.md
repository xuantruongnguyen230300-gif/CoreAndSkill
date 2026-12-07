---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Menu Sản phẩm nông nghiệp — luật nghiệp vụ

> 📐 **ĐÍCH ĐẾN — CHƯA THI CÔNG.** Tiền tố mã `SPN-`. Tổng quan, luật chung `CH-` (danh mục), thông báo chung: [`../README.md`](../README.md) §4. Câu hỏi: [`../README.md`](../README.md). Mục ghi *Chốt* là người dùng hoặc kiến trúc sư đã quyết; mục gắn `⏳ P1-Qnn` là **giả định** (đề xuất mặc định đơn giản nhất, chưa duyệt, không chặn thi công); mục ghi *Nguồn* là thấy trên giao diện VNPT Green.

| | |
| --- | --- |
| **Phân loại** | Module `nong-nghiep` — Pha 1, nhóm Danh mục về Nông nghiệp |
| **Ngày** | 2026-11-27 (đọc giao diện) · 2026-11-28 (người dùng chốt, kiến trúc sư ADR-0176) |
| **Trạng thái** | Đã đặc tả, chưa thi công — `⏳` là **giả định** (không chặn thi công), liệt kê ở [`../README.md`](../README.md) §7 |

## 1. Bối cảnh và phạm vi

Sản phẩm thu hoạch/bán ra của một loài (ví dụ *Tía tô tươi*, đơn vị tính *kg*). Là ô chọn của kế hoạch thu mua, phiếu thu mua, kho nông sản (Pha 3–5). Cột Lĩnh vực suy từ nhóm.

**Có:** danh sách, tìm, lọc, thêm, sửa, xem chi tiết, ngừng hoạt động, xoá (khi chưa dùng), **Thêm từ hệ thống**, **nhập từ tệp**, **xuất ra tệp**.

**KHÔNG:** màn quản lý thư viện danh mục mẫu trong mã module (đã quyết P1-Q03) · đồng bộ ngược giữa bản kế thừa và bản gốc (đã quyết P1-Q02).

**Nguồn đã đọc:** Màn 44 (15 sản phẩm, đều `kg`, đơn vị *kg*, nguồn *Doanh nghiệp*) và **form Thêm mới** đã mở: chọn *Nhóm nuôi trồng*, *Loài nuôi trồng*, rồi khối **Thông tin sản phẩm nông nghiệp** với nút *Thêm sản phẩm* (nhiều dòng); nút *Lưu*, *Lưu và Thêm mới*.

**Dữ liệu mẫu trong AC lấy từ nguồn** (ví dụ `TT00070-01` — Tía tô tươi).

## 2. User Story

### SPN-US-01 — Xem và tìm sản phẩm nông nghiệp

> Là người dùng có quyền xem, tôi muốn xem danh sách sản phẩm nông nghiệp của đơn vị và tìm nhanh một bản ghi, để chọn đúng bản ghi khi lập danh mục hay chứng từ.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| SPN-AC-01.1 | Đơn vị có sản phẩm nông nghiệp `TT00070-01` (Tía tô tươi) và `TT00556-01` (Thuốc dòi tươi) | Mở màn | Bảng có đúng các cột: Mã sản phẩm nông nghiệp, Tên sản phẩm, Đơn vị tính, Loài nuôi trồng, Nhóm nuôi trồng, Lĩnh vực, Nguồn dữ liệu, Trạng thái, Thao tác; mỗi dòng hiện mã và tên bản ghi; **Nguồn dữ liệu** của mỗi dòng là *Doanh nghiệp* hoặc *DN kế thừa* |
| SPN-AC-01.2 (CH-BR-09) | Như trên | Gõ `tươi` vào ô tìm theo Mã/Tên | Chỉ còn dòng mà mã hoặc tên chứa `tươi` (không phân biệt hoa/thường, dấu) |
| SPN-AC-01.3 (CH-TB-10) | Như trên | Gõ `zzzz` vào ô tìm | Bảng không có dòng; hiện CH-TB-10 (không phải CH-TB-09) |
| SPN-AC-01.4 | Đơn vị có cả bản ghi nguồn *Doanh nghiệp* và *DN kế thừa* | Lọc Nguồn dữ liệu = *DN kế thừa* | Chỉ còn dòng *DN kế thừa* |
| SPN-AC-01.5 | Có bản ghi *Hoạt động* và *Ngừng hoạt động* | Lọc Trạng thái = *Ngừng hoạt động* | Chỉ còn dòng *Ngừng hoạt động* |
| SPN-AC-01.6 (CH-TB-09) | Đơn vị chưa có bản ghi nào | Mở màn | Hiện CH-TB-09; có nút Thêm mới và *Thêm từ hệ thống* nếu có quyền |
| SPN-AC-01.7 (CH-BR-01) | Đơn vị khác có bản ghi `TT00070-01` | Người dùng đơn vị này mở màn, gõ `TT00070-01` vào ô tìm | Không thấy bản ghi của đơn vị khác |
| SPN-AC-01.8 (CH-BR-08) | Tài khoản không có `nong-nghiep.agri-products.read` | Xem menu; gõ địa chỉ màn | Không thấy mục menu; địa chỉ bị chặn |

### SPN-US-02 — Thêm sản phẩm nông nghiệp

> Là người dùng có quyền thêm, tôi muốn thêm một sản phẩm nông nghiệp của riêng đơn vị, để đơn vị có bản ghi mà nguồn chung không có.

Form Thêm (**Nguồn**): chọn **Nhóm nuôi trồng** và **Loài nuôi trồng** (bắt buộc, loài thuộc nhóm đã chọn), rồi bấm *Thêm sản phẩm* để thêm **nhiều dòng sản phẩm** cho loài đó; nguồn chỉ cho thấy khối này trống, **các ô của một dòng chưa thấy**. ⏳ P1-Q15 đề xuất mỗi dòng: Mã, Tên, Đơn vị tính.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| SPN-AC-02.1 (⏳ P1-Q09) | Form Thêm | Nhập Mã `ZZ-001`, Tên `Bản mới`, Lưu | CH-TB-01; bản ghi hiện ở bảng với Nguồn dữ liệu = *Doanh nghiệp*, Trạng thái = *Hoạt động* |
| SPN-AC-02.2 (CH-TB-04) | Form Thêm | Để trống **Mã** (hoặc **Tên**), Lưu | Không lưu; báo CH-TB-04 đúng ô trống |
| SPN-AC-02.3 (CH-TB-12, ⏳ P1-Q09) | Đã có bản ghi mã `TT00070-01` | Thêm bản ghi mã `tt00070-01` (hoặc có khoảng trắng hai đầu) | Không lưu; CH-TB-12 nêu mã |
| SPN-AC-02.4 (⏳ P1-Q09) | Đơn vị khác đã có mã `ZZ-001` | Thêm mã `ZZ-001` ở đơn vị này | Lưu được; hai đơn vị độc lập |
| SPN-AC-02.5 (CH-BR-06) | Đã có bản ghi tên `Tía tô tươi` mã `TT00070-01` | Thêm bản ghi tên `Tía tô tươi` mã `ZZ-002` | Lưu được; bảng có hai dòng cùng tên, khác mã |
| SPN-AC-02.6 | Đã có bản ghi `ZZ-001`; bản ghi này đã bị xoá | Thêm lại mã `ZZ-001` | Lưu được (xoá mềm không giữ mã) |
| SPN-AC-02.7 (CH-TB-08) | Form Thêm đã nhập dở | Bấm Huỷ | Hiện CH-TB-08; chọn ở lại thì giữ nguyên, chọn bỏ thì đóng form, không lưu |
| SPN-AC-02.8 (CH-BR-08) | Tài khoản chỉ có `read` | Nhìn màn | Không có nút Thêm mới |
| SPN-AC-02.9 | Chọn Nhóm `Cây rau`, Loài `Tía tô` | Thêm hai dòng sản phẩm (`TT00070-02` `Tía tô sấy`, `TT00070-03` `Tía tô cắt khúc`), Lưu | Tạo cả hai; bảng thêm hai dòng, cột Loài `Tía tô`, Nhóm `Cây rau`, Lĩnh vực `Trồng trọt` |
| SPN-AC-02.10 | Hai dòng sản phẩm, một dòng trùng mã bản đã có | Lưu | Không lưu dòng nào; CH-TB-12 chỉ dòng trùng |
| SPN-AC-02.11 | Đã chọn Nhóm `Cây rau` | Mở ô Loài | Chỉ có loài thuộc `Cây rau` (không có `Khoai lang`) |
| SPN-AC-02.12 | Chưa có dòng sản phẩm nào | Lưu | Không lưu; báo cần ít nhất một sản phẩm (CH-TB-04) |

### SPN-US-03 — Sửa, ngừng hoạt động và xoá sản phẩm nông nghiệp

> Là người dùng có quyền sửa, tôi muốn chỉnh hoặc ngừng dùng một sản phẩm nông nghiệp, để danh mục luôn đúng mà chứng từ cũ không bị hỏng.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| SPN-AC-03.1 | Bản ghi nguồn *Doanh nghiệp* | Sửa Tên rồi Lưu | CH-TB-02; mọi chỗ chọn bản ghi này hiện tên mới (cùng một bản ghi) |
| SPN-AC-03.2 (CH-BR-04, Nguồn 27/11/2026) | Bản ghi *DN kế thừa* | Mở form Sửa, đổi Tên, Lưu | Lưu được như bản ghi *Doanh nghiệp* (nguồn: ô của dòng kế thừa không bị khoá); Nguồn dữ liệu vẫn là *DN kế thừa* |
| SPN-AC-03.3 (CH-BR-02, ⏳ P1-Q10) | Bản ghi `TT00070-01` đang *Hoạt động* | Tắt *Hoạt động*, Lưu | CH-TB-02; bản ghi vẫn hiện ở bảng với Trạng thái *Ngừng hoạt động*; **không** hiện ở ô chọn của form thêm mới ở nơi khác; bản ghi/chứng từ cũ đã dùng nó vẫn hiện tên |
| SPN-AC-03.4 (CH-BR-02) | Bản ghi *Ngừng hoạt động* | Bật lại *Hoạt động*, Lưu | Hiện lại ở ô chọn |
| SPN-AC-03.5 (CH-BR-07, ⏳ P1-Q10) | Bản ghi nguồn *Doanh nghiệp*, chưa được dùng | Xoá, xác nhận CH-TB-05 | CH-TB-03; bản ghi biến khỏi bảng |
| SPN-AC-03.6 (CH-TB-06, ⏳ P1-Q10) | Sản phẩm `Tía tô tươi` đã có trong một kế hoạch thu mua (Pha 3–5) | Xoá | Không xoá; CH-TB-06 nêu nơi đang dùng, gợi ý Ngừng hoạt động |
| SPN-AC-03.7 (CH-TB-11) | Bản ghi X đã bị người khác xoá sau lúc bảng tải | Bấm Sửa X | Không mở form; CH-TB-11 |
| SPN-AC-03.8 (CH-BR-08) | Tài khoản có `update` nhưng không có `delete` | Nhìn dòng | Có Sửa, **không** có Xoá |
| SPN-AC-03.9 | Bản ghi `TT00070-01` | Bấm *Xem chi tiết* | Hộp chỉ đọc hiện đủ các trường của form, không có nút Lưu; tài khoản chỉ có `read` thấy hộp này nhưng không có Sửa |

### SPN-US-04 — Thêm sản phẩm nông nghiệp từ hệ thống

> Là người dùng có quyền thêm, tôi muốn lấy sản phẩm nông nghiệp có sẵn của hệ thống về đơn vị, để khỏi gõ lại danh mục chuẩn.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| SPN-AC-04.1 (đã quyết P1-Q02) | Thư viện mẫu có `TT00070-01`, đơn vị chưa có | Bấm *Thêm từ hệ thống*, chọn `TT00070-01`, xác nhận | CH-TB-01; đơn vị có bản ghi cùng mã, cùng tên, Nguồn dữ liệu = *DN kế thừa*, Trạng thái *Hoạt động* |
| SPN-AC-04.2 (CH-BR-03) | Đơn vị đã kế thừa `TT00070-01` | Mở danh sách chọn của *Thêm từ hệ thống* | `TT00070-01` **không** còn trong danh sách chọn |
| SPN-AC-04.3 (CH-TB-12) | Đơn vị đã tự thêm bản ghi mã `TT00070-01` (nguồn *Doanh nghiệp*) | Chọn bản ghi chung cùng mã `TT00070-01` | Không thêm; CH-TB-12 (mã đã có) |
| SPN-AC-04.4 (CH-TB-17) | Đơn vị đã có mọi bản ghi của thư viện mẫu | Bấm *Thêm từ hệ thống* | CH-TB-17 |
| SPN-AC-04.5 (đã quyết P1-Q02) | Đã kế thừa `TT00070-01`; sau đó bản gốc ở thư viện mẫu đổi tên | Xem bản của đơn vị | Tên **không** đổi theo |
| SPN-AC-04.6 (CH-BR-08) | Tài khoản có `create` nhưng không có `add-from-system` | Nhìn thanh công cụ | **Không** có nút *Thêm từ hệ thống* |

### SPN-US-05 — Nhập và xuất sản phẩm nông nghiệp

> Là người dùng có quyền, tôi muốn nhập danh sách từ tệp Excel và xuất danh sách ra tệp, để lập hay đối chiếu danh mục nhanh. Khuôn: CH-BR-10 (⏳ P1-Q11).

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| SPN-AC-05.1 | Tài khoản có `import` và `create` | Bấm Tải tệp mẫu | Tệp `.xlsx` chỉ một dòng tiêu đề tiếng Việt = các trường form Thêm (trừ nguồn, trạng thái) |
| SPN-AC-05.2 | Tệp 3 dòng hợp lệ | Nhập | CH-TB-14 nêu số 3; 3 bản ghi Nguồn *Doanh nghiệp*, *Hoạt động* |
| SPN-AC-05.3 | Tệp 5 dòng, dòng 2 thiếu Tên | Nhập | 4 dòng thêm, dòng 2 không thêm; CH-TB-15 (4 thêm, 1 lỗi) kèm Tải dòng lỗi; tệp lỗi có cột **Lỗi** nêu `Tên` bắt buộc |
| SPN-AC-05.4 (CH-BR-10) | Đã có bản ghi mã `TT00070-01` | Nhập tệp có một dòng mã `TT00070-01` | Dòng lỗi (trùng mã); bản ghi có sẵn **không đổi** |
| SPN-AC-05.5 (CH-TB-16) | Tệp thiếu cột **Mã** | Nhập | Hộp ở lại; CH-TB-16 nêu cột thiếu; không thêm gì |
| SPN-AC-05.6 (CH-BR-08) | Có `create` nhưng không có `import` | Nhìn thanh công cụ | Không có nút Nhập |
| SPN-AC-05.7 | Bảng đang lọc Nguồn = *DN kế thừa* | Bấm Xuất dữ liệu | Tệp `.xlsx` chỉ có các dòng đang lọc; tiêu đề và nhãn bằng tiếng Việt; cột = cột của bảng; ngày `dd/MM/yyyy` |
| SPN-AC-05.8 (CH-BR-08) | Tài khoản không có `export` | Nhìn thanh công cụ | Không có nút Xuất dữ liệu |

## 3. Business Rule

Luật chung của danh mục: `CH-BR-01…12` ở [`../README.md`](../README.md) §4 (tenant, hoạt động/ngừng, nguồn dữ liệu, mã, tên, xoá khi đang dùng, quyền, tìm/lọc, nhập/xuất, nhật ký). Dưới đây là phần **riêng** của menu.

| # | Luật | Vi phạm thì sao | Căn cứ |
| --- | --- | --- | --- |
| SPN-BR-01 | Mỗi sản phẩm thuộc **một loài**; **Nhóm nuôi trồng** và **Lĩnh vực** của sản phẩm là của loài đó, không nhập riêng | Trống: CH-TB-04 | Nguồn (form chọn nhóm rồi loài); ⏳ P1-Q15 |
| SPN-BR-02 | **Đơn vị tính** bắt buộc, **ô chọn** từ danh sách đơn vị tính (không gõ tự do; nguồn dùng ô chọn cho đơn vị của loài), không quy đổi | Trống: CH-TB-04 | Nguồn gián tiếp (ô chọn ở loài); đã quyết P1-Q14 |
| SPN-BR-03 | Một lần Lưu có thể tạo **nhiều sản phẩm** của cùng một loài; nếu **một dòng** sai (thiếu mã/tên, trùng mã) thì **không lưu dòng nào** | Dòng sai: CH-TB-04 / CH-TB-12 ở đúng dòng | ⏳ P1-Q15 |
| SPN-BR-04 | **Đổi loài** ở form Sửa được phép (nhóm đi theo loài mới); chưa có luật cấm khi Pha 3–5 đã dùng sản phẩm | — | Giả định ⏳ P1-Q37 |

**"Đang được dùng" (CH-BR-07) với sản phẩm nông nghiệp:** có **kế hoạch thu mua**, **phiếu thu mua**, **phiếu nhập/xuất kho nông sản** (Pha 3–5) trỏ tới sản phẩm — BA các pha đó bổ sung khi định nghĩa.

## 4. Quyền

| Hành động | Khoá (gợi ý, chốt khi thi công) |
| --- | --- |
| Xem (danh sách, hộp chi tiết) | `nong-nghiep.agri-products.read` |
| Thêm | `nong-nghiep.agri-products.create` |
| Sửa | `nong-nghiep.agri-products.update` |
| Xoá | `nong-nghiep.agri-products.delete` |
| Nhập từ tệp (cần kèm `create`) | `nong-nghiep.agri-products.import` |
| Xuất ra tệp | `nong-nghiep.agri-products.export` |
| Thêm từ hệ thống (cần kèm `create`) | `nong-nghiep.agri-products.add-from-system` |

## 5. Dữ liệu

Bảng của menu này (tên gợi ý `agri_product`). Cột chung (id, tenant, kiểm toán, xoá mềm), xem [`../README.md`](../README.md) §6. Độ dài chữ là **đề xuất khởi điểm**, chốt khi thi công.

| Cột | Kiểu | Bắt buộc | Ghi chú |
| --- | --- | --- | --- |
| `code` | `varchar(50)` | Có | CH-BR-05; duy nhất theo đơn vị (chưa xoá) |
| `name` | `varchar(200)` | Có | CH-BR-06; không unique |
| `unit` | `varchar(20)` | Có | Đơn vị tính, chọn từ danh sách; đã quyết P1-Q14 |
| `crop_species_id` | `uuid` FK | Có | Loài; nhóm và lĩnh vực suy từ loài (không lưu lại) |
| `source` | `varchar(20)` | Có | `ENTERPRISE` (Doanh nghiệp) hoặc `INHERITED` (DN kế thừa); CH-BR-03 |
| `library_key` | `varchar(100)` | Không | `key` của bản mẫu đã sao chép (`null` với bản tự tạo); duy nhất theo đơn vị trên bản chưa xoá — xoá mềm bản kế thừa thì bản mẫu hiện lại ở *chưa thêm* (ADR-0178 quyết định 7) |
| `is_active` | `boolean` | Có | Mặc định `true`; CH-BR-02 |

## 6. Thông báo riêng của menu

Dùng các mã `CH-TB` chung; menu này không khai thông báo riêng.

## 7. Giả định còn lại

Giả định (⏳) áp cho menu này: P1-Q09, P1-Q10, P1-Q11, P1-Q15. Nội dung từng giả định, đề xuất mặc định và lý do: [`../README.md`](../README.md) §7. Quyết định đã chốt: §8.

## 8. Thư viện mẫu (bản mẫu của nút *Thêm từ hệ thống*)

Thư viện là **tệp JSON nhúng trong mã module** (`<khoá tài nguyên>.json`, ADR-0178 quyết định 6); mỗi bản mẫu có `key` ổn định — **không bao giờ đổi hay dùng lại** — và đúng các trường của lệnh Thêm. Đơn vị sao chép bản mẫu thành bản của mình (`source` = `INHERITED`, `library_key` = `key`), nhận ra bản đã kế thừa **theo `key`, không theo mã**. Danh sách dưới đây là **bản mẫu khởi điểm** (giả định ⏳ P1-Q32): lấy từ dữ liệu đọc được trên giao diện VNPT Green 27/11/2026; `backend-expert` chuyển thành tệp.

| `key` (gợi ý) | Mã | Tên | Đơn vị tính | `cropSpeciesKey` |
| --- | --- | --- | --- | --- |
| `agri-product.tt00556-01` | TT00556-01 | Thuốc dòi tươi | kg | `crop-species.00556` (Thuốc dòi) |
| `agri-product.tt00070-01` | TT00070-01 | Tía tô tươi | kg | `crop-species.00221` (Tía tô) |
| `agri-product.tt00062-01` | TT00062-01 | Rau ngót tươi | kg | `crop-species.00212` (Rau ngót) |
| `agri-product.tt00061-01` | TT00061-01 | Rau muống tươi | kg | `crop-species.00072` (Rau muống) |
| `agri-product.tt00056-01` | TT00056-01 | Rau dền tươi | kg | `crop-species.00071` (Rau dền) |
| `agri-product.tt00057-01` | TT00057-01 | Rau diếp cá tươi | kg | `crop-species.00210` (Rau diếp cá) |
| `agri-product.tt00046-01` | TT00046-01 | Mồng tơi tươi | kg | `crop-species.00046` (Mồng tơi) |
| `agri-product.tt00086-02` | TT00086-02 | Ngọn rau lang | kg | `crop-species.00052` (Khoai lang) |
| `agri-product.tt00044-01` | TT00044-01 | Húng quế tươi | kg | `crop-species.00044` (Húng quế) |
| `agri-product.tt00043-01` | TT00043-01 | Húng lủi tươi | kg | `crop-species.00184` (Húng lủi) |
| `agri-product.tthungcay-01` | TTHUNGCAY-01 | Húng cây tươi | kg | `crop-species.00563` (Húng cây) |
| `agri-product.tt00040-01` | TT00040-01 | Hành lá | kg | `crop-species.00042` (Hành) |
| `agri-product.tt00465-01` | TT00465-01 | Cải thìa tươi | kg | `crop-species.00465` (Cải thìa (Cải chíp)) |
| `agri-product.tt00022-01` | TT00022-01 | Cải ngọt tươi | kg | `crop-species.00111` (Cải ngọt) |
| `agri-product.tt00018-01` | TT00018-01 | Cải bẹ tươi | kg | `crop-species.00109` (Cải bẹ) |

Mã sản phẩm **không suy ra** từ mã loài (ví dụ `TT00070-01` cho loài `00221`): giữ đúng mã thấy ở nguồn.

**Sao chép kèm bản cha** (ADR-0178 quyết định 8): bản mẫu của danh mục này tham chiếu loài cây trồng (và nhóm của loài) bằng khoá `…Key`. Khi sao chép, đơn vị đã kế thừa bản cha thì dùng bản đó; **chưa có thì sao luôn bản cha trong cùng giao dịch**, bản cha cũng qua luật mã trùng (CH-BR-05) và trọn-hoặc-không. 

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| SPN-AC-08.1 (Chốt ADR-0178) | Đơn vị chưa có nhóm `Cây rau` và loài `Tía tô` | Thêm từ hệ thống sản phẩm `Tía tô tươi` | Đơn vị có **ba** bản mới: nhóm, loài, sản phẩm, đều *DN kế thừa*, trỏ nhau đúng |
| SPN-AC-08.2 | Đơn vị đã kế thừa loài `Tía tô` | Thêm từ hệ thống `Tía tô tươi` | Chỉ thêm **một** bản (sản phẩm), trỏ tới loài có sẵn |
| SPN-AC-08.3 (CH-TB-12) | Đơn vị đã tự tạo loài mã `00221` | Thêm từ hệ thống `Tía tô tươi` | Không thêm gì; CH-TB-12 nêu mã `00221` |
| SPN-AC-08.4 | Chọn hai sản phẩm cùng loài `Tía tô` | Thêm từ hệ thống | Loài và nhóm chỉ được sao **một** lần |

**Cột bảng dữ liệu:** `source` (`ENTERPRISE`/`INHERITED`) và `library_key` — xem mục 5; thêm tay và nhập tệp luôn ra `ENTERPRISE`, `library_key` rỗng.
