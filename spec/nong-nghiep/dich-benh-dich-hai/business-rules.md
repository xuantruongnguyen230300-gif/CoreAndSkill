---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Menu Dịch bệnh, dịch hại — luật nghiệp vụ

> 📐 **ĐÍCH ĐẾN — CHƯA THI CÔNG.** Tiền tố mã `DBH-`. Tổng quan, luật chung `CH-` (danh mục), thông báo chung: [`../README.md`](../README.md) §4. Câu hỏi: [`../README.md`](../README.md). Mục ghi *Chốt* là người dùng hoặc kiến trúc sư đã quyết; mục gắn `⏳ P1-Qnn` là **giả định** (đề xuất mặc định đơn giản nhất, chưa duyệt, không chặn thi công); mục ghi *Nguồn* là thấy trên giao diện VNPT Green.

| | |
| --- | --- |
| **Phân loại** | Module `nong-nghiep` — Pha 1, nhóm Danh mục về Dịch bệnh, dịch hại |
| **Ngày** | 2026-11-27 (đọc giao diện) · 2026-11-28 (người dùng chốt, kiến trúc sư ADR-0176) |
| **Trạng thái** | Đã đặc tả, chưa thi công — `⏳` là **giả định** (không chặn thi công), liệt kê ở [`../README.md`](../README.md) §7 |

## 1. Bối cảnh và phạm vi

Loại dịch bệnh, dịch hại (sâu, bệnh…), có tên khoa học, do một tác nhân gây ra, mắc ở một số loài. Dùng ở nhật ký dịch bệnh và quy định xử lý dịch bệnh (Pha 2).

**Có:** danh sách, tìm, lọc, thêm, sửa, xem chi tiết, ngừng hoạt động, xoá (khi chưa dùng), **Thêm từ hệ thống**, **nhập từ tệp**, **xuất ra tệp**.

**KHÔNG:** màn quản lý thư viện danh mục mẫu trong mã module (đã quyết P1-Q03) · đồng bộ ngược giữa bản kế thừa và bản gốc (đã quyết P1-Q02).

**Nguồn đã đọc:** Màn 50 (rỗng): cột; bộ lọc Nguồn, Nhóm tác nhân gây bệnh, Nhóm nuôi trồng mắc bệnh, Trạng thái. **Form Thêm đọc 27/11/2026** (tệp đọc giao diện (ngoài repo), ghi chú [8]).

**Dữ liệu mẫu trong AC là minh hoạ** (nguồn không có dòng dữ liệu nào cho danh mục này).

## 2. User Story

### DBH-US-01 — Xem và tìm dịch bệnh, dịch hại

> Là người dùng có quyền xem, tôi muốn xem danh sách dịch bệnh, dịch hại của đơn vị và tìm nhanh một bản ghi, để chọn đúng bản ghi khi lập danh mục hay chứng từ.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| DBH-AC-01.1 | Đơn vị có dịch bệnh, dịch hại `DB-001` (Sâu tơ) và `DB-002` (Bệnh thối nhũn) | Mở màn | Bảng có đúng các cột: Mã dịch bệnh, dịch hại, Tên dịch bệnh, dịch hại, Tên khoa học, Tác nhân gây bệnh, Loài nuôi trồng mắc bệnh, Nguồn dữ liệu, Trạng thái, Thao tác; mỗi dòng hiện mã và tên bản ghi; **Nguồn dữ liệu** của mỗi dòng là *Doanh nghiệp* hoặc *DN kế thừa* |
| DBH-AC-01.2 (CH-BR-09) | Như trên | Gõ `sâu` vào ô tìm theo Mã/Tên | Chỉ còn dòng mà mã hoặc tên chứa `sâu` (không phân biệt hoa/thường, dấu) |
| DBH-AC-01.3 (CH-TB-10) | Như trên | Gõ `zzzz` vào ô tìm | Bảng không có dòng; hiện CH-TB-10 (không phải CH-TB-09) |
| DBH-AC-01.4 | Đơn vị có cả bản ghi nguồn *Doanh nghiệp* và *DN kế thừa* | Lọc Nguồn dữ liệu = *DN kế thừa* | Chỉ còn dòng *DN kế thừa* |
| DBH-AC-01.5 | Có bản ghi *Hoạt động* và *Ngừng hoạt động* | Lọc Trạng thái = *Ngừng hoạt động* | Chỉ còn dòng *Ngừng hoạt động* |
| DBH-AC-01.6 (CH-TB-09) | Đơn vị chưa có bản ghi nào | Mở màn | Hiện CH-TB-09; có nút Thêm mới và *Thêm từ hệ thống* nếu có quyền |
| DBH-AC-01.7 (CH-BR-01) | Đơn vị khác có bản ghi `DB-001` | Người dùng đơn vị này mở màn, gõ `DB-001` vào ô tìm | Không thấy bản ghi của đơn vị khác |
| DBH-AC-01.8 (CH-BR-08) | Tài khoản không có `nong-nghiep.diseases.read` | Xem menu; gõ địa chỉ màn | Không thấy mục menu; địa chỉ bị chặn |

### DBH-US-02 — Thêm dịch bệnh, dịch hại

> Là người dùng có quyền thêm, tôi muốn thêm một dịch bệnh, dịch hại của riêng đơn vị, để đơn vị có bản ghi mà nguồn chung không có.

Form Thêm (**Nguồn**, đọc 27/11/2026): **Mã dịch bệnh, dịch hại\***, **Tên dịch bệnh, dịch hại\***, Tên khoa học, **Lĩnh vực\*** (`Trồng trọt`), Nhóm tác nhân gây bệnh (8), Tác nhân gây bệnh, Nhóm nuôi trồng mắc bệnh, Loài nuôi trồng mắc bệnh, Vị trí gây bệnh, Thuộc danh mục pháp lý (12 giá trị: Bệnh cấm giết mổ, chữa bệnh · Bệnh nguy hiểm TS được hỗ trợ thiệt hại · Bệnh phải công bố dịch · Bệnh phải giám sát định kỳ · Bệnh phải tiêm vắc-xin bắt buộc · Bệnh thủy sản mới nổi cần theo dõi · Bệnh thủy sản phải công bố dịch · Bệnh thủy sản phải giám sát chủ động · Bệnh Zoonosis · Đối tượng kiểm dịch TV Nhóm I · Đối tượng kiểm dịch TV Nhóm II · Vật thể phải phân tích nguy cơ khi NK), Nguồn trích dẫn, Mô tả (≤ 1.000), Hình ảnh (jpg, png ≤ 50 MB), Tài liệu đính kèm (pdf ≤ 50 MB), Trạng thái. Chọn một hay nhiều ở từng ô: ⏳ P1-Q17.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| DBH-AC-02.1 (⏳ P1-Q09) | Form Thêm | Mã `DB-001`, Tên `Sâu tơ`, Lĩnh vực `Trồng trọt`, Lưu | CH-TB-01; bản ghi hiện ở bảng với Nguồn dữ liệu = *Doanh nghiệp*, Trạng thái = *Hoạt động* |
| DBH-AC-02.2 (CH-TB-04) | Form Thêm | Để trống **Mã** (hoặc **Tên** hoặc **Lĩnh vực**), Lưu | Không lưu; báo CH-TB-04 đúng ô trống |
| DBH-AC-02.3 (CH-TB-12, ⏳ P1-Q09) | Đã có bản ghi mã `DB-001` | Thêm bản ghi mã `db-001` (hoặc có khoảng trắng hai đầu) | Không lưu; CH-TB-12 nêu mã |
| DBH-AC-02.4 (⏳ P1-Q09) | Đơn vị khác đã có mã `ZZ-001` | Thêm mã `ZZ-001` ở đơn vị này | Lưu được; hai đơn vị độc lập |
| DBH-AC-02.5 (CH-BR-06) | Đã có bản ghi tên `Sâu tơ` mã `DB-001` | Thêm bản ghi tên `Sâu tơ` mã `ZZ-002` | Lưu được; bảng có hai dòng cùng tên, khác mã |
| DBH-AC-02.6 | Đã có bản ghi `ZZ-001`; bản ghi này đã bị xoá | Thêm lại mã `ZZ-001` | Lưu được (xoá mềm không giữ mã) |
| DBH-AC-02.7 (CH-TB-08) | Form Thêm đã nhập dở | Bấm Huỷ | Hiện CH-TB-08; chọn ở lại thì giữ nguyên, chọn bỏ thì đóng form, không lưu |
| DBH-AC-02.8 (CH-BR-08) | Tài khoản chỉ có `read` | Nhìn màn | Không có nút Thêm mới |
| DBH-AC-02.9 | Form Thêm | Mở ô Thuộc danh mục pháp lý | Có đúng 12 giá trị (từ `Bệnh cấm giết mổ, chữa bệnh` đến `Vật thể phải phân tích nguy cơ khi NK`) |
| DBH-AC-02.10 | Form Thêm | Chọn Nhóm tác nhân `Nấm` | Ô Tác nhân chỉ có tác nhân nhóm `Nấm` (⏳ P1-Q17) |
| DBH-AC-02.11 | Form Thêm | Chọn Nhóm nuôi trồng mắc bệnh `Cây rau` | Ô Loài chỉ có loài của nhóm `Cây rau` (⏳ P1-Q17) |
| DBH-AC-02.12 | Form Thêm | Tải một tệp `.docx` vào Tài liệu đính kèm | Từ chối; chỉ nhận pdf |

### DBH-US-03 — Sửa, ngừng hoạt động và xoá dịch bệnh, dịch hại

> Là người dùng có quyền sửa, tôi muốn chỉnh hoặc ngừng dùng một dịch bệnh, dịch hại, để danh mục luôn đúng mà chứng từ cũ không bị hỏng.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| DBH-AC-03.1 | Bản ghi nguồn *Doanh nghiệp* | Sửa Tên rồi Lưu | CH-TB-02; mọi chỗ chọn bản ghi này hiện tên mới (cùng một bản ghi) |
| DBH-AC-03.2 (CH-BR-04, Nguồn 27/11/2026) | Bản ghi *DN kế thừa* | Mở form Sửa, đổi Tên, Lưu | Lưu được như bản ghi *Doanh nghiệp* (nguồn: ô của dòng kế thừa không bị khoá); Nguồn dữ liệu vẫn là *DN kế thừa* |
| DBH-AC-03.3 (CH-BR-02, ⏳ P1-Q10) | Bản ghi `DB-001` đang *Hoạt động* | Tắt *Hoạt động*, Lưu | CH-TB-02; bản ghi vẫn hiện ở bảng với Trạng thái *Ngừng hoạt động*; **không** hiện ở ô chọn của form thêm mới ở nơi khác; bản ghi/chứng từ cũ đã dùng nó vẫn hiện tên |
| DBH-AC-03.4 (CH-BR-02) | Bản ghi *Ngừng hoạt động* | Bật lại *Hoạt động*, Lưu | Hiện lại ở ô chọn |
| DBH-AC-03.5 (CH-BR-07, ⏳ P1-Q10) | Bản ghi nguồn *Doanh nghiệp*, chưa được dùng | Xoá, xác nhận CH-TB-05 | CH-TB-03; bản ghi biến khỏi bảng |
| DBH-AC-03.6 (CH-TB-06, ⏳ P1-Q10) | Dịch bệnh `DB-001` đã có trong một nhật ký dịch bệnh hoặc quy định xử lý | Xoá | Không xoá; CH-TB-06 nêu nơi đang dùng, gợi ý Ngừng hoạt động |
| DBH-AC-03.7 (CH-TB-11) | Bản ghi X đã bị người khác xoá sau lúc bảng tải | Bấm Sửa X | Không mở form; CH-TB-11 |
| DBH-AC-03.8 (CH-BR-08) | Tài khoản có `update` nhưng không có `delete` | Nhìn dòng | Có Sửa, **không** có Xoá |
| DBH-AC-03.9 | Bản ghi `DB-001` | Bấm *Xem chi tiết* | Hộp chỉ đọc hiện đủ các trường của form, không có nút Lưu; tài khoản chỉ có `read` thấy hộp này nhưng không có Sửa |

### DBH-US-04 — Thêm dịch bệnh, dịch hại từ hệ thống

> Là người dùng có quyền thêm, tôi muốn lấy dịch bệnh, dịch hại có sẵn của hệ thống về đơn vị, để khỏi gõ lại danh mục chuẩn.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| DBH-AC-04.1 (đã quyết P1-Q02) | Thư viện mẫu có `DB-001`, đơn vị chưa có | Bấm *Thêm từ hệ thống*, chọn `DB-001`, xác nhận | CH-TB-01; đơn vị có bản ghi cùng mã, cùng tên, Nguồn dữ liệu = *DN kế thừa*, Trạng thái *Hoạt động* |
| DBH-AC-04.2 (CH-BR-03) | Đơn vị đã kế thừa `DB-001` | Mở danh sách chọn của *Thêm từ hệ thống* | `DB-001` **không** còn trong danh sách chọn |
| DBH-AC-04.3 (CH-TB-12) | Đơn vị đã tự thêm bản ghi mã `DB-001` (nguồn *Doanh nghiệp*) | Chọn bản ghi chung cùng mã `DB-001` | Không thêm; CH-TB-12 (mã đã có) |
| DBH-AC-04.4 (CH-TB-17) | Đơn vị đã có mọi bản ghi của thư viện mẫu | Bấm *Thêm từ hệ thống* | CH-TB-17 |
| DBH-AC-04.5 (đã quyết P1-Q02) | Đã kế thừa `DB-001`; sau đó bản gốc ở thư viện mẫu đổi tên | Xem bản của đơn vị | Tên **không** đổi theo |
| DBH-AC-04.6 (CH-BR-08) | Tài khoản có `create` nhưng không có `add-from-system` | Nhìn thanh công cụ | **Không** có nút *Thêm từ hệ thống* |

### DBH-US-05 — Nhập và xuất dịch bệnh, dịch hại

> Là người dùng có quyền, tôi muốn nhập danh sách từ tệp Excel và xuất danh sách ra tệp, để lập hay đối chiếu danh mục nhanh. Khuôn: CH-BR-10 (⏳ P1-Q11).

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| DBH-AC-05.1 | Tài khoản có `import` và `create` | Bấm Tải tệp mẫu | Tệp `.xlsx` chỉ một dòng tiêu đề tiếng Việt = các trường form Thêm (trừ nguồn, trạng thái) |
| DBH-AC-05.2 | Tệp 3 dòng hợp lệ | Nhập | CH-TB-14 nêu số 3; 3 bản ghi Nguồn *Doanh nghiệp*, *Hoạt động* |
| DBH-AC-05.3 | Tệp 5 dòng, dòng 2 thiếu Tên | Nhập | 4 dòng thêm, dòng 2 không thêm; CH-TB-15 (4 thêm, 1 lỗi) kèm Tải dòng lỗi; tệp lỗi có cột **Lỗi** nêu `Tên` bắt buộc |
| DBH-AC-05.4 (CH-BR-10) | Đã có bản ghi mã `DB-001` | Nhập tệp có một dòng mã `DB-001` | Dòng lỗi (trùng mã); bản ghi có sẵn **không đổi** |
| DBH-AC-05.5 (CH-TB-16) | Tệp thiếu cột **Mã** | Nhập | Hộp ở lại; CH-TB-16 nêu cột thiếu; không thêm gì |
| DBH-AC-05.6 (CH-BR-08) | Có `create` nhưng không có `import` | Nhìn thanh công cụ | Không có nút Nhập |
| DBH-AC-05.7 | Bảng đang lọc Nguồn = *DN kế thừa* | Bấm Xuất dữ liệu | Tệp `.xlsx` chỉ có các dòng đang lọc; tiêu đề và nhãn bằng tiếng Việt; cột = cột của bảng; ngày `dd/MM/yyyy` |
| DBH-AC-05.8 (CH-BR-08) | Tài khoản không có `export` | Nhìn thanh công cụ | Không có nút Xuất dữ liệu |

## 3. Business Rule

Luật chung của danh mục: `CH-BR-01…12` ở [`../README.md`](../README.md) §4 (tenant, hoạt động/ngừng, nguồn dữ liệu, mã, tên, xoá khi đang dùng, quyền, tìm/lọc, nhập/xuất, nhật ký). Dưới đây là phần **riêng** của menu.

| # | Luật | Vi phạm thì sao | Căn cứ |
| --- | --- | --- | --- |
| DBH-BR-01 | **Lĩnh vực** bắt buộc (`Trồng trọt`). Ô **Nhóm tác nhân gây bệnh** đi cùng **Tác nhân gây bệnh**, ô **Nhóm nuôi trồng mắc bệnh** đi cùng **Loài nuôi trồng mắc bệnh** (lọc phụ thuộc: ⏳ P1-Q17) | CH-TB-04 | Nguồn (ô theo cặp) |
| DBH-BR-02 | **Vị trí gây bệnh** chọn từ danh mục Vị trí gây bệnh; **dịch bệnh có vị trí gây bệnh** (đã trả lời một phần P1-Q17: trái đề xuất cũ "độc lập") | — | Nguồn (form) |
| DBH-BR-03 | **Thuộc danh mục pháp lý**: một trong 12 giá trị cố định, tuỳ chọn | — | Nguồn; ⏳ P1-Q13 |
| DBH-BR-04 | **Tài liệu đính kèm** chỉ pdf ≤ 50 MB; **Hình ảnh** jpg, png ≤ 50 MB | Sai tệp: báo | Nguồn (dòng chú) |

**"Đang được dùng" (CH-BR-07) với dịch bệnh, dịch hại:** có **nhật ký dịch bệnh** hoặc **quy định xử lý dịch bệnh** (Pha 2) trỏ tới.

## 4. Quyền

| Hành động | Khoá (gợi ý, chốt khi thi công) |
| --- | --- |
| Xem (danh sách, hộp chi tiết) | `nong-nghiep.diseases.read` |
| Thêm | `nong-nghiep.diseases.create` |
| Sửa | `nong-nghiep.diseases.update` |
| Xoá | `nong-nghiep.diseases.delete` |
| Nhập từ tệp (cần kèm `create`) | `nong-nghiep.diseases.import` |
| Xuất ra tệp | `nong-nghiep.diseases.export` |
| Thêm từ hệ thống (cần kèm `create`) | `nong-nghiep.diseases.add-from-system` |

## 5. Dữ liệu

Bảng của menu này (tên gợi ý `disease`). Cột chung (id, tenant, kiểm toán, xoá mềm), xem [`../README.md`](../README.md) §6. Độ dài chữ là **đề xuất khởi điểm**, chốt khi thi công.

| Cột | Kiểu | Bắt buộc | Ghi chú |
| --- | --- | --- | --- |
| `code` | `varchar(50)` | Có | CH-BR-05; duy nhất theo đơn vị (chưa xoá) |
| `name` | `varchar(200)` | Có | CH-BR-06; không unique |
| `scientific_name` | `varchar(200)` | Không | Tên khoa học |
| `field` | `varchar(20)` | Có | `CROP` (bản đầu) |
| `pathogen_id` | `uuid` FK | Không | Tác nhân (⏳ P1-Q17 một hay nhiều) |
| `disease_location_id` | `uuid` FK | Không | Vị trí gây bệnh — **nguồn gắn vị trí vào dịch bệnh** (⏳ P1-Q17 cardinality) |
| `legal_category` | `varchar(60)` | Không | 12 giá trị cố định |
| bảng nối loài mắc bệnh | — | — | ⏳ P1-Q17 |
| `citation`, `description`, ảnh, tài liệu pdf | — | Không |  |
| `source` | `varchar(20)` | Có | `ENTERPRISE` (Doanh nghiệp) hoặc `INHERITED` (DN kế thừa); CH-BR-03 |
| `library_key` | `varchar(100)` | Không | `key` của bản mẫu đã sao chép (`null` với bản tự tạo); duy nhất theo đơn vị trên bản chưa xoá — xoá mềm bản kế thừa thì bản mẫu hiện lại ở *chưa thêm* (ADR-0178 quyết định 7) |
| `is_active` | `boolean` | Có | Mặc định `true`; CH-BR-02 |

## 6. Thông báo riêng của menu

Dùng các mã `CH-TB` chung; menu này không khai thông báo riêng.

## 7. Giả định còn lại

Giả định (⏳) áp cho menu này: P1-Q09, P1-Q10, P1-Q11, P1-Q13, P1-Q17. Nội dung từng giả định, đề xuất mặc định và lý do: [`../README.md`](../README.md) §7. Quyết định đã chốt: §8.

## 8. Thư viện mẫu (bản mẫu của nút *Thêm từ hệ thống*)

Thư viện là **tệp JSON nhúng trong mã module** (`<khoá tài nguyên>.json`, ADR-0178 quyết định 6); mỗi bản mẫu có `key` ổn định — **không bao giờ đổi hay dùng lại** — và đúng các trường của lệnh Thêm. Đơn vị sao chép bản mẫu thành bản của mình (`source` = `INHERITED`, `library_key` = `key`), nhận ra bản đã kế thừa **theo `key`, không theo mã**. Danh sách dưới đây là **bản mẫu khởi điểm** (giả định ⏳ P1-Q32): lấy từ dữ liệu đọc được trên giao diện VNPT Green 27/11/2026; `backend-expert` chuyển thành tệp.

**Thư viện rỗng ở bản đầu** (giả định ⏳ P1-Q32). Lý do: Nguồn không cho thấy bản mẫu nào của danh mục này (danh sách của đơn vị đã đọc rỗng, và kho chung chỉ đọc được ở loài cây trồng). Cơ chế vẫn thi công: hộp *Thêm từ hệ thống* hiện CH-TB-17 ("đơn vị đã có đủ bản mẫu" — dùng khi không còn bản nào để thêm). Người dùng cung cấp tệp thì thêm vào, không cần đổi mã.

**Sao chép kèm bản cha** (ADR-0178 quyết định 8): bản mẫu của danh mục này tham chiếu tác nhân gây hại, vị trí gây bệnh và loài mắc bệnh bằng khoá `…Key`. Khi sao chép, đơn vị đã kế thừa bản cha thì dùng bản đó; **chưa có thì sao luôn bản cha trong cùng giao dịch**, bản cha cũng qua luật mã trùng (CH-BR-05) và trọn-hoặc-không. 

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| DBH-AC-08.1 (⏳ P1-Q32) | Thư viện mẫu của danh mục rỗng | Bấm *Thêm từ hệ thống* | Hộp mở, danh sách rỗng, hiện CH-TB-17 |
| DBH-AC-08.2 (Chốt ADR-0178) | Thư viện có bản mẫu tham chiếu bản cha mà đơn vị chưa có | Sao chép | Bản cha được sao kèm trong cùng giao dịch (như LCT-AC-08.1); mã bản cha trùng bản đã có thì không thêm gì (như LCT-AC-08.3) |

**Cột bảng dữ liệu:** `source` (`ENTERPRISE`/`INHERITED`) và `library_key` — xem mục 5; thêm tay và nhập tệp luôn ra `ENTERPRISE`, `library_key` rỗng.
