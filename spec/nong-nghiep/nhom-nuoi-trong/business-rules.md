---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Menu Nhóm nuôi trồng — luật nghiệp vụ

> 📐 **ĐÍCH ĐẾN — CHƯA THI CÔNG.** Tiền tố mã `NNT-`. Tổng quan, luật chung `CH-` (danh mục), thông báo chung: [`../README.md`](../README.md) §4. Câu hỏi: [`../README.md`](../README.md). Mục ghi *Chốt* là người dùng hoặc kiến trúc sư đã quyết; mục gắn `⏳ P1-Qnn` là **giả định** (đề xuất mặc định đơn giản nhất, chưa duyệt, không chặn thi công); mục ghi *Nguồn* là thấy trên giao diện VNPT Green.

| | |
| --- | --- |
| **Phân loại** | Module `nong-nghiep` — Pha 1, nhóm Danh mục về Nông nghiệp |
| **Ngày** | 2026-11-27 (đọc giao diện) · 2026-11-28 (người dùng chốt, kiến trúc sư ADR-0176) |
| **Trạng thái** | Đã đặc tả, chưa thi công — `⏳` là **giả định** (không chặn thi công), liệt kê ở [`../README.md`](../README.md) §7 |

## 1. Bối cảnh và phạm vi

Nhóm lớn của loài nuôi trồng (ví dụ *Cây rau*), thuộc một lĩnh vực. Là tầng trên của *Loài cây trồng*; sản phẩm nông nghiệp, dịch bệnh và giống lọc theo nhóm này.

**Có:** danh sách, tìm, lọc, thêm, sửa, xem chi tiết, ngừng hoạt động, xoá (khi chưa dùng), **Thêm từ hệ thống**, **xuất ra tệp**.

**KHÔNG:** nút **Nhập dữ liệu** (nguồn không có nút này ở màn này) · màn quản lý thư viện danh mục mẫu trong mã module (đã quyết P1-Q03) · đồng bộ ngược giữa bản kế thừa và bản gốc (đã quyết P1-Q02).

**Nguồn đã đọc:** Màn 42 (2 dòng: `TT01.04` Cây củ…, `TT01.02` Cây rau, Trồng trọt, nguồn *DN kế thừa*); nút *Xuất dữ liệu*, *Thêm từ hệ thống*, *Thêm mới*. **Form Thêm đọc 27/11/2026** (tệp đọc giao diện (ngoài repo), ghi chú [9]): Lĩnh vực\*, Mã nhóm\*, Tên nhóm\*, Đơn vị sản lượng\*, Đơn vị cơ sở\*, Mô tả, Hoạt động; nút *Lưu và Tạo mới*, *Lưu*.

**Dữ liệu mẫu trong AC lấy từ nguồn** (ví dụ `TT01.02` — Cây rau).

## 2. User Story

### NNT-US-01 — Xem và tìm nhóm nuôi trồng

> Là người dùng có quyền xem, tôi muốn xem danh sách nhóm nuôi trồng của đơn vị và tìm nhanh một bản ghi, để chọn đúng bản ghi khi lập danh mục hay chứng từ.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| NNT-AC-01.1 | Đơn vị có nhóm nuôi trồng `TT01.02` (Cây rau) và `TT01.04` (Cây củ và cây có thân, rễ, củ làm lương thực/thực phẩm) | Mở màn | Bảng có đúng các cột: Mã nhóm, Tên nhóm, Lĩnh vực, Nguồn dữ liệu, Trạng thái, Thao tác; mỗi dòng hiện mã và tên bản ghi; **Nguồn dữ liệu** của mỗi dòng là *Doanh nghiệp* hoặc *DN kế thừa* |
| NNT-AC-01.2 (CH-BR-09) | Như trên | Gõ `rau` vào ô tìm theo Mã/Tên | Chỉ còn dòng mà mã hoặc tên chứa `rau` (không phân biệt hoa/thường, dấu) |
| NNT-AC-01.3 (CH-TB-10) | Như trên | Gõ `zzzz` vào ô tìm | Bảng không có dòng; hiện CH-TB-10 (không phải CH-TB-09) |
| NNT-AC-01.4 | Đơn vị có cả bản ghi nguồn *Doanh nghiệp* và *DN kế thừa* | Lọc Nguồn dữ liệu = *DN kế thừa* | Chỉ còn dòng *DN kế thừa* |
| NNT-AC-01.5 | Có bản ghi *Hoạt động* và *Ngừng hoạt động* | Lọc Trạng thái = *Ngừng hoạt động* | Chỉ còn dòng *Ngừng hoạt động* |
| NNT-AC-01.6 (CH-TB-09) | Đơn vị chưa có bản ghi nào | Mở màn | Hiện CH-TB-09; có nút Thêm mới và *Thêm từ hệ thống* nếu có quyền |
| NNT-AC-01.7 (CH-BR-01) | Đơn vị khác có bản ghi `TT01.02` | Người dùng đơn vị này mở màn, gõ `TT01.02` vào ô tìm | Không thấy bản ghi của đơn vị khác |
| NNT-AC-01.8 (CH-BR-08) | Tài khoản không có `nong-nghiep.crop-groups.read` | Xem menu; gõ địa chỉ màn | Không thấy mục menu; địa chỉ bị chặn |

### NNT-US-02 — Thêm nhóm nuôi trồng

> Là người dùng có quyền thêm, tôi muốn thêm một nhóm nuôi trồng của riêng đơn vị, để đơn vị có bản ghi mà nguồn chung không có.

Form Thêm (**Nguồn**, đọc 27/11/2026): **Lĩnh vực\*** (ô chọn; chỉ `Trồng trọt` chọn được), **Mã nhóm\***, **Tên nhóm\***, **Đơn vị sản lượng\*** (kg, tạ, tấn, yến), **Đơn vị cơ sở\*** (cây, công, gốc, ha, m²), Mô tả (≤ 1.000), Hoạt động. Độ dài/kiểu: chốt khi thi công.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| NNT-AC-02.1 (⏳ P1-Q09) | Form Thêm | Chọn Lĩnh vực `Trồng trọt`, Mã `ZZ-001`, Tên `Bản mới`, Đơn vị sản lượng `tấn`, Đơn vị cơ sở `ha`, Lưu | CH-TB-01; bản ghi hiện ở bảng với Nguồn dữ liệu = *Doanh nghiệp*, Trạng thái = *Hoạt động* |
| NNT-AC-02.2 (CH-TB-04) | Form Thêm | Để trống một trong **Mã, Tên, Đơn vị sản lượng, Đơn vị cơ sở**, Lưu | Không lưu; báo CH-TB-04 đúng ô trống |
| NNT-AC-02.3 (CH-TB-12, ⏳ P1-Q09) | Đã có bản ghi mã `TT01.02` | Thêm bản ghi mã `tt01.02` (hoặc có khoảng trắng hai đầu) | Không lưu; CH-TB-12 nêu mã |
| NNT-AC-02.4 (⏳ P1-Q09) | Đơn vị khác đã có mã `ZZ-001` | Thêm mã `ZZ-001` ở đơn vị này | Lưu được; hai đơn vị độc lập |
| NNT-AC-02.5 (CH-BR-06) | Đã có bản ghi tên `Cây rau` mã `TT01.02` | Thêm bản ghi tên `Cây rau` mã `ZZ-002` | Lưu được; bảng có hai dòng cùng tên, khác mã |
| NNT-AC-02.6 | Đã có bản ghi `ZZ-001`; bản ghi này đã bị xoá | Thêm lại mã `ZZ-001` | Lưu được (xoá mềm không giữ mã) |
| NNT-AC-02.7 (CH-TB-08) | Form Thêm đã nhập dở | Bấm Huỷ | Hiện CH-TB-08; chọn ở lại thì giữ nguyên, chọn bỏ thì đóng form, không lưu |
| NNT-AC-02.8 (CH-BR-08) | Tài khoản chỉ có `read` | Nhìn màn | Không có nút Thêm mới |
| NNT-AC-02.9 | Form Thêm | Mở ô Lĩnh vực | Chỉ có `Trồng trọt` |
| NNT-AC-02.10 | Form Thêm | Mở ô Đơn vị cơ sở | Có đúng 5 giá trị: cây, công, gốc, ha, m² |
| NNT-AC-02.11 | Form Thêm | Bấm *Lưu và Tạo mới* | Lưu nhóm rồi mở form trống mới |

### NNT-US-03 — Sửa, ngừng hoạt động và xoá nhóm nuôi trồng

> Là người dùng có quyền sửa, tôi muốn chỉnh hoặc ngừng dùng một nhóm nuôi trồng, để danh mục luôn đúng mà chứng từ cũ không bị hỏng.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| NNT-AC-03.1 | Bản ghi nguồn *Doanh nghiệp* | Sửa Tên rồi Lưu | CH-TB-02; mọi chỗ chọn bản ghi này hiện tên mới (cùng một bản ghi) |
| NNT-AC-03.2 (CH-BR-04, Nguồn 27/11/2026) | Bản ghi *DN kế thừa* | Mở form Sửa, đổi Tên, Lưu | Lưu được như bản ghi *Doanh nghiệp* (nguồn: ô của dòng kế thừa không bị khoá); Nguồn dữ liệu vẫn là *DN kế thừa* |
| NNT-AC-03.3 (CH-BR-02, ⏳ P1-Q10) | Bản ghi `TT01.02` đang *Hoạt động* | Tắt *Hoạt động*, Lưu | CH-TB-02; bản ghi vẫn hiện ở bảng với Trạng thái *Ngừng hoạt động*; **không** hiện ở ô chọn của form thêm mới ở nơi khác; bản ghi/chứng từ cũ đã dùng nó vẫn hiện tên |
| NNT-AC-03.4 (CH-BR-02) | Bản ghi *Ngừng hoạt động* | Bật lại *Hoạt động*, Lưu | Hiện lại ở ô chọn |
| NNT-AC-03.5 (CH-BR-07, ⏳ P1-Q10) | Bản ghi nguồn *Doanh nghiệp*, chưa được dùng | Xoá, xác nhận CH-TB-05 | CH-TB-03; bản ghi biến khỏi bảng |
| NNT-AC-03.6 (CH-TB-06, ⏳ P1-Q10) | Nhóm `Cây rau` đã có loài cây trồng thuộc nhóm | Xoá | Không xoá; CH-TB-06 nêu nơi đang dùng, gợi ý Ngừng hoạt động |
| NNT-AC-03.7 (CH-TB-11) | Bản ghi X đã bị người khác xoá sau lúc bảng tải | Bấm Sửa X | Không mở form; CH-TB-11 |
| NNT-AC-03.8 (CH-BR-08) | Tài khoản có `update` nhưng không có `delete` | Nhìn dòng | Có Sửa, **không** có Xoá |
| NNT-AC-03.9 | Bản ghi `TT01.02` | Bấm *Xem chi tiết* | Hộp chỉ đọc hiện đủ các trường của form, không có nút Lưu; tài khoản chỉ có `read` thấy hộp này nhưng không có Sửa |

### NNT-US-04 — Thêm nhóm nuôi trồng từ hệ thống

> Là người dùng có quyền thêm, tôi muốn lấy nhóm nuôi trồng có sẵn của hệ thống về đơn vị, để khỏi gõ lại danh mục chuẩn.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| NNT-AC-04.1 (đã quyết P1-Q02) | Thư viện mẫu có `TT01.02`, đơn vị chưa có | Bấm *Thêm từ hệ thống*, chọn `TT01.02`, xác nhận | CH-TB-01; đơn vị có bản ghi cùng mã, cùng tên, Nguồn dữ liệu = *DN kế thừa*, Trạng thái *Hoạt động* |
| NNT-AC-04.2 (CH-BR-03) | Đơn vị đã kế thừa `TT01.02` | Mở danh sách chọn của *Thêm từ hệ thống* | `TT01.02` **không** còn trong danh sách chọn |
| NNT-AC-04.3 (CH-TB-12) | Đơn vị đã tự thêm bản ghi mã `TT01.02` (nguồn *Doanh nghiệp*) | Chọn bản ghi chung cùng mã `TT01.02` | Không thêm; CH-TB-12 (mã đã có) |
| NNT-AC-04.4 (CH-TB-17) | Đơn vị đã có mọi bản ghi của thư viện mẫu | Bấm *Thêm từ hệ thống* | CH-TB-17 |
| NNT-AC-04.5 (đã quyết P1-Q02) | Đã kế thừa `TT01.02`; sau đó bản gốc ở thư viện mẫu đổi tên | Xem bản của đơn vị | Tên **không** đổi theo |
| NNT-AC-04.6 (CH-BR-08) | Tài khoản có `create` nhưng không có `add-from-system` | Nhìn thanh công cụ | **Không** có nút *Thêm từ hệ thống* |

### NNT-US-05 — Xuất nhóm nuôi trồng

> Là người dùng có quyền, tôi muốn xuất danh sách ra tệp, để lập hay đối chiếu danh mục nhanh. Khuôn: CH-BR-10 (⏳ P1-Q11).

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| NNT-AC-05.1 | Bảng đang lọc Nguồn = *DN kế thừa* | Bấm Xuất dữ liệu | Tệp `.xlsx` chỉ có các dòng đang lọc; tiêu đề và nhãn bằng tiếng Việt; cột = cột của bảng; ngày `dd/MM/yyyy` |
| NNT-AC-05.2 (CH-BR-08) | Tài khoản không có `export` | Nhìn thanh công cụ | Không có nút Xuất dữ liệu |

## 3. Business Rule

Luật chung của danh mục: `CH-BR-01…12` ở [`../README.md`](../README.md) §4 (tenant, hoạt động/ngừng, nguồn dữ liệu, mã, tên, xoá khi đang dùng, quyền, tìm/lọc, nhập/xuất, nhật ký). Dưới đây là phần **riêng** của menu.

| # | Luật | Vi phạm thì sao | Căn cứ |
| --- | --- | --- | --- |
| NNT-BR-01 | **Lĩnh vực** bắt buộc; ô chọn của form **chỉ có `Trồng trọt`** (bộ lọc của bảng có thêm *Chăn nuôi*, *Thuỷ sản* nhưng không chọn được ở form) | CH-TB-04 | Nguồn (form 27/11/2026) — đã trả lời P1-Q05 |
| NNT-BR-02 | **Đơn vị sản lượng** và **Đơn vị cơ sở** bắt buộc, chọn từ danh sách cố định (sản lượng: kg, tạ, tấn, yến; cơ sở: cây, công, gốc, ha, m²) | CH-TB-04 | Nguồn; đã trả lời P1-Q14 |

**"Đang được dùng" (CH-BR-07) với nhóm nuôi trồng:** có **loài cây trồng**, **sản phẩm nông nghiệp** hoặc **dịch bệnh** (nhóm mắc bệnh) trỏ tới nhóm này (⏳ P1-Q15); nhóm Ngừng hoạt động thì loài đang dùng giữ nguyên.

## 4. Quyền

| Hành động | Khoá (gợi ý, chốt khi thi công) |
| --- | --- |
| Xem (danh sách, hộp chi tiết) | `nong-nghiep.crop-groups.read` |
| Thêm | `nong-nghiep.crop-groups.create` |
| Sửa | `nong-nghiep.crop-groups.update` |
| Xoá | `nong-nghiep.crop-groups.delete` |
| Xuất ra tệp | `nong-nghiep.crop-groups.export` |
| Thêm từ hệ thống (cần kèm `create`) | `nong-nghiep.crop-groups.add-from-system` |

## 5. Dữ liệu

Bảng của menu này (tên gợi ý `crop_group`). Cột chung (id, tenant, kiểm toán, xoá mềm), xem [`../README.md`](../README.md) §6. Độ dài chữ là **đề xuất khởi điểm**, chốt khi thi công.

| Cột | Kiểu | Bắt buộc | Ghi chú |
| --- | --- | --- | --- |
| `code` | `varchar(50)` | Có | CH-BR-05; duy nhất theo đơn vị (chưa xoá) |
| `name` | `varchar(200)` | Có | CH-BR-06; không unique |
| `field` | `varchar(20)` | Có | Lĩnh vực; bản đầu chỉ `CROP` (Nguồn: form chỉ cho chọn Trồng trọt) |
| `yield_unit` | `varchar(20)` | Có | Đơn vị sản lượng: kg, tạ, tấn, yến |
| `base_unit` | `varchar(20)` | Có | Đơn vị cơ sở: cây, công, gốc, ha, m² |
| `description` | `varchar(1000)` | Không | Mô tả |
| `source` | `varchar(20)` | Có | `ENTERPRISE` (Doanh nghiệp) hoặc `INHERITED` (DN kế thừa); CH-BR-03 |
| `library_key` | `varchar(100)` | Không | `key` của bản mẫu đã sao chép (`null` với bản tự tạo); duy nhất theo đơn vị trên bản chưa xoá — xoá mềm bản kế thừa thì bản mẫu hiện lại ở *chưa thêm* (ADR-0178 quyết định 7) |
| `is_active` | `boolean` | Có | Mặc định `true`; CH-BR-02 |

## 6. Thông báo riêng của menu

Dùng các mã `CH-TB` chung; menu này không khai thông báo riêng.

## 7. Giả định còn lại

Giả định (⏳) áp cho menu này: P1-Q09, P1-Q10, P1-Q11, P1-Q15. Nội dung từng giả định, đề xuất mặc định và lý do: [`../README.md`](../README.md) §7. Quyết định đã chốt: §8.

## 8. Thư viện mẫu (bản mẫu của nút *Thêm từ hệ thống*)

Thư viện là **tệp JSON nhúng trong mã module** (`<khoá tài nguyên>.json`, ADR-0178 quyết định 6); mỗi bản mẫu có `key` ổn định — **không bao giờ đổi hay dùng lại** — và đúng các trường của lệnh Thêm. Đơn vị sao chép bản mẫu thành bản của mình (`source` = `INHERITED`, `library_key` = `key`), nhận ra bản đã kế thừa **theo `key`, không theo mã**. Danh sách dưới đây là **bản mẫu khởi điểm** (giả định ⏳ P1-Q32): lấy từ dữ liệu đọc được trên giao diện VNPT Green 27/11/2026; `backend-expert` chuyển thành tệp.

| `key` (gợi ý) | Mã | Tên | Lĩnh vực | Đơn vị sản lượng | Đơn vị cơ sở |
| --- | --- | --- | --- | --- | --- |
| `crop-group.tt01.02` | TT01.02 | Cây rau | Trồng trọt | tấn | ha |
| `crop-group.tt01.04` | TT01.04 | Cây củ và cây có thân, rễ, củ làm lương thực/thực phẩm | Trồng trọt | tấn | ha |

Đơn vị sản lượng và đơn vị cơ sở của hai nhóm **không thấy trên giao diện** (bảng chỉ có mã, tên, lĩnh vực): giả định `tấn` và `ha` như loài (⏳ P1-Q32). Nguồn chỉ có hai nhóm; kho chung thật còn nhiều nhóm khác (cây ăn quả, cây công nghiệp, cây họ đậu…) — người dùng cung cấp danh sách để thêm.

**Cột bảng dữ liệu:** `source` (`ENTERPRISE`/`INHERITED`) và `library_key` — xem mục 5; thêm tay và nhập tệp luôn ra `ENTERPRISE`, `library_key` rỗng.
