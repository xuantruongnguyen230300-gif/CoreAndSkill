---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Phiếu thu mua — luật nghiệp vụ

> 📐 **ĐÍCH ĐẾN — CHƯA THI CÔNG.** Tiền tố mã `PTM-`. Module `nong-nghiep` (Manager Green, nhánh `projects/manager-green/dev`), Pha 4 (thu mua và thu hoạch). Luật kho dùng chung: [`../_chung-kho/business-rules.md`](../_chung-kho/business-rules.md). Nhãn `⏳ P?-Qnn` là **giả định đã chọn** theo quyết định người dùng 28/11/2026 (mọi câu còn mở lấy đề xuất mặc định đơn giản nhất): không chặn thi công, xem lại khi thử tay; câu hỏi gốc và phương án khác ở [`../_chung-kho/gia-dinh-pha-3-5.md`](../_chung-kho/gia-dinh-pha-3-5.md). Nhãn `⏳ P4-Q23` là **giả định theo khuyến nghị của phiên chính theo uỷ quyền người dùng, 2026-12-07 — người dùng CHƯA xác nhận** (người dùng đã uỷ "mọi vấn đề theo khuyến nghị của phiên chính" ngày 2026-12-06; danh sách điểm đã ghi ở [`../README.md`](../README.md) §7.6). Nhãn **(đọc từ giao diện)** là điều quan sát trực tiếp ở hệ thống nguồn ngày 27/11/2026.

| | |
| --- | --- |
| **Nguồn thấy** | Danh sách: Tên phiếu, Mã phiếu, Sản phẩm, Nhóm SX, Mùa vụ, Kế hoạch thu mua, Đợt thu mua, Lần thu hoạch, Nông hộ, Tổng tiền thanh toán, Ngày thu mua, Ngày hoàn thành, Trạng thái; hai nút đếm `Thu mua theo kế hoạch (0)`, `Thu mua khác (0)`; lọc Mùa vụ, Kế hoạch thu mua, Đợt, Lần thu hoạch, Trạng thái, Ngày thu mua, Ngày hoàn thành. Form trang riêng `Thêm mới phiếu thu mua`: **Thông tin chung** (Mã phiếu* — ô xám, Tên phiếu*, Nhóm SX*, Mùa vụ*, Nông hộ*, Kế hoạch thu mua — ô xám "hiển thị theo mùa vụ đã chọn", Đợt thu mua*, Lần thu hoạch*, Ghi chú ≤3000); **Thông tin sản phẩm** (Đơn vị tính, Số lượng*, Giá thu mua (VND)*, Tổng tiền (VND) — ô xám tự tính, **Số tiền còn nợ (VND)*** — ô nhập, Hạn sử dụng*, `Kiểm tra chất lượng sản phẩm`, `Thêm sản phẩm phụ`); **Thông tin bên mua và bên bán** (bên bán: Mã nông hộ, Tên nông hộ, SĐT, Email, Địa chỉ; bên mua; tệp jpg/jpeg/png/pdf ≤50 MB); nút `Hủy`, `Lưu nháp`, `Hoàn thành` |
| **Đã bấm thử (27/11/2026)** | Hai nút ở danh sách là **hai chế độ xem** có số đếm: `Thu mua theo kế hoạch (n)` — cột Kế hoạch thu mua, Đợt thu mua, Lần thu hoạch, Nông hộ…; `Thu mua khác (n)` — cột Lần thu hoạch, Nông hộ, **Vườn ao chuồng** (bản đầu chỉ Trồng trọt: chỉ vườn), **không** có Kế hoạch, Đợt. Nút `Thêm mới` riêng, dẫn tới form dùng chung. Khối `Kiểm tra chất lượng sản phẩm` mở một hộp có **`Tỉ lệ đạt yêu cầu (%)*`** và nút `Hủy`, `Lưu`. `Thêm sản phẩm phụ` thêm một dòng **`Sản phẩm phụ*`** (ô chọn `Chọn sản phẩm phụ`; các ô khác chưa hiện khi chưa chọn). Khối `Bên mua` trống khi chưa chọn nhóm SX/nông hộ |
| **Mâu thuẫn / lạ nguồn** | `Kế hoạch thu mua` **không bắt buộc** nhưng `Đợt thu mua`* và `Lần thu hoạch`* **bắt buộc** (P4-Q12). `Số tiền còn nợ` là **ô nhập tay bắt buộc**, không có ô "đã thanh toán" (P4-Q10). Form **không có ô kho nhận** (P4-Q09). Tên menu "Phiếu thu mua" mà trạng thái hiển thị chỉ biết `Lưu nháp` → `Hoàn thành` (chưa thấy nhãn trạng thái lọc — lọc "Trạng thái phiếu thu mua" chỉ có `Tất cả`) |
| **Trạng thái** | Đã chốt hướng 28/11/2026, chưa thi công; mục `⏳` là giả định |

## 1. Bối cảnh và phạm vi

Đơn vị mua sản phẩm từ nông hộ sau thu hoạch: ghi số lượng, giá, tổng tiền, phần còn nợ nông hộ, kiểm tra chất lượng, sản phẩm phụ.

**Có:** lập phiếu nháp; hoàn thành phiếu; tìm, lọc; hai kiểu: **theo kế hoạch** và **khác**.

**KHÔNG:** nhập kho (`../nong-san-phieu-nhap/`, P4-Q09) · trả nợ nông hộ (P4-Q11 — chưa quyết có nằm trong bản đầu) · kế hoạch, thu hoạch · phiếu yêu cầu bán hàng (`../yeu-cau-ban-hang/`).

## 2. Từ vựng

| Thuật ngữ | Nghĩa |
| --- | --- |
| Thu mua theo kế hoạch / Thu mua khác | Hai nút của nguồn; khác nhau ở đâu ⏳ P4-Q12 |
| Bên bán / Bên mua | Nông hộ / đơn vị mua (tự điền ⏳ P4-Q16) |
| Tổng tiền | Số lượng × giá thu mua (+ sản phẩm phụ ⏳ P4-Q15) |
| Số tiền còn nợ | Phần chưa trả nông hộ ⏳ P4-Q10 |
| Sản phẩm phụ | Sản phẩm thu thêm ngoài sản phẩm chính ⏳ P4-Q15 |

## 3. User Story

### PTM-US-01 — Lập và hoàn thành phiếu thu mua

> Là cán bộ thu mua, tôi muốn ghi lại lần mua sản phẩm từ nông hộ với số lượng, giá và số còn nợ rồi hoàn thành, để có chứng từ thanh toán và công nợ rõ ràng.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| PTM-AC-01.1 | Form Thêm | Chọn Nhóm SX N1 | Ô Mùa vụ, Nông hộ chỉ hiện của N1 |
| PTM-AC-01.2 ⏳ P4-Q12 | Chọn Mùa vụ M1 | Nhìn ô Kế hoạch thu mua | Tự hiện kế hoạch của M1 (xám, không chọn được); bên dưới chọn **Đợt thu mua** thuộc kế hoạch đó |
| PTM-AC-01.3 | Chọn Nông hộ H1 | Nhìn khối Bên bán | Tự hiện Mã, Tên, SĐT, Email, Địa chỉ của H1, không sửa |
| PTM-AC-01.4 | Số lượng 120, Giá 8.500 | Nhìn Tổng tiền | **1.020.000** (tự tính, không gõ được) |
| PTM-AC-01.5 | Số lượng 0 hoặc âm | `Lưu nháp` | Từ chối, đúng ô |
| PTM-AC-01.6 ⏳ P4-Q10 | Tổng 1.020.000, còn nợ nhập 1.500.000 (lớn hơn tổng) | `Hoàn thành` | Từ chối PTM-TB-01 |
| PTM-AC-01.7 ⏳ P4-Q10 | Tổng 1.020.000, còn nợ 0 | `Hoàn thành` | Hoàn thành; coi như đã trả đủ |
| PTM-AC-01.8 ⏳ P4-Q10 | Tổng 1.020.000, còn nợ 420.000 | `Hoàn thành` | Hoàn thành; **đã trả** = tổng − còn nợ = 600.000 (hiện ở trang xem cho cán bộ và nông hộ); công nợ nông hộ H1 +420.000 |
| PTM-AC-01.16 ⏳ P4-Q12 | Form Thêm | Nhìn đầu form | **Một form cho hai hình thức** `Theo kế hoạch` / `Khác` (chọn sẵn theo chế độ đang xem); hình thức `Khác` **ẩn** Kế hoạch, Đợt |
| PTM-AC-01.17 ⏳ P4-Q12 | Hình thức `Khác`, không chọn Vườn | `Hoàn thành` | Được (**Vườn không bắt buộc** ở hình thức `Khác`); `Lần thu hoạch` vẫn bắt buộc ở cả hai hình thức |
| PTM-AC-01.18 | Số lượng 12,5 kg, giá 8.500 | Nhìn Tổng tiền | 106.250 |
| PTM-AC-01.19 | Số lượng 10,333 kg, giá 8.500 (= 87.830,5) | Nhìn Tổng tiền, Lưu | **87.831**: **máy chủ** làm tròn đến đồng, nửa lên; số lưu là số máy chủ tính |
| PTM-AC-01.20 | Phiếu đã `Lưu nháp` | Nhìn nút | `Lưu nháp` và `Hoàn thành` là **hai lệnh riêng** (KHO-BR-20); hoàn thành không tự lưu thay đổi chưa lưu |
| PTM-AC-01.9 | Thiếu Hạn sử dụng hoặc Giá (để **trống**; giá `0` **không** phải thiếu — PTM-BR-16) | `Hoàn thành` | Từ chối, đúng ô |
| PTM-AC-01.10 | Thiếu ô bắt buộc | `Lưu nháp` | **Giả định** nháp có kiểm đủ ô không — đề xuất kiểm (như KHO-BR-01) |
| PTM-AC-01.11 ⏳ P4-Q13 | Phiếu `Hoàn thành` | Mở | Không Sửa, Xoá |
| PTM-AC-01.12 | Phiếu nháp | Xoá và xác nhận | Xoá được; CH-TB-03 |
| PTM-AC-01.13 | Hai người cùng bấm `Hoàn thành` | — | Chỉ một lần có hiệu lực; người sau thấy PTM-TB-03 |
| PTM-AC-01.14 | Bấm `Hủy` khi nhập dở | — | CH-TB-08 |
| PTM-AC-01.15 ⏳ P4-Q13 | Kế hoạch chọn đã `Hoàn thành` | Chọn kế hoạch | Không chọn được (chỉ kế hoạch `Đang tiến hành`) |
| PTM-AC-01.21 | Đính ảnh `.jpg` 3 MB và tệp `.pdf` 45 MB vào phiếu `Lưu nháp` | Bấm `Lưu nháp`, rồi mở lại | Lưu được; mở lại thấy đủ hai tệp (bộ loại tệp chung KHO-BR-23) |
| PTM-AC-01.22 | Đính tệp `.exe`; hoặc một tệp 51 MB; hoặc tệp thứ 11 vào phiếu đã có 10 tệp | Chọn tệp, bấm `Lưu nháp` | Từ chối KHO-TB-09 nêu tên tệp hoặc giới hạn 10 tệp; phiếu chưa được lưu |
| PTM-AC-01.23 ⏳ P4-Q23 | Số lượng 120, **Giá thu mua `0`** (hàng tặng/khuyến mãi), còn nợ 0 | Nhìn Tổng tiền, bấm `Hoàn thành` | Tổng tiền **0**; hoàn thành được (giá `0` hợp lệ; còn nợ chỉ có thể là 0 vì `0 ≤ còn nợ ≤ tổng` — PTM-BR-04) |
| PTM-AC-01.24 ⏳ P4-Q21, P4-Q23 | Kế hoạch **đã chốt trước 04/12/2026** có "Đợt 2" đơn giá `0` (giữ nguyên trạng thái, không mở lại — P4-Q21) | Lập phiếu `theo kế hoạch`, chọn kế hoạch đó và "Đợt 2"; rồi sửa Giá thu mua thành 8.500 | Ô Giá thu mua **điền sẵn `0`**; sửa được; Tổng tiền tính lại theo 8.500 × số lượng |
| PTM-AC-01.25 (ADR-0183) | Phiếu `Lưu nháp` có hai tệp đính kèm (`.jpg` và `.pdf`) | Xoá phiếu và xác nhận; sau đó người dùng bất kỳ — kể cả quản trị — thử mở/tải một trong hai tệp bằng địa chỉ của tệp | Không tải được tệp nào; tệp **không được dọn** khỏi kho tệp (giữ như hiện tại — PTM-BR-17) |

### PTM-US-02 — Kiểm tra chất lượng và sản phẩm phụ

> Là cán bộ thu mua, tôi muốn ghi kết quả kiểm tra chất lượng và các sản phẩm phụ thu kèm, để phiếu phản ánh đúng hàng nhận. ⏳ P4-Q14, P4-Q15

Nguồn chỉ cho thấy tên phần `Kiểm tra chất lượng sản phẩm` và nút `Thêm sản phẩm phụ`; nội dung bên trong **không thấy**.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| PTM-AC-02.1 (đọc từ giao diện) | Phiếu đang lập | Bấm `Kiểm tra chất lượng sản phẩm` | Mở hộp chỉ có ô `Tỉ lệ đạt yêu cầu (%)*` và nút `Hủy`, `Lưu` |
| PTM-AC-02.1a | Hộp kiểm tra chất lượng | Để trống tỉ lệ rồi `Lưu` | Từ chối, đúng ô |
| PTM-AC-02.1b | Hộp kiểm tra chất lượng | Nhập tỉ lệ 120 hoặc −5 hoặc chữ | Từ chối PTM-TB-04; chỉ nhận 0–100 ⏳ P4-Q14 (khoảng hợp lệ, số lẻ) |
| PTM-AC-02.1c ⏳ P4-Q14 | Tỉ lệ đạt 60% | `Hoàn thành` | Được; tỉ lệ chỉ ghi nhận, **không** đổi số lượng/giá/tổng tiền (chưa rõ nguồn có tác động) |
| PTM-AC-02.2 ⏳ P4-Q15 | Bấm `Thêm sản phẩm phụ`, chọn sản phẩm S2, số lượng 5, giá 3.000 | Nhìn Tổng tiền | Tổng = sản phẩm chính + 15.000 |
| PTM-AC-02.3 ⏳ P4-Q15 | Sản phẩm phụ trùng sản phẩm chính | Lưu | Từ chối PTM-TB-02 |
| PTM-AC-02.4 ⏳ P4-Q15 | Sản phẩm phụ số lượng ≤ 0 | Lưu | Từ chối, đúng dòng |

### PTM-US-03 — Tìm và lọc phiếu

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| PTM-AC-03.1 | Lọc Đợt thu mua = Đợt 1 | Tìm | Chỉ phiếu thuộc đợt đó |
| PTM-AC-03.2 | Lọc Ngày hoàn thành từ–đến | Tìm | Chỉ phiếu `Hoàn thành` trong khoảng (nháp không có ngày hoàn thành nên **không** hiện) |
| PTM-AC-03.3 | Gõ tên nông hộ ở ô tìm (nguồn: tìm theo mã/tên phiếu, sản phẩm, nhóm SX, nông hộ) | Tìm | Phiếu của nông hộ khớp |
| PTM-AC-03.4 | Không khớp | Tìm | CH-TB-10 |
| PTM-AC-03.5 (đọc từ giao diện) | Nút `Thu mua theo kế hoạch (n)` | Nhìn | n = số phiếu thuộc loại đó; bấm để chuyển chế độ xem |
| PTM-AC-03.6 (đọc từ giao diện) | Chế độ `Thu mua khác` | Nhìn bảng | Có cột `Vườn ao chuồng`, **không** có `Kế hoạch thu mua`, `Đợt thu mua` |

### PTM-US-04 — Nông hộ xem phiếu thu mua của mình

> Là nông hộ, tôi muốn xem các phiếu thu mua đơn vị đã lập cho tôi (số lượng, giá, tổng tiền, còn nợ), để đối chiếu tiền bán sản phẩm. *(người dùng chốt 28/11/2026; xem và tải tệp đính kèm của phiếu: người dùng chốt 04/12/2026)*

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| PTM-AC-04.1 ⏳ P4-Q17 | Phiếu `Hoàn thành` của H1 và của H2 | H1 mở danh sách | Chỉ thấy phiếu của H1 |
| PTM-AC-04.2 | H1 mở phiếu của H1 | Nhìn chi tiết | Thấy số lượng, giá, **tổng tiền**, **số tiền còn nợ**, ngày thu mua; **không** có Sửa, Xoá, Hoàn thành |
| PTM-AC-04.3 | Phiếu `Lưu nháp` của H1 | H1 mở danh sách | **Không** thấy phiếu nháp (chỉ phiếu `Hoàn thành`) ⏳ P4-Q13 |
| PTM-AC-04.4 | Phiếu của H2 | H1 mở địa chỉ chi tiết | Như bản ghi không tồn tại (KHO-BR-15) |
| PTM-AC-04.5 | Tài khoản Nông hộ | Nhìn thanh công cụ | Không có Thêm mới |
| PTM-AC-04.6 | Phiếu `Hoàn thành` của H1 có hai tệp đính kèm (một `.jpg`, một `.pdf`) | H1 mở phiếu, mở từng tệp rồi tải về | Thấy đủ hai tệp; mở xem và tải về được cả hai (PTM-BR-15) |
| PTM-AC-04.7 | Như PTM-AC-04.6 | H1 tìm cách thêm, xoá hoặc thay tệp của phiếu | **Không** có thao tác thêm, xoá, thay tệp; danh sách tệp của phiếu giữ nguyên hai tệp (PTM-BR-15) |
| PTM-AC-04.8 | Phiếu `Hoàn thành` của H2 có tệp đính kèm | H1 gõ địa chỉ tải tệp đó | Như bản ghi không tồn tại; không tải được (KHO-BR-15, PTM-BR-15) |

## 4. Business Rule

| # | Luật | Vi phạm | Căn cứ |
| --- | --- | --- | --- |
| PTM-BR-01 | Bắt buộc: tên phiếu, nhóm SX, mùa vụ, nông hộ, đợt, lần thu hoạch, số lượng, giá, hạn sử dụng, còn nợ | CH-TB-04 | Nguồn (`*`); riêng đợt/lần — P4-Q12 |
| PTM-BR-02 | **Tổng tiền = số lượng × giá thu mua**, hệ thống tính | — | Nguồn ("hệ thống hiển thị tổng tiền theo số lượng và giá thu mua") |
| PTM-BR-03 | Tiền: đồng VN, số nguyên, **không âm** (kiểu CH-BR-01 của dự án mẫu `trung-tam-day-them`, spec đã gỡ khỏi cây — bản cuối ở `ea5f502:spec/trung-tam-day-them/README.md`; luật tương ứng của spec này: CH-BR-11 ở README); `0` là hợp lệ (xem PTM-BR-16) | PTM-TB-01, CH-TB-07 | Theo mẫu dự án mẫu — cần xác nhận P4-Q10; giữ nguyên "không âm" (khuyến nghị phiên chính theo uỷ quyền người dùng, 2026-12-07) |
| PTM-BR-04 ⏳ P4-Q10 | `0 ≤ còn nợ ≤ tổng tiền` | PTM-TB-01 | Giả định |
| PTM-BR-05 ⏳ P4-Q03, P4-Q23 | Giá thu mua điền sẵn bằng đơn giá kế hoạch của đợt, **sửa được**, không chặn lệch. Đợt của kế hoạch đã chốt trước 04/12/2026 có đơn giá `0` (P4-Q21) thì **điền sẵn `0`**, người dùng sửa được | — | Giả định; phần đợt giá `0`: khuyến nghị phiên chính theo uỷ quyền người dùng, 2026-12-07 (người dùng chưa xác nhận) |
| PTM-BR-06 ⏳ P4-Q13 | Phiếu `Hoàn thành` không sửa, không xoá; phiếu nháp sửa, xoá được | KHO-TB-03 kiểu | Giả định |
| PTM-BR-07 ⏳ P4-Q16 | Mã phiếu **tự sinh khi Lưu lần đầu** theo khuôn mặc định `PTM-<năm bốn chữ số>-<số thứ tự bốn chữ số>`, reset theo năm, không gõ; **bên mua** hiện tên nhóm sản xuất của phiếu, không sửa | KHO-TB-05 | Giả định đơn giản nhất (khuôn: ADR-0180 bảng chuyển tiếp) |
| PTM-BR-08 | Nông hộ thuộc nhóm SX đã chọn | — | Nguồn (chọn nhóm trước) |
| PTM-BR-12 ⏳ P4-Q15 | **Sản phẩm phụ**: sản phẩm (danh mục, khác sản phẩm chính), số lượng > 0, giá ≥ 0; thành tiền cộng vào tổng tiền | PTM-TB-02 | Giả định đơn giản nhất |
| PTM-BR-13 ⏳ P4-Q14 | **Tỉ lệ đạt yêu cầu** là số 0–100, tối đa 2 chữ số thập phân; chỉ ghi nhận, không đổi số lượng, giá, tổng tiền, không chặn Hoàn thành | PTM-TB-04 | Giả định đơn giản nhất |
| PTM-BR-14 | **Đã trả** = tổng tiền − còn nợ, hiện ở trang xem; làm tròn tiền do **máy chủ** (đến đồng, nửa lên) | — | Giả định đơn giản nhất 28/11/2026 |
| PTM-BR-09 | Phiếu `theo kế hoạch` có Kế hoạch thu mua, Đợt thu mua, Lần thu hoạch; phiếu `khác` **không** có kế hoạch, đợt, nhưng có Lần thu hoạch và Vườn ao chuồng (phần "bắt buộc" của ô trong form `khác`: ⏳ P4-Q12) | — | Đọc từ giao diện (cột hai chế độ) |
| PTM-BR-11 ⏳ P4-Q17 | Tài khoản Nông hộ **chỉ đọc** phiếu `Hoàn thành` của nông hộ gắn với tài khoản | KHO-BR-15 | Quyết định 28/11; phạm vi dữ liệu là giả định |
| PTM-BR-15 | Tài khoản Nông hộ **xem và tải được tệp đính kèm** của phiếu thu mua **của chính nông hộ đó** (phiếu nông hộ thấy được theo PTM-BR-11); **chỉ xem/tải**, không thêm, xoá, thay tệp; tệp của phiếu nông hộ khác không tải được | KHO-BR-15 | Người dùng 04/12/2026 |
| PTM-BR-10 | Kiểm tra chất lượng ghi **tỉ lệ đạt yêu cầu (%)**, bắt buộc khi mở hộp | PTM-TB-04 | Đọc từ giao diện |
| PTM-BR-16 ⏳ P4-Q23 | **Giá thu mua `0` vẫn nhập và hoàn thành được** (hàng tặng, khuyến mãi); tổng tiền khi đó có thể là `0`. Khác với đơn giá kế hoạch của đợt (`0` là chưa có giá — KHTM-BR-07): ở phiếu, `0` là một giá hợp lệ, **chỉ để trống** mới là thiếu giá (PTM-AC-01.9) | CH-TB-04 (trống) | Khuyến nghị phiên chính theo uỷ quyền người dùng, 2026-12-07 (người dùng chưa xác nhận) |
| PTM-BR-17 (ADR-0183) | **Tệp đính kèm của phiếu thu mua nháp đã xoá**: không ai tải được, kể cả quản trị; hệ thống không dọn tệp đó ở bản đầu — giữ như hiện tại | — | [ADR-0183](../../../docs/adr/0183-nhanh-du-an-tep-dinh-kem-chung-tu-kho-va-thu-mua-qua-core-files-purpose-checker-cot-id-tep-tren-ban-ghi-chu-khong-cham-core.md) (đánh đổi đã nêu); giữ nguyên theo khuyến nghị phiên chính theo uỷ quyền người dùng, 2026-12-07 (người dùng chưa xác nhận) |

## 5. Quyền (đề xuất)

`nong-nghiep.purchase-orders.` `read`, `create`, `update` (nháp), `delete` (nháp), **`complete`** (Hoàn thành), `export`.

## 6. Dữ liệu

| Thực thể | Trường | Ghi chú |
| --- | --- | --- |
| Phiếu thu mua | mã, tên, nhóm SX, mùa vụ, nông hộ, kế hoạch, đợt, lần thu hoạch, loại (theo KH / khác), sản phẩm, đơn vị, số lượng, giá, tổng tiền, còn nợ, hạn sử dụng, ngày thu mua, ngày hoàn thành, kết quả KTCL, ghi chú, tệp, trạng thái | tiền `numeric` đồng |
| Sản phẩm phụ | phiếu, sản phẩm, số lượng, giá | ⏳ P4-Q15 |

## 7. Thông báo

| # | Tình huống | Hiểu |
| --- | --- | --- |
| PTM-TB-01 | Còn nợ lớn hơn tổng | Nêu tổng và số tối đa |
| PTM-TB-02 | Sản phẩm phụ trùng chính | Chọn sản phẩm khác |
| PTM-TB-03 | Phiếu đã hoàn thành | Người khác vừa hoàn thành |
| PTM-TB-04 | Tỉ lệ đạt yêu cầu không hợp lệ | Phải là số từ 0 đến 100 |

## 8. Giả định đang dùng và câu hỏi còn mở

P4-Q03, Q06, Q09, Q10, Q11, Q12, Q13, Q14, Q15, Q16; **P4-Q21** (đợt đơn giá `0` của kế hoạch chốt trước 04/12/2026 — phiếu điền sẵn `0`, PTM-AC-01.24; 🟡, đã áp theo khuyến nghị phiên chính theo uỷ quyền người dùng, 2026-12-07, người dùng chưa xác nhận); **P4-Q23** (giá thu mua `0` ở phiếu — khuyến nghị cùng nguồn, người dùng chưa xác nhận); P3-Q33, Q34 (bộ loại tệp đính kèm, KHO-BR-23).

Đã trả lời 04/12/2026 (người dùng): nông hộ được xem/tải tệp đính kèm của phiếu thu mua của chính mình, không sửa (PTM-BR-15, PTM-AC-04.6…04.8).

Ghi theo **khuyến nghị phiên chính theo uỷ quyền người dùng, 2026-12-07** (người dùng chưa xác nhận; tổng hợp ở [`../README.md`](../README.md) §7.6): giá thu mua `0` hợp lệ, "không âm" giữ nguyên (PTM-BR-16, PTM-AC-01.23, P4-Q23); điền sẵn `0` từ đợt kế hoạch cũ có giá `0` (PTM-BR-05, PTM-AC-01.24, P4-Q21); tệp của phiếu nháp đã xoá không ai tải được, không dọn (PTM-BR-17, PTM-AC-01.25).
