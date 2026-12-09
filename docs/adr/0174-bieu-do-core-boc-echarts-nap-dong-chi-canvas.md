---
kind: quyet-dinh
scope: core
verified: chua-doi-chieu
---

# ADR-0174 — Biểu đồ của Core là `core-chart` bọc Apache ECharts 6.1.0 sau API riêng của Core: nạp bằng `import()` động sau lần vẽ đầu, chỉ Canvas, màu, cỡ và chuyển động đọc từ token lúc chạy; tiêu đề, chú giải, bảng số là HTML của Core; không kiểu nào của ECharts lọt ra ngoài thư mục `chart`

> **Trạng thái:** Đã chấp nhận (2026-11-27) · Bổ sung bởi [ADR-0176](0176-nhanh-du-an-manager-green-mot-module-nong-nghiep-go-trung-tam-sau-khi-commit-db-dev-rieng-mau-xanh-la-qua-bang-token-sau-pha.md) (2026-11-28)

## Bối cảnh

### Người dùng chốt ngày 2026-11-27

| Người dùng chốt | Ghi ở |
| --- | --- |
| Bỏ menu *Báo cáo nhanh* của module `trung-tam`; nội dung thành trang chủ doanh thu — nghiệp vụ ở [`../../spec/trung-tam-day-them/trang-chu/business-rules.md`](../../spec/trung-tam-day-them/trang-chu/business-rules.md), câu Q-53…Q-68 duyệt theo đề xuất mặc định của BA | Không ở ADR này — cách ghép trang chủ là một dòng [`nhat-ky-quyet-dinh.md`](nhat-ky-quyet-dinh.md) cùng ngày |
| Thêm component biểu đồ vào Core, bọc **Apache ECharts** — chọn sau khi xem bản xem trước hai cách (ECharts, SVG tự dựng) cùng số đo dữ liệu lớn | Quyết định 1 |
| Lý do chọn: dữ liệu có thể lên vài chục nghìn điểm; ECharts có sẵn thu phóng và chọn vùng | Quyết định 1, 9 |
| Chấp nhận hai cái giá: hoạt cảnh không nảy đúng như mức Rõ; gói tăng thêm | Quyết định 4, 7 |

Câu Q-69 của BA ([`../../spec/trung-tam-day-them/README.md`](../../spec/trung-tam-day-them/README.md) §7) ghi *người dùng chưa chọn* — đã chọn ngày 2026-11-27, như bảng trên.

### Hai điều đã có trước

- [ADR-0019](0019-ba-component-nang-thuoc-core.md) xếp biểu đồ vào Core, **đi trước** ngưỡng hai module của [`../kien-truc-core-module.md`](../kien-truc-core-module.md) §4.2, kèm ba ràng buộc. Ràng buộc 1 dựa trên spec cũ: mọi biến thể trừ `line` tự dựng HTML/CSS, thư viện chỉ cho `line`. [`../wiki-core/fe/12-charting.md`](../wiki-core/fe/12-charting.md) §2.4 cho cài thư viện *khi màn đầu tiên cần*, bằng một ADR.
- Spec `Chart` rút ngày 2026-11-10 theo TK-D8 ([ADR-0131](0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) quyết định 5), chờ NXT có thiết kế biểu đồ — [`../Design/Components/Chart.md`](../Design/Components/Chart.md) mang `kind: lich-su`. Điều kiện *chờ NXT* hết từ khi [ADR-0143](0143-nguon-hinh-thuc-ios-don-gian-tu-dung-tren-token-va-cdk-bo-fiori-nxt-ha-co-tep-sinh-go-cong-cu-chep-mat-do-gon-menu-thu-hep.md) bỏ NXT làm nguồn hình; nguồn hình nay là HIG dịch sang web ([ADR-0153](0153-nguon-hinh-thuc-la-apple-hig-components-dich-sang-web-muc-macos-la-chuan-luat-web-giu-tren-hig-khong-vat-lieu-kinh-khong-tai-san-apple.md)). [ADR-0131](0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) quyết định 6: bọc thư viện chuyên dụng, mỗi ca một ADR, ADR chốt thư mục và luật giới hạn chỗ import bằng mã luật mới.

### Hiện trạng đọc ngày 2026-11-27

| Đo gì | Kết quả |
| --- | --- |
| Phụ thuộc FE | `src/FE/package.json`, mục `dependencies` ghim chính xác, chuỗi `"@angular/cdk": "21.2.14"`; `grep -c echarts src/FE/package.json src/FE/package-lock.json` ra `0` ở cả hai |
| Ngân sách | `src/FE/angular.json`: `initial` cảnh báo 600 kB, lỗi 700 kB; `any` — từng tệp kết xuất — chuỗi `"maximumWarning": "450kB"`, lỗi 700 kB; số đo và lý do ở [`../wiki-core/fe/trien-khai/05-gate.md`](../wiki-core/fe/trien-khai/05-gate.md) §8.11 |
| Component biểu đồ, token biểu đồ | Không có: `src/FE/src/app/shared/components/` không có thư mục `chart`; `grep -rn -e '--chart' src/FE/src` không in gì |
| Token được tha của F11 | `LOCALE_ID`, `TranslateService` ở nhóm *Môi trường* — [`../wiki-core/fe/trien-khai/05-gate.md`](../wiki-core/fe/trien-khai/05-gate.md):483, :484; `ElementRef`, `DestroyRef`, `DOCUMENT`, `PendingTasks` ở nhóm *DOM, vòng đời* cùng bảng |
| Hợp đồng theme | `src/FE/src/app/core/theme/theme.service.ts`, chuỗi `goc.setAttribute('data-core-color', moi);`; dịch vụ chỉ phơi `readonly preference`, không phơi chế độ đang hiển thị |
| Giảm chuyển động | F63 ([`../RULES-FE.md`](../RULES-FE.md):75) là khối CSS; câu cuối: chuyển động do JavaScript (loại 3) nằm ngoài luật, khai ở spec component |
| Ranh giới import của thư viện | `src/FE/eslint.config.js` không có `no-restricted-imports` — `grep -c` ra `0` |
| Phát hiện thay đổi | `src/FE/src/app/app.config.ts`, chuỗi `provideZonelessChangeDetection(),`; `angular.json` không cấu hình SSR |
| CSP | Chế độ chỉ báo cáo, `style-src 'self' 'unsafe-inline'` — [`../wiki-core/fe/14-security.md`](../wiki-core/fe/14-security.md):113, :115 |

### Số đo của bản xem trước — thư mục xem trước của phiên, bị `.gitignore` loại, không nằm trong git

Chromium 158, GPU Intel UHD 630 qua ANGLE, CPU chậm 4 lần, trung vị ba lần — bảng số đo của bản xem trước:

| Cách, biểu đồ | 1k điểm — vẽ xong ms / long task ms | 10k | 50k |
| --- | --- | --- | --- |
| ECharts, đường, `sampling: 'lttb'` | 141 / 125 | 174 / 167 | 296 / 282 |
| ECharts, tán xạ, `large`, `progressive` | 135 / 119 | 247 / 188 | 372 / 335 — 10 khung quá 25 ms |
| SVG tự dựng tối ưu, đường | 35 / 0 | 52 / 0 | 61 / 54 |
| SVG tự dựng tối ưu, tán xạ | 35 / 0 | 78 / 73 | 189 / 177 |

Rê chuột trên ECharts: 0 ms long task ở mọi cỡ. Gói ECharts 6.1.0 đã lọc, esbuild minify — gồm cột, đường, tròn, tán xạ, lưới, chú thích nổi, chú giải, tiêu đề, `markArea`, `markLine`, `aria`: Canvas 202 KB gzip; Canvas cộng SVG 210 KB; bản đầy đủ 360 KB.

**Giới hạn của số đo, nói thẳng:** chỉ đo gzip, **chưa đo kích thước thô** — đơn vị mà ngân sách `any` đọc; chưa đo trong Angular; bộ thành phần đo không có thu phóng, chọn vùng; một máy dev mạnh, CPU chậm giả lập.

**Giới hạn của ECharts mà bản xem trước báo:** không nhận chuỗi `cubic-bezier` làm đường cong; không có nhánh mờ ngắn khi giảm chuyển động — bản xem trước đặt `animation: false`; màu không hiểu `var()`, `color-mix()`; chú giải vẽ trong canvas, không phải nút cho bàn phím; `aria` tự sinh câu mô tả, không có bảng số.

## Quyết định

### Thư viện và chỗ đặt

1. **Người dùng chốt: component biểu đồ của Core bọc Apache ECharts, một bộ vẽ cho mọi loại biểu đồ.** Vế *mọi biến thể trừ `line` tự dựng HTML/CSS* của ràng buộc 1 ADR-0019 hết hiệu lực; vế *thư viện không vào bundle khởi động, nạp theo yêu cầu* giữ — quyết định 4.
2. **Kiến trúc sư chốt chỗ và tên:** thư mục `src/FE/src/app/shared/components/chart/`, selector `core-chart`, lớp `CoreChart`; `public-api.ts` chỉ xuất kiểu của Core. Component là dumb theo F11: chỉ inject token đã có ở bảng được tha — không thêm dòng nào vào bảng.

### API — không lộ ECharts

3. **Kiến trúc sư chốt nguyên tắc; tên input, output, kiểu cụ thể do spec `Chart` mới — `design-expert` — và `frontend-expert` đặt theo checklist §6.1 của [`../wiki-core/fe/05-component-library.md`](../wiki-core/fe/05-component-library.md).**
   - **Không `EChartsOption`, không kiểu, sự kiện, tên tham số nào của ECharts** trong API; `import type` từ ECharts cũng chỉ trong thư mục `chart`.
   - **Dữ liệu là mảng thường của Core:** chuỗi mang id, nhãn đã dịch, loại — cột, đường, tròn; cột chồng, vùng, chiều ngang là thuộc tính —, giá trị số hoặc `null`; trục phân loại nhận nhãn, trục thời gian nhận mốc ngày. Tán xạ thêm khi một spec màn cần.
   - **`null` là *chưa có dữ liệu*, không bao giờ là `0`:** đường đứt khoảng, bảng và chú thích nổi ghi câu *chưa có dữ liệu* ([`../wiki-core/fe/12-charting.md`](../wiki-core/fe/12-charting.md) §7).
   - **Màu là tên tông trong danh sách đóng** mà spec `Chart` khai, ánh xạ sang token ngữ nghĩa; gán theo chuỗi hoặc theo điểm. Nơi dùng không truyền mã màu hay tên biến CSS.
   - **Định dạng số do nơi dùng truyền** bằng hàm dựng từ cơ chế định dạng của Core: giá trị đầy đủ cho chú thích nổi, bảng; nhãn trục được rút gọn. Mặc định của component dùng `LOCALE_ID`.
   - **Chú thích nổi chỉ là chữ:** Core dựng từ nhãn chuỗi và giá trị đã định dạng, cộng các hàng phụ `{ nhãn, giá trị }` nơi dùng tính; mọi chuỗi được thoát HTML trước khi vào chú thích. Nơi dùng không bao giờ truyền HTML — tên lớp, tên học sinh do người dùng gõ.
   - **Bản đầu chỉ phơi thứ trang chủ cần:** nhấn một vị trí trên trục phân loại — tháng đang chọn. Sự kiện bấm điểm, đường tham chiếu, thu phóng, chọn vùng thêm khi một spec màn cần (§2.3 cùng tệp); sự kiện mang id chuỗi, chỉ số, giá trị — không mang tham số sự kiện của ECharts.

### Nạp và ngân sách

4. **Kiến trúc sư chốt nạp trễ hai tầng:**
   - Mã Angular của `core-chart` nhỏ, nằm trong chunk lười của màn dùng nó (D26).
   - **Thư viện nạp bằng `import()` động** một tệp nạp trong thư mục `chart`: tệp đó import `echarts/core`, ba loại biểu đồ của quyết định 3, lưới, chú thích nổi, `markArea`, bộ vẽ Canvas, gọi `use` một lần. Lời gọi chạy sau lần vẽ đầu của component (`afterNextRender`), mang một việc chờ của `PendingTasks`; trong lúc chờ component ở trạng thái đang tải, nên thẻ số, bảng của màn hiện trước biểu đồ. Nạp hỏng thì trạng thái lỗi của component, theo đường lỗi tải chunk sẵn có của Core.
   - **Không đăng ký** chú giải, tiêu đề, `aria`, `markLine`, thu phóng, chọn vùng, hộp công cụ, bộ vẽ SVG. Thêm một thành phần là một lượt có spec cần nó, kèm đo lại.
   - **Ngân sách:** `initial` không đổi. Chunk của thư viện chịu `any` — cảnh báo 450 kB, lỗi 700 kB thô. `frontend-expert` đo ở build đầu bằng bước 4b của [`../wiki-core/fe/trien-khai/05-gate.md`](../wiki-core/fe/trien-khai/05-gate.md) §5, ghi số thô và truyền vào §8.11 cùng tệp. Vượt 700 kB: tách tệp nạp thành hai `import()` — lõi kèm bộ vẽ, loại biểu đồ kèm thành phần; vẫn vượt thì dừng, hỏi người dùng. Không nới trước khi đo ([ADR-0146](0146-ngan-sach-hieu-nang-fe-co-trang-toi-da-100-dom-luoi-3000-do-cpu-4x-tren-may-dev-cam-backdrop-filter-bong-hai-lop.md) quyết định 10).
5. **Kiến trúc sư chốt: chỉ bộ vẽ Canvas, không input chọn SVG.** Canvas đo được ở bản xem trước; SVG không cứu trợ năng — vẫn cần bảng số —, tạo một nút DOM mỗi điểm ở dữ liệu lớn và thêm khoảng 8 KB gzip. Màn đầu tiên cần SVG — in vector, chẳng hạn — thì ADR mới.

### Token

6. **Kiến trúc sư chốt cầu nối token, một tệp trong thư mục `chart`:**
   - **Màu:** gán `var(--token)` cho một phần tử dò, đọc màu đã tính, chuẩn hoá qua một canvas 1×1 ra `rgba()` mà ECharts hiểu — cách của bản xem trước.
   - **Cỡ, nét, bo góc, khoảng đệm, cỡ chữ, họ phông** cũng đọc từ token lúc chạy, ra số điểm ảnh. Mã dựng cấu hình không mang literal hình nào; token tầng component nằm ở partial `_token.scss` của `chart` (F73).
   - **Vẽ lần đầu sau `document.fonts.ready`**, để nhãn trục đo đúng phông Inter.
   - **Giải lại và vẽ lại** khi thuộc tính `data-core-color` của phần tử gốc đổi — `MutationObserver` qua `DOCUMENT` —, khi `prefers-color-scheme` đổi, khi `forced-colors` đổi. Không inject `ThemeService`: nó không có trong bảng được tha, và `preference` không cho biết chế độ thật khi người dùng chọn theo hệ điều hành.
   - Tệp cầu nối là tệp TypeScript duy nhất dựng chuỗi màu. Bộ dò F71 bắt nó thì thêm **đúng một** dòng miễn theo tên tệp ở bảng miễn trừ §8 của `05-gate.md`, kèm lý do này.

### Chuyển động

7. **Kiến trúc sư chốt ánh xạ:**
   - Biểu đồ là **vai chuyển động riêng** theo [ADR-0173](0173-nhanh-du-an-chuyen-dong-muc-ro-tran-350-ms-chieu-ra-theo-duong-dong-cua-cdk-chuyen-trang-view-transitions-goc-do-tren-gpu-vuot-ngan-sach-thi-giam-dung-cho.md) quyết định 8: thời lượng vào, thời lượng cập nhật, bước lần lượt, đường cong vào. `design-expert` đặt tên, giá trị ở `DESIGN.md` §12; component đọc lúc chạy, không mang số.
   - **Trần của ADR-0173 quyết định 2:** một chuyển động tối đa 350 ms; lần lượt tối đa mười phần tử, phần tử thứ mười một trở đi trễ như phần tử thứ mười; trễ của phần tử thứ mười cộng thời lượng vào không quá 700 ms — giá trị ở bảng token phải thoả cả hai.
   - **Đường cong:** `frontend-expert` thử trước một hàm `(k) => số` tính từ `cubic-bezier` của token làm `animationEasing` — chưa kiểm ECharts 6.1.0 có nhận hàm không. Nhận thì dùng hàm, nảy đúng token. Không nhận thì tên gần nhất: đường cong vượt 1 → `backOut`, còn lại → `cubicOut`. Kết quả ghi một dòng nhật ký.
   - **Tắt hoạt cảnh khi tổng số điểm quá 1.000** — ngưỡng của bản xem trước.
   - **Giảm chuyển động:** `animation: false`, đọc `matchMedia('(prefers-reduced-motion: reduce)')` và nghe đổi. Khung biểu đồ hiện bằng mờ CSS: trên nhánh dự án khung mang dấu `data-core-fade`, mờ 100 ms theo ADR-0173 quyết định 6; nơi không có dấu miễn đó, khối F63 làm khung hiện ngay.
   - **Không ngoại lệ có tên với F63:** hoạt cảnh canvas chạy bằng JavaScript, F63 tự khai nằm ngoài nó; spec `Chart` khai nhánh giảm chuyển động như F63 đòi. F64 không chạm — ECharts không dùng bộ chạy hoạt ảnh của Angular.

### Trợ năng

8. **Kiến trúc sư chốt:**
   - **Khung** mang `role="figure"`, nhãn và câu tóm tắt qua `aria-labelledby`, `aria-describedby`. Câu tóm tắt là input bắt buộc khi biểu đồ mang thông tin; nơi dùng tính từ chính dữ liệu đang vẽ (12-charting §4.1). Canvas và chú thích nổi mang `aria-hidden="true"`.
   - **Bảng số ẩn** dựng từ cùng input, cùng hàm định dạng, ẩn bằng lớp chỉ-cho-trình-đọc của Core — không `display: none`. Tối đa **100 hàng** — cùng lý do DOM với trần cỡ trang của ADR-0146 quyết định 1. Nhiều hơn thì bảng tóm tắt mỗi chuỗi — số điểm, nhỏ nhất, lớn nhất, đầu, cuối —, và spec màn phải chỉ chỗ đọc đủ dữ liệu.
   - **Chú giải là HTML của Core**, cạnh khung. Spec cho bật, tắt chuỗi thì mỗi mục là `<button aria-pressed>`; ẩn chuỗi là dựng lại cấu hình không có chuỗi đó. Còn lại là danh sách thường.
   - **Tiêu đề và nhãn giữa vòng tròn** là HTML của Core, không là tiêu đề của ECharts.
   - **Màu không là kênh duy nhất:** nét, ký hiệu, nhãn trực tiếp do spec `Chart` khai (12-charting §4.2).
   - **Chú thích nổi chỉ cho con trỏ.** Người dùng bàn phím đọc bảng số — *Tiêu cực*.

### Dữ liệu lớn

9. **Kiến trúc sư chốt: component tự bật tuỳ chọn dữ liệu lớn theo số điểm; nơi dùng không truyền tuỳ chọn nào.**
   - Đường, vùng: `sampling: 'lttb'`, không vẽ ký hiệu điểm. Cột: `large` khi quá ngưỡng. Tán xạ, khi thêm: `large`, `progressive`. Giá trị khởi đầu của bản xem trước: `largeThreshold` 500, `progressive` 4.000, `progressiveThreshold` 3.000.
   - **Phạm vi đã đo: tối đa 50.000 điểm một biểu đồ.** Màn cần hơn thì đo trước khi dựng.
   - **Thu phóng, chọn vùng chưa vào bản đầu:** trang chủ vẽ 12 tháng, không cần. Màn đầu tiên cần thì một lượt thêm input, đăng ký thành phần, đo lại chunk, và dựng điều khiển HTML tương đương cho bàn phím — thanh trượt trong canvas không nhận phím.

### Vòng đời

10. **Kiến trúc sư chốt:**
    - `init` khi thư viện đã về **và** khung có bề rộng lớn hơn 0; khung đang ẩn — thẻ chưa mở — thì chờ.
    - `ResizeObserver` trên khung gọi `resize()`; không nghe `window` — thanh bên thu gọn đổi bề rộng khung mà không đổi cửa sổ.
    - Input đổi: dữ liệu chỉ đổi giá trị thì gộp để có hoạt cảnh cập nhật; đổi cấu trúc — số chuỗi, loại — thì thay toàn bộ.
    - Huỷ: `dispose()`, gỡ mọi bộ nghe. Huỷ trước khi thư viện về thì không `init`.
    - Ứng dụng không zone, nên không cần chạy ngoài vùng Angular. SSR: không áp dụng — ứng dụng không SSR, `afterNextRender` chỉ chạy ở trình duyệt.

### Phiên bản, luật, nhánh

11. **Kiến trúc sư chốt phiên bản:** `"echarts": "6.1.0"` ghim chính xác ở `dependencies` của `src/FE/package.json`; `zrender` theo khoá. Sau khi `frontend-expert` cài, trước commit đầu: kiến trúc sư đọc `LICENSE`, `NOTICE` trong gói `echarts` và `zrender` đúng phiên bản khoá, ghi một dòng nhật ký — cùng tinh thần F77, dù F77 chỉ phủ tài sản. `frontend-expert` báo `npm ls zrender tslib` trong lượt. Nâng phiên bản là một lượt có chủ đích: đo lại chunk, chạy lại spec `Chart`.
12. **Luật mới F88:** `echarts`, `zrender` và mọi đường con chỉ được import trong `src/FE/src/app/shared/components/chart/`; giá trị chỉ qua `import()` động. `🕳️`, review canh — [ADR-0114](0114-bo-so-no-luat-ve-rules-viec-ton-sang-issues-review-khong-sinh-viec-stop-chan-review-mot-lan-go-nhanh-chua-co-src.md): chưa có vi phạm. Kích hoạt: vi phạm thật đầu tiên tới commit — thêm `no-restricted-imports` vào `src/FE/eslint.config.js`, miễn thư mục `chart`, và đưa rule vào danh sách cấm tắt của F3.
13. **Thi công trước trên nhánh `projects/trung-tam-day-them/dev`.** Trên nhánh, luật 1 của [ADR-0016](0016-phan-phoi-core-bang-clone.md) tạm hoãn cho đúng các tệp Core của biểu đồ: thư mục `chart`, khoá dịch Core của nó, token biểu đồ ở `DESIGN.md` và tệp CSS sinh. Gộp về `main` là việc người dùng chốt. Component không đọc gì riêng của nhánh: giá trị token khác nhau giữa nhánh và `main` là việc của bảng token.
14. **Spec `Chart` sống mới** do `design-expert` viết theo trang Charts của HIG dịch sang web (ADR-0153), không từ bản lịch sử. Bảng màu biểu đồ ở `DESIGN.md` qua người dùng duyệt. Cột *Nền* của [`../Design/COMPONENTS.md`](../Design/COMPONENTS.md) thêm giá trị cho component bọc thư viện. Cổng §28 của `check-docs.sh` đòi spec sống và hàng §3.2 có trước khi thư mục `chart` có.

## Phương án đã cân nhắc và vì sao loại

### Phương án A — SVG tự dựng

**Được:** nhanh hơn ECharts ở mọi hàng đã đo — 50k tán xạ 177 ms long task so 335 ms —; không phụ thuộc; màu đọc `var()` thẳng, đổi theme không vẽ lại; có DOM.

**Mất:** thu phóng, chọn vùng, trục thời gian, chọn nhãn chống chồng, chú thích nổi theo con trỏ là một khối mã repo phải giữ; mỗi loại biểu đồ mới là một lượt viết vẽ.

**Vì sao loại:** người dùng chọn ECharts sau khi xem cả hai cùng số đo.

### Phương án B — Lai: cột, tròn bằng HTML/CSS; ECharts chỉ cho đường và dữ liệu lớn

Đây là khuôn của ràng buộc 1 ADR-0019.

**Được:** màn chỉ có cột, tròn không tải thư viện.

**Mất:** hai bộ vẽ — hai kiểu trục, chú thích nổi, đường trợ năng, hai bộ test.

**Vì sao loại:** trang chủ có biểu đồ đường tỉ lệ đi học, nên vẫn nạp ECharts ngay trên trang đầu; khuôn lai không tiết kiệm gì ở màn duy nhất đang cần, và nhân đôi phần phải giữ.

### Phương án C — Input nhận `EChartsOption` thô

Đây là phương án đơn giản nhất cho người dựng component.

**Được:** mọi tính năng của ECharts ngay, không phải thiết kế API.

**Mất:** màn phụ thuộc thẳng thư viện; đổi thư viện là sửa mọi màn; màu hex, HTML trong chú thích lọt vào qua cấu hình.

**Vì sao loại:** luật bọc của [`../wiki-core/fe/05-component-library.md`](../wiki-core/fe/05-component-library.md) §2.1, ADR-0131 quyết định 6.

### Phương án D — Đặt component trong module `trung-tam`

**Được:** đúng ngưỡng hai module; không tệp Core nào trên nhánh đổi; không phải tạm hoãn luật 1 của ADR-0016.

**Mất:** dự án sau dựng lại, hoặc nâng lên Core khi đã bám từ vựng của module đầu — đúng kịch bản phương án A của ADR-0019 cảnh báo.

**Vì sao loại:** ADR-0019 đã xếp biểu đồ vào Core và đã trả cái giá đi trước ngưỡng; người dùng yêu cầu đặt ở Core.

### Phương án E — Nạp bản đầy đủ `echarts`

**Được:** không danh sách thành phần phải giữ.

**Mất:** 360 KB gzip so 202 KB.

**Vì sao loại:** khoảng 160 KB gzip cho thứ không màn nào dùng.

### Phương án F — Dùng chú giải, tiêu đề, `aria` của ECharts

**Được:** ít mã HTML; bản xem trước đã dựng.

**Mất:** chú giải không nhận bàn phím; chữ trong canvas không đổi theo khoá dịch lúc chạy; câu `aria` tự sinh không có bảng số, không phải câu kết luận.

**Vì sao loại:** quyết định 8.

### Phương án G — Inject `ThemeService` để biết đổi theme

**Được:** không đọc thuộc tính DOM của hợp đồng theme.

**Mất:** thêm một token vào bảng được tha của F11; `preference` không cho biết chế độ thật khi theo hệ điều hành.

**Vì sao loại:** thuộc tính `data-core-color` và truy vấn hệ điều hành là đúng hai nguồn làm token đổi giá trị.

### Phương án H — Dựng cổng ESLint cho F88 ngay

**Được:** bắt được import sai trước review.

**Mất:** một cổng mới khi chưa có vi phạm.

**Vì sao loại:** ADR-0114.

## Hệ quả

### Tích cực

- Một bộ vẽ cho mọi loại biểu đồ, thu phóng, chọn vùng có sẵn khi màn cần.
- Màn chỉ thấy API của Core: đổi thư viện là viết lại thư mục `chart`, màn không sửa.
- Dự án không vẽ biểu đồ không tải byte nào của thư viện.
- Không dữ liệu nào được sinh ra: mọi bước rút lui là đổi mã.

### Tiêu cực

| Cái giá | Nghĩa là |
| --- | --- |
| **Gói thêm khoảng 200 KB gzip ngay trên trang đầu** | Người có khoá xem trang chủ doanh thu tải chunk ECharts ngay sau đăng nhập. Mạng chậm thấy biểu đồ đang tải lâu hơn thẻ số. Kích thước thô chưa đo — có thể chạm cảnh báo 450 kB của `any` |
| **Chậm hơn phương án đã đo** | SVG tự dựng nhanh hơn ở mọi hàng; ECharts 50k tán xạ cho long task khoảng 335 ms và 10 khung quá 25 ms ở CPU 4× — một cú bấm lúc đó chờ |
| **Hoạt cảnh có thể lệch token** | Hàm đường cong không được nhận thì nảy bằng `backOut`, không đúng `cubic-bezier` của token |
| **Giảm chuyển động không mờ trong canvas** | Canvas hiện ngay; chỉ khung mờ bằng CSS |
| **Cầu nối màu là mã phải giữ** | Đổi theme là giải lại và vẽ lại. Chế độ tương phản cưỡng bức có thể trả cùng một màu hệ thống cho mọi chuỗi — chuỗi chỉ còn phân biệt bằng nét, ký hiệu, nhãn; spec `Chart` phải khai |
| **Bàn phím không có chú thích nổi** | Người dùng bàn phím đọc bảng số; trên 100 điểm chỉ có bảng tóm tắt |
| **Hai gói theo mọi dự án clone Core khi gộp `main`** | `echarts`, `zrender` nằm trong `package.json` dù dự án không vẽ biểu đồ; `echarts` có thể kéo một bản `tslib` riêng — chưa kiểm |
| **CSP** | Chú thích nổi đặt style nội tuyến, dựa vào `style-src 'unsafe-inline'` đang nới; ngày CSP chặn thật phải xử lý cùng mọi style nội tuyến khác |
| **Đi trước ngưỡng hai module** | Hôm nay một module dùng; cái giá của ADR-0019 giữ nguyên, nay có thêm một phụ thuộc |
| **Nhánh lệch `main` thêm tệp Core** | Thư mục `chart`, khoá dịch, token. Mỗi lần gộp `main` vào nhánh là thêm chỗ xung đột |

### Dấu hiệu quyết định này bắt đầu sai

- Chunk của thư viện vượt 700 kB thô sau khi đã tách hai `import()`.
- Người dùng máy yếu báo trang chủ giật hay chậm lúc biểu đồ vẽ.
- Spec màn thứ hai cần một khả năng chỉ có được bằng cách lộ cấu hình ECharts.
- Một màn cần quá 50.000 điểm.
- Dự án thứ hai dựng xong không dùng biểu đồ — điều kiện lật 1 của ADR-0019.

### Rút lui nếu sai

1. **Đổi bộ vẽ** — sang SVG tự dựng, phương án A: giữ API, viết lại bên trong thư mục `chart`, gỡ hai gói, gỡ F88. Màn không sửa. Một tới vài lượt `frontend-expert` cộng spec của `test-engineer`.
2. **Chunk quá ngân sách:** tách `import()` — quyết định 4 —; còn vượt thì người dùng chọn nới `any` hay bỏ bớt loại biểu đồ.
3. **Bỏ biểu đồ khỏi Core:** dời thư mục `chart` vào module, khoá dịch sang `public/i18n-app/`, token sang tệp ghi đè của dự án; ADR mới lật ADR-0019 phần biểu đồ.

## Sáu câu hỏi trước khi chấp nhận

| # | Câu hỏi | Trả lời |
| --- | --- | --- |
| 1 | Vấn đề thật, đã đo chưa | Trang chủ doanh thu cần biểu đồ — người dùng chốt, spec TC duyệt. Đã đo trên bản xem trước: thời gian vẽ, long task, gzip. **Chưa đo:** kích thước thô; trong Angular; máy yếu thật; ECharts có nhận hàm đường cong không |
| 2 | Phương án đơn giản hơn, vì sao không đủ | C — `EChartsOption` thô — đơn giản nhất, trái luật bọc. A — SVG — người dùng không chọn |
| 3 | Chi phí vận hành thêm | Hai gói phải nâng; cầu nối token; tệp nạp và danh sách thành phần; đo lại chunk mỗi lần thêm thành phần hay nâng phiên bản; một dòng đọc giấy phép mỗi phiên bản |
| 4 | Ai bảo trì | `frontend-expert`: thư mục `chart`, cầu nối, đo chunk. `design-expert`: spec `Chart`, bảng màu, vai chuyển động. `test-engineer`: spec, harness, ca axe. Kiến trúc sư: F88, dòng giấy phép, quyết định thêm thành phần |
| 5 | Rút lui thế nào | Mục *Rút lui nếu sai*. Không dữ liệu, không lược đồ: đổi mã trong một thư mục |
| 6 | Có buộc Core biết nghiệp vụ không | Không. API nói chuỗi, điểm, tông, định dạng; tên tháng, môn, lớp là dữ liệu nơi dùng truyền. D27 áp cho spec `Chart` |

## ADR cũ — phần nào còn hiệu lực

| ADR | Quan hệ | Hết | Còn |
| --- | --- | --- | --- |
| [0019](0019-ba-component-nang-thuoc-core.md) | Sửa một phần | Ràng buộc 1 vế *mọi biến thể trừ `line` tự dựng HTML/CSS, thư viện chỉ cho `line`* | Quyết định chính — biểu đồ thuộc Core; ràng buộc 1 vế *không thư viện biểu đồ nào trong bundle khởi động, nạp theo yêu cầu*; ràng buộc 2, 3; điều kiện lật |
| [0144](0144-gia-tri-token-chi-o-bang-may-doc-cua-design-md-bo-sinh-css-co-cong-khop-bang-icon-lucide-ten-on-dinh-phong-inter-khong-them-thu-vien-ui.md) | Bổ sung | — | Toàn bộ. Quyết định 8 chỉ phủ *đợt này* và trỏ ca thư viện chuyên dụng về luật bọc, mỗi ca một ADR — đây là ca đó |
| [0016](0016-phan-phoi-core-bang-clone.md) | Tạm hoãn một phần, chỉ trên nhánh dự án | — | Luật 1 tạm hoãn cho đúng tệp Core của biểu đồ — quyết định 13; còn lại như các dòng trạng thái trước |

Không đổi trạng thái: ADR-0131 quyết định 6 — ADR này thi hành nó; ADR-0146 quyết định 10 — áp ở quyết định 4; ADR-0173 quyết định 2, 6, 8 — áp ở quyết định 7.

## Luật sinh ra

| Luật | Mức | Ép bằng gì | Trạng thái |
| --- | --- | --- | --- |
| F88 — quyết định 12 | MUST NOT | Review (`core-reviewer`) — chưa có cổng | `🕳️`, kích hoạt ở quyết định 12 |

D25, D26 ở [`../RULES-FE.md`](../RULES-FE.md) giữ nguyên câu luật.

## Bảng chuyển tiếp — có thật hôm nay → sẽ thành

**Lượt viết ADR này sửa:** tệp này, [`muc-luc.md`](muc-luc.md), dòng trạng thái của ADR-0016, ADR-0019, ADR-0144, dòng F88 và vế đã cũ của F14 ở [`../RULES-FE.md`](../RULES-FE.md), [`../wiki-core/fe/12-charting.md`](../wiki-core/fe/12-charting.md), [`../wiki-core/fe/05-component-library.md`](../wiki-core/fe/05-component-library.md) §2.1, một dòng [`nhat-ky-quyet-dinh.md`](nhat-ky-quyet-dinh.md) về trang chủ.

| Có thật hôm nay | Sẽ thành | Khi nào | Ai |
| --- | --- | --- | --- |
| [`../Design/Components/Chart.md`](../Design/Components/Chart.md) là tài liệu lịch sử; `DESIGN.md` không có bảng màu biểu đồ, không có vai chuyển động biểu đồ; cột *Nền* chỉ nhận `tự dựng` | Spec `Chart` sống theo quyết định 3, 7, 8, 14; bảng màu người dùng duyệt; vai chuyển động; giá trị mới của cột *Nền*; hàng §3.2 | Trước dòng mã đầu | `design-expert` (Opus), người dùng duyệt màu |
| `src/FE/package.json` không có `echarts` | `"echarts": "6.1.0"`; dòng nhật ký giấy phép | Lượt dựng `core-chart` | `frontend-expert`; kiến trúc sư đọc giấy phép |
| Không thư mục `src/FE/src/app/shared/components/chart/` | `core-chart`, tệp nạp, cầu nối token; số đo chunk ở `05-gate.md` §8.11 | Sau spec | `frontend-expert` |
| Không spec, harness cho biểu đồ | Spec trong Chromium đọc bảng số, chú giải, trạng thái; harness; ca axe trên màn dùng | Cùng lượt hay ngay sau | `test-engineer` |

## Liên quan

- [ADR-0019](0019-ba-component-nang-thuoc-core.md) — biểu đồ thuộc Core.
- [ADR-0057](0057-seam-fe-chi-mang-gia-tri-dung-duoc-o-composition-root.md) — `CORE_HOME`, đường trang chủ của dự án.
- [`../wiki-core/fe/12-charting.md`](../wiki-core/fe/12-charting.md); [`../wiki-core/fe/05-component-library.md`](../wiki-core/fe/05-component-library.md) §2, §6.1.
- [`../RULES-FE.md`](../RULES-FE.md) D25, D26, F11, F14, F63, F64, F71, F88.
