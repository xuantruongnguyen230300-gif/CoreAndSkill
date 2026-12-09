---
kind: luat
scope: core
verified: chua-doi-chieu
---

# DataGrid

🚧 **ĐÃ CHỐT — ĐANG THI CÔNG.** Mã đã về (đọc 2026-11-16, lô lưới của đợt đổi giao diện). Spec viết ngày 2026-11-13 theo [ADR-0145](../../adr/0145-mot-datagrid-phan-trang-so-phia-may-chu-toolbar-cau-hinh-khai-bao-chon-theo-id-qua-trang-thay-table-data-table-va-tai-them.md) quyết định 1–3, 6–16 và [ADR-0149](../../adr/0149-dot-nay-chi-component-dung-chung-datagrid-moi-chua-go-table-data-table-be-hang-loat-va-xuat-theo-id-tam-hoan-bo-cuc-prototype-da-duyet.md) quyết định 2, 6, 7; người dùng quyết định thêm 2026-11-16: cho đổi cỡ cột (thay ADR-0145 quyết định 18 vế *đổi độ rộng cột*, [ADR-0150](../../adr/0150-datagrid-doi-co-cot-bang-tay-cam-o-tieu-de-go-lop-core-fiori-cuoi-dot-component.md); bề rộng **không lưu** trong đợt này). Nhãn giữ `🚧` vì chưa ai mở tệp này ra đối chiếu trọn từng mục với mã; bảng dưới khai phần đã neo và phần còn nợ. [ADR-0152](../../adr/0152-mo-luot-chuyen-man-ba-danh-sach-sang-datagrid-phan-trang-so-toolbar-chi-hanh-dong-co-be-go-data-table-roi-table-cuoi-luot.md) (2026-11-16) mở lượt chuyển màn: URL mang `page`, `pageSize` do lượt đó viết mã; cột chọn tắt được khi màn không có hành động hàng loạt (quyết định 7). Hai phần còn hoãn tới ADR mở lượt BE của chúng (ADR-0152 quyết định 3) và ghi 📐 ngay chỗ chúng xuất hiện: hành động hàng loạt; xuất theo id đã chọn. **Màn Người dùng hết hoãn cả hai từ 2026-11-17** ([ADR-0154](../../adr/0154-ngung-hoat-dong-la-khoa-do-quan-tri-xoa-nguoi-dung-la-xoa-mem-giu-ten-dang-nhap-mo-hang-loat-man-nguoi-dung.md) quyết định 7, 8, 10; BE chưa về, vẫn 📐); màn Vai trò và Đơn vị còn hoãn. **Bộ Pastel (2026-11-23, chỉ trên nhánh dự án):** khung lưới **nền đặc**, không kính — người dùng chốt quay về nền đặc sau phép đo sớm: kính trên lưới 100 dòng ở CPU chậm rơi khoảng 40 khung ([ADR-0171](../../adr/0171-nhanh-du-an-backdrop-filter-chi-o-core-card-tru-the-so-lieu-nen-dac-du-phong-do-cuon-tren-gpu-theo-adr-0146-va-thu-tay-khong-dat-thi-lui-cong-f79-chi-mien-card.md) quyết định 5, lùi riêng bề mặt này; thẻ `Card` giữ kính). Bo 16 theo giá trị `--core-radius-container`; các hàng *Bộ Pastel* cuối bảng dưới.

| Mục trong spec | Có thật hôm nay (đường dẫn dưới `src/FE/src/app/shared/components/data-grid/`) | Còn nợ |
| --- | --- | --- |
| Selector, input, output | `data-grid.component.ts`, chuỗi `selector: 'core-data-grid'`, chuỗi `readonly selectionScope = input('');`, chuỗi `readonly selectionReset = output<number>();` | — |
| Kiểu cột, ngữ cảnh ô | `data-grid.types.ts`, chuỗi `export interface DataGridColumn {`; `data-grid-cell.directive.ts`, chuỗi `selector: 'ng-template[coreDataGridCell]'` | — |
| API ngoài spec cũ | `data-grid.component.ts`, chuỗi `readonly toolbarBusy = input<Readonly<Record<string, boolean>>>({});`, chuỗi `readonly sortChange = output<DataGridSort>();`, chuỗi `readonly pageStateChange = output<CorePageState>();`; `data-grid-cell.directive.ts`, chuỗi `readonly coreDataGridCellOf = input<readonly T[] \| null>(null);`; `data-grid.harness.ts`, chuỗi `async hasSelectionColumn()` | — (đã ghi vào mục *API*) |
| Bảng thật, vùng báo kết quả, sắp xếp | `data-grid.component.html`, chuỗi `<caption class="core-visually-hidden">`, chuỗi `role="status"`, chuỗi `[attr.aria-sort]="ariaSort(c)"` | — |
| Cột ghim, tiêu đề dính, vùng cuộn | `data-grid.component.scss`, chuỗi `.ghim-dau {`, chuỗi `.ghim-cuoi {`, chuỗi `scrollbar-gutter: stable;` | — |
| Ô tiêu đề thẳng hàng với ô thân (cùng `left`, `width`; cả khi cuộn ngang, đổi cỡ cột) | `_tieu-de.scss`, chuỗi `thead th:not(.ghim-dau, .ghim-hai, .ghim-cuoi) {` (ô ghim của tiêu đề giữ `sticky`); `data-grid.can-cot.spec.ts`, chuỗi `bảng cuộn ngang: thẳng hàng ở đầu và khi đã cuộn, ô ghim vẫn dính` | — |
| Hàng giữ chỗ, tải lại mờ | `data-grid.component.html`, chuỗi `than--giu-cho`; `data-grid.component.scss`, chuỗi `opacity: var(--core-opacity-busy);` | Số hàng giữ chỗ do hằng trong mã đặt trần — `Cần chốt` 2 |
| Hàng giữ chỗ lần đầu qua trễ LW14 (mục *Trạng thái*, dòng `loading`; viết 2026-11-17) | Có (đọc mã 2026-11-17): `data-grid.component.ts`, chuỗi `protected readonly hienGiuCho = coreDeferredLoading(`; `data-grid.component.html`, chuỗi `@if (hienGiuCho()) {` trong `than--giu-cho` — sửa sau lần đo 2026-11-16 thấy hàng giữ chỗ hiện ngay | Chưa đo lại bằng trình duyệt — `test-engineer` |
| Chọn theo khoá, giữ qua trang | `data-grid-selection.ts`, chuỗi `export function chonTrang<K>(`, chuỗi `export function luaChonChoToolbar<` | — |
| Cột: kiểm khai, bố cục, sắp xếp | `data-grid-columns.ts`, chuỗi `export function kiemCot(`, chuỗi `export function sapXepKe(` | — |
| Token tầng component | `_token.scss`, chuỗi `--core-data-grid-pin-offset`, chuỗi `--core-data-grid-actions-width` | Mặc định ba token đổi cỡ cột còn trỏ bậc nguyên thuỷ (`_token.scss`, chuỗi `$col-min-width: var(--core-data-grid-col-min-width, var(--core-size-56));`) — trái ADR-0133; đổi sang `--core-layout-column-min`, `-column-max`, `-column-step` — mục *Kích thước* — `frontend-expert` |
| Cột hành động | `data-grid.component.html`, chuỗi `chung.luoi.thaoTac` | — |
| Harness | `data-grid.harness.ts`, chuỗi `export class DataGridHarness`, chuỗi `async getColumnWidth(key: string)`, chuỗi `async isColumnResizable(key: string)`, chuỗi `async resizeColumnWithKey(key: string, phim: TestKey)` | — |
| Trang trưng bày, ngân sách DOM | `src/FE/src/app/platform/trung-bay/components/mau-data-grid/mau-data-grid.component.html`, chuỗi `<core-data-grid`; `data-grid.bo-cuc.spec.ts`, chuỗi `'ngân sách DOM (ADR-0146 quyết định 2): cỡ 20 và 100, mọi cột mặc định hiện'` | — |
| Rê hàng đang chọn | `data-grid.component.scss`, chuỗi `tbody tr.da-chon:hover > *` (giữ nền chọn `-row-selected-bg`) | Spec nêu `--core-color-bg-selected-hover` — `Cần chốt` 5 |
| Đổi cỡ cột ([ADR-0150](../../adr/0150-datagrid-doi-co-cot-bang-tay-cam-o-tieu-de-go-lop-core-fiori-cuoi-dot-component.md)) | `data-grid-resize.directive.ts`, chuỗi `selector: '[coreDataGridColResize]'`, chuỗi `role: 'separator',`, chuỗi `export function beRongTheoPhim(`; `data-grid.component.ts`, chuỗi `readonly columnWidths = model<DataGridColumnWidths>({});`; `data-grid.component.html`, chuỗi `[coreDataGridColResize]="daKeo(c)"`, chuỗi `@if (!c.grow) {` (cột `grow` không có tay cầm; cột chọn, cột hành động không có); `data-grid-columns.ts`, chuỗi `clamp(var(--dg-col-min), ${da}px, var(--dg-col-max))` (bề rộng nơi dùng đặt bị kẹp khi vẽ); ca `data-grid.doi-co.spec.ts`, chuỗi `nơi dùng đặt columnWidths ngoài khoảng: lưới kẹp khi vẽ` | — |
| Tooltip cho ô bị cắt | Có (đọc mã 2026-11-23): `data-grid.component.html`, chuỗi `coreTooltipDelegate="td.o, th.o"`; điều kiện hiện và nguồn chữ ở `src/FE/src/app/shared/components/tooltip/src/tooltip-uy-quyen.ts`, hàm `biCat`, hàm `chuCuaO` | Phần tử thu gọn mang `data-core-tooltip-text` (2026-11-23, mục *Kích thước*): bộ chọn ủy quyền thêm `[data-core-tooltip-text]` — `frontend-expert` |
| Cột xuống dòng `wrap` (người dùng chốt 2026-11-23; mục *Kích thước*, đoạn *Ngoại lệ — cột `wrap`*) | Chưa có: mọi ô một dòng — `data-grid.component.scss`, chuỗi `white-space: nowrap;`; `data-grid.types.ts`, chuỗi `export interface DataGridColumn {` chưa có trường `wrap` | Thêm `wrap?: boolean`; ô của cột đó xuống dòng, hàng cao theo nội dung — `frontend-expert`. Lệch ADR-0145 quyết định 11 — `architect` ghi |
| Cột chọn tắt được (ADR-0152 quyết định 7) | `data-grid-columns.ts`, chuỗi `export function coCotChon(`; `data-grid.component.html`, chuỗi `@if (coCotChon()) {`; `data-grid.component.scss`, chuỗi `&:not([data-chon]) {` (offset ghim `--dg-pin` về 0); ca `data-grid.component.spec.ts`, chuỗi `cột chọn chỉ có khi toolbarConfig.bulk có mục không hidden`; ca `data-grid.can-cot.spec.ts`, chuỗi `không cột chọn` (thẳng cột và offset ghim, cả hai chế độ); vế `export.bySelection` (người dùng chốt 2026-11-17; đọc mã 2026-11-17): `data-grid-columns.ts`, chuỗi `config.export.bySelection === true`; ca `data-grid-columns.spec.ts`, chuỗi `coCotChon: bulk có mục hiện, hoặc export hiện kèm bySelection`; ca `data-grid.component.spec.ts`, chuỗi `chỉ export.bySelection (không bulk): có cột chọn` | — |
| Mẫu ô cho cột do nơi dùng cấp từ ngoài (ADR-0152 quyết định 5) | Truy vấn nội dung của lưới **nhận** mẫu đặt trong `@for` của template màn: ca `data-grid.mau-ngoai.spec.ts`, chuỗi `một mẫu trong @for in giá trị của chính cột đó, theo từng dòng`, chuỗi `danh sách cột ngoài đổi: mẫu theo kịp`; seam: `src/FE/src/app/platform/config/cot-mo-rong.ts`, chuỗi `export function sangCotDataGrid` | Màn khai mẫu lặp theo cột ngoài — lượt chuyển màn; không đổi API lưới (`Cần chốt` 10 đã trả lời) |
| Hành động hàng loạt, xuất theo id 📐 | Phía lưới đã chuyển tiếp phạm vi `keys` (`ToolbarSelection.keys`); nối máy chủ chưa có | Màn Người dùng hết hoãn (ADR-0154 quyết định 7, 8, 10) — nối máy chủ khi BE về, spec màn [`../Screens/10-nguoi-dung.md`](../Screens/10-nguoi-dung.md); màn Vai trò, Đơn vị còn hoãn tới ADR mở lượt BE (ADR-0152 quyết định 3) |
| URL, phân trang số của store (ADR-0152 quyết định 4) | `src/FE/src/app/core/list/list-state.store.ts`, chuỗi `pageSize: CO_TRANG_MAC_DINH,`, chuỗi `setPage(page: number): void {`; không còn chuỗi `loadMore(` dưới `src/FE/src/app/core/list/`; ba màn dùng lưới — `<core-data-grid` ở `platform/quan-tri/nguoi-dung/pages/danh-sach/danh-sach-nguoi-dung.page.html`, `platform/quan-tri/vai-tro/pages/danh-sach/danh-sach-vai-tro.page.html`, `platform/he-thong/don-vi/pages/danh-sach/danh-sach-don-vi.page.html` (đọc mã 2026-11-16, chỉ đọc chuỗi, chưa đối chiếu hành vi từng màn) | Đối chiếu hành vi từng màn với bảng *URL* và spec màn 10, 11, 20 — `test-engineer` |
| Liên kết trong ô — không gạch chân khi nghỉ, gạch chân khi rê và focus (mục *Trạng thái*, đoạn *Liên kết trong ô*) | `data-grid.component.scss`, chuỗi `tbody :is(td, th) a:not(.core-button) {` (cùng khối: `:focus-visible`, `@media (hover: hover)`); token `_token.scss`, chuỗi `$link-text: var(--core-data-grid-link-text,`; mẫu ô là nội dung chiếu nên lưới tắt đóng gói: `data-grid.component.ts`, chuỗi `encapsulation: ViewEncapsulation.None,` (luật F55, SCSS mở đầu bằng `core-data-grid`); không đổi `a` toàn cục ở `sinh-lop.css`; ca `data-grid.lien-ket.spec.ts`, chuỗi `nghỉ: màu liên kết, đậm vừa, không gạch chân`; `e2e/trung-bay/data-grid-hinh-thuc.spec.ts`, chuỗi `liên kết trong ô: nghỉ không gạch chân, rê thì gạch chân` | — |
| Thanh công cụ cao 44 gồm vạch dưới (mục *Kích thước*, hàng *Thanh công cụ*) | `data-grid.component.scss`, chuỗi `.thanh-cong-cu::after {` — vạch dưới vẽ đè lên mép dưới của thanh (`position: absolute`), thanh đo đúng `--core-layout-toolbar-height` | 🚧 Cao 52, đệm dọc của `Toolbar` (người dùng duyệt 2026-11-23, chỉ trên nhánh dự án; [`Toolbar.md`](./Toolbar.md) hàng *Chiều cao khung 52*): lưới không đổi mã — đọc token; sàn chiều cao của khung tăng theo vì cộng `--core-layout-toolbar-height` (hàng *Sàn chiều cao* dưới). Chờ CSS sinh phát lại — `frontend-expert` |
| Sàn chiều cao của khung, lưới tự ăn phần cao còn lại (mục *Kích thước*, ListScreen.md §4) | `data-grid.component.scss`, chuỗi `min-block-size: tp.$min-height;` và chuỗi `flex: 1 1 auto;` ở khối `core-data-grid {`; `_token.scss`, chuỗi `$min-height: calc(`; ca `data-grid.san-cao.spec.ts`, chuỗi `cột chứa thấp hơn sàn: vùng cuộn giữ sàn, Toolbar và Pagination không bị cắt`; e2e `e2e/man/ca-khoi-danh-sach.ts`, chuỗi `export async function kiemSanVungCuon(` | — |
| Bộ Pastel — khung và mọi ô nền đặc, không kính (người dùng chốt 2026-11-23: khung lưới quay về nền đặc) | **Có** (đọc mã 2026-11-23): `data-grid.component.scss`, chuỗi `background-color: tp.$bg;` ở khung và ở mọi `th`, `td`; `_token.scss`, chuỗi `$bg: var(--core-data-grid-bg, var(--core-color-bg-surface));`; thư mục `data-grid/` không còn tệp `_kinh.scss`, không còn chuỗi `backdrop-filter`, `translucent`, `sticky-bg` dưới `data-grid/` (đọc 2026-11-23) | Miễn trừ F79 cho `data-grid/` gỡ theo ADR-0171 quyết định 5 bước 2 — chưa đối chiếu trong lượt này (`architect`, `frontend-expert`); dòng nhật ký kèm số đo, bước 3 — `architect` |
| Bộ Pastel — bo 16 | `data-grid.component.scss`, chuỗi `border-radius: var(--core-radius-container);` — mã đã đọc token vai | Không đổi mã: giá trị `--core-radius-container` 14 → 16 ở bảng của `DESIGN.md` |
| Khung chỉ bóng, không viền; tay cầm chỉ hiện khi rê hay focus (người dùng chốt 2026-11-16) | `data-grid.component.scss`, chuỗi `box-shadow: var(--core-elevation-card);` (không còn `border:` ở khối `core-data-grid {`); `_tieu-de.scss`, chuỗi `th:hover > .tay-cam::after,`; ca `data-grid.hinh-khung.spec.ts`, chuỗi `khung không viền, có bóng thẻ không quá hai lớp` | — |
| Chuyển động (🚧 đã chốt 2026-11-26 — [ADR-0173](../../adr/0173-nhanh-du-an-chuyen-dong-muc-ro-tran-350-ms-chieu-ra-theo-duong-dong-cua-cdk-chuyen-trang-view-transitions-goc-do-tren-gpu-vuot-ngan-sach-thi-giam-dung-cho.md), chỉ trên nhánh dự án) | Mã đã về (đọc mã 2026-11-26), chưa đo: hàng hiện lần lượt bật bằng `tbody[data-vao]` chỉ ở lần dữ liệu đầu — `data-grid.component.html`, chuỗi `[attr.data-vao]="vaoDau() ? '' : null"`; cờ ở `data-grid-vao-dau.ts`; CSS ở `_vao-dau.scss`, chuỗi `.than[data-vao] > tr[data-row] {`. Mờ thân khi tải lại giữ: `data-grid.component.scss`, chuỗi `transition: opacity var(--core-motion-duration-normal) var(--core-motion-ease-standard);`. Hàng giữ chỗ → dòng thật: thân giữ chỗ có chiều ra riêng — `data-grid.component.html`, chuỗi `(animate.leave)="chieuRaGiuCho($event)"` | Đo ô *lưới 100 dòng hiện lần đầu* của ADR-0173 qđ 9 — `test-engineer` |

**Nền:** tự dựng trên thẻ `<table>` gốc; `@angular/cdk/testing` cho harness; **không** `@angular/cdk/scrolling` — không cuộn ảo (ADR-0145 quyết định 3). Menu `…`, hộp xác nhận, toast là `Menu`, `Dialog`, `Toast` đã có. Lý do: trang tối đa 100 dòng, không bài toán nào cần thư viện lưới (ADR-0145, phương án D).

**Mốc nguồn:** HIG `lists-and-tables` (đọc 2026-11-16); giá trị: bản xem trước đã duyệt 2026-11-13, khối "DataGrid core-data-grid — component bảng duy nhất"; bộ Pastel: bản xem trước đã duyệt 2026-11-23 (ADR-0170) — bản xem trước vẽ khung lưới là thẻ kính, spec giữ nền đặc theo lời chốt sau phép đo; token: `--core-data-grid-*`.

---

## Mục đích

Một lưới dữ liệu phía máy chủ dùng chung — khung gồm [`Toolbar.md`](./Toolbar.md), vùng bảng và [`Pagination.md`](./Pagination.md) — để đọc, sắp xếp, chọn theo khoá dòng và thao tác trên một trang bản ghi, bố cục không dời khi đổi trạng thái.

## Khi nào dùng / khi nào KHÔNG dùng

| Dùng | Không dùng |
| --- | --- |
| Mọi danh sách dữ liệu phía máy chủ có phân trang, sắp xếp một cột, chọn nhiều dòng — người dùng, vai trò, đơn vị (ADR-0145 quyết định 1) | 🛑 Bảng không phải danh sách dữ liệu — vài dòng cố định, bảng cấu hình, ma trận ô đánh dấu → thẻ `<table>` gốc cùng lớp kiểu dáng ở CSS toàn cục, không component. **Ngoại lệ có tên (2026-11-27, người dùng chốt):** bảng *Học sinh còn nợ nhiều nhất* của trang chủ doanh thu (module `trung-tam` đã gỡ; spec ở `ea5f502:docs/Design/Screens/43-trung-tam-trang-chu-doanh-thu.md`) — tối đa mười dòng cố định — **dùng `DataGrid`**, `toolbarConfig = null` nên không có Toolbar, thanh phân trang giữ; không thêm chế độ bảng tĩnh. Ghi ở [`../../adr/nhat-ky-quyet-dinh.md`](../../adr/nhat-ky-quyet-dinh.md), dòng 2026-11-27 *Bảng Học sinh còn nợ nhiều nhất … dùng `DataGrid` như hiện có* |
| [`ValueHelp.md`](./ValueHelp.md) khi dữ liệu đến từ máy chủ | 🛑 Sửa tại chỗ trong ô → `EditableGrid`, component riêng ([ADR-0019](../../adr/0019-ba-component-nang-thuoc-core.md)) |
| Màn danh sách **mới**; màn đang có chuyển sang khi tới lượt chuyển màn | 🛑 Màn đang có chưa chuyển → [`Table.md`](./Table.md), bị `DataGrid` thay nhưng chưa gỡ (ADR-0149 quyết định 3) |
| | 🛑 Dữ liệu phân cấp, biểu đồ → chưa có component; dòng thời gian sự kiện → [`Timeline.md`](./Timeline.md) |
| | 🛑 Luồng liên tục, tải thêm, cuộn vô hạn → không có: lưới chỉ phân trang số |

## Biến thể

Không có biến thể thị giác: một mật độ gọn, một dạng ([ADR-0143](../../adr/0143-nguon-hinh-thuc-ios-don-gian-tu-dung-tren-token-va-cdk-bo-fiori-nxt-ha-co-tep-sinh-go-cong-cu-chep-mat-do-gon-menu-thu-hep.md) quyết định 5). Hai bảng dưới là vai trò, không phải biến thể.

| Chế độ chọn | Toolbar | Hành động |
| --- | --- | --- |
| Không chọn | Nội dung thường | Hành động hàng loạt hiện nhưng vô hiệu |
| Theo khoá — `selection` có phần tử | Cùng khung, đổi nội dung: số đã chọn, *Bỏ chọn*, chip *ở trang khác* | Hành động hàng loạt áp cho các khoá đã chọn; Xuất: 📐 đúng các dòng đã chọn (ADR-0148) |
| Mọi kết quả — `allResults` | Dải *Chọn tất cả N kết quả* đã bấm | Chỉ Xuất, theo bộ lọc; hành động hàng loạt vô hiệu kèm lý do |

| Vai cột | Vị trí | Ghi chú |
| --- | --- | --- |
| Chọn | Ghim đầu, bề rộng cố định | Ô tiêu đề chọn hay bỏ **trang đang xem**, có trạng thái hỗn hợp. Vắng khi màn không khai hành động hàng loạt và không khai `export.bySelection` — mục *Chọn nhiều dòng* |
| Định danh | Cột khai `identifier`, ghim sau cột chọn | Nhãn truy cập của ô chọn lấy từ ô này; `<th scope="row">` |
| Thường | Giữa, cuộn ngang trong vùng lưới | Đúng một cột `grow` co giãn theo khung; còn lại bề rộng khai sẵn |
| Hành động | Ghim cuối, bề rộng cố định | Luôn hiện, các icon cùng cỡ, tối đa hai nút, phần dư vào nút tràn `overflow` ([`Menu.md`](./Menu.md)) |

## Kích thước

Một mật độ. Ô một dòng; chữ dài hơn ô bị cắt bằng `…`, chữ đủ nằm trong DOM và hiện ở [`Tooltip.md`](./Tooltip.md) khi bị cắt (ADR-0145 quyết định 11). Người dùng chốt 2026-11-16: **một** Tooltip dùng chung cho cả thân bảng, ủy quyền theo ô đang rê hay focus — không gắn Tooltip vào từng ô, để không vượt ngân sách DOM ([ADR-0146](../../adr/0146-ngan-sach-hieu-nang-fe-co-trang-toi-da-100-dom-luoi-3000-do-cpu-4x-tren-may-dev-cam-backdrop-filter-bong-hai-lop.md)); chỉ hiện khi chữ thực sự bị cắt. API của chế độ ủy quyền: `Cần chốt` 3. 🚧 Phần tử trong ô mang thuộc tính `data-core-tooltip-text` — chữ "+n" của một danh sách nhãn đã thu gọn (người dùng chốt 2026-11-23: nhiều vai trò thì hiện nhãn đầu kèm "+n") — cũng nhận lời chú ủy quyền đó, với chữ là giá trị thuộc tính và không cần bị cắt ([`Tooltip.md`](./Tooltip.md), `coreTooltipDelegate`); lưới vẫn chỉ một chỉ thị cho cả thân. Chưa vào mã — bảng đầu tệp, hàng *Tooltip cho ô bị cắt*.

🚧 **Ngoại lệ — cột `wrap`** (người dùng chốt 2026-11-23; khác vế *ô một dòng* của ADR-0145 quyết định 11 cho đúng cột khai `wrap`; chưa vào mã — bảng đầu tệp, hàng *Cột xuống dòng `wrap`*). Cột khai `wrap: true` thì ô của nó xuống dòng thay vì cắt `…`; hàng cao bằng ô cao nhất của hàng, không thấp hơn `--core-data-grid-row-height`; các ô khác trong hàng vẫn một dòng, căn dọc như lưới đang vẽ; cột ghim dính như cũ. **Chỉ khai cho cột mà ô là nhãn `core-tag` mang chữ do người dùng nhập** — tên môn, tên vai trò: [`Tag.md`](./Tag.md) cho nhãn dài xuống dòng trong viên, không cắt. Chữ thường không khai `wrap`, vẫn một dòng, cắt `…`. Ô `wrap` không bị cắt nên lời chú ủy quyền không hiện ở đó.

| Khoản | Token |
| --- | --- |
| Hàng dữ liệu | `--core-data-grid-row-height` ← `--core-size-row-md` |
| Hàng tiêu đề | `--core-data-grid-header-height` ← `--core-size-row-header` |
| Thanh công cụ | `--core-layout-toolbar-height` — cố định ở cả hai chế độ; **tính cả** vạch ngăn dưới do khung vẽ, không cộng thêm ([`Toolbar.md`](./Toolbar.md) mục *Kích thước*) |
| Cột chọn, offset cột ghim thứ hai | `--core-data-grid-pin-offset` ([`../DESIGN.md`](../DESIGN.md) §12.4) |
| Sàn của vùng cuộn | `--core-data-grid-scroll-min-height` ← `--core-layout-scroll-region-min` |
| Sàn của cả khung, và cách lưới ăn chỗ | Khung tự mang `flex: 1 1 auto` và `min-block-size` = thanh công cụ + sàn vùng cuộn + thanh phân trang + vạch trên của thanh phân trang, đọc từ token của chính ba phần đó — màn **không** khai `flex` hay sàn cho `core-data-grid`. Cột chứa thấp hơn sàn thì khung không co tiếp, cột chứa tràn và `main` cuộn ([`../Templates/ListScreen.md`](../Templates/ListScreen.md) §4) |
| Cột hành động | `--core-data-grid-actions-width` ([`../DESIGN.md`](../DESIGN.md) §12.4) |
| Bề rộng nhỏ nhất, lớn nhất, bước phím khi đổi cỡ cột | `--core-data-grid-col-min-width` ← `--core-layout-column-min`, `--core-data-grid-col-max-width` ← `--core-layout-column-max`, `--core-data-grid-col-step` ← `--core-layout-column-step` (ba token ngữ nghĩa ở [`../DESIGN.md`](../DESIGN.md) §12.3, trỏ `--core-size-56`, `--core-size-320`, `--core-space-4`; ADR-0150 quyết định 2, ADR-0133) |

## Đổi cỡ cột

Người dùng chốt 2026-11-16; [ADR-0150](../../adr/0150-datagrid-doi-co-cot-bang-tay-cam-o-tieu-de-go-lop-core-fiori-cuoi-dot-component.md) quyết định 1–4, thay ADR-0145 quyết định 18 vế *đổi độ rộng cột*. Cuộn ngang trong vùng lưới vẫn như mục *Responsive*.

| Khoản | Quy tắc |
| --- | --- |
| Tay cầm | Vạch mảnh của tay cầm **chỉ hiện khi rê chuột lên ô tiêu đề, khi tay cầm có focus bàn phím hoặc đang kéo** (người dùng chốt 2026-11-16); vùng bấm, thứ tự Tab và bố cục không đổi; máy không rê được (cảm ứng) vạch hiện sẵn. Kéo mép phải của **ô tiêu đề** (`<th>`): đúng một phần tử tay cầm mỗi cột đổi cỡ được; ô thân **không** thêm phần tử, thuộc tính hay trình nghe. Cột chọn, cột hành động bề rộng cố định, không có tay cầm; cột `grow` cũng không có tay cầm — nó lấp phần dư (ADR-0150 quyết định 2 để spec chốt; lựa chọn của `design-expert`, xem `Cần chốt` 8) |
| Giới hạn | Kéo hay phím đều kẹp trong `--core-data-grid-col-min-width` … `--core-data-grid-col-max-width` |
| Bàn phím | Tay cầm nhận focus (`Tab`): mũi tên trái, phải đổi bề rộng một bước `--core-data-grid-col-step`; `Home` về bề rộng nhỏ nhất, `End` về bề rộng lớn nhất. Vòng focus `--core-focus-ring-width` màu `--core-focus-ring-color` |
| Vai trò | `role="separator"`, `aria-orientation="vertical"`, `aria-valuenow`, `-valuemin`, `-valuemax`; tên đọc lên nói cả tên cột |
| Bố cục | Đổi cỡ cột không đổi chiều cao hàng, khung, vị trí cột ghim; vùng bấm của tay cầm ≥ 24×24px nới bằng `padding` |
| Bề rộng là `model` | `columnWidths` — nơi dùng đọc và đặt được; component không tự lưu đi đâu. **Không lưu** vào chế độ xem đã lưu hay nơi nào khác trong đợt này (người dùng chốt 2026-11-16): bề rộng sống trong component tới khi rời màn |

## Trạng thái

| Trạng thái | Xử lý | Áp dụng |
| --- | --- | --- |
| `default` | Khung nền `--core-data-grid-bg`, **không viền** — chỉ bóng `--core-elevation-card`, như [`Card.md`](./Card.md) (người dùng chốt 2026-11-16), bo `--core-radius-container`; vạch ngăn bên trong khung (dưới Toolbar, trên Pagination) màu `--core-color-border-default`; chỉ vạch ngang giữa hàng `--core-data-grid-row-border`, không vạch dọc; tiêu đề cột `--core-typography-label-sm-*`, màu `--core-color-text-subtle`, không chữ hoa. Không bóng trên từng hàng. Chữ trong ô và tiêu đề **chọn được** để chép — không đặt `user-select: none` lên chữ dữ liệu (hàng 71). **Không kính** (người dùng chốt 2026-11-23, ADR-0171 quyết định 5): khung và mọi ô nền đặc `--core-data-grid-bg` ở cả hai theme; đầu bảng dính và cột ghim che nội dung cuộn nhờ chính nền đặc đó. `Toolbar` gắn khung và `Pagination` không vẽ nền riêng — nền đặc của khung nằm sau chúng ([`Toolbar.md`](./Toolbar.md), [`Pagination.md`](./Pagination.md)) | Có |
| `hover` | Trong `@media (hover: hover)`: hàng đổi nền `--core-color-bg-surface-hover` **tức thì**, không chuyển tiếp — kể cả ở mức Rõ ([`../DESIGN.md`](../DESIGN.md) §7 *Khi nào KHÔNG animate*); hàng đang chọn giữ `--core-color-bg-selected-hover` (không đổi). Hai nền này đặc, kể cả ở ô cột ghim của hàng đó. Nút trong hàng: rê chỉ đổi màu **tức thì**, không nổi, không bóng; nhấn như nút thường — [`Button.md`](./Button.md), hàng *Nút trong hàng `DataGrid`* của §7 (người dùng chốt 2026-11-26 sau đo) | Có |
| `focus-visible` | Vòng focus `--core-focus-ring-width` màu `--core-focus-ring-color` trên nút sắp xếp, ô chọn, control trong ô, nút hành động và vùng cuộn (`tabindex="0"`, có tên). Phần tử focus không bị tiêu đề dính che: `scroll-margin-block-start` bằng chiều cao tiêu đề | Có |
| `active` | Không áp dụng cho hàng — hàng không phải nút. Nút trong ô theo [`Button.md`](./Button.md) | — |
| `disabled` | Không áp dụng cho lưới — không phải control. Từng control con nhận `disabled` thật | — |
| `loading` | `<table>` mang `aria-busy="true"`. Lần đầu: thân lưới **trống**, cao bằng vùng cuộn, tiêu đề cột giữ; hàng giữ chỗ ([`Skeleton.md`](./Skeleton.md)) theo `columns` chỉ hiện khi việc tải kéo dài quá khoảng trễ, và đã hiện thì giữ tối thiểu một lúc — `deferredLoading()`, giá trị ở [`Skeleton.md`](./Skeleton.md) mục *Thời gian* (LW14, bảng dịch hàng 75). Tải nhanh hơn khoảng trễ thì dòng thật hiện thẳng, không nháy hàng giữ chỗ. Tải lại (đổi trang, sắp xếp, tìm, lọc): giữ dòng cũ, mờ tới `--core-opacity-busy` bằng `opacity` trong `--core-motion-duration-normal`, không skeleton; dòng mới về thì thay **tức thì**, không hiện lần lượt (§7 *Khi nào KHÔNG animate*). 🚧 Dữ liệu về **lần đầu** (mức Rõ, ADR-0173): hàng giữ chỗ đã hiện thì mờ chéo sang dòng thật — hàng *Skeleton → nội dung* của [`../DESIGN.md`](../DESIGN.md) §7; dòng thật mờ vào, trượt lên lần lượt, tối đa mười hàng đầu, hàng thứ mười một trở đi hiện cùng hàng thứ mười — hàng *Hàng lưới khi dữ liệu về lần đầu*; chuỗi gắn với lần đầu dữ liệu về, không với lần chèn lại hàng vào DOM; giảm chuyển động: chỉ còn mờ ngắn, không lần lượt. Khung, tiêu đề, Toolbar, Pagination không đổi kích thước | Có |
| `error` | `state = 'error'`: thân lưới là `errorTemplate` với chiều cao vùng cuộn, dòng cũ biến mất, tiêu đề cột giữ; nút *Thử lại* phát `retry`. Pagination giữ khung, vô hiệu | Có |
| `empty` | `state = 'empty'` hay `'empty-filtered'`: thân lưới là `emptyTemplate`, tiêu đề cột giữ. Hai ca khác câu chữ và khác nút: *chưa có bản ghi* mời tạo; *lọc không ra* nhắc điều kiện, cho xoá lọc ([`EmptyState.md`](./EmptyState.md) `first-use`, `no-results`). Pagination giữ khung, dòng *0 / 0* | Có |

| `state` | Thân lưới | Dòng dữ liệu |
| --- | --- | --- |
| `loading-first` | Trống, cùng chiều cao vùng cuộn; quá khoảng trễ LW14 thì hàng giữ chỗ | Chưa có |
| `loading` | Dòng cũ mờ | Giữ |
| `ready` | Dòng của trang | Có |
| `empty` · `empty-filtered` | `emptyTemplate` | Không |
| `error` | `errorTemplate` | Không |

**Liên kết trong ô** — liên kết mở chi tiết ở ô định danh, và mọi `<a>` khác trong ô trừ `a[coreButton]` (theo [`Button.md`](./Button.md)): chữ `--core-data-grid-link-text` ← `--core-color-text-link`, độ đậm `--core-typography-label-md-weight` (= `--core-font-weight-medium`), **không gạch chân** khi nghỉ; gạch chân khi rê chuột (bọc `@media (hover: hover)`, tức thì) và khi focus bàn phím; màu không đổi khi rê, vì `--core-color-text-link-hover` trùng `--core-color-text-link` ([`../DESIGN.md`](../DESIGN.md) §12.3). Lý do: trong bảng dày, gạch chân mọi liên kết ở mọi hàng thành những vạch chạy dọc cột. HIG `lists-and-tables` không nói về liên kết trong ô — suy diễn từ luật liên kết đã có ở `DESIGN.md`; hình thức này là hình của `Table` cũ ([`Table.md`](./Table.md), dòng *Liên kết trong ô*) chuyển sang lưới mới.

Hàng đang chọn: `aria-selected="true"`, nền `--core-color-bg-selected` kèm ô tick đã chọn — người dùng thấy đã chọn bằng cả hai (hàng 52). Cột đang sắp xếp: icon `sort-ascending` hay `sort-descending` ([`../Icons.md`](../Icons.md) §5.1), `aria-sort` trên `<th>`; cột sắp xếp được nhưng chưa dùng: icon `sort` mờ, `aria-sort="none"`.

## Token dùng

| Nhóm | Token |
| --- | --- |
| Tầng component | `--core-data-grid-bg` ← `--core-color-bg-surface` (khung và mọi ô; `-bg-translucent`, `-sticky-bg` của lượt kính đã gỡ 2026-11-23); `-row-height`, `-header-height`, `-scroll-min-height` (xem *Kích thước*); `-row-border` ← `--core-color-border-subtle`; `-row-hover-bg` ← `--core-color-bg-surface-hover`; `-row-selected-bg` ← `--core-color-bg-selected`; `-pin-offset`, `-actions-width` (§12.4); `-col-min-width`, `-col-max-width`, `-col-step` (mục *Kích thước*); `-link-text` ← `--core-color-text-link`, `-link-text-hover` ← `--core-color-text-link-hover` (liên kết trong ô) |
| Màu, chữ | `--core-color-text-default`, `--core-color-text-subtle`, `--core-color-border-default`, `--core-typography-body-md-*`, `--core-typography-label-sm-*` |
| Hình khối | `--core-radius-container`, `--core-elevation-card`, `--core-border-width-default` |
| Icon, khoảng cách | `--core-size-icon-sm`, `--core-size-icon-md`, `--core-space-inset-lg` (đệm ô), `--core-space-gap-xs` |
| Chuyển động | `--core-opacity-busy`, `--core-motion-duration-normal`, `--core-motion-ease-standard`; dữ liệu về lần đầu: `--core-motion-duration-row-enter`, `--core-motion-ease-row-enter`, `--core-motion-distance-row-enter`, `--core-motion-stagger-row`, `--core-motion-duration-skeleton-crossfade` ([`../DESIGN.md`](../DESIGN.md) §12.3) |
| Xếp chồng, focus | `--core-z-sticky` (tiêu đề, cột ghim), `--core-focus-ring-width`, `--core-focus-ring-color` |

## Responsive

Không có điểm ngắt viewport riêng; Toolbar và Pagination gộp theo truy vấn vùng chứa của chính chúng ([`../DESIGN.md`](../DESIGN.md) §6.3).

| Điều kiện | Hành vi |
| --- | --- |
| Tổng bề rộng cột vừa khung | Một cột `grow` lấp phần dư |
| Tổng bề rộng cột vượt khung | Cuộn ngang **trong vùng lưới**; cột chọn và định danh ghim trái, hành động ghim phải; không dồn cột phụ xuống dòng con, không ẩn cột (ADR-0145 quyết định 12) |
| Khung thấp hơn sàn vùng cuộn | Trang cuộn (`main`) — [`../Templates/ListScreen.md`](../Templates/ListScreen.md) §4; vùng cuộn giữ sàn |

## Accessibility

| Khoản | Yêu cầu |
| --- | --- |
| Thẻ | `<table>` thật với `<caption>` hoặc `aria-label` từ `label`; `<th scope="col">`; ô định danh `<th scope="row">`. Không `role="grid"`: không điều hướng ô bằng phím mũi tên trong đợt này (ADR-0145 quyết định 14, 18 — phần điều hướng ô còn hiệu lực) |
| Sắp xếp | Nút trong `<th>`; `aria-sort` mang chiều hiện tại. Bấm lần lượt: tăng → giảm → bỏ sắp xếp. Hai bước đầu theo HIG: bấm tiêu đề cột để sắp xếp, bấm lại thì đảo chiều (hàng 49, `lists-and-tables` — macOS); bước thứ ba trả về thứ tự mặc định của máy chủ là phần mở rộng của spec — suy diễn |
| Chọn | Ô chọn là [`Checkbox.md`](./Checkbox.md) có nhãn từ ô định danh (`chung.luoi.chonDong`); ô tiêu đề `chung.luoi.chonTrang`, `aria-checked="mixed"` khi chọn một phần |
| Vùng báo kết quả | **Đúng một** vùng `role="status"` do `DataGrid` giữ, kể cả khi không có kết quả: đọc "đang hiện a đến b trên tổng N", "không có kết quả", lỗi tải, và số dòng đã chọn. `Toolbar`, `Pagination` không mang `aria-live` |
| Bàn phím | `Tab` đi: ô tìm → Toolbar → ô chọn → nút sắp xếp → tay cầm đổi cỡ cột → control trong ô → hành động dòng → Pagination. Vùng cuộn nhận focus để cuộn bằng phím. Vùng cuộn (`tabindex="0"`, có tên) là đích focus khi màn mở từ một liên kết mang sẵn điều kiện — việc đưa focus là của màn, theo [`../Templates/ListScreen.md`](../Templates/ListScreen.md) §4 (hàng 31, LW13); lưới không tự lấy focus lúc dựng (hàng 30) |
| Thứ tự đọc | Thứ tự DOM = thứ tự nhìn thấy; cột ghim không đổi thứ tự DOM |
| Vùng bấm | ≥ 24×24px (WCAG 2.2 SC 2.5.8), nới bằng `padding` |
| Chữ | Mọi chuỗi qua i18n — bảng khoá dưới |

## API

| # | Mục | Có / không áp dụng | Tên input, output, slot, khoá dịch, token hoặc lý do |
| --- | --- | --- | --- |
| 1 | Bốn quy ước | Có | `input()` dạng hàm; `input.required` cho `rowKey`, `columns`, `rows`, `label`; tên trung tính nghiệp vụ; không `ViewChild` |
| 2 | Điểm mở rộng | Có | `ng-template` theo khoá cột (`coreDataGridCell="<key>"`), `emptyTemplate`, `errorTemplate`, `rowActionsTemplate`; chuyển tiếp cho Toolbar: `filterTemplate`, `chipsTemplate`, `viewsTemplate` |
| 3 | `ControlValueAccessor` | Không áp dụng | Không phải control biểu mẫu; trạng thái đi `model()` |
| 4 | `input()`, `model()`, `output()` | Có | `model`: `page`, `pageSize`, `sortBy`, `sortDescending`, `selection`, `allResults`, `searchText`, `columnLayout`; `output`: `retry`, `toolbarAction`, `selectionReset`, `sortChange`, `pageStateChange`; còn lại `input()`. `selection`, `allResults` và các input chọn không tác dụng khi không có cột chọn — mục *Chọn nhiều dòng* |
| 5 | Chuỗi ghi đè qua khoá dịch | Có | Bảng khoá dưới, nhóm `chung.luoi.*`; thêm toàn bộ khoá của Toolbar và Pagination |
| 6 | Token tầng component | Có | `--core-data-grid-*` |
| 7 | Harness | Có | `DataGridHarness` — dưới |
| 8 | API công khai ổn định | Có | Đổi tên input, output, slot, khoá dịch là thay đổi phá vỡ: mục *Dự án phải làm gì* ở `CHANGELOG.md`; thay `core-table` bằng `DataGrid` cũng là thay đổi phá vỡ; cột chọn thôi vẽ vô điều kiện (suy từ `toolbarConfig.bulk`, ADR-0152 quyết định 7) cũng vậy — nơi dùng đang trông vào cột chọn phải khai `bulk`. Thêm ngoài spec cũ, đã về: `DataGrid.toolbarBusy`, `DataGrid.sortChange`, `DataGrid.pageStateChange`, `coreDataGridCellOf` (dưới); `ToolbarSelection.keys?` ([`Toolbar.md`](./Toolbar.md)) |

| Tên | Chiều | Kiểu | Mặc định | Ghi chú |
| --- | --- | --- | --- | --- |
| `rowKey` | `input.required` | `(row: T) => K` | — | Khoá dòng ổn định, duy nhất — id của bản ghi; lựa chọn đi theo khoá, không theo vị trí |
| `columns` | `input.required` | `ReadonlyArray<DataGridColumn>` | — | `key`, `labelKey`, `width?`, `align?: 'start' \| 'end'`, `sortable?`, `identifier?`, `grow?`, `wrap?` (ô xuống dòng — mục *Kích thước*, đoạn *Ngoại lệ — cột `wrap`*; thêm trường tuỳ chọn, không phá nơi gọi); đúng một cột `grow` |
| `rows` | `input.required` | `ReadonlyArray<T>` | — | Dòng của **trang hiện tại**, tối đa `pageSize` |
| `totalCount` | `input` | `number` | `0` | Tổng sau lọc do máy chủ trả; số trang tự tính, không có `totalPages` |
| `state` | `input` | `'loading-first' \| 'loading' \| 'ready' \| 'empty' \| 'empty-filtered' \| 'error'` | `'loading-first'` | Mặc định không hiện dữ liệu giả |
| `label` | `input.required` | `string` | — | Câu đã dịch: tên bảng cho `<caption>` |
| `page` | `model` | `number` | `1` | Đếm từ 1 |
| `pageSize` | `model` | `20 \| 50 \| 100` | `20` | Tối đa 100 (ADR-0145 quyết định 3) |
| `sortBy`, `sortDescending` | `model` | `string \| null`, `boolean` | `null`, `false` | Tên theo hợp đồng dây; một cột |
| `selection` | `model` | `ReadonlyMap<K, unknown>` | rỗng | Khoá → ảnh chụp lúc chọn |
| `selectionSnapshot` | `input` | `(row: T) => unknown` | `() => null` | Trường hành động hàng loạt cần lúc chọn (vd. `version`); chỉ giữ khoá nếu không khai |
| `selectionScope` | `input` | `string` | `''` | Chuỗi định danh tập kết quả (lọc, từ khoá); đổi thì lưới bỏ chọn và phát `selectionReset` |
| `allResults` | `model` | `boolean` | `false` | Chế độ *mọi kết quả khớp bộ lọc* |
| `bulkLimit` | `input` | `number \| null` | `null` | Trần số khoá của hành động hàng loạt; vượt thì nút vô hiệu, lý do nêu trần |
| `searchText` | `model` | `string` | `''` | Nối vào ô tìm của Toolbar; nhịp chờ ở tầng trạng thái danh sách |
| `columnLayout` | `model` | `ReadonlyArray<{ key: string; visible: boolean }>` | mọi cột hiện, theo thứ tự `columns` | Cột ẩn/hiện, thứ tự; thuộc chế độ xem đã lưu, **không** lưu độ rộng (ADR-0150) |
| `columnWidths` | `model` | `Readonly<Record<string, number>>` | `{}` | Khoá cột → bề rộng đã kéo (px); cột không có khoá dùng `width` khai ở `columns`; kẹp trong min–max khi vẽ, kể cả giá trị nơi dùng đặt ngoài khoảng. Tên và kiểu do `design-expert` đặt — `Cần chốt` 8 |
| `toolbarConfig` | `input` | `ToolbarConfig \| null` | `null` | `null` thì không vẽ Toolbar. Kiểu ở [`Toolbar.md`](./Toolbar.md) |
| `toolbarBusy` | `input` | `Readonly<Record<string, boolean>>` | `{}` | Hành động đang chạy theo `id` — chuyển xuống `Toolbar.busy` |
| `coreDataGridCellOf` | `input` của directive `ng-template[coreDataGridCell]` | `ReadonlyArray<T> \| null` | `null` | Truyền `[coreDataGridCellOf]="rows"` để kiểm kiểu template; không bắt buộc |
| `emptyTemplate`, `errorTemplate` | `input` | `TemplateRef<{ state: string }> \| null` | `null` | Nhận ca rỗng (`empty` \| `empty-filtered`). Ngữ cảnh mẫu là `{ state }` — khai bằng `let-s="state"`; **không** có `$implicit`, nên `let-s` trần không nhận giá trị |
| `rowActionsTemplate` | `input` | `TemplateRef<{ $implicit: T }> \| null` | `null` | Có mặt thì có cột hành động; người xem không có quyền nào thì màn truyền `null`, cả `<th>` cũng không vẽ |
| `retry` | `output` | `void` | — | Nút *Thử lại* |
| `toolbarAction` | `output` | `{ id: string; scope: ToolbarScope }` | — | Chuyển tiếp từ Toolbar |
| `sortChange` | `output` | `{ sortBy: string \| null; sortDescending: boolean }` | — | **Một** sự kiện mỗi lần bấm sắp xếp, mang cả hai trường (tăng → giảm → bỏ). `sortBy`, `sortDescending` là `model()` nên Angular sinh thêm `sortByChange`, `sortDescendingChange`; nghe cả hai để gọi tầng trạng thái danh sách là hai lần điều hướng — 🛑 chủ danh sách nghe `sortChange` |
| `pageStateChange` | `output` | `{ page: number; pageSize: 20 \| 50 \| 100 }` | — | Chuyển tiếp `pageStateChange` của [`Pagination.md`](./Pagination.md): một sự kiện mỗi thao tác, đổi cỡ trang kèm `page = 1`; không phát khi bấm lại trang đang đứng, `busy`, `disabled`. 🛑 Chủ danh sách nghe sự kiện này, không nghe `pageChange` lẫn `pageSizeChange` |
| `selectionReset` | `output` | `number` | — | Số dòng bị bỏ chọn do `selectionScope` đổi; màn hiện toast bằng `chung.luoi.daBoChon` |

**Cột do nơi dùng cấp từ ngoài** (ADR-0152 quyết định 5). Cột mà dòng không có trường cùng khoá — cột mở rộng của dự án hạ nguồn qua seam `CORE_SCREEN_EXT`, hợp đồng ở [`../../quy-uoc/fe-architecture.md`](../../quy-uoc/fe-architecture.md) §2.7 — là một `DataGridColumn` như mọi cột: màn nối nó vào `columns` sau cột của Core, rồi khai **một** mẫu `coreDataGridCell` lặp theo từng cột ngoài, ghim khoá cột vào khoá của mẫu; thân mẫu in chuỗi hàm `value(row)` của chính cột đó trả về. Ngữ cảnh ô không đổi (`$implicit` là dòng). `DataGrid` không biết seam, không thêm input, không nhận `TemplateRef` qua seam; ô là chữ một dòng, cắt `…` như mọi ô. Cột ngoài không `sortable` — `sortBy` chỉ nhận cột mà endpoint biết.

Lưới là component **dumb**: không gọi API, không đọc hay ghi URL. Màn (qua `ListStateStore`) giữ nguồn sự thật, truyền `rows`, `totalCount`, `state` xuống.

### Khoá i18n

| Khoá | Câu | Dùng ở |
| --- | --- | --- |
| `chung.luoi.thaoTac` | Thao tác | Tên ẩn thị giác của `<th>` cột hành động |
| `chung.luoi.doiCoCot` | Đổi cỡ cột {{cot}} | Tên truy cập của tay cầm (`role="separator"`) |
| `chung.luoi.chonTrang` | Chọn tất cả dòng của trang này | Nhãn ô tiêu đề chọn |
| `chung.luoi.chonDong` | Chọn {{ten}} | Nhãn ô chọn của dòng |
| `chung.luoi.daBoChon` | Đã bỏ chọn {{n}} dòng vì bộ lọc đổi. | Toast của màn khi nhận `selectionReset` |
| `chung.luoi.ketQua` | Đang hiện {{tu}} đến {{den}} trên tổng {{tong}} | Vùng báo kết quả |
| `chung.luoi.khongCoKetQua` | Không có kết quả | Vùng báo kết quả |
| `chung.luoi.khongTaiDuoc` | Không tải được danh sách. | `errorTemplate` mặc định, vùng báo kết quả |
| `chung.luoi.dangTai` | Đang tải… | Vùng báo kết quả |
| `chung.luoi.trong.tieuDe` | Chưa có dữ liệu | `emptyTemplate` mặc định, ca `empty` |
| `chung.luoi.khongKhop.tieuDe`, `.moTa` | Không có kết quả khớp bộ lọc hiện tại; Đổi từ khoá hoặc xoá bộ lọc để xem lại toàn bộ danh sách. | `emptyTemplate` mặc định, ca `empty-filtered` |

Dải *Chọn tất cả N kết quả* và ghi chú đi kèm là khoá `chung.thanhCongCu.*` ở [`Toolbar.md`](./Toolbar.md) (`chonTatCaKetQua`, `boChonTatCaKetQua`, `ghiChuTatCa`, `cotLuonHien`), không nhóm `chung.luoi.*`.

### Harness

| Lớp | `hostSelector` | Thành viên |
| --- | --- | --- |
| `DataGridHarness` | `core-data-grid` | `getRows()`, `getCell(row, key)`, `sortBy(key)`, `getSort()`, `selectRow(i)`, `selectPage()`, `selectAllResults()`, `getSelectedCount()`, `getState()`, `getStatusText()`, `isBusy()`, `retry()`, `toolbar()`, `pagination()`, `getColumnWidth(key)`, `isColumnResizable(key)`, `resizeColumnWithKey(key, phím)`, `hasSelectionColumn()` |

## Chọn nhiều dòng

| Quy tắc | Giá trị (ADR-0145 quyết định 7–9; ADR-0152 quyết định 7) |
| --- | --- |
| Khi nào có cột chọn | **Chỉ khi** (a) `toolbarConfig.bulk` có ít nhất một mục không `hidden`, **hoặc** (b) `toolbarConfig.export` hiện (không `hidden`) và khai `bySelection: true` — Xuất theo dòng chọn ([`Toolbar.md`](./Toolbar.md) mục *Biến thể*; người dùng chốt 2026-11-17, 🚧 mã đã về 2026-11-17). Không input riêng: cột chọn suy từ hai chỗ khai của `toolbarConfig`, nên không có ca khai hành động mà thiếu cột chọn, hay có cột chọn mà không có việc để làm. `toolbarConfig` là `null`, hoặc không có vế (a) lẫn vế (b) — không khai `bulk`, `bulk` rỗng hay mọi mục `hidden`, và `export` không khai `bySelection` hay `hidden` → không cột chọn: không `<th>` và không `<td>` chọn, không vào chế độ chọn, không dải *Chọn tất cả N kết quả*, không số đã chọn ở vùng báo kết quả; cột định danh thành cột ghim đầu, offset ghim về 0. `selection`, `allResults`, `bulkLimit`, `selectionScope`, `selectionSnapshot` giữ nguyên tên, không tác dụng; `selectionReset` không bao giờ phát. Nút Xuất của Toolbar vẫn theo bộ lọc hiện tại, không đổi. Chỉ vế (b): chế độ chọn chỉ còn *Xuất N*, không nút hàng loạt |
| Theo khoá, giữ qua trang | Lựa chọn giữ khi đổi trang, cỡ trang, sắp xếp; **xoá khi đổi bộ lọc hay từ khoá**, kèm một toast |
| Số đã chọn | Luôn hiện khi có lựa chọn — ở Toolbar chế độ chọn và vùng báo kết quả |
| Dải *Chọn tất cả N kết quả* | Hiện khi cả trang đang xem đã chọn và `N` lớn hơn số dòng của trang; nằm trong khung Toolbar. Bấm → `allResults`: chỉ Xuất dùng được |
| Hành động hàng loạt 📐 | Áp cho các khoá đã chọn, tối đa `bulkLimit`; `danger` luôn hỏi xác nhận có số lượng; kết quả từng mục theo ADR-0147. Màn Người dùng: chi tiết ở [`../Screens/10-nguoi-dung.md`](../Screens/10-nguoi-dung.md) mục *Hành động hàng loạt, Xoá và Xuất theo dòng đã chọn* (mục hỏng giữ trong `selection`, mục xong bỏ chọn; chủ danh sách ghi lại `selection`); màn khác còn hoãn |
| Xuất 📐 | Có dòng chọn: `scope` mang các khoá, nhãn *Xuất N*; không chọn hay `allResults`: theo bộ lọc (ADR-0148 sửa ADR-0145 quyết định 8); trên 100 khoá thì vô hiệu kèm lý do ([`Toolbar.md`](./Toolbar.md)). Màn Người dùng hết hoãn (ADR-0154 quyết định 10); màn khác còn hoãn |

## URL

Trạng thái lưới trên URL theo [`../../wiki-core/fe/11-grid-and-metadata.md`](../../wiki-core/fe/11-grid-and-metadata.md) §3 do màn và `ListStateStore` giữ, không phải lưới: `page`, `pageSize`, `sortBy`, `sortDescending`, từ khoá, bộ lọc; giá trị mặc định không lên URL; đổi lọc, từ khoá, sắp xếp hay cỡ trang thì về trang 1; trang vượt trang cuối thì tải trang cuối có dữ liệu và `replaceUrl` (ADR-0145 quyết định 4). Store đã bỏ *tải thêm* theo ADR-0152 quyết định 4 — bảng đầu tệp.

## Ngoại lệ so với nguồn hình thức

Không có hàng đã chốt. Chuẩn đo là `lists-and-tables` đã dịch ([`../DESIGN.md`](../DESIGN.md) §1.2).

- **Theo bảng dịch, không lặp ở đây:** chữ bị cắt hiện đủ ở một Tooltip dùng chung (hàng 48); sắp xếp bằng tiêu đề cột (hàng 49); đổi cỡ cột (hàng 50, ADR-0150); tiêu đề cột là danh từ ngắn (hàng 51); phản hồi khi chọn (hàng 52); tải, tải lại (hàng 70); thứ bậc, căn thẳng mép chữ tiêu đề với ô thân (hàng 18); vòng focus ở control trong ô, tô cả hàng khi chọn (hàng 29).
- **Đã có hàng `luật web`, không lặp:** thanh phân trang ở đáy khung (hàng 21), vào màn thì focus ô tìm (hàng 31), ô tìm đứng đầu thanh công cụ (hàng 32) — LW13; viết hoa chữ đầu câu cho tiêu đề cột (hàng 73) — LW10.
- **Điểm HIG chưa có hàng ở bảng dịch — chờ `design-expert` thêm hàng và người dùng chốt:** màu hàng xen kẽ (`lists-and-tables` — macOS, "cân nhắc") — `Cần chốt` 13; ellipsis giữa chữ cho ô hẹp (mục *Content*, "cân nhắc") — lưới cắt ở cuối chữ kèm Tooltip.
- **Ba hàng cũ đã gỡ** vì chúng đo khác bản xem trước, không đo khác HIG: cỡ trang `20`, `50`, `100` (`hieu-nang`), vùng đọc to chỉ ở `DataGrid` (`tro-nang`), đổi cỡ trang về trang 1 (`nghiep-vu`). Nội dung giữ nguyên ở mục *Kích thước* của [`Pagination.md`](./Pagination.md), *Accessibility* dòng *Vùng báo kết quả*, và *API* dòng `pageSize`.

## Ổn định bố cục, hiệu năng

Mục tiêu: **không trạng thái nào đổi kích thước hay vị trí của khung lưới, tiêu đề cột, hàng đầu** ([`../DESIGN.md`](../DESIGN.md) §9.1; ADR-0145 quyết định 15).

| Trạng thái | Dời bố cục? | Vì sao |
| --- | --- | --- |
| Chọn một dòng, chọn cả trang, *Chọn tất cả N kết quả* | Không | Toolbar cao `--core-layout-toolbar-height` ở cả hai chế độ, chỉ đổi nội dung; dải, bộ đếm, chip *ở trang khác* nằm trong khung đó; cột chọn bề rộng cố định |
| Áp bộ lọc, đổi chế độ xem | Không | Chip nằm trong chỗ giữ sẵn, tràn thì gộp `+n`, không xuống hàng |
| Tải, rỗng, lỗi | Không | Hiện trong thân lưới với chiều cao vùng cuộn; vùng cuộn giữ chỗ thanh cuộn (`scrollbar-gutter: stable`) nên cột không đổi rộng |
| Đổi trang | Không | Pagination cao cố định, nút số trang bề rộng cố định |
| Rê, focus hàng | Không | Chỉ đổi nền; không đổi cao hàng hay độ rộng cột |
| 🚧 Dữ liệu về lần đầu — hàng hiện lần lượt, hàng giữ chỗ mờ chéo (ADR-0173) | Không | Hàng đặt đúng chỗ ngay; phần nhìn thấy chỉ chạy `opacity`, `transform` |
| Kéo mép hay nhấn phím đổi cỡ cột | Chỉ bề rộng cột đổi; các cột bên phải dời ngang trong vùng cuộn là kết quả người dùng muốn | Khung, Toolbar, Pagination, hàng tiêu đề và mọi hàng giữ toạ độ, chiều cao; tay cầm nằm trong ô tiêu đề (ADR-0150 quyết định 2) |
| Toast, menu, hộp xác nhận, tooltip | Không | Lớp nổi, không chiếm chỗ trong luồng |
| Lưới có cột `wrap`: dòng mới về sau đổi trang, sắp xếp, lọc, tìm | Chiều cao hàng theo nội dung dòng mới; khung, Toolbar, Pagination, hàng tiêu đề và đỉnh hàng đầu giữ toạ độ | Nội dung thay mới, không phải trạng thái; lúc tải lại hàng cũ ở yên (mờ) tới khi dòng mới về. Rê, focus, chọn hàng vẫn không đổi cao hàng |
| Kéo hẹp một cột `wrap` | Hàng có ô ở cột đó có thể cao lên — kết quả người dùng muốn | Khung, Toolbar, Pagination, hàng tiêu đề giữ toạ độ, chiều cao |

**Chuẩn đo:** (đổi cỡ cột đo riêng: trước và sau một lần kéo, một lần nhấn phím, khung lưới chênh 0px mọi chiều, hàng tiêu đề và hàng đầu chênh 0px về cao và toạ độ dọc — vế *hàng đầu chênh 0px về cao* chỉ đo ở lưới không có cột `wrap`; phép đếm `layout-shift` không áp cho đổi cỡ — ADR-0150.) Toạ độ và kích thước khung lưới, hàng tiêu đề, hàng đầu trước và sau mỗi tương tác ở bảng trên chênh 0px; tổng điểm `layout-shift` 0, kể cả mục `hadRecentInput` — ca lưới giao diện, ADR-0146 quyết định 6.

**Hiệu năng (ADR-0146, ngưỡng đổi trang theo [ADR-0151](../../adr/0151-nguong-doi-trang-datagrid-700-ms-o-co-100-cpu-4x-do-cuon-co-cong-bang-banh-xe-tren-trang-chi-co-luoi.md), người dùng chốt 2026-11-16):** cỡ trang tối đa 100; DOM của phần tử chủ ≤ 3.000 phần tử ở cỡ trang 100 với mọi cột mặc định hiện; đổi trang ở cỡ trang 100, dữ liệu giả, CPU chậm 4 lần: trung vị ≤ 700 ms; cuộn đo bằng bánh xe trên trang chỉ có lưới, 50 px mỗi khung: khung trung vị ≤ 17 ms, p95 ≤ 33,4 ms, ≤ 2 % khung rơi — cổng cuộn đạt ở CPU 1× với mọi cỡ trang (20, 50, 100) và ở CPU 4× với cỡ trang 20 (mặc định); cỡ 50 và 100 ở 4× là giới hạn đã biết, vẫn đo, không chặn cổng (ADR-0151). Bộ đo chạy trên trang trưng bày với 100 dòng dữ liệu giả (ADR-0149 quyết định 7), ở máy dev. Luật CSS: không `backdrop-filter` — khung lưới không phải bề mặt kính trên nhánh dự án (người dùng chốt 2026-11-23: kính trên lưới 100 dòng ở CPU chậm rơi khoảng 40 khung; ADR-0171 quyết định 5); `box-shadow` tối đa hai lớp; chuyển động chỉ `transform`, `opacity`; nút trong hàng đổi màu tức thì; hàng và ô đổi nền không chuyển tiếp. Mức Rõ (ADR-0173 qđ 9): ô đo *lưới hiện lần đầu* và *cuộn bánh xe với con trỏ trên cột hành động* đã vượt trên màn thật, đã giảm 2026-11-26 — hàng lần lượt về mức Vừa, nút trong hàng về tức thì (hai bậc đã chọn hết vượt); ngưỡng đổi trang của ADR-0151 vẫn áp. Mỗi ô một phần tử tối thiểu — không bọc thêm phần tử không dùng tới.

## Do / Don't

- ✅ Mọi danh sách dữ liệu phía máy chủ mới dùng `DataGrid`; màn không tự dựng bảng có phân trang.
- ✅ Truyền `rowKey` là id của bản ghi; chọn theo khoá, không theo chỉ số dòng.
- ✅ Hai ca rỗng có câu chữ và nút khác nhau.
- ✅ Hành động trên một dòng luôn hiện ở cột ghim cuối; lối vào chi tiết là liên kết ở ô định danh.
- ✅ Tiêu đề cột là danh từ hay cụm danh từ ngắn qua khoá dịch, không dấu chấm cuối, viết hoa chữ đầu câu (hàng 51, 73).
- ❌ Không cuộn ảo, không tải thêm, không cuộn vô hạn; không cỡ trang trên 100.
- ✅ Đổi cỡ cột chỉ ở ô tiêu đề, có bàn phím; ô bị cắt dùng một Tooltip ủy quyền chung.
- ❌ Không sắp xếp nhiều cột, không điều hướng ô bằng phím mũi tên, không sửa tại chỗ (ADR-0145 quyết định 18); không thêm phần tử đổi cỡ vào ô thân; không gắn Tooltip vào từng ô.
- ❌ Không `aria-live` thứ hai; không đọc hay ghi URL trong lưới; không gọi API.
- ❌ Không chèn vùng nào giữa Toolbar và lưới; không bọc khối trong `Card`.

## Cần chốt

| # | Câu hỏi | Ai trả lời được |
| --- | --- | --- |
| 1 | Khai cột ghim: theo vai (chọn, định danh, hành động) như spec, hay cho cờ `pin` từng cột? Khuyến nghị theo vai — ADR-0145 quyết định 12 chỉ nêu ba vai | Người dùng |
| 2 | Số hàng giữ chỗ lần tải đầu: spec để lấp vùng cuộn, không quá `pageSize`; ADR chưa nêu con số. Mã đã đặt một trần cố định cho số hàng giữ chỗ (`HANG_GIU_CHO_TOI_DA` ở `data-grid.component.ts`) — chờ duyệt | `design-expert` khi có màn đầu tiên |
| 3 | API chế độ Tooltip ủy quyền cho ô bị cắt: `Tooltip.md` chưa có chế độ này (`coreTooltip` hôm nay gắn từng phần tử). Do lô lớp nổi định; người xem chỉ dùng bàn phím không tới được chữ đầy đủ trên ô không nhận focus (chữ đủ có trong DOM cho trình đọc màn hình) — khuyến nghị: tooltip theo hàng đang focus, không thêm tab stop | Lô lớp nổi, `design-expert` |
| 4 | **Đã trả lời (2026-11-16, ADR-0150 quyết định 2 giao `design-expert` chọn bậc):** nhỏ nhất `--core-layout-column-min`, lớn nhất `--core-layout-column-max`, bước phím `--core-layout-column-step` — ba token ngữ nghĩa ở `DESIGN.md` §12.3 trỏ ba bậc nguyên thuỷ đã có; số cụ thể do người dùng xem lại khi có màn đầu tiên | Đã trả lời |
| 5 | Hàng đang chọn khi rê: spec nêu giữ `--core-color-bg-selected-hover`, mã giữ `--core-data-grid-row-selected-bg` không đổi. Khuyến nghị: sửa mã theo spec (hover nhận biết được ở hàng đã chọn) | Người dùng |
| 6 | **Đã chốt (người dùng 2026-11-16, ADR-0150 *Cần chốt* 1 phương án a):** không lưu bề rộng cột trong đợt này; sống trong component tới khi rời màn. Xét lại ở ADR mở lượt chuyển màn | Đã trả lời |
| 7 | Câu chữ mặc định ở bảng khoá lấy từ bản xem trước đã duyệt; chưa ai duyệt riêng từng câu | Người dùng |
| 8 | Hai chỗ ADR-0150 để spec chốt, `design-expert` đã chọn: (a) cột `grow` **không** có tay cầm (nó lấp phần dư, kéo nó không có nghĩa); (b) `model` bề rộng tên `columnWidths`, kiểu `Record<string, number>` px. Khoá dịch tên tay cầm `chung.luoi.doiCoCot` đã có ở `vi.json` và đã dùng. Khuyến nghị: giữ; người dùng duyệt khi có màn | Người dùng |
| 9 | **Đã chốt (người dùng 2026-11-17):** không input riêng cho lưới; cột chọn suy từ `toolbarConfig` — `bulk` có mục hiện **hoặc** `export` hiện kèm `export.bySelection: true` (mục *Chọn nhiều dòng*). Người chỉ có `core.user.export` ở màn Người dùng vẫn có cột chọn để dùng *Xuất N*. Phương án input riêng `selectable` không chọn: hai chỗ khai tách khỏi `toolbarConfig` dễ lệch nhau | Đã trả lời |
| 10 | **Đã trả lời (2026-11-16, thử thật ở `data-grid.mau-ngoai.spec.ts`):** truy vấn nội dung của lưới nhận mẫu `coreDataGridCell` đặt trong `@for` của template màn, kể cả khi danh sách cột ngoài đổi sau khi dựng. Không thêm hàm đọc giá trị vào `DataGridColumn`, không đổi API công khai | Đã trả lời |
| 11 | Khung lưới: mục *Trạng thái* dòng `default` vẽ **viền hairline cộng bóng** `--core-elevation-card`; [`Card.md`](./Card.md) vẽ thẻ **không viền, chỉ bóng**, và bản xem trước đã duyệt chỉ có bóng (audit 2026-11-16). Hai spec cùng nói về một bề mặt nổi nhưng ngược nhau. Hai phương án: khung chỉ bóng như `Card` và bản xem trước — vạch ngăn bên trong khung (dưới Toolbar, trên Pagination, giữa hàng) giữ; hay giữ viền ở khung vì bảng dày cần ranh giới rõ hơn thẻ. Theme tối đã thay bóng bằng viền sáng mảnh ([`../DESIGN.md`](../DESIGN.md) §5.1). Khuyến nghị: chỉ bóng, đồng nhất với `Card` | **Đã trả lời (người dùng 2026-11-16):** khung chỉ bóng, không viền — đã vào mục *Trạng thái* | Đã trả lời |
| 12 | Tay cầm đổi cỡ cột: mã hôm nay vẽ vạch mảnh **luôn thấy** giữa các ô tiêu đề; bản xem trước chỉ hiện khi rê chuột. Spec chưa nói. Luôn thấy giúp người dùng bàn phím và chạm biết cột kéo được; chỉ-khi-rê gọn hơn. Khuyến nghị: luôn thấy, vì kéo cột đã có trên bàn phím (`role="separator"`) và vạch nằm trong ô tiêu đề cao `--core-size-row-header` nên không thêm chiều cao | **Đã trả lời (người dùng 2026-11-16):** tay cầm chỉ hiện khi rê lên ô tiêu đề hay focus bàn phím — đã vào mục *Đổi cỡ cột* | Đã trả lời |
| 13 | Màu hàng xen kẽ: `lists-and-tables` — macOS nói "cân nhắc" cho bảng nhiều cột; lưới hôm nay chỉ vạch ngang giữa hàng. Khuyến nghị: không dùng — hàng cao `--core-size-row-md`, vạch ngang đủ dõi hàng, và hàng chọn `--core-color-bg-selected` dễ lẫn với dải xen kẽ. Cần một hàng ở bảng dịch ghi đã xét | Người dùng, rồi `design-expert` |
| 14 | **Đã chốt (người dùng 2026-11-23):** nhãn dài trong ô lưới — tên môn, tên vai trò do người dùng nhập, khi màn bắt đầu tô chúng bằng `core-tag` `cat-<n>` — **xuống dòng, hàng cao hơn**, không cắt `…`: cột `wrap`, mục *Kích thước*. Lệch vế *ô một dòng* của ADR-0145 quyết định 11 cho cột khai `wrap`; ghi lệch đó ở ADR hay nhật ký quyết định là việc `architect`, ngoài `docs/Design/` | Đã trả lời |

## Lịch sử quyết định

| Ngày | Giá trị cũ → giá trị mới | Vì sao |
| --- | --- | --- |
| 2026-11-23 | Khung và mọi ô nền đặc `--core-color-bg-surface`, bo 14, không `backdrop-filter` → khung **kính mờ** trong `@supports` (nền `--core-color-bg-surface-translucent`, làm mờ `--core-surface-blur`, bão hoà `--core-surface-saturate`), nền đặc dự phòng ngoài khối và khi giảm trong suốt; ô trong suốt; ô tiêu đề và ô cột ghim nền gần đặc `--core-color-bg-surface-translucent-strong`; bo 16 qua giá trị `--core-radius-container`. Token tầng component thêm `--core-data-grid-bg-translucent`, `-sticky-bg`. Chỉ trên nhánh dự án | Người dùng duyệt bản xem trước Pastel 2026-11-23 ([ADR-0170](../../adr/0170-nhanh-du-an-thay-navy-dong-bang-bo-pastel-hai-che-do-nen-chu-trang-6e4efb-nen-trang-co-trang-tri-thanh-ben-chuyen-sac-vien-thuoc-component-giu-api.md) màu; [ADR-0171](../../adr/0171-nhanh-du-an-backdrop-filter-chi-o-core-card-tru-the-so-lieu-nen-dac-du-phong-do-cuon-tren-gpu-theo-adr-0146-va-thu-tay-khong-dat-thi-lui-cong-f79-chi-mien-card.md) quyết định 2–6 kính) và chốt cùng ngày: khung lưới là bề mặt thẻ có kính, đầu bảng dính và cột ghim nền gần đặc để nội dung cuộn không lộ qua, khung lưới đo hiệu năng riêng và lùi riêng. Bản xem trước để ô cột ghim trong suốt và tự ghi lỗi lộ nội dung khi cuộn ngang — spec sửa chỗ đó |
| 2026-11-23 (lượt trước) | Mọi ô một dòng → thêm ngoại lệ cột `wrap` cho nhãn `core-tag` mang chữ người dùng nhập; lời chú ủy quyền nhận thêm nguồn chữ `data-core-tooltip-text` cho chữ "+n" của danh sách nhãn thu gọn | Người dùng chốt 2026-11-23: nhãn dài xuống dòng, không cắt; ô vai trò hiện nhãn đầu kèm "+n", rê chuột hiện đủ ([`Tag.md`](./Tag.md) *Cần chốt* 8, [`Tooltip.md`](./Tooltip.md)) |
| 2026-11-23 (lùi khung lưới) | Khung lưới kính mờ trong `@supports` (nền `--core-color-bg-surface-translucent`, ô tiêu đề và cột ghim `--core-color-bg-surface-translucent-strong`), nền đặc dự phòng → **khung và mọi ô nền đặc** `--core-data-grid-bg` như trước lượt Pastel; gỡ `--core-data-grid-bg-translucent`, `--core-data-grid-sticky-bg` (không còn nơi đọc — mã đã gỡ `data-grid/_kinh.scss`). Bo 16, các màu Pastel khác giữ | Người dùng chốt 2026-11-23 sau phép đo sớm: kính trên lưới 100 dòng ở CPU chậm rơi khoảng 40 khung. Lùi riêng bề mặt này theo [ADR-0171](../../adr/0171-nhanh-du-an-backdrop-filter-chi-o-core-card-tru-the-so-lieu-nen-dac-du-phong-do-cuon-tren-gpu-theo-adr-0146-va-thu-tay-khong-dat-thi-lui-cong-f79-chi-mien-card.md) quyết định 5; thẻ `Card` không bị kéo theo |
| 2026-11-23 (thẻ thanh đầu) | Thanh công cụ trong khung `--core-layout-toolbar-height` 44 → 52, đệm dọc của `Toolbar`; lưới chỉ đọc token, không đổi mã — sàn chiều cao của khung tăng theo | Người dùng duyệt bằng mắt bản xem trước chụp từ màn Người dùng 2026-11-23, qua phiên chính; chỉ trên nhánh dự án; giá trị ở [`../DESIGN.md`](../DESIGN.md) §11, hình ở [`Toolbar.md`](./Toolbar.md) mục *Kích thước* |
| 2026-11-26 | Hàng giữ chỗ → dòng thật đổi thẳng, dòng thật hiện cùng lúc → dữ liệu về lần đầu: hàng giữ chỗ mờ chéo, dòng thật hiện lần lượt tối đa mười hàng ([`../DESIGN.md`](../DESIGN.md) §7); rê hàng, ô và tải lại vẫn tức thì; nút trong ô theo `Button` | Người dùng chọn mức Rõ trên bản xem trước chuyển động; ADR-0173; chỉ trên nhánh dự án |
| 2026-11-26 (giảm theo đo trên màn thật) | Hàng lần lượt: `--core-motion-duration-row-enter` 280ms → 200ms, `--core-motion-stagger-row` 40ms → 25ms (bậc 1, về mức Vừa). Nút trong hàng: rê nổi, bóng, chuyển màu 150ms → chỉ đổi màu tức thì | Người dùng chốt 2026-11-26; ADR-0173 qđ 9. Vì sao: lưới màn Học sinh hiện lần đầu trung vị 50,6 ms so với nền 16,8 ms; cuộn lưới với con trỏ trên nút hàng vượt; ở hai bậc này hết vượt |
| 2026-11-27 (người dùng chốt, qua phiên chính) | Hàng *Không dùng* "vài dòng cố định → thẻ `<table>` gốc" không có ngoại lệ → thêm một ngoại lệ có tên: bảng nợ mười dòng của trang chủ doanh thu dùng `DataGrid` không Toolbar, giữ thanh phân trang | Người dùng chọn `DataGrid` thay `<table>` gốc; ghi ở dòng nhật ký 2026-11-27 của [`../../adr/nhat-ky-quyet-dinh.md`](../../adr/nhat-ky-quyet-dinh.md); `architect` kiểm `toolbarConfig = null` thì không vẽ Toolbar |
