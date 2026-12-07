---
kind: luat
scope: core
verified: chua-doi-chieu
---

# Pagination

🚧 **ĐÃ CHỐT — ĐANG THI CÔNG.** Mã đã về (đọc 2026-11-16, lô lưới của đợt đổi giao diện). Spec viết đè ngày 2026-11-13 theo [ADR-0145](../../adr/0145-mot-datagrid-phan-trang-so-phia-may-chu-toolbar-cau-hinh-khai-bao-chon-theo-id-qua-trang-thay-table-data-table-va-tai-them.md) quyết định 3, 4, 15 và [ADR-0149](../../adr/0149-dot-nay-chi-component-dung-chung-datagrid-moi-chua-go-table-data-table-be-hang-loat-va-xuat-theo-id-tam-hoan-bo-cuc-prototype-da-duyet.md) quyết định 2, 6. Nhãn giữ `🚧` vì chưa ai mở tệp này ra đối chiếu trọn từng mục với mã; bảng dưới khai phần đã neo. Spec cũ cùng tên đã rút ngày 2026-11-12 khi màn Core chuyển sang *tải thêm*; ADR-0145 trả lại phân trang số nên spec sống lại, viết theo khuôn mới — không kế thừa hình dạng cũ. URL mang `page`, `pageSize` do lượt chuyển màn viết mã ([ADR-0152](../../adr/0152-mo-luot-chuyen-man-ba-danh-sach-sang-datagrid-phan-trang-so-toolbar-chi-hanh-dong-co-be-go-data-table-roi-table-cuoi-luot.md) quyết định 4); store đã có chuỗi `setPage` — bảng dưới. **Bộ Pastel (2026-11-23, [ADR-0170](../../adr/0170-nhanh-du-an-thay-navy-dong-bang-bo-pastel-hai-che-do-nen-chu-trang-6e4efb-nen-trang-co-trang-tri-thanh-ben-chuyen-sac-vien-thuoc-component-giu-api.md) quyết định 3, 5; chỉ trên nhánh dự án):** nút trang là **viên thuốc**; trang hiện hành nền `--core-color-bg-primary` — theme sáng là nền mang chữ trắng `--core-color-pastel-primary-strong`. Thanh không có nền riêng: trong khung `DataGrid` nó nằm trên nền đặc của khung. Đã vào mã (đọc 2026-11-23), kể cả mọi nút số cùng bề rộng theo số chữ số của tổng số trang — hai hàng nút số trang và *Bộ Pastel* của bảng dưới.

| Mục trong spec | Có thật hôm nay (đường dẫn dưới `src/FE/src/app/shared/components/pagination/`) | Còn nợ |
| --- | --- | --- |
| Selector, model, output | `pagination.component.ts`, chuỗi `selector: 'core-pagination'`, chuỗi `readonly pageStateChange = output<CorePageState>();` | — |
| Hàm thuần, cỡ trang | `page-items.ts`, chuỗi `export function pageItems(`, chuỗi `export const CORE_PAGE_SIZES = [20, 50, 100] as const;` | — |
| `<nav>`, trang hiện hành, nút biên, ô *Tới trang* | `pagination.component.html`, chuỗi `[attr.aria-current]="o.page === current() ? 'page' : null"`, chuỗi `[attr.aria-disabled]="atStart() \|\| null"`, chuỗi `data-key="jump"` | — |
| Gộp theo vùng chứa | `pagination.component.scss`, chuỗi `@container (max-width: 820px)`, chuỗi `@container (max-width: 520px)` | — |
| Token tầng component | `_token.scss`, chuỗi `$item-size: var(--core-pagination-item-size, var(--core-size-control-sm));`, chuỗi `$item-radius: var(--core-pagination-item-radius, var(--core-radius-pill));` — không còn `--core-pagination-item-width` (đọc mã 2026-11-23); ô *Tới trang* có bề rộng riêng: chuỗi `$jump-width: var(--core-pagination-jump-width, 2.75rem);` và `pagination.component.scss`, chuỗi `inline-size: tp.$jump-width;`; hàng `pagination-jump-width` ở `../DESIGN.md` §12.4 | `Cần chốt` 1: xem bằng mắt với số trang nhiều chữ số. Hàng `pagination-item-width` ở `../DESIGN.md` §12.4 hết nơi đọc — `design-expert` gỡ |
| Nút số trang cùng một bề rộng theo số chữ số của tổng số trang — tròn 28 dưới 100 trang, viên thuốc từ 100 trang (người dùng chốt 2026-11-23, thay lời chốt 2026-11-17 ở `Cần chốt` 4) | Đọc mã 2026-11-23 (sau lời chốt này): `pagination.component.scss`, khối `.day {` mang chuỗi `calc(var(--so-chu-so, 1) * 1ch + 2 * var(--core-space-inset-xs))` trong `grid-auto-columns: max(`; khối `.nut {` mang `border-radius: tp.$item-radius;`. Ca e2e `src/FE/e2e/man/10-nguoi-dung.spec.ts`: `phân trang: nút số trang dưới 100 trang tròn, rộng bằng cao; ô Tới trang chứa số bốn chữ số` và nhóm `người dùng — phân trang — bề rộng nút số theo số chữ số của tổng số trang` (99 trang tròn; 100 trang viên thuốc, lật trang không đổi bề rộng) — xanh 2026-11-23 | Chưa xem bằng mắt (`Cần chốt` 1) |
| Harness | `pagination.harness.ts`, chuỗi `export class PaginationHarness` | — |
| Khoá dịch | `src/FE/public/i18n/vi.json`, chuỗi `"khoangTrong"` | Câu chưa ai duyệt riêng — `Cần chốt` 3 |
| Ca kiểm | `pagination.component.spec.ts`, chuỗi `'từ tám trang: đúng bảy ô, trang hiện hành aria-current="page"'` | — |
| URL mang `page`, `pageSize` (ADR-0152 quyết định 4) | `src/FE/src/app/core/list/list-state.store.ts`, chuỗi `setPage(page: number): void {`, chuỗi `pageSize: CO_TRANG_MAC_DINH,` — `ListStateStore` giữ trang và cỡ trang (đọc mã 2026-11-16, chưa đối chiếu hành vi) | Đối chiếu với màn 10, 11, 20 — `test-engineer` |
| Mũi tên ô chọn cỡ trang (bảng dịch hàng 72) | `pagination.component.scss`, chuỗi `appearance: none;` ở khối `.chon {`, chuỗi `.chon-mui {`; `pagination.component.html`, chuỗi `<core-icon class="chon-mui" name="slim-arrow-down" />` — icon của Core cỡ `--core-size-icon-sm` cách mép phải `--core-space-inset-md`, `pointer-events: none`, đệm phải của ô chừa chỗ cho icon; ca `pagination.component.spec.ts`, chuỗi `ô chọn cỡ trang: không mũi tên gốc` | — |
| Bộ Pastel — nút trang viên thuốc (mục *Trạng thái*, dòng `default`) | **Có** (đọc mã 2026-11-23): `pagination.component.scss`, khối `.nut {` mang `border-radius: tp.$item-radius;` (`--core-pagination-item-radius` → `--core-radius-pill`); ô chọn cỡ trang, ô *Tới trang* giữ chuỗi `border-radius: var(--core-radius-control);` | Chưa chạy test; giá trị `--core-color-bg-primary` theo CSS sinh — `frontend-expert`, `test-engineer` |
| Chuyển động (🚧 đã chốt 2026-11-26, đang thi công — [ADR-0173](../../adr/0173-nhanh-du-an-chuyen-dong-muc-ro-tran-350-ms-chieu-ra-theo-duong-dong-cua-cdk-chuyen-trang-view-transitions-goc-do-tren-gpu-vuot-ngan-sach-thi-giam-dung-cho.md), chỉ trên nhánh dự án) | Chỉ chuyển tiếp lúc nhấn, rê đổi nền tức thì: `pagination/pagination.component.scss`, chuỗi `transition-property: transform, opacity;` (đọc mã 2026-11-26) | Rê đổi nền, chữ theo hàng *Nút trang* của [`../DESIGN.md`](../DESIGN.md) §7; `--core-motion-scale-pressed` đổi giá trị ở bảng token — `frontend-expert` |

**Nền:** tự dựng, HTML thuần — `<nav>`, `<button>`, `<select>` gốc; không CDK, vì không hành vi khó nào. Dãy số trang là một **hàm thuần** `pageItems(page, count)` đứng cạnh component, kiểm bằng unit test.

**Mốc nguồn:** HIG không có trang tương ứng — suy diễn từ `page-controls` (không hỗ trợ macOS, nên chỉ để tham khảo), `pop-up-buttons` cho ô chọn cỡ trang, `layout` (đọc 2026-11-16); giá trị: bản xem trước đã duyệt 2026-11-13, khối "Pagination core-pagination"; bộ Pastel: bản xem trước đã duyệt 2026-11-23, mục "Phong cách Pastel" (ADR-0170); token: `--core-pagination-*`.

---

## Mục đích

Cho người dùng đi giữa các trang số của một danh sách phía máy chủ, biết đang xem bản ghi nào trên tổng số và chọn cỡ trang.

## Khi nào dùng / khi nào KHÔNG dùng

| Dùng | Không dùng |
| --- | --- |
| Đáy khung [`DataGrid.md`](./DataGrid.md) — `DataGrid` ghép nó | 🛑 Luồng liên tục, nhật ký → không có tải thêm hay cuộn vô hạn ở Core |
| Danh sách khác phân trang phía máy chủ, có `totalCount` biết trước | 🛑 Không biết tổng số bản ghi → component cần `totalCount`; dùng cặp nút trang trước/sau riêng |
| | 🛑 Chuyển giữa các phần nội dung → [`Tabs.md`](./Tabs.md) |
| | 🛑 Bảng đã có `DataGrid` → không đặt thêm một dải thứ hai: hai nguồn cho một chỉ số trang |

## Biến thể

Một biến thể.

## Kích thước

Một cỡ. Thanh cao tối thiểu `--core-pagination-height` (§12.4); nút cao `--core-pagination-item-size` ← `--core-size-control-sm`; mọi nút số trang **cùng một bề rộng, tính theo số chữ số của tổng số trang** (người dùng chốt 2026-11-23, thay lời chốt 2026-11-17 *rộng bằng cỡ control mặc định*): dưới 100 trang mọi nút **tròn**, bề rộng bằng chiều cao `--core-pagination-item-size`; từ 100 trang trở lên mọi nút cùng giãn thành **viên thuốc** đủ chứa số có nhiều chữ số nhất — số chữ số của tổng số trang — cộng đệm ngang `--core-space-inset-xs` mỗi bên. Không nút nào giãn riêng theo số của chính nó: đổi trang không làm thanh xô ([`../DESIGN.md`](../DESIGN.md) §9.1, luật 4). Bề rộng chỉ đổi khi tổng số trang đổi số chữ số — sau lọc, tìm, đổi cỡ trang —, là thay nội dung, không phải tương tác lật trang. Ô *Tới trang* rộng cố định `--core-pagination-jump-width` (§12.4), riêng; `Cần chốt` 1. Số dùng chữ số đều bề rộng (`tabular-nums`).

Cỡ trang chọn trong `20`, `50`, `100`; mặc định `20`; tối đa `100` — trần đo ở ADR-0146 (ADR-0145 quyết định 3). Hằng của component, không phải input.

**Ô chọn cỡ trang** (hàng 72 của bảng dịch; `pop-up-buttons`): vẫn là `<select>` gốc, nhưng không dùng mũi tên của trình duyệt (`appearance: none`). Ô hiện giá trị đang chọn — cỡ trang hiện hành, mặc định `20` — và một mũi tên `slim-arrow-down` (Lucide `chevron-down`) cỡ `--core-size-icon-sm` ở cuối ô, `pointer-events: none`, đệm cuối đủ rộng để chữ không đè lên mũi tên. Đó là **hình mũi tên chung** của mọi ô chọn — `FormField`, `Combobox`, `DatePicker` ([`FormField.md`](./FormField.md) mục *Biến thể*, hàng *Chọn từ danh sách*) — nên một màn không có hai kiểu mũi tên. Ô giữ nhãn thật "Số dòng mỗi trang" (mục *Accessibility*) — hàng 72 đòi ô chọn có nhãn.

## Trạng thái

| Trạng thái | Xử lý | Áp dụng |
| --- | --- | --- |
| `default` | Dòng *a–b / N* chữ `--core-color-text-default`, kiểu `--core-typography-body-sm-*`; nút nền `--core-color-bg-subtle`, chữ `--core-color-text-default`, kiểu `--core-typography-label-sm-*`, bo `--core-pagination-item-radius` → `--core-radius-pill` (bộ Pastel, cả hai theme — nút số trang tròn dưới 100 trang, từ 100 trang mọi nút cùng thành viên thuốc; trước đó `--core-radius-control`). Ô chọn cỡ trang, ô *Tới trang* giữ `--core-radius-control` như ô nhập. Trang hiện hành: nền `--core-color-bg-primary` (theme sáng: nền mang chữ trắng), chữ `--core-color-text-on-primary`, đậm, `aria-current="page"`. Thanh không vẽ nền: trong khung `DataGrid` nền đặc của khung nằm sau nó ([`DataGrid.md`](./DataGrid.md)) | Có |
| `hover` | Trong `@media (hover: hover)`: nền `--core-color-bg-subtle-hover`, chữ, viền chuyển tiếp theo hàng *Nút trang* của [`../DESIGN.md`](../DESIGN.md) §7 — không nổi, không bóng (người dùng chốt 2026-11-26, *Cần chốt* 8; 🚧 mã hôm nay tức thì) | Có |
| `focus-visible` | Nút và `<select>`: vòng `--core-focus-ring-width` màu `--core-focus-ring-color` chỉ khi bàn phím; ô *Tới trang*: viền focus và quầng `--core-focus-halo-width` như ô nhập ([`FormField.md`](./FormField.md)) | Có |
| `active` | `scale` `--core-motion-scale-pressed` và `opacity` `--core-opacity-pressed` trong `--core-motion-duration-fast` — token dùng chung với `Button`, lún cùng mức nút thường (người dùng chốt 2026-11-26, *Cần chốt* 8) | Có |
| `disabled` | Ở trang đầu thì *Trang đầu* và *Trước*, ở trang cuối thì *Sau* và *Trang cuối* mang `aria-disabled="true"`, **không** `disabled` gốc — nút đang giữ focus mà bị `disabled` thì focus rơi về `<body>`. Cú bấm bị bỏ qua; mờ `--core-opacity-disabled`. Không **ẩn** nút — thanh sẽ đổi bề rộng. Input `disabled`: như `busy` nhưng không `aria-busy` | Có |
| `loading` | Input `busy`: mọi nút `aria-disabled="true"`, `<select>` bỏ qua thay đổi và trả về `pageSize`, `<nav>` mang `aria-busy="true"`. **Chỉ số trang giữ nguyên trang cũ** tới khi dữ liệu mới về. Khoá không làm focus rơi | Có |
| `error` | Không áp dụng. Tải trang hỏng thì lỗi hiện ở thân lưới; thanh quay về trạng thái nghỉ ở trang cũ | — |
| `empty` | `totalCount = 0`: thanh **giữ khung** và chiều cao, mọi nút `aria-disabled`, dòng `chung.phanTrang.khoangTrong` — không ẩn thanh, để lưới không dời | Có |

Dãy số: danh sách ≤ 7 trang hiện đủ; từ 8 trang trở lên luôn **đúng bảy ô** (trang đầu, trang cuối, trang hiện hành cùng hai trang kề, khoảng lược `…`), nên cụm không đổi bề rộng khi lật trang — mọi nút số cùng bề rộng theo số chữ số của tổng số trang (mục *Kích thước*); khoảng lược không bao giờ che đúng một trang. `…` là chữ trang trí, `aria-hidden="true"`.

## Token dùng

| Nhóm | Token |
| --- | --- |
| Tầng component | `--core-pagination-height` (§12.4), `-item-size` ← `--core-size-control-sm` (chiều cao, và bề rộng của nút số trang khi dưới 100 trang), `-gap` ← `--core-space-gap-sm`, `-current-bg` ← `--core-color-bg-primary`, `-current-text` ← `--core-color-text-on-primary`, `-item-radius` ← `--core-radius-pill` (token mới, bộ Pastel). Đệm ngang nút số trang đọc thẳng `--core-space-inset-xs`. Không còn `-item-width` |
| Màu | `--core-color-bg-subtle`, `--core-color-bg-subtle-hover`, `--core-color-text-default`, `--core-color-border-default` |
| Chữ | `--core-typography-body-sm-*`, `--core-typography-label-sm-*` |
| Hình khối, icon | `--core-radius-control` (ô chọn cỡ trang, ô *Tới trang*), `--core-border-width-default`, `--core-size-icon-sm` |
| Chuyển động, focus | `--core-motion-scale-pressed`, `--core-opacity-pressed`, `--core-opacity-disabled`, `--core-motion-duration-fast`, `--core-focus-ring-width`, `--core-focus-ring-color`; rê: `--core-motion-duration-button-hover`, `--core-motion-ease-standard` ([`../DESIGN.md`](../DESIGN.md) §12.3) |

Icon ([`../Icons.md`](../Icons.md) §5.1): `close-command-field`, `open-command-field` (Trang đầu, Trang cuối), `slim-arrow-left`, `slim-arrow-right`, `slim-arrow-down` (mũi tên ô chọn cỡ trang).

## Responsive

Theo **truy vấn vùng chứa** — hằng của component ([`../DESIGN.md`](../DESIGN.md) §6.3), không phải token.

| Bề rộng vùng chứa | Hành vi |
| --- | --- |
| > 820px | Một hàng: dòng *a–b / N* bên trái; cụm bên phải — cỡ trang, *Trang đầu*, *Trước*, dãy số, *Sau*, *Trang cuối*, ô *Tới trang* |
| ≤ 820px | *Trang đầu*, *Trang cuối*, dãy số, ô *Tới trang* ẩn; còn *Trước*, *Sau* và chữ "Trang X" (`chung.phanTrang.trangSo`) |
| ≤ 520px | Ô chọn cỡ trang ẩn; nhãn chữ của *Trước*, *Sau* ẩn thị giác, còn trong cây accessibility |

## Accessibility

| Khoản | Yêu cầu |
| --- | --- |
| Thẻ | `<nav>` với `aria-label` — `label` hoặc `chung.phanTrang.nhan`; từng nút là `<button type="button">` |
| Trang hiện hành | `aria-current="page"`; không dùng `aria-selected` |
| Nhãn nút | *Trang đầu*, *Trang cuối* chỉ có icon: `aria-label` `chung.phanTrang.trangDau`, `.trangCuoi`. *Trước*, *Sau*: chữ nhìn thấy cũng là tên đọc lên (SC 2.5.3), không `aria-label` khác chữ. Nút số: `aria-label` "Trang {{trang}}". Icon trong nút là trang trí |
| Ô chọn cỡ trang | `<select>` có `<label>` thật "Số dòng mỗi trang"; nhìn thấy khi đủ chỗ |
| Ô *Tới trang* | `<input type="number">` có `<label>` thật "Tới trang"; `Enter` đi tới trang đó, kẹp trong 1…số trang; mất focus thì xoá chữ, gợi ý là trang hiện hành |
| Dòng *a–b / N* | Chữ, **không** `aria-live`: vùng đọc to kết quả là của `DataGrid` ([`DataGrid.md`](./DataGrid.md) mục *Accessibility*) |
| Focus | Sau khi đổi trang focus **ở lại nút vừa bấm** — nút số trang theo dõi theo **số trang**, nên đúng nút dù dãy dịch chỗ. Nút vừa thành `aria-disabled` vẫn giữ focus |
| Bàn phím | `Tab` đi: cỡ trang → *Trang đầu* → *Trước* → nút số → *Sau* → *Trang cuối* → *Tới trang*; nút `aria-disabled` vẫn nhận focus; `Enter`, `Space` kích hoạt; không bắt phím mũi tên — thuộc về bảng |
| Vùng bấm | ≥ 24×24px (WCAG 2.2 SC 2.5.8) |
| Chữ | Mọi chuỗi qua i18n — bảng khoá dưới; chuỗi có tham số không ghép bằng nối chuỗi |

## API

| # | Mục | Có / không áp dụng | Tên input, output, slot, khoá dịch, token hoặc lý do |
| --- | --- | --- | --- |
| 1 | Bốn quy ước | Có | `input()` dạng hàm; `input.required` cho `totalCount`; tên trung tính nghiệp vụ; không `ViewChild` |
| 2 | Điểm mở rộng | Không áp dụng | Thanh có cấu trúc cố định, không phần nào do nơi dùng quyết |
| 3 | `ControlValueAccessor` | Không áp dụng | Không phải control biểu mẫu; trạng thái đi `model()` |
| 4 | `input()`, `model()`, `output()` | Có | `model`: `page`, `pageSize`; `output`: `pageStateChange`; còn lại `input()` |
| 5 | Chuỗi ghi đè qua khoá dịch | Có | Nhóm `chung.phanTrang.*` — bảng dưới |
| 6 | Token tầng component | Có | `--core-pagination-*` |
| 7 | Harness | Có | `PaginationHarness` — dưới |
| 8 | API công khai ổn định | Có | Đổi tên input, output, khoá dịch, chữ ký `pageItems` là thay đổi phá vỡ: mục *Dự án phải làm gì* ở `CHANGELOG.md` |

| Tên | Chiều | Kiểu | Mặc định | Ghi chú |
| --- | --- | --- | --- | --- |
| `totalCount` | `input.required` | `number` | — | Tổng bản ghi **sau lọc**. Số trang FE tự tính, không có `totalPages` |
| `page` | `model` | `number` | `1` | Đếm từ 1 |
| `pageSize` | `model` | `20 \| 50 \| 100` | `20` | Giá trị ngoài ba cỡ: nơi giữ nguồn (URL, chế độ xem) đưa về `20` trước — ADR-0145 quyết định 5 |
| `label` | `input` | `string \| null` | `null` | Tên vùng `nav`; `null` thì khoá `chung.phanTrang.nhan` |
| `busy` | `input` | `boolean` | `false` | Khoá cả thanh, `aria-busy`, giữ chỉ số trang |
| `disabled` | `input` | `boolean` | `false` | Như `busy`, không `aria-busy` |
| `pageStateChange` | `output` | `{ page: number; pageSize: number }` | — | **Một** sự kiện gộp mỗi thao tác. Đổi cỡ trang phát cùng `page = 1`. Không phát khi bấm lại trang đang đứng, hay khi `busy`, `disabled` |

`page` và `pageSize` là `model()` nên Angular sinh thêm `pageChange` và `pageSizeChange`; đổi cỡ trang làm cả hai đổi, nghe cả hai sẽ gọi máy chủ hai lần. 🛑 **Chủ danh sách nghe `pageStateChange`.** Đổi cỡ trang về trang 1 để không rơi vào trang vượt tổng (ADR-0145 quyết định 4). Component **dumb**: không gọi API, không đọc hay ghi URL, không tự lùi trang khi `totalCount` giảm — việc đó thuộc `ListStateStore` (ADR-0145 quyết định 4).

Hàm thuần `pageItems(page, count)` trả mảng `number | '…'`; số trong dòng *a–b / N* định dạng theo locale của ứng dụng.

### Khoá i18n

| Khoá | Câu | Dùng ở |
| --- | --- | --- |
| `chung.phanTrang.khoang` | {{tu}}–{{den}} / {{tong}} | Dòng *a–b / N* — khoá đã có, **câu đổi** theo ADR-0145 quyết định 3 |
| `chung.phanTrang.khoangTrong` | 0 / 0 | Khi `totalCount = 0` |
| `chung.phanTrang.nhan` | Phân trang | Tên mặc định của `nav` |
| `chung.phanTrang.truoc` · `.sau` | Trước · Sau | Chữ nút, đồng thời tên đọc lên |
| `chung.phanTrang.trangSo` | Trang {{trang}} | `aria-label` nút số; chữ "Trang X" ở vùng chứa hẹp |
| `chung.phanTrang.soDongMoiTrang` | Số dòng mỗi trang | Nhãn của `<select>` |
| `chung.phanTrang.trangDau` · `.trangCuoi` | Trang đầu · Trang cuối | `aria-label` hai nút đầu, cuối |
| `chung.phanTrang.toiTrang` | Tới trang | Nhãn ô *Tới trang* |

### Harness

| Lớp | `hostSelector` | Thành viên |
| --- | --- | --- |
| `PaginationHarness` | `core-pagination` | `getLabel()`, `getSummary()`, `getCurrentPage()`, `getPageSize()`, `getPageItems()` (kể cả `…`), `isPreviousDisabled()`, `isNextDisabled()`, `isBusy()`, `goToPage(n)`, `first()`, `last()`, `previous()`, `next()`, `jumpTo(n)`, `setPageSize(n)`, `isFocused()` |

`goToPage`, `first`, `last`, `previous`, `next`, `jumpTo`, `setPageSize` không làm gì khi `busy` hay `disabled` — đúng như người dùng; `isPreviousDisabled()` đọc `aria-disabled`.

## Ngoại lệ so với nguồn hình thức

Không có hàng đã chốt. Chuẩn đo là bảng dịch ([`../DESIGN.md`](../DESIGN.md) §1.2) cho `pop-up-buttons` và `layout`; `page-controls` là dải chấm cho danh sách trang tuần tự, **không hỗ trợ macOS**, nên không là chuẩn (ADR-0153 quyết định 3) — thanh số trang là suy diễn của CoreAndSkill.

- **Theo bảng dịch, không lặp ở đây:** ô chọn cỡ trang hiện giá trị đang chọn cùng mũi tên chung, có mặc định, có nhãn (hàng 72); bố cục gộp theo truy vấn vùng chứa (hàng 17, LW6).
- **Đã có hàng `luật web`, không lặp:** thanh phân trang ở đáy khung lưới, trong khi `layout` — macOS khuyên tránh control ở đáy cửa sổ (hàng 21, LW13; người dùng giữ 2026-11-16).
- **Điểm va chưa chốt, chờ người dùng:** ở bề rộng hẹp nhất thanh bỏ ô chọn cỡ trang, trong khi `layout` khuyên giữ chức năng khi khung đổi cỡ ([`../DESIGN.md`](../DESIGN.md) §10 câu 7) — `Cần chốt` 5.
- **Bốn hàng cũ đã gỡ** vì chúng đo khác bản xem trước, không đo khác HIG, và HIG không nói gì về chúng: cỡ trang `20`, `50`, `100` (`hieu-nang`), nút biên dùng `aria-disabled` (`tro-nang`), dòng *a–b / N* không `aria-live` (`tro-nang`), đổi cỡ trang về trang 1 (`nghiep-vu`). Nội dung giữ nguyên ở mục *Kích thước*, *Trạng thái* dòng `disabled`, *Accessibility* dòng *Dòng a–b / N*, và *API* dòng `pageStateChange`.

## Ổn định bố cục, hiệu năng

| Trạng thái | Dời bố cục? | Vì sao |
| --- | --- | --- |
| Đổi trang, số nút trang đổi | Không | Thanh cao cố định; mọi nút số cùng một bề rộng theo số chữ số của tổng số trang ([`../DESIGN.md`](../DESIGN.md) §9.1, luật 4); dãy luôn đúng bảy ô từ tám trang |
| Tổng số trang đổi số chữ số (sau lọc, tìm, đổi cỡ trang: 99 → 100 trang hay ngược lại) | Bề rộng nút số đổi một lần, mọi nút cùng lúc | Thay nội dung, không phải tương tác lật trang; lúc đó lưới cũng đã thay dòng |
| `busy`, `disabled`, nút biên | Không | Nút giữ chỗ, chỉ mờ; không ẩn |
| `totalCount = 0` | Không | Thanh giữ khung |
| Hẹp vùng chứa | Chiều cao không đổi | Ẩn nút theo truy vấn vùng chứa, không xuống hàng |

Hiệu năng: tối đa 100 dòng mỗi trang nên thanh chỉ thêm vài chục phần tử DOM vào ngân sách của `DataGrid`. Luật CSS ADR-0146: không `backdrop-filter`; chuyển động chỉ `transform`, `opacity` và màu nền, chữ, viền của nút khi rê (§7, ADR-0173); không nút nào đổi cỡ khi rê.

## Do / Don't

- ✅ Phát `pageStateChange` kèm `page = 1` khi đổi cỡ trang.
- ✅ `aria-current="page"` cho trang hiện hành; `aria-disabled` cho nút biên.
- ✅ Giữ nguyên chỉ số trang trong lúc `busy`.
- ❌ Không gọi API, không đọc hay ghi URL trong component.
- ❌ Không ẩn nút điều hướng ở trang đầu, cuối; không ẩn thanh khi `totalCount = 0`.
- ❌ Không tự lùi trang khi `totalCount` giảm.
- ❌ Không `aria-live` trên dòng *a–b / N*.
- ❌ Không nghe cả `pageChange` lẫn `pageSizeChange` để gọi máy chủ; không cỡ trang trên 100.

## Cần chốt

| # | Câu hỏi | Ai trả lời được |
| --- | --- | --- |
| 1 | Ô *Tới trang*: bản xem trước rộng cố định, chưa có token bề rộng; khuyến nghị cũ dùng chung `--core-pagination-item-width`; từ 2026-11-17 token đó hẹp lại bằng `--core-size-control-md` (`Cần chốt` 4) nên mã đã tách `--core-pagination-jump-width` (§12.4); `--core-pagination-item-width` đã gỡ hẳn 2026-11-23 (`Cần chốt` 7). Cần xem bằng mắt với số trang ba, bốn chữ số | Người dùng |
| 2 | `Pagination` đứng riêng ngoài `DataGrid`: kết quả đọc to ở đâu, khi dải không mang `aria-live`? Chưa màn nào dùng đứng riêng | Người dùng, khi có màn đầu tiên |
| 3 | Câu chữ ở bảng khoá lấy từ bản xem trước đã duyệt; chưa ai duyệt riêng từng câu | Người dùng |
| 4 | **Thay bởi `Cần chốt` 7 (người dùng 2026-11-23).** Lời chốt 2026-11-17: nút số trang rộng bằng `--core-size-control-md` — `--core-pagination-item-width` thành bí danh của nó ở bảng token, mã theo (bảng đầu tệp) | Đã trả lời |
| 5 | Ở bề rộng hẹp nhất thanh bỏ ô chọn cỡ trang (mục *Responsive*); `layout` khuyên giữ chức năng khi khung đổi cỡ. Đề xuất ở [`../DESIGN.md`](../DESIGN.md) §10 câu 7: giữ — ô chọn hiện lại khi khung rộng ra; giữ thì thành một hàng `luật web` ở bảng dịch | Người dùng |
| 6 | Lần tải đầu (chưa biết `totalCount`) dòng *a–b / N* hiện "0 / 0" — giống hệt ca rỗng thật. Đề xuất: lần tải đầu giữ chỗ dòng đó trống cùng chiều cao, chỉ hiện "0 / 0" khi máy chủ trả rỗng | Người dùng |
| 7 | **Đã chốt (người dùng 2026-11-23):** mọi nút số trang cùng một bề rộng theo số chữ số của tổng số trang — tròn 28 (`--core-pagination-item-size`) dưới 100 trang, từ 100 trang mọi nút cùng thành viên thuốc đủ chứa số dài nhất; không nút nào giãn riêng; bỏ bề rộng cố định `--core-pagination-item-width` — mục *Kích thước* | Đã trả lời |
| 8 | **Đã trả lời 2026-11-26 (người dùng):** nút số trang dưới mức Rõ ([ADR-0173](../../adr/0173-nhanh-du-an-chuyen-dong-muc-ro-tran-350-ms-chieu-ra-theo-duong-dong-cua-cdk-chuyen-trang-view-transitions-goc-do-tren-gpu-vuot-ngan-sach-thi-giam-dung-cho.md)) **không** nổi lên, không bóng, chỉ đổi màu; nhấn lún cùng mức với nút thường, dùng chung `--core-motion-scale-pressed` | Đã trả lời |

## Lịch sử quyết định

| Ngày | Giá trị cũ → giá trị mới | Vì sao |
| --- | --- | --- |
| 2026-11-17 | `--core-pagination-item-width` mang giá trị riêng ở §12.4 → bí danh `--core-size-control-md` | Người dùng chốt `Cần chốt` 4 sau lượt kiểm HIG-web 2026-11-16: bản xem trước vẽ nút hẹp hơn token, nay một cỡ theo control |
| 2026-11-17 | Focus ô *Tới trang*: viền cộng vòng đặc → viền cộng quầng nhạt mỏng như ô nhập; vòng nút, select 3px → 2px, chỉ khi bàn phím | Người dùng chốt 2026-11-17 (`DESIGN.md` §11) |
| 2026-11-23 | Nút trang bo `--core-radius-control` → viên thuốc qua token mới `--core-pagination-item-radius` ← `--core-radius-pill`; ô chọn cỡ trang, ô *Tới trang* giữ `--core-radius-control` (giá trị 12 từ cùng ngày). Trang hiện hành giữ token `--core-color-bg-primary`, giá trị đổi ở bảng token (theme sáng `--core-color-pastel-primary-strong` mang chữ trắng). Bề rộng nút số trang giữ `--core-size-control-md` (chốt 2026-11-17) nên nút là viên thuốc ngắn, khác vòng tròn 28px của bản xem trước — *Cần chốt* 7. Chỉ trên nhánh dự án | Người dùng duyệt bản xem trước Pastel 2026-11-23: phân trang dạng viên thuốc, trang hiện tại là nền mang chữ trắng `--core-color-pastel-primary-strong` ([ADR-0170](../../adr/0170-nhanh-du-an-thay-navy-dong-bang-bo-pastel-hai-che-do-nen-chu-trang-6e4efb-nen-trang-co-trang-tri-thanh-ben-chuyen-sac-vien-thuoc-component-giu-api.md) quyết định 3, 5) |
| 2026-11-23 (lượt chốt sau) | Nút số trang rộng cố định `--core-pagination-item-width` ← `--core-size-control-md`, bo viên thuốc nên thành viên thuốc ngắn → **tròn**: bề rộng tối thiểu bằng chiều cao `--core-pagination-item-size`, đệm ngang `--core-space-inset-xs`, từ ba chữ số tự giãn thành viên thuốc; gỡ `--core-pagination-item-width`. Bảng đầu tệp cập nhật theo mã đọc cùng ngày | Người dùng trả lời `Cần chốt` 7 ngày 2026-11-23 (thay lời chốt 2026-11-17 ở `Cần chốt` 4); nhóm B của `frontend-expert` đã thi công |
| 2026-11-23 (lời chốt cuối) | Nút số trang tròn, từng nút tự giãn thành viên thuốc theo số của chính nó → **mọi nút số cùng một bề rộng, tính theo số chữ số của tổng số trang**: tròn 28 dưới 100 trang, từ 100 trang mọi nút cùng thành viên thuốc đủ chứa số dài nhất. Đổi trang không làm thanh xô | Người dùng chốt 2026-11-23 theo luật bề rộng cố định ở chỗ hay đổi ([`../DESIGN.md`](../DESIGN.md) §9.1, luật 4); nhóm B của `frontend-expert` đang thi công |
| 2026-11-26 | Rê đổi nền tức thì → nền, chữ, viền chuyển tiếp theo hàng *Nút trang* của [`../DESIGN.md`](../DESIGN.md) §7, không nổi, không bóng; nhấn thu theo `--core-motion-scale-pressed` giờ trỏ `--core-scale-96` — người dùng chốt cùng ngày (*Cần chốt* 8) | Người dùng chọn mức Rõ trên bản xem trước chuyển động; ADR-0173 qđ 2; chỉ trên nhánh dự án |
