---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Kiểm kê kho nông sản — luật nghiệp vụ

> 📐 **ĐÍCH ĐẾN — CHƯA THI CÔNG.** Tiền tố mã `NSKK-`. Module `nong-nghiep` (Manager Green, nhánh `projects/manager-green/dev`), Pha 5 (kho nông sản). Luật kho dùng chung: [`../_chung-kho/business-rules.md`](../_chung-kho/business-rules.md). Nhãn `⏳ P?-Qnn` là **giả định đã chọn** theo quyết định người dùng 28/11/2026 (mọi câu còn mở lấy đề xuất mặc định đơn giản nhất): không chặn thi công, xem lại khi thử tay; câu hỏi gốc và phương án khác ở [`../_chung-kho/gia-dinh-pha-3-5.md`](../_chung-kho/gia-dinh-pha-3-5.md). Nhãn **(đọc từ giao diện)** là điều quan sát trực tiếp ở hệ thống nguồn ngày 27/11/2026.

| | |
| --- | --- |
| **Nguồn thấy** | Danh sách `Kiểm kê kho`: Mã kiểm kê, Tên đợt kiểm kê, Kho kiểm kê, Số mã nông sản, Ngày tạo, Người phụ trách, Trạng thái (`Đang kiểm kê` / `Đã cân bằng`); lọc từ khoá, Kho kiểm kê, Trạng thái; nút `Thêm mới`. Form: Mã kiểm kê, Kho kiểm kê*, Tên đợt kiểm kê* (ví dụ "Đợt kiểm kê tháng 3"), Thời gian kiểm kê*, Ghi chú ≤500, tệp (pdf, docx, png, jpeg, xlsx, ≤50 MB); nút `Lấy dữ liệu sổ sách`; dòng: Tên sản phẩm, Số lô, Đơn vị tính, Tồn sổ sách, **Tồn thực tế***, Chênh lệch, Lý do chênh lệch; nút `Hủy`, `Lưu nháp` |
| **Khác kho vật tư** | Có cột `Ngày tạo`, `Người phụ trách`; danh sách có nút `Thêm mới` (vật tư: `Khai báo`); dòng nông sản **không** hiện phân loại, mùa vụ |
| **Không thấy** | Nút cân bằng; điều gì xảy ra khi `Đã cân bằng` (xem P3-Q25) |
| **Trạng thái** | Đã chốt hướng 28/11/2026, chưa thi công; mục `⏳` là giả định |

## 1. Bối cảnh và phạm vi

Đối chiếu tồn sổ và tồn thực tế của kho nông sản, ghi chênh lệch và lý do, rồi cân bằng.

**Có:** lập đợt; lấy dữ liệu sổ sách; nhập tồn thực tế; cân bằng; tìm, lọc.

**KHÔNG:** kiểm kê vật tư · nhập/xuất thường.

## 2. User Story

### NSKK-US-01 — Kiểm kê và cân bằng kho nông sản

> Là thủ kho nông sản, tôi muốn lấy số sổ sách, nhập số đếm thực tế và lý do chênh rồi cân bằng, để sổ khớp hàng thật.

AC dùng lại `VTKK-AC-01.1…01.9`, `VTKK-AC-01.15`, `VTKK-AC-01.17…01.18` và `VTKK-AC-02.1…02.6` (thay vật tư bằng nông sản; loại sinh ra: `Nhập kiểm kê` / `Xuất kiểm kê` nông sản). AC riêng:

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| NSKK-AC-01.1 ⏳ P3-Q26 | Kho N có Cải ngọt L01 = 200 kg, L02 = 50 kg | Bấm `Lấy dữ liệu sổ sách` | Hai dòng, Tồn sổ sách 200 và 50; Tồn thực tế trống |
| NSKK-AC-01.2 ⏳ P5-Q13 | Nông sản tươi, tồn thực tế L01 = 190 (hao 10) | Lưu nháp | Chênh lệch −10; **bắt buộc** lý do (đề xuất) — NSKK-TB-01; lý do tự do |
| NSKK-AC-01.3 ⏳ P3-Q25 | Cân bằng | Xác nhận | `Đã cân bằng`; sinh `Xuất kiểm kê` 10 cho L01 (ghi sổ); L01 = 190 |
| NSKK-AC-01.4 ⏳ P3-Q26 | Công tắc phân loại bật; kho có tồn nhiều phân loại | Lấy sổ sách | Mỗi (sản phẩm, lô, phân loại) một dòng, **đếm riêng** theo phân loại (KHO-BR-22) |
| NSKK-AC-01.5 | Kho N có đợt đang dở | Lập đợt thứ hai cho N | Từ chối VTKK-TB-03 ⏳ P3-Q26 |
| NSKK-AC-01.6 | Người dùng chỉ có `read` | Mở | Xem được; không Lưu, không Cân bằng |
| NSKK-AC-01.7 | Cột `Ngày tạo` | Nhìn danh sách | Hiện ngày lập đợt, không sửa |
| NSKK-AC-01.8 | Đính tệp `.pdf` 20 MB và ảnh `.png` 3 MB vào đợt | Bấm `Lưu nháp`, rồi mở lại | Lưu được; mở lại thấy đủ hai tệp (bộ loại tệp chung KHO-BR-23) |
| NSKK-AC-01.9 | Đính tệp `.exe`; hoặc một tệp 51 MB; hoặc tệp thứ 11 vào đợt đã có 10 tệp | Chọn tệp, bấm `Lưu nháp` | Từ chối KHO-TB-09 nêu tên tệp hoặc giới hạn 10 tệp; đợt chưa được lưu |
| NSKK-AC-01.10 | Công tắc phân loại bật; kho N có Cải ngọt L01 phân loại `Loại 1` tồn 200, **không có tồn** `Loại 2` | `Lưu nháp` đợt có dòng Cải ngọt L01 `Loại 2` (không do `Lấy dữ liệu sổ sách` đổ vào) | Từ chối VTKK-TB-05 báo đúng dòng; đợt chưa được lưu (VTKK-BR-06; chiều so khớp thêm phân loại) |

## 3. Business Rule

Như `VTKK-BR-01…06`, thêm `NSKK-BR-01 ⏳ P5-Q13`: chênh lệch ≠ 0 bắt buộc lý do (hao hụt tự nhiên vẫn phải ghi lý do).

## 4. Quyền (đề xuất)

`nong-nghiep.produce-stocktakes.` `read`, `create`, `update`, `delete`, **`post`** (cân bằng).

## 5. Dữ liệu

Cùng thực thể **Đợt kiểm kê** với vật tư nếu gộp (P3-Q01), thêm dòng có phân loại.

## 6. Thông báo

`VTKK-TB-01…05` và `KHO-TB-01…07`, `KHO-TB-09`; `NSKK-TB-01` = lý do chênh lệch bắt buộc (trùng `VTKK-TB-01`, giữ một mã khi gộp).

## 7. Giả định đang dùng và câu hỏi còn mở

P3-Q16, Q25, Q26; P5-Q02, Q13; P3-Q33, Q34 (bộ loại tệp đính kèm, KHO-BR-23).
