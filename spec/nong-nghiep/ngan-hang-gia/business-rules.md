---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Menu Ngân hàng giá — luật nghiệp vụ

> 📐 **ĐÍCH ĐẾN — CHƯA THI CÔNG.** Tiền tố mã `NHG-`. Luật chung `CH-`: [`../README.md`](../README.md) §4 (áp CH-BR-01, 02, 05→không áp, 07→không áp, 08, 09, 10, 11, 12 — xem §3). Câu hỏi: [`../README.md`](../README.md). Mục ghi *Chốt* là người dùng hoặc kiến trúc sư đã quyết; `⏳ P1-Qnn` là **giả định** (đề xuất mặc định, chưa duyệt, không chặn thi công); *Nguồn* là thấy trên giao diện VNPT Green.

| | |
| --- | --- |
| **Phân loại** | Module `nong-nghiep` — Pha 1, nhóm Danh mục khác |
| **Ngày** | 2026-11-27 (đọc giao diện) · 2026-11-28 (người dùng chốt, kiến trúc sư ADR-0176) |
| **Trạng thái** | Đã đặc tả, chưa thi công — `⏳` là **giả định** (không chặn thi công), liệt kê ở [`../README.md`](../README.md) §7 |

## 1. Bối cảnh và phạm vi

Bảng **đơn giá tham khảo** của vật tư (và nhân công) mà đơn vị dùng khi lập dự toán chi phí (Pha 2) và khi nhập kho (Pha 3). Mỗi dòng = một vật tư (chọn từ các danh mục vật tư của Pha 1) + một đơn giá (VND).

**Có:** thẻ **Nguyên vật liệu** — danh sách, tìm, lọc, thêm, sửa, ngừng, xoá, nhập, xuất.

**KHÔNG:** thẻ **Nhân công** (nguồn không đọc được trường nào, ⏳ P1-Q19) · lịch sử giá theo thời gian (⏳ P1-Q19) · tự cập nhật chứng từ đã lập khi giá đổi · nhóm **Giống vật nuôi, Thuốc thú y, Thức ăn chăn nuôi, Giống thuỷ sản, Thuốc thuỷ sản, Thức ăn thuỷ sản** (chưa có danh mục tương ứng, đã quyết P1-Q05) · *Thêm từ hệ thống* (nguồn không có nút).

**Nguồn đã đọc:** màn 53 (rỗng): hai thẻ *Nguyên vật liệu*, *Nhân công*; cột STT, Mã nguyên vật liệu, Tên nguyên vật liệu, Nhóm nguyên vật liệu, Phân loại nguyên vật liệu, Đơn vị tính, Đơn giá (VND), Trạng thái; bộ lọc Nhóm, Phân loại, Trạng thái; nút *Nhập dữ liệu*, *Xuất dữ liệu*, *Thêm mới*. **Form Thêm mới** (thẻ Nguyên vật liệu): Nhóm nguyên vật liệu\*, Phân loại nguyên vật liệu, Mã nguyên vật liệu\*, Tên nguyên vật liệu\*, Đơn vị tính (mờ, tự điền), Doanh nghiệp vật tư đầu vào (mờ, tự điền), Đơn giá\* (VND, mặc định 0), Ghi chú, Hoạt động. Dữ liệu mẫu trong AC là **minh hoạ**.

## 2. User Story

### NHG-US-01 — Xem và lọc giá vật tư

> Là người lập dự toán, tôi muốn xem đơn giá của từng vật tư và lọc theo nhóm, để tra giá nhanh.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| NHG-AC-01.1 | Có giá của `Phân hữu cơ vi sinh A` (nhóm Phân bón, phân loại Phân bón vi sinh, `kg`, 12.000 VND) | Mở màn, thẻ Nguyên vật liệu | Dòng hiện Mã, Tên, Nhóm `Phân bón`, Phân loại `Phân bón vi sinh`, Đơn vị tính `kg`, Đơn giá `12.000`, Trạng thái |
| NHG-AC-01.2 | Có giá của nhóm Phân bón và nhóm Thuốc bảo vệ thực vật | Lọc Nhóm nguyên vật liệu = `Phân bón` | Chỉ còn dòng nhóm Phân bón |
| NHG-AC-01.3 | Đã chọn Nhóm = `Phân bón` | Mở ô lọc Phân loại | Chỉ có 5 phân loại phân bón (⏳ P1-Q13) |
| NHG-AC-01.4 (CH-BR-09) | Như 01.1 | Gõ `hữu cơ` vào ô tìm theo Mã/Tên nguyên vật liệu | Chỉ còn dòng tên hoặc mã chứa cụm đó |
| NHG-AC-01.5 (CH-TB-09) | Chưa có dòng giá nào | Mở màn | CH-TB-09 |
| NHG-AC-01.6 (CH-TB-10) | Như 01.1 | Gõ `zzzz` | CH-TB-10 |
| NHG-AC-01.7 | Mở màn | Nhìn thẻ | Có hai thẻ *Nguyên vật liệu*, *Nhân công*; thẻ *Nhân công* **chưa có nội dung** ở bản đầu (⏳ P1-Q19) |

### NHG-US-02 — Thêm giá cho một vật tư

> Là người lập dự toán, tôi muốn gắn đơn giá với một vật tư trong danh mục, để dự toán lấy đúng giá.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| NHG-AC-02.1 (⏳ P1-Q19) | Có phân bón `PB-001` `Phân hữu cơ vi sinh A`, đơn vị tính `kg`, doanh nghiệp `Công ty X`; chưa có giá | Thêm: Nhóm `Phân bón`, Mã `PB-001`, Đơn giá `12000`, Lưu | CH-TB-01; dòng giá hiện Tên `Phân hữu cơ vi sinh A`, Đơn vị tính `kg`, Doanh nghiệp `Công ty X`, Đơn giá `12.000` |
| NHG-AC-02.2 | Form Thêm | Chọn Mã `PB-001` | Ô Tên tự điền `Phân hữu cơ vi sinh A`; Đơn vị tính và Doanh nghiệp vật tư đầu vào tự điền, **không sửa được** |
| NHG-AC-02.3 | Form Thêm | Chọn Tên `Phân hữu cơ vi sinh A` thay vì Mã | Ô Mã tự điền `PB-001` (hai ô cùng chọn một vật tư) |
| NHG-AC-02.4 | Form Thêm | Chọn Nhóm `Phân bón` | Ô Mã và Tên chỉ liệt kê phân bón **Hoạt động** của đơn vị; Phân loại (nếu chọn) lọc thêm theo loại |
| NHG-AC-02.5 (CH-TB-04) | Form Thêm | Không chọn Nhóm, Mã, Tên hoặc để trống Đơn giá, Lưu | Không lưu; CH-TB-04 chỉ ô thiếu |
| NHG-AC-02.6 (CH-TB-07, ⏳ P1-Q19) | Form Thêm | Nhập Đơn giá `-5` hoặc `1500.5`, Lưu | Không lưu; CH-TB-07 |
| NHG-AC-02.7 (⏳ P1-Q19) | Form Thêm | Nhập Đơn giá `0`, Lưu | Lưu được (số phải ≥ 0, CH-BR-11) |
| NHG-AC-02.8 (⏳ P1-Q19) | Vật tư `PB-001` đã có một dòng giá chưa xoá | Thêm giá lần hai cho `PB-001` | Không lưu; CH-TB-12 (vật tư này đã có giá) |
| NHG-AC-02.9 | Nhóm `Giống vật nuôi` | Mở ô Nhóm | Nhóm này **không chọn được** (chưa có danh mục, đã quyết P1-Q05) |
| NHG-AC-02.10 (CH-BR-08) | Tài khoản chỉ có `read` | Nhìn màn | Không có Thêm mới |

### NHG-US-03 — Sửa, ngừng, xoá giá

> Là người lập dự toán, tôi muốn đổi đơn giá khi giá thị trường đổi.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| NHG-AC-03.1 (⏳ P1-Q19) | Giá `PB-001` = 12.000 | Sửa thành 13.000, Lưu | CH-TB-02; bảng hiện 13.000; **không** còn lưu 12.000 (không có lịch sử); dự toán đã lập ở Pha 2 **không đổi** |
| NHG-AC-03.2 | Form Sửa | Nhìn các ô | Nhóm, Phân loại, Mã, Tên, Đơn vị tính, Doanh nghiệp **chỉ đọc**; sửa được Đơn giá, Ghi chú, Hoạt động |
| NHG-AC-03.3 (⏳ P1-Q10) | Dòng giá `PB-001` | Tắt Hoạt động | Không hiện ở ô chọn giá của Pha 2–3; vẫn trong bảng |
| NHG-AC-03.4 (⏳ P1-Q10) | Dòng giá | Xoá, xác nhận CH-TB-05 | CH-TB-03; vật tư `PB-001` **vẫn còn** ở danh mục Phân bón |
| NHG-AC-03.5 (⏳ P1-Q10) | Vật tư `PB-001` bị xoá hoặc Ngừng hoạt động ở danh mục Phân bón | Mở bảng giá | Dòng giá vẫn hiện nhưng đánh dấu vật tư ngừng; không thêm giá mới cho vật tư đó |

### NHG-US-04 — Nhập và xuất giá

> Khuôn CH-BR-10 (⏳ P1-Q11).

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| NHG-AC-04.1 | Tài khoản có `import`, `create` | Tải tệp mẫu | Một dòng tiêu đề tiếng Việt: Nhóm nguyên vật liệu, Mã nguyên vật liệu, Đơn giá, Ghi chú (tên, phân loại, đơn vị tính, doanh nghiệp **không** là cột — suy từ mã) |
| NHG-AC-04.2 | Tệp 3 dòng đúng | Nhập | CH-TB-14 (3) |
| NHG-AC-04.3 | Dòng có Mã không thuộc nhóm đã ghi, hoặc không tồn tại | Nhập | Dòng lỗi, cột Lỗi nêu `Mã nguyên vật liệu` không có trong nhóm |
| NHG-AC-04.4 | Dòng cho vật tư đã có giá | Nhập | Dòng lỗi (đã có giá); giá cũ không đổi |
| NHG-AC-04.5 | Dòng Đơn giá `abc` | Nhập | Dòng lỗi CH-TB-07 |
| NHG-AC-04.6 | Bảng đang lọc Nhóm = `Phân bón` | Xuất dữ liệu | Tệp chỉ dòng đang lọc, cột như bảng, tiếng Việt; Đơn giá dạng số |

## 3. Business Rule

Áp từ `CH-`: CH-BR-01 (theo đơn vị), 02 (Hoạt động/Ngừng), 08 (quyền), 09 (tìm/lọc; tìm theo mã/tên vật tư), 10 (nhập/xuất), 11 (tiền), 12 (nhật ký). **Không áp:** CH-BR-03, 04 (không có nguồn dữ liệu, không *Thêm từ hệ thống*), CH-BR-05, 06 (mã và tên là của vật tư, không nhập tại đây), CH-BR-07 (không có "đang được dùng" ở dòng giá, chỉ xoá mềm).

| # | Luật | Vi phạm thì sao | Căn cứ |
| --- | --- | --- | --- |
| NHG-BR-01 | Mỗi dòng giá thuộc **đúng một vật tư** thuộc một trong năm danh mục: Giống cây trồng, Thuốc bảo vệ thực vật, Phân bón, Hoạt chất/Thành phần, Thiết bị - dụng cụ. Nhóm là một trong năm; các nhóm vật nuôi/thuỷ sản chưa chọn được | CH-TB-04 | Nguồn (11 nhóm); đã quyết P1-Q05 |
| NHG-BR-02 | **Một vật tư một dòng giá** (chưa xoá); giá hiện hành, sửa đè, không lưu lịch sử | CH-TB-12 | ⏳ P1-Q19 |
| NHG-BR-03 | **Đơn giá** bắt buộc, số nguyên đồng ≥ 0, đơn vị VND | CH-TB-07 | Nguồn (VND, bắt buộc); ⏳ P1-Q19 (nguyên, ≥ 0) |
| NHG-BR-04 | Đơn vị tính và Doanh nghiệp vật tư đầu vào **lấy từ vật tư**, không nhập ở bảng giá; đổi ở danh mục vật tư thì bảng giá hiện theo | — | Nguồn (ô mờ) |
| NHG-BR-05 | Giá chỉ **tham khảo**: đổi giá không sửa chứng từ đã lập ở pha khác | — | ⏳ P1-Q19 |
| NHG-BR-06 | Thẻ **Nhân công** chưa làm cho tới khi người dùng nêu trường | — | ⏳ P1-Q19 |
| NHG-BR-07 | Vật tư **không có doanh nghiệp** (giống, hoạt chất, thiết bị) hiện `—` ở ô Doanh nghiệp vật tư đầu vào | — | Giả định ⏳ P1-Q37 |

## 4. Quyền

| Hành động | Khoá (gợi ý) |
| --- | --- |
| Xem | `nong-nghiep.price-bank.read` |
| Thêm / Sửa / Xoá | `nong-nghiep.price-bank.create` / `update` / `delete` |
| Nhập (kèm `create`) / Xuất | `nong-nghiep.price-bank.import` / `export` |

## 5. Dữ liệu

Bảng `price_bank_item`. Cột chung: README §6.

| Cột | Kiểu | Bắt buộc | Ghi chú |
| --- | --- | --- | --- |
| `material_type` | `varchar(30)` | Có | Một trong năm loại vật tư (NHG-BR-01) |
| `material_id` | `uuid` | Có | Id vật tư theo `material_type`; **đa hình, không FK** (backend chọn cách) |
| `unit_price` | `numeric(18,0)` | Có | NHG-BR-03 |
| `note` | `varchar(500)` | Không | |
| `is_active` | `boolean` | Có | Mặc định `true` |

Unique `(tenant_id, material_type, material_id)` trên bản ghi chưa xoá (NHG-BR-02).

## 6. Thông báo riêng

Dùng `CH-TB` (CH-TB-12 ở đây nghĩa "vật tư này đã có giá").

## 7. Giả định còn lại

Giả định (⏳) áp cho menu này: P1-Q10, P1-Q11, P1-Q13, P1-Q19. Nội dung từng giả định, đề xuất mặc định và lý do: [`../README.md`](../README.md) §7. Quyết định đã chốt: §8.
