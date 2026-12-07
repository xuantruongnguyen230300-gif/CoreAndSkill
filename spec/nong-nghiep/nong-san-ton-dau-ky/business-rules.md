---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Tồn kho nông sản đầu kỳ — luật nghiệp vụ

> 📐 **ĐÍCH ĐẾN — CHƯA THI CÔNG.** Tiền tố mã `NSTK-`. Module `nong-nghiep` (Manager Green, nhánh `projects/manager-green/dev`), Pha 5 (kho nông sản). Luật kho dùng chung: [`../_chung-kho/business-rules.md`](../_chung-kho/business-rules.md). Nhãn `⏳ P?-Qnn` là **giả định đã chọn** theo quyết định người dùng 28/11/2026 (mọi câu còn mở lấy đề xuất mặc định đơn giản nhất): không chặn thi công, xem lại khi thử tay; câu hỏi gốc và phương án khác ở [`../_chung-kho/gia-dinh-pha-3-5.md`](../_chung-kho/gia-dinh-pha-3-5.md). Nhãn **(đọc từ giao diện)** là điều quan sát trực tiếp ở hệ thống nguồn ngày 27/11/2026.

| | |
| --- | --- |
| **Nguồn thấy** | Danh sách `Tồn kho đầu kỳ`: cột Mã kho, Tên kho, Năm tài chính, Trạng thái; lọc từ khoá, Năm tài chính (2022–2027), Trạng thái (`Chưa chốt sổ` / `Đã chốt sổ`); nút `Khai báo` |
| **Khác kho vật tư — MÂU THUẪN NGUỒN** | Nông sản **không** có cột `Loại nghiệp vụ`, `Kỳ chốt`, `Số vật tư`, `Người phụ trách`, không có nút `Chuyển tự động`; bộ lọc loại nhập nông sản **không có** `Chốt sổ năm tài chính` (kho vật tư có, cả nhập lẫn xuất). Chưa rõ kho nông sản có chốt sổ năm hay chỉ khai báo một lần (P5-Q12) |
| **Hộp `Khai báo` đã đọc (27/11/2026)** | Kho Nông Sản*, Năm tài chính*, Loại nghiệp vụ (tự điền), Ngày ghi nhận, Ghi chú ≤500, tệp (pdf, docx, png, jpeg, xlsx, tối đa 50); bảng `Danh sách sản phẩm chi tiết`: Sản phẩm*, Số lô*, Số lượng tồn*, ĐVT; nút `Hủy`, **`Lưu nháp`**, **`Chốt sổ`**. **Không có** cột hạn sử dụng, phân loại, mùa vụ — khớp với công tắc tương ứng đang **tắt** ở cấu hình (các cột có vẻ hiện theo công tắc). Danh sách nông sản **không có** nút `Chuyển tự động` (kết chuyển) |
| **Không thấy** | Cách ai chốt; kết chuyển năm của nông sản |
| **Trạng thái** | Đã chốt hướng 28/11/2026, chưa thi công; mục `⏳` là giả định |

## 1. Bối cảnh và phạm vi

Đưa số tồn nông sản có sẵn vào kho khi bắt đầu dùng hệ thống.

**Có:** khai báo tồn đầu kỳ một kho một năm; xem danh sách; trạng thái `Chưa chốt sổ` / `Đã chốt sổ`.

**KHÔNG:** nhập kho thường · chốt sổ năm kiểu vật tư (⏳ P5-Q12) · giá trị tiền.

## 2. User Story

### NSTK-US-01 — Khai báo tồn đầu kỳ nông sản

> Là thủ kho, tôi muốn nhập số tồn nông sản có sẵn của một kho, để số tồn khớp thực tế ngay từ ngày bắt đầu dùng. ⏳ P3-Q22

AC dùng lại `VTTK-AC-01.2…01.14` (kể cả `VTTK-AC-01.12`, tệp: bộ loại tệp chung KHO-BR-23 — nguồn nông sản từng nhận `xlsx`, nay như vật tư) và `VTTK-AC-01.18` (tên nút: `Lưu nháp`, `Chốt sổ`) với dòng gồm: sản phẩm, số lô, **phân loại sản phẩm** (bắt buộc khi công tắc bật), **mùa vụ** (khi `Theo dõi kho theo mùa vụ` bật), hạn sử dụng (khi `Quản lý hạn sử dụng` bật; bắt buộc hay không ⏳ P5-Q11), số lượng, ĐVT. AC riêng:

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| NSTK-AC-01.1 ⏳ P5-Q02 | Cấu hình bật `Quản lý theo Phân loại sản phẩm` | Thêm dòng tồn không chọn phân loại | Từ chối, đúng ô: **bắt buộc ở tồn đầu kỳ khi công tắc bật** (giả định, cùng nhập/xuất/điều chuyển/kiểm kê) |
| NSTK-AC-01.2 ⏳ P5-Q02 | Công tắc phân loại **tắt** | Thêm dòng | **Không** hiện ô Phân loại |
| NSTK-AC-01.3 | `Quản lý theo lô hàng` **tắt** | Thêm dòng | Không bắt buộc số lô; tồn theo (kho, sản phẩm) ⏳ P3-Q02 (phần "tắt") |
| NSTK-AC-01.3a | `Quản lý theo lô hàng` **bật** | Thêm dòng không có số lô | Từ chối, đúng ô |
| NSTK-AC-01.4 ⏳ P3-Q22 | Kho đã khai báo cho năm 2026 | Khai báo lại | Từ chối VTTK-TB-01 |
| NSTK-AC-01.5 (đọc từ giao diện) | Nông sản | Nhìn danh sách | Không có cột Loại nghiệp vụ/Kỳ chốt/Số vật tư/Người phụ trách (cột: Mã kho, Tên kho, Năm tài chính, Trạng thái); trạng thái `Đã chốt sổ` đặt bằng nút `Chốt sổ` của hộp |

### NSTK-US-02 — Lưu nháp và Chốt sổ

> Là thủ kho nông sản, tôi muốn lưu nháp rồi chốt sổ bản tồn đầu kỳ, như kho vật tư. *(đọc từ giao diện: cùng hai nút)*

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| NSTK-AC-02.1 (đọc từ giao diện) | Hộp `Khai báo` | Nhìn nút | `Hủy`, `Lưu nháp`, `Chốt sổ` |
| NSTK-AC-02.2 | Bản `Chưa chốt sổ` | `Chốt sổ` | `Đã chốt sổ`; hiệu lực lên tồn ⏳ P3-Q22 (như `VTTK-AC-01.4`) |
| NSTK-AC-02.3 | Công tắc phân loại, hạn, mùa vụ **tắt** | Mở hộp | Không có cột phân loại, hạn sử dụng, mùa vụ |
| NSTK-AC-02.4 | Công tắc `Theo dõi kho theo mùa vụ` bật | Mở hộp | Có cột Mùa vụ ⏳ P5-Q03 (nông sản đang tắt nên chưa thấy cột) |
| NSTK-AC-02.5 ⏳ P5-Q12 | Nông sản | Nhìn danh sách | Không có nút `Chuyển tự động` ở nguồn — **kết chuyển năm của nông sản** làm như vật tư (`VTTK-US-02`, KHO-BR-19): sinh phiếu xuất và phiếu nhập `Chốt sổ năm tài chính` cùng giao dịch, tồn không đổi, chạy lại không trùng |

### NSTK-US-03 — Tra danh sách

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| NSTK-AC-03.1 | Lọc Năm = 2026 | Tìm | Chỉ bản năm 2026 |
| NSTK-AC-03.2 | Không khớp | Tìm | CH-TB-10 |
| NSTK-AC-03.3 | Chưa có dữ liệu | Mở | CH-TB-09 |

## 3. Business Rule

Như `VTTK-BR-01…04`, với: `NSTK-BR-01` — dòng có phân loại khi bật cấu hình (đọc từ giao diện); `NSTK-BR-02` — lô và hạn theo công tắc ở `../nong-san-cau-hinh-kho/` (NSCH-US-03).

## 4. Quyền (đề xuất)

`nong-nghiep.produce-opening-stocks.` `read`, `create`, `update`, `delete`, (`close` nếu P5-Q12 có chốt).

## 5. Dữ liệu

Cùng thực thể **Tồn đầu kỳ** với vật tư nếu gộp (P3-Q01), thêm cột phân loại, mùa vụ ở dòng.

## 6. Thông báo

`VTTK-TB-01…04`, `VTTK-TB-05` (tệp), `KHO-TB-01…07`, `KHO-TB-09`.

## 7. Giả định đang dùng và câu hỏi còn mở

P3-Q22, Q23; P5-Q02 (tồn đầu kỳ có nằm trong phạm vi bắt buộc phân loại không), Q11, Q12; P3-Q33, Q34 (bộ loại tệp đính kèm, KHO-BR-23).
