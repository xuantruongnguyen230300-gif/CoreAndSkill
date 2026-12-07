---
kind: luat
scope: core
verified: chua-doi-chieu
---

# Chart

🚧 **ĐÃ CHỐT — ĐANG THI CÔNG.** Spec sống viết 2026-11-27 theo [ADR-0174](../../adr/0174-bieu-do-core-boc-echarts-nap-dong-chi-canvas.md) quyết định 3, 7, 8, 14 (người dùng chốt bọc Apache ECharts cùng ngày), thay cho spec cũ đã rút 2026-11-10 — viết mới, không dựng lại từ bản đó. **Mã `core-chart` đã về cùng ngày** (`frontend-expert`; đọc mã 2026-11-27, bảng *Có thật hôm nay → sẽ thành* ngay dưới): chưa chạy test, chưa đo chunk, chưa xem bằng mắt, nên `verified:` giữ `chua-doi-chieu`. **Chưa đọc trang HIG về biểu đồ** (không công cụ đọc web ở các lượt viết), nên nguyên tắc hình thức dưới đây là *suy diễn* từ [`../../wiki-core/fe/12-charting.md`](../../wiki-core/fe/12-charting.md) và ADR-0174; dòng *Mốc nguồn* ghi đúng điều đó và bảng *Ngoại lệ so với nguồn hình thức* chưa xét được (*Cần chốt* 7). Người dùng đã chốt 2026-11-27: bảng màu biểu đồ (tông đậm, mỗi tông ≥ 3:1), giá trị chuyển động, **một cỡ** chiều cao, nút "Xem bảng số" ở mọi bề rộng; bản đầu không thu phóng, không chọn vùng.

Đọc mã 2026-11-27, đường dẫn dưới `src/FE/src/app/shared/components/chart/`; neo bằng chuỗi tìm được trong tệp:

| Mục trong spec | Có thật hôm nay | Sẽ thành |
| --- | --- | --- |
| Thư mục, selector, lớp | `src/chart.ts`, chuỗi `selector: 'core-chart',`, chuỗi `export class CoreChart`; `public-api.ts`; `chart.harness.ts`, chuỗi `export class ChartHarness` | — |
| API: input, không `size`, không `donut` | `src/chart.ts`, chuỗi `readonly label = input.required<string>();`, chuỗi `readonly summary = input.required<string | null>();`, chuỗi `readonly categories = input.required<readonly ChartCategory[]>();`, chuỗi `readonly series = input.required<readonly ChartSeries[]>();`, chuỗi `readonly horizontal = input(false, { transform: booleanAttribute });`, chuỗi `readonly highlightIndex = input<number | null>(null);`, chuỗi `readonly legend = input<ChartLegendMode>('list');`; không chuỗi `readonly size`, không chuỗi `readonly donut` | Chưa so từng dòng bảng *API* — kiểu `src/chart.model.ts`, chuỗi `export type ChartTone =` |
| Nạp thư viện: `import()` động một tệp, chỉ Canvas | `src/chart-engine.ts`, chuỗi `import('./echarts-nap')`; `src/echarts-nap.ts` | Chưa đo chunk — ngân sách ở ADR-0174 quyết định 4, bước 4b của `05-gate.md`: `frontend-expert` |
| Khung `role="figure"`, canvas `aria-hidden`, bảng số ẩn thị giác, chú giải HTML | `src/chart.ts`, chuỗi `role: 'figure',`; `src/chart.html`, chuỗi `aria-hidden="true"`, chuỗi `core-chart__table core-visually-hidden`, chuỗi `core-chart__legend` | Chưa chạy axe trên màn dùng — `test-engineer` |
| Nút "Xem bảng số" mở bảng nhìn thấy trong hộp thoại cỡ `lg` | `src/chart.ts`, chuỗi `this.dialog.open(this.tableDialog(), { size: 'lg' });`; `src/chart.html`, chuỗi `chung.chart.bang.xem` | — |
| Màu: sáu token `--core-color-chart-1…6` | `src/chart.do-token.scss`, chuỗi `color: var(--core-color-chart-1);`; `src/chart-tokens.ts`, chuỗi `'series-1',`; token ở `src/FE/src/styles/sinh-ngu-nghia.css` | Số tương phản ở mục *Bảng màu biểu đồ* chưa đo trên trình duyệt — `test-engineer` |
| Token tầng component và mặc định | `_token.scss`, chuỗi `$height: var(--core-chart-height, 20.75rem);`, chuỗi `$axis-text:`, chuỗi `$tooltip-label:`, chuỗi `$pie-inner-radius:`, chuỗi `$area-opacity:` (đọc mã 2026-11-27; `src/chart-option.ts` không còn hằng `PIE_RADIUS`, `AREA_OPACITY`) | Không còn lệch: `-line-width` đã chấp nhận `--core-border-width-control` — mục *Token dùng*; ba token hình học đã vào mã — *Cần chốt* 10 |
| Cầu nối token: đổi theme, `prefers-color-scheme`, `forced-colors`; `ResizeObserver`; tắt hoạt cảnh khi giảm chuyển động hay hơn 1.000 điểm | `src/chart-tokens.ts`, chuỗi `new MutationObserver(onChange)`, chuỗi `(forced-colors: active)`; `src/chart-render.ts`, chuỗi `new ResizeObserver(`, chuỗi `(prefers-reduced-motion: reduce)`; `src/chart-motion.ts`, chuỗi `export const ANIMATION_POINT_LIMIT = 1000;` | Chưa đo hoạt cảnh trên máy yếu (ADR-0173 quyết định 9) — `test-engineer` |
| Trạng thái `loading`, `error`, `empty` của chính biểu đồ | `src/chart.html`, chuỗi `@case ('loading')`, chuỗi `chung.chart.loi`, chuỗi `chung.chart.chuaCoDuLieu`; `src/chart.ts`, chuỗi `protected retryLoad(): void {` | Hai hành vi ngoài spec cũ nay ghi vào mục *Trạng thái* (dòng `error`, `empty`) |
| Khoá `chung.chart.*` | `src/FE/public/i18n/vi.json`, chuỗi `"chuGiai": {`, chuỗi `"xem": "Xem bảng số",` | Câu đã duyệt 2026-12-04 (tiền tố chờ duyệt đã gỡ) |
| Harness | `chart.harness.ts`, chuỗi `async openTable(): Promise<string[][]> {`, chuỗi `async toggleLegend(`, chuỗi `async clickRetry(` | Chưa so từng chữ ký với bảng *API* dòng 7 |
| Ca đo | `src/chart-data.spec.ts`, `src/chart-option.spec.ts`, `src/chart-motion.spec.ts`, `src/chart.spec.ts` (tệp có thật; chưa chạy, chưa đối chiếu nội dung ca) | Chạy test; ca trình duyệt thật cho bảng số, chú giải, trạng thái — `test-engineer` |

**Nền:** bọc **Apache ECharts 6.1.0** — ca thư viện chuyên dụng đã có ADR ([ADR-0174](../../adr/0174-bieu-do-core-boc-echarts-nap-dong-chi-canvas.md), theo [ADR-0131](../../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) quyết định 6). Thư mục `src/FE/src/app/shared/components/chart/`, selector `core-chart`, lớp `CoreChart`. Chỉ bộ vẽ Canvas; thư viện nạp bằng `import()` động sau lần vẽ đầu; **không kiểu, sự kiện, tham số nào của ECharts lộ ra API**. Vẽ mỗi biểu đồ bằng canvas — đồ hoạ trong canvas là `aria-hidden`; chữ cho người đọc nằm ở khung, chú giải, bảng số đều là HTML của Core. Lý do không tự dựng bằng SVG: phương án A của ADR-0174.

**Mốc nguồn:** HIG chưa đọc ở lượt này (không có công cụ đọc web) — suy diễn từ `12-charting.md` và ADR-0174 (đọc 2026-11-27); giá trị: tự dựng; token: nhóm `--core-chart-*`.

---

## Mục đích

Vẽ dữ liệu số thành cột, đường hoặc hình tròn để so sánh các nhóm hay thấy xu hướng, kèm chú giải HTML và bảng số tương đương cho công nghệ trợ giúp.

## Khi nào dùng / khi nào KHÔNG dùng

| Dùng | Không dùng |
| --- | --- |
| Xu hướng theo thời gian — `line` (phải thu, đã thu, tỉ lệ đi học qua nhiều tháng) | 🛑 Một con số kèm biến động so với kỳ trước → `core-stat` của [`Card.md`](./Card.md); số tuyệt đối mà người đọc cần đúng từng chữ số → ô số liệu, không biểu đồ |
| So sánh các nhóm rời rạc — `bar` (cột đôi, cột ngang) | 🛑 Danh sách bản ghi để đọc, so, sắp xếp, hành động trên dòng → [`DataGrid.md`](./DataGrid.md) |
| Tỷ trọng của một tổng thể ít phần — `pie` dạng vòng | 🛑 Mức hoàn thành của **một** đại lượng đã biết tổng → [`Progress.md`](./Progress.md) |
| Biểu đồ mang thông tin nghiệp vụ, có thể đọc cả bằng bảng số | 🛑 Trang trí thuần, hay đồ hoạ cần vẽ tự do (sơ đồ, bản đồ, thu phóng, chọn vùng) — chưa có trong bản đầu (*Cần chốt* 6) |
| | 🛑 Vài trăm nghìn điểm — phạm vi đã đo chỉ tới 50.000 điểm một biểu đồ ([ADR-0174](../../adr/0174-bieu-do-core-boc-echarts-nap-dong-chi-canvas.md) quyết định 9) |

**Chọn loại theo câu hỏi, không theo thẩm mỹ** ([`12-charting.md`](../../wiki-core/fe/12-charting.md) §6): thay đổi theo thời gian → đường; so các nhóm → cột, trục giá trị **bắt đầu từ 0**; tỷ trọng → hình tròn chỉ khi ít phần — nhiều phần thì cột ngang xếp giảm dần. Ba thứ luôn có bất kể loại: đơn vị, phạm vi thời gian, và thời điểm cập nhật — hai thứ đầu là chữ nơi dùng đặt ở tiêu đề, phụ đề của thẻ chứa; thứ ba thuộc màn.

## Biến thể

Loại mang **theo từng chuỗi** (`kind`); thuộc tính chỉnh hình dạng. Bản đầu **một biểu đồ một loại** — cột trộn đường chưa vào (*Cần chốt* 6).

| Biến thể | Vai | Khi nào |
| --- | --- | --- |
| `bar` — cột đứng, mỗi nhóm hai cột trở lên (cột đôi) | So hai đại lượng cùng đơn vị qua các mốc rời rạc | Phải thu / đã thu theo tháng |
| `bar` + `horizontal` | So nhiều nhóm có nhãn dài, đã xếp theo giá trị | Top lớp theo doanh thu — nhãn lớp dài, đọc ngang |
| `bar` + `stacked` | Tỷ trọng thay đổi theo mốc | Chưa màn nào dùng; có trong API vì ADR-0174 quyết định 3 |
| `line` (+ `area` tô vùng dưới đường) | Một hay vài chuỗi theo mốc thời gian liên tục | Tỉ lệ đi học theo tháng |
| `pie` — luôn là **vòng rỗng** | Tỷ trọng của một tổng; giữa vòng có chỗ cho một **nhãn HTML** (tổng) | Cơ cấu đã thu theo môn — kèm danh sách đủ mọi phần, mục *Accessibility* |

**`pie` luôn vẽ vòng rỗng, không có input `donut`** (lượt spec tự chọn 2026-11-27, chi tiết API): giữa vòng đặt được nhãn HTML của Core — tổng đọc ngay, không bằng chữ của canvas — và vòng cho nhìn thẳng độ dài cung, dễ so hơn hình tròn đặc. Hình tròn đặc thêm khi một màn cần, bằng một input mới (thêm không phá vỡ API); trang HIG về biểu đồ chưa đọc được (*Cần chốt* 7) nên lý do này là suy diễn.

## Kích thước

Bản đầu **một cỡ** (người dùng chốt 2026-11-27: gần bản xem trước; thêm cỡ khi một màn cần — không dựng trước). Chiều cao vùng vẽ là token `--core-chart-height` ([`../DESIGN.md`](../DESIGN.md) §12.4, số đo cục bộ từ bản xem trước; sau khi spec viết xong, spec là chủ). Bề rộng luôn theo khung chứa. Chiều cao cố định, **không đổi theo dữ liệu hay trạng thái** (mục *Ổn định bố cục*). Thêm cỡ là thêm input `size` và token — không phá vỡ API.

## Trạng thái

Dữ liệu chưa có hay lỗi gọi API là việc của màn và của thẻ chứa (`state` của [`Card.md`](./Card.md)); `Chart` giữ ba trạng thái của chính nó: nạp thư viện, chưa có gì để vẽ, nạp thư viện hỏng.

| Trạng thái | Xử lý | Áp dụng |
| --- | --- | --- |
| `default` | Khung `role="figure"` có nhãn (`label`) và mô tả (`summary`); vùng vẽ canvas `aria-hidden`; chú giải HTML cạnh khung; bảng số ẩn thị giác; nút "Xem bảng số" ở chân khung. Chuỗi tô bằng tông (mục *Token dùng*); hạt lưới, nhãn trục đọc token | Có |
| `hover` | Bọc `@media (hover: hover)`: phần dưới con trỏ nhấn rõ hơn, các phần còn lại giữ; **chú thích nổi** hiện nhãn nhóm, giá trị đã định dạng của từng chuỗi và hàng phụ nơi dùng tính — chỉ chữ, đã thoát HTML. Chú thích nổi **chỉ cho con trỏ**: bàn phím đọc bảng số (*Accessibility*) | Có — chỉ con trỏ |
| `focus-visible` | Vùng vẽ **không nhận focus** — canvas không có phần tử con để focus. Điểm dừng `Tab` của biểu đồ là nút "Xem bảng số" và, khi bật `legend="toggle"`, các nút chú giải: vòng `--core-focus-ring-width` màu `--core-focus-ring-color`. Danh sách chú giải thường và bảng số ẩn không là điểm dừng | Có — nút chú giải |
| `active` | Bản đầu không có sự kiện bấm điểm, thu phóng, kéo chọn vùng ([ADR-0174](../../adr/0174-bieu-do-core-boc-echarts-nap-dong-chi-canvas.md) quyết định 3, 9; người dùng chốt 2026-11-27 *không thu phóng, không chọn vùng*). Nút chú giải bật tắt, nút "Xem bảng số": nhấn theo [`Button.md`](./Button.md) | Có — hai loại nút |
| `disabled` | Không áp dụng. Biểu đồ không là control; không có hành động nào để vô hiệu hoá | Không áp dụng |
| `loading` | Khi `loading` là `true`, hoặc thư viện đang nạp sau lần vẽ đầu: khung **giữ nguyên chiều cao**, `aria-busy="true"`, chỗ giữ theo [`Skeleton.md`](./Skeleton.md) (luật chờ `delay`, `minDuration` của nó); thẻ số, bảng của màn hiện trước biểu đồ. Việc nạp mang một việc chờ của `PendingTasks` ([ADR-0174](../../adr/0174-bieu-do-core-boc-echarts-nap-dong-chi-canvas.md) quyết định 4) | Có |
| `error` | **Nạp thư viện hỏng**: khối lỗi trong khung — biểu tượng `error`, câu `chung.chart.loi`, nút "Thử lại" **vừa phát** output `retry` **vừa tự nạp lại thư viện** (mã đã làm vậy, chấp nhận 2026-11-27: lỗi nạp chunk khôi phục được mà màn cha không phải làm gì); khung giữ chiều cao. Màn truyền `errorTemplate` khác `null` (dữ liệu hỏng) thì template thay thế khối mặc định và thắng mọi slot ([`../COMPONENTS.md`](../COMPONENTS.md) §4 luật chung 2) | Có |
| `empty` | Không có chuỗi nào, hoặc **mọi** giá trị là `null`: màn truyền `emptyTemplate` thay vùng vẽ, chú giải, bảng số; **không có `emptyTemplate` thì khung hiện câu mặc định `chung.chart.chuaCoDuLieu`** (mã đã làm vậy, chấp nhận 2026-11-27) — khung rỗng không bao giờ để trống không lời. Một vài giá trị `null` **không** là rỗng — là *chưa có dữ liệu* ở từng điểm, mục dưới | Có |

**`null` là *chưa có dữ liệu*, không bao giờ là `0`** (ADR-0174 quyết định 3; [`12-charting.md`](../../wiki-core/fe/12-charting.md) §7): đường **đứt khoảng** ở điểm `null` (không nối qua, không về 0); cột `null` không vẽ cột; lát tròn `null` không có lát; chú thích nổi và bảng số ghi `chung.chart.chuaCoDuLieu` ở chỗ đó. Vẽ 0 cho kỳ chưa có dữ liệu là báo cáo sai.

### Chuyển động

Biểu đồ là **vai chuyển động riêng** ([ADR-0173](../../adr/0173-nhanh-du-an-chuyen-dong-muc-ro-tran-350-ms-chieu-ra-theo-duong-dong-cua-cdk-chuyen-trang-view-transitions-goc-do-tren-gpu-vuot-ngan-sach-thi-giam-dung-cho.md) quyết định 8; [ADR-0174](../../adr/0174-bieu-do-core-boc-echarts-nap-dong-chi-canvas.md) quyết định 7): token `--core-motion-duration-chart-enter`, `--core-motion-duration-chart-update`, `--core-motion-stagger-chart`, `--core-motion-ease-chart-enter` ở [`../DESIGN.md`](../DESIGN.md) §7, §12.3; component đọc lúc chạy, không mang số. **Giá trị người dùng duyệt 2026-11-27** (vào, cập nhật, bước lần lượt, đường cong nảy nhẹ; giảm chuyển động thì khung mờ 100 ms) — đọc ở [`../DESIGN.md`](../DESIGN.md) §12.3, spec không chép.

| Lúc | Chuyển động |
| --- | --- |
| Vào lần đầu khi dữ liệu về | Cột mọc từ trục, đường vẽ dần, lát tròn quét — lần lượt theo nhóm, tối đa mười phần tử (phần tử thứ mười một trở đi cùng nhịp với thứ mười), đường cong vào của vai |
| Cập nhật khi giá trị đổi (đổi tháng) | Phần tử đã có chuyển sang giá trị mới; cùng cấu trúc thì gộp để có hoạt cảnh; **đổi cấu trúc** (số chuỗi, loại) thì thay toàn bộ, không hoạt cảnh |
| Hơn 1.000 điểm | **Tắt hoạt cảnh** — ngưỡng của bản xem trước (ADR-0174 quyết định 7) |
| Giảm chuyển động (`prefers-reduced-motion: reduce`) | `animation: false` — đọc `matchMedia` và nghe đổi; khung hiện bằng mờ CSS 100 ms của dấu miễn F63 (`data-core-fade`) thay vì chuyển động của canvas. Hoạt cảnh canvas chạy bằng JavaScript nên F63 không tự bắt — nhánh này do spec khai |
| Đổi theme sáng, tối; đổi `forced-colors` | Giải lại màu và vẽ lại, **không** hoạt cảnh |

### Dữ liệu lớn

Component tự bật tuỳ chọn dữ liệu lớn theo số điểm; nơi dùng không truyền gì ([ADR-0174](../../adr/0174-bieu-do-core-boc-echarts-nap-dong-chi-canvas.md) quyết định 9). Bản đầu **không** có thu phóng hay chọn vùng, nên biểu đồ nhiều điểm đọc bằng chú thích nổi và bảng tóm tắt.

## Token dùng

Tầng component `--core-chart-*` đọc kèm mặc định ở `_token.scss` của component ([`../DESIGN.md`](../DESIGN.md) §6.5). Màu, cỡ, nét, bo, phông **đọc từ token lúc chạy** qua một tệp cầu nối trong thư mục `chart` (quyết định 6): không literal hình nào trong mã dựng cấu hình.

| Nhóm | Token |
| --- | --- |
| Tầng component | `--core-chart-height` (một cỡ — §12.4 của `DESIGN.md`); `-axis-text` ← `--core-color-text-subtle`; `-axis-line` ← `--core-color-border-default`; `-grid-line` ← `--core-color-border-subtle`; `-separator` ← `--core-color-bg-surface` (viền tách giữa hai phần liền kề); `-line-width` ← `--core-border-width-control` (1,5 px; xem đoạn *Nét đường* dưới bảng); `-bar-radius` ← `--core-radius-control`; `-pie-inner-radius`, `-pie-outer-radius`, `-area-opacity` — số đo cục bộ ở [`../DESIGN.md`](../DESIGN.md) §12.4 (đoạn *Hình học* dưới bảng) |
| Chú thích nổi | `--core-chart-tooltip-bg` ← `--core-color-bg-surface-raised`; `-tooltip-text` ← `--core-color-text-default`; `-tooltip-label` ← `--core-color-text-subtle`; bóng `--core-elevation-pop`; bo `--core-radius-overlay` |
| Chữ | `--core-typography-caption-*` (nhãn trục, chú giải), `--core-typography-label-md-*` (nhãn nhóm trong chú thích nổi), `--core-typography-heading-lg-*` (nhãn giữa vòng khi nơi dùng đặt) |
| Màu chuỗi | `--core-color-chart-1` … `-6` (§12.3, pha từ `--core-color-cat-N`; đạt 3:1 — mục *Bảng màu biểu đồ*); tông trạng thái, trung tính qua `--core-color-text-*` |
| Chuyển động | `--core-motion-duration-chart-enter`, `-chart-update`, `--core-motion-chart-enter-duration-reduced`, `--core-motion-stagger-chart`, `--core-motion-ease-chart-enter` |
| Focus | `--core-focus-ring-width`, `--core-focus-ring-color` (nút chú giải) |

**Nét đường (lượt quyết 2026-11-27).** Spec ghi `-line-width` ← `--core-border-width-2`; token đó là nguyên thuỷ, ADR-0133 cấm component đọc. Mã dùng bậc ngữ nghĩa có sẵn `--core-border-width-control` (1,5 px, thay 2 px của bản xem trước). **Chấp nhận**, không thêm bậc ngữ nghĩa mới: một nét đường chưa đủ lý do mở rộng bảng token; màu nét đã đạt 3:1, độ dày không là điều kiện của SC 1.4.11 cho đồ hoạ này. Người dùng thấy mảnh trên bản chạy thì thêm bậc ngữ nghĩa — *Cần chốt* 9.

**Hình học của vòng tròn và vùng tô** (lượt quyết 2026-11-27). `PIE_RADIUS` (tỉ lệ bán kính trong, ngoài của vòng) và `AREA_OPACITY` (độ trong của vùng dưới đường) là số hình học không có bậc ngữ nghĩa — cùng loại với *Hình học* của chuyển sắc ([`../DESIGN.md`](../DESIGN.md) §12.1: hình học khai ở §12.4, mặc định ở `_token.scss`) và ADR-0174 quyết định 6 (*mã dựng cấu hình không mang literal hình nào*). **Khai thành token tầng component**, không giữ làm hằng nội bộ: `--core-chart-pie-inner-radius`, `--core-chart-pie-outer-radius`, `--core-chart-area-opacity`; giá trị lấy từ mã đang chạy (bán kính trong 58%, ngoài 86%, độ trong 0,16 — ở §12.4, không chép ở đây). `frontend-expert` thêm vào `_token.scss`, đọc qua cầu nối token (*Cần chốt* 10).

### Bảng màu biểu đồ

**Người dùng chốt 2026-11-27: không pastel nhạt — tông đậm như bản xem trước, mỗi tông chuỗi đạt tối thiểu 3:1 so với nền thẻ ở cả hai theme** (WCAG 2.2 SC 1.4.11), dựng từ token có sẵn, **không giá trị màu mới ngoài bộ**. Màu là **tên tông trong danh sách đóng**; nơi dùng truyền tên tông, không mã màu hay tên biến CSS.

Bản xem trước pha `--core-color-cat-N` 45% với `--core-color-cat-N-text`. Công thức đó cho `cat-3` 2,99:1 ở theme sáng — dưới 3:1 — nên lượt này **chỉnh phần pha**, vẫn chỉ từ token có sẵn: sáu token ngữ nghĩa `--core-color-chart-1` … `-6` ở [`../DESIGN.md`](../DESIGN.md) §12.3, theme sáng `mix(--core-color-cat-N 66%, --core-color-neutral-1000)`, theme tối `mix(--core-color-cat-N 83%, --core-color-neutral-0)` — mỗi cái là một phép pha của token đã có, không giá trị nguyên thuỷ mới.

| Tông | Token ngữ nghĩa | Dùng cho |
| --- | --- | --- |
| `series-1` … `series-6` | `--core-color-chart-1` … `-6` | Phân biệt chuỗi hoặc phần **không mang nghĩa tốt xấu**: đã thu, môn học, tỉ lệ đi học |
| `positive`, `warning`, `negative`, `info` | `--core-color-text-success`, `-text-warning`, `-text-danger`, `-text-info` | Chuỗi hay phần **mang nghĩa trạng thái**: đúng hạn, cần chú ý, lỗi. Tốt xấu chỉ nói bằng bốn tông này ([`../DESIGN.md`](../DESIGN.md) §2) |
| `neutral` | `--core-color-text-subtle` | Chuỗi tham chiếu, kỳ so sánh, kế hoạch (ví dụ *phải thu* đứng cạnh *đã thu*), phần "khác" |

**Tương phản của từng tông** (tỉ lệ độ chói WCAG 2.2, hai chữ số thập phân; mục tiêu ≥ 3:1 cho đồ hoạ). Nền thẻ có hai cách đọc: *bề mặt đặc* `--core-color-bg-surface` (nền dự phòng của thẻ), và *thẻ trong mờ* `--core-color-bg-surface-translucent` chồng lên nền trang trơn `--core-color-bg-canvas` (cách tính của §12.6; điểm nằm trên khối trang trí và độ mờ không tính).

| Tông | Sáng — bề mặt đặc | Sáng — thẻ trong mờ | Tối — bề mặt đặc | Tối — thẻ trong mờ |
| --- | --- | --- | --- | --- |
| `series-1` | 4,27 | 4,23 | 7,02 | 7,34 |
| `series-2` | 3,85 | 3,81 | 8,18 | 8,56 |
| `series-3` | **3,43** | **3,39** | 9,67 | 10,11 |
| `series-4` | 3,60 | 3,57 | 9,12 | 9,54 |
| `series-5` | 4,09 | 4,05 | 8,32 | 8,70 |
| `series-6` | 8,17 | 8,09 | 9,68 | 10,13 |
| `positive` | 7,53 | 7,46 | 9,58 | 10,02 |
| `warning` | 6,45 | 6,39 | 9,01 | 9,42 |
| `negative` | 7,77 | 7,70 | 8,15 | 8,52 |
| `info` | 6,59 | 6,53 | 7,82 | 8,18 |
| `neutral` | 8,25 | 8,17 | 9,37 | 9,80 |

Mọi ô đều ≥ 3:1; thấp nhất là `series-3` ở theme sáng (3,43 bề mặt đặc, 3,39 thẻ trong mờ). Số tính lại 2026-12-02 trên bộ C xanh rêu ([ADR-0176](../../adr/0176-nhanh-du-an-manager-green-mot-module-nong-nghiep-go-trung-tam-sau-khi-commit-db-dev-rieng-mau-xanh-la-qua-bang-token-sau-pha.md)) bằng script chạy bộ sinh lên `DESIGN.md` §12.2–§12.3 (giải bí danh, pha sRGB), **chưa đo trên trình duyệt**; ca đo thuộc `test-engineer`. Thẻ trong mờ đặt trên khối trang trí thấp hơn — `series-3` 3,09 ở theme sáng — vẫn đạt. `series-2` là màu tạm trộn xanh dương với xanh lá nên `series-1`, `series-2`, `series-3` gần nhau về sắc — **không đủ phân biệt bằng màu**, kênh khác màu là bắt buộc. Đã đo lại trên bộ C 2026-12-02: góc sắc HSL của ba token gốc `--core-color-cat-1`, `-cat-2`, `-cat-3` (giá trị ở `DESIGN.md` §12.2–§12.3) cách nhau khoảng 26° mỗi bậc, trải khoảng 53° ở cả hai theme — một dải xanh dương → lục ngọc liền nhau, nên nhận xét vẫn đúng; số tính bằng script, chưa xem bằng mắt trên trình duyệt.

Quy tắc dùng: (a) gán **theo chuỗi** hay **theo điểm** (phần của vòng, cột ngang mang tông của nhóm mà điểm thuộc); (b) không tông nào đứng một mình làm kênh duy nhất (SC 1.4.1) — mỗi chuỗi, phần có tên bằng chữ ở chú giải và giá trị ở bảng số, thêm kênh khác màu khi hai chuỗi liền kề (nét liền/đứt, ký hiệu điểm, nhãn trực tiếp); (c) quá sáu phần thì tông **quay vòng và trùng** — phân biệt bằng viền tách `--core-chart-separator` cộng tên, số ở danh sách; (d) hai chuỗi đứng cạnh nhau (cột đôi) lấy hai tông khác loại — một `series-<n>` và một `neutral` — để cặp đọc được cả khi hai màu gần nhau.

**Luật `cat-<n>` ở [`../DESIGN.md`](../DESIGN.md) §2 không đổi**: biểu đồ không dùng màu đặc `cat-<n>` mà dùng `--core-color-chart-<n>` đã đạt 3:1, nên đề nghị nới luật của bản đề xuất trước **không còn cần** (người dùng bảo xét lại, lượt này gỡ).

## Responsive

Biểu đồ đáp ứng theo **bề rộng của khung chứa** (`ResizeObserver` trên khung, không nghe `window` — thanh bên thu gọn đổi bề rộng khung mà không đổi cửa sổ). **Biểu đồ vẫn vẽ ở mọi bề rộng** (người dùng chốt 2026-11-27); không chuyển sang bảng thay vùng vẽ.

| Bề rộng khung | Hành vi |
| --- | --- |
| Rộng | Vùng vẽ đủ nhãn trục; chú giải cạnh khung (một hàng, xuống dòng khi dài) |
| Hẹp dần | Nhãn trục **giảm số lượng** (hiện cách quãng), không thu nhỏ chữ; nhãn trục rút gọn số, chú thích nổi giữ số đầy đủ ([`12-charting.md`](../../wiki-core/fe/12-charting.md) §7); chú giải xuống dòng |
| Mọi bề rộng | Nút "Xem bảng số" ở chân khung — mở bảng số **nhìn thấy** trong hộp thoại (mục *Accessibility*); cùng một nút ở khổ rộng và hẹp |

**Ẩn đi đâu:** nhãn trục cách quãng nằm đủ ở chú thích nổi và bảng số. Khung đang ẩn (thẻ chưa mở) thì chưa `init`, chờ có bề rộng lớn hơn 0.

## Accessibility

| Khoản | Yêu cầu |
| --- | --- |
| Khung | `role="figure"`; `aria-labelledby` trỏ nhãn (`label`), `aria-describedby` trỏ câu tóm tắt (`summary`). Canvas và chú thích nổi `aria-hidden="true"` — canvas không có cấu trúc DOM để trình đọc bám vào ([`12-charting.md`](../../wiki-core/fe/12-charting.md) §4.1) |
| Câu tóm tắt | `summary` là input **bắt buộc** khi biểu đồ mang thông tin: một câu **kết luận** *tính từ chính dữ liệu đang vẽ* (ví dụ "Doanh thu tăng đều từ … lên … trong sáu tháng"), không mô tả hình dạng, không chuỗi tĩnh viết tay. Nơi dùng tính, component hiện |
| Bảng số tương đương | Một `<table>` thật dựng từ **cùng input, cùng hàm định dạng**, **hai chỗ hiện**: (1) ẩn thị giác bằng lớp chỉ-cho-trình-đọc của Core, nằm trong khung, cho trình đọc màn hình; (2) **nhìn thấy** khi người dùng bấm nút "Xem bảng số" ở chân khung — hộp thoại [`Dialog.md`](./Dialog.md) cỡ `lg` (nội dung có bảng), tiêu đề là `label`, bảng cuộn trong thân, đóng trả focus về nút. Chọn hộp thoại thay vì mở bảng ngay dưới biểu đồ để không đẩy nội dung liền kề ([`../DESIGN.md`](../DESIGN.md) §9); nút luôn có mặt ở mọi bề rộng nên người dùng bàn phím và người nhìn đọc được từng số. Bản ẩn không dùng `display: none` — **không** `display: none` (gỡ khỏi cây trợ năng thì không bù được gì). Tối đa **100 hàng**; nhiều hơn thì bảng tóm tắt mỗi chuỗi — số điểm, nhỏ nhất, lớn nhất, đầu, cuối — và spec màn phải chỉ chỗ đọc đủ dữ liệu. Ô `null` đọc `chung.chart.chuaCoDuLieu` |
| Chú giải | HTML của Core, cạnh khung. `legend="list"`: danh sách `<ul>` thường — chấm màu cộng tên, và (nơi dùng truyền) giá trị, phần trăm. `legend="toggle"`: mỗi mục một `<button aria-pressed>`; ẩn chuỗi là dựng lại cấu hình không có chuỗi đó, bảng số cập nhật theo. Khối chú giải có tên `chung.chart.chuGiai.nhan` |
| Màu không là kênh duy nhất | Nét liền/đứt, ký hiệu điểm, nhãn trực tiếp, viền tách giữa hai phần; tên và số luôn ở chú giải hay bảng số ([`12-charting.md`](../../wiki-core/fe/12-charting.md) §4.2). Mốc **được nhấn** (`highlightIndex`) phân biệt bằng vùng tô nền sau mốc cộng nhãn chữ (`highlightLabel`), không chỉ bằng màu |
| Tiêu đề, nhãn giữa vòng | HTML của Core (nơi dùng đặt vào khe của khung), không là tiêu đề của ECharts |
| Chú thích nổi | Chỉ cho con trỏ. Người dùng bàn phím mở bảng số bằng nút "Xem bảng số" — thay cho cái giá ADR-0174 (mục *Tiêu cực*) mà người dùng không muốn giữ (2026-11-27) |
| Phím | Vùng vẽ không điểm dừng. `Tab` đi qua nút chú giải bật tắt (nếu có), rồi nút "Xem bảng số"; `Space`/`Enter` đổi trạng thái hay mở bảng; không phím mũi tên |
| Giảm chuyển động, màu cưỡng bức | Mục *Chuyển động*; `forced-colors: active` giải lại màu (`ButtonText`, `Highlight`…) qua cầu nối token và vẽ lại |

## API

Checklist [`../../wiki-core/fe/05-component-library.md`](../../wiki-core/fe/05-component-library.md) §6.1 — đúng tám dòng. Tên input, kiểu do spec này đặt theo nguyên tắc ADR-0174 quyết định 3; `frontend-expert` điều chỉnh tên khi dựng nếu có lý do, ghi lại ở bảng *Có thật hôm nay* của lượt viết đè.

| # | Mục | Có / không áp dụng | Tên input, output, slot, khoá dịch, token hoặc lý do |
| --- | --- | --- | --- |
| 1 | Bốn quy ước | Có | `input()`/`output()` dạng hàm; `input.required` cho `label`, `summary`, `categories`, `series`; tên trung tính nghiệp vụ (`series`, `category`, `point`); không `ViewChild`; không kiểu ECharts lộ ra — `import type` từ ECharts chỉ trong thư mục `chart` |
| 2 | Điểm mở rộng | Có | `emptyTemplate`, `errorTemplate` theo [`../COMPONENTS.md`](../COMPONENTS.md) §4 luật 2; khe `[coreChartCenter]` — nhãn HTML giữa vòng của `donut`; chú giải không có khe: giá trị đi kèm mục chú giải đi qua input `legendValues`, không template |
| 3 | `ControlValueAccessor` | Không áp dụng | Biểu đồ chỉ hiển thị, không là control form |
| 4 | `input()`, `model()`, `output()` | Có | Toàn `input()`; không `model()`; một `output()` là `retry` |
| 5 | Chuỗi qua khoá dịch | Có | Chữ cố định ở mục *Khoá i18n*; nhãn nhóm, chuỗi, mốc, `label`, `summary`, `highlightLabel` do nơi dùng truyền **đã dịch** |
| 6 | Token tầng component | Có | `--core-chart-*` — mục *Token dùng*; cầu nối token đọc lúc chạy |
| 7 | Harness | Có | `ChartHarness` (`hostSelector` `core-chart`): `getLabel()`, `getSummary()`, `getTableRows()` đọc bảng số, `getLegend()` trả mục kèm `isPressed()`, `toggleLegend(label)`, `openTable()` (bấm "Xem bảng số", trả bảng nhìn thấy), `getState()`, `clickRetry()` — biểu đồ canvas không đọc được qua DOM, nên **bảng số là bề mặt kiểm** |
| 8 | API công khai ổn định | Có | Thêm input mới là không phá vỡ. Đổi tên input, kiểu, khoá dịch, harness là thay đổi phá vỡ: mục *Dự án phải làm gì* của `CHANGELOG.md`. Nâng phiên bản ECharts là một lượt có chủ đích: đo lại chunk, chạy lại spec |

| Tên | Chiều | Kiểu | Mặc định | Ghi chú |
| --- | --- | --- | --- | --- |
| `label` | `input.required` | `string` | — | Tên biểu đồ: nhãn khung, `<caption>` bảng số |
| `summary` | `input.required` | `string \| null` | — | Câu kết luận tính từ dữ liệu. `null` **chỉ** cho biểu đồ trang trí; bản dev cảnh báo nếu `null` mà có dữ liệu |
| `categories` | `input.required` | `readonly ChartCategory[]` | — | Trục phân loại theo thứ tự hiện: `{ id: string; label: string }`. Với `pie`, mỗi mục là một phần. Trục thời gian theo mốc ngày thêm khi một spec màn cần |
| `series` | `input.required` | `readonly ChartSeries[]` | — | `{ id: string; label: string; kind: 'bar' \| 'line' \| 'pie'; tone: ChartTone; pointTones?: readonly ChartTone[]; values: readonly (number \| null)[] }` — `values` cùng độ dài `categories`; `null` là *chưa có dữ liệu* (mục *Trạng thái*); `pointTones` tô theo điểm (`pie`, cột ngang), thắng `tone` |
| `ChartTone` | kiểu | `'series-1' … 'series-6' \| 'positive' \| 'warning' \| 'negative' \| 'info' \| 'neutral'` | — | Danh sách đóng — mục *Bảng màu biểu đồ* (người dùng chốt 2026-11-27) |
| `stacked` · `area` · `horizontal` | `input` | `boolean` | `false` | Thuộc tính hình dạng: cột chồng · tô vùng dưới đường · cột ngang. Không có `donut`, không có `size` ở bản đầu (mục *Biến thể*, *Kích thước*) |
| `valueFormat` | `input` | `(value: number) => string` | định dạng số theo `LOCALE_ID` | Số **đầy đủ** — chú thích nổi, bảng số. Nơi dùng truyền hàm dựng từ cơ chế định dạng của Core ([`Format.md`](./Format.md)) |
| `axisFormat` | `input` | `(value: number) => string` | rút gọn theo `LOCALE_ID` | Nhãn trục rút gọn ("1,5 tr"); chú thích nổi **không** rút gọn |
| `tooltipRows` | `input` | `(categoryIndex: number) => readonly { label: string; value: string }[]` | trả mảng rỗng | Hàng phụ nơi dùng tính (ví dụ "Môn", "Chênh lệch"); chỉ chữ, đã thoát HTML — nơi dùng **không bao giờ** truyền HTML |
| `highlightIndex` | `input` | `number \| null` | `null` | Nhấn một vị trí trên trục phân loại (mốc đang chọn) bằng vùng tô nền; bản đầu chỉ thứ này của loại *nhấn* |
| `highlightLabel` | `input` | `string \| null` | `null` | Chữ cho mốc được nhấn, đọc ở chú thích nổi và bảng số ("Tháng đang chọn"). Có `highlightIndex` mà thiếu thì bản dev cảnh báo |
| `legend` | `input` | `'none' \| 'list' \| 'toggle'` | `'list'` | Không chú giải · danh sách thường · nút bật tắt `aria-pressed`. Chú giải liệt kê **chuỗi** (và phần của `pie`); **không nhóm theo `pointTones`** — nhóm của một điểm, ví dụ môn của một lớp ở cột ngang, là khái niệm của nơi dùng mà `Chart` không biết tên. Nơi dùng thế thì đặt `legend="none"` và dựng chú giải riêng (chấm tông cộng tên bằng chữ — mục *Accessibility*); quyết 2026-11-27, `Chart` không thêm cơ chế nhóm theo điểm |
| `legendValues` | `input` | `(categoryIndex: number) => string \| null` | `null` | Giá trị đi kèm mục chú giải của `pie` (số tiền, phần trăm đã định dạng) |
| `loading` | `input` | `boolean` | `false` | Mục *Trạng thái*, dòng `loading` |
| `emptyTemplate` · `errorTemplate` | `input` | `TemplateRef<unknown> \| null` | `null` | Luật slot ở [`../COMPONENTS.md`](../COMPONENTS.md) §4 luật 2 |
| `retry` | `output` | `void` | — | Nút "Thử lại" ở khối lỗi nạp thư viện; bấm còn **tự nạp lại thư viện** (mục *Trạng thái*, dòng `error`) nên màn không bắt buộc nghe |

Component **dumb**: không gọi API, không biết nghiệp vụ; nhận dữ liệu đã ánh xạ qua `input()`. Cập nhật bằng **đối tượng mới**, không sửa mảng tại chỗ ([`12-charting.md`](../../wiki-core/fe/12-charting.md) §5). Bản đầu **không** có output bấm điểm, đường tham chiếu, thu phóng, chọn vùng: thêm khi một spec màn cần — kèm đăng ký thành phần, đo lại chunk, và điều khiển HTML tương đương cho bàn phím.

### Khoá i18n

| Khoá | Câu | Chỗ dùng |
| --- | --- | --- |
| `chung.chart.loi` | Không tải được biểu đồ. | Khối lỗi nạp thư viện |
| `chung.chart.chuaCoDuLieu` | Chưa có dữ liệu | Ô `null` ở chú thích nổi, bảng số; câu mặc định của khung `empty` khi không có `emptyTemplate` |
| `chung.chart.chuGiai.nhan` | Chú giải | Tên khối chú giải |
| `chung.chart.bang.xem` | Xem bảng số | Nút ở chân khung — mở bảng số nhìn thấy |
| `chung.chart.bang.cotDau` | Mục | Tiêu đề cột đầu của bảng số khi nơi dùng không đặt |
| `chung.chart.bang.tomTat` | {{ten}}: {{soDiem}} điểm; nhỏ nhất {{nhoNhat}}; lớn nhất {{lonNhat}}; đầu {{dau}}; cuối {{cuoi}}. | Bảng tóm tắt khi hơn 100 hàng |
| `chung.thuLai` | Thử lại | Nút của khối lỗi — có sẵn |

## Ngoại lệ so với nguồn hình thức

**Chưa xét.** Chuẩn đo là trang HIG về biểu đồ, đã dịch theo bảng [`../DESIGN.md`](../DESIGN.md) §1.2 — trang đó chưa được đọc nên chưa có hàng nào ở bảng dịch để đo (dòng *Mốc nguồn*; *Cần chốt* 7). Các khác biệt đã biết so với nguyên tắc chung của `12-charting.md` — một bảng số ẩn cho trình đọc màn hình cộng nút "Xem bảng số" mở bảng nhìn thấy ở mọi bề rộng, vòng rỗng thay hình tròn đặc — là quyết định của người dùng và ADR-0174, không phải ngoại lệ so với HIG. Khi đọc HIG xong, mỗi chỗ khác viết thành một hàng *# · chỗ · nguồn hình thức · CoreAndSkill · lý do · vì sao* theo mã của ADR-0143 quyết định 11.

## Ổn định bố cục, hiệu năng

- **Bố cục:** khung chiều cao cố định theo `--core-chart-height`; `loading`, `error`, `empty` thay **vùng vẽ** trong đúng khung đó, không đổi cao; đổi dữ liệu, bật tắt chuỗi ở chú giải, đổi theme không đổi kích thước khung. Chú giải có số mục theo dữ liệu nên **chiều cao của chú giải đổi theo dữ liệu**, không theo trạng thái — nơi dùng đặt biểu đồ trong thẻ cao đủ cho trường hợp xấu nhất hoặc cho chú giải cuộn riêng (`pie` nhiều phần). Khung ẩn không `init` tới khi có bề rộng. Nút "Xem bảng số" luôn có mặt, cùng cỡ, ở mọi bề rộng; bảng nhìn thấy mở trong hộp thoại nên **không đẩy** nội dung liền kề.
- **CSS, hiệu năng:** tuân [ADR-0146](../../adr/0146-ngan-sach-hieu-nang-fe-co-trang-toi-da-100-dom-luoi-3000-do-cpu-4x-tren-may-dev-cam-backdrop-filter-bong-hai-lop.md): không `backdrop-filter`, không bóng hai lớp trở lên trên khung; chú thích nổi mang `--core-elevation-pop`. Chunk của thư viện nạp trễ sau lần vẽ đầu, nằm trong ngân sách riêng của [ADR-0174](../../adr/0174-bieu-do-core-boc-echarts-nap-dong-chi-canvas.md) quyết định 4 (spec không chép số; đo ở bước 4b của `05-gate.md`). Bảng số ẩn tối đa 100 hàng (cùng lý do ngân sách DOM). Hoạt cảnh tắt khi hơn 1.000 điểm.

## Do / Don't

- ✅ Truyền dữ liệu đã ánh xạ qua `input()`; hàm định dạng dựng từ cơ chế định dạng của Core.
- ✅ Viết `summary` bằng kết luận tính từ chính dữ liệu đang vẽ.
- ✅ `null` cho kỳ chưa có dữ liệu; đường đứt, bảng số ghi "chưa có dữ liệu".
- ✅ Trục giá trị của cột bắt đầu từ 0.
- ✅ Cùng một nhóm mang cùng một tông ở mọi biểu đồ cùng màn.
- ❌ Không truyền `EChartsOption`, mã màu, tên biến CSS hay HTML vào chú thích nổi.
- ❌ Không vẽ 0 thay cho *chưa có dữ liệu*.
- ❌ Không để màu là kênh duy nhất — mỗi phần có tên và số bằng chữ.
- ❌ Không dựng biểu đồ trang trí có `summary` rỗng cho dữ liệu nghiệp vụ.
- ❌ Không import `echarts`, `zrender` ngoài thư mục `chart`; không import tĩnh ([ADR-0174](../../adr/0174-bieu-do-core-boc-echarts-nap-dong-chi-canvas.md) quyết định 12).
- ❌ Không `::ng-deep`; không ghi giá trị hình trần vào mã dựng cấu hình.

## Cần chốt

| # | Câu hỏi | Ai trả lời được |
| --- | --- | --- |
| 1 | ~~Bảng màu biểu đồ~~ **Đã trả lời 2026-11-27 (người dùng, qua phiên chính):** không pastel nhạt; tông đậm như bản xem trước, mỗi tông ≥ 3:1 so với nền thẻ ở cả hai theme; dựng từ token có sẵn — mục *Bảng màu biểu đồ* (kèm bảng tương phản). Luật `cat-<n>` ở §2 không đổi, đề nghị nới đã gỡ | Đã trả lời |
| 2 | ~~Giá trị chuyển động của vai biểu đồ~~ **Đã trả lời 2026-11-27 (người dùng duyệt):** vào 280 ms, nảy nhẹ (`--core-ease-overshoot-soft`), lần lượt 25 ms, cập nhật 200 ms; giảm chuyển động thì khung mờ 100 ms — [`../DESIGN.md`](../DESIGN.md) §7, §12.3 | Đã trả lời |
| 3 | ~~Ba chiều cao vùng vẽ~~ **Đã trả lời 2026-11-27 (người dùng):** bản đầu một cỡ gần bản xem trước, bỏ input `size`; thêm cỡ khi một màn cần — mục *Kích thước* | Đã trả lời |
| 4 | ~~Ngưỡng chuyển sang bảng số khi hẹp~~ **Đã trả lời 2026-11-27 (người dùng):** khung hẹp vẫn vẽ biểu đồ — mục *Responsive* | Đã trả lời |
| 5 | ~~Bảng số cho người nhìn dùng bàn phím~~ **Đã trả lời 2026-11-27 (người dùng):** nút "Xem bảng số" ở mọi bề rộng, bảng nhìn thấy mở được bằng bàn phím. **Lựa chọn của lượt spec:** bảng nhìn thấy mở trong hộp thoại `Dialog` cỡ `lg` thay vì ngay dưới biểu đồ, để không đẩy nội dung liền kề; chưa ai xem hình | Người dùng, khi xem bản dựng |
| 6 | **Chưa vào bản đầu:** trộn cột và đường trong một biểu đồ; trục thời gian theo mốc ngày; tán xạ; đường tham chiếu; sự kiện bấm điểm; **thu phóng, chọn vùng (người dùng chốt 2026-11-27 không có ở bản đầu)**; hình tròn đặc; thêm cỡ chiều cao. Mỗi thứ thêm khi một spec màn cần | Người dùng, khi có màn cần |
| 7 | **Đọc trang HIG về biểu đồ** và thêm dòng *Mốc nguồn*, bảng *Ngoại lệ so với nguồn hình thức*, hàng ở bảng dịch [`../DESIGN.md`](../DESIGN.md) §1.2 — spec này chưa làm vì lượt viết không đọc được web; viết đè khi dựng. Lý do chọn vòng rỗng cho `pie` là suy diễn cho tới lúc đó | `design-expert` (lượt dựng đầu tiên) |
| 9 | **Nét đường 1,5 px** (`--core-border-width-control`) thay 2 px của bản xem trước — chấp nhận ở bản đầu; xem trên bản chạy, thấy mảnh thì thêm một bậc ngữ nghĩa cho nét đồ hoạ (mở rộng bảng token) | Người dùng, khi xem bản dựng |
| 10 | ~~Ba hằng chưa thành token trong mã~~ **Đã làm 2026-11-27 (đọc mã):** `_token.scss`, chuỗi `$pie-inner-radius: var(--core-chart-pie-inner-radius, 58%);`, chuỗi `$area-opacity:`; `src/chart-option.ts` đọc từ cầu nối token, không còn hằng `PIE_RADIUS`, `AREA_OPACITY` | Đã trả lời |
| 8 | ~~`donut` mặc định~~ **Lượt spec tự chọn 2026-11-27:** bỏ input `donut`, `pie` luôn vòng rỗng; lý do ở mục *Biến thể* | Đã trả lời |

## Lịch sử quyết định

| Ngày | Giá trị cũ → giá trị mới | Vì sao |
| --- | --- | --- |
| 2026-11-27 | Spec `Chart` bọc PrimeNG, rút 2026-11-10 (chờ thiết kế NXT) → spec sống mới, bọc Apache ECharts sau API riêng của Core, Canvas, nạp động; bản đầu không thu phóng, không chọn vùng; bảng màu, giá trị chuyển động, chiều cao chờ duyệt | Người dùng chốt thêm biểu đồ vào Core, bọc ECharts (2026-11-27); [ADR-0174](../../adr/0174-bieu-do-core-boc-echarts-nap-dong-chi-canvas.md) quyết định 3, 7, 8, 14 |
| 2026-11-27 (người dùng chốt, qua phiên chính) | Bảng màu đề xuất (sáu tông `cat-<n>` đặc, bốn tông trạng thái, một trung tính, kèm đề nghị nới luật `cat-<n>`) → tông đậm pha từ token có sẵn, sáu token `--core-color-chart-1…6` mỗi cái ≥ 3:1 ở cả hai theme, **không nới luật `cat-<n>`**; giá trị chuyển động: đề xuất → người dùng duyệt; ba cỡ chiều cao + input `size` → một cỡ `--core-chart-height`; khung hẹp thay vùng vẽ bằng bảng số → vẫn vẽ, kèm nút "Xem bảng số" ở mọi bề rộng; input `donut` mặc định `false` → bỏ, `pie` luôn vòng rỗng | Người dùng trả lời *Cần chốt* 1–5 ngày 2026-11-27: tông nhạt của bản đề xuất không đạt 3:1; muốn người dùng bàn phím đọc được số; `donut` là chi tiết API do lượt spec chọn |
| 2026-11-27 (lượt đối chiếu mã `core-chart`) | `📐` → `🚧` kèm bảng *Có thật hôm nay → sẽ thành* và dòng *Mốc nguồn* (HIG chưa đọc, ghi đúng như vậy); `-line-width` ← `--core-border-width-2` → `--core-border-width-control` (nguyên thuỷ bị ADR-0133 cấm, bậc ngữ nghĩa có sẵn, nét 1,5 px); `PIE_RADIUS`, `AREA_OPACITY` hằng trong mã → token `--core-chart-pie-inner-radius`, `-pie-outer-radius`, `-area-opacity` ở §12.4; ghi hai hành vi mã đã làm — "Thử lại" vừa phát `retry` vừa nạp lại thư viện, khung `empty` mặc định hiện `chung.chart.chuaCoDuLieu`; thêm mục *Ngoại lệ so với nguồn hình thức* ("chưa xét") | Mã đã về nên spec thôi `📐` (luật D42, `../CLAUDE.md` §2); các chỗ mã làm ngoài spec đều hợp lý và được chấp nhận; token tầng component khai theo §6.5 của `DESIGN.md` |
| 2026-11-27 (lượt đối chiếu trang chủ doanh thu) | Chưa nói chú giải của cột ngang tô theo điểm → ghi: `legend` chỉ liệt kê chuỗi, không nhóm theo `pointTones`; khối *Doanh thu theo lớp* đặt `legend="none"` và dựng chú giải môn riêng (`app-home-subject-legend`) | Mã trang chủ làm vậy; `Chart` không biết tên nhóm của điểm nên không thể liệt kê; chấp nhận chú giải riêng của màn thay vì mở rộng `Chart` |
| 2026-12-02 (bộ C xanh rêu, ADR-0176) | Bảng tương phản tông biểu đồ tính trên bộ Pastel → tính lại trên bộ C; công thức pha `--core-color-chart-1…6` giữ — mọi tông vẫn ≥ 3:1 ở cả hai theme, thấp nhất 3,39 (`series-3`, sáng, thẻ trong mờ) | Người dùng duyệt bộ C 2026-12-02; ADR-0176 quyết định 4.5 bước 3 giao tính lại bảng màu biểu đồ |
