---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Menu Nhóm sản xuất — luật nghiệp vụ

> 📐 **ĐÍCH ĐẾN — CHƯA THI CÔNG.** Tiền tố mã `NSX-`. Cấu trúc tổ chức: [`../README.md`](../README.md) §3. Luật chung `CH-`: §4 (áp CH-BR-01, 02, 05 (mã), 07, 08, 09, 12). Câu hỏi: [`../README.md`](../README.md). Mục ghi *Chốt* là người dùng hoặc kiến trúc sư đã quyết;  là **giả định** (đề xuất mặc định, chưa duyệt, không chặn thi công); *Nguồn* = thấy ở VNPT Green.

| | |
| --- | --- |
| **Phân loại** | Module `nong-nghiep` — Pha 1, Vận hành sản xuất |
| **Ngày** | 2026-11-27 (đọc giao diện) · 2026-11-28 (người dùng chốt, kiến trúc sư ADR-0176) |
| **Trạng thái** | Đã đặc tả, chưa thi công — `⏳` là **giả định** (không chặn thi công), liệt kê ở [`../README.md`](../README.md) §7 |

## 1. Bối cảnh và phạm vi

**Nhóm sản xuất** là nhóm các nông hộ cùng trồng một loài theo cùng một tiêu chuẩn (ví dụ *Nhóm SX Rau tía tô*, `NSX-PL06`). Là chủ thể của mùa vụ, kế hoạch thu mua, kho nhóm… ở các pha sau. Nhóm có **Ban quản lý** (`ban-quan-ly/`), **Nông hộ** (`nong-ho/`) và qua nông hộ có **Vườn, ao, chuồng** (`vuon-ao-chuong/`).

**Có:** danh sách; thêm, sửa, ngừng, xoá nhóm; **chi tiết nhóm** (thông tin + thẻ số + ba tab Ban quản lý, Nông hộ, Vườn–ao–chuồng).

**KHÔNG (bản đầu, đề xuất; nguồn CÓ cả hai):** **Mã QR liên kết** và **mời nông hộ theo số điện thoại** (⏳ P1-Q21) · ngữ cảnh nhóm ở thanh đầu và phạm vi dữ liệu theo nhóm (⏳ P1-Q07) · **nhập/xuất tệp nhóm sản xuất** (nguồn có nút *Nhập dữ liệu* nhưng không rõ nhập gì) và **khối chọn thành viên ban quản lý ở form Thêm nhóm**: **bỏ khỏi bản đầu** (P1-Q29) · khảo sát thực địa (⏳ P1-Q23) · mùa vụ đang chạy: do Pha 2 định nghĩa.

**Nguồn đã đọc:** màn 19 — ba tab *Nhóm sản xuất / Ban quản lý / Nông hộ*; 15 nhóm (11 dòng/trang); cột Mã nhóm sản xuất, Tên nhóm sản xuất, Lĩnh vực, Loài nuôi trồng, Tiêu chuẩn, Địa chỉ, Mã số vùng trồng, Số lượng nông hộ, Năng lực sản xuất, Chế độ công khai, Trạng thái; lọc Lĩnh vực, Địa chỉ, Loài, Tiêu chuẩn, Chế độ công khai, Trạng thái; tìm mã/tên/địa chỉ. Màn 20 — chi tiết nhóm `NSX-PL06` với bốn thẻ số (Mùa vụ đang chạy 0, Số lượng nông hộ 5, Tổng diện tích 5,7 ha, Năng lực sản xuất 15 tấn/ha), hình ảnh, nút *Mã QR liên kết*, *Cập nhật*.  Dòng mẫu thật: `NSX-PL15` Nhóm SX Thuốc dòi, Trồng trọt, Thuốc dòi, VietGAP, Xã Phước Lý Tỉnh Tây Ninh, mã số vùng trồng "-", 2 nông hộ, 10 tấn/ha, Công khai; `NSX-PL14` Nhóm SX Rau ngót, 0 nông hộ, "Đang cập nhật". **Đọc thêm 27/11/2026** (ghi chú đọc giao diện (ngoài repo), mục [10], [11]; tệp `nhom-them.txt`, `nhom-capnhat.txt`, `nhom-qr.txt`, `nhom-moi.txt`): **form Thêm nhóm** (hộp) — *Thông tin cơ bản*: Mã\*, Tên\*, Lĩnh vực\* (chỉ `Trồng trọt`), **Tiêu chuẩn\*** (22), Loài nuôi trồng\*, **Sản phẩm nông nghiệp\*** (sản phẩm chính), Mã số vùng trồng, **Công khai nhóm sản xuất** (ô tick, bật sẵn); *Địa chỉ*: Tỉnh/Thành phố\*, Phường/Xã\*, Địa chỉ chi tiết\*, nút *Lấy toạ độ*, **Kinh độ\***, **Vĩ độ\***, **Hình ảnh\*** (nhiều tệp jpg, jpeg, png ≤ 50 MB); khối **Danh sách thành viên ban quản lý** (*Đã chọn n thành viên*, ô tìm tên thành viên). Hộp **Cập nhật nhóm**: như trên nhưng **Mã bị khoá**, không có khối ban quản lý, có Sản phẩm chính. *Mã QR liên kết*: hộp "Chia sẻ mã QR liên kết nhóm" (quét để tham gia nhóm; *Chia sẻ liên kết*, *Sao chép liên kết*). *Mời nông hộ*: hộp "Mời nông hộ thành viên" tìm theo **số điện thoại**, nút Mời. Menu `…` của dòng nông hộ: **Loại bỏ nông hộ ra khỏi nhóm**.

## 2. User Story

### NSX-US-01 — Xem danh sách nhóm sản xuất

> Là cán bộ quản lý, tôi muốn xem và tìm các nhóm sản xuất của đơn vị, để biết nhóm nào trồng gì theo tiêu chuẩn nào.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| NSX-AC-01.1 | Có `NSX-PL15` (Thuốc dòi, VietGAP, 2 nông hộ, 10 tấn/ha) và `NSX-PL14` (Rau ngót, 0 nông hộ) | Mở màn | Bảng có đủ các cột ở mục Nguồn (trừ STT); dòng `NSX-PL15` hiện `10 tấn/ha`, `2`; dòng `NSX-PL14` hiện `0` nông hộ và năng lực `Đang cập nhật` |
| NSX-AC-01.2 (CH-BR-09) | Như trên | Gõ `ngót` vào ô tìm mã/tên/địa chỉ | Chỉ còn `NSX-PL14` |
| NSX-AC-01.3 | Như trên | Gõ `Phước Lý` | Hiện nhóm có địa chỉ chứa cụm đó |
| NSX-AC-01.4 | Có nhóm Công khai và Riêng tư | Lọc Chế độ công khai = `Riêng tư` | Chỉ nhóm Riêng tư |
| NSX-AC-01.5 | Có nhóm nhiều loài khác nhau | Lọc Loài nuôi trồng = `Rau ngót` và Tiêu chuẩn = `VietGAP` | Chỉ nhóm thoả cả hai |
| NSX-AC-01.6 | Có 15 nhóm | Chọn 10 dòng/trang | Trang 1 có 10 dòng; có trang 2 |
| NSX-AC-01.7 (CH-TB-09) | Chưa có nhóm | Mở màn | CH-TB-09 |
| NSX-AC-01.8 (CH-BR-08) | Không có `nong-nghiep.production-groups.read` | Xem menu | Không thấy menu |

### NSX-US-02 — Thêm và sửa nhóm sản xuất

> Là cán bộ quản lý, tôi muốn lập nhóm sản xuất, để gom nông hộ trồng cùng loài theo cùng một tiêu chuẩn.

Trường (**Nguồn**, form đọc 27/11/2026; chi tiết kiểu/độ dài ⏳ P1-Q12): Mã\*, Tên\*, Lĩnh vực\* (chỉ `Trồng trọt`), Tiêu chuẩn\*, Loài nuôi trồng\*, **Sản phẩm nông nghiệp chính\***, Mã số vùng trồng, Công khai nhóm sản xuất (tick, mặc định bật), Tỉnh/Thành phố\*, Phường/Xã\*, Địa chỉ chi tiết\*, Kinh độ\*, Vĩ độ\*, Hình ảnh\*, *Lấy toạ độ* (tự điền kinh/vĩ từ địa chỉ) cần dịch vụ định vị — ngoài phạm vi (Bản đồ số), ⏳ P1-Q20. Năng lực sản xuất không nhập ở nhóm — NSX-BR-06.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| NSX-AC-02.1 (Nguồn: trường; ⏳ P1-Q20) | Form Thêm | Mã `NSX-PL20`, Tên `Nhóm SX Rau mầm`, Lĩnh vực `Trồng trọt`, Tiêu chuẩn `VietGAP`, Loài `Rau muống`, Sản phẩm `Rau muống tươi`, Tỉnh `Tây Ninh`, Xã `Phước Lý`, Địa chỉ chi tiết `Ấp Trong`, Kinh độ `106.1`, Vĩ độ `11.3`, một hình `.jpg`, Lưu | CH-TB-01; nhóm hiện với 0 nông hộ, năng lực `Đang cập nhật`, Chế độ công khai `Công khai`, Hoạt động |
| NSX-AC-02.2 (CH-TB-04) | Form Thêm | Để trống một trong Mã, Tên, Lĩnh vực, Tiêu chuẩn, Loài, Sản phẩm, Tỉnh, Xã, Địa chỉ chi tiết, Kinh độ, Vĩ độ, Hình ảnh | Không lưu; CH-TB-04 chỉ ô trống |
| NSX-AC-02.3 (CH-TB-12) | Đã có `NSX-PL06` | Thêm mã `nsx-pl06` | CH-TB-12 |
| NSX-AC-02.4 | Đã chọn Lĩnh vực `Trồng trọt` | Mở ô Loài | Chỉ loài thuộc lĩnh vực đó, *Hoạt động* |
| NSX-AC-02.5 (đã quyết P1-Q24) | Đã chọn Tỉnh `Tây Ninh` | Mở ô Xã/Phường | Chỉ xã/phường của Tây Ninh |
| NSX-AC-02.6 (⏳ P1-Q20) | Form Thêm | Mã số vùng trồng để trống | Lưu được; cột hiện `-` |
| NSX-AC-02.7 (Nguồn) | Form Thêm | Mở ô Sản phẩm sau khi chọn Loài `Tía tô` | Chỉ có sản phẩm của loài `Tía tô` (vd `Tía tô tươi`); chưa chọn loài thì không có sản phẩm (⏳ giả định lọc theo loài) |
| NSX-AC-02.7b (Nguồn) | Form Thêm | Nhìn ô *Công khai nhóm sản xuất* | Ô tick, **bật sẵn**; bỏ tick = chế độ *Riêng tư* |
| NSX-AC-02.7c (Nguồn) | Form Thêm | Không tải hình ảnh nào, Lưu | Không lưu; CH-TB-04 ở *Hình ảnh* (bắt buộc) |
| NSX-AC-02.7d (⏳ P1-Q20) | Form Thêm | Kinh độ `abc` hoặc `200`, Lưu | Không lưu; báo kinh độ số trong [−180; 180] (vĩ độ [−90; 90]) |
| NSX-AC-02.7e (Nguồn) | Hộp Cập nhật nhóm `NSX-PL06` | Nhìn ô Mã | Ô Mã **bị khoá** (không đổi mã sau khi tạo); sửa được các ô còn lại |
| NSX-AC-02.7f (Bỏ khỏi bản đầu — P1-Q29) | Form Thêm | Nhìn | **Không** có khối *Danh sách thành viên ban quản lý* (nguồn có): thêm thành viên ban quản lý chỉ ở tab Ban quản lý của nhóm đã tạo (`ban-quan-ly/`) |
| NSX-AC-02.8 | Nhóm `NSX-PL06` đã có nông hộ | Sửa Loài nuôi trồng | Lưu được; nông hộ không đổi (⏳ chưa có luật ràng buộc, xem P1-Q20) |
| NSX-AC-02.9 (CH-BR-08) | Chỉ có `read` | Nhìn màn | Không có Thêm mới, Cập nhật, Xoá |

### NSX-US-03 — Chi tiết nhóm sản xuất

> Là cán bộ quản lý, tôi muốn mở một nhóm để thấy tổng quan và nông hộ, vườn, ban quản lý của nhóm.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| NSX-AC-03.1 (⏳ P1-Q20) | Nhóm `NSX-PL06` có 5 nông hộ đang Hoạt động, tổng diện tích vườn/ao/chuồng 5,7 ha, mọi vườn năng lực `15` | Bấm Xem chi tiết | Bốn thẻ: Mùa vụ đang chạy (số do Pha 2), **Số lượng nông hộ 5**, **Tổng diện tích 5,7 ha**, **Năng lực sản xuất 15 Tấn/ha**; khối thông tin: Mã, Địa chỉ, Tiêu chuẩn, Mã số vùng trồng, Lĩnh vực, Loài nuôi trồng, Chế độ công khai |
| NSX-AC-03.2 (⏳ P1-Q20) | Nhóm có 4 nông hộ Hoạt động và 1 Ngừng hoạt động | Mở chi tiết | Số lượng nông hộ = 4; tổng diện tích chỉ cộng nông hộ Hoạt động |
| NSX-AC-03.3 | Chi tiết nhóm | Nhìn các tab | Ba tab: **Ban quản lý**, **Nông hộ**, **Vườn, ao, chuồng**; tab mặc định *Nông hộ* |
| NSX-AC-03.4 | Tab Nông hộ | Tìm theo tên, lọc trạng thái | Xem `nong-ho/` NH-US-01 |
| NSX-AC-03.5 | Nhóm 0 nông hộ | Mở chi tiết | Số nông hộ 0, tổng diện tích `0 ha`, năng lực `Đang cập nhật` |
| NSX-AC-03.6 (CH-TB-11) | Nhóm đã bị xoá sau lúc bảng tải | Bấm Xem chi tiết | Không mở; CH-TB-11 |
| NSX-AC-03.7 (⏳ P1-Q21) | Chi tiết nhóm | Nhìn nút | **Không** có *Mã QR liên kết*, *Mời nông hộ* (ngoài phạm vi bản đầu) |

### NSX-US-04 — Ngừng hoạt động và xoá nhóm

> Là cán bộ quản lý, tôi muốn ngừng hoặc xoá nhóm không còn dùng.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| NSX-AC-04.1 (⏳ P1-Q10) | Nhóm Hoạt động | Tắt Hoạt động | Không hiện ở ô chọn nhóm của chứng từ mới; vẫn hiện ở chứng từ cũ; nông hộ của nhóm **giữ nguyên** |
| NSX-AC-04.2 (CH-TB-06) | Nhóm có nông hộ | Xoá | Không xoá; CH-TB-06 gợi ý chuyển nông hộ hoặc Ngừng hoạt động |
| NSX-AC-04.3 | Nhóm không có nông hộ, mùa vụ, kế hoạch | Xoá, xác nhận | CH-TB-03 |
| NSX-AC-04.4 | Nhóm có mùa vụ ở Pha 2 (dù không còn nông hộ) | Xoá | Không xoá; CH-TB-06 nêu mùa vụ |

### NSX-US-05 — Nông hộ đăng nhập xem nhóm của mình

> Chốt 28/11/2026 (P1-Q06): nông hộ tự đăng nhập. AC phạm vi dữ liệu chính ở `nong-ho/` NH-US-05.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| NSX-AC-05.1 (NH-BR-12) | Tài khoản nông hộ thuộc nhóm `NSX-PL06`; đơn vị có 15 nhóm | Mở màn Nhóm sản xuất | Chỉ thấy `NSX-PL06` |
| NSX-AC-05.2 (NH-BR-12) | Như trên | Nhìn dòng và chi tiết | Không có Thêm, Cập nhật, Xoá; chi tiết hiện thẻ số, thông tin nhóm, tab Nông hộ chỉ có nông hộ của mình |
| NSX-AC-05.3 (NH-BR-12) | Như trên | Mở nhóm khác theo địa chỉ | Như bản ghi không tồn tại (CH-TB-11) |

## 3. Business Rule

| # | Luật | Vi phạm thì sao | Căn cứ |
| --- | --- | --- | --- |
| NSX-BR-01 | Nhóm có **một lĩnh vực** (chỉ `Trồng trọt`), **một loài nuôi trồng**, **một tiêu chuẩn** (**bắt buộc**, một trong **22 giá trị cố định** — danh sách đủ ở BR-12) và **một sản phẩm nông nghiệp chính** (bắt buộc, thuộc loài đã chọn) | CH-TB-04 | Nguồn (form: dấu \*); sản phẩm lọc theo loài ⏳ P1-Q20 |
| NSX-BR-02 | **Mã nhóm** nhập tay khi tạo, duy nhất trong đơn vị, **không sửa được** sau khi tạo (ô khoá ở form Cập nhật) | CH-TB-12 | Nguồn (ô khoá); duy nhất ⏳ P1-Q09 |
| NSX-BR-03 | **Công khai nhóm sản xuất** là ô tick (bật sẵn = *Công khai*, tắt = *Riêng tư*), chỉ là nhãn, chưa đổi ai thấy gì | — | Nguồn (ô tick, giá trị); ⏳ P1-Q20 |
| NSX-BR-04 | **Số lượng nông hộ** = số nông hộ *Hoạt động* của nhóm (tính, không nhập) | — | ⏳ P1-Q20 |
| NSX-BR-05 | **Tổng diện tích** = tổng diện tích vườn/ao/chuồng *Hoạt động* của các nông hộ *Hoạt động* của nhóm (tính) | — | ⏳ P1-Q20 |
| NSX-BR-06 | **Năng lực sản xuất** của nhóm **tính** từ các vườn *Hoạt động* của nhóm (trung bình có trọng số theo diện tích, như NH-BR-05); không vườn nào có năng lực thì hiện `Đang cập nhật`; **không** nhập ở nhóm | — | Nguồn: nhóm 0 nông hộ hiện `Đang cập nhật`, nhóm `NSX-PL06` `15 Tấn/ha` khi mọi vườn `15`; công thức ⏳ P1-Q20 |
| NSX-BR-07 | **Mã số vùng trồng** tuỳ chọn, chữ ≤ 50, không kiểm định dạng | — | ⏳ P1-Q20 |
| NSX-BR-08 | **Địa chỉ** gồm Tỉnh/Thành phố → Xã/Phường (danh mục hành chính, `dia-chi-hanh-chinh/`) + chi tiết chữ; hiển thị `<chi tiết>, <xã>, <tỉnh>` | CH-TB-04 | Nguồn; đã quyết P1-Q24 |
| NSX-BR-09 | **"Đang được dùng"** (CH-BR-07): nhóm có nông hộ (chưa xoá), hoặc có mùa vụ, kế hoạch, phiếu, kho (các pha khác) trỏ tới | CH-TB-06 | ⏳ P1-Q10 |
| NSX-BR-11 | **Địa chỉ chi tiết**, **Kinh độ**, **Vĩ độ**, **Hình ảnh** (≥ 1 tệp jpg/jpeg/png, mỗi tệp ≤ 50 MB) bắt buộc ở form Thêm và Cập nhật. Kinh/vĩ độ là hai số nhập tay (không bản đồ, không *Lấy toạ độ*) | CH-TB-04 | Nguồn (dấu \*); bản đồ/định vị ⏳ P1-Q20 |
| NSX-BR-12 | **22 giá trị của Tiêu chuẩn** (hằng số của module, đúng thứ tự thấy ở nguồn): 1. VietGAP · 2. GlobalG.A.P. · 3. LocalG.A.P. · 4. TCVN 11041 · 5. Nghị định 109/2018/NĐ-CP · 6. EU Organic – Regulation 2018/848 · 7. USDA Organic – NOP · 8. JAS Organic · 9. Canada Organic Regime – COR · 10. PGS Việt Nam · 11. HACCP · 12. ISO 22000 · 13. FSSC 22000 · 14. BRCGS Food Safety · 15. ASC · 16. MSC · 17. Rainforest Alliance · 18. Fairtrade · 19. GRASP · 20. ISO 22005 · 21. ISO 14064 · 22. HALAL. Dùng chung cho quy trình, mùa vụ, quy định dịch bệnh (Pha 2) | — | Nguồn (ô chọn, 27/11/2026); là hằng số hay danh mục: ⏳ P1-Q13 |
| NSX-BR-10 | Người dùng **không liên kết nông hộ** thấy **mọi nhóm** của đơn vị (không giới hạn theo nhóm); người dùng **liên kết nông hộ** chỉ thấy **nhóm của nông hộ mình**, chỉ đọc (NH-BR-12) | — | Giả định ⏳ P1-Q07 |

## 4. Quyền

`nong-nghiep.production-groups.read` · `create` · `update` · `delete` (gợi ý). Ba tab con theo quyền của tài nguyên riêng (`management-boards`, `households`, `plots`).

## 5. Dữ liệu

Bảng `production_group`. Cột chung: README §6.

| Cột | Kiểu | Bắt buộc | Ghi chú |
| --- | --- | --- | --- |
| `code` | `varchar(50)` | Có | NSX-BR-02 |
| `name` | `varchar(200)` | Có | |
| `field` | `varchar(20)` | Có | Lĩnh vực |
| `crop_species_id` | `uuid` FK | Có | Loài |
| `standard` | `varchar(60)` | Có | Tiêu chuẩn: một trong 22 giá trị (NSX-BR-12) |
| `province_code`, `province_name` | `varchar(10)`, `varchar(100)` | Có | Tỉnh/Thành phố: máy chủ điền tên từ mã (ADR-0178) |
| `ward_code`, `ward_name` | `varchar(10)`, `varchar(100)` | Có | Phường/Xã: máy chủ điền tên từ mã |
| `address_detail` | `varchar(200)` | Có | Địa chỉ chi tiết (bắt buộc ở nhóm theo nguồn) |
| `planting_area_code` | `varchar(50)` | Không | Mã số vùng trồng |
| `is_public` | `boolean` | Có | Mặc định `true` (Công khai) |
| `is_active` | `boolean` | Có | Mặc định `true` |

## 6. Thông báo riêng

Dùng `CH-TB`.

## 7. Giả định còn lại

Giả định (⏳) áp cho menu này: P1-Q07, P1-Q09, P1-Q10, P1-Q11, P1-Q12, P1-Q20, P1-Q21, P1-Q22, P1-Q23. Nội dung từng giả định, đề xuất mặc định và lý do: [`../README.md`](../README.md) §7. Quyết định đã chốt: §8.
