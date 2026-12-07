---
kind: quyet-dinh
scope: core
verified: chua-doi-chieu
---

# ADR-0146 — Ngân sách hiệu năng của FE: cỡ trang tối đa 100, DOM của vùng lưới tối đa 3.000 phần tử, đổi trang tới khung vẽ kế tối đa 200 ms và cuộn không rơi khung ở CPU chậm 4 lần; bố cục không dịch chuyển khi tương tác với lưới; không `backdrop-filter`, bóng tối đa hai lớp, chuyển động chỉ trên `transform` và `opacity`; ngân sách bundle giữ; phép đo thời gian chạy ở máy dev trước, lên CI khi có số đo nền

> **Trạng thái:** Đã chấp nhận (2026-11-13) · Sửa một phần bởi [ADR-0149](0149-dot-nay-chi-component-dung-chung-datagrid-moi-chua-go-table-data-table-be-hang-loat-va-xuat-theo-id-tam-hoan-bo-cuc-prototype-da-duyet.md) (2026-11-13) · Sửa một phần bởi [ADR-0151](0151-nguong-doi-trang-datagrid-700-ms-o-co-100-cpu-4x-do-cuon-co-cong-bang-banh-xe-tren-trang-chi-co-luoi.md) (2026-11-16) · Bổ sung bởi [ADR-0151](0151-nguong-doi-trang-datagrid-700-ms-o-co-100-cpu-4x-do-cuon-co-cong-bang-banh-xe-tren-trang-chi-co-luoi.md) (2026-11-16) · Tạm hoãn một phần bởi [ADR-0171](0171-nhanh-du-an-backdrop-filter-chi-o-core-card-tru-the-so-lieu-nen-dac-du-phong-do-cuon-tren-gpu-theo-adr-0146-va-thu-tay-khong-dat-thi-lui-cong-f79-chi-mien-card.md) (2026-11-23) · Tạm hoãn một phần bởi [ADR-0173](0173-nhanh-du-an-chuyen-dong-muc-ro-tran-350-ms-chieu-ra-theo-duong-dong-cua-cdk-chuyen-trang-view-transitions-goc-do-tren-gpu-vuot-ngan-sach-thi-giam-dung-cho.md) (2026-11-26)

## Bối cảnh

### Vì sao cần ngân sách ngay lúc đổi nguồn hình thức

[ADR-0143](0143-nguon-hinh-thuc-ios-don-gian-tu-dung-tren-token-va-cdk-bo-fiori-nxt-ha-co-tep-sinh-go-cong-cu-chep-mat-do-gon-menu-thu-hep.md) chọn ngôn ngữ iOS đơn giản — bo tròn, bóng nhẹ. Ngôn ngữ đó dễ kéo theo ba thứ tốn khung hình: nền làm mờ (`backdrop-filter`), bóng nhiều lớp, chuyển động trên thuộc tính bố cục. Prototype đã duyệt từng có nền làm mờ dưới hộp thoại và bỏ nó vì hiệu năng. [ADR-0145](0145-mot-datagrid-phan-trang-so-phia-may-chu-toolbar-cau-hinh-khai-bao-chon-theo-id-qua-trang-thay-table-data-table-va-tai-them.md) dựng một lưới phân trang không cuộn ảo, nên số dòng mỗi trang quyết thẳng số phần tử DOM. Người dùng chốt thêm: trạng thái của lưới không làm dịch chuyển bố cục.

`docs/wiki-core/fe/13-performance.md` §1, §8 đặt nguyên tắc *đo trước khi tối ưu* và *giả lập CPU chậm mới thấy vấn đề thật*; chưa có ngưỡng thời gian chạy nào, chưa có phép đo nào — `throttl`, `tracing` không có dưới `src/FE/e2e/`.

### Đo trên prototype ngày 2026-11-13

Prototype ngoài git — JS thuần, không Angular —, trang lưới người dùng với dữ liệu giả trả ngay; Chromium của Playwright đã cài trong `src/FE`, chạy không giao diện, khung nhìn 1440×860, máy dev Windows 8 nhân; CPU chậm 4 lần bằng `Emulation.setCPUThrottlingRate`. *Đổi trang* là từ lúc bấm nút trang sau tới khung vẽ kế, trung vị sáu lần. *Cuộn* là ba giây `scrollTop` tăng đều mỗi khung, đo khoảng cách giữa hai lần `requestAnimationFrame`, hai lần chạy.

| Cỡ trang | Phần tử DOM — vùng cuộn / cả thẻ lưới | Đổi trang, CPU 1× | Đổi trang, CPU 4× | Cuộn 50 px/khung, CPU 4× — khung trung vị / p95 / tối đa, số khung trên 180 |
| --- | --- | --- | --- | --- |
| 20 | 361 / 528 | 23,6 ms | 104,4 ms | — |
| 50 | 841 / 1.008 | 24,8 ms | 120,7 ms | — |
| 100 | 1.641 / 1.808 | 50,4 ms | 181,5 ms | 16,7 / 16,8 / 33,3 ms, 179–180 khung |
| 200 | 3.243 / 3.410 | 67,9 ms | 378,0 ms | 16,7 / 16,8 / 50,0 ms, 172–175 khung |

Cuộn 150 px/khung ở CPU 4×: cỡ 100 không rơi khung nào; cỡ 200 rơi tới 7 trên 180 khung, khung dài nhất 50 ms.

**Giới hạn của số đo, nói thẳng:** một máy mạnh, chạy không giao diện; JS thuần nên chưa có chi phí của Angular; đo khoảng `requestAnimationFrame` không thấy giật ở luồng kết hợp; CPU chậm giả lập không phải máy yếu thật. **Chưa đo trên máy yếu thật.**

### Ngân sách bundle hôm nay

`src/FE/angular.json`: `initial` cảnh báo 600 kB, lỗi 700 kB ([ADR-0138](0138-token-tang-component-doc-kem-mac-dinh-tu-partial-canh-component-core-khong-gan-o-root-hay-host-siet-ngan-sach-initial.md) quyết định 8); `any` 450, 700 kB; `anyComponentStyle` 4, 10 kB. Số đo và lý do từng ngưỡng ở [`../wiki-core/fe/trien-khai/05-gate.md`](../wiki-core/fe/trien-khai/05-gate.md) §8.11. [ADR-0144](0144-gia-tri-token-chi-o-bang-may-doc-cua-design-md-bo-sinh-css-co-cong-khop-bang-icon-lucide-ten-on-dinh-phong-inter-khong-them-thu-vien-ui.md) quyết định 8 không thêm gói nào.

## Quyết định

### Ngưỡng của lưới

1. **Cỡ trang tối đa của `DataGrid` là 100.** Ở 200 dòng, DOM của thẻ lưới vượt 3.000 phần tử và đổi trang ở CPU 4× gần gấp đôi 200 ms; ở 100 dòng cả hai còn dư.
2. **DOM:** số phần tử trong phần tử chủ của `DataGrid` — toolbar, bảng, thanh phân trang — **tối đa 3.000** ở cỡ trang 100, trên màn người dùng với mọi cột mặc định hiện. Đếm bằng `getElementsByTagName('*')`.
3. **Đổi trang:** từ lúc bấm nút trang sau tới khung vẽ kế, dữ liệu giả trả ngay, CPU 4×, cỡ 100 — **trung vị tối đa 200 ms**. Con số mượn ngưỡng *tốt* của độ trễ tương tác tới khung vẽ kế mà web.dev công bố.
4. **Cuộn:** vùng cuộn của lưới cuộn ba giây ở **50 px mỗi khung** — khoảng 3.000 px mỗi giây ở 60 Hz, ngang cuộn bánh xe nhanh —, CPU 4×, cỡ 100:
   - khung trung vị tối đa 17 ms;
   - p95 tối đa 33,4 ms — không quá một khung rơi liền nhau ở phân vị 95;
   - số khung rơi tối đa 2 % số khung của một màn 60 Hz trong ba giây — cỡ 100 trên prototype rơi 0–1 khung, cỡ 200 rơi 5–8.

   Cuộn 150 px mỗi khung là **phép thử chịu tải**: báo cáo số, không đỏ.
5. **Mỗi phép đo chạy ba lần, lấy trung vị của ba lần.** Vết Chrome của mỗi lần lưu làm tệp kết quả để chẩn đoán, không là đầu vào của ngưỡng.

### Bố cục ổn định

6. **Người dùng chốt: các tương tác của [ADR-0145](0145-mot-datagrid-phan-trang-so-phia-may-chu-toolbar-cau-hinh-khai-bao-chon-theo-id-qua-trang-thay-table-data-table-va-tai-them.md) quyết định 15 có dịch chuyển bố cục bằng 0.**
   - Phép đo: toạ độ và kích thước hộp của khung lưới, hàng tiêu đề, hàng đầu ngay trước và ngay sau mỗi tương tác — chọn một dòng, chọn cả trang, *Chọn tất cả N kết quả*, áp bộ lọc, bắt đầu và xong lượt tải, mở toast, mở menu, mở hộp xác nhận. **Chênh 0px.**
   - Cùng lúc, mọi mục `layout-shift` của `PerformanceObserver` trong khoảng tương tác **tính cả mục mang `hadRecentInput`** — chỉ số CLS chuẩn bỏ qua dịch chuyển trong 500 ms sau thao tác, đúng khoảng ta cần canh. Tổng điểm 0.
   - Phép đo này **tất định**: không phụ thuộc tốc độ máy, nên nằm trong lưới giao diện (`npm run e2e`), không trong bộ đo thời gian chạy.

### Luật CSS

7. **Core FE không dùng `backdrop-filter`** ở bất kỳ đâu. **Lựa chọn của kiến trúc sư:** cấm toàn bộ thay vì chỉ trên bảng, danh sách — nền làm mờ đắt nhất khi nó nằm **trên** một vùng đang cuộn hay đang đổi: thanh trên dính, toolbar dính, lớp phủ của hộp thoại mở trên lưới. Một luật theo phạm vi phải xác định *phần tử nào chồng lên vùng cuộn*, khó kiểm và dễ lách; Core hôm nay không có chỗ nào cần nó.
8. **Mỗi khai báo `box-shadow` tối đa hai lớp.** Vòng focus vẽ bằng bóng hai lớp nằm trong hạn.
9. **Chuyển động chỉ trên `transform` và `opacity`** — khung hình của `@keyframes` và `transition-property` của phần tử trong vùng lưới. Không `transition: all`.
   - **Lựa chọn của kiến trúc sư — ngoại lệ có tên:** `color`, `background-color`, `border-color` chuyển tiếp tối đa 150 ms trên **một** control tương tác — nút, ô nhập — ngoài hàng và ô của lưới. Đó là chi phí vẽ lại một phần tử, prototype đã duyệt dùng nó cho nút, và cấm nó làm mọi hover thành tức thì. Hàng và ô của lưới đổi nền **không** chuyển tiếp.
   - Khối giảm chuyển động toàn cục giữ như hôm nay.

### Bundle

10. **Ngân sách bundle giữ nguyên số hôm nay.** Đợt này không thêm gói, và gỡ tầng tham số Horizon, lớp `core.fiori`, dữ liệu SAP-icons — CSS nhỏ đi, không lớn lên. Đo `ng build` production cuối W3 và cuối W6; nới hay siết chỉ theo số đo, theo `13-performance.md` §4.2, ghi số và lý do ở `05-gate.md` §8.11 và một dòng [`nhat-ky-quyet-dinh.md`](nhat-ky-quyet-dinh.md). Không nới trước khi đo.

### Chạy ở đâu

11. **Bộ đo thời gian chạy — quyết định 2–5 — chỉ chạy ở máy dev trong đợt này** (lựa chọn của kiến trúc sư, theo kế hoạch người dùng duyệt):
    - Một cấu hình Playwright riêng, chỉ Chromium — CDP và vết Chrome không có ở WebKit —, một script npm riêng; dựng trên `ng serve --configuration e2e` và dữ liệu giả của lưới giao diện. Tên tệp, thư mục do `test-engineer` đặt; đường dẫn vào khối `core-paths`.
    - Bộ đo cũng kiểm luật 7–9 trên trang thật: `backdrop-filter` đã tính bằng `none` ở mọi phần tử; số lớp của `box-shadow` đã tính; thuộc tính của `getAnimations()` và `transition-property` trong vùng lưới.
    - **Lên CI khi có số đo nền:** mười lượt chạy trên runner của job FE, trung vị của phép đổi trang chênh giữa lượt cao nhất và thấp nhất không quá 20 %. Ngưỡng CI có thể khác ngưỡng máy dev; chốt bằng một dòng nhật ký kèm số. Trước đó, cổng chỉ là máy dev: `frontend-expert` chạy cuối mỗi lượt chạm `DataGrid`, khung ứng dụng hay CSS toàn cục; `core-reviewer` đọc kết quả trong báo cáo lượt.
12. **Phép đo bố cục ổn định — quyết định 6 — là ca của lưới giao diện**, chạy cùng `npm run e2e`. Lưới chưa chạy ở CI ([`../../.claude/CLAUDE.md`](../../.claude/CLAUDE.md) §8); ngày lưới lên CI thì ca này lên theo.
13. **Luật CSS 7–9 không có cổng tĩnh ở CI** — [ADR-0114](0114-bo-so-no-luat-ve-rules-viec-ton-sang-issues-review-khong-sinh-viec-stop-chan-review-mot-lan-go-nhanh-chua-co-src.md): chưa có vi phạm thật nào trong `src/`. Review canh, bộ đo máy dev bắt trên trang thật. Kích hoạt: vi phạm thật đầu tiên tới được commit — khi đó thêm một mẫu vào bộ dò của F71, cùng phạm vi tệp.

### Luật sinh ra — dòng ở `RULES-FE.md` viết ở W5, mã cấp lúc đó

| Luật | Mức | Ép bằng gì | Trạng thái |
| --- | --- | --- | --- |
| Lưới ở cỡ trang 100 trong ngân sách DOM, đổi trang, cuộn của quyết định 2–4 | MUST | Bộ đo thời gian chạy, máy dev — chưa ở CI | `📐` tới khi bộ đo chạy, rồi `✅ một phần` |
| Tương tác của lưới không dịch chuyển bố cục — quyết định 6 | MUST | Ca lưới giao diện — chưa ở CI | `📐` tới khi ca chạy |
| Không `backdrop-filter`; bóng tối đa hai lớp; chuyển động chỉ `transform`, `opacity` trừ ngoại lệ có tên | MUST NOT | Review (`core-reviewer`); bộ đo máy dev — chưa có cổng tĩnh | `🕳️`, kích hoạt ở quyết định 13 |

## Phương án đã cân nhắc và vì sao loại

### Phương án A — Không ngưỡng thời gian chạy; chỉ ngân sách bundle và review

Đây là phương án đơn giản nhất.

**Được:** không bộ đo mới, không số phụ thuộc máy.

**Mất:** prototype đã cho thấy cỡ trang quyết thời gian đổi trang theo gần tỉ lệ thuận; không ngưỡng thì một lần thêm cột hay thêm phần tử mỗi ô đẩy lưới qua 200 ms mà không ai thấy trên máy dev mạnh.

**Vì sao loại:** `13-performance.md` §8 — máy dev mạnh là điều kiện tốt nhất; người dùng duyệt cổng hiệu năng.

### Phương án B — Bộ đo thời gian chạy ở CI ngay

**Được:** không phụ thuộc ai nhớ chạy.

**Mất:** chưa có số đo nền trên runner; ca lúc xanh lúc đỏ là nguồn bất định mà `05-gate.md` §6.5 đã ghi bài học.

**Vì sao loại:** một cổng đỏ ngẫu nhiên là cổng người ta tắt.

### Phương án C — Cỡ trang tối đa 200, ngưỡng DOM 3.500

**Được:** khớp trần `200` của API.

**Mất:** đổi trang ở CPU 4× đo được 378 ms trên JS thuần; Angular chỉ thêm chi phí.

**Vì sao loại:** vượt ngưỡng tương tác ngay trên bản rẻ nhất.

### Phương án D — Cuộn ảo để cho phép trang lớn

**Mất:** ba bài toán của `13-performance.md` §7.

**Vì sao loại:** ADR-0145 phương án C.

### Phương án E — Chỉ cấm `backdrop-filter` trên bảng và danh sách

**Được:** đúng câu chữ của yêu cầu ban đầu; để ngỏ nền mờ cho hộp thoại.

**Mất:** luật phải định nghĩa *phần tử chồng lên vùng cuộn* — phép kiểm đi ngược chuỗi tổ tiên và phần tử dính; lớp phủ mờ của hộp thoại mở trên lưới vẫn tốn mỗi khung.

**Vì sao loại:** quyết định 7.

### Phương án F — Cấm mọi chuyển tiếp màu

**Được:** một câu luật không ngoại lệ.

**Mất:** mọi hover thành tức thì, khác prototype đã duyệt, để tiết kiệm một lần vẽ lại của một phần tử.

**Vì sao loại:** quyết định 9.

## Hệ quả

### Tích cực

- Trần cỡ trang có lý do đo được, không là số đoán.
- Bố cục ổn định thành một phép đo 0px, không là một mong muốn.
- Ba luật CSS chặn đúng ba thứ ngôn ngữ iOS dễ kéo vào.

### Tiêu cực

| Cái giá | Nghĩa là |
| --- | --- |
| **Ngưỡng chưa xác minh trên máy yếu thật** | CPU chậm 4 lần trên máy mạnh không phải máy cũ thật; thử máy thật là việc của người dùng |
| **Số nền đo trên JS thuần** | Angular có thể vượt 200 ms ở cỡ 100 ngay lần đầu; khi đó tối ưu dựng hàng trước, hạ trần cỡ trang sau |
| **Cổng thời gian chạy phụ thuộc người nhớ chạy** | Tới khi lên CI, lượt quên chạy thì không ai biết |
| **Đo khoảng khung bằng `requestAnimationFrame`** | Không thấy giật ở luồng kết hợp; vết Chrome chỉ để đọc tay |
| **Cấm `backdrop-filter` toàn bộ** | Một thiết kế nền mờ hợp lệ về sau phải lật luật bằng ADR |
| **Chỗ giữ sẵn và chiều cao cố định** | Bố cục ổn định đổi lấy khoảng trống thấy được ở trạng thái rỗng |

### Dấu hiệu quyết định này bắt đầu sai

- Lượt đầu trên Angular vượt 200 ms ở cỡ 100 mà tối ưu dựng hàng không đưa về được.
- Người dùng báo giật trên máy cũ khi bộ đo máy dev xanh.
- Mười lượt trên runner chênh quá 20 % — số trên CI không dùng được làm cổng.

### Rút lui nếu sai

1. **Ngưỡng sai:** đo lại, đổi số bằng một dòng nhật ký kèm số đo; trần cỡ trang đổi theo, ADR-0145 quyết định 3 đọc số ở đây.
2. **Bộ đo bất định:** hạ thành báo cáo không đỏ, giữ ca bố cục ổn định — phần tất định.
3. **Cần nền mờ:** ADR mới đổi quyết định 7, kèm số đo khung với nền mờ trên lưới.

## Sáu câu hỏi trước khi chấp nhận

| # | Câu hỏi | Trả lời |
| --- | --- | --- |
| 1 | Vấn đề thật, đã đo chưa | Đã đo trên prototype — bảng *Bối cảnh*. **Chưa đo:** Angular; máy yếu thật; runner CI |
| 2 | Phương án đơn giản hơn, vì sao không đủ | A — chỉ bundle và review — không thấy được lưới chậm dần trên máy dev mạnh |
| 3 | Chi phí vận hành thêm | Một cấu hình Playwright, một script, các ca đo; chạy tay ở máy dev mỗi lượt chạm lưới |
| 4 | Ai bảo trì | `test-engineer`: bộ đo, ca bố cục. `frontend-expert`: chạy cuối lượt. Kiến trúc sư: ngưỡng, điều kiện lên CI. Người dùng: thử máy cũ |
| 5 | Rút lui thế nào | Mục *Rút lui nếu sai* — đổi số bằng nhật ký; hạ bộ đo thành báo cáo |
| 6 | Có buộc Core biết nghiệp vụ không | Không — phép đo dùng màn người dùng làm mẫu vì nó có nhiều cột nhất, không biết nghiệp vụ của nó |

## Bảng chuyển tiếp — có thật hôm nay → sẽ thành

**Lượt viết ADR này sửa:** tệp này, [`muc-luc.md`](muc-luc.md).

| Có thật hôm nay | Sẽ thành | Khi nào | Ai |
| --- | --- | --- | --- |
| Không phép đo thời gian chạy nào dưới `src/FE/e2e/` | Bộ đo máy dev — quyết định 2–5, 11 | W5 | `test-engineer` |
| Không ca bố cục ổn định | Ca lưới giao diện — quyết định 6 | W5, cùng `DataGrid` | `test-engineer` |
| Ngân sách ở `src/FE/angular.json` | Giữ; đo cuối W3, W6 | W3, W6 | `frontend-expert` |
| `13-performance.md` §10 *Áp dụng* không có ngưỡng thời gian chạy | Trỏ ADR này | W2 | Chủ tệp |

## Liên quan

- [ADR-0145](0145-mot-datagrid-phan-trang-so-phia-may-chu-toolbar-cau-hinh-khai-bao-chon-theo-id-qua-trang-thay-table-data-table-va-tai-them.md) — cỡ trang, bố cục ổn định.
- [`../wiki-core/fe/13-performance.md`](../wiki-core/fe/13-performance.md) §4, §7, §8; [`../wiki-core/fe/trien-khai/05-gate.md`](../wiki-core/fe/trien-khai/05-gate.md) §6.5, §8.11.
