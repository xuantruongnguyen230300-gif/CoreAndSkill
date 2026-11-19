---
kind: luat
scope: core
verified: chua-doi-chieu
---

# ViewManager

🚧 **ĐÃ CHỐT — ĐANG THI CÔNG.** Mã `ViewManager` đã về ngày 2026-11-10 cho lượt thay hàng `view-manager` của [`../COMPONENTS.md`](../COMPONENTS.md) §3.1 ([ADR-0131](../../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) quyết định 10), pha 3. Cột *thay cho* của hàng này là `—`: bản cũ không có chế độ xem. Hình thức viết lại theo [ADR-0143](../../adr/0143-nguon-hinh-thuc-ios-don-gian-tu-dung-tren-token-va-cdk-bo-fiori-nxt-ha-co-tep-sinh-go-cong-cu-chep-mat-do-gon-menu-thu-hep.md); chế độ xem mang lại `pageSize` theo [ADR-0145](../../adr/0145-mot-datagrid-phan-trang-so-phia-may-chu-toolbar-cau-hinh-khai-bao-chon-theo-id-qua-trang-thay-table-data-table-va-tai-them.md). Chưa có người mở tệp này ra đối chiếu trọn với mã nên `verified:` giữ `chua-doi-chieu`. Nhãn còn `🚧` vì mã chưa dùng khoá dịch, chưa có harness, còn input `count`, `itemLabel` đã quyết bỏ (bảng dưới).

**Cập nhật 2026-11-13 theo [ADR-0145](../../adr/0145-mot-datagrid-phan-trang-so-phia-may-chu-toolbar-cau-hinh-khai-bao-chon-theo-id-qua-trang-thay-table-data-table-va-tai-them.md) quyết định 5:** chế độ xem đã lưu **mang lại** `pageSize` — số dòng mỗi trang, `20`, `50` hoặc `100`, mặc định `20`; hợp đồng BE không đổi. Phần nối màn mang `pageSize` do lượt chuyển màn viết mã ([ADR-0152](../../adr/0152-mo-luot-chuyen-man-ba-danh-sach-sang-datagrid-phan-trang-so-toolbar-chi-hanh-dong-co-be-go-data-table-roi-table-cuoi-luot.md) quyết định 4); `Table.md` chỉ còn mô tả `core-table` sắp gỡ, không phải nguồn của câu này. "Đã sửa" hiện bằng chữ. Danh sách, "Lưu", "Lưu thành", "Quản lý", chế độ xem mặc định và luật lưu ở máy chủ giữ nguyên.

**Lô khung viết lại mã (đọc 2026-11-16) — bảng dưới đã đọc lại theo mã mới.** Thư mục `src/FE/src/app/shared/components/view-manager/` là mã viết tay, không còn tệp sinh (ADR-0143 quyết định 8): lớp và hàm `CoreViewManager`, `CoreViews`, `coreViewTargets`, `coreViewEqual`, `CoreMemoryViewStore`; phần nối màn danh sách ở `src/FE/src/app/shared/components/list-view/`. **Thân spec (ngoài bảng) còn tên của mã trước lô 2** — `ViewManagerComponent`, `ViewSet`, `viewTargets`, `MemoryViewStore`, input `texts`: đối chiếu thân spec theo tên mới là một lượt riêng, `Cần chốt` 11. Chỉ bằng đọc mã, không chạy ứng dụng, không chạy unit test; neo bằng chuỗi tìm được trong tệp.

| Mục trong spec | Có thật hôm nay (đọc mã 2026-11-16; đường dẫn tính từ `src/FE/src/app/`, `vm/` = `shared/components/view-manager/src/`) | Còn nợ → sẽ thành |
| --- | --- | --- |
| Component | `shared/components/view-manager/src/view-manager.ts`, chuỗi `selector: 'core-view-manager'`, chuỗi `export class CoreViewManager {`, chuỗi `readonly views = input.required<CoreViews<any>>();`; input `texts`; không `output()`; không còn input `count`, `itemLabel` hay lớp `core-view-manager__count` (đọc mã 2026-11-16) | Thân spec còn tên `ViewManagerComponent` — `Cần chốt` 11. Bỏ `count`, `itemLabel` đã xong (người dùng chốt 2026-11-16, mục *Biến thể*; `CHANGELOG.md` có mục *Dự án phải làm gì*) |
| Kiểu và hàm thuần | `shared/components/view-manager/src/views.ts`, chuỗi `export class CoreViews<`, chuỗi `export function coreViewEqual<F>(`, chuỗi `export class CoreMemoryViewStore<`, chuỗi `export interface CoreViewStore<`, chuỗi `export function coreViewTargets<`; `shared/components/view-manager/public-api.ts`, chuỗi `export { CoreMemoryViewStore, CoreViews, coreViewEqual, coreViewTargets } from './src/views';` | — (tên mới; thân spec còn tên cũ — `Cần chốt` 11) |
| Nối màn danh sách | `shared/components/list-view/list-view-targets.ts`, chuỗi `export function listViewTargets`; `shared/components/list-view/list-view-store.ts`, chuỗi `export function listViewStore`. Nơi dùng: `platform/quan-tri/nguoi-dung/pages/danh-sach/danh-sach-nguoi-dung.page.html`, `platform/quan-tri/vai-tro/pages/danh-sach/danh-sach-vai-tro.page.html`, `platform/he-thong/don-vi/pages/danh-sach/danh-sach-don-vi.page.html`, mỗi tệp chuỗi `<core-view-manager`; trang trưng bày `platform/trung-bay/components/mau-view-manager/mau-view-manager.component.html`, chuỗi `<core-view-manager` | Chỉ đọc nơi nối, chưa đối chiếu hành vi từng màn với bảng hành vi ([`../Templates/ListScreen.md`](../Templates/ListScreen.md) §2) |
| Tên chế độ xem dài cắt `…` một dòng, chú giải đủ chữ | `vm/view-manager.ts`, chuỗi `[coreTooltip]="views().selected().name"`, chuỗi `core-view-manager__name`; `vm/view-manager.css`, chuỗi `text-overflow: ellipsis;`; ca `vm/view-manager.spec.ts`, chuỗi `tên chế độ xem dài cắt "…" trên MỘT dòng, nút không đổi chiều cao; "Đã sửa" vẫn là chữ nguyên vẹn` | — |
| Tên ngắn hiện đủ chữ trong vùng chế độ xem của Toolbar | `vm/view-manager.css`, chuỗi `.core-view-manager__trigger {` — nút không còn `max-inline-size: 100%`; trần do khối chứa đặt (`Toolbar.md`, `--core-toolbar-view-max-width`); ca `toolbar/toolbar.che-do-xem.spec.ts`, chuỗi `tên ngắn khác độ dài vẫn đủ chữ ở cả khung rộng lẫn khung hẹp 700px` | — |
| Hộp thoại | `vm/view-save-dialog.ts`, chuỗi `selector: 'core-view-save-dialog'`; `vm/view-manage-dialog.ts`, chuỗi `selector: 'core-view-manage-dialog'`; `vm/view-manager-labels.ts`, chuỗi `export const NAME_MAX = 60;` | Tách ba tệp, hộp thoại do `CoreDialog` mở — `Cần chốt` 11 xét lại hàng đã chốt theo mã cũ |
| Chữ và khoá dịch | `vm/view-manager-labels.ts`, chuỗi `export const CORE_VIEW_MANAGER_LABELS: CoreViewManagerLabels = {`, chuỗi `trigger: 'Chế độ xem',` — mặc định là chuỗi tiếng Việt viết trong mã, ghi đè bằng input `labels`; `src/FE/public/i18n/vi.json` còn nhóm `"cheDoXem"` dưới `chung` | **Code lệch spec:** spec đặt chữ qua 32 khoá `chung.cheDoXem.*`; mã không đọc khoá nào (nơi dùng `danh-sach-nguoi-dung.page.html` chỉ truyền `itemLabel`) — `frontend-expert` |
| Token | `shared/components/view-manager/_token.scss` không còn; `vm/view-manager.css`, chuỗi `var(--core-view-manager-name-text, var(--core-color-text-default))`, chuỗi `var(--core-view-manager-meta-text, var(--core-color-text-subtle))` | Mặc định token ở `_token.scss` theo [`../../quy-uoc/fe-ui-conventions.md`](../../quy-uoc/fe-ui-conventions.md) §3.7 — mã gắn `var()` dự phòng ngay trong CSS; `frontend-expert` |
| Style | `vm/view-manager.css`, chuỗi `@layer core.components {` | — |
| Harness | **Không có** — không tệp `*.harness.ts` dưới `shared/components/view-manager/` (đọc mã 2026-11-16) | Spec mục *Harness* đặt `ViewManagerHarness` — `frontend-expert` |
| Unit test | `vm/view-manager.spec.ts`, chuỗi `describe('CoreViewManager'`, chuỗi `describe('CoreViews'`, chuỗi `describe('coreViewEqual'`; `shared/components/list-view/list-view-targets.spec.ts`, `shared/components/list-view/list-view-store.spec.ts` | **Chưa chạy ở lượt này** — không trích kết quả |
| Nơi báo kết quả | `vm/view-manager.ts`, chuỗi `role="status"`: vùng ẩn vẫn là nơi báo | `Cần chốt` 4 — chọn một trong hai khi `Toast` ổn |
| Chỉ thấy khi chạy ứng dụng | Thứ tự `Tab` trong hộp "Quản lý", vòng focus, tương phản "Đã sửa" và "Mặc định", cách trình đọc màn hình đọc nút | Chưa kiểm: cần ứng dụng chạy và màn đã nối |
| Chữ "Đã sửa" | `vm/view-manager.ts`, chuỗi `<span class="core-view-manager__modified">{{ l().modified }}</span>` | — (giữ chữ, người dùng chốt 2026-11-13) |
| `pageSize` trong chế độ xem | `vm/views.ts`, chuỗi `pageSize?: number;`, chuỗi `if (pageSize && state.pageSize) pageSize.set(state.pageSize);` — `coreViewTargets` mang `pageSize` khi màn truyền; phần nối màn (đọc mã 2026-11-16, sau lượt chuyển màn): `shared/components/list-view/list-view-targets.ts`, chuỗi `pageSize: q.pageSize,`, chuỗi `kepCoTrang(state.pageSize)` — `current`, `standardState` mang `pageSize`, `apply` đưa vào `applyQuery` | — (chưa đối chiếu hành vi từng màn, `test-engineer`) |

> **Phía BE:** hợp đồng của chế độ xem đã lưu nằm ở card [`../../contracts/list-views.md`](../../contracts/list-views.md). Spec này chỉ mô tả API phía FE, không khai endpoint, tên trường trên dây hay mã quyền. Component dựng và test được không cần BE, qua `MemoryViewStore`.

**Nền:** tự dựng, trên các component đã có hay sắp có: [`Button.md`](./Button.md), [`Menu.md`](./Menu.md), [`Dialog.md`](./Dialog.md), [`FormField.md`](./FormField.md), [`Checkbox.md`](./Checkbox.md), [`Icon.md`](./Icon.md), và [`Tag.md`](./Tag.md) cho chữ "Chuẩn". Không thư viện UI. Thư mục: `src/FE/src/app/shared/components/view-manager/`. **Phụ thuộc:** `filter` (kiểu `FilterState`), `DataGrid` ([ADR-0145](../../adr/0145-mot-datagrid-phan-trang-so-phia-may-chu-toolbar-cau-hinh-khai-bao-chon-theo-id-qua-trang-thay-table-data-table-va-tai-them.md); `SortState`, `ColumnsState`, `ColumnsValue`), `tag`.

**Mốc nguồn:** HIG không có trang tương ứng — suy diễn từ `pop-up-buttons`, `menus` (đọc 2026-11-16); giá trị: tự dựng; token: nhóm `--core-view-manager-*`.

---

## Mục đích

Lưu toàn bộ cách người dùng mở một danh sách — tìm kiếm, bộ lọc, sắp xếp, cột, số dòng — dưới một cái tên, chọn lại bằng một cú bấm, và đặt được một chế độ xem làm mặc định khi mở trang.

## Khi nào dùng / khi nào KHÔNG dùng

| Dùng | Không dùng |
| --- | --- |
| Trang danh sách hay hàng đợi việc mà người dùng quay lại thường xuyên với nhiều cách lọc khác nhau; bảng có tuỳ biến cột | 🛑 Danh mục ít bản ghi, mở vài lần một năm → không đặt nút, chỉ tiêu đề trang |
| Mỗi danh sách (hay mỗi tab) một thể hiện `ViewSet` | 🛑 Chuyển giữa vài phạm vi cố định mà người dùng không tự tạo thêm ("Chờ tôi duyệt / Đã xử lý") → [`Tabs.md`](./Tabs.md); mỗi tab giữ trạng thái riêng |
| | 🛑 Bảng con trong trang chi tiết → không cần chế độ xem |
| | 🛑 Một trang có hai chế độ xem (trang và bảng) → tránh: một chế độ xem cho cả trang lưu cả bộ lọc lẫn cột |
| | 🛑 Chia sẻ chế độ xem cho người khác, yêu thích, "áp dụng tự động" → NXT chưa có; Core chưa có (*Cần chốt* 3) |

**Tầng lồng nhau** ([`../COMPONENTS.md`](../COMPONENTS.md) §2.4): tầng 3 (vùng), cùng tầng với dải công cụ. Nó lồng `Button` (tầng 1) và **mở** hai lớp nổi — menu và hộp thoại (tầng 5); không lồng chúng vào mình.

Khác [`Filter.md`](./Filter.md): `Filter` đặt điều kiện **cho lần xem này** và sống trên URL; `ViewManager` **lưu theo người dùng** một bộ điều kiện cùng sắp xếp và cột để mở lại ở lần sau.

## Biến thể

Không có biến thể. Nút là `Button` `ghost`, cỡ `md`. Một nút duy nhất, mang trạng thái của chế độ xem đang dùng:

| Trạng thái chế độ xem | Hiển thị |
| --- | --- |
| Đã lưu, đang khớp | "Tiêu chuẩn ▾" — tên đậm, mũi tên `chevron-down` |
| Đã sửa — trạng thái đang hiện lệch trạng thái đã lưu | "Tiêu chuẩn · Đã sửa ▾" — **chữ**, không chỉ dấu `*`; tên truy cập "Chế độ xem: Tiêu chuẩn, Đã sửa" |
| Chuẩn | Không ghi đè, không đổi tên, không xoá. "Lưu" khoá kèm lý do; dùng "Lưu thành chế độ xem mới…" |
| Mặc định | Chữ "Mặc định" cạnh tên trong menu; nút chọn trong hộp "Quản lý" |

**Không có câu đếm bản ghi** cạnh nút (người dùng chốt 2026-11-16: màn không truyền `count`, `itemLabel`). Số bản ghi đã có một nguồn — dòng *a–b / N* của [`Pagination.md`](./Pagination.md) và vùng báo kết quả của [`DataGrid.md`](./DataGrid.md); thêm "137 người dùng" cạnh nút là hai nguồn cho một chỉ số, nên bỏ chữ này khỏi component cùng input `count`, `itemLabel` và khoá `chung.cheDoXem.banGhi` — đổi API phá vỡ, `CHANGELOG.md` mục *Dự án phải làm gì*; 🚧 hàng *Component* ở bảng đầu tệp.

## Kích thước

Nút theo cỡ `md` của [`Button.md`](./Button.md). Tên chế độ xem dài ("Khối Kinh doanh · đang sử dụng · cập nhật 90 ngày") **cắt bằng dấu ba chấm trên một dòng**, tên đầy đủ ở tên truy cập và chú giải [`Tooltip.md`](./Tooltip.md) — để hàng chứa nút không đổi chiều cao khi đổi chế độ xem. Tên chế độ xem giới hạn **60 ký tự** trong hộp thoại.

## Trạng thái

| Trạng thái | Xử lý | Áp dụng |
| --- | --- | --- |
| `default` | Nút ghost: tên chữ `--core-view-manager-name-text`; "Đã sửa", "Mặc định" chữ `--core-view-manager-meta-text` | Có |
| `hover` | Nút ghost và mục menu theo `Button`, `Menu`. **Bọc trong `@media (hover: hover)`** | Có |
| `focus-visible` | Vòng focus của nút, mục menu, ô nhập trong hộp thoại — theo spec của từng cái ([`../DESIGN.md`](../DESIGN.md) §2) | Có |
| `active` | Nút `aria-expanded="true"` khi menu mở. `Button` không đổi hình theo `aria-expanded` — quyết định ở [`Button.md`](./Button.md) | Có |
| `disabled` | "Lưu" khoá (`aria-disabled`, vẫn focus được, lý do nằm trong tên truy cập): khi chế độ xem là chuẩn, hay chưa sửa gì. Nút "Chế độ xem" không có `disabled` — màn không đặt `ViewManager` thì không có nút | Có |
| `loading` | Không áp dụng. Việc nạp từ `ViewStore` xong trước khi người dùng mở menu; nếu chậm, nút vẫn hiện "Tiêu chuẩn". Việc **lưu** đang chạy: nơi dùng chờ `Promise` của `ViewSet`; component không khoá menu, `ViewSet` xếp hàng các lần ghi — *Cần chốt* 2 đã trả lời | Không |
| `error` | Tên trống hay trùng: lỗi hiện **tại ô** tên (`FormField` `error`), focus ở lại ô. Lưu thất bại: câu "Không lưu được chế độ xem. Thử lại." hiện ở chỗ phát lệnh lưu (*Độ lệch* hàng 19); danh sách giữ nguyên bản đã lưu — *Độ lệch* hàng 4 | Có |
| `empty` | Không áp dụng. Luôn có ít nhất một chế độ xem chuẩn | Không |

## Token dùng

> 📖 Giá trị: [`../DESIGN.md`](../DESIGN.md) §12.3. Token tầng component `--core-view-manager-*` đọc kèm mặc định ở chỗ đọc; nút, menu, hộp thoại, bảng lấy token của chính chúng.

| Nhóm | Token |
| --- | --- |
| Riêng | `--core-view-manager-name-text` (mặc định `--core-color-text-default`) · `--core-view-manager-meta-text` (`--core-color-text-subtle`) |
| Ngữ nghĩa đọc thẳng (ADR-0133) | `--core-typography-{label-md,body-sm}-{size,weight}` · `--core-space-gap-{xs,sm,md}` · `--core-space-inset-sm` · `--core-border-width-default` · `--core-color-border-default` · `--core-color-bg-primary` · `--core-color-text-danger` |
| Nút, menu, hộp, bảng, nhãn "Chuẩn" | Token của chính chúng — `ViewManager` **không** đọc |

Các token ngữ nghĩa màu ở cuối hàng bảng trên là chỗ CSS của NXT dùng cho hộp "Quản lý" (hàng đang chọn, lỗi tên); đọc từ tầng ngữ nghĩa nên hợp ADR-0133.

## Responsive

| Ngưỡng | Hành vi |
| --- | --- |
| Mọi điểm ngắt | Nút nằm trong một hàng ngang của thanh công cụ ([`Toolbar.md`](./Toolbar.md) `viewsTemplate`), không xuống dòng. Hộp thoại: `Dialog` cỡ `sm` (lưu), `md` (quản lý). Bảng trong hộp "Quản lý" cuộn ngang khi hẹp |
| Thanh công cụ ≤ 700px · ≤ 520px | Vùng chứa nút do `Toolbar` quyết ([`Toolbar.md`](./Toolbar.md) mục *Responsive*): ≤ 700px nút co, tên cắt `…` một dòng; ≤ 520px nút chỉ còn mũi tên mở, vuông `--core-size-control-md` — tên chế độ xem (và dấu "Đã sửa") ẩn thị giác, vẫn là tên truy cập, hiện ở `Tooltip` khi rê và khi focus. Viết 2026-11-17 |

## Accessibility

APG: [`menu-button`](https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/) (qua [`Menu.md`](./Menu.md)) và [`dialog-modal`](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) (qua [`Dialog.md`](./Dialog.md)).

| Khoản | Yêu cầu |
| --- | --- |
| Nút | Tên truy cập = "Chế độ xem: " (chữ ẩn) + tên + "Đã sửa" khi có — WCAG 2.5.3. `aria-haspopup="menu"`, `aria-expanded` do `Menu` gắn |
| Menu | Nhóm có tên "Chế độ xem" (`role="group"`); mỗi chế độ xem là `menuitemradio`, đang dùng có dấu check; "Lưu" khoá là `aria-disabled` — vẫn focus được — và lý do nằm trong tên truy cập |
| Mở hộp thoại từ mục menu | Hộp mở **sau khi** menu đóng và trả focus về nút (một microtask), để `Dialog` nhớ đúng nút làm chỗ trả focus khi hộp đóng. Là lý do duy nhất của `queueMicrotask`, không phải đợi render |
| Hộp "Lưu chế độ xem" | Ô tên bắt buộc, không trùng; hộp "Quản lý": bảng native có `caption` ẩn; nút chọn mặc định tên đầy đủ "Đặt {{ten}} làm mặc định"; nút xoá "Xoá chế độ xem {{ten}}"; xoá một hàng chuyển focus sang nút xoá kế tiếp, hết thì về nút chọn mặc định đang chọn (theo mã NXT — *Cần chốt* 8). **Chưa lưu gì tới khi bấm "Lưu"** nên "Huỷ" hoàn tác mọi thao tác trong hộp |
| Thông báo | Vùng `role="status"` ẩn trong component: "Đang xem: …", "Đã lưu chế độ xem …", "Đã cập nhật danh sách chế độ xem.", lỗi lưu. Toast thay vùng này khi cần — *Cần chốt* 4 |
| Chữ | Mọi chuỗi qua khoá dịch — bảng *Khoá i18n* |

**Bản đồ phím**

| Phím | Hành vi |
| --- | --- |
| `Enter` / `Space` / `↓` trên nút | Mở menu, focus mục đầu (chế độ xem đầu tiên) |
| `↑` `↓`, `Home` `End` trong menu | Chuyển mục |
| `Enter` / `Space` trên một chế độ xem | Áp dụng ngay, đóng menu, focus về nút; "Đang xem: …" được đọc |
| `Enter` trên "Lưu" | Ghi đè chế độ xem đang dùng; "Đã lưu chế độ xem …" được đọc |
| `Enter` trên "Lưu thành…", "Quản lý…" | Đóng menu, mở hộp; focus vào ô tên / ô đầu tiên |
| `Esc` trong menu | Đóng menu, focus về nút |
| `Enter` trong ô tên | Lưu (form submit); tên trống hay trùng thì báo lỗi tại chỗ, focus ở lại ô |
| `Esc` / "Huỷ" trong hộp | Đóng, không đổi gì; focus về nút "Chế độ xem" |
| `Tab` trong hộp "Quản lý" | Nút chọn mặc định (một nhóm, `←` `→` hay `↑` `↓` đổi) → ô tên → nút xoá của từng hàng |

## API dự kiến

Bảng checklist — [`../../wiki-core/fe/05-component-library.md`](../../wiki-core/fe/05-component-library.md) §6.1, luật F70:

| # | Mục | Có / không áp dụng | Tên input, output, slot, khoá dịch, token hoặc lý do |
| --- | --- | --- | --- |
| 1 | Bốn quy ước | Có | `input()` dạng hàm; `input.required` cho `views`; tên trung tính nghiệp vụ; không `ViewChild` để với vào con |
| 2 | Điểm mở rộng | Có, qua dữ liệu | `standard` (chế độ xem chuẩn), `ViewStore` (nơi lưu); không `ng-template` — menu và hộp có khuôn cố định |
| 3 | `ControlValueAccessor` | Không áp dụng | Không phải control form |
| 4 | `input()`, `model()`, `output()` | Có | Không `model()`, không `output()` — trạng thái hai chiều nằm ở `ViewSet`, nơi dùng đọc signal của nó |
| 5 | Chuỗi qua khoá dịch | Có | Bảng *Khoá i18n*; `texts` ghi đè một thể hiện |
| 6 | Token tầng component | Có | Bảng *Token dùng*: `--core-view-manager-*` kèm token ngữ nghĩa làm mặc định |
| 7 | Harness | Có | `ViewManagerHarness` |
| 8 | API công khai ổn định | Có | Đổi tên hay hình dạng `ViewState`, `SavedView`, `ViewData`, `ViewStore`, hay khoá dịch là thay đổi phá vỡ **và còn đổi dữ liệu đã lưu ở BE**: mục *Dự án phải làm gì* trong `CHANGELOG.md` ([`../../quy-uoc/repo-artifact.md`](../../quy-uoc/repo-artifact.md) §15.2) kèm cách chuyển dữ liệu |

Bảng chi tiết:

Selector `core-view-manager`; lớp `ViewManagerComponent`, tệp `view-manager/view-manager.component.ts` ([`../../quy-uoc/fe-ui-conventions.md`](../../quy-uoc/fe-ui-conventions.md) §1.5). Cùng thư mục xuất lớp signal `ViewSet<F>`, lớp `MemoryViewStore<F>`, hàm `viewEqual`, `viewTargets`, hai hàm nối màn danh sách `listViewTargets`, `listViewStore` (mục *Nối với `ListStateStore`*), và các kiểu `ViewState<F>`, `SavedView<F>`, `ViewData<F>`, `ViewStore<F>`, `ViewSetOptions<F>`, `ViewTargets<F>`, `ViewManagerTexts`. **Tên là chuyển từ `Nxt*` theo F69**; `ViewSet` thay `NxtViews` vì `Views` trơn quá mơ hồ.

### `ViewManagerComponent`

| Tên | Chiều | Kiểu | Mặc định | Ghi chú |
| --- | --- | --- | --- | --- |
| `views` | `input.required` | `ViewSet<F>` | Không có mặc định — bắt buộc | Trạng thái chế độ xem của một danh sách (mỗi danh sách, hay mỗi tab, một thể hiện) |
| ~~`count`~~, ~~`itemLabel`~~ | — | — | — | **Bỏ** (người dùng chốt 2026-11-16): không câu đếm bản ghi cạnh nút — mục *Biến thể*. Mã đã bỏ hai input này |
| `texts` | `input` | `Partial<ViewManagerTexts>` | `{}` | Ghi đè từng chuỗi cho **một** thể hiện; `{{ten}}` được thay bằng tên chế độ xem. Chuỗi vắng lấy từ khoá dịch. `ViewManagerTexts` có một chuỗi mỗi khoá của bảng *Khoá i18n*; `cancel` đọc `chung.huy`, `confirm` đọc `chung.luu` |

**Không có output.** Mọi thay đổi đi qua `ViewSet`; nơi dùng đọc signal của nó. Sau khi áp dụng một chế độ xem, nơi dùng áp chính sách lựa chọn của bảng (`TableSelection.retain(...)`, [`Table.md`](./Table.md)).

### `ViewState<F>`

**`pageSize` có trong chế độ xem (2026-11-13, [ADR-0145](../../adr/0145-mot-datagrid-phan-trang-so-phia-may-chu-toolbar-cau-hinh-khai-bao-chon-theo-id-qua-trang-thay-table-data-table-va-tai-them.md) quyết định 5).** Khoá FE trong tài liệu JSON; cỡ trong `20`, `50`, `100`; tài liệu không có khoá thì `20`, giá trị ngoài ba cỡ thì bỏ qua về `20`; BE không đọc bên trong, hợp đồng không đổi. Phần nối của CoreAndSkill mang nó từ lượt chuyển màn (ADR-0152 quyết định 4) — hàng *`pageSize` trong chế độ xem* ở bảng đầu tệp.

`{ query: string; filters: F; sort: SortState; columns?: ColumnsValue; pageSize?: number }` — **một hình dạng chung** cho tìm kiếm, bộ lọc, sắp xếp và cột; `pageSize` là số dòng mỗi trang (`20`, `50` hoặc `100`), do người dùng chọn ở [`Pagination.md`](./Pagination.md) và lưu cùng chế độ xem (đoạn trên). **Không** chứa trang hiện tại, hàng đang chọn, hàng đang mở, `tab` — đó là trạng thái phiên. `F` là kiểu của `filters`; ở màn danh sách của Core nó khớp `GridQuery.filters` (`Readonly<Record<string, string>>`, tên trên dây — [`../../quy-uoc/fe-architecture.md`](../../quy-uoc/fe-architecture.md) §2.8 luật 2).

### `SavedView<F>`, `ViewData<F>`, `ViewStore<F>`

| Kiểu | Hình dạng | Ghi chú |
| --- | --- | --- |
| `SavedView<F>` | `{ id: string; name: string; state: ViewState<F>; standard?: boolean }` | `standard`: chế độ xem đi kèm sản phẩm — **không ghi đè, không đổi tên, không xoá**; khai trong mã, **không** lưu ở BE |
| `ViewData<F>` | `{ views: SavedView<F>[]; defaultId?: string \| null; version?: string \| number }` | Thứ `ViewStore` giữ: **chỉ** chế độ xem người dùng tạo, cộng mặc định. `version` là **thêm so với NXT** — dấu đồng thời mờ mà BE trả, FE gửi lại khi lưu; chỉ có nghĩa nếu card pha 5 chọn khoá lạc quan |
| `ViewStore<F>` | `load(): ViewData<F> \| null \| undefined \| Promise<…>`; `save(data: ViewData<F>): void \| Promise<void \| ViewData<F>>` | **Đây là chỗ nối với BE** — adapter do nơi dùng (hay `core/`) cung cấp. `save` **được phép trả** `ViewData` như BE đã lưu (id do BE cấp, `version` mới) và `ViewSet` nhận lấy — **thêm so với NXT** |

`MemoryViewStore<F>` giữ trong bộ nhớ — ví dụ, test, hay trang chỉ muốn lưu trong phiên.

### `ViewSet<F>`

`new ViewSet<F>(options: ViewSetOptions<F>)`:

| Option | Kiểu | Mặc định | Mô tả |
| --- | --- | --- | --- |
| `current` | `() => ViewState<F>` | Bắt buộc | Đọc trạng thái đang hiện — đọc signal, nên **được theo dõi** để tính "đã sửa" |
| `apply` | `(state: ViewState<F>) => void` | Bắt buộc | Đưa một chế độ xem vào trang: tìm kiếm, bộ lọc, sắp xếp, cột, số dòng; về trang 1 |
| `applyDefault` | `(state: ViewState<F>) => void` | `apply` | **Thêm so với NXT.** `ready` gọi hàm này, không gọi `apply`, khi áp chế độ xem mặc định vừa nạp. Màn danh sách dùng nó để URL thắng: URL mang truy vấn thì chỉ áp `columns` |
| `store` | `ViewStore<F>` | không lưu | Nơi lưu chế độ xem người dùng tạo và mặc định |
| `standard` | `SavedView<F>[]` | Một chế độ xem "Tiêu chuẩn" mang `standardState` | Chế độ xem chuẩn của sản phẩm (tự gắn `standard: true`). Có `standard` thì **không** cần ngữ cảnh inject |
| `standardState` | `ViewState<F>` | `current()` lúc khởi tạo | **Thêm so với NXT.** Trạng thái của "Tiêu chuẩn" dựng tự động. Màn danh sách phải truyền: lúc khởi tạo URL có thể đang mang truy vấn — Back từ chi tiết — và `current()` khi đó không phải trạng thái chuẩn |
| `standardName` | `string` | Chữ của khoá `chung.cheDoXem.tenChuan` | Tên chế độ xem chuẩn dựng tự động. **Không truyền `standard` lẫn `standardName` thì tên đọc khoá `chung.cheDoXem.tenChuan` qua `TranslateService` trong một `computed` — tên đổi theo ngôn ngữ, `id` giữ `standard`; khi đó `new ViewSet` phải chạy trong ngữ cảnh inject (khởi tạo trường của page), ngoài ngữ cảnh thì ném lỗi nói rõ cách sửa** — *Độ lệch* hàng 13 |

| Thành viên | Kiểu | Mô tả |
| --- | --- | --- |
| `views` | `Signal<SavedView<F>[]>` | Chuẩn trước, rồi chế độ xem người dùng theo thứ tự tạo |
| `selected`, `selectedId` | `Signal` | Chế độ xem đang dùng |
| `defaultId` | `Signal<string>` | Mặc định khi mở trang — một cái duy nhất |
| `modified` | `Signal<boolean>` | `current()` khác trạng thái đã lưu của chế độ xem đang dùng (`viewEqual`) |
| `ready` | `Promise<void>` | Đã nạp từ store, và đã áp dụng mặc định qua `applyDefault` nếu khác chế độ xem chuẩn; chế độ xem mặc định thành chế độ xem đang dùng. **Luôn resolve**, kể cả khi `load` hỏng — màn danh sách chờ nó trước lần tải đầu. Chế độ xem từ store trùng `id` với cái đứng trước, hay mượn `id` của chế độ xem chuẩn, bị bỏ; mọi chế độ xem nạp về mang `standard: false` — *Độ lệch* hàng 16 |
| `select(id)` | `void` | Chọn và áp dụng ngay |
| `save()` | `Promise<void>` | Ghi đè chế độ xem đang dùng bằng trạng thái hiện tại; **từ chối** với chế độ xem chuẩn. Mọi lần ghi (`save`, `saveAs`, `manage`) xếp hàng nối đuôi và chỉ đổi signal khi `store` nhận — *Độ lệch* hàng 4, 14 |
| `saveAs(name, { makeDefault })` | `Promise<SavedView<F>>` | Tạo chế độ xem mới từ trạng thái hiện tại và chọn nó |
| `manage({ names, removed, defaultId })` | `Promise<void>` | Đổi tên, xoá, đặt mặc định **một lượt** (hộp "Quản lý"). Xoá chế độ xem đang dùng thì chuyển về mặc định (hay chuẩn) và áp dụng |
| `nameTaken(name, exceptId?)` | `boolean` | Tên đã có — so không phân biệt hoa thường, bỏ khoảng trắng thừa |

`viewEqual(a, b)` so hai `ViewState`: mảng trong `filters` so như **tập hợp** (thứ tự chọn ô đánh dấu không làm "đã sửa"); thứ tự cột so đúng thứ tự; `columns`, `pageSize` chỉ so khi **cả hai** có.

`viewTargets({ query, filters, sort, columns, pageSize, page })` dựng sẵn `current` và `apply` từ `WritableSignal<string>`, `FilterState<F>` ([`Filter.md`](./Filter.md): `applied` và `draft`, gộp với `defaults` để chế độ xem cũ thiếu tiêu chí mới vẫn đúng), `WritableSignal<SortState>`, `ColumnsState` (`set()` chuẩn hoá), `WritableSignal<number>`; `page` đặt về 1 khi áp dụng. Bộ lọc áp bằng `filters.draft.set(...)` rồi `filters.apply()` — `FilterState` có `commit` thì `commit` chạy **đúng một lần**; hàm không ghi `applied` trực tiếp (*Độ lệch* hàng 17).

### Nối với `ListStateStore` — URL vẫn là nguồn sự thật

Điều kiện đang áp sống trên URL ([`../../quy-uoc/fe-architecture.md`](../../quy-uoc/fe-architecture.md) §2.8 luật 1). `ViewManager` **không** thành nguồn thứ hai. Luật nối — luật 11, 12 của §2.8 — ở đó; mục này khai hai hàm nối.

`listViewTargets(list, columns?)` — `list: ListStateStore<unknown>` (chỉ `import type`), `columns?: ColumnsState` — trả `Pick<ViewSetOptions<ListFilters>, 'current' | 'apply' | 'applyDefault' | 'standardState'>`, với `ListFilters = GridQuery['filters']`, tức `Readonly<Record<string, string>>`:

| Việc | Cách |
| --- | --- |
| `current()` | Đọc `query()`: `searchText` vắng thành `''`; `filters` nguyên văn; `sortBy`, `sortDescending` thành `SortState` — `sortBy` vắng thành `{ active: '', direction: '' }`; cộng `columns.value()` khi có `columns`; cộng `pageSize` đang dùng ([ADR-0145](../../adr/0145-mot-datagrid-phan-trang-so-phia-may-chu-toolbar-cau-hinh-khai-bao-chon-theo-id-qua-trang-thay-table-data-table-va-tai-them.md)). Không giữ bản sao |
| `apply(state)` | **Một** lời gọi `list.applyQuery(...)` — một lần ghi URL, về trang đầu, `filters` thay cả tập; `pageSize` của `state` đi cùng lời gọi (thiếu thì `20`); cách truyền theo `ListStateStore` sau ADR-0145. Rồi `columns.set(state.columns ?? null)` — cột không nằm trên URL |
| `applyDefault(state)` | `list.isDefaultQuery()` đúng — URL không mang truy vấn — thì như `apply`. Sai thì chỉ `columns.set(state.columns ?? null)`: URL thắng điều kiện dữ liệu, một liên kết sâu không bị chế độ xem mặc định đổi nghĩa; cột là sở thích hiển thị nên vẫn theo chế độ xem mặc định |
| `standardState` | Trạng thái của URL không mang truy vấn, đọc từ `list.defaultQuery`, cộng `columns.defaults` khi có `columns`. Sắp xếp mặc định của máy chủ là `{ active: '', direction: '' }`, để "Tiêu chuẩn" không hiện "Đã sửa" ngay lúc mở |
| `tab` | Không thuộc `ViewState`: `tab` là tên dùng chung, store bỏ qua nó (luật 8) |

Màn dựng `new ViewSet({ ...listViewTargets(this.list, this.cot), store: listViewStore(this.listViews, 'core.users') })` rồi gọi `this.list.connect(load, { waitFor: this.views.ready })`. Màn cần lọc bớt điều kiện khi áp — bỏ `roleId` khi thiếu quyền — bọc `apply` và `applyDefault`.

`listViewStore(api, listKey)` — `api: Pick<ListViewsService, 'load' | 'save'>` (`ListViewsService` ở `core/list/`, chỉ `import type`) — trả `ViewStore<ListFilters>`. `load()` đọc `document`: `null`, không phải đối tượng, hay `views` không phải mảng thì trả `null` — coi như chưa lưu; bỏ từng chế độ xem thiếu `id`, `name` hay `state`, và **chuẩn hoá `state` của từng chế độ xem còn lại** (*Độ lệch* hàng 18). `save(data)` gửi `{ views, defaultId }` nguyên văn, **không** gửi `version`, trả `void` — endpoint của card chưa nhận `version`. Hàm không inject gì (F11): màn `inject(ListViewsService)` rồi truyền vào.

### Hợp đồng BE

Endpoint, hình dạng tài liệu, trần, mã lỗi: card [`../../contracts/list-views.md`](../../contracts/list-views.md). Component không gọi HTTP — lời gọi ở `ListViewsService` của `core/list/`, bọc thành `ViewStore` bằng `listViewStore` (mục *Nối với `ListStateStore`*).

### Khoá i18n

Khoá nằm dưới `chung.cheDoXem`; "Lưu" dùng `chung.luu`, "Huỷ" dùng `chung.huy` — hai khoá **đã có**. Tham số nội suy `{{ten}}` là tên chế độ xem.

| Khoá | Câu | Dùng ở |
| --- | --- | --- |
| `chung.cheDoXem.nut` · `daSua` · `nhom` | Chế độ xem · Đã sửa · Chế độ xem | Chữ nút (và tiền tố ẩn "Chế độ xem: ") · "Đã sửa" · tên nhóm trong menu |
| `chung.cheDoXem.macDinh` | Mặc định | Dấu cạnh tên trong menu; cột trong hộp "Quản lý" |
| `chung.cheDoXem.luu` · `luuThanh` · `quanLy` | Lưu · Lưu thành chế độ xem mới… · Quản lý chế độ xem… | Ba mục menu |
| `chung.cheDoXem.luuLyDoChuan` · `luuLyDoChuaSua` | chế độ xem chuẩn không ghi đè được, hãy lưu thành chế độ xem mới · chưa có thay đổi | Lý do của "Lưu" khoá, nối vào tên truy cập |
| `chung.cheDoXem.luuTieuDe` · `luuMoTa` | Lưu chế độ xem · Lưu tìm kiếm, bộ lọc, sắp xếp và cột đang dùng để mở lại bằng một cú bấm. | Hộp "Lưu" |
| `chung.cheDoXem.nhanTen` · `goiYTen` · `datMacDinh` | Tên chế độ xem · Nói phạm vi dữ liệu, ví dụ “Khối Kinh doanh đang sử dụng”. · Đặt làm mặc định khi mở trang | Ô tên, gợi ý, ô đánh dấu |
| `chung.cheDoXem.tenTrong` · `tenTrung` | Nhập tên chế độ xem. · Đã có chế độ xem tên này. Đặt tên khác. | Lỗi tại ô tên |
| `chung.cheDoXem.quanLyTieuDe` · `quanLyMoTa` · `quanLyBang` | Quản lý chế độ xem · Đổi tên, xoá, hoặc chọn chế độ xem mở mặc định. Chế độ xem chuẩn không sửa được. · Danh sách chế độ xem | Hộp "Quản lý" và `caption` bảng |
| `chung.cheDoXem.cotMacDinh` · `cotTen` · `cotThaoTac` · `nhanChuan` | Mặc định · Tên · Thao tác · Chuẩn | Tiêu đề cột; nhãn "Chuẩn" |
| `chung.cheDoXem.datMacDinhTen` · `doiTen` · `xoa` | Đặt {{ten}} làm mặc định · Tên chế độ xem {{ten}} · Xoá chế độ xem {{ten}} | Tên truy cập trong bảng "Quản lý" |
| `chung.cheDoXem.dangXem` · `daLuu` · `daCapNhat` · `khongLuuDuoc` | Đang xem: {{ten}}. · Đã lưu chế độ xem {{ten}}. · Đã cập nhật danh sách chế độ xem. · Không lưu được chế độ xem. Thử lại. | Vùng `role="status"` |
| `chung.cheDoXem.tenChuan` | Tiêu chuẩn | Tên chế độ xem chuẩn dựng tự động. Khoá `banGhi` ("bản ghi", danh từ sau số) **đã bỏ** cùng câu đếm — mục *Biến thể* |

Thuật ngữ trên giao diện: **"chế độ xem"** — không "variant", không "bộ lọc đã lưu". Tên do người dùng đặt nói **phạm vi dữ liệu** ("Khối Kinh doanh đang sử dụng"), không "Chế độ xem 1". Chế độ xem lưu: tìm kiếm, bộ lọc đã áp, sắp xếp, cột hiện và thứ tự cột, số dòng mỗi trang. **Không** lưu: trang hiện tại, hàng đang chọn, hàng đang mở.

### Harness

| Lớp | `hostSelector` | Thành viên |
| --- | --- | --- |
| `ViewManagerHarness` | `core-view-manager` | `getSelectedName()`, `isModified()`, `getCountText()`; `openMenu()`, `closeMenu()`, `getViews()` (tên, đang dùng, mặc định); `select(tên)`; `save()`, `isSaveDisabled()`; `saveAs(tên, { makeDefault })`; `openManage()`; `confirmDialog()` (nút chính của hộp đang mở); `getStatus()`. `getViews()` và `isSaveDisabled()` trả menu về trạng thái đóng sau khi đọc; `isModified()` đọc thuộc tính `data-modified` của host |

Menu và hộp thoại nằm trong lớp phủ nên harness lấy chúng qua bộ định vị gốc của tài liệu.

## Danh sách hành vi của bản cũ

[ADR-0131](../../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) quyết định 17. **Không áp dụng:** cột *thay cho* của hàng `view-manager` là `—`, không component cũ nào bị xoá, và dưới `src/FE/src/app` không có mã, unit test hay nơi dùng nào của chế độ xem (đo 2026-11-10 **trước** lượt mã: không chuỗi `view-manager`, `ViewSet`, `saved view` nào ở `src/FE`; từ khi mã về, ngoài thư mục `view-manager/` chỉ có ba màn danh sách nối nó — hàng *Nối màn danh sách* ở bảng đầu tệp; đọc mã 2026-11-11). Một **khoảng trống đã ghi** từ bản cũ: spec `FilterPanel` (đã rút cùng lượt `filter`) *Cần chốt* 1 hỏi về "bộ lọc đã lưu đặt tên được" và nói nó cần một endpoint và một chỗ lưu mà Core chưa có — đó chính là tính năng này; điều kiện đã lưu của bản cũ chỉ sống trên URL, không lưu theo người dùng. Hành vi hôm nay giữ nguyên khi chưa đặt `ViewManager`: [`Filter.md`](./Filter.md) hàng 40.

## Ngoại lệ so với nguồn hình thức

> Thân spec còn vài chỗ trỏ "*Độ lệch* hàng N" — đó là bảng *Độ lệch so với NXT* đã bỏ ngày 2026-11-11; bảng cũ đọc ở lịch sử git. Quyết định còn hiệu lực đã nằm trong thân spec; chỗ trỏ gỡ dần khi mở mục đó ra sửa.

Không có hàng đã chốt. HIG không có trang cho "chế độ xem đã lưu"; chuẩn đo gần nhất là `pop-up-buttons` và `menus` đã dịch ([`../DESIGN.md`](../DESIGN.md) §1.2, hàng 42, 72):

- Nút hiện tên chế độ xem đang chọn kèm mũi tên, đoán được trước khi mở (hàng 72); mục chọn chế độ xem đã lưu hiện đủ chữ, mục "Mặc định" có dấu thấy được. Mục mở hộp thoại — "Lưu thành chế độ xem mới…", "Quản lý chế độ xem…" — kết thúc `…` trong giá trị khoá dịch (hàng 42).
- **Điểm HIG chưa có hàng ở bảng dịch — chờ `design-expert` thêm hàng và người dùng chốt:** menu mang cả chế độ xem (phương án loại trừ, hợp `pop-up-buttons`) lẫn thao tác (Lưu, Lưu thành…, Quản lý… — hợp `pull-down-buttons`); HIG tách hai loại control. Trộn trong một menu là suy diễn của CoreAndSkill, đã chạy từ lượt đầu; không có chuẩn HIG để đo.
- Lưu chế độ xem ở máy chủ trong một tài liệu JSON mở ([ADR-0134](../../adr/0134-che-do-xem-va-tuy-bien-cot-luu-o-may-chu-mot-tai-lieu-json-mo-moi-nguoi-dung-moi-danh-sach-ghi-de-ca-tai-lieu.md), hợp đồng BE) là chuyện nghiệp vụ, HIG không nói — hàng ngoại lệ `nghiep-vu` cũ gỡ vì nó đo khác bản xem trước, không đo khác HIG.

## Ổn định bố cục, hiệu năng

Đổi chế độ xem, "Đã sửa" xuất hiện hay biến mất không được đổi kích thước hay vị trí của danh sách liền kề; menu và hộp thoại là lớp nổi, không chiếm chỗ ([`../DESIGN.md`](../DESIGN.md) §9.1 mục 3). Tên chế độ xem dài cắt bằng dấu ba chấm một dòng (mục *Kích thước*) nên hàng chứa nút không đổi chiều cao. Tuân luật CSS của [ADR-0146](../../adr/0146-ngan-sach-hieu-nang-fe-co-trang-toi-da-100-dom-luoi-3000-do-cpu-4x-tren-may-dev-cam-backdrop-filter-bong-hai-lop.md): không `backdrop-filter`, bóng ≤ 2 lớp, bung tức thì. Ngân sách DOM: không áp dụng ngoài hộp "Quản lý" (một hàng mỗi chế độ xem, số chế độ xem nhỏ).

## Do / Don't

- ✅ Tên chế độ xem nói phạm vi dữ liệu: "Khối Kinh doanh đang sử dụng".
- ✅ Hiện "Đã sửa" bằng **chữ** khi trạng thái lệch chế độ xem đã lưu.
- ✅ Chế độ xem chuẩn: khai trong mã, không ghi đè, không đổi tên, không xoá.
- ✅ Để URL thắng mặc định — liên kết có sẵn điều kiện không bị đổi nghĩa.
- ✅ Giữ danh sách ở bản đã lưu gần nhất khi BE từ chối — chỉ đổi signal khi `store` nhận.
- ❌ Không lưu trang hiện tại, hàng đang chọn, `tab`.
- ❌ Không gọi HTTP trong component — lời gọi ở `ListViewsService`, bọc bằng `listViewStore`.
- ❌ Không kiểm luật tên chỉ ở FE: BE phải chặn.
- ❌ Không hai chế độ xem cho một trang (trang và bảng).
- ❌ Không dùng "variant", "bộ lọc đã lưu" làm chữ trên giao diện.

## Cần chốt

| # | Câu hỏi | Ai trả lời được |
| --- | --- | --- |
| 1 | **Đã trả lời 2026-11-10** (dòng nhật ký *cầu nối trạng thái danh sách* ở [`../../adr/nhat-ky-quyet-dinh.md`](../../adr/nhat-ky-quyet-dinh.md)): `ListStateStore.applyQuery(change)` ghi nguyên một lượt, cùng `defaultQuery`, `isDefaultQuery` và option `waitFor` của `connect()` — [`../../quy-uoc/fe-architecture.md`](../../quy-uoc/fe-architecture.md) §2.8 luật 11; màn nối bằng `listViewTargets` — mục *Nối với `ListStateStore`*. URL mang truy vấn thì chế độ xem mặc định chỉ áp `columns` | Đã trả lời |
| 2 | **Đã trả lời 2026-11-10:** không khoá nút lẫn menu; `ViewSet` xếp hàng các lần ghi — *Độ lệch* hàng 14 | Đã trả lời |
| 3 | Chế độ xem chia sẻ, chế độ xem công khai, yêu thích, "áp dụng tự động", ô tìm khi có hơn mười chế độ xem — việc còn mở của NXT, ngoài danh sách TK-D6. Không làm | Người dùng, nếu muốn mở rộng phạm vi pha 5 |
| 4 | Dùng `Toast` cho "Đã lưu chế độ xem …" thay vùng `role="status"` ẩn? Toast và vùng ẩn cùng báo thì trình đọc màn hình đọc hai lần; chọn một | `design-expert`, khi Toast dựng xong |
| 5 | **Đã trả lời 2026-11-10** (cùng dòng nhật ký với hàng 1): lời gọi HTTP ở `ListViewsService` của `core/list/`, không biết hình dạng tài liệu; `listViewStore(api, listKey)` ở thư mục này bọc nó thành `ViewStore`; khoá danh sách đặt ở màn, theo quy ước `<khu>.<danh sách>` của [`../../contracts/list-views.md`](../../contracts/list-views.md) §1 | Đã trả lời |
| 6 | **Đã trả lời 2026-11-10:** bảng token `view-manager` đã có ở [`../DESIGN.md`](../DESIGN.md) §12.5, mục `#### view-manager`, trước mã | Đã trả lời |
| 7 | NXT còn mở: đồng bộ chế độ xem với URL (sâu liên kết) là việc của nơi dùng. Core đã có URL làm nguồn sự thật nên phần lớn đã giải; **tên** chế độ xem trên URL (`?view=…`) chưa có — thêm khi có nhu cầu chia sẻ liên kết | Dự án đầu tiên gặp nhu cầu |
| 8 | Focus sau khi xoá hết hàng ở hộp "Quản lý": spec ghi về **ô tên đầu**, mã về **nút chọn mặc định đang chọn** và có ca kiểm ghim. Sửa mã theo spec hay đổi spec theo mã kèm lý do | Đã trả lời 2026-11-10 (phiên chính, theo uỷ quyền duyệt chung theo NXT): **giữ mã** — mã NXT ở bản chụp (`packages/ui/view-manager/src/view-manager.ts`, chuỗi `else the default radio`) đưa focus về nút Xoá kế tiếp, hết thì về radio mặc định đang chọn; câu "ô tên đầu tiên" chỉ có ở `SPEC.md` của NXT, lệch chính mã NXT. Câu spec ở mục *Accessibility* đã sửa theo mã |
| 9 | Menu có dòng nhãn thấy được "Chế độ xem" **và** nhóm `role="group"` cùng tên (*Độ lệch* hàng 23): giữ cả hai, hay bỏ một | Đã trả lời 2026-11-10 (phiên chính, theo NXT): **giữ cả hai** — mã NXT có cả `nxtMenuLabel` lẫn `nxtMenuGroup [label]` cùng chữ (`view-manager.ts`, chuỗi `<div nxtMenuGroup [label]="l().menu">`) |
| 10 | Bảng trong hộp "Quản lý" cuộn ngang không có điểm dừng `Tab` (*Độ lệch* hàng 21): chấp nhận vì ba cột, hay thêm `tabindex="0"` và `aria-label` cho vùng cuộn | Đã trả lời 2026-11-10 (phiên chính, theo uỷ quyền duyệt chung a11y): **chấp nhận** — trong vùng cuộn có ô nhập, radio, nút Xoá nhận focus, nên bàn phím cuộn tới được (điều kiện của quy tắc axe `scrollable-region-focusable`); thêm điểm dừng `Tab` riêng chỉ làm dài vòng focus. Mở lại nếu quét axe e2e báo khác |
| 11 | Lô 2 thay mã bằng tệp sinh (lớp `CoreViewManager`, `CoreViews`, hàm `coreViewTargets`, `coreViewEqual`, `CoreMemoryViewStore`) và dời phần nối màn sang `shared/components/list-view/`. Bảng đầu tệp đã đọc lại theo mã mới (2026-11-16); thân spec còn tên của mã trước lô 2. Cần một lượt đối chiếu thân spec theo mã mới — đổi tên, neo, và xét lại các hàng đã chốt theo mã cũ (*Cần chốt* 8, 9, 10) | `design-expert`, lượt riêng |
| 12 | **Đã chốt (người dùng 2026-11-13):** giữ chữ "Đã sửa", không dấu "\*" | Đã trả lời |
| 13 | **Đã chốt (người dùng 2026-11-13):** tên dài cắt bằng "…" một dòng kèm chú giải; hàng không đổi chiều cao | Đã trả lời |

## Lịch sử quyết định

| Ngày | Giá trị cũ → giá trị mới | Vì sao |
| --- | --- | --- |
| 2026-11-11 | Chế độ xem đã sửa hiện chữ "Đã sửa" → dấu "\*" sau tên | Fiori `sap.m.VariantManagement` (lô 0b) |
| 2026-11-11 | `pageSize` của chế độ xem là số dòng mỗi trang người dùng chọn → **bị bỏ qua** (không áp, không ghi); ngưỡng tải thêm cố định 20; hợp đồng BE giữ | Q1; người dùng trả lời sau cùng "bỏ chức năng chọn số dòng mỗi trang, theo Fiori" — ADR-0141 quyết định 40 |
| 2026-11-11 | Bảng *Độ lệch so với NXT* → bảng *Ngoại lệ so với Fiori* | Thứ bậc Fiori → NXT (ADR-0139, ADR-0140) |
| 2026-11-12 | `pageSize` "còn trong kiểu tới khi FE gỡ ở lô 2" → kiểu sinh giữ trường của NXT, phần nối của CoreAndSkill không đặt, không áp, không ghi; tài liệu cũ bỏ khoá khi nạp | Mã lô 2 đọc 2026-11-12: kiểu là tệp sinh nên không gỡ được trường mà không có ngoại lệ mã, còn hành vi "bỏ" đã đủ ở phần nối. Phiên chính chốt theo uỷ quyền 2026-11-12 |
| 2026-11-13 | `pageSize` bị bỏ qua (không áp, không ghi), ngưỡng tải thêm cố định 20 → **mang lại**: lưu và áp, ba cỡ `20`, `50`, `100`, mặc định `20`. Dấu "\*" khi đã sửa → chữ "Đã sửa" (mã hôm nay). Dòng *Nguồn gốc*, *Mốc Fiori* → *Mốc nguồn* | [ADR-0145](../../adr/0145-mot-datagrid-phan-trang-so-phia-may-chu-toolbar-cau-hinh-khai-bao-chon-theo-id-qua-trang-thay-table-data-table-va-tai-them.md) quyết định 5 thay ADR-0141 quyết định 40; Fiori hết là nguồn ([ADR-0143](../../adr/0143-nguon-hinh-thuc-ios-don-gian-tu-dung-tren-token-va-cdk-bo-fiori-nxt-ha-co-tep-sinh-go-cong-cu-chep-mat-do-gon-menu-thu-hep.md)) |
| 2026-11-13 | Tên chế độ xem dài "không cắt trên nút", xuống dòng → cắt bằng dấu ba chấm một dòng kèm chú giải | Người dùng chốt; hàng không đổi chiều cao ([`../DESIGN.md`](../DESIGN.md) §9.1) |
| 2026-11-16 | Câu đếm bản ghi cạnh nút ("29 chức danh"), input `count`, `itemLabel`, khoá `banGhi` → **bỏ**; phần nối màn mang `pageSize` thay "chưa mang"; dòng *Mốc nguồn* "tự dựng" → HIG, suy diễn từ `pop-up-buttons`, `menus`; bảng ngoại lệ một hàng `nghiep-vu` (đo khác bản xem trước) → gỡ, ghi một điểm HIG chưa có hàng | Người dùng chốt 2026-11-16 (không câu đếm); [ADR-0152](../../adr/0152-mo-luot-chuyen-man-ba-danh-sach-sang-datagrid-phan-trang-so-toolbar-chi-hanh-dong-co-be-go-data-table-roi-table-cuoi-luot.md) quyết định 4; ADR-0153 quyết định 11, 12 |
