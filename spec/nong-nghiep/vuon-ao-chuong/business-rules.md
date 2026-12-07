---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Menu Vườn, ao, chuồng — luật nghiệp vụ

> 📐 **ĐÍCH ĐẾN — CHƯA THI CÔNG.** Tiền tố mã `VAC-`. Luật chung `CH-`: [`../README.md`](../README.md) §4 (áp CH-BR-01, 02, 07, 08, 09, 12). Câu hỏi: [`../README.md`](../README.md). **Nguồn (đọc 27/11/2026; ghi chú đọc giao diện (ngoài repo), mục [4], từ lần đọc của BA Pha 2 tệp đọc giao diện của BA Pha 2 (ngoài repo)):** tab *Vườn, ao, chuồng* của chi tiết nhóm có tiêu đề *Danh sách vườn, ao, chuồng*, nút **Nhập dữ liệu**, ô tìm, bộ lọc **Chọn tên nông hộ**, **Chọn trạng thái**; bảng cột **STT, Tên vườn, ao, chuồng, Địa chỉ, Diện tích (ha), Tên nông hộ, Năng lực sản xuất, Trạng thái, Thao tác**; 5 dòng thật (`Vườn rau Nguyễn Thị Xuân` 1.9 ha, `Vườn rau Lê Văn Lý` 2, `Vườn rau Võ Văn Tiền` 0.6, `Vườn rau Nguyễn Ngọc Lót` 0.7, `Vườn rau Đặng Văn Bảnh` 0.5; mỗi dòng `15 Tấn/ha`, địa chỉ `Ấp Trong, Xã Phước Lý, Tỉnh Tây Ninh`, Hoạt động). **Bảng không có cột Loại và không có cột mã.** **Đọc thêm 27/11/2026** (ghi chú đọc giao diện (ngoài repo), mục [11], [13]; `vac-chitiet.txt`, `vac-morong.txt`): menu `…` của dòng có **Dừng hoạt động / Kích hoạt lại** và **Xóa vườn, ao, chuồng**; *Xem chi tiết* mở **trang Chi tiết vườn, ao, chuồng** (thẻ *Thông tin chung*, *Lịch sử khảo sát thực địa*) với nhiều trường hơn bảng (xem mục Trường ở US-02). Form Thêm chưa đọc được.

| | |
| --- | --- |
| **Phân loại** | Module `nong-nghiep` — Pha 1, Vận hành sản xuất |
| **Ngày** | 2026-11-27 (đọc giao diện) · 2026-11-28 (người dùng chốt, kiến trúc sư ADR-0176) |
| **Trạng thái** | Đã đặc tả, chưa thi công — `⏳` là **giả định** (không chặn thi công), liệt kê ở [`../README.md`](../README.md) §7 |

## 1. Bối cảnh và phạm vi

**Vườn, ao, chuồng** (viết tắt VAC) là **đơn vị canh tác** của một nông hộ, có diện tích, địa chỉ và năng lực sản xuất. Mùa vụ, công việc, nhật ký dịch bệnh, phiếu yêu cầu bán hàng (các pha khác) chọn VAC. Bản đầu chỉ nghiệp vụ **trồng trọt** (đã quyết P1-Q05): loại *Ao*, *Chuồng* tồn tại nhưng chưa có nghiệp vụ riêng.

**Có:** xem danh sách VAC của nhóm (tab) — *Nguồn*; (đề xuất) thêm, sửa, ngừng, xoá; **nhập từ tệp** (nguồn có nút *Nhập dữ liệu* ở tab này, khuôn CH-BR-10, ⏳ P1-Q11).

**KHÔNG:** toạ độ, ranh giới, bản đồ (Bản đồ số ngoài phạm vi) · gắn loài/mùa vụ đang trồng (Pha 2) · **khảo sát thực địa** (⏳ P1-Q23) · xuất tệp (nguồn không thấy nút ở tab này).

Dữ liệu mẫu là minh hoạ lấy tên từ nguồn: `Vườn rau Lê Văn Lý`.

## 2. User Story

### VAC-US-01 — Xem vườn, ao, chuồng

> Là cán bộ quản lý, tôi muốn xem các vườn của nhóm và của từng nông hộ, để biết diện tích canh tác.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| VAC-AC-01.1 (Nguồn) | Nhóm `NSX-PL06`, nông hộ `Lê Văn Lý` có `Vườn rau Lê Văn Lý`, 2 ha, năng lực 15 | Mở tab Vườn, ao, chuồng của nhóm | Dòng: Tên `Vườn rau Lê Văn Lý`, Địa chỉ `Ấp Trong, Xã Phước Lý, Tỉnh Tây Ninh`, Diện tích (ha) `2`, Tên nông hộ `Lê Văn Lý`, Năng lực sản xuất `15 Tấn/ha`, Trạng thái `Hoạt động` |
| VAC-AC-01.2 | Như trên | Gõ `lý` | Chỉ vườn có tên hoặc nông hộ chứa `lý` |
| VAC-AC-01.3 (Nguồn: bộ lọc) | Nhóm có vườn của hai nông hộ | Lọc *Chọn tên nông hộ* = `Lê Văn Lý` | Chỉ vườn của nông hộ đó |
| VAC-AC-01.3b (Nguồn: bộ lọc) | Có vườn Hoạt động và Ngừng hoạt động | Lọc *Chọn trạng thái* = `Ngừng hoạt động` | Chỉ vườn Ngừng hoạt động |
| VAC-AC-01.4 (CH-TB-09) | Chưa có VAC | Mở tab | CH-TB-09 |
| VAC-AC-01.5 (CH-BR-08) | Không có `nong-nghiep.plots.read` | Mở chi tiết nhóm | Không thấy tab |

### VAC-US-02 — Thêm, sửa VAC

> Là cán bộ quản lý, tôi muốn ghi vườn/ao/chuồng của nông hộ.

Trường (**Nguồn**, đọc từ trang *Chi tiết vườn, ao, chuồng* 27/11/2026, tệp đọc giao diện (ngoài repo); form Thêm chưa đọc được nên dấu bắt buộc ⏳ P1-Q23): **Mã vườn, ao, chuồng** (hệ thống cấp, dạng `<mã nông hộ>.001`), Tên\*, Lĩnh vực (`Trồng trọt`), Diện tích (ha)\*, **Diện tích sản xuất** (ha), Hình ảnh, **Thông tin sản xuất** (bảng Loài cây/con, Mô hình sản xuất — vd `Ngoài trời`, Năng lực sản xuất, Hiện trạng sản xuất — `Đang sản xuất`/`Tạm dừng sản xuất`), **Thông tin địa lý** (Tỉnh/Thành phố, Phường/Xã, Địa chỉ chi tiết, bản đồ — bản đồ ngoài phạm vi), **Quyền sở hữu** (Hình thức sở hữu/sử dụng đất — vd `Thuê lại`; Thời hạn hợp đồng thuê), Nông hộ chủ, Hoạt động.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| VAC-AC-02.1 | Nông hộ `Lê Văn Lý` | Thêm: Tên `Vườn rau Lê Văn Lý 2`, Diện tích `0,5`, địa chỉ Tây Ninh / Phước Lý, Lưu | CH-TB-01; **Số lượng VAC** của hộ +1, **Tổng diện tích** của hộ +0,5 ha, **Tổng diện tích nhóm** +0,5 ha |
| VAC-AC-02.2 (CH-TB-04) | Form Thêm | Để trống Nông hộ, Tên hoặc Diện tích | Không lưu; CH-TB-04 chỉ ô trống |
| VAC-AC-02.3 (⏳ P1-Q23) | Form Thêm | Diện tích `0`, `-1` hoặc `abc` | Không lưu; báo diện tích phải là số lớn hơn 0 |
| VAC-AC-02.4 (⏳ P1-Q23) | Form Thêm | Diện tích `0,12345` | Không lưu; tối đa 4 chữ số thập phân |
| VAC-AC-02.5 (⏳ P1-Q23) | Hộ đã có `Vườn rau Lê Văn Lý` | Thêm vườn cùng tên cho cùng hộ | Lưu được (tên có thể trùng; **không** có mã VAC) |
| VAC-AC-02.6 | Vườn của hộ | Sửa Diện tích từ 2 thành 1,5 | CH-TB-02; tổng diện tích hộ và nhóm giảm 0,5 ha |
| VAC-AC-02.7 | Nông hộ đã Ngừng hoạt động | Mở ô Nông hộ ở form Thêm | Không có hộ đó |
| VAC-AC-02.8 (CH-BR-08) | Chỉ có `read` | Nhìn tab | Không có Thêm, Sửa, Xoá |

### VAC-US-03 — Ngừng hoạt động và xoá VAC

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| VAC-AC-03.1 (⏳ P1-Q10) | VAC Hoạt động | Tắt Hoạt động | **Không tính** vào Số lượng VAC và Tổng diện tích; không hiện ở ô chọn của mùa vụ/công việc mới; dữ liệu cũ giữ nguyên |
| VAC-AC-03.2 (CH-TB-06) | VAC đã có mùa vụ, công việc hoặc nhật ký dịch bệnh (Pha 2) | Xoá | Không xoá; CH-TB-06 |
| VAC-AC-03.3 | VAC chưa dùng | Xoá, xác nhận | CH-TB-03; số lượng VAC và diện tích giảm |
| VAC-AC-03.4 (CH-TB-11) | VAC đã bị người khác xoá | Bấm Sửa | CH-TB-11 |

### VAC-US-04 — Nhập vườn, ao, chuồng từ tệp

> Nguồn có nút *Nhập dữ liệu* ở tab này. Khuôn CH-BR-10 (⏳ P1-Q11); cột tệp ⏳ P1-Q23.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| VAC-AC-04.1 (⏳ P1-Q11) | Tài khoản có `import` và `create` | Tải tệp mẫu | Dòng tiêu đề: Tên nông hộ (hoặc Mã nông hộ), Tên vườn, ao, chuồng, Diện tích (ha), Tỉnh/Thành phố, Xã/Phường, Địa chỉ chi tiết, Năng lực sản xuất |
| VAC-AC-04.2 | Tệp có dòng nông hộ không tồn tại trong đơn vị | Nhập | Dòng lỗi nêu nông hộ không tồn tại; dòng khác vẫn thêm |
| VAC-AC-04.3 | Dòng Diện tích `0` hoặc `abc` | Nhập | Dòng lỗi (diện tích phải > 0) |
| VAC-AC-04.4 | Tệp 3 dòng đúng | Nhập | CH-TB-14 (3); Tổng diện tích của các nông hộ liên quan tăng đúng |

### VAC-US-05 — Chi tiết, dừng hoạt động và xoá vườn, ao, chuồng

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| VAC-AC-05.1 (Nguồn) | Vườn `Vườn rau Nguyễn Thị Xuân` | Bấm *Xem chi tiết* | Trang chi tiết có thẻ *Thông tin chung* và *Lịch sử khảo sát thực địa*; thông tin chung hiện Mã `…001`, Tên, Lĩnh vực `Trồng trọt`, Diện tích `1.9 ha`, Diện tích sản xuất `1.9 ha`, Hình ảnh, năng lực `15 Tấn/ha` (*Thông tin sản xuất* — loài, mô hình, hiện trạng — do **Pha 2** định nghĩa, **không lưu ở vườn** bản này, ⏳ P1-Q23), Thông tin địa lý, Thông tin nông hộ, Quyền sở hữu |
| VAC-AC-05.2 (Nguồn: hành động) | Vườn đang Hoạt động | Menu `…` → *Dừng hoạt động* | Vườn ngừng hoạt động (VAC-AC-03.1); menu đổi thành *Kích hoạt lại* |
| VAC-AC-05.3 (Nguồn) | Vườn đang ngừng | Menu `…` → *Kích hoạt lại* | Vườn hoạt động lại, tính lại vào diện tích |
| VAC-AC-05.4 (Nguồn: hành động; ⏳ P1-Q10) | Vườn chưa dùng | Menu `…` → *Xóa vườn, ao, chuồng*, xác nhận | Vườn biến khỏi bảng; Số lượng VAC và diện tích giảm |
| VAC-AC-05.5 (⏳ P1-Q23) | Vườn Hoạt động thuộc hình thức `Thuê lại` | Mở chi tiết | Hiện *Thời hạn hợp đồng thuê*; vườn hình thức khác không hiện ô này |

## 3. Business Rule

| # | Luật | Vi phạm thì sao | Căn cứ |
| --- | --- | --- | --- |
| VAC-BR-01 | Mỗi VAC thuộc **đúng một nông hộ** Hoạt động; đổi chủ VAC không có ở bản đầu | CH-TB-04 | Nguồn (cột "Số lượng vườn, ao, chuồng" ở nông hộ); ⏳ P1-Q23 |
| VAC-BR-02 | Bản đầu chỉ có nghiệp vụ cho **vườn** (nguồn chỉ có dữ liệu vườn; không có cột Loại) | — | Nguồn; ⏳ P1-Q23 |
| VAC-BR-03 | **Diện tích** bắt buộc, đơn vị **ha** (cột *Diện tích (ha)*), > 0; tối đa 4 chữ số thập phân | CH-TB-04 / báo số | Nguồn (đơn vị ha — **đã trả lời**); giới hạn số lẻ ⏳ P1-Q12 |
| VAC-BR-08 | VAC có **Địa chỉ** riêng (Tỉnh/Xã + chi tiết) và **Năng lực sản xuất** (tấn/ha, ≥ 0) riêng; năng lực của nông hộ và nhóm lấy từ năng lực các VAC (NH-BR-05, NSX-BR-06) | — | Nguồn (cột); cách tổng hợp ⏳ P1-Q20 |
| VAC-BR-04 | **Tên** bắt buộc ≤ 200, được trùng. **Mã** do hệ thống cấp theo dạng `<mã nông hộ>.nnn` (số thứ tự trong nông hộ, 3 chữ số), không nhập, không sửa | CH-TB-04 | Nguồn (mã `NH80000503.001`); quy ước đánh số ⏳ P1-Q23, P1-Q09 |
| VAC-BR-09 | **Diện tích sản xuất** (ha) ≤ Diện tích; **Tổng diện tích** của nông hộ/nhóm cộng **Diện tích** (không phải Diện tích sản xuất) — ⏳ chưa rõ cột nào được cộng, dữ liệu mẫu hai số bằng nhau (`1.9`) | — | Nguồn (hai trường); ⏳ P1-Q23 |
| VAC-BR-10 | **Hiện trạng sản xuất**: `Đang sản xuất` / `Tạm dừng sản xuất` (nhãn của dòng thông tin sản xuất, khác cờ Hoạt động của VAC) | — | Nguồn (giá trị ở màn khảo sát và chi tiết) |
| VAC-BR-11 | **Quyền sở hữu**: Hình thức sở hữu/sử dụng đất (danh sách ⏳) và Thời hạn hợp đồng thuê (chỉ khi hình thức là thuê) | — | Nguồn (trường); danh sách giá trị ⏳ P1-Q23 |
| VAC-BR-05 | Chỉ VAC *Hoạt động* của nông hộ *Hoạt động* tính vào Số lượng và Tổng diện tích | — | ⏳ P1-Q20, P1-Q23 |
| VAC-BR-06 | **"Đang được dùng"**: có mùa vụ, công việc, nhật ký dịch bệnh, yêu cầu bán hàng (pha khác) trỏ tới | CH-TB-06 | ⏳ P1-Q10 |
| VAC-BR-12 | Người dùng **liên kết nông hộ** chỉ thấy (và, nếu vai trò cho phép, sửa) vườn/ao/chuồng **của nông hộ mình**; người dùng không liên kết thấy mọi vườn của đơn vị | Vườn của nông hộ khác: như không tồn tại | Chốt 28/11/2026 (nông hộ tự đăng nhập); giả định phạm vi ⏳ P1-Q07 |
| VAC-BR-07 | **Không** lưu toạ độ/ranh giới | — | Chốt (Bản đồ số ngoài phạm vi) |

## 4. Quyền

`nong-nghiep.plots.read` · `create` · `update` · `delete` (gợi ý).

## 5. Dữ liệu

Bảng `plot`. Cột chung: README §6.

| Cột | Kiểu | Bắt buộc | Ghi chú |
| --- | --- | --- | --- |
| `code` | `varchar(60)` | Có | Hệ thống cấp `<mã nông hộ>.nnn` (VAC-BR-04); duy nhất; không sửa |
| `household_id` | `uuid` FK | Có | Chủ vườn (bộ lọc phạm vi nông hộ, ADR-0179) |
| `name` | `varchar(200)` | Có | Không unique |
| `province_code`, `province_name` | `varchar(10)`, `varchar(100)` | Có | Địa chỉ riêng của VAC; máy chủ điền tên từ mã (ADR-0178) |
| `ward_code`, `ward_name` | `varchar(10)`, `varchar(100)` | Có | |
| `address_detail` | `varchar(200)` | Không | |
| `production_capacity` | `numeric(8,2)` | Không | Tấn/ha |
| `area_ha` | `numeric(12,4)` | Có | Diện tích, ha; > 0 |
| `production_area_ha` | `numeric(12,4)` | Không | **Diện tích sản xuất**, ha; ≤ `area_ha` (VAC-BR-09) |
| `land_tenure` | `varchar(100)` | Không | **Hình thức sở hữu/sử dụng đất** (vd `Thuê lại`), chữ tự do (⏳ P1-Q23) |
| `lease_expires_on` | `date` | Không | **Thời hạn hợp đồng thuê**; chỉ có nghĩa khi hình thức là thuê (VAC-BR-11) |
| ảnh | — | Không | **Hình ảnh**: một khối tệp (nhiều ảnh jpg/jpeg/png ≤ 50 MB) qua `IFileStorage` của Core (⏳ P1-Q36) |
| `is_active` | `boolean` | Có | |

## 6. Thông báo riêng

Dùng `CH-TB`. Thêm một thông báo: **VAC-TB-01** — diện tích không hợp lệ: phải là số lớn hơn 0, tối đa 4 chữ số thập phân.

## 7. Giả định còn lại

Giả định (⏳) áp cho menu này: P1-Q07, P1-Q09, P1-Q10, P1-Q11, P1-Q12, P1-Q20, P1-Q23. Nội dung từng giả định, đề xuất mặc định và lý do: [`../README.md`](../README.md) §7. Quyết định đã chốt: §8.
