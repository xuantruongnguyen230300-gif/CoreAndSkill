---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Kiểm kê kho nguyên vật liệu — luật nghiệp vụ

> 📐 **ĐÍCH ĐẾN — CHƯA THI CÔNG.** Tiền tố mã `VTKK-`. Module `nong-nghiep` (Manager Green, nhánh `projects/manager-green/dev`), Pha 3 (kho vật tư). Luật kho dùng chung: [`../_chung-kho/business-rules.md`](../_chung-kho/business-rules.md). Nhãn `⏳ P?-Qnn` là **giả định đã chọn** theo quyết định người dùng 28/11/2026 (mọi câu còn mở lấy đề xuất mặc định đơn giản nhất): không chặn thi công, xem lại khi thử tay; câu hỏi gốc và phương án khác ở [`../_chung-kho/gia-dinh-pha-3-5.md`](../_chung-kho/gia-dinh-pha-3-5.md). Nhãn **(đọc từ giao diện)** là điều quan sát trực tiếp ở hệ thống nguồn ngày 27/11/2026.

| | |
| --- | --- |
| **Nguồn thấy** | Danh sách `Danh sách Kiểm kê kho`: Mã kiểm kê, Đợt kiểm kê, Kho kiểm kê, Số mã vật tư, Người tạo phiếu, Trạng thái (`Đang kiểm kê` / `Đã cân bằng`); nút `Khai báo`; lọc Mã kiểm kê, Kho (chọn nhiều), Trạng thái |
| **Hộp `Khai báo` đã đọc (27/11/2026)** | `Khai báo phiếu kiểm kê`: Mã kiểm kê, Kho kiểm kê*, Tên đợt kiểm kê*, Thời gian kiểm kê*, Ghi chú ≤1000, tệp (pdf, docx, png, jpeg; ≤50 MB); khối `Danh sách nguyên vật liệu`: nút `Lấy dữ liệu sổ sách`, ô tìm, bộ lọc `Loại nguyên vật liệu`; cột Tên nguyên vật liệu, Số lô, **Hạn sử dụng**, Đơn vị tính, Tồn sổ sách, Tồn thực tế, Chênh lệch, Lý do; nút **`Huỷ`, `Lưu`, `Chốt sổ`**. Khi chưa chọn kho: "Không tìm thấy nguyên vật liệu nào". (Form kiểm kê **nông sản** chỉ có `Lưu nháp`, không thấy `Chốt sổ` — khác nhau.) |
| **Không thấy** | Điều gì xảy ra khi `Chốt sổ` (có phải "Đã cân bằng" và sinh phiếu nhập/xuất kiểm kê); thao tác trên dòng `Đang kiểm kê` |
| **Trạng thái** | Đã chốt hướng 28/11/2026, chưa thi công; mục `⏳` là giả định |

## 1. Bối cảnh và phạm vi

Đối chiếu số tồn trong sổ với số đếm thực tế ở kho, ghi chênh lệch và đưa sổ về khớp.

**Có:** lập đợt kiểm kê một kho; lấy số sổ sách; nhập tồn thực tế, lý do chênh; cân bằng.

**KHÔNG:** kiểm kê nông sản (`../nong-san-kiem-ke/`) · duyệt nhiều cấp · in biên bản.

## 2. Từ vựng

| Thuật ngữ | Nghĩa |
| --- | --- |
| Đợt kiểm kê | Một lần kiểm kê của một kho |
| Tồn sổ sách | Số tồn hệ thống ghi tại lúc lấy dữ liệu ⏳ P3-Q26 |
| Tồn thực tế | Số người kiểm đếm được |
| Chênh lệch | Tồn thực tế − tồn sổ sách |
| Đang kiểm kê → Đã cân bằng | Hai trạng thái của nguồn; nút `Lưu` cho `Đang kiểm kê`, nút `Chốt sổ` (nhiều khả năng là bước cân bằng — suy từ tên, chưa xác nhận); "cân bằng" làm gì ⏳ P3-Q25 |

## 3. User Story

### VTKK-US-01 — Lập đợt kiểm kê

> Là thủ kho, tôi muốn lấy số sổ sách của kho, nhập số đếm thực tế và lý do chênh, để biết kho thừa thiếu bao nhiêu.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| VTKK-AC-01.1 ⏳ P3-Q26 | Kho A có Phân NPK L01 = 100, L02 = 20 | Chọn Kho A, bấm `Lấy dữ liệu sổ sách` | Bảng có 2 dòng (L01, L02) với Tồn sổ sách 100 và 20; Tồn thực tế **trống** |
| VTKK-AC-01.2 | Nhập Tồn thực tế L01 = 95 | Rời ô | Chênh lệch L01 = **−5** |
| VTKK-AC-01.3 ⏳ P3-Q25 | Có dòng chênh lệch ≠ 0 mà để trống lý do | Lưu | **Giả định** bắt buộc lý do — đề xuất bắt buộc, VTKK-TB-01 |
| VTKK-AC-01.4 | Một dòng chưa nhập Tồn thực tế (cột có `*`) | Lưu | Từ chối, báo đúng dòng |
| VTKK-AC-01.5 | Tồn thực tế âm | Lưu | Từ chối, đúng ô |
| VTKK-AC-01.6 | Chưa chọn kho | Bấm `Lấy dữ liệu sổ sách` | Từ chối VTKK-TB-02 |
| VTKK-AC-01.7 ⏳ P3-Q26 | Kho A đã có đợt `Đang kiểm kê` | Tạo đợt thứ hai cho Kho A | **Giả định:** từ chối VTKK-TB-03 |
| VTKK-AC-01.8 | Lưu thành công (nút `Lưu`) | Xem danh sách | Đợt trạng thái `Đang kiểm kê`; `Số mã vật tư` = số dòng |
| VTKK-AC-01.10 (đọc từ giao diện) | Chưa chọn kho | Nhìn bảng dòng | Báo "Không tìm thấy nguyên vật liệu nào"; `Lấy dữ liệu sổ sách` cần chọn kho trước |
| VTKK-AC-01.11 (đọc từ giao diện) | Đã có dòng sổ sách | Lọc `Loại nguyên vật liệu` hoặc gõ ô tìm | Bảng chỉ hiện dòng khớp |
| VTKK-AC-01.12 (đọc từ giao diện) | Bảng dòng | Nhìn cột | Có cột `Hạn sử dụng` (vật tư theo dõi hạn) |
| VTKK-AC-01.9 | Bấm `Lấy dữ liệu sổ sách` lần hai khi đã nhập tồn thực tế | — | **Giả định** (làm mới sổ sách có xoá số đã nhập?) — P3-Q26 |
| VTKK-AC-01.13 | Đính tệp `.docx` 2 MB và ảnh `.png` 3 MB vào đợt | Bấm `Lưu`, rồi mở lại đợt | Lưu được; mở lại thấy đủ hai tệp (bộ loại tệp chung KHO-BR-23) |
| VTKK-AC-01.14 | Đính tệp `.exe`; hoặc một tệp 51 MB; hoặc tệp thứ 11 vào đợt đã có 10 tệp | Chọn tệp, bấm `Lưu` | Từ chối KHO-TB-09 nêu tên tệp hoặc giới hạn 10 tệp; đợt chưa được lưu |
| VTKK-AC-01.15 | Bảng dòng của đợt | Nhìn thanh công cụ của bảng | Không có nút `Thêm dòng`; dòng chỉ đến từ `Lấy dữ liệu sổ sách` (VTKK-BR-06) |
| VTKK-AC-01.16 | Kho A có tồn Phân NPK L01 = 100, **không có tồn** Phân NPK L02; đợt có một dòng Phân NPK L02 (không do `Lấy dữ liệu sổ sách` đổ vào) | Bấm `Lưu` (ví dụ gọi trực tiếp máy chủ) | Từ chối VTKK-TB-05 báo đúng dòng L02; đợt chưa được lưu |
| VTKK-AC-01.17 | Đợt `Đang kiểm kê` đã lưu có dòng Phân NPK L02 (sổ lúc lấy = 20); sau đó phiếu xuất ghi sổ làm tồn L02 về 0 | Mở đợt, sửa ghi chú, bấm `Lưu` | Từ chối VTKK-TB-05 báo dòng L02; người dùng bấm `Lấy dữ liệu sổ sách` để lấy lại |
| VTKK-AC-01.18 | Dòng Phân NPK L01 lấy lúc sổ = 100; sau đó phiếu xuất ghi sổ làm tồn L01 = 90 (vẫn khác 0) | Bấm `Lưu` | Lưu được; đến lúc `Cân bằng` thì từ chối VTKK-TB-04 (VTKK-AC-02.3) |

### VTKK-US-02 — Cân bằng kho

> Là thủ kho, tôi muốn chốt kiểm kê để tồn trong hệ thống bằng số thực tế. ⏳ P3-Q25

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| VTKK-AC-02.1 ⏳ P3-Q25 | Đợt `Đang kiểm kê`: L01 chênh −5, L02 chênh +3 | Bấm `Cân bằng` (tên nút của spec màn; tương ứng `Chốt sổ` ở nguồn) | Trạng thái `Đã cân bằng`; hệ thống sinh `Xuất kiểm kê` 5 cho L01 và `Nhập kiểm kê` 3 cho L02, đã ghi sổ; tồn L01 = 95, L02 = 23 |
| VTKK-AC-02.2 ⏳ P3-Q25 | Đợt không có dòng chênh | Cân bằng | `Đã cân bằng`; không sinh phiếu |
| VTKK-AC-02.3 ⏳ P3-Q26 | Giữa lúc lấy sổ sách và lúc cân bằng có phiếu nhập/ xuất khác của Kho A | Cân bằng | **Giả định** — đề xuất: tính chênh trên số sổ sách **lúc lấy**; nếu tồn lúc cân bằng đã khác, từ chối VTKK-TB-04 |
| VTKK-AC-02.4 ⏳ P3-Q25 | Đợt `Đã cân bằng` | Mở | Không sửa; xem được phiếu kiểm kê sinh ra |
| VTKK-AC-02.5 | Đợt `Đã cân bằng` | Xoá | Từ chối (KHO-BR-05) |
| VTKK-AC-02.6 | Tài khoản có `update` nhưng không có `post` | Mở đợt | Không có nút cân bằng ⏳ P3-Q16 |

### VTKK-US-03 — Tìm đợt kiểm kê

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| VTKK-AC-03.1 | Lọc Kho = A hoặc B (chọn nhiều) | Tìm | Đợt của A và B |
| VTKK-AC-03.2 | Không khớp | Tìm | CH-TB-10 |

## 4. Business Rule

| # | Luật | Vi phạm | Căn cứ |
| --- | --- | --- | --- |
| VTKK-BR-01 | Chênh lệch = tồn thực tế − tồn sổ sách | — | Nguồn (cột) |
| VTKK-BR-02 ⏳ P3-Q25 | Cân bằng sinh chứng từ `Nhập kiểm kê`/`Xuất kiểm kê` (do hệ thống, không sửa tay) | — | Nguồn có hai loại nghiệp vụ đó; cách sinh là giả định |
| VTKK-BR-03 ⏳ P3-Q25 | Chênh lệch ≠ 0 bắt buộc lý do | VTKK-TB-01 | Giả định |
| VTKK-BR-04 ⏳ P3-Q26 | Một kho một đợt `Đang kiểm kê` tại một lúc | VTKK-TB-03 | Giả định |
| VTKK-BR-05 | Kho `Ngừng hoạt động` không lập đợt mới | — | KHO-BR-08 |
| VTKK-BR-06 | **Không thêm dòng ngoài sổ**: mỗi dòng của đợt phải khớp một dòng tồn **hiện hành khác 0** của kho đợt kiểm kê, theo đúng chiều mà `Lấy dữ liệu sổ sách` trả (mặt hàng, lô, mùa vụ). Dòng không khớp bị từ chối lúc `Lưu`, kể cả dòng đã lưu từ trước mà tồn về 0 trong lúc chờ | VTKK-TB-05 | Người dùng 02/12/2026 |

## 5. Quyền (đề xuất)

`nong-nghiep.material-stocktakes.` `read`, `create`, `update`, `delete` (đợt chưa cân bằng), **`post`** (cân bằng).

## 6. Dữ liệu

| Thực thể | Trường |
| --- | --- |
| Đợt kiểm kê | mã, tên đợt, kho, thời gian, ghi chú, tệp, người tạo, trạng thái |
| Dòng | vật tư, lô, đơn vị, tồn sổ sách, tồn thực tế, chênh lệch, lý do |

## 7. Thông báo

| # | Tình huống | Hiểu |
| --- | --- | --- |
| VTKK-TB-01 | Thiếu lý do chênh lệch | Dòng nào chênh phải có lý do |
| VTKK-TB-02 | Chưa chọn kho | Chọn kho trước |
| VTKK-TB-03 | Kho đang có đợt kiểm kê dở | Nêu mã đợt |
| VTKK-TB-04 | Tồn sổ đã đổi từ lúc lấy | Lấy lại sổ sách |
| VTKK-TB-05 | Dòng không có trong sổ sách của kho | Nêu dòng; lấy lại sổ sách |

## 8. Giả định đang dùng và câu hỏi còn mở

P3-Q16, Q25, Q26 (và Q12 về hai loại nhập/xuất kiểm kê); P3-Q33, Q34 (bộ loại tệp đính kèm, KHO-BR-23).
