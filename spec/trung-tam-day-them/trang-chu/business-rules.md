---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Trang chủ doanh thu — luật nghiệp vụ

> 📐 **ĐÍCH ĐẾN — CHƯA THI CÔNG.** Tiền tố mã `TC-`. Thay menu Báo cáo nhanh (đã bỏ — người dùng yêu cầu 27/11/2026). Tổng quan, luật chung `CH-`, **không còn câu hỏi mở** (Q-53…Q-73 đã chốt 27/11/2026): [`../README.md`](../README.md) §8 mục J. **Định nghĩa số liệu không viết lại ở đây**: nằm ở [`../bao-cao/business-rules.md`](../bao-cao/business-rules.md) (`BC-BR-02`, `BC-BR-04`, `BC-BR-05`) và [`../hoc-phi/business-rules.md`](../hoc-phi/business-rules.md) (`HP-BR-05`, `HP-BR-13`); tệp này chỉ trỏ tới.
>
> **Cách đọc nhãn.** Mục không gắn gì là luật đã duyệt ở tệp được trỏ tới. Nhãn `(Q-nn)` là mục **người dùng duyệt đề xuất mặc định ngày 27/11/2026** (Q-53…Q-70, nội dung ở [`../README.md`](../README.md) §8 mục J). Không còn mục `⏳`: Q-71, Q-72, Q-73 người dùng đã duyệt 27/11/2026.
>
> **Nguồn yêu cầu.** Người dùng 27/11/2026: "bỏ phần báo cáo nhanh và chuyển phần này thành trang chủ báo cáo doanh thu của lớp học thêm, cần thêm chart vào core". Người dùng đã xem bản xem trước giao diện (thư mục xem trước giao diện của phiên làm việc 27/11/2026, **không nằm trong git**). **Bản xem trước là đầu vào giao diện, không phải nguồn nghiệp vụ**: số liệu là số mẫu. Các chi tiết người dựng demo đặt (biến động, cơ cấu theo môn, top 10 lớp, bảng nợ, "quá hạn", mục tiêu 90%) đã được người dùng duyệt từng điểm ở Q-53…Q-68; riêng cột "Quá hạn" và mục tiêu 90% **bị bỏ** (Q-64, Q-65).

| | |
| --- | --- |
| **Phân loại** | Module (màn của dự án `trung-tam-day-them`) — **không** quyết định ở đây việc biểu đồ dùng chung thuộc Core: yêu cầu "thêm chart vào core" của người dùng kiến trúc sư đã chốt cách làm: Apache ECharts, [ADR-0174](../../../docs/adr/0174-bieu-do-core-boc-echarts-nap-dong-chi-canvas.md) (Q-69) |
| **Người đề xuất** | Người dùng (chủ dự án), yêu cầu 27/11/2026 |
| **Ngày** | 2026-11-27 |
| **Trạng thái** | Phần nghiệp vụ đã chốt 27/11/2026 (Q-53…Q-73, J-1…J-6; Q-53 đã đổi ở J-6), chưa thi công; không còn câu mở. Card hợp đồng API đang được `backend-expert` ghi |

## 1. Bối cảnh và phạm vi

Chủ trung tâm mở hệ thống và thấy ngay tình hình **doanh thu** của một tháng: tiền đã thu, phải thu, còn nợ, số học sinh đang học, tỉ lệ đi học — kèm biểu đồ xu hướng, cơ cấu theo môn, theo lớp và danh sách học sinh còn nợ nhiều nhất. Trang **chỉ đọc**, **không có bảng riêng**, không ghi gì (như `BC-BR-01`). Trang này **thay trang chào của Core** cho **mọi người dùng của đơn vị** sau đăng nhập và thẻ số liệu, biểu đồ **hiện với tất cả, không cần quyền** (đổi quyết định Q-53 ở J-6, 27/11/2026); chỉ khối học sinh còn nợ cần `trung-tam.receivables.read` (Q-54). Tài khoản vận hành chưa làm việc trong đơn vị nào thấy trang chào mặc định của Core (Q-73).

**Có trong trang:**

| Khối | Nội dung | Định nghĩa số liệu |
| --- | --- | --- |
| Chọn tháng | Tháng đang xem, lùi/tiến từng tháng; mặc định tháng hiện tại; chọn từ 24 tháng trước đến tháng hiện tại (Q-59) | Tháng học phí — tháng dương lịch của khoản phải thu (README §3) |
| Năm thẻ số liệu | Đã thu (nhãn thẻ; tên trang "doanh thu" — Q-55) · Phải thu · Còn nợ · Học sinh đang học · Tỉ lệ đi học | `BC-BR-04` · `BC-BR-02` · `BC-BR-05` |
| Biến động so với tháng trước (trên thẻ) | Theo Q-58 | % với tiền, điểm phần trăm với đi học (TC-US-03) |
| Biểu đồ phải thu / đã thu 12 tháng | 12 tháng kết thúc ở tháng đang chọn (Q-60) | Mỗi tháng theo `BC-BR-04` |
| Cơ cấu đã thu theo môn | Theo Q-61 | Đã thu của khoản → ghi danh → lớp → môn hiện tại của lớp |
| Doanh thu theo lớp (top 10) | Theo Q-62 | Tổng đã thu (`BC-BR-04`) của các khoản thuộc ghi danh của lớp, tháng đang chọn |
| Tỉ lệ đi học theo tháng | Theo Q-57, Q-60 | `BC-BR-05`; gộp toàn trung tâm theo lượt (Q-57) |
| Học sinh còn nợ nhiều nhất | Theo Q-63, Q-54 | Còn nợ từng khoản: `HP-BR-13`; cộng dồn theo học sinh: tiền lệ `HP-AC-04.3` |

**KHÔNG (trong tệp này):**

- Thu phóng, kéo chọn vùng trên biểu đồ (J-3: thêm khi có màn dữ liệu lớn đầu tiên).
- Thiết kế biểu đồ, bố cục, màu, thư viện vẽ: `docs/Design/` và ADR-0174 (Q-69).
- Thiết kế API: card ở `docs/contracts/du-an/` (Q-70: `reports/overview`, `receivables/top-debtors`).
- **Đã bỏ khỏi trang (người dùng duyệt 27/11/2026):** bảng theo lớp, sĩ số từng lớp, ô Ngày xem, ô tìm tên lớp (Q-66); xuất tệp (Q-67); bộ lọc theo môn, lớp, học sinh — trang chỉ có chọn tháng (Q-68); cột "Quá hạn / Chưa quá hạn" (Q-64); đường mục tiêu đi học 90% (Q-65). Định nghĩa `BC-BR-01…05` **vẫn còn hiệu lực** ở `bao-cao/`.
- Hạn đóng, báo cáo tuỳ biến, doanh thu theo giáo viên, lương, dự báo (đã ngoài phạm vi ở `bao-cao/` §1 và `hoc-phi/` — Q-22).

## 2. Từ vựng

Thuật ngữ do tệp khác định nghĩa không chép lại (**Đã thu**, **Phải thu**, **Còn nợ**, **Học sinh đang học**, **Tỉ lệ đi học**, **Tháng học phí**): `BC-BR-02…05`, `HP-BR-05`, `HP-BR-13`, README §3.

| Thuật ngữ | Nghĩa trong tệp này |
| --- | --- |
| Tháng đang chọn | Tháng học phí mà các khối "theo tháng" của trang đang hiển thị |
| Doanh thu | **Đã thu** theo tháng học phí (`BC-BR-04`), **không** theo ngày thu tiền thực tế (Q-55) |

## 3. User Story

### TC-US-01 — Xem thu tiền, học sinh và đi học của một tháng

> Là chủ trung tâm, tôi muốn mở trang chủ là thấy ngay đã thu, phải thu, còn nợ, số học sinh đang học và tỉ lệ đi học của một tháng, để nắm tình hình doanh thu mà không cần lật sổ hay mở từng màn.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| TC-AC-01.1 (`BC-BR-04`, như `BC-AC-01.3`) | Các khoản thuộc tháng học phí 09/2026: phải thu 10.000.000; tổng giao dịch thu chưa huỷ 7.500.000 | Chọn tháng 09/2026 | Thẻ hiện Phải thu **10,0 triệu ₫** · Đã thu **7,5 triệu ₫** · Còn nợ **2,5 triệu ₫**; số đủ đồng 10.000.000 · 7.500.000 · 2.500.000 hiện ở tooltip của từng thẻ (TC-AC-01.10) |
| TC-AC-01.2 (`BC-BR-04`, `HP-BR-05`) | Khoản tháng 09/2026 có hai giao dịch 500.000 và 300.000; giao dịch 300.000 bị huỷ | Chọn tháng 09/2026 | Đã thu của khoản đó tính **500.000** (giao dịch đã huỷ không tính) |
| TC-AC-01.3 (Q-55) | Khoản tháng 09/2026 được thu bằng giao dịch **ngày thu 05/10/2026** | Xem Đã thu của tháng 09/2026 và của tháng 10/2026 | Số tiền đó nằm ở tháng **09/2026**, không ở 10/2026 (theo tháng học phí, không theo ngày thu) |
| TC-AC-01.4 (`BC-AC-01.7`) | Tháng chưa có khoản phải thu nào | Chọn tháng đó | Phải thu 0 · Đã thu 0 · Còn nợ 0; không báo lỗi |
| TC-AC-01.5 (`BC-BR-02`, như `BC-AC-01.1`) | 100 học sinh `Đang học`, 5 `Bảo lưu`, 7 `Nghỉ` | Mở trang chủ | Thẻ Học sinh đang học = **100** |
| TC-AC-01.6 (Q-56) | Như TC-AC-01.5; đang xem tháng 03/2026 (một tháng quá khứ) | Nhìn thẻ Học sinh đang học | Vẫn **100** (số hiện tại, không đổi theo tháng chọn); thẻ nói rõ đó là số hiện tại |
| TC-AC-01.7 (Q-57, `BC-BR-05`) | Tháng 09/2026: lớp A 20 lượt điểm danh, 18 `Có mặt`; lớp B 80 lượt, 40 `Có mặt` | Chọn tháng 09/2026 | Tỉ lệ đi học **58%** (58 / 100 lượt), **không** phải 70% (trung bình hai tỉ lệ lớp) |
| TC-AC-01.8 (`BC-BR-05`, như `BC-AC-01.6`) | Tháng chưa có lượt điểm danh nào | Chọn tháng đó | Thẻ Tỉ lệ đi học hiện "chưa có dữ liệu" — **không** hiện 0%, không lỗi chia cho 0 |
| TC-AC-01.9 (`BC-BR-05`) | Tháng chỉ có lượt `Vắng có phép` và `Vắng không phép` (không lượt `Có mặt`) | Chọn tháng đó | Tỉ lệ đi học **0%** (có dữ liệu, khác "chưa có dữ liệu" của TC-AC-01.8) |
| TC-AC-01.10 (J-4) | Đã thu của tháng 09/2026 là 204.612.345 ₫ | Nhìn thẻ Đã thu; rồi rê chuột vào thẻ; rồi đọc tên truy cập của thẻ bằng trình đọc màn hình | Thẻ hiện **204,6 triệu ₫**; tooltip hiện **204.612.345 đồng**; tên truy cập đọc **204.612.345 đồng** (không đọc bản rút gọn; chữ "đồng" thay ký hiệu "₫" vì trình đọc màn hình đọc ký hiệu không đều — `docs/Design/Screens/43-trung-tam-trang-chu-doanh-thu.md`, 27/11/2026) |
| TC-AC-01.11 (J-4, Q-71) | Còn nợ của tháng là 40.000 ₫ | Nhìn thẻ Còn nợ | Thẻ hiện **40.000 ₫** (đủ đồng), **không** hiện "0,0 triệu ₫" |
| TC-AC-01.12 (J-4) | Bảng học sinh còn nợ có dòng An nợ 1.400.000 | Nhìn cột Còn nợ của bảng | Hiện **đủ đồng** (1.400.000 ₫), không rút gọn |

### TC-US-02 — Chọn tháng khác

> Là chủ trung tâm, tôi muốn lùi hoặc tiến từng tháng, để so tình hình các tháng mà không phải nhập ngày.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| TC-AC-02.1 (Q-59) | Hôm nay 27/11/2026; người dùng vừa mở trang | Nhìn tháng đang chọn | Là **11/2026** (tháng hiện tại) |
| TC-AC-02.2 | Đang chọn 11/2026 | Bấm "tháng trước" | Tháng đang chọn thành 10/2026; các khối "theo tháng" (TC-BR-03) đều đổi sang 10/2026 **cùng lúc**; không khối nào còn hiện số của 11/2026 |
| TC-AC-02.3 (Q-59) | Hôm nay 27/11/2026; đang chọn 11/2024 (24 tháng trước tháng hiện tại) | Nhìn nút "tháng trước" | Không bấm được; không tới được 10/2024 |
| TC-AC-02.4 (Q-59) | Đang chọn tháng hiện tại | Nhìn nút "tháng sau" | Không bấm được; không tới được tháng kế tiếp |
| TC-AC-02.5 | Đang xem 09/2026; bấm "tháng sau" rồi "tháng trước" | Nhìn các khối | Số của 09/2026 hiện **giống hệt** lần đầu xem (trong cùng dữ liệu) |
| TC-AC-02.6 (Q-68) | Trang đang mở | Tìm trên trang ô lọc theo môn, lớp, học sinh hay ô tìm | **Không có**; điều khiển duy nhất đổi dữ liệu là chọn tháng |

### TC-US-03 — Xem biến động so với tháng trước

> Là chủ trung tâm, tôi muốn thấy mỗi chỉ số tăng hay giảm bao nhiêu so với tháng trước, để biết xu hướng mà không phải tự trừ.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| TC-AC-03.1 (Q-58) | Đã thu tháng 08/2026 = 6.000.000; tháng 09/2026 = 7.500.000 | Chọn tháng 09/2026 | Thẻ Đã thu hiện biến động **tăng 25%** so với tháng trước |
| TC-AC-03.2 (Q-58) | Tỉ lệ đi học tháng 08/2026 = 85%; tháng 09/2026 = 90% | Chọn tháng 09/2026 | Thẻ Tỉ lệ đi học hiện **tăng 5,0 điểm phần trăm** (không hiện "5,9%") |
| TC-AC-03.3 (Q-58) | Tháng trước có Đã thu = 0 (hoặc chưa có dữ liệu đi học) | Xem thẻ của tháng sau đó | **Không** hiện biến động (không "vô cực", không "NaN", không "100%") |
| TC-AC-03.4 (Q-58) | Còn nợ tháng 09/2026 cao hơn tháng 08/2026 | Xem thẻ Còn nợ | Mức tăng được đánh dấu là **xấu**; mức tăng của Đã thu và Tỉ lệ đi học được đánh dấu là **tốt**; mức tăng hay giảm của Phải thu **trung tính** (không tốt, không xấu) |
| TC-AC-03.5 (Q-56, Q-58) | Thẻ Học sinh đang học | Xem thẻ | **Không** có biến động |
| TC-AC-03.6 (Q-58) | Đã thu tháng 08/2026 = 6.000.000; tháng 09/2026 = 7.000.000 | Chọn tháng 09/2026 | Biến động hiện **tăng 17%** (16,67% làm tròn số nguyên) |
| TC-AC-03.7 (Q-58) | Tỉ lệ đi học tháng 08/2026 = 85,5%; tháng 09/2026 = 90% | Chọn tháng 09/2026 | Hiện **tăng 4,5 điểm phần trăm** |
| TC-AC-03.8 (Q-58) | Còn nợ của tháng 08/2026 đã giảm vì vừa thu thêm tiền hôm nay | Xem biến động của thẻ Còn nợ tháng 09/2026 | "Tháng trước" là **số hôm nay** của 08/2026 (không phải số cuối tháng 08); thẻ có ghi chú nói rõ điều này |

### TC-US-04 — Xem xu hướng 12 tháng

> Là chủ trung tâm, tôi muốn xem phải thu, đã thu và tỉ lệ đi học qua 12 tháng, để thấy tháng nào thu kém hoặc đi học giảm.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| TC-AC-04.1 (TC-BR-02) | Tháng 09/2026: phải thu 10.000.000, đã thu 7.500.000 | Xem biểu đồ 12 tháng, rồi chọn tháng 09/2026 và đọc thẻ | Giá trị phải thu và đã thu của 09/2026 trên biểu đồ **bằng** giá trị **đủ đồng** của thẻ (10.000.000 và 7.500.000; thẻ hiện rút gọn 10,0 và 7,5 triệu ₫) |
| TC-AC-04.2 (Q-60) | Tháng đang chọn 11/2026 | Xem biểu đồ | Có đúng **12 tháng**, tháng cuối là 11/2026 (từ 12/2025) |
| TC-AC-04.3 (Q-60) | Có một tháng trong 12 tháng chưa có khoản phải thu nào | Xem tháng đó trên biểu đồ | Hiện phải thu 0 và đã thu 0; **không** làm lệch hay mất tháng khác |
| TC-AC-04.4 (`BC-BR-05`, Q-60) | Có một tháng trong 12 tháng chưa có lượt điểm danh nào | Xem biểu đồ tỉ lệ đi học | Tháng đó **không** vẽ thành 0%; hiện là "chưa có dữ liệu" |
| TC-AC-04.5 (Q-60) | Chọn tháng 03/2026 | Xem biểu đồ | Cửa sổ trượt: 12 tháng từ 04/2025 đến 03/2026; tháng 03/2026 (tháng đang chọn) được **phân biệt** với các tháng còn lại |
| TC-AC-04.6 (Q-65) | Tháng có tỉ lệ đi học bất kỳ (kể cả dưới 90%) | Xem biểu đồ tỉ lệ đi học | **Không** có đường mục tiêu 90% hay bất kỳ mức mục tiêu nào |
| TC-AC-04.7 (J-3) | Biểu đồ đang hiện | Kéo chuột chọn một vùng, hoặc cuộn/chụm để thu phóng | **Không** có thu phóng, không có vùng chọn; chỉ xem giá trị từng điểm |

### TC-US-05 — Xem cơ cấu đã thu theo môn và doanh thu theo lớp

> Là chủ trung tâm, tôi muốn biết trong tháng tiền đã thu đến từ môn nào, lớp nào nhiều nhất, để biết lớp, môn nào đang cho doanh thu.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| TC-AC-05.1 (Q-61) | Tháng 09/2026: lớp `Toán 9A` đã thu 2.000.000 và `Toán 10A` 1.000.000 (cùng môn Toán); lớp `IELTS` đã thu 4.500.000 (môn Tiếng Anh) | Xem cơ cấu theo môn của 09/2026 | Toán 3.000.000 · Tiếng Anh 4.500.000; **tổng các phần = 7.500.000 = số đủ đồng của thẻ Đã thu** của tháng đó |
| TC-AC-05.2 (Q-61) | Môn Ngữ văn không có đồng nào đã thu trong tháng | Xem cơ cấu theo môn | Ngữ văn **không** có phần nào |
| TC-AC-05.3 (Q-62) | Tháng 09/2026 có 12 lớp đã thu > 0 | Xem doanh thu theo lớp | Hiện **đúng 10 lớp**, xếp từ đã thu cao xuống thấp; hai lớp thấp nhất không hiện |
| TC-AC-05.4 (Q-62) | Tháng có 4 lớp đã thu > 0, và một lớp đã thu = 0 | Xem doanh thu theo lớp | Hiện 4 lớp; lớp đã thu 0 **không** hiện; không dòng trống độn cho đủ 10 |
| TC-AC-05.5 (Q-62) | Hai lớp có đã thu bằng nhau ở vị trí 10 và 11 | Xem doanh thu theo lớp | Lớp có **tên lớp đứng trước (tăng dần)** được hiện; kết quả giống nhau mỗi lần mở |
| TC-AC-05.6 (Q-61, Q-62) | Tháng Đã thu = 0 | Xem hai khối này | Trạng thái "chưa có dữ liệu" (`CH-TB-09`); không biểu đồ rỗng không giải thích |
| TC-AC-05.7 (Q-61) | Hai môn khác nhau cùng tên "Toán" (tên môn được trùng — Q-16) | Xem cơ cấu theo môn | **Hai phần riêng** (nhóm theo môn, không theo tên) |
| TC-AC-05.8 (Q-44) | Trang có cả khối cơ cấu theo môn và khối top 10 lớp; lớp `Toán 9A` thuộc môn Toán | Xem hai khối | Phần Toán ở cơ cấu và thanh của `Toán 9A` ở top 10 lớp mang **cùng một màu**; hai môn khác nhau mang hai màu khác nhau (khi chưa quá số màu có sẵn) |
| TC-AC-05.9 (Q-61) | Lớp `Toán 9A` đã đổi sang môn Vật lý sau khi đã thu tiền tháng 09/2026 | Xem cơ cấu theo môn của 09/2026 | Số tiền đó nằm ở **Vật lý** (môn hiện tại của lớp) |
| TC-AC-05.10 (Q-61) | Trung tâm có nhiều môn có đã thu > 0 | Xem cơ cấu theo môn | **Mọi** môn có đã thu > 0 đều có phần, xếp giảm dần; **không** có phần gộp "Khác" |
| TC-AC-05.11 (J-5) | Bản đầu, chưa có màu lưu trên môn; tháng 09/2026 chỉ môn Toán có đã thu; tháng 10/2026 cả Toán và Ngữ văn có đã thu, Ngữ văn nhiều hơn Toán | Xem cơ cấu theo môn của 09/2026, rồi của 10/2026 | Toán **cùng một màu** ở cả hai tháng; ở 10/2026 Ngữ văn đứng trước Toán (xếp theo đã thu) nhưng **không** nhận màu của Toán, và Toán **không** đổi màu vì đổi thứ tự; màu **không** phải màu chọn ở màn Môn học |
| TC-AC-05.12 (J-5) | Môn Toán ở tháng 10/2026 không có đã thu, vẫn là môn chưa xoá của trung tâm | Xem tháng 11/2026 khi Toán có đã thu | Toán vẫn mang màu như các tháng trước (ánh xạ tính trên mọi môn chưa xoá — Q-72) |
| TC-AC-05.13 (J-5) | Hai môn khác tên | Xem cơ cấu theo môn | Hai màu **khác nhau** (khi chưa quá số màu có sẵn) |

### TC-US-06 — Xem học sinh còn nợ nhiều nhất

> Là chủ trung tâm, tôi muốn thấy ngay những học sinh còn nợ nhiều nhất, để nhờ người nhắc đóng.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| TC-AC-06.1 (Q-63, tiền lệ `HP-AC-04.3`) | An còn nợ 800.000 (tháng 09, lớp Toán) và 600.000 (tháng 10, lớp Văn) | Xem bảng, đang chọn tháng 11/2026 | Một dòng cho An: còn nợ **1.400.000** (cộng mọi tháng, mọi lớp); số này **không đổi** khi đổi tháng đang chọn |
| TC-AC-06.2 (Q-63) | Bình nợ 1.400.000; Châu nợ 2.000.000 | Xem bảng | Châu đứng **trên** Bình (còn nợ giảm dần) |
| TC-AC-06.3 (`HP-BR-05`, `HP-BR-13`) | Học sinh có mọi khoản `Đã đóng đủ` | Xem bảng | Học sinh đó **không** có dòng |
| TC-AC-06.4 (như `HP-AC-04.6`) | Học sinh có một khoản còn nợ nhưng khoản đã bị xoá mềm | Xem bảng | Khoản đã xoá **không** tính vào còn nợ của học sinh |
| TC-AC-06.5 (như `HP-AC-04.4`) | Không học sinh nào còn nợ | Xem bảng | Trạng thái rỗng "Không có khoản nợ"; không bảng trống không giải thích |
| TC-AC-06.6 (Q-63) | Có 15 học sinh còn nợ | Xem bảng | Chỉ hiện **10** dòng; 5 người còn lại không hiện ở trang này |
| TC-AC-06.7 (Q-63, Q-64) | Bảng nợ | Nhìn các cột | Đúng năm cột: **Học sinh, Lớp, Nợ từ tháng, Số tháng nợ, Còn nợ**; **không** có cột "Quá hạn / Chưa quá hạn" (không có hạn đóng — Q-22) |
| TC-AC-06.8 (Q-54, J-6) | Tài khoản của đơn vị **không** có `trung-tam.receivables.read` (dù có hay không có quyền nào khác) | Mở trang chủ | Các khối khác hiện bình thường; **khối học sinh còn nợ không hiện**, không để khối trống hay lỗi |
| TC-AC-06.9 (Q-63) | An còn nợ ở hai lớp khác nhau | Xem bảng | Một dòng cho An, cột Lớp hiện **"Nhiều lớp"** (không liệt kê hết) |
| TC-AC-06.10 (Q-63) | An còn nợ tháng 09/2026 và tháng 10/2026 | Xem dòng của An | Nợ từ tháng **09/2026**; Số tháng nợ **2** |
| TC-AC-06.11 (Q-63) | Hai học sinh còn nợ bằng nhau | Xem bảng | Học sinh có **họ tên đứng trước (tăng dần)** đứng trên; kết quả giống nhau mỗi lần mở |
| TC-AC-06.12 (Q-54) | Tài khoản có `receivables.read` | Nhìn chân khối | Có liên kết "Xem tất cả" sang danh sách nợ của menu Học phí (`HP-US-04`); tài khoản không có quyền thì cả khối ẩn (TC-AC-06.8) |

### TC-US-07 — Ai thấy trang chủ doanh thu *(đổi quyết định 27/11/2026, J-6: mọi người dùng của đơn vị)*

> Là chủ trung tâm, tôi muốn chỉ người được phép mới thấy doanh thu và công nợ, để nhân viên không liên quan không đọc được số tiền của trung tâm.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| ~~TC-AC-07.1 (Q-53)~~ **đã thay bởi TC-AC-07.9 (J-6)** | Tài khoản có `trung-tam.reports.read` | Đăng nhập, vào trang chủ | Thấy trang chủ doanh thu |
| ~~TC-AC-07.2 (Q-53)~~ **đã bỏ (J-6): không còn "trang chào Core cho người thiếu quyền"** | Tài khoản **không** có `trung-tam.reports.read` | Đăng nhập, vào trang chủ | ~~Thấy trang chào mặc định của Core; không số tiền~~ — nay người này **thấy** thẻ và biểu đồ (TC-AC-07.9) |
| TC-AC-07.3 (như `CH-AC-01.3`) | Tài khoản toàn quyền của đơn vị (cờ bypass) | Mở trang chủ | Thấy mọi khối |
| TC-AC-07.4 (`CH-BR-02`) | Người dùng của trung tâm X | Xem mọi khối | Chỉ số của trung tâm X; không lẫn dữ liệu trung tâm khác |
| TC-AC-07.5 (Q-67) | Bất kỳ tài khoản nào của đơn vị, kể cả toàn quyền | Tìm nút Xuất trên trang | **Không có** nút xuất ở bất kỳ khối nào |
| TC-AC-07.6 (Q-66) | Trang đang mở | Tìm bảng theo lớp, cột sĩ số, ô Ngày xem, ô tìm tên lớp | **Không có** cái nào |
| TC-AC-07.7 (J-2) | Người dùng gõ địa chỉ `/trung-tam/reports` | Mở địa chỉ | Chuyển hướng về `/trang-chu`; **không** hiện trang lỗi hay màn Báo cáo cũ; mọi người dùng của đơn vị, không cần quyền, thấy trang chủ doanh thu (TC-AC-07.9) |
| ~~TC-AC-07.8 (J-1)~~ **đã bỏ (J-6): không còn đối tượng** | Màn Vai trò của Core, bảng quyền một vai trò | Tìm hàng của tài nguyên `trung-tam.reports` | ~~Hàng có nhãn "Trang chủ doanh thu"~~ — nay **không có** hàng này (TC-AC-07.11) |
| TC-AC-07.9 (J-6) | Tài khoản của đơn vị **chỉ đăng nhập**, không được cấp quyền nào của module (không `reports`, không `receivables`, không gì khác) | Đăng nhập, vào trang chủ | Thấy **thẻ số liệu và biểu đồ**; **không** thấy khối học sinh còn nợ (TC-AC-06.8); không trang trắng, không lỗi |
| TC-AC-07.10 (J-6, Q-73) | Tài khoản vận hành (superadmin) **không** đang làm việc trong đơn vị nào | Vào trang chủ | Thấy trang chào mặc định của Core; không số tiền, không lỗi |
| TC-AC-07.11 (J-6) | Màn Vai trò của Core, bảng quyền một vai trò của module | Tìm hàng `trung-tam.reports` hay ô "Xem báo cáo" | **Không có** hàng nào của tài nguyên `reports` |
| TC-AC-07.12 (J-6) | Tài khoản có `receivables.read` | Mở trang chủ | Thấy khối học sinh còn nợ (TC-AC-06.12); hai tài khoản cùng đơn vị, chỉ khác `receivables.read`, thấy **giống hệt** nhau ở mọi khối khác |

## 4. Business Rule

| # | Luật | Vi phạm thì sao | Căn cứ |
| --- | --- | --- | --- |
| TC-BR-01 | Trang chủ doanh thu **chỉ thống kê**: không ghi, không đổi dữ liệu, không giới hạn nghiệp vụ nào; không có bảng riêng | Lỗi triển khai | Như `BC-BR-01` (người dùng chốt 20/11/2026), áp cho trang thay thế |
| TC-BR-02 | **Mọi con số dùng đúng định nghĩa đã duyệt**, không định nghĩa lại: Đã thu / Phải thu / Còn nợ theo `BC-BR-04` (tháng học phí; đã thu và còn nợ theo `HP-BR-05`, `HP-BR-13`); Học sinh đang học theo `BC-BR-02`; Tỉ lệ đi học theo `BC-BR-05`. **Giá trị của tháng M ở bất kỳ khối nào (thẻ, biểu đồ 12 tháng, cơ cấu, top lớp) phải bằng giá trị cùng đại lượng của tháng M ở khối khác** — không hai nguồn tính khác nhau | Số hai khối của cùng một tháng lệch nhau: lỗi triển khai | `BC-BR-02`, `BC-BR-04`, `BC-BR-05`; ràng buộc nhất quán do BA suy ra từ README §5 (một nguồn đối chiếu) — người dùng xác nhận khi duyệt spec |
| TC-BR-03 | **Khối nào theo tháng đang chọn** (bảng dưới) | — | `BC-BR-04`, `BC-BR-05`; Q-56, Q-60, Q-63 (27/11/2026) |
| TC-BR-04 | **Không hiện số vô nghĩa do chia cho 0**: tỉ lệ đi học khi chưa có lượt nào là "chưa có dữ liệu" (khác 0%); biến động khi tháng trước bằng 0 hoặc chưa có dữ liệu thì không hiện | Hiện 0%, ∞, NaN: lỗi triển khai | `BC-BR-05` (tỉ lệ); Q-58 (biến động) |
| TC-BR-05 | **Tiền là đồng Việt Nam, số nguyên, không âm** (dữ liệu và số đủ đồng; thẻ số liệu chỉ rút gọn khi hiển thị — TC-BR-13) | — | `CH-BR-01` |
| TC-BR-06 | **Mọi dữ liệu thuộc một trung tâm**; không lẫn trung tâm khác | Truy cập dữ liệu trung tâm khác: như không tồn tại | `CH-BR-02` |
| ~~TC-BR-07~~ **đã thay bởi TC-BR-14 (J-6)** | ~~Xem trang cần quyền `trung-tam.reports.read`; thiếu thì thấy trang chào mặc định của Core~~. Khối **học sinh còn nợ** cần `trung-tam.receivables.read`; thiếu thì khối ẩn *(phần này còn nguyên, nay ở TC-BR-14)* | — | Q-53 (bản đầu), Q-54 |
| TC-BR-14 | **Thẻ số liệu và biểu đồ hiện với mọi người dùng của đơn vị, không cần quyền** (đổi quyết định Q-53, J-6, 27/11/2026). Chỉ khối **học sinh còn nợ** cần `trung-tam.receivables.read`; thiếu thì khối ẩn. Không có quyền `trung-tam.reports.*` nào | Thiếu `receivables.read`: TC-AC-06.8; người dùng của đơn vị không thấy thẻ/biểu đồ: lỗi triển khai (TC-AC-07.9) | J-6, Q-54 (tiền lệ: `bao-cao/` §4) |
| TC-BR-08 | **Trang không có**: bảng theo lớp, sĩ số, ô Ngày xem, ô tìm tên lớp (Q-66); xuất tệp (Q-67); bộ lọc theo môn/lớp/học sinh (Q-68); cột "Quá hạn / Chưa quá hạn" (Q-64); đường mục tiêu đi học (Q-65). **Hệ quả:** không còn nơi nào hiện sĩ số từng lớp và tỉ lệ đi học từng lớp (xem `ghi-danh/` `GD-BR-04`, `bao-cao/` `BC-BR-03`) | Trang có một trong các thứ trên: lỗi triển khai | Q-64…Q-68 |
| TC-BR-09 | **"Doanh thu" của trang = Đã thu** theo tháng học phí (`BC-BR-04`); tiền thu ngày khác tháng vẫn tính vào tháng học phí của khoản | TC-AC-01.3 | Q-55 |
| TC-BR-10 | **Học sinh đang học** luôn là số hiện tại, không đổi theo tháng đang chọn; **Tỉ lệ đi học toàn trung tâm** = tổng lượt `Có mặt` / tổng lượt điểm danh của mọi lớp trong tháng (gộp theo lượt, không trung bình tỉ lệ lớp) | TC-AC-01.6, TC-AC-01.7 | Q-56, Q-57 |
| TC-BR-11 | **Màu môn bản đầu:** gán **theo tên môn, theo thứ tự ổn định**, không theo thứ tự đã thu trong trang — một môn giữ cùng màu giữa các tháng; khối vẫn xếp theo đã thu; **một ánh xạ chung** cho cơ cấu theo môn và top 10 lớp; thay bằng màu lưu trên môn khi làm lượt "Màu môn học". Chi tiết tính thứ tự Q-72 | TC-AC-05.8, 05.11, 05.12, 05.13 | Q-44, J-5 (27/11/2026) |
| TC-BR-13 | **Số tiền trên thẻ số liệu rút gọn** kiểu "204,6 triệu ₫"; số đủ đồng ở tooltip và trong tên truy cập của thẻ; bảng nợ và mọi chỗ khác hiện đủ đồng. Số dưới 1 triệu: Q-71 | TC-AC-01.10, 01.11, 01.12 | J-4 (27/11/2026) |
| TC-BR-12 | Địa chỉ cũ `/trung-tam/reports` chuyển hướng về `/trang-chu`; biểu đồ bản đầu không thu phóng, không kéo chọn vùng | TC-AC-07.7, TC-AC-04.7 | J-2, J-3 (27/11/2026) |

**Khối nào theo tháng đang chọn (TC-BR-03):**

| Khối | Theo tháng đang chọn? | Nguồn |
| --- | --- | --- |
| Thẻ Phải thu · Đã thu · Còn nợ | Có | `BC-BR-04` |
| Thẻ Tỉ lệ đi học | Có (kỳ = tháng) | `BC-BR-05`, Q-57 |
| Thẻ Học sinh đang học | **Không** — luôn số hiện tại | Q-56 |
| Biểu đồ phải thu / đã thu và tỉ lệ đi học 12 tháng | Cửa sổ 12 tháng kết thúc ở tháng đang chọn | Q-60 |
| Cơ cấu đã thu theo môn · Doanh thu theo lớp | Có | Q-61, Q-62 |
| Học sinh còn nợ nhiều nhất | **Không** — cộng dồn mọi tháng | Q-63 |

## 5. Quyền

| Hành động | Khoá | Nguồn |
| --- | --- | --- |
| Thấy trang chủ doanh thu (thẻ số liệu và biểu đồ) | **Không cần quyền** — mọi người dùng của đơn vị (J-6, đổi Q-53). ~~`trung-tam.reports.read`~~ gỡ; J-1 (đổi nhãn tài nguyên) không còn đối tượng | J-6 |
| Thấy khối học sinh còn nợ, và liên kết sang danh sách nợ | thêm `trung-tam.receivables.read` | Q-54 |
| Xuất | **Không có** ở trang này; khoá cũ `trung-tam.reports.export` không còn nơi dùng, gỡ | Q-67 |

Việc gỡ khoá `trung-tam.reports.read`, `trung-tam.reports.export` (cả tài nguyên `reports`) khỏi dữ liệu quyền thuộc `backend-expert`; spec không quyết cách gỡ.

## 6. Dữ liệu

**Không có bảng riêng.** Đọc từ `student`, `class`, `subject`, `enrollment`, `class_session`, `attendance`, `receivable`, `payment` — bảng và cột do các menu sở hữu ghi ở [`../erd.md`](../erd.md) §3. Tên môn của khoản phải thu đi qua ghi danh → lớp → môn (cách nối nghiệp vụ; kỹ thuật do `backend-expert`).

## 7. Thông báo riêng

Không có thông báo riêng; dùng `CH-TB` (README §5): trạng thái "chưa có dữ liệu" của một khối dùng ý nghĩa `CH-TB-09`; bảng nợ rỗng theo `HP-AC-04.4`. Câu chữ và khoá dịch: `design-expert`.

## 8. Câu hỏi còn mở

Không còn câu mở: Q-53…Q-73 đã chốt ([`../README.md`](../README.md) §8 mục J). Q-44 (tô màu tên môn ở các chỗ hiện tên môn) cũng chạm trang này: README §7.
