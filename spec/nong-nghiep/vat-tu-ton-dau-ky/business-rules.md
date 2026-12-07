---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Tồn kho vật tư đầu kỳ — luật nghiệp vụ

> 📐 **ĐÍCH ĐẾN — CHƯA THI CÔNG.** Tiền tố mã `VTTK-`. Module `nong-nghiep` (Manager Green, nhánh `projects/manager-green/dev`), Pha 3 (kho vật tư). Luật kho dùng chung: [`../_chung-kho/business-rules.md`](../_chung-kho/business-rules.md). Nhãn `⏳ P?-Qnn` là **giả định đã chọn** theo quyết định người dùng 28/11/2026 (mọi câu còn mở lấy đề xuất mặc định đơn giản nhất): không chặn thi công, xem lại khi thử tay; câu hỏi gốc và phương án khác ở [`../_chung-kho/gia-dinh-pha-3-5.md`](../_chung-kho/gia-dinh-pha-3-5.md). Nhãn **(đọc từ giao diện)** là điều quan sát trực tiếp ở hệ thống nguồn ngày 27/11/2026.

| | |
| --- | --- |
| **Nguồn thấy** | Danh sách: Mã kho, Tên kho NVL, Năm tài chính, Loại nghiệp vụ (`Khai báo lần đầu` / `Chốt sổ năm tài chính`), Kỳ chốt, Số vật tư, Người phụ trách, Trạng thái (`Chưa chốt sổ` / `Đã chốt sổ`); lọc theo Năm tài chính, Loại nghiệp vụ, Trạng thái, Người phụ trách; nút `Chuyển tự động`, `Khai báo`. **Hộp `Khai báo` đã đọc:** Kho nguyên vật liệu*, Năm tài chính*, Loại nghiệp vụ (ô tự điền, không chọn tay), Thời gian khai báo, Ghi chú ≤500, Tệp đính kèm (pdf, docx, png, jpeg, jpg; **tổng** ≤50 MB); bảng dòng: Tên nguyên vật liệu*, Số lô (Batch)*, Số lượng tồn*, Đơn vị tính*, Hạn sử dụng (không `*`); bộ chọn `Danh mục`, `Loại nguyên vật liệu`; nút **`Huỷ`, `Lưu nháp`, `Chốt sổ`**. **Hộp `Chuyển tự động` đã đọc**, đặt tên **"Kết chuyển kho"** |
| **Không thấy** | Dòng dữ liệu thật; điều kiện cụ thể "kho đủ điều kiện"; cột `Kỳ chốt` điền gì |
| **Trạng thái** | Đã chốt hướng 28/11/2026, chưa thi công; mục `⏳` là giả định |

## 1. Bối cảnh và phạm vi

Đưa số tồn vật tư có sẵn vào hệ thống (**khai báo**), xác nhận nó bằng **Chốt sổ**, và cuối năm **kết chuyển** tồn cuối năm cũ thành tồn đầu năm mới.

**Có:** khai báo tồn đầu kỳ cho một kho một năm; lưu nháp; chốt sổ; kết chuyển kho; xem danh sách.

**KHÔNG:** nhập kho thường (`../vat-tu-phieu-nhap/`) · kiểm kê · tồn đầu kỳ nông sản (`../nong-san-ton-dau-ky/`) · giá trị tiền (P3-Q09).

## 2. Từ vựng

| Thuật ngữ | Nghĩa |
| --- | --- |
| Khai báo (lần đầu) | Nhập số tồn có sẵn của một kho; loại nghiệp vụ `Khai báo lần đầu` |
| Lưu nháp / Chốt sổ | Hai nút của hộp Khai báo. `Chưa chốt sổ` = đã lưu nháp; `Đã chốt sổ` = đã chốt (đọc từ giao diện: trạng thái trong bộ lọc, nút trong hộp). Chốt sổ làm tồn có hiệu lực: ⏳ P3-Q22 |
| Kết chuyển kho | Nút `Chuyển tự động`: "hệ thống lấy **Tồn cuối kỳ của năm cũ** để thiết lập thành **Tồn đầu kỳ cho năm mới** đối với các kho đạt đủ điều kiện" (đọc từ giao diện) |
| Kho đủ điều kiện | Kho có tồn đầu kỳ ở trạng thái `Đã chốt sổ` (theo nhãn trong hộp kết chuyển) |
| Loại `Chốt sổ năm tài chính` | Loại nghiệp vụ của bản tồn đầu kỳ do kết chuyển sinh ra ⏳ P3-Q23 (suy luận từ tên) |
| Năm tài chính | Năm tính từ ngày bắt đầu khai ở `../vat-tu-cau-hinh-kho/` (VTCH-US-03) |

## 3. User Story

### VTTK-US-01 — Khai báo tồn đầu kỳ và chốt sổ

> Là thủ kho, tôi muốn nhập số tồn có sẵn của một kho, lưu nháp rồi chốt sổ, để từ ngày bắt đầu dùng hệ thống số tồn khớp thực tế. ⏳ P3-Q22

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| VTTK-AC-01.1 (đọc từ giao diện) | Danh sách | Bấm `Khai báo` | Mở hộp có đủ trường như bảng "Nguồn thấy"; `Loại nghiệp vụ` không gõ/chọn được |
| VTTK-AC-01.2 | Kho A chưa có tồn đầu kỳ năm 2026; hộp Khai báo điền Kho A, năm 2026, dòng Phân NPK, lô L01, tồn 100, ĐVT kg | Bấm `Lưu nháp` | Có một bản ở `Chưa chốt sổ`, `Số vật tư` = 1; tồn kho **chưa** đổi ⏳ P3-Q22 |
| VTTK-AC-01.3 ⏳ P3-Q22 | Bản `Chưa chốt sổ` | Mở lại, sửa số lượng, `Lưu nháp` | Lưu được (nháp sửa được) |
| VTTK-AC-01.4 ⏳ P3-Q22 | Bản `Chưa chốt sổ` | Bấm `Chốt sổ` | `Đã chốt sổ`; tồn L01 Kho A = 100 (có hiệu lực) |
| VTTK-AC-01.5 ⏳ P3-Q22 | Bản `Đã chốt sổ` | Mở | Không Sửa, không Xoá |
| VTTK-AC-01.6 ⏳ P3-Q22 | Kho A đã có bản khai báo lần đầu năm 2026 | Khai báo lần nữa cho Kho A năm 2026 | Từ chối VTTK-TB-01 |
| VTTK-AC-01.7 | Hộp Khai báo không có dòng vật tư | Lưu nháp hoặc Chốt sổ | Từ chối KHO-TB-01 |
| VTTK-AC-01.8 | `Quản lý theo lô hàng` bật; dòng thiếu `Số lô`, hoặc `Số lượng tồn` ≤ 0, hoặc thiếu `Đơn vị tính` | Lưu nháp | Từ chối, đúng ô |
| VTTK-AC-01.9 (đọc từ giao diện) | Dòng không nhập `Hạn sử dụng` | Chốt sổ | Được (cột không đánh `*`); nếu `Quản lý hạn sử dụng` bật mà vẫn bắt buộc hay không: ⏳ P3-Q10 |
| VTTK-AC-01.10 ⏳ P3-Q22 | Kho A đã có phiếu nhập `Đã ghi sổ` | Khai báo lần đầu cho Kho A | **Giả định:** từ chối VTTK-TB-02 |
| VTTK-AC-01.11 | Kho `Ngừng hoạt động` | Chọn kho | Không chọn được (KHO-BR-08) |
| VTTK-AC-01.12 | Đính kèm tệp `.exe`; hoặc một tệp 51 MB; hoặc tệp thứ 11 vào bản đã có 10 tệp | Chọn tệp, bấm `Lưu nháp` | Từ chối VTTK-TB-05 (= KHO-TB-09, KHO-BR-23) nêu tên tệp hoặc giới hạn 10 tệp; bản chưa được lưu |
| VTTK-AC-01.13 | Tài khoản không có `create` | Mở danh sách | Không có nút `Khai báo` |
| VTTK-AC-01.14 | Dòng nhập đã nhập dở | Bấm `Huỷ` | Hỏi bỏ thay đổi (CH-TB-08) |
| VTTK-AC-01.15 ⏳ P3-Q32 | `Theo dõi kho theo mùa vụ` bật | Nhìn bảng dòng | Có cột **Mùa vụ bắt buộc** (KHO-AC-01.4f); tắt thì không có cột |
| VTTK-AC-01.16 ⏳ P3-Q22 | Ô `Năm tài chính` của hộp Khai báo | Mở danh sách | Năm hiện tại, ba năm trước, một năm sau (giả định) |
| VTTK-AC-01.17 ⏳ P3-Q23 | Bản đã `Đã chốt sổ` | Nhìn cột `Kỳ chốt` | Ngày cuối năm tài chính của bản (giả định) |
| VTTK-AC-01.18 | Đính 10 tệp `.pdf`/`.png`/`.docx`, mỗi tệp ≤ 50 MB, tổng trên 50 MB | Bấm `Lưu nháp`, rồi mở lại | Lưu được; mở lại thấy đủ 10 tệp (**không** có trần tổng — KHO-BR-23) |

### VTTK-US-02 — Kết chuyển kho sang năm mới

> Là kế toán kho, tôi muốn kết chuyển tồn cuối năm cũ thành tồn đầu năm mới cho các kho đã chốt sổ, để khỏi khai lại tồn mỗi năm. *(đọc từ giao diện: hộp "Kết chuyển kho")*

Hộp gồm: ô `Từ năm*`, ô `Đến năm*`, khối "Trạng thái dữ liệu" nêu **số kho đủ điều kiện (Đã chốt sổ)** và **số kho chưa đủ điều kiện (Chưa chốt sổ)**, nút `Hủy`, `Xác nhận`.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| VTTK-AC-02.1 (đọc từ giao diện) | Danh sách | Bấm `Chuyển tự động` | Mở hộp `Kết chuyển kho` với mô tả như trên |
| VTTK-AC-02.2 | Chọn Từ năm = 2026, Đến năm = 2027; 3 kho đã chốt sổ 2026, 2 kho chưa | Nhìn khối trạng thái | Hiện `3 kho` đủ điều kiện, `2 kho` chưa đủ điều kiện |
| VTTK-AC-02.3 ⏳ P3-Q23 | Như trên | Bấm `Xác nhận` | 3 kho có bản tồn đầu kỳ 2027 (loại `Chốt sổ năm tài chính`) với số = tồn cuối năm 2026; 2 kho **không** bị đổi gì |
| VTTK-AC-02.4 ⏳ P3-Q23 | Kho A tồn cuối 2026: L01 = 60 | Kết chuyển 2026 → 2027 | Tồn đầu kỳ 2027 của Kho A có L01 = 60 (cùng lô, cùng hạn sử dụng) |
| VTTK-AC-02.5 | Không chọn `Từ năm` hoặc `Đến năm` | `Xác nhận` | Từ chối, báo đúng ô |
| VTTK-AC-02.6 ⏳ P3-Q23 | Chọn `Từ năm` = 2026 | Nhìn `Đến năm` | **Tự điền 2027 (= Từ năm + 1), khoá, không đổi được**; đổi `Từ năm` thì `Đến năm` đổi theo |
| VTTK-AC-02.7 ⏳ P3-Q23 | Kho A đã chốt năm 2026 (đã kết chuyển) | Kết chuyển lại 2026 → 2027 | Không tạo bản trùng, không sinh chứng từ thứ hai; trả kết quả của lần trước, kho A ghi "đã kết chuyển" |
| VTTK-AC-02.11 (KHO-BR-19) | Kho A tồn cuối 2026: L01 = 60 | Kết chuyển 2026 → 2027, `Xác nhận` | **Trong cùng một lần**, hệ thống sinh hai chứng từ loại `Chốt sổ năm tài chính`: một phiếu **xuất** (ngày cuối năm tài chính 2026) và một phiếu **nhập** (ngày đầu năm tài chính 2027), cả hai `Đã ghi sổ`, mã theo cấu hình (`PXK…`, `PNK…`), cùng số lượng; **tồn kho A không đổi** (L01 vẫn 60) |
| VTTK-AC-02.12 | Như trên | Mở hai phiếu chốt sổ | Chỉ xem; **không** Sửa, Xoá, Ghi sổ tay (KHO-TB-03) |
| VTTK-AC-02.13 | Việc sinh phiếu nhập chốt sổ gặp lỗi | `Xác nhận` | **Không** gì được ghi: không phiếu xuất, không đánh dấu chốt, không tồn đầu kỳ 2027; kho A vẫn `chưa chốt năm 2026` |
| VTTK-AC-02.14 | Kho A còn phiếu `Khởi tạo` hoặc `Chờ duyệt kho nhận` ngày thuộc năm 2026 | Kết chuyển | Từ chối VTTK-TB-03 nêu số phiếu còn dở ⏳ P3-Q23 |
| VTTK-AC-02.15 | Chọn 3 kho đủ điều kiện, kho thứ hai gặp lỗi | `Xác nhận` | Kho thứ nhất đã xong **giữ nguyên**; kho thứ hai không đổi; kho thứ ba vẫn được xử lý; kết quả liệt kê từng kho |
| VTTK-AC-02.8 | Không kho nào đủ điều kiện (0 kho) | Bấm `Xác nhận` | **Giả định:** nút không bấm được, hoặc báo VTTK-TB-07 |
| VTTK-AC-02.9 | Tài khoản không có quyền kết chuyển | Mở danh sách | Không có nút `Chuyển tự động` (khoá `carry-forward`, đề xuất tên) |
| VTTK-AC-02.10 | Hai người cùng bấm Xác nhận | — | Chỉ một lần có hiệu lực; người sau thấy VTTK-TB-08 |

### VTTK-US-03 — Tra danh sách tồn đầu kỳ

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| VTTK-AC-03.1 | Có bản năm 2026 và 2025 | Lọc Năm = 2026 | Chỉ bản năm 2026 |
| VTTK-AC-03.2 | Lọc Trạng thái = `Đã chốt sổ` | Tìm | Chỉ bản đã chốt |
| VTTK-AC-03.3 | Lọc Loại nghiệp vụ = `Chốt sổ năm tài chính` | Tìm | Chỉ bản do kết chuyển sinh ra |
| VTTK-AC-03.4 | Không khớp | Tìm | CH-TB-10 |
| VTTK-AC-03.5 | Chưa có bản nào | Mở | CH-TB-09 |

## 4. Business Rule

| # | Luật | Vi phạm | Căn cứ |
| --- | --- | --- | --- |
| VTTK-BR-01 ⏳ P3-Q22 | Mỗi (kho, năm tài chính) có tối đa **một** bản `Khai báo lần đầu` | VTTK-TB-01 | Giả định |
| VTTK-BR-02 | Tồn đầu kỳ có **hai bước**: `Lưu nháp` (sửa được) rồi `Chốt sổ` (có hiệu lực) | — | Đọc từ giao diện (nút, trạng thái); hiệu lực lên tồn là giả định ⏳ P3-Q22 |
| VTTK-BR-03 | Năm tài chính theo ngày bắt đầu ở cấu hình nghiệp vụ; nếu chưa chọn dùng 01/01–31/12 ⏳ P3-Q20 (chỉ phần "chưa chọn") | — | Đọc từ giao diện + giả định |
| VTTK-BR-04 | Mặt hàng trong tồn đầu kỳ lấy từ danh mục vật tư (Pha 1); `Hạn sử dụng` không bắt buộc ở hộp | — | Đọc từ giao diện |
| VTTK-BR-05 | **Kết chuyển** chỉ áp cho kho **đã chốt sổ** của năm nguồn; tạo tồn đầu kỳ năm đích từ **tồn cuối kỳ** của năm nguồn; sinh kèm chứng từ chốt sổ (KHO-BR-19); mỗi kho một giao dịch, một kho hỏng không làm hỏng kho đã xong; chạy lại bỏ qua kho đã chốt | VTTK-TB-07 | Đọc từ giao diện (điều kiện, tồn cuối kỳ); phần còn lại quyết định 28/11 (ADR-0180) |
| VTTK-BR-06 ⏳ P3-Q23 | Chốt sổ của bản tồn đầu kỳ là **một chiều**: không mở lại ở bản đầu | VTTK-TB-03 | Còn chứng từ dở ở năm kết chuyển | Nêu số phiếu `Khởi tạo`, `Chờ duyệt kho nhận` phải xử lý trước |
| VTTK-TB-04 | Giả định |
| VTTK-BR-07 ⏳ P3-Q24 | Chứng từ có ngày thuộc năm đã kết chuyển/chốt thì không Ghi sổ được | KHO-TB-07 | Giả định |

## 5. Quyền (đề xuất)

`nong-nghiep.material-opening-stocks.` `read`, `create` (Khai báo, Lưu nháp), `update`, `delete` (bản chưa chốt), **`close`** (Chốt sổ), **`carry-forward`** (Kết chuyển kho).

## 6. Dữ liệu

| Thực thể | Trường | Ghi chú |
| --- | --- | --- |
| Tồn đầu kỳ (đầu phiếu) | kho, năm tài chính, loại (khai báo lần đầu / chốt sổ năm), thời gian khai báo, kỳ chốt, ghi chú, tệp, người phụ trách, trạng thái | |
| Dòng tồn đầu kỳ | vật tư, lô, hạn sử dụng, đơn vị, số lượng tồn | `Số vật tư` = số dòng |

## 7. Thông báo

| # | Tình huống | Hiểu |
| --- | --- | --- |
| VTTK-TB-01 | Đã có khai báo lần đầu | Kho này năm này đã khai báo |
| VTTK-TB-02 | Kho đã có phát sinh | Không khai báo lần đầu được; gợi ý dùng nhập kho |
| VTTK-TB-04 | Sửa/xoá bản đã chốt sổ | Bản đã chốt, không sửa |
| VTTK-TB-05 | Tệp sai loại / một tệp quá 50 MB / quá 10 tệp | Như KHO-TB-09 |
| VTTK-TB-06 | Khoảng năm kết chuyển sai | Nêu khoảng hợp lệ |
| VTTK-TB-07 | Không có kho đủ điều kiện | Không có kho nào đã chốt sổ năm nguồn |
| VTTK-TB-08 | Kết chuyển đã được người khác thực hiện | Nêu thời điểm |


## 8. Giả định đang dùng và câu hỏi còn mở

P3-Q33, P3-Q34 (bộ loại tệp đính kèm, KHO-BR-23), P3-Q09, P3-Q10, P3-Q22 (một bản/kho/năm; kho đã có phát sinh; hiệu lực lên tồn khi Chốt sổ), P3-Q23 (chốt có khoá năm? mở lại? năm đích; ai kết chuyển), P3-Q24, P3-Q32; P5-Q12. Đã trả lời (đọc giao diện): hai nút Lưu nháp/Chốt sổ, hộp Kết chuyển kho.
