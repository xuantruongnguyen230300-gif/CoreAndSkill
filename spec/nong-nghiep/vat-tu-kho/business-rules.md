---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Kho nguyên vật liệu — luật nghiệp vụ

> 📐 **ĐÍCH ĐẾN — CHƯA THI CÔNG.** Tiền tố mã `VTKH-`. Module `nong-nghiep` (Manager Green, nhánh `projects/manager-green/dev`), Pha 3 (kho vật tư). Luật kho dùng chung: [`../_chung-kho/business-rules.md`](../_chung-kho/business-rules.md). Nhãn `⏳ P?-Qnn` là **giả định đã chọn** theo quyết định người dùng 28/11/2026 (mọi câu còn mở lấy đề xuất mặc định đơn giản nhất): không chặn thi công, xem lại khi thử tay; câu hỏi gốc và phương án khác ở [`../_chung-kho/gia-dinh-pha-3-5.md`](../_chung-kho/gia-dinh-pha-3-5.md). Nhãn **(đọc từ giao diện)** là điều quan sát trực tiếp ở hệ thống nguồn ngày 27/11/2026.

| | |
| --- | --- |
| **Nguồn thấy** | Danh sách `Danh sách kho nguyên vật liệu` (cột STT, Mã kho, Tên kho, Địa chỉ, Người phụ trách, Trạng thái, Thao tác; lọc theo từ khoá, Trạng thái, Người phụ trách); form `Thêm mới Kho nguyên vật liệu` (Mã kho*, Tên kho*, Tỉnh/Thành phố*, Xã/Phường*, Địa chỉ*, Người phụ trách*, Diện tích kho* m², Sức chứa kho* tấn, Mô tả ≤500, Hoạt động; nút `Lưu`, `Lưu và Thêm mới`) |
| **Trạng thái** | Đã chốt hướng 28/11/2026, chưa thi công; mục `⏳` là giả định |

## 1. Bối cảnh và phạm vi

Khai báo các kho chứa vật tư để chứng từ kho chọn.

**Có:** thêm, sửa, tìm, lọc, đặt hoạt động / ngừng hoạt động kho; địa chỉ hai cấp Tỉnh/Thành phố → Xã/Phường.

**KHÔNG:** tồn kho và chứng từ (các menu khác) · kho nông sản (`../nong-san-kho/`, cùng khuôn — P3-Q01) · cơ cấu kệ, vị trí trong kho.

## 2. Từ vựng

| Thuật ngữ | Nghĩa |
| --- | --- |
| Kho | Nơi chứa vật tư của đơn vị; vật lý hoặc ảo theo cấu hình (`../vat-tu-cau-hinh-kho/`) |
| Người phụ trách | Người chịu trách nhiệm kho — **là ai chưa rõ** (P3-Q21) |
| Sức chứa | Số **tấn** (chữ của nguồn) |

## 3. User Story

### VTKH-US-01 — Thêm kho

> Là quản trị kho, tôi muốn khai báo một kho mới kèm địa chỉ, người phụ trách, diện tích và sức chứa, để chứng từ nhập xuất chọn được kho đó.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| VTKH-AC-01.1 | Form Thêm | Nhìn | Có đủ trường như nguồn; `Hoạt động` mặc định **bật** ⏳ P3-Q21 |
| VTKH-AC-01.2 ⏳ P3-Q15 | Cấu hình mã kho `tự khai báo`; điền đủ ô bắt buộc | Bấm `Lưu` | Kho thêm vào danh sách; hiện CH-TB-01 |
| VTKH-AC-01.3 | Điền đủ, bấm `Lưu và Thêm mới` | — | Kho được lưu và form **mở lại trống** để thêm kho tiếp |
| VTKH-AC-01.4 | Bỏ trống Tên kho | `Lưu` | CH-TB-04 đúng ô; không lưu |
| VTKH-AC-01.5 | Chọn Tỉnh A | Mở ô Xã/Phường | Chỉ hiện các xã/phường thuộc Tỉnh A; đổi Tỉnh thì ô Xã/Phường **bị xoá** |
| VTKH-AC-01.6 | Diện tích hoặc sức chứa âm, bằng 0, hoặc chữ | `Lưu` | Từ chối, báo đúng ô ⏳ P3-Q21 (khoảng hợp lệ) |
| VTKH-AC-01.7 ⏳ P3-Q15 | Mã kho trùng kho có sẵn | `Lưu` | Từ chối KHO-TB-05 |
| VTKH-AC-01.8 | Tài khoản không có `create` | Mở danh sách | Không có nút Thêm mới |

### VTKH-US-02 — Tìm, lọc, sửa, ngừng hoạt động

> Là quản trị kho, tôi muốn tìm kho và đổi thông tin hoặc ngừng dùng kho, để danh sách kho phản ánh thực tế.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| VTKH-AC-02.1 | Có kho `K01 – Kho A` | Gõ `kho a` ở ô tìm (theo mã, tên), bấm `Tìm kiếm` | Hiện kho `K01` (không phân biệt hoa/thường) |
| VTKH-AC-02.2 | Lọc Trạng thái = `Ngừng hoạt động` | Tìm | Chỉ kho ngừng |
| VTKH-AC-02.3 | Không kho nào khớp | Tìm | CH-TB-10 |
| VTKH-AC-02.4 ⏳ P3-Q21 | Kho có tồn hoặc chứng từ | Đổi sang `Ngừng hoạt động` | Được; kho không còn ở ô chọn của chứng từ mới (KHO-AC-01.9); chứng từ cũ giữ |
| VTKH-AC-02.5 ⏳ P3-Q21 | Kho còn tồn > 0 | Đổi sang `Ngừng hoạt động` | **Giả định**: đề xuất cho phép, không cảnh báo |
| VTKH-AC-02.6 | Kho đã có tồn hoặc chứng từ | Xoá | Từ chối CH-TB-06 (KHO-BR-12) |
| VTKH-AC-02.7 | Kho chưa phát sinh gì | Xoá và xác nhận | Xoá được; CH-TB-03 |
| VTKH-AC-02.8 | Hai người sửa cùng kho | Người sau lưu | **Giả định** — người dùng chốt cách xử lý xung đột chung của module |

## 4. Business Rule

| # | Luật | Vi phạm | Căn cứ |
| --- | --- | --- | --- |
| VTKH-BR-01 | Mã kho, tên kho, địa chỉ (tỉnh, xã, chi tiết), người phụ trách, diện tích, sức chứa **bắt buộc** | CH-TB-04 | Nguồn (dấu `*`) |
| VTKH-BR-02 ⏳ P3-Q15 | Mã kho duy nhất trong đơn vị | KHO-TB-05 | Giả định |
| VTKH-BR-03 ⏳ P3-Q21 | Sức chứa chỉ để tham khảo, **không chặn** nhập vượt | — | Giả định |
| VTKH-BR-06 ⏳ P3-Q21 | **Người phụ trách** là người dùng Core của đơn vị (chọn một, bắt buộc); diện tích và sức chứa là số **> 0**, tối đa 2 chữ số thập phân, không trần trên; sức chứa chỉ tham khảo; ngừng hoạt động được kể cả còn tồn; không xoá khi đã phát sinh | CH-TB-04, CH-TB-06 | Giả định đơn giản nhất 28/11/2026 |
| VTKH-BR-04 | Địa chỉ hai cấp Tỉnh/Thành phố → Xã/Phường lấy từ danh mục hành chính (Pha 1); kho lưu **chụp** mã và tên (`province_code/name`, `ward_code/name`) và `address_detail`, nên đổi danh mục sau này không đổi địa chỉ đã lưu | — | Nguồn; cách lưu: ADR-0178 |
| VTKH-BR-05 ⏳ P3-Q18 | Loại kho (vật lý/ảo) theo cấu hình; kho ảo **không bắt buộc** địa chỉ, diện tích, sức chứa | — | Nguồn mô tả kho ảo không có vị trí; việc nới bắt buộc là giả định |

## 5. Quyền (đề xuất)

| Hành động | Khoá |
| --- | --- |
| Xem | `nong-nghiep.material-warehouses.read` |
| Thêm | `…create` |
| Sửa, đổi hoạt động | `…update` |
| Xoá | `…delete` |

## 6. Dữ liệu

| Thực thể | Trường | Bắt buộc | Ghi chú |
| --- | --- | --- | --- |
| Kho | mã, tên, địa chỉ (năm cột `province_code`, `province_name`, `ward_code`, `ward_name`, `address_detail` — ADR-0178: lưu mã **và** tên, không khoá ngoại sang danh mục hành chính), người phụ trách, diện tích m², sức chứa tấn, mô tả, hoạt động | theo VTKH-BR-01; kho ảo: địa chỉ không bắt buộc | Một bảng kho dùng chung hai loại hàng, cột `loại hàng` = vật tư (đã chốt gộp lõi 28/11/2026) |

## 7. Thông báo

Dùng `CH-TB-01…10` và `KHO-TB-05`.

## 8. Giả định đang dùng và câu hỏi còn mở

P3-Q01, P3-Q15, P3-Q18, P3-Q21, P3-Q31.
