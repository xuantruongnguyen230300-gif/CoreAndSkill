---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Cấu hình kho nguyên vật liệu — luật nghiệp vụ

> 📐 **ĐÍCH ĐẾN — CHƯA THI CÔNG.** Tiền tố mã `VTCH-`. Module `nong-nghiep` (Manager Green, nhánh `projects/manager-green/dev`), Pha 3 (kho vật tư). Luật kho dùng chung: [`../_chung-kho/business-rules.md`](../_chung-kho/business-rules.md). Nhãn `⏳ P?-Qnn` là **giả định đã chọn** theo quyết định người dùng 28/11/2026 (mọi câu còn mở lấy đề xuất mặc định đơn giản nhất): không chặn thi công, xem lại khi thử tay; câu hỏi gốc và phương án khác ở [`../_chung-kho/gia-dinh-pha-3-5.md`](../_chung-kho/gia-dinh-pha-3-5.md). Nhãn **(đọc từ giao diện)** là điều quan sát trực tiếp ở hệ thống nguồn ngày 27/11/2026.

| | |
| --- | --- |
| **Phân loại** | Module `nong-nghiep` |
| **Nguồn thấy** | Màn `Cấu hình kho` (`material-warehouse-config`), 3 tab: `Cấu hình chung`, `Cấu hình sinh mã tự động`, `Cấu hình nghiệp vụ`. **Cả ba tab đã đọc** (27/11/2026) —, `vt-cau-hinh-tab3*.txt` |
| **Giá trị mặc định (quyết định 28/11/2026)** | Đơn vị chưa mở màn cấu hình: **mọi công tắc tắt** (lô, hạn sử dụng, mùa vụ, ba công tắc âm kho); tiền tố `PNK`, `PXK`, `PDCK`, `PKK`; không reset; ba chữ số (KHO-BR-18). Giá trị đang thấy ở hệ thống nguồn (theo mùa vụ, lô, hạn bật) chỉ là tham khảo |
| **Trạng thái** | Đã chốt hướng 28/11/2026, chưa thi công; mục `⏳` là giả định |

## 1. Bối cảnh và phạm vi

Trước khi dùng kho, đơn vị khai **kiểu kho** (kho công ty, kho nhóm sản xuất, kho nông hộ; vật lý hay ảo), **cách sinh mã** và **các công tắc nghiệp vụ kho**. Các công tắc nghiệp vụ quyết định kho theo dõi những chiều nào (lô, hạn sử dụng, mùa vụ, âm tồn).

**Có:** chọn kiểu kho từng cấp; cấu hình sinh mã kho và mã phiếu; cấu hình nghiệp vụ (ngày bắt đầu năm tài chính, âm tồn, theo mùa vụ, theo lô, hạn sử dụng).

**KHÔNG:** thêm kho cụ thể (`../vat-tu-kho/`) · cấu hình kho nông sản (`../nong-san-cau-hinh-kho/` — **bộ cấu hình độc lập, công tắc giống nhưng giá trị hiện có khác**; gộp/tách: P3-Q01) · phân quyền.

## 2. Từ vựng

| Thuật ngữ | Nghĩa (chữ của nguồn) |
| --- | --- |
| Kho công ty | Kho trung tâm, quản lý toàn bộ vật tư và nông sản; chọn `Kho vật lý` hoặc `Kho ảo` |
| Kho nhóm sản xuất | Kho của từng nhóm sản xuất thuộc doanh nghiệp liên kết; chỉ hiện lựa chọn `Kho ảo` |
| Kho nông hộ | Kho của nông hộ thành viên; chỉ hiện `Kho ảo` |
| Kho vật lý / Kho ảo | Như `_chung-kho` mục 2 |
| DNLK | Doanh nghiệp liên kết (chữ của nguồn) |
| Âm tồn kho | Xuất khi tồn không đủ |

## 3. User Story

### VTCH-US-01 — Chọn kiểu kho

> Là quản trị kho, tôi muốn khai kho công ty là kho vật lý hay kho ảo và các cấp kho còn lại, để hệ thống cho thêm đúng loại kho. ⏳ P3-Q18

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| VTCH-AC-01.1 (đọc từ giao diện) | Mở màn | Nhìn tab đầu | Có 3 khối `Kho công ty`, `Kho nhóm sản xuất`, `Kho nông hộ` kèm câu mô tả và ô giải thích kho vật lý/kho ảo |
| VTCH-AC-01.2 ⏳ P3-Q18 | Chọn `Kho công ty` = `Kho vật lý` | Bấm `Tiếp theo` | (chỉ chuyển tab, **không** lưu) Sang tab `Cấu hình sinh mã tự động`; lựa chọn giữ khi quay lại |
| VTCH-AC-01.3 (đọc từ giao diện) | Khối `Kho nhóm sản xuất`, `Kho nông hộ` | Nhìn lựa chọn | Chỉ có `Kho ảo` (nông hộ không đổi được) |
| VTCH-AC-01.4 ⏳ P3-Q18 | Đơn vị đã có kho và đã có phiếu ghi sổ | Đổi kho công ty sang `Kho ảo` | Từ chối VTCH-TB-01; kiểu kho giữ nguyên |
| VTCH-AC-01.5 | Bấm `Hủy` khi đã đổi lựa chọn | — | Hỏi bỏ thay đổi (CH-TB-08 kiểu); chọn bỏ thì về trạng thái đã lưu |
| VTCH-AC-01.6 | Tài khoản không có `update` của cấu hình | Mở màn | Xem được; không có nút lưu/tiếp |

### VTCH-US-02 — Cấu hình sinh mã tự động

> Là quản trị kho, tôi muốn đặt cách sinh mã kho và mã các loại phiếu, để mã đồng nhất và đọc ra được loại phiếu, tháng, năm. *(đọc từ giao diện 27/11/2026)*

Cấu trúc thấy trên màn:

- **Mục 1 — Mã kho** ("dành cho cấu hình chọn Kho vật lý"): chọn `Cấu hình mã kho tự động` hoặc `Tự khai báo mã kho khi thêm mới`. Khi tự động: **Độ dài tối đa***, **Tiền tố***, **Dấu phân cách*** (`Dấu gạch ngang (-)`, `Dấu gạch chéo (/)`, `Dấu chấm (.)`, `Không sử dụng dấu phân cách`), **Số chữ số*** (1–10), `Xem trước`.
- **Mục 2 — Mã phiếu** ("dành toàn bộ DNLK"): công tắc **Reset số thứ tự mã phiếu** ("reset cấu hình số thứ tự mã phiếu theo cấu hình tùy chọn"). **Tắt:** Độ dài tối đa (số ký tự)*, Dấu phân cách*, Số chữ số* (1–10). **Bật:** thêm **Cấu hình theo*** (`Tháng` hoặc `Năm`), **Dấu phân cách chu kỳ***, **Định dạng năm*** (`yyyy` hoặc `yy`). Dưới là bảng **4 loại phiếu**: `Phiếu nhập kho`, `Phiếu xuất kho`, `Phiếu điều chuyển kho`, `Phiếu kiểm kê` — mỗi loại có `Tên hiển thị`, `Tiền tố*` (mặc định `PNK`, `PXK`, `PDCK`, `PKK`) và `Xem trước`. Ví dụ `Xem trước` khi bật reset theo tháng, định dạng `yyyy`: `PNK112026001` (tiền tố + tháng 11 + năm 2026 + số thứ tự 001); khi tắt: `PNK001`.
- **Không có** loại phiếu cho tồn đầu kỳ, kiểm kê nông sản riêng, hay yêu cầu cấp phát trong bảng 4 loại.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| VTCH-AC-02.1 | Bảng loại phiếu | Nhìn | Đúng 4 dòng như trên, mỗi dòng có tiền tố và `Xem trước` |
| VTCH-AC-02.2 | Gõ tiền tố `PN` cho phiếu nhập | Rời ô | Cột `Xem trước` hiện mẫu mã dùng tiền tố `PN`, theo dấu phân cách, số chữ số, chu kỳ đang chọn |
| VTCH-AC-02.3 | Bật `Reset số thứ tự`, chọn `Tháng`, định dạng `yyyy`, số chữ số 3, không dấu phân cách | Nhìn `Xem trước` ở tháng 11/2026 | `PNK112026001` |
| VTCH-AC-02.4 | Bật `Reset`, chọn `Năm`, định dạng `yy` | Nhìn `Xem trước` | Có phần năm hai chữ số, **không** có phần tháng |
| VTCH-AC-02.5 | Công tắc reset đang bật, chu kỳ `Tháng`; có phiếu nhập cuối tháng 11 mang số 017 | Tạo phiếu nhập đầu tháng 12 | Số thứ tự bắt đầu lại từ 001 (reset đầu chu kỳ) ⏳ P3-Q15 (hành vi reset chỉ suy từ tên công tắc) |
| VTCH-AC-02.6 | Công tắc `Reset` **tắt** | Tạo phiếu sang tháng mới | Số thứ tự **tiếp tục**, không về 001 |
| VTCH-AC-02.7 | Bỏ trống `Tiền tố`, `Dấu phân cách`, hoặc `Số chữ số` | `Lưu` | Từ chối, báo đúng ô ("không được để trống") |
| VTCH-AC-02.8 | Độ dài tối đa nhỏ hơn độ dài mã dự kiến (ví dụ tối đa 5, mã `PNK112026001` dài 12) | `Lưu` | Từ chối VTCH-TB-02 ⏳ P3-Q15 (cách tính độ dài của nguồn chưa rõ) |
| VTCH-AC-02.9 ⏳ P3-Q15 | Hai loại phiếu cùng tiền tố | Lưu | Từ chối VTCH-TB-02 |
| VTCH-AC-02.10 ⏳ P3-Q15 | Đổi tiền tố khi đã có phiếu | Lưu | Phiếu cũ giữ mã; phiếu mới theo tiền tố mới (KHO-AC-03.6) |
| VTCH-AC-02.11 | Chọn `Tự khai báo mã kho khi thêm mới` | Mở form Thêm kho | Ô Mã kho nhập tay được (VTKH) |

### VTCH-US-03 — Cấu hình nghiệp vụ

> Là quản trị kho, tôi muốn bật/tắt các luật nghiệp vụ kho, để hệ thống theo dõi đúng những chiều đơn vị cần (lô, hạn, mùa vụ, âm tồn). *(đọc từ giao diện 27/11/2026)*

Có **bốn mục**, các công tắc như sau (tên đúng chữ của nguồn):

| Mục | Công tắc / ô | Ý nghĩa ghi trên màn |
| --- | --- | --- |
| 1. Ngày bắt đầu năm tài chính | Ô `Ngày bắt đầu` (chọn ngày/tháng) kèm nhãn `Tồn kho đầu kỳ — cho phép cấu hình ngày bắt đầu năm tài chính` | Chọn ngày năm tài chính bắt đầu |
| 2. Quản lý kho | `Cho phép xuất âm tồn kho` | Tắt: **không thể tạo phiếu xuất khi tồn kho không đủ** |
| 3. Quản lý kho theo mùa vụ | `Theo dõi kho theo mùa vụ` | Cho phép theo dõi **nhập, xuất, kiểm kê, tồn kho đầu kỳ** theo từng mùa vụ |
| | `Cho phép xuất âm tồn kho theo mùa vụ` | Tắt: không thể tạo phiếu xuất khi tồn kho không đủ |
| 4. Quản lý lô và hạn sử dụng | `Quản lý theo lô hàng` | Mỗi lần nhập/xuất là một lô riêng, theo dõi nguồn gốc từng lô vật tư, **bắt buộc nhập số lô** |
| | `Quản lý hạn sử dụng vật tư` (+ ô `Cảnh báo vật tư sắp hết hạn (số ngày trước)*`) | Phân bón, thuốc BVTV, giống cây trồng: theo dõi và **cảnh báo hết hạn** |
| | `Cho phép xuất âm tồn kho theo lô (batch)` | Tắt: không thể tạo phiếu xuất khi tồn kho không đủ |

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| VTCH-AC-03.1 | Tab `Cấu hình nghiệp vụ` | Nhìn | Đúng bốn mục và các công tắc ở bảng trên |
| VTCH-AC-03.2 | `Quản lý hạn sử dụng vật tư` tắt | Nhìn | Ô `Cảnh báo … số ngày trước` **ẩn** hoặc không bắt buộc |
| VTCH-AC-03.3 | Bật `Quản lý hạn sử dụng vật tư`, để trống số ngày | `Lưu` | Từ chối, báo đúng ô (ô đánh `*`) |
| VTCH-AC-03.4 | Số ngày cảnh báo là 0, âm hoặc chữ | `Lưu` | Từ chối VTCH-TB-04; chỉ nhận số nguyên dương ⏳ P3-Q10 (khoảng hợp lệ) |
| VTCH-AC-03.5 | `Cho phép xuất âm tồn kho` **tắt** | Lập phiếu xuất vượt tồn | Từ chối (KHO-AC-02.3) ở **cả Lưu lẫn Ghi sổ** |
| VTCH-AC-03.6 | `Cho phép xuất âm tồn kho` **bật** | Lập phiếu xuất vượt tồn rồi Ghi sổ | Được; tồn thành âm — chưa rõ có cảnh báo ⏳ P3-Q04 |
| VTCH-AC-03.7 | `Quản lý theo lô hàng` bật | Lập phiếu nhập | `Số lô` **bắt buộc** (VTNK) |
| VTCH-AC-03.8 | `Theo dõi kho theo mùa vụ` bật | Lập chứng từ | Chiều mùa vụ vào tồn — **vật tư chưa thấy ô chọn mùa vụ ở form nhập, xuất** (P3-Q32) |
| VTCH-AC-03.9a ⏳ P3-Q20 | Đã có chứng từ `Đã ghi sổ` | Đổi `Ngày bắt đầu` năm tài chính | Được (không nằm trong ba công tắc bị khoá); chỉ tác động chứng từ lập về sau, năm đã kết chuyển giữ nguyên |
| VTCH-AC-03.9 | Chọn `Ngày bắt đầu` năm tài chính | Lưu | Năm tài chính tính từ ngày đó ⏳ P3-Q20 (chỉ kho nông sản thấy ví dụ `01/01`) |
| VTCH-AC-03.10 | Loại hàng vật tư đã có chứng từ `Đã ghi sổ` | Đổi công tắc `Quản lý theo lô hàng` hoặc `Theo dõi kho theo mùa vụ` | Từ chối VTCH-TB-01 (công tắc đổi **bộ chiều tồn** bị khoá) |
| VTCH-AC-03.10a | Như trên | Đổi `Cho phép xuất âm tồn kho`, `Quản lý hạn sử dụng` hoặc khuôn số phiếu | Được, bất cứ lúc nào; chỉ tác động việc về sau |
| VTCH-AC-03.12 | Đơn vị chưa từng mở màn cấu hình | Lập phiếu nhập đầu tiên | Dùng mặc định: mọi công tắc tắt; mã phiếu `PNK001` (KHO-BR-18) |
| VTCH-AC-03.11 | Bấm `Hủy` | — | Về trạng thái đã lưu (CH-TB-08 nếu đã đổi) |
| VTCH-AC-03.13 | Đã đổi giá trị ở tab 1 và tab 3 | Bấm `Lưu` | **Một nút `Lưu` chung** lưu cả ba tab cùng lúc; tab nào sai thì không lưu gì và báo lỗi ở đúng tab, đúng ô (giả định đơn giản nhất, nguồn dùng `Tiếp theo` từng bước) |

## 4. Business Rule

| # | Luật | Vi phạm | Căn cứ |
| --- | --- | --- | --- |
| VTCH-BR-01 | Mỗi đơn vị có **một** bộ cấu hình kho vật tư | — | Đọc từ giao diện |
| VTCH-BR-02 ⏳ P3-Q18 | Đã có kho hoặc chứng từ thì **không đổi** kiểu kho đã chọn | VTCH-TB-01 | Giả định |
| VTCH-BR-03 ⏳ P3-Q15 | Tiền tố phiếu **không trùng** giữa các loại phiếu | VTCH-TB-02 | Giả định |
| VTCH-BR-04 | Kho nông hộ chỉ là kho ảo | — | Đọc từ giao diện |
| VTCH-BR-05 | Có **bốn loại phiếu** có mã tự sinh: nhập, xuất, điều chuyển, kiểm kê | — | Đọc từ giao diện |
| VTCH-BR-06 | Cấu hình mã phiếu: tiền tố từng loại, dấu phân cách, số chữ số, độ dài tối đa; nếu bật reset thì thêm chu kỳ (`Tháng`/`Năm`), dấu phân cách chu kỳ, định dạng năm (`yyyy`/`yy`) | VTCH-TB-02 | Đọc từ giao diện |
| VTCH-BR-07 | Bốn công tắc điều khiển chiều theo dõi của tồn: theo lô, hạn sử dụng, mùa vụ; ba công tắc riêng cho phép xuất âm (chung, theo mùa vụ, theo lô). **Tắt = không tạo được phiếu xuất khi tồn không đủ** | KHO-TB-02 | Đọc từ giao diện |
| VTCH-BR-08 | `Quản lý hạn sử dụng vật tư` bật thì **bắt buộc** khai số ngày cảnh báo hết hạn | VTCH-TB-04 | Đọc từ giao diện (dấu `*`) |

## 5. Quyền (đề xuất)

| Hành động | Khoá |
| --- | --- |
| Xem cấu hình | `nong-nghiep.material-warehouse-config.read` |
| Lưu/sửa cấu hình | `nong-nghiep.material-warehouse-config.update` |

## 6. Dữ liệu (mức nghiệp vụ)

| Thực thể | Trường | Bắt buộc | Ghi chú |
| --- | --- | --- | --- |
| Cấu hình kho vật tư | kiểu kho công ty (vật lý/ảo), kiểu kho nhóm SX, kiểu kho nông hộ | Có | nông hộ chỉ ảo |
| Cấu hình mã kho | tự động / tự khai; độ dài tối đa, tiền tố, dấu phân cách, số chữ số | Khi tự động | |
| Cấu hình mã phiếu | reset (bật/tắt), chu kỳ, dấu phân cách chu kỳ, định dạng năm, độ dài tối đa, dấu phân cách, số chữ số | Theo công tắc | |
| Tiền tố từng loại phiếu | tên phiếu, tên hiển thị, tiền tố | Có | 4 loại |
| Công tắc nghiệp vụ | ngày bắt đầu năm tài chính; âm tồn; theo mùa vụ; âm theo mùa vụ; theo lô; hạn sử dụng + số ngày cảnh báo; âm theo lô | | |

## 7. Thông báo

| # | Tình huống | Hiểu |
| --- | --- | --- |
| VTCH-TB-01 | Đổi cấu hình khi đã có dữ liệu | Không đổi được; nêu đang dùng ở đâu |
| VTCH-TB-02 | Trùng tiền tố / mã vượt độ dài tối đa | Nêu loại phiếu và độ dài |
| VTCH-TB-03 | Lưu cấu hình thành công | Đã lưu |
| VTCH-TB-04 | Số ngày cảnh báo không hợp lệ | Phải là số nguyên dương |

## 8. Giả định đang dùng và câu hỏi còn mở

P3-Q01, P3-Q04 (kiểm ở bước nào), P3-Q10 (cảnh báo hiển thị ở đâu, có chặn xuất hàng hết hạn), P3-Q15 (hành vi reset), P3-Q18, P3-Q19 (đổi công tắc khi đã có dữ liệu), P3-Q20, P3-Q32. Đã trả lời (đọc giao diện): nội dung hai tab 2 và 3.
