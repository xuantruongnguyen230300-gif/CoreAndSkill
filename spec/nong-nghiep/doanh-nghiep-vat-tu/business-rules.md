---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Menu Doanh nghiệp vật tư đầu vào — luật nghiệp vụ

> 📐 **ĐÍCH ĐẾN — CHƯA THI CÔNG.** Tiền tố mã `DNV-`. Luật chung `CH-`: [`../README.md`](../README.md) §4. Câu hỏi: [`../README.md`](../README.md). **Nguồn không có màn này**: chỉ thấy *Doanh nghiệp vật tư đầu vào* làm ô chọn (40 doanh nghiệp) ở thuốc BVTV, phân bón, ngân hàng giá. Mọi thứ dưới đây ⏳ P1-Q18.

| | |
| --- | --- |
| **Phân loại** | Module `nong-nghiep` — Pha 1, nhóm Danh mục về Vật tư |
| **Ngày** | 2026-11-27 (đọc giao diện) · 2026-11-28 (người dùng chốt, kiến trúc sư ADR-0176) |
| **Trạng thái** | Đã đặc tả, chưa thi công — `⏳` là **giả định** (không chặn thi công), liệt kê ở [`../README.md`](../README.md) §7 |

## 1. Bối cảnh và phạm vi

Danh mục **nhà cung cấp vật tư** (công ty bán thuốc, phân bón…), dùng làm ô chọn. **Khác hoàn toàn** với "doanh nghiệp" là đơn vị dùng hệ thống (đơn vị của Core). Cùng nghĩa với "Nhà cung cấp" ở phiếu nhập kho vật tư của Pha 3 (cần thống nhất với BA Pha 3).

**Có (đề xuất):** danh sách, tìm, thêm, sửa, xem chi tiết, ngừng hoạt động, xoá khi chưa dùng.

**KHÔNG:** *Thêm từ hệ thống*, nhập/xuất tệp (nguồn không có menu nên không có nút nào) · công nợ, hợp đồng, đánh giá nhà cung cấp · chọn nhanh ("tạo ngay trong ô chọn") — ⏳ P1-Q18.

Dữ liệu mẫu là **minh hoạ**. Dữ liệu 40 doanh nghiệp ở nguồn có tên rác, không dùng.

## 2. User Story

### DNV-US-01 — Xem và tìm doanh nghiệp vật tư

> Là người dùng có quyền xem, tôi muốn xem danh sách nhà cung cấp vật tư và tìm theo tên.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| DNV-AC-01.1 (⏳ P1-Q18) | Có `DN-001` Công ty TNHH Nông nghiệp Hùng Cường và `DN-002` Công ty CP ACE Biochem Việt Nam | Mở màn | Bảng Mã, Tên, Địa chỉ, Điện thoại, Trạng thái, Thao tác |
| DNV-AC-01.2 (CH-BR-09) | Như trên | Gõ `ace` | Chỉ còn `DN-002` |
| DNV-AC-01.3 (CH-TB-09) | Chưa có doanh nghiệp | Mở màn | CH-TB-09 |
| DNV-AC-01.4 (CH-BR-08) | Không có `nong-nghiep.input-suppliers.read` | Xem menu | Không thấy menu |

### DNV-US-02 — Thêm, sửa, ngừng, xoá doanh nghiệp vật tư

> Là người dùng có quyền, tôi muốn quản lý nhà cung cấp vật tư của đơn vị.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| DNV-AC-02.1 (⏳ P1-Q18) | Form Thêm | Mã `DN-003`, Tên `Công ty Y`, Lưu | CH-TB-01; hiện ở bảng, Hoạt động |
| DNV-AC-02.2 (CH-TB-04) | Form Thêm | Để trống Mã hoặc Tên | Không lưu; CH-TB-04 |
| DNV-AC-02.3 (CH-TB-12, ⏳ P1-Q09) | Đã có `DN-001` | Thêm mã `dn-001` | CH-TB-12 |
| DNV-AC-02.4 | Có hai doanh nghiệp cùng tên | Thêm doanh nghiệp tên đã có, mã mới | Lưu được (tên có thể trùng, CH-BR-06) |
| DNV-AC-02.5 (⏳ P1-Q10) | `DN-001` đang gắn cho thuốc `THUOC-001` | Xoá | Không xoá; CH-TB-06 nêu thuốc đang dùng |
| DNV-AC-02.6 (⏳ P1-Q10) | `DN-001` đang Hoạt động | Ngừng hoạt động | Không hiện ở ô chọn của thuốc, phân bón mới; thuốc cũ vẫn hiện tên doanh nghiệp |
| DNV-AC-02.7 | Địa chỉ, Điện thoại, Mã số thuế để trống | Lưu | Lưu được (tuỳ chọn) |
| DNV-AC-02.8 (⏳ P1-Q18) | Điện thoại `abc` | Lưu | Không lưu; báo điện thoại chỉ gồm chữ số, dấu `+`, khoảng trắng |

## 3. Business Rule

Áp `CH-BR-01, 02, 05, 06, 07, 08, 09, 12`. **Không áp** CH-BR-03, 04 (không nguồn dữ liệu), 10 (không nhập/xuất), 11.

| # | Luật | Vi phạm thì sao | Căn cứ |
| --- | --- | --- | --- |
| DNV-BR-01 | Trường: Mã\*, Tên\*, Địa chỉ (chữ ≤ 300), Điện thoại (≤ 20), Mã số thuế (≤ 20, **không** kiểm số học), Hoạt động | CH-TB-04 | ⏳ P1-Q18 |
| DNV-BR-02 | **"Đang được dùng"**: có thuốc BVTV, phân bón, dòng giá ngân hàng giá hoặc phiếu nhập kho (Pha 3) trỏ tới | CH-TB-06 | ⏳ P1-Q10 |
| DNV-BR-03 | Doanh nghiệp vật tư đầu vào **không** là đơn vị của Core và **không** có tài khoản đăng nhập | — | ⏳ P1-Q18 |

## 4. Quyền

`nong-nghiep.input-suppliers.read` · `create` · `update` · `delete` (gợi ý).

## 5. Dữ liệu

Bảng `input_supplier`. Cột chung: README §6.

| Cột | Kiểu | Bắt buộc | Ghi chú |
| --- | --- | --- | --- |
| `code` | `varchar(50)` | Có | CH-BR-05 |
| `name` | `varchar(200)` | Có | Không unique |
| `address` | `varchar(300)` | Không | Chữ tự do |
| `phone` | `varchar(20)` | Không | |
| `tax_code` | `varchar(20)` | Không | |
| `is_active` | `boolean` | Có | Mặc định `true` |

## 6. Thông báo riêng

Dùng `CH-TB`.

## 7. Giả định còn lại

Giả định (⏳) áp cho menu này: P1-Q09, P1-Q10, P1-Q18. Nội dung từng giả định, đề xuất mặc định và lý do: [`../README.md`](../README.md) §7. Quyết định đã chốt: §8.
