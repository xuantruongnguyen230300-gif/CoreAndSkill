---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Menu Hoạt chất / thành phần — luật nghiệp vụ

> 📐 **ĐÍCH ĐẾN — CHƯA THI CÔNG.** Tiền tố mã `HC-`. Tổng quan, luật chung `CH-` (danh mục), thông báo chung: [`../README.md`](../README.md) §4. Câu hỏi: [`../README.md`](../README.md). Mục ghi *Chốt* là người dùng hoặc kiến trúc sư đã quyết; mục gắn `⏳ P1-Qnn` là **giả định** (đề xuất mặc định đơn giản nhất, chưa duyệt, không chặn thi công); mục ghi *Nguồn* là thấy trên giao diện VNPT Green.

| | |
| --- | --- |
| **Phân loại** | Module `nong-nghiep` — Pha 1, nhóm Danh mục về Vật tư, nguyên vật liệu |
| **Ngày** | 2026-11-27 (đọc giao diện) · 2026-11-28 (người dùng chốt, kiến trúc sư ADR-0176) |
| **Trạng thái** | Đã đặc tả, chưa thi công — `⏳` là **giả định** (không chặn thi công), liệt kê ở [`../README.md`](../README.md) §7 |

## 1. Bối cảnh và phạm vi

Hoạt chất (của thuốc BVTV) hoặc thành phần (của phân bón), thuộc một nhóm vật tư và có **tình trạng kiểm soát** (⏳ P1-Q13: giá trị chưa biết). Là ô chọn của thuốc bảo vệ thực vật (đã quyết P1-Q16) và là một nhóm của ngân hàng giá.

**Có:** danh sách, tìm, lọc, thêm, sửa, xem chi tiết, ngừng hoạt động, xoá (khi chưa dùng), **Thêm từ hệ thống**, **nhập từ tệp**, **xuất ra tệp**.

**KHÔNG:** màn quản lý thư viện danh mục mẫu trong mã module (đã quyết P1-Q03) · đồng bộ ngược giữa bản kế thừa và bản gốc (đã quyết P1-Q02).

**Nguồn đã đọc:** Màn 46 (rỗng): cột; bộ lọc Nguồn, Nhóm vật tư (*Thuốc bảo vệ thực vật*, *Phân bón*), Phân loại vật tư, Trạng thái. **Form Thêm đọc 27/11/2026** (tệp đọc giao diện (ngoài repo), ghi chú [9]): Mã\*, Tên\*, Lĩnh vực (`Trồng trọt`), Nhóm vật tư, Phân loại vật tư, Nguồn trích dẫn, Tình trạng kiểm soát (*Cấm*, *Hạn chế*), Mô tả, Hoạt động.

**Dữ liệu mẫu trong AC là minh hoạ** (nguồn không có dòng dữ liệu nào cho danh mục này).

## 2. User Story

### HC-US-01 — Xem và tìm hoạt chất / thành phần

> Là người dùng có quyền xem, tôi muốn xem danh sách hoạt chất / thành phần của đơn vị và tìm nhanh một bản ghi, để chọn đúng bản ghi khi lập danh mục hay chứng từ.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| HC-AC-01.1 | Đơn vị có hoạt chất / thành phần `HC-001` (Abamectin) và `HC-002` (Chlorpyrifos Ethyl) | Mở màn | Bảng có đúng các cột: Mã hoạt chất/thành phần, Tên hoạt chất/thành phần, Nhóm vật tư, Phân loại vật tư, Tình trạng kiểm soát, Nguồn dữ liệu, Trạng thái, Thao tác; mỗi dòng hiện mã và tên bản ghi; **Nguồn dữ liệu** của mỗi dòng là *Doanh nghiệp* hoặc *DN kế thừa* |
| HC-AC-01.2 (CH-BR-09) | Như trên | Gõ `aba` vào ô tìm theo Mã/Tên | Chỉ còn dòng mà mã hoặc tên chứa `aba` (không phân biệt hoa/thường, dấu) |
| HC-AC-01.3 (CH-TB-10) | Như trên | Gõ `zzzz` vào ô tìm | Bảng không có dòng; hiện CH-TB-10 (không phải CH-TB-09) |
| HC-AC-01.4 | Đơn vị có cả bản ghi nguồn *Doanh nghiệp* và *DN kế thừa* | Lọc Nguồn dữ liệu = *DN kế thừa* | Chỉ còn dòng *DN kế thừa* |
| HC-AC-01.5 | Có bản ghi *Hoạt động* và *Ngừng hoạt động* | Lọc Trạng thái = *Ngừng hoạt động* | Chỉ còn dòng *Ngừng hoạt động* |
| HC-AC-01.6 (CH-TB-09) | Đơn vị chưa có bản ghi nào | Mở màn | Hiện CH-TB-09; có nút Thêm mới và *Thêm từ hệ thống* nếu có quyền |
| HC-AC-01.7 (CH-BR-01) | Đơn vị khác có bản ghi `HC-001` | Người dùng đơn vị này mở màn, gõ `HC-001` vào ô tìm | Không thấy bản ghi của đơn vị khác |
| HC-AC-01.8 (CH-BR-08) | Tài khoản không có `nong-nghiep.active-ingredients.read` | Xem menu; gõ địa chỉ màn | Không thấy mục menu; địa chỉ bị chặn |

### HC-US-02 — Thêm hoạt chất / thành phần

> Là người dùng có quyền thêm, tôi muốn thêm một hoạt chất / thành phần của riêng đơn vị, để đơn vị có bản ghi mà nguồn chung không có.

Form Thêm (**Nguồn**, đọc 27/11/2026): **Mã hoạt chất/thành phần\***, **Tên hoạt chất/thành phần\***, Lĩnh vực (`Trồng trọt`), Nhóm vật tư (*Thuốc bảo vệ thực vật* / *Phân bón*), Phân loại vật tư (liệt kê theo nhóm vật tư đã chọn), Nguồn trích dẫn, **Tình trạng kiểm soát** (*Cấm* / *Hạn chế*), Mô tả (≤ 1.000), Hoạt động. Chỉ Mã và Tên có dấu \*.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| HC-AC-02.1 (⏳ P1-Q09) | Form Thêm | Mã `HC-001`, Tên `Abamectin`, Lưu | CH-TB-01; bản ghi hiện ở bảng với Nguồn dữ liệu = *Doanh nghiệp*, Trạng thái = *Hoạt động* |
| HC-AC-02.2 (CH-TB-04) | Form Thêm | Để trống **Mã** (hoặc **Tên**), Lưu | Không lưu; báo CH-TB-04 đúng ô trống |
| HC-AC-02.3 (CH-TB-12, ⏳ P1-Q09) | Đã có bản ghi mã `HC-001` | Thêm bản ghi mã `hc-001` (hoặc có khoảng trắng hai đầu) | Không lưu; CH-TB-12 nêu mã |
| HC-AC-02.4 (⏳ P1-Q09) | Đơn vị khác đã có mã `ZZ-001` | Thêm mã `ZZ-001` ở đơn vị này | Lưu được; hai đơn vị độc lập |
| HC-AC-02.5 (CH-BR-06) | Đã có bản ghi tên `Abamectin` mã `HC-001` | Thêm bản ghi tên `Abamectin` mã `ZZ-002` | Lưu được; bảng có hai dòng cùng tên, khác mã |
| HC-AC-02.6 | Đã có bản ghi `ZZ-001`; bản ghi này đã bị xoá | Thêm lại mã `ZZ-001` | Lưu được (xoá mềm không giữ mã) |
| HC-AC-02.7 (CH-TB-08) | Form Thêm đã nhập dở | Bấm Huỷ | Hiện CH-TB-08; chọn ở lại thì giữ nguyên, chọn bỏ thì đóng form, không lưu |
| HC-AC-02.8 (CH-BR-08) | Tài khoản chỉ có `read` | Nhìn màn | Không có nút Thêm mới |
| HC-AC-02.9 | Form Thêm | Chưa chọn Nhóm vật tư, mở ô Phân loại | *Không có dữ liệu* |
| HC-AC-02.10 | Form Thêm | Chọn Nhóm `Thuốc bảo vệ thực vật` | Phân loại có 13 giá trị (`Thuốc trừ sâu`…`Thuốc xử lý hạt giống`) |
| HC-AC-02.11 | Form Thêm | Mở ô Tình trạng kiểm soát | Có đúng `Cấm`, `Hạn chế` |
| HC-AC-02.12 | Đã chọn Phân loại `Thuốc trừ sâu` | Đổi Nhóm vật tư sang `Phân bón` | Phân loại bị xoá; chọn lại trong 5 loại phân bón |

### HC-US-03 — Sửa, ngừng hoạt động và xoá hoạt chất / thành phần

> Là người dùng có quyền sửa, tôi muốn chỉnh hoặc ngừng dùng một hoạt chất / thành phần, để danh mục luôn đúng mà chứng từ cũ không bị hỏng.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| HC-AC-03.1 | Bản ghi nguồn *Doanh nghiệp* | Sửa Tên rồi Lưu | CH-TB-02; mọi chỗ chọn bản ghi này hiện tên mới (cùng một bản ghi) |
| HC-AC-03.2 (CH-BR-04, Nguồn 27/11/2026) | Bản ghi *DN kế thừa* | Mở form Sửa, đổi Tên, Lưu | Lưu được như bản ghi *Doanh nghiệp* (nguồn: ô của dòng kế thừa không bị khoá); Nguồn dữ liệu vẫn là *DN kế thừa* |
| HC-AC-03.3 (CH-BR-02, ⏳ P1-Q10) | Bản ghi `HC-001` đang *Hoạt động* | Tắt *Hoạt động*, Lưu | CH-TB-02; bản ghi vẫn hiện ở bảng với Trạng thái *Ngừng hoạt động*; **không** hiện ở ô chọn của form thêm mới ở nơi khác; bản ghi/chứng từ cũ đã dùng nó vẫn hiện tên |
| HC-AC-03.4 (CH-BR-02) | Bản ghi *Ngừng hoạt động* | Bật lại *Hoạt động*, Lưu | Hiện lại ở ô chọn |
| HC-AC-03.5 (CH-BR-07, ⏳ P1-Q10) | Bản ghi nguồn *Doanh nghiệp*, chưa được dùng | Xoá, xác nhận CH-TB-05 | CH-TB-03; bản ghi biến khỏi bảng |
| HC-AC-03.6 (CH-TB-06, ⏳ P1-Q10) | Hoạt chất `HC-001` đã được một thuốc BVTV chọn | Xoá | Không xoá; CH-TB-06 nêu nơi đang dùng, gợi ý Ngừng hoạt động |
| HC-AC-03.7 (CH-TB-11) | Bản ghi X đã bị người khác xoá sau lúc bảng tải | Bấm Sửa X | Không mở form; CH-TB-11 |
| HC-AC-03.8 (CH-BR-08) | Tài khoản có `update` nhưng không có `delete` | Nhìn dòng | Có Sửa, **không** có Xoá |
| HC-AC-03.9 | Bản ghi `HC-001` | Bấm *Xem chi tiết* | Hộp chỉ đọc hiện đủ các trường của form, không có nút Lưu; tài khoản chỉ có `read` thấy hộp này nhưng không có Sửa |

### HC-US-04 — Thêm hoạt chất / thành phần từ hệ thống

> Là người dùng có quyền thêm, tôi muốn lấy hoạt chất / thành phần có sẵn của hệ thống về đơn vị, để khỏi gõ lại danh mục chuẩn.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| HC-AC-04.1 (đã quyết P1-Q02) | Thư viện mẫu có `HC-001`, đơn vị chưa có | Bấm *Thêm từ hệ thống*, chọn `HC-001`, xác nhận | CH-TB-01; đơn vị có bản ghi cùng mã, cùng tên, Nguồn dữ liệu = *DN kế thừa*, Trạng thái *Hoạt động* |
| HC-AC-04.2 (CH-BR-03) | Đơn vị đã kế thừa `HC-001` | Mở danh sách chọn của *Thêm từ hệ thống* | `HC-001` **không** còn trong danh sách chọn |
| HC-AC-04.3 (CH-TB-12) | Đơn vị đã tự thêm bản ghi mã `HC-001` (nguồn *Doanh nghiệp*) | Chọn bản ghi chung cùng mã `HC-001` | Không thêm; CH-TB-12 (mã đã có) |
| HC-AC-04.4 (CH-TB-17) | Đơn vị đã có mọi bản ghi của thư viện mẫu | Bấm *Thêm từ hệ thống* | CH-TB-17 |
| HC-AC-04.5 (đã quyết P1-Q02) | Đã kế thừa `HC-001`; sau đó bản gốc ở thư viện mẫu đổi tên | Xem bản của đơn vị | Tên **không** đổi theo |
| HC-AC-04.6 (CH-BR-08) | Tài khoản có `create` nhưng không có `add-from-system` | Nhìn thanh công cụ | **Không** có nút *Thêm từ hệ thống* |

### HC-US-05 — Nhập và xuất hoạt chất / thành phần

> Là người dùng có quyền, tôi muốn nhập danh sách từ tệp Excel và xuất danh sách ra tệp, để lập hay đối chiếu danh mục nhanh. Khuôn: CH-BR-10 (⏳ P1-Q11).

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| HC-AC-05.1 | Tài khoản có `import` và `create` | Bấm Tải tệp mẫu | Tệp `.xlsx` chỉ một dòng tiêu đề tiếng Việt = các trường form Thêm (trừ nguồn, trạng thái) |
| HC-AC-05.2 | Tệp 3 dòng hợp lệ | Nhập | CH-TB-14 nêu số 3; 3 bản ghi Nguồn *Doanh nghiệp*, *Hoạt động* |
| HC-AC-05.3 | Tệp 5 dòng, dòng 2 thiếu Tên | Nhập | 4 dòng thêm, dòng 2 không thêm; CH-TB-15 (4 thêm, 1 lỗi) kèm Tải dòng lỗi; tệp lỗi có cột **Lỗi** nêu `Tên` bắt buộc |
| HC-AC-05.4 (CH-BR-10) | Đã có bản ghi mã `HC-001` | Nhập tệp có một dòng mã `HC-001` | Dòng lỗi (trùng mã); bản ghi có sẵn **không đổi** |
| HC-AC-05.5 (CH-TB-16) | Tệp thiếu cột **Mã** | Nhập | Hộp ở lại; CH-TB-16 nêu cột thiếu; không thêm gì |
| HC-AC-05.6 (CH-BR-08) | Có `create` nhưng không có `import` | Nhìn thanh công cụ | Không có nút Nhập |
| HC-AC-05.7 | Bảng đang lọc Nguồn = *DN kế thừa* | Bấm Xuất dữ liệu | Tệp `.xlsx` chỉ có các dòng đang lọc; tiêu đề và nhãn bằng tiếng Việt; cột = cột của bảng; ngày `dd/MM/yyyy` |
| HC-AC-05.8 (CH-BR-08) | Tài khoản không có `export` | Nhìn thanh công cụ | Không có nút Xuất dữ liệu |

## 3. Business Rule

Luật chung của danh mục: `CH-BR-01…12` ở [`../README.md`](../README.md) §4 (tenant, hoạt động/ngừng, nguồn dữ liệu, mã, tên, xoá khi đang dùng, quyền, tìm/lọc, nhập/xuất, nhật ký). Dưới đây là phần **riêng** của menu.

| # | Luật | Vi phạm thì sao | Căn cứ |
| --- | --- | --- | --- |
| HC-BR-01 | **Nhóm vật tư**: *Thuốc bảo vệ thực vật* hoặc *Phân bón* (danh sách cố định), tuỳ chọn | — | Nguồn (form: không dấu \*) |
| HC-BR-02 | **Phân loại vật tư** liệt kê theo nhóm vật tư đã chọn: nhóm *Thuốc BVTV* → 13 loại thuốc; nhóm *Phân bón* → 5 loại phân bón; chưa chọn nhóm thì *Không có dữ liệu* | — | Nguồn (ô phụ thuộc) |
| HC-BR-03 | **Tình trạng kiểm soát**: *Cấm* hoặc *Hạn chế*, tuỳ chọn (đã trả lời P1-Q13: giá trị) | — | Nguồn (form 27/11/2026) |
| HC-BR-04 | **Lĩnh vực** chỉ `Trồng trọt` | — | Nguồn |

**"Đang được dùng" (CH-BR-07) với hoạt chất / thành phần:** có **thuốc bảo vệ thực vật** chọn hoạt chất này, hoặc có giá ở ngân hàng giá (đã quyết P1-Q16).

## 4. Quyền

| Hành động | Khoá (gợi ý, chốt khi thi công) |
| --- | --- |
| Xem (danh sách, hộp chi tiết) | `nong-nghiep.active-ingredients.read` |
| Thêm | `nong-nghiep.active-ingredients.create` |
| Sửa | `nong-nghiep.active-ingredients.update` |
| Xoá | `nong-nghiep.active-ingredients.delete` |
| Nhập từ tệp (cần kèm `create`) | `nong-nghiep.active-ingredients.import` |
| Xuất ra tệp | `nong-nghiep.active-ingredients.export` |
| Thêm từ hệ thống (cần kèm `create`) | `nong-nghiep.active-ingredients.add-from-system` |

## 5. Dữ liệu

Bảng của menu này (tên gợi ý `active_ingredient`). Cột chung (id, tenant, kiểm toán, xoá mềm), xem [`../README.md`](../README.md) §6. Độ dài chữ là **đề xuất khởi điểm**, chốt khi thi công.

| Cột | Kiểu | Bắt buộc | Ghi chú |
| --- | --- | --- | --- |
| `code` | `varchar(50)` | Có | CH-BR-05; duy nhất theo đơn vị (chưa xoá) |
| `name` | `varchar(200)` | Có | CH-BR-06; không unique |
| `material_group` | `varchar(30)` | Không | `PESTICIDE` hoặc `FERTILIZER` |
| `material_class` | `varchar(60)` | Không | Phân loại vật tư, thuộc đúng nhóm vật tư |
| `control_status` | `varchar(10)` | Không | `BANNED` (Cấm) / `RESTRICTED` (Hạn chế) |
| `citation` | `varchar(500)` | Không | Nguồn trích dẫn |
| `description` | `varchar(1000)` | Không | Mô tả |
| `source` | `varchar(20)` | Có | `ENTERPRISE` (Doanh nghiệp) hoặc `INHERITED` (DN kế thừa); CH-BR-03 |
| `library_key` | `varchar(100)` | Không | `key` của bản mẫu đã sao chép (`null` với bản tự tạo); duy nhất theo đơn vị trên bản chưa xoá — xoá mềm bản kế thừa thì bản mẫu hiện lại ở *chưa thêm* (ADR-0178 quyết định 7) |
| `is_active` | `boolean` | Có | Mặc định `true`; CH-BR-02 |

## 6. Thông báo riêng của menu

Dùng các mã `CH-TB` chung; menu này không khai thông báo riêng.

## 7. Giả định còn lại

Giả định (⏳) áp cho menu này: P1-Q09, P1-Q10, P1-Q11, P1-Q13. Nội dung từng giả định, đề xuất mặc định và lý do: [`../README.md`](../README.md) §7. Quyết định đã chốt: §8.

## 8. Thư viện mẫu (bản mẫu của nút *Thêm từ hệ thống*)

Thư viện là **tệp JSON nhúng trong mã module** (`<khoá tài nguyên>.json`, ADR-0178 quyết định 6); mỗi bản mẫu có `key` ổn định — **không bao giờ đổi hay dùng lại** — và đúng các trường của lệnh Thêm. Đơn vị sao chép bản mẫu thành bản của mình (`source` = `INHERITED`, `library_key` = `key`), nhận ra bản đã kế thừa **theo `key`, không theo mã**. Danh sách dưới đây là **bản mẫu khởi điểm** (giả định ⏳ P1-Q32): lấy từ dữ liệu đọc được trên giao diện VNPT Green 27/11/2026; `backend-expert` chuyển thành tệp.

**Thư viện rỗng ở bản đầu** (giả định ⏳ P1-Q32). Lý do: Nguồn không cho thấy bản mẫu nào của danh mục này (danh sách của đơn vị đã đọc rỗng, và kho chung chỉ đọc được ở loài cây trồng). Cơ chế vẫn thi công: hộp *Thêm từ hệ thống* hiện CH-TB-17 ("đơn vị đã có đủ bản mẫu" — dùng khi không còn bản nào để thêm). Người dùng cung cấp tệp thì thêm vào, không cần đổi mã.

**Cột bảng dữ liệu:** `source` (`ENTERPRISE`/`INHERITED`) và `library_key` — xem mục 5; thêm tay và nhập tệp luôn ra `ENTERPRISE`, `library_key` rỗng.
