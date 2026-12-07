---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Menu Câu hỏi (ngân hàng câu hỏi) — luật nghiệp vụ

> 📐 **ĐÍCH ĐẾN — CHƯA THI CÔNG.** Tiền tố mã `CQ-` (tránh trùng `CH-` chung). Luật chung `CH-`: [`../README.md`](../README.md) §4 (áp CH-BR-01, 02, 05, 07, 08, 09, 12). Câu hỏi: [`../README.md`](../README.md). Mục ghi *Chốt* là người dùng hoặc kiến trúc sư đã quyết;  là **giả định** (đề xuất mặc định, chưa duyệt, không chặn thi công); *Nguồn* = thấy ở VNPT Green.

| | |
| --- | --- |
| **Phân loại** | Module `nong-nghiep` — Pha 6, Quản lý câu hỏi kiểm soát |
| **Ngày** | 2026-11-27 (đọc giao diện) · 2026-11-28 (người dùng chốt, kiến trúc sư ADR-0176) |
| **Trạng thái** | Đã đặc tả, chưa thi công — `⏳` là **giả định** (không chặn thi công), liệt kê ở [`../README.md`](../README.md) §7 |

## 1. Bối cảnh và phạm vi

Ngân hàng các **câu hỏi** dùng để xây bộ câu hỏi (`bo-cau-hoi/`) rồi đem đi đánh giá nông hộ.

**Có:** danh sách, tìm, lọc theo loại và trạng thái; thêm, sửa, ngừng, xoá; cấu hình loại câu hỏi, đáp án, đáp án đúng; **xem trước**; nhập và xuất tệp.

**KHÔNG:** trọng số/điểm của câu (thuộc cách tính điểm của bộ, ⏳ P6-Q03) · ảnh, tệp đính kèm trong câu hỏi · câu hỏi có điều kiện rẽ nhánh · dịch nhiều ngôn ngữ.

**Nguồn đã đọc:** màn 37 (rỗng): cột STT, Mã câu hỏi, Nội dung câu hỏi, Loại câu hỏi, Trạng thái, Thao tác; lọc Loại câu hỏi (4 giá trị), Trạng thái; nút *Nhập dữ liệu*, *Xuất dữ liệu*, *Thêm mới*. **Đã đối chiếu 27/11/2026** (tệp đọc giao diện (ngoài repo), ghi chú [15]): bật công tắc đáp án đúng hiện dòng "Đánh dấu vào đáp án đúng"; *Văn bản tự do* không có danh sách đáp án và không có công tắc; *Thang điểm* chạy 1–10. **Form Thêm** (hộp): Mã câu hỏi\*, Hướng dẫn chấm điểm (chi tiết, ≤ 1.000), khối **Cấu hình câu hỏi**: Nội dung câu hỏi\*, Loại câu hỏi\* (*Chọn 1 đáp án*, *Chọn nhiều đáp án*, *Văn bản tự do*, *Thang điểm*), công tắc **Cấu hình đáp án đúng cho câu hỏi** ("Bật chế độ này nếu đây là câu hỏi có đáp án đúng/sai"), **Danh sách đáp án** với *+ Thêm đáp án khác*, nút *Xem trước*, ô *Hoạt động*, nút *Lưu*, *Lưu & Thêm mới*, *Hủy*. Dữ liệu mẫu là minh hoạ.

## 2. User Story

### CQ-US-01 — Xem và tìm câu hỏi

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| CQ-AC-01.1 | Có `Q-001` "Vườn có nhật ký phun thuốc không?" (Chọn 1 đáp án) và `Q-002` "Mô tả tình trạng vệ sinh" (Văn bản tự do) | Mở màn | Bảng Mã, Nội dung, Loại, Trạng thái |
| CQ-AC-01.2 (CH-BR-09) | Như trên | Gõ `phun thuốc` | Chỉ `Q-001` (tìm theo Mã/Nội dung) |
| CQ-AC-01.3 | Như trên | Lọc Loại = `Văn bản tự do` | Chỉ `Q-002` |
| CQ-AC-01.4 (CH-TB-09/10) | — | Chưa có câu hỏi / tìm không khớp | CH-TB-09 / CH-TB-10 |

### CQ-US-02 — Thêm câu hỏi chọn đáp án

> Là cán bộ kiểm soát nội bộ, tôi muốn soạn câu hỏi có đáp án, để chấm tự động.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| CQ-AC-02.1 (⏳ P6-Q02) | Form Thêm | Mã `Q-003`, Nội dung `Vườn có nhật ký phun thuốc không?`, Loại `Chọn 1 đáp án`, hai đáp án `Có`, `Không`, Lưu | CH-TB-01; câu Hoạt động |
| CQ-AC-02.2 (⏳ P6-Q02) | Loại `Chọn 1 đáp án` | Bật *Cấu hình đáp án đúng*, đánh dấu `Có` đúng, Lưu | Lưu; câu có **đúng một** đáp án đúng |
| CQ-AC-02.3 (⏳ P6-Q02) | Bật *Cấu hình đáp án đúng*, loại `Chọn 1 đáp án` | Không đánh dấu hoặc đánh dấu hai đáp án, Lưu | Không lưu; báo cần đúng một đáp án đúng |
| CQ-AC-02.4 (⏳ P6-Q02) | Loại `Chọn nhiều đáp án`, bật đáp án đúng | Đánh dấu hai đáp án đúng, Lưu | Lưu được; cần ≥ 1 đáp án đúng |
| CQ-AC-02.5 (⏳ P6-Q02) | Loại chọn | Chỉ một đáp án, Lưu | Không lưu; cần ≥ 2 đáp án |
| CQ-AC-02.6 (⏳ P6-Q02) | Loại chọn | Thêm đáp án thứ 11 | Không thêm được; tối đa 10 |
| CQ-AC-02.7 | Hai đáp án cùng chữ `Có` | Lưu | Không lưu; báo đáp án trùng |
| CQ-AC-02.8 (CH-TB-04) | Form Thêm | Để trống Mã, Nội dung hoặc đáp án rỗng | Không lưu; CH-TB-04 chỉ ô trống |
| CQ-AC-02.9 | Có đáp án đã nhập | Bấm Xem trước | Hộp xem trước hiện câu như người đánh giá thấy (nội dung, ô chọn); **không** lưu gì |
| CQ-AC-02.10 | Bấm `Lưu & Thêm mới` | — | Lưu câu rồi mở form trống mới |
| CQ-AC-02.11 (CH-TB-12) | Đã có `Q-001` | Thêm `q-001` | CH-TB-12 |

### CQ-US-03 — Thêm câu hỏi văn bản tự do và thang điểm

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| CQ-AC-03.1 (Nguồn; chấm ⏳ P6-Q02) | Loại `Văn bản tự do` | Nhìn form | **Không** có danh sách đáp án và công tắc đáp án đúng; câu không tính điểm |
| CQ-AC-03.2 (Nguồn) | Loại `Thang điểm` | Nhìn form | Không có danh sách đáp án; hiện dòng "Loại câu hỏi Thang điểm sẽ được tính theo thang điểm từ 1 đến 10"; thang điểm từ **1 đến 10** (Nguồn: "Loại câu hỏi Thang điểm sẽ được tính theo thang điểm từ 1 đến 10") |
| CQ-AC-03.3 (⏳ P6-Q02) | Đổi loại từ `Chọn 1 đáp án` (đã có đáp án) sang `Văn bản tự do` | Lưu | Các đáp án bị bỏ (hỏi xác nhận trước) |
| CQ-AC-03.4 | Hướng dẫn chấm điểm dài 1.001 ký tự | Lưu | Không lưu; tối đa 1.000 (Nguồn: bộ đếm 0/1000) |
| CQ-AC-03.5 (⏳ P6-Q19) | Câu `Thang điểm` (điểm tối đa 1) | Người đánh giá chọn 8 | Điểm câu là `0,8` (8 ÷ 10 × 1); chọn 10 là `1`, chọn 1 là `0,1` |

### CQ-US-04 — Sửa, ngừng, xoá câu hỏi

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| CQ-AC-04.1 (⏳ P6-Q05) | Câu chưa nằm trong bộ nào | Sửa nội dung, Lưu | CH-TB-02 |
| CQ-AC-04.2 (⏳ P6-Q05) | Câu nằm trong bộ đã gắn kế hoạch đã chốt | Sửa nội dung, loại, đáp án | Không sửa được các trường đó; chỉ Hoạt động và Hướng dẫn chấm |
| CQ-AC-04.3 (CH-TB-06) | Câu nằm trong một bộ | Xoá | Không xoá; CH-TB-06 nêu bộ |
| CQ-AC-04.4 (⏳ P1-Q10) | Câu Hoạt động | Ngừng hoạt động | Không hiện ở ô chọn khi lập bộ mới; bộ cũ giữ nguyên |

### CQ-US-05 — Nhập và xuất câu hỏi

> Khuôn CH-BR-10 (⏳ P1-Q11); mẫu cột ⏳ P6-Q06.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| CQ-AC-05.1 (⏳ P6-Q06) | Hộp Nhập | Tải tệp mẫu | Dòng tiêu đề: Mã câu hỏi, Nội dung, Loại, Hướng dẫn chấm, Đáp án 1…Đáp án 10, Đáp án đúng |
| CQ-AC-05.2 | Tệp có dòng `Q-010`, `Chọn 1 đáp án`, hai đáp án, Đáp án đúng `1` | Nhập | Thêm; câu bật đáp án đúng, đúng ở đáp án 1 |
| CQ-AC-05.3 | Dòng Loại `Chọn nhiều đáp án`, Đáp án đúng `1;3` | Nhập | Thêm; đáp án 1 và 3 đúng |
| CQ-AC-05.4 | Dòng Loại `Chọn 1 đáp án` chỉ có một đáp án | Nhập | Dòng lỗi (cần ≥ 2 đáp án) |
| CQ-AC-05.5 | Dòng Loại `Lựa chọn lạ` | Nhập | Dòng lỗi nêu loại không hợp lệ |
| CQ-AC-05.6 | Dòng mã trùng `Q-001` | Nhập | Dòng lỗi (CH-BR-10); câu có sẵn không đổi |
| CQ-AC-05.7 | Bảng đang lọc Loại | Xuất dữ liệu | Tệp tiếng Việt theo bộ lọc, cùng cột như tệp mẫu |

## 3. Business Rule

| # | Luật | Vi phạm thì sao | Căn cứ |
| --- | --- | --- | --- |
| CQ-BR-01 | Bốn **loại câu hỏi** cố định: *Chọn 1 đáp án*, *Chọn nhiều đáp án*, *Văn bản tự do*, *Thang điểm* | CH-TB-04 | Nguồn |
| CQ-BR-02 | Loại chọn: ≥ 2 và ≤ 10 đáp án, đáp án không trùng chữ | CQ-TB-01 | ⏳ P6-Q02 |
| CQ-BR-03 | Công tắc **Đáp án đúng** bật: *Chọn 1* có đúng 1, *Chọn nhiều* có ≥ 1 đáp án đúng. Tắt: câu **không chấm điểm** | CQ-TB-01 | Nguồn (công tắc); ⏳ P6-Q02 |
| CQ-BR-04 | *Văn bản tự do* **không chấm**. *Thang điểm* là số nguyên từ **1 đến 10** (Nguồn) và **được chấm**: điểm câu = giá trị chọn ÷ 10 × điểm tối đa của câu (điểm tối đa mặc định **1**) | — | Thang 1–10: Nguồn; chấm Thang điểm: ⏳ P6-Q19 |
| CQ-BR-05 | Câu hỏi đang nằm trong bộ không xoá được; đã dùng trong bộ khoá thì khoá nội dung | CH-TB-06 | ⏳ P6-Q05 |
| CQ-BR-06 | Hướng dẫn chấm ≤ 1.000 ký tự, tuỳ chọn | — | Nguồn (0/1000) |

## 4. Quyền

`nong-nghiep.questions.read` · `create` · `update` · `delete` · `import` · `export`.

## 5. Dữ liệu

Bảng `question`: `code`, `content`, `type` (4 giá trị), `has_correct_answer`, `scoring_guide`, `is_active`. Bảng `question_option`: `question_id`, `sort_order`, `text`, `is_correct`. Cột chung README §6.

## 6. Thông báo riêng

| # | Tình huống | Người dùng cần hiểu điều gì |
| --- | --- | --- |
| CQ-TB-01 | Đáp án sai luật (thiếu/thừa, đáp án đúng sai số, trùng) | Nêu cần bao nhiêu đáp án / đáp án đúng |

## 7. Giả định còn lại

Giả định (⏳) áp cho menu này: P1-Q10, P1-Q11, P6-Q02, P6-Q03, P6-Q05, P6-Q06. Nội dung từng giả định, đề xuất mặc định và lý do: [`../README.md`](../README.md) §7. Quyết định đã chốt: §8.
