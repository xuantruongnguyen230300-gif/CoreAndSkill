---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Phiếu xuất kho nông sản — luật nghiệp vụ

> 📐 **ĐÍCH ĐẾN — CHƯA THI CÔNG.** Tiền tố mã `NSXK-`. Module `nong-nghiep` (Manager Green, nhánh `projects/manager-green/dev`), Pha 5 (kho nông sản). Luật kho dùng chung: [`../_chung-kho/business-rules.md`](../_chung-kho/business-rules.md). Nhãn `⏳ P?-Qnn` là **giả định đã chọn** theo quyết định người dùng 28/11/2026 (mọi câu còn mở lấy đề xuất mặc định đơn giản nhất): không chặn thi công, xem lại khi thử tay; câu hỏi gốc và phương án khác ở [`../_chung-kho/gia-dinh-pha-3-5.md`](../_chung-kho/gia-dinh-pha-3-5.md). Nhãn **(đọc từ giao diện)** là điều quan sát trực tiếp ở hệ thống nguồn ngày 27/11/2026.

| | |
| --- | --- |
| **Nguồn thấy** | Danh sách: Số phiếu xuất, Loại nghiệp vụ, Kho xuất, SL nông sản, Ngày xuất, Trạng thái (`Khởi tạo` / `Đã ghi sổ`); lọc Loại (`Xuất hủy`, `Xuất sử dụng`, `Xuất trả`, `Xuất khác`, `Xuất thu mua`, `Xuất cho DNLK`, `Xuất điều chuyển`, `Xuất kiểm kê`), Trạng thái, Thời gian. Form: Loại nghiệp vụ* (mặc định `Xuất hủy`; chọn được `Xuất hủy`, `Xuất sử dụng`, `Xuất trả`, `Xuất khác`), Số phiếu xuất* (tự sinh), Kho xuất*, Ngày xuất kho*, Ghi chú ≤500, tệp (≤5; pdf, docx, png, jpg; ≤50 MB); dòng: Tên sản phẩm*, Số lô hàng*, **Tồn khả dụng**, Số lượng xuất*, ĐVT, Phân loại sản phẩm, **Lý do hủy***, Hạn sử dụng; nút `Thêm dòng`, `Hủy`, `Lưu nháp`, `Ghi sổ` |
| **Mâu thuẫn / lạ nguồn** | `Xuất thu mua` và `Xuất cho DNLK` chỉ có ở bộ lọc, không chọn tay được (P5-Q08, P5-Q10). Cột `Lý do hủy*` **luôn hiện và đánh bắt buộc** dù chỉ `Xuất hủy` mới có nghĩa (P5-Q09). **Không có ô đối tượng nhận** (danh sách xuất vật tư có cột này; nông sản không) |
| **Trạng thái** | Đã chốt hướng 28/11/2026, chưa thi công; mục `⏳` là giả định |

## 1. Bối cảnh và phạm vi

Ghi nhận nông sản rời kho: huỷ, sử dụng, trả, xuất khác; các loại xuất thu mua, cho DNLK, điều chuyển, kiểm kê do luồng khác sinh.

**Có:** lập, sửa, xoá phiếu `Khởi tạo`; Ghi sổ; tìm, lọc.

**KHÔNG:** xuất vật tư · bán nông sản cho khách (nguồn **không thấy** chức năng bán hàng đầu ra — P5-Q10) · điều chuyển, kiểm kê.

## 2. Từ vựng

| Thuật ngữ | Nghĩa |
| --- | --- |
| Tồn khả dụng | Số có thể xuất của lô — khác `tồn`? ⏳ P3-Q06 |
| Xuất hủy | Xuất bỏ hàng hư, hết hạn…; kèm lý do |
| Xuất sử dụng | Dùng nội bộ (ví dụ làm mẫu, làm quà) ⏳ P5-Q10 |
| Xuất trả | Trả nhà cung cấp hoặc nông hộ ⏳ P5-Q10 |
| Xuất khác | Mọi trường hợp xuất tạo tay còn lại, kể cả bán ra ngoài (nguồn không có chức năng bán hàng đầu ra) ⏳ P5-Q10 |
| Xuất thu mua, Xuất cho DNLK, Xuất điều chuyển, Xuất kiểm kê | **Không tạo tay**: sinh tự động hoặc theo luồng riêng (thu mua, DNLK ghi nhận xuất ngoài trong cùng đơn vị, điều chuyển, cân bằng kiểm kê) |

## 3. User Story

### NSXK-US-01 — Lập phiếu xuất và ghi sổ

> Là thủ kho nông sản, tôi muốn xuất nông sản theo lô, ghi lý do khi huỷ, để tồn giảm đúng và biết vì sao hàng mất.

Luật trừ tồn: KHO-AC-02.1…02.8. AC riêng:

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| NSXK-AC-01.1 | Form Thêm | Nhìn Loại nghiệp vụ | Mặc định `Xuất hủy`; có 4 lựa chọn tay |
| NSXK-AC-01.2 ⏳ P5-Q09 | Loại `Xuất hủy`, dòng không có Lý do hủy | Lưu nháp | Từ chối, đúng ô |
| NSXK-AC-01.3 ⏳ P5-Q09 | Loại `Xuất sử dụng` | Nhìn dòng | Cột Lý do hủy **ẩn** và không bắt buộc (đề xuất) |
| NSXK-AC-01.4 ⏳ P5-Q09 | Loại `Xuất hủy` có lý do tự do | Ghi sổ | Thành công; lý do hiện ở chi tiết phiếu |
| NSXK-AC-01.5 ⏳ P3-Q06 | Chọn lô | Nhìn `Tồn khả dụng` | Bằng tồn sổ của lô (không giữ chỗ) |
| NSXK-AC-01.6 ⏳ P5-Q02 | Dòng có phân loại `Loại 2` | Chọn lô | Chỉ hiện tồn của phân loại đó |
| NSXK-AC-01.7 | Đính kèm tệp `.exe`; hoặc một tệp 51 MB; hoặc tệp thứ 11 vào phiếu đã có 10 tệp | Chọn tệp, bấm `Lưu nháp` | Từ chối KHO-TB-09 (KHO-BR-23) nêu tên tệp hoặc giới hạn 10 tệp; phiếu chưa được lưu |
| NSXK-AC-01.11 | Đính 10 tệp (`.pdf`, `.png`), mỗi tệp ≤ 50 MB, tổng trên 50 MB | Bấm `Lưu nháp`, rồi mở lại | Lưu được; mở lại thấy đủ 10 tệp (**không** trần tổng) |
| NSXK-AC-01.8 ⏳ P5-Q09 | Phiếu `Xuất hủy` | Ghi sổ | **Giả định** có cần người khác duyệt — đề xuất không |
| NSXK-AC-01.10 ⏳ P5-Q10 | Form Thêm | Mở ô Loại nghiệp vụ | Chỉ `Xuất hủy`, `Xuất sử dụng`, `Xuất trả`, `Xuất khác`; **không** có `Xuất thu mua`, `Xuất cho DNLK`, `Xuất điều chuyển`, `Xuất kiểm kê` |
| NSXK-AC-01.9 | Loại `Xuất điều chuyển`, `Xuất kiểm kê` do hệ thống sinh | Mở | Xem được, không sửa/xoá (KHO-BR-11) |

## 4. Business Rule

| # | Luật | Vi phạm | Căn cứ |
| --- | --- | --- | --- |
| NSXK-BR-01 | Bắt buộc: loại, kho xuất, ngày xuất; dòng: sản phẩm, số lượng; **lô** khi `Quản lý theo lô hàng` bật; **phân loại** khi công tắc phân loại bật. Số phiếu **tự sinh khi Lưu** | CH-TB-04 | Đọc từ giao diện; mặc định tắt: quyết định 28/11 |
| NSXK-BR-02 ⏳ P5-Q09 | `Lý do hủy` bắt buộc chỉ khi loại là `Xuất hủy` | NSXK-TB-01 | Giả định (nguồn đánh `*` ở mọi dòng) |
| NSXK-BR-03 ⏳ P5-Q10 | Loại tạo tay và nghĩa: `Xuất hủy` (hao hụt, hư hỏng — **mỗi dòng có lý do**, phiếu ≥ 1 dòng), `Xuất sử dụng` (dùng nội bộ), `Xuất trả` (trả nhà cung cấp/nông hộ), `Xuất khác` (còn lại). `Xuất thu mua`, `Xuất cho DNLK`, `Xuất điều chuyển`, `Xuất kiểm kê` **không tạo tay** | KHO-TB-03 | Giả định đơn giản nhất 28/11/2026 |
| NSXK-BR-04 | `Xuất cho DNLK` chỉ ghi nhận xuất; DNLK **không** là đơn vị khác trong hệ thống, **không xuyên đơn vị** (KHO-BR-16) | — | Quyết định 28/11/2026 (ADR-0176) |

## 5. Quyền (đề xuất)

`nong-nghiep.produce-issues.` `read`, `create`, `update`, `delete`, **`post`**.

## 6. Dữ liệu

| Thực thể | Trường |
| --- | --- |
| Phiếu xuất nông sản | số phiếu, loại, kho xuất, ngày xuất, ghi chú, tệp, trạng thái |
| Dòng | sản phẩm, lô, số lượng, ĐVT, phân loại, lý do huỷ, hạn |

## 7. Thông báo

| # | Tình huống | Hiểu |
| --- | --- | --- |
| NSXK-TB-01 | Thiếu lý do huỷ | Dòng xuất huỷ phải có lý do |

Chung: `KHO-TB-01…07`.

## 8. Giả định đang dùng và câu hỏi còn mở

P5-Q02, Q08, Q09, Q10; P3-Q03, Q04, Q05, Q06, Q07; P3-Q33, Q34 (bộ loại tệp đính kèm, KHO-BR-23).
