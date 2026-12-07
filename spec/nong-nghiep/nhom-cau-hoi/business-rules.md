---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Menu Nhóm câu hỏi — luật nghiệp vụ

> 📐 **ĐÍCH ĐẾN — CHƯA THI CÔNG.** Tiền tố mã `NCH-`. Luật chung `CH-`: [`../README.md`](../README.md) §4 (áp CH-BR-01, 02, 05, 07, 08, 09, 12; **không** có nguồn dữ liệu, không *Thêm từ hệ thống*). Câu hỏi: [`../README.md`](../README.md). Mục ghi *Chốt* là người dùng hoặc kiến trúc sư đã quyết;  là **giả định** (đề xuất mặc định, chưa duyệt, không chặn thi công); *Nguồn* = thấy ở VNPT Green.

| | |
| --- | --- |
| **Phân loại** | Module `nong-nghiep` — Pha 6, Quản lý câu hỏi kiểm soát |
| **Ngày** | 2026-11-27 (đọc giao diện) · 2026-11-28 (người dùng chốt, kiến trúc sư ADR-0176) |
| **Trạng thái** | Đã đặc tả, chưa thi công — `⏳` là **giả định** (không chặn thi công), liệt kê ở [`../README.md`](../README.md) §7 |

## 1. Bối cảnh và phạm vi

**Nhóm câu hỏi** là nhãn gom các câu hỏi cùng chủ đề (ví dụ *Vệ sinh vườn*) trong **bộ câu hỏi** (`bo-cau-hoi/`).

**Có:** danh sách, tìm, lọc trạng thái; thêm, sửa, ngừng, xoá.

**KHÔNG:** nhập/xuất tệp (nguồn không có nút ở màn này) · trọng số của nhóm (thuộc bộ câu hỏi, ⏳ P6-Q03).

**Nguồn đã đọc:** màn 36 (rỗng): cột STT, Mã nhóm câu hỏi, Tên nhóm câu hỏi, Mô tả, Trạng thái, Thao tác; ô tìm *Mã/Tên nhóm câu hỏi*; lọc Trạng thái (mặc định *Hoạt động*); nút *Thêm mới*. **Form Thêm đọc 27/11/2026** (tệp đọc giao diện (ngoài repo), ghi chú [17]): Mã nhóm câu hỏi\*, Tên nhóm câu hỏi\*, Mô tả (bộ đếm 0/1000), Hoạt động; nút *Hủy*, *Lưu & Thêm mới*, *Lưu*. Dữ liệu mẫu là minh hoạ.

## 2. User Story

### NCH-US-01 — Xem và quản lý nhóm câu hỏi

> Là cán bộ kiểm soát nội bộ, tôi muốn lập các nhóm câu hỏi, để xây bộ câu hỏi theo chủ đề.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| NCH-AC-01.1 | Có `NCH-01` Vệ sinh vườn, `NCH-02` Hồ sơ ghi chép | Mở màn | Bảng Mã, Tên, Mô tả, Trạng thái; **bộ lọc Trạng thái mặc định `Hoạt động`** (Nguồn) |
| NCH-AC-01.2 (CH-BR-09) | Như trên | Gõ `vệ sinh` vào ô tìm | Chỉ `NCH-01` |
| NCH-AC-01.3 | Form Thêm | Mã `NCH-03`, Tên `An toàn lao động`, Mô tả để trống, Lưu | CH-TB-01; nhóm Hoạt động; Mô tả tuỳ chọn |
| NCH-AC-01.4 (CH-TB-04) | Form Thêm | Để trống Mã hoặc Tên | Không lưu; CH-TB-04 |
| NCH-AC-01.5 (CH-TB-12) | Đã có `NCH-01` | Thêm mã `nch-01` | CH-TB-12 |
| NCH-AC-01.6 (⏳ P6-Q05, CH-TB-06) | Nhóm `NCH-01` đã nằm trong một bộ câu hỏi | Xoá | Không xoá; CH-TB-06 nêu bộ đang dùng |
| NCH-AC-01.7 (⏳ P1-Q10) | Nhóm Hoạt động | Ngừng hoạt động | Không hiện ở ô chọn khi lập bộ mới; bộ cũ giữ nguyên |
| NCH-AC-01.8 (CH-BR-08) | Chỉ có `read` | Nhìn màn | Không Thêm, Sửa, Xoá |
| NCH-AC-01.9 (Nguồn) | Mô tả dài 1.001 ký tự | Lưu | Không lưu; báo tối đa 1.000 ký tự (Nguồn: bộ đếm 0/1000) |

## 3. Business Rule

| # | Luật | Vi phạm thì sao | Căn cứ |
| --- | --- | --- | --- |
| NCH-BR-01 | Trường: Mã\* (≤ 50, duy nhất, nhập tay), Tên\* (≤ 200, được trùng), Mô tả (≤ 1.000), Hoạt động | CH-TB-04/12 | Nguồn (cột); ⏳ P1-Q09, P1-Q12 |
| NCH-BR-02 | Nhóm **đang được dùng** (nằm trong một bộ câu hỏi chưa xoá) không xoá được; sửa tên/mô tả nhóm đang dùng thì bộ cũ hiện tên mới **trừ** bộ đã khoá (⏳ P6-Q05) | CH-TB-06 | ⏳ P6-Q01, P6-Q05 |

## 4. Quyền

`nong-nghiep.question-groups.read` · `create` · `update` · `delete`.

## 5. Dữ liệu

Bảng `question_group`: `code`, `name`, `description`, `is_active`. Cột chung README §6.

## 6. Thông báo riêng

Dùng `CH-TB`.

## 7. Giả định còn lại

Giả định (⏳) áp cho menu này: P1-Q09, P1-Q10, P1-Q12, P6-Q01, P6-Q03, P6-Q05. Nội dung từng giả định, đề xuất mặc định và lý do: [`../README.md`](../README.md) §7. Quyết định đã chốt: §8.
