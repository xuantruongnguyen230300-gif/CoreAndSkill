---
kind: luat
scope: core
verified: chua-doi-chieu
---

# Skeleton

🚧 **ĐÃ CHỐT — ĐANG THI CÔNG.** Mã `Skeleton` đã về ngày 2026-11-10 — `core-skeleton` và hàm `coreDeferredLoading()` (tên cũ `deferredLoading()`), thay `SkeletonLoader` cũ ([ADR-0131](../../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) quyết định 10, pha 3): mã cũ đã xoá, nơi dùng đã chuyển. Spec `SkeletonLoader` đã rút ngày 2026-11-10 theo [`../COMPONENTS.md`](../COMPONENTS.md) §8. Chưa có người mở tệp này ra đối chiếu trọn với mã nên `verified:` giữ `chua-doi-chieu`. Nhãn còn `🚧` vì nợ ở cột *Còn nợ → sẽ thành*: `CHANGELOG.md` chưa ghi; `ValueHelp` chưa trì hoãn hàng giữ chỗ và `PageHeader` tự nhận `loading` từ cha (hàng *Luật thời gian*, đọc mã 2026-11-24).

**Phạm vi dùng** (người dùng chốt 2026-11-13): `core-skeleton` cho lần tải **đầu** của thẻ, bảng và lưới; trang chi tiết chưa quyết (*Cần chốt* 7). Tải lại và tải trang kế giữ dữ liệu cũ, thân mờ `--core-opacity-busy` kèm [`BusyIndicator.md`](./BusyIndicator.md) (chỉ còn vòng quay). Hai component giữ riêng. Luật chờ một giây (`deferredLoading`) giữ.

| Mục trong spec | Có thật hôm nay (đọc mã 2026-11-10) | Còn nợ → sẽ thành |
| --- | --- | --- |
| Lớp, selector, kiểu | `src/FE/src/app/shared/components/skeleton/skeleton.component.ts`, chuỗi `selector: 'core-skeleton'`, chuỗi `export type SkeletonWidth` | Không còn nợ |
| `aria-hidden` cố định, không focus | `skeleton.component.ts`, chuỗi `'aria-hidden': 'true'` | Không còn nợ |
| Luật thời gian | `src/FE/src/app/shared/components/skeleton/src/skeleton.ts`, chuỗi `export function coreDeferredLoading(`, chuỗi `options.delay ?? 1000`, chuỗi `options.minDuration ?? 500` (đọc mã 2026-11-24) | Hàm không còn nợ. Người dùng chốt 2026-11-11 (`Cần chốt` 1): mọi nơi dùng `core-skeleton` ngoài trang trưng bày bật skeleton qua `deferredLoading()` (hàm nay tên `coreDeferredLoading`). **Đối chiếu 2026-11-24 — nơi dùng `core-skeleton` ngoài trang trưng bày, đều theo:** `src/FE/src/app/platform/shell/shell.component.ts`, chuỗi `hienKhungChoMenu = coreDeferredLoading(` (`shell.component.html` bọc `<core-skeleton variant="text"` trong `@if (hienKhungChoMenu()) {`); `src/FE/src/app/shared/components/data-grid/data-grid.component.ts`, chuỗi `hienGiuCho = coreDeferredLoading(` (`data-grid.component.html` bọc `<core-skeleton />` trong `@if (hienGiuCho()) {`). **Khung giữ chỗ không vẽ bằng `core-skeleton` (`Cần chốt` 4):** `Card` theo — `src/FE/src/app/shared/components/card/src/card.ts`, chuỗi `showSkeleton = coreDeferredLoading(computed(() => this.state() === 'loading'));`; đầu trang theo ở bốn trang chi tiết có truyền `[loading]`, mỗi tệp chuỗi `quaNguongTai = coreDeferredLoading(` — `src/FE/src/app/platform/quan-tri/nguoi-dung/pages/chi-tiet/chi-tiet-nguoi-dung.page.ts`, `src/FE/src/app/platform/quan-tri/vai-tro/pages/chi-tiet/chi-tiet-vai-tro.page.ts`, `src/FE/src/app/platform/quan-tri/nhat-ky-hoat-dong/pages/chi-tiet/chi-tiet-nhat-ky.page.ts`, `src/FE/src/app/modules/trung-tam/classes/pages/class-detail/class-detail.page.ts` (`class-form.page.ts` cùng nhóm, chuỗi `quaNguongTai = coreDeferredLoading(this.store.loading);`, dùng cho lớp phủ bận chứ không cho đầu trang). Các trang còn lại không truyền `[loading]` cho `core-page-header`. **Chưa tuân (nợ, chưa sửa mã):** `ValueHelp` — `src/FE/src/app/shared/components/value-help/src/value-help.ts`, chuỗi `@if (loading() && !rows().length) {` đặt `<tbody coreTablePlaceholder` ngay theo `loading`, tệp không gọi `coreDeferredLoading`; chính `CoreTablePlaceholder` (`src/FE/src/app/shared/components/table/src/table.ts`, chuỗi `selector: 'tbody[coreTablePlaceholder]'`) không tự trì hoãn, nơi gắn nó phải trì hoãn. Nơi dùng hôm nay chỉ `ValueHelp` và trang trưng bày (`platform/trung-bay/components/mau-table-cau-kien`); `core-value-help` chưa có màn nghiệp vụ nào gắn (grep 2026-11-24 chỉ thấy `mau-value-help`). Còn lại: `PageHeader` nhận `loading` từ cha, không tự áp luật — `src/FE/src/app/shared/components/page-header/src/page-header.ts`, chuỗi `data-loading aria-busy="true"` |
| Giảm chuyển động | `src/FE/src/app/shared/components/skeleton/src/skeleton.scss`: không khối `prefers-reduced-motion` riêng, không mang `data-core-loop` (chuỗi đó chỉ ở dòng chú thích); khối toàn cục ở `src/FE/src/styles/styles.scss`, chuỗi `*:not([data-core-loop], [data-core-loop] *, [data-core-fade]),` (sửa neo 2026-11-26) | Không còn nợ |
| Style | `src/FE/src/app/shared/components/skeleton/src/skeleton.scss`, chuỗi `@layer core.components`; chỉ đọc `--core-skeleton-*` và token ngữ nghĩa; `src/FE/src/app/shared/components/skeleton/_token.scss`, chuỗi `$block-height: var(--core-skeleton-block-height,` | Không còn nợ |
| Nơi dùng | Đọc mã 2026-11-24: `src/FE/src/app/platform/shell/shell.component.html`, chuỗi `<core-skeleton variant="text"`; `src/FE/src/app/shared/components/data-grid/data-grid.component.html`, chuỗi `<core-skeleton /></td>`. `PageHeader` không còn dùng `core-skeleton`: `src/FE/src/app/shared/components/page-header/src/page-header.ts` vẽ thanh tiêu đề riêng, chuỗi `data-loading aria-busy="true"`. Hai thẻ con của trang chi tiết người dùng (`platform/quan-tri/nguoi-dung/components/the-thong-tin-nguoi-dung`, `the-vai-tro-nguoi-dung`) và hồ sơ (`ho-so.page.html`) không còn chuỗi `<core-skeleton`. `Card` tự vẽ thanh `core-card__skeleton` (`src/FE/src/app/shared/components/card/src/card.ts`, chuỗi `core-card__skeleton`), không dùng `core-skeleton` | Không còn nợ riêng ở hàng này — luật chờ của từng nơi dùng đọc ở hàng *Luật thời gian*; `PageHeader` chưa tự áp luật: nhận `loading` từ cha |
| Harness | Không áp dụng (checklist mục 7); spec nơi dùng kiểm bằng `core-skeleton` và `[data-variant]` | Không còn nợ |
| Test | `src/FE/src/app/shared/components/skeleton/src/skeleton.spec.ts`, chuỗi `describe('CoreSkeleton'`, chuỗi `describe('coreDeferredLoading'` (đọc mã 2026-11-24 chỉ tới tên khối `describe`, chưa mở từng ca) | Không còn nợ |
| Neo lưới giao diện | Có (đọc mã 2026-11-11) — `src/FE/e2e/man/10-nguoi-dung.spec.ts`, ca `chi tiết · đang tải`: chuỗi `chiBao: 'core-page-header core-skeleton'`; không còn chuỗi `skeleton-loader` dưới `src/FE/e2e` và `src/FE/src`. Chờ khung giữ chỗ dùng chung ở `src/FE/e2e/man/ca-trong-khung.ts`: hằng `export const KHUNG_GIU_CHO = 'core-skeleton, tbody[coreTablePlaceholder] tr, .card__skeleton';`, hàm `export function moManDangTai(` (đặt `aria-busy` rồi chờ một khung giữ chỗ HIỆN thấy được qua `choKhungGiuChoHien`, vì khung hiện sau 1000ms còn `aria-busy` có ngay). Luật chờ của bảng dùng đồng hồ giả `page.clock`: `src/FE/e2e/man/ca-khoi-danh-sach.ts`, hàm `kiemKhungGiuChoBangSauMotGiay` — trong 900ms: `aria-busy` đã đặt, chưa hàng giữ chỗ, thân bảng là một `<tbody>` trống, không ca rỗng/lỗi, dải phân trang ẩn; qua mốc 1000ms: hàng giữ chỗ hiện. Hàm được gọi ở ca của ba màn: người dùng, vai trò, đơn vị (chuỗi `kiemKhungGiuChoBangSauMotGiay(page, apiGia, DS,`) | Không còn nợ |
| `CHANGELOG.md` | Chưa ghi | Mục *Dự án phải làm gì*: `wide` thành `long`, `half` thành `medium`, bỏ `group`/`preset`/`repeat`/`rounded`, `size` chỉ còn cho `circle` — checklist API mục 8 |
| Khung giữ chỗ chỉ ở thẻ | Không còn đúng như tên hàng (đọc mã 2026-11-24): lưới có hàng giữ chỗ bằng skeleton cho lần tải đầu — `src/FE/src/app/shared/components/data-grid/data-grid.component.html`, chuỗi `<core-skeleton /></td>`; bảng cũ vẫn có hàng giữ chỗ riêng — `src/FE/src/app/shared/components/table/src/table.ts`, chuỗi `selector: 'tbody[coreTablePlaceholder]'`; trang chi tiết người dùng không dùng `core-skeleton`, đầu trang vào trạng thái `loading` — `src/FE/src/app/platform/quan-tri/nguoi-dung/pages/chi-tiet/chi-tiet-nguoi-dung.page.ts`, chuỗi `quaNguongTai = coreDeferredLoading(` | **Nợ FE W4:** bảng và lưới dùng skeleton cho lần tải đầu, vòng quay cho tải lại; trang chi tiết — *Cần chốt* 7. Lượt 2026-11-24 chỉ sửa neo, chưa đọc phần tải lại của lưới nên chưa kết luận nợ đã trả hay chưa |
| Thay bằng dữ liệu (🚧 đã chốt 2026-11-26 — ADR-0173) | Mã đã về (đọc mã 2026-11-26), chưa đo: cách chung gồm nửa ra `coreSkeletonRa` và nửa vào `coreNoiDungVao` — `skeleton/src/chieu-ra.ts`, chuỗi `export function coreSkeletonRa(event: AnimationCallbackEvent): void {`, chuỗi `export function coreNoiDungVao(event: AnimationCallbackEvent): void {`; xuất ở `skeleton/public-api.ts`, chuỗi `export { coreNoiDungVao, coreSkeletonRa } from './src/chieu-ra';`; keyframe chung chỉ `opacity` ở `src/FE/src/styles/_mo-cheo.scss`, chuỗi `@keyframes core-mo-cheo-ra {`, chuỗi `@keyframes core-mo-cheo-vao {`. Đã nối ở menu của khung: `platform/shell/shell.component.html`, chuỗi `(animate.enter)="coreNoiDungVao($event)"`. Các trang chi tiết không có `@if` skeleton nào để nối — không phải nợ. Lưới có chiều ra riêng ([`DataGrid.md`](./DataGrid.md)) | Đo ô *skeleton → nội dung* của ADR-0173 qđ 9 — `test-engineer` |

**Nền:** tự dựng — một khối chữ nhật có màu nền và nhịp mờ chậm; không có hành vi nào để mượn. Phần duy nhất có logic là hàm `coreDeferredLoading()` (luật thời gian hiện / ẩn chỉ báo đang tải), thuần TypeScript trên `signal` và `setTimeout`. Không bọc thư viện, không cần CDK. Thư mục `src/FE/src/app/shared/components/skeleton/`, chứa `core-skeleton` và hàm `coreDeferredLoading`. **Hàng bảng giữ chỗ** không thuộc entry này: [`Table.md`](./Table.md) tự vẽ hàng giữ chỗ cùng hình, cùng luật.

**Mốc nguồn:** HIG `loading` (đọc 2026-11-16); giá trị: bản xem trước đã duyệt 2026-11-13, khối "skeleton" (thanh giữ chỗ trong trạng thái tải đầu của lưới); token: nhóm `--core-skeleton-*`.

---

## Mục đích

Giữ chỗ **đúng hình dạng** của nội dung sắp hiện trong lúc dữ liệu chưa về, để trang không nhảy khi dữ liệu tới.

## Khi nào dùng / khi nào KHÔNG dùng

| Dùng | Không dùng |
| --- | --- |
| Lần tải **đầu** của một [`Card.md`](./Card.md), bảng hay lưới — khi tải mất **hơn khoảng một giây** | 🛑 Tải dưới khoảng một giây: không hiện gì — `deferredLoading()` lo việc đó. 🛑 Tải lại, tải trang kế của bảng, danh sách → thân mờ kèm vòng quay của [`BusyIndicator.md`](./BusyIndicator.md) |
| Khối nội dung trong thẻ mà ta **biết trước hình dạng**: tiêu đề, dòng chữ, khối số liệu, avatar | 🛑 Đo được tiến độ → [`Progress.md`](./Progress.md) |
| | 🛑 Một nút đang xử lý (Lưu, Gửi) → trạng thái `loading` của [`Button.md`](./Button.md) |
| | 🛑 Tải lại sau tìm kiếm, lọc, sắp xếp → giữ dữ liệu cũ và đặt `aria-busy` lên bảng; thay bằng skeleton là mất chỗ người dùng đang đọc |
| | 🛑 Tải xong mà không có dữ liệu → [`EmptyState.md`](./EmptyState.md); skeleton **không bao giờ** là trạng thái cuối của một màn |
| | 🛑 Tải hỏng → [`Alert.md`](./Alert.md) hay [`EmptyState.md`](./EmptyState.md) có "Thử lại" — skeleton **biến mất ngay** ở nhánh lỗi |

### Skeleton hay spinner

| | Skeleton | Spinner |
| --- | --- | --- |
| Dùng khi | Hình dạng kết quả **đã biết** và ổn định | Hình dạng chưa biết, hay chờ rất ngắn |
| Chỗ điển hình | Danh sách, thẻ, trang chi tiết | Nút đang gửi, một ô đang tính lại |
| Nó nói gì | "Sắp có một bảng ở đây, gồm chừng này dòng" | "Đang chạy, chưa xong" |

**Vì sao ranh giới nằm đúng ở chỗ đó:** giá trị duy nhất của skeleton so với spinner là nó **mô tả trước bố cục**. Dùng skeleton cho thứ chưa biết hình dạng là vẽ ra một lời hứa sai.

## Biến thể

| Biến thể | Hình dạng | Dùng khi | Không dùng khi |
| --- | --- | --- | --- |
| `text` | Một hoặc nhiều thanh cao bằng thân chữ; **dòng cuối ngắn hơn** (60%) khi `lines` > 1 — một đoạn văn thật không bao giờ kết thúc đúng mép phải | Đoạn chữ, giá trị của cặp nhãn–giá trị, ô bảng | Tiêu đề → `heading` |
| `heading` | Một thanh cao bằng tiêu đề; `width="full"` ở đây là độ dài tiêu đề thường gặp (40%), không phải cả dòng | Tiêu đề trang, section, thẻ | Chữ thường |
| `block` | Khối chữ nhật đặc | Ảnh, biểu đồ, vùng nội dung lớn | Khi đã biết cấu trúc bên trong — ghép `text` và `heading` cho đúng hình |
| `control` | Khối cao bằng control md | Ô nhập, nút (form đang tải giá trị) | Nhãn của trường → `text` `width="short"` |
| `circle` | Hình tròn theo `size`, khớp [`Avatar.md`](./Avatar.md) | Avatar | Icon nhỏ — bỏ qua, không cần giữ chỗ |

Năm biến thể gần ngưỡng năm của [`../COMPONENTS.md`](../COMPONENTS.md) §2.3, và vẫn một vai: giữ chỗ cho một hình. Khác nhau ở hình, không ở nghĩa.

`block` mặc định cao `--core-skeleton-block-height`. Cần đúng kích thước nội dung (biểu đồ, ảnh) thì nơi dùng đặt `block-size` cho `core-skeleton` bằng token, hay ghi đè `--skeleton-block-height` ở phạm vi cha — biến CSS nội bộ của component ([`../COMPONENTS.md`](../COMPONENTS.md) §6).

## Kích thước

| Khoản | Token |
| --- | --- |
| Dòng `text` | Cao theo chiều cao dòng của `--core-typography-body-md-size` và `--core-typography-leading` (như chữ thật); thanh cao `--core-skeleton-height` căn giữa trong một dòng |
| `heading` | Theo `--core-typography-heading-md-size` |
| `control` | `--core-skeleton-control-height` — cao bằng control thật |
| `circle` | `sm`: `--core-skeleton-circle-sm`; `md`: `--core-skeleton-circle-md`; `lg`: `--core-skeleton-circle-lg` — trùng ba cỡ của `Avatar` |
| `block` | `--core-skeleton-block-height` |
| Bo góc | `--core-skeleton-radius` (khối, dòng, ô nhập); `--core-skeleton-radius-circle` (avatar) |

Bề rộng theo **bậc phần trăm** của vùng chứa — `full` 100%, `long` 75%, `medium` 50%, `short` 25% — không nhận số tự do: số tự do là cách một hệ có hai mươi bề rộng skeleton mà không cái nào khớp nội dung thật.

## Trạng thái

| Trạng thái | Xử lý | Áp dụng |
| --- | --- | --- |
| `default` | Khối `--core-skeleton-bg`, bo `--core-skeleton-radius`; nhịp mờ chậm: một vòng `--core-motion-duration-pulse`, đi rồi về, độ mờ tới `--core-opacity-pulse` — chỉ `opacity` | Có — **đây là trạng thái duy nhất** |
| `hover` | **Không áp dụng.** Không tương tác; con trỏ giữ mặc định để không hứa bấm được | — |
| `focus-visible` | **Không áp dụng.** Không nhận focus, không `tabindex`. Skeleton trong thứ tự Tab là bẫy: người dùng bàn phím vào một ô trống rồi không hiểu mình đang ở đâu | — |
| `active` | **Không áp dụng.** Cùng lý do với `hover` | — |
| `disabled` | **Không áp dụng.** Không có gì để vô hiệu hoá | — |
| `loading` | **Chính là trạng thái này.** Vùng chứa của nơi dùng mang `aria-busy="true"` khi đang tải và gỡ khi xong; một vùng đọc-lên nói "Đang tải …" — mục *Accessibility* | Có |
| `error` | **Không áp dụng cho skeleton.** Tải hỏng → skeleton biến mất ngay, nơi dùng thay bằng [`Alert.md`](./Alert.md) hay [`EmptyState.md`](./EmptyState.md) kèm "Thử lại". 🛑 Bẫy: để skeleton chạy tiếp khi request đã hỏng | — |
| `empty` | **Không áp dụng cho skeleton.** Dữ liệu về nhưng rỗng → skeleton biến mất, thay bằng [`EmptyState.md`](./EmptyState.md) | — |

### Thời gian — luật của `deferredLoading()`

| Quy tắc | Giá trị | Ở đâu |
| --- | --- | --- |
| Không hiện chỉ báo nếu tải nhanh | dưới khoảng một giây: không hiện gì | `delay` mặc định 1000ms |
| Đã hiện thì hiện đủ lâu | tối thiểu 500ms, tránh nháy | `minDuration` mặc định 500ms |
| Tải quá lâu | trên 10 giây: chuyển sang tiến trình chi tiết ([`Progress.md`](./Progress.md)), mô tả việc đang làm, cho "Huỷ" hay chạy nền | nơi dùng |
| Chuyển động | một nhịp = `--core-motion-duration-pulse`, chậm và nhẹ | CSS |
| Thay bằng dữ liệu | 🚧 Mức Rõ ([ADR-0173](../../adr/0173-nhanh-du-an-chuyen-dong-muc-ro-tran-350-ms-chieu-ra-theo-duong-dong-cua-cdk-chuyen-trang-view-transitions-goc-do-tren-gpu-vuot-ngan-sach-thi-giam-dung-cho.md), chỉ trên nhánh dự án): mờ chéo — khung giữ chỗ mờ ra, nội dung mờ vào cùng lúc, chồng ở cùng chỗ; nhịp ở hàng *Skeleton → nội dung* của [`../DESIGN.md`](../DESIGN.md) §7, spec không đặt số. Skeleton chưa hiện (tải nhanh hơn `delay`) thì nội dung hiện thẳng, không mờ chéo | Nửa ra: `coreSkeletonRa` (mục *API*) — khung giữ chỗ rời luồng tại chỗ, mang `inert` và dấu nhánh mờ, mờ ra rồi mới gỡ; nửa vào: `coreNoiDungVao` trên gốc nội dung thật (mục *API*) |

Ví dụ: tải mất 1,3 giây → skeleton hiện ở giây thứ 1, giữ tới 1,5 giây (đủ 500ms) rồi mới thay bằng dữ liệu. **Mọi nơi dùng `core-skeleton` áp luật này** (người dùng chốt 2026-11-11, `Cần chốt` #1): chỗ bật skeleton đọc `deferredLoading(loading)`, không đọc thẳng `loading`. `aria-busy` của vùng chứa vẫn theo `loading` thật; câu "Đang tải …" của vùng đọc-lên đi cùng lúc skeleton hiện — mục *Accessibility*. Ca kiểm `đang tải` của nơi dùng chạy đồng hồ giả, tiến quá `delay` rồi mới đo skeleton. Khung giữ chỗ không vẽ bằng `core-skeleton` — hàng giữ chỗ của `Table`, thanh giữ chỗ của `Card` — **cũng theo luật này** (người dùng chốt 2026-11-11, `Cần chốt` #4): một hành vi chờ cho mọi khung giữ chỗ. Chính `Table`, `Card` trì hoãn khung, nơi dùng không làm gì thêm — [`Table.md`](./Table.md) dòng `loading`, [`Card.md`](./Card.md) dòng `loading`.

### Giảm chuyển động

Skeleton **đứng yên** khi `prefers-reduced-motion: reduce`. Nó **không** mang dấu `data-core-loop` ([`../../quy-uoc/fe-ui-conventions.md`](../../quy-uoc/fe-ui-conventions.md) §4.5), nên rơi vào khối giảm chuyển động toàn cục của [`../DESIGN.md`](../DESIGN.md) §7 — loại 1, `animation-iteration-count: 1` và thời lượng `0.01ms`, không nhánh riêng. Mờ chéo lúc thay bằng dữ liệu là nhánh mờ thiết kế sẵn: khi giảm chuyển động chỉ còn mờ ngắn theo §7 *Giảm chuyển động* (🚧 ADR-0173). Khác chỉ báo chờ lặp (icon quay của nút) vốn chỉ **chậm lại**: skeleton đã tự nói "đang tải" bằng hình nên không cần chuyển động. Đây là chỗ cố ý **không** gắn dấu `data-core-loop` cho một thứ trông như chỉ báo chờ — gắn nhầm là một chuyển động không tắt.

## Token dùng

Token riêng của skeleton, mặc định đọc ở `_token.scss` ([`../DESIGN.md`](../DESIGN.md) §6.5); số đo `--core-skeleton-height`, `--core-skeleton-radius` ở §12.4:

| Nhóm | Token |
| --- | --- |
| Màu | `--core-skeleton-bg` — mặc định `--core-color-bg-placeholder`; **trong lớp nổi** (menu `loading`, hộp thoại đang tải, panel) mặc định `--core-color-bg-placeholder-raised` — theme tối sáng hơn nền lớp nổi, nên khối giữ chỗ không vô hình (người dùng chốt 2026-11-17, [`../DESIGN.md`](../DESIGN.md) §2) |
| Hình | `--core-skeleton-radius`, `--core-skeleton-radius-circle`, `--core-skeleton-height` |
| Kích thước | `--core-skeleton-circle-sm`, `--core-skeleton-circle-md`, `--core-skeleton-circle-lg`, `--core-skeleton-control-height`, `--core-skeleton-block-height` |

Tầng ngữ nghĩa đọc thẳng ([ADR-0133](../../adr/0133-css-component-doc-moi-token-ngu-nghia-khong-doc-nguyen-thuy-khong-doc-token-component-khac.md)):

| Nhóm | Token |
| --- | --- |
| Chữ | `--core-typography-body-md-size`, `--core-typography-heading-md-size`, `--core-typography-leading` — chỉ để tính chiều cao thanh; không chữ nào được vẽ |
| Chuyển động | `--core-motion-duration-pulse`, `--core-opacity-pulse`, `--core-motion-ease-standard`; thay bằng dữ liệu: `--core-motion-duration-skeleton-crossfade` ([`../DESIGN.md`](../DESIGN.md) §12.3) |

Nền `--core-skeleton-bg` đọc `--core-color-bg-placeholder` — thấy được trên bề mặt (thẻ, khung lưới); trong lớp nổi đọc `--core-color-bg-placeholder-raised`. Đặt thẳng trên nền trang theme sáng thì `--core-color-bg-placeholder` bằng đúng `--core-color-bg-canvas` (kiểm HIG-web 2026-11-16) — `Cần chốt` ở cuối tệp. Skeleton không mang thông tin nên không có ngưỡng tương phản phải đạt. Chế độ màu cưỡng bức: mọi khối có viền `GrayText`.

## Responsive

Component không có ngưỡng `$bp-*` riêng.

| Điều kiện | Hành vi |
| --- | --- |
| Mọi bề rộng | Bề rộng theo bậc phần trăm của vùng chứa nên co giãn theo container |
| Số khối | **Khớp số phần tử thật sắp hiện.** Vẽ mười dòng rồi nhận về ba là một cú nhảy; ba rồi nhận về mười cũng vậy. Danh sách phân trang: số dòng đúng là **số dòng mỗi trang** đang chọn — đã biết trước, không phải đoán |
| Bảng chuyển dạng thẻ ở màn hẹp | Nơi dùng bỏ bớt khối tương ứng cột bị ẩn; vẽ đủ mọi cột rồi để bảng đổi một cột là tạo đúng cú nhảy skeleton sinh ra để tránh |
| Skeleton trong phần tử flex không có bề rộng xác định | Bề rộng là **phần trăm của vùng chứa** nên co về 0px, và skeleton có mặt trong DOM mà không hiện. Vùng chứa phải có bề rộng xác định (hay `flex: 1`) — việc của nơi dùng, bảng hành vi hàng 13 |

## Accessibility

| Khoản | Yêu cầu |
| --- | --- |
| Thẻ | Phần tử khối rỗng, không chữ bên trong; không thẻ ngữ nghĩa (`<p>`, `<h2>`) cho một ô trống |
| Ẩn khỏi trình đọc | `aria-hidden="true"` trên **mọi** khối. Một bảng mười dòng sáu cột sinh sáu mươi khối — không ẩn thì người dùng nghe sáu mươi lần một thứ vô nghĩa trước khi tới nội dung |
| Vùng chứa | Nơi dùng đặt `aria-busy="true"` lên phần tử bao nội dung đang tải (section, thẻ, `table`), gỡ khi xong. `aria-busy` **không thay cho thông báo**: một số trình đọc bỏ qua nó, nên luôn kèm vùng đọc-lên |
| Vùng đọc-lên | Một `[coreLiveRegion]` `polite` có sẵn trên trang ([`Alert.md`](./Alert.md)); khi skeleton bắt đầu hiện, chèn "Đang tải hồ sơ nhân viên…"; khi xong, thay bằng "Đã tải xong hồ sơ nhân viên." hay để trống nếu focus đã chuyển tới nội dung. Lỗi dùng `assertive` |
| Focus | Không `tabindex`, không nằm trong thứ tự Tab. Không chuyển focus vào vùng đang tải; nếu focus đang nằm trong vùng bị thay bằng skeleton (tải lại), nơi dùng giữ focus ở nút đã kích hoạt |
| Chuyển động | Đứng yên khi `prefers-reduced-motion: reduce` — mục *Giảm chuyển động* ở trên |
| Chữ | Skeleton không có chữ hiển thị. Chữ của vùng đọc-lên do nơi dùng viết, theo đối tượng: "Đang tải danh sách chức danh…" — không "Loading", không "Vui lòng chờ" |

## API

Selector `core-skeleton`, lớp `CoreSkeleton`, tệp `src/FE/src/app/shared/components/skeleton/src/skeleton.ts` (chuỗi `export class CoreSkeleton`). Cùng tệp xuất hàm `coreDeferredLoading()` (tên cũ trong spec: `deferredLoading()`, còn ở nhiều chỗ khác trong tệp này). Kiểu `CoreSkeletonVariant`, `CoreSkeletonWidth` xuất cùng component. Checklist [`../../wiki-core/fe/05-component-library.md`](../../wiki-core/fe/05-component-library.md) §6.1, luật F70:

| # | Mục | Có / không áp dụng | Tên input, output, slot, khoá dịch, token hoặc lý do |
| --- | --- | --- | --- |
| 1 | Bốn quy ước | Có | `input()` dạng hàm; không `input.required`; tên trung tính nghiệp vụ; không `ViewChild` |
| 2 | Điểm mở rộng | Không áp dụng | Skeleton là hình, không có thân hay ô do nơi dùng quyết; khuôn ghép sẵn không là component — nơi dùng ghép từ `core-skeleton` (bảng hành vi hàng 5) |
| 3 | `ControlValueAccessor` | Không áp dụng | Không phải control form |
| 4 | `input()`, `model()`, `output()` | Có | Toàn `input()` (`variant`, `lines`, `size`, `width`); không `model()`, không `output()` |
| 5 | Chuỗi ghi đè qua khoá dịch | Không áp dụng | Không có chuỗi; chữ của vùng đọc-lên do nơi dùng truyền |
| 6 | Token tầng component | Có | `--core-skeleton-*` — mục *Token dùng* |
| 7 | Harness | Không áp dụng | Host `aria-hidden`, không có thông tin để đọc ngoài các thuộc tính `data-*`; spec nơi dùng kiểm bằng `[data-variant]`. `deferredLoading` kiểm thẳng bằng đồng hồ giả |
| 8 | API công khai ổn định | Có | Đổi tên hay kiểu một input, đổi mặc định `delay`/`minDuration` là thay đổi phá vỡ: mục *Dự án phải làm gì* trong `CHANGELOG.md` ([`../../quy-uoc/repo-artifact.md`](../../quy-uoc/repo-artifact.md) §15.2). Đổi `wide` → `long`, `half` → `medium`, bỏ `group`/`preset`/`repeat`/`rounded` là thay đổi phá vỡ đã nằm trong lượt thay `SkeletonLoader` |

### `core-skeleton`

| Tên | Chiều | Kiểu | Mặc định | Ghi chú |
| --- | --- | --- | --- | --- |
| `variant` | `input` | `'text' \| 'heading' \| 'block' \| 'control' \| 'circle'` | `'text'` | Hình của nội dung sắp có. Phản ánh ra `data-variant` |
| `lines` | `input` | `number` | `1` | Số dòng của `text`; tối thiểu 1; dòng cuối ngắn hơn khi có nhiều dòng |
| `size` | `input` | `'sm' \| 'md' \| 'lg'` | `'md'` | Chỉ cho `circle`, khớp `Avatar`. Phản ánh ra `data-size` |
| `width` | `input` | `'full' \| 'long' \| 'medium' \| 'short'` | `'full'` | Bậc phần trăm; không dùng cho `circle`. Phản ánh ra `data-width` |

Không có `output`. Host mang `aria-hidden="true"` cố định. Component **dumb** ở mức triệt để nhất: không biết nó đang chờ cái gì, không biết request nào đang bay ([`../COMPONENTS.md`](../COMPONENTS.md) §5). Ràng buộc đi kèm: nơi gọi phải tắt skeleton ở **cả** nhánh lỗi lẫn nhánh thành công.

### `coreDeferredLoading(loading, options?)`

Hàm gọi trong injection context (trường component hay constructor); dọn timer khi component bị huỷ.

| Tham số | Kiểu | Mặc định | Ghi chú |
| --- | --- | --- | --- |
| `loading` | `Signal<boolean>` | — | Tín hiệu "đang tải" thật của nơi dùng |
| `options.delay` | `number` (ms) | `1000` | Chờ chừng này trước khi hiện; tải xong sớm hơn thì không hiện chỉ báo nào |
| `options.minDuration` | `number` (ms) | `500` | Đã hiện thì giữ tối thiểu chừng này để không nháy |
| trả về | `Signal<boolean>` | — | `true` chỉ khi `loading` kéo dài quá `delay`; chỉ đọc |

### `coreSkeletonRa(event)`, `coreNoiDungVao(event)` — mờ chéo khi dữ liệu về

🚧 Mức Rõ (ADR-0173, chỉ trên nhánh dự án). Tệp `src/FE/src/app/shared/components/skeleton/src/chieu-ra.ts`, xuất ở `skeleton/public-api.ts`. Nơi dùng gắn vào `(animate.leave)` của phần tử skeleton mà `@if` gỡ khi nội dung thật vào (`animate.leave` của `@angular/core`, không phải bộ chạy hoạt ảnh bị F64 cấm). Hàm đưa khung giữ chỗ khỏi luồng ngay tại chỗ đang đứng, gắn dấu nhánh mờ `data-core-fade`, chạy chiều ra rồi mới để Angular gỡ; nội dung thật chiếm chỗ cùng khung hình, hai lớp chồng nhau — mờ chéo. Nửa vào: `coreNoiDungVao` gắn vào `(animate.enter)` của gốc nội dung thật ở nhánh `@else`, mờ vào cùng nhịp. Keyframe chung `core-mo-cheo-ra`, `core-mo-cheo-vao` ở `src/FE/src/styles/_mo-cheo.scss`, chỉ `opacity`. Giảm chuyển động: chỉ còn mờ ngắn (§7 *Giảm chuyển động*). Thêm hàm vào API công khai: ghi `CHANGELOG.md` như mục 8 của bảng trên.

Hàm dùng `setTimeout` vì đó là **hẹn giờ theo luật UX**, không phải để đợi render — ca test dùng đồng hồ giả khai `toFake` tường minh ([ADR-0130](../../adr/0130-chuyen-vitest-mot-buoc-moi-spec-chay-chromium-playwright-san-f15-sang-vitest-config.md) quyết định 6–8).

## Ngoại lệ so với nguồn hình thức

Chuẩn đo là `loading` — và `progress-indicators` cho phần chuyển động — đã dịch theo [`../DESIGN.md`](../DESIGN.md) §1.2.

| # | Chỗ | Nguồn hình thức | CoreAndSkill | Lý do | Vì sao |
| --- | --- | --- | --- | --- | --- |
| 1 | Giảm chuyển động | Hàng 24 bảng dịch: chỉ báo bận chậm lại theo `--core-motion-loop-duration-reduced`, không đứng yên | Khung giữ chỗ đứng yên khi hệ điều hành bật giảm chuyển động | `tro-nang` | Khung đã tự nói "đang tải" bằng hình, không cần chuyển động; một trong sáu ngoại lệ trợ năng người dùng duyệt (Q6) |

Hàng 70 (lần tải đầu hiện khung giữ chỗ đúng hình nội dung, tải lại giữ nội dung cũ) spec đã theo. Trễ hiện một giây (`deferredLoading`) là điểm HIG `loading` khác hiện trạng — đã thành luật web LW14 (hàng 75 của bảng dịch), người dùng giữ 2026-11-16; không lặp thành hàng ngoại lệ ở đây. Ngoại lệ #1 (đứng yên khi giảm chuyển động, `tro-nang`) giữ nguyên: Skeleton vẫn đứng yên, hàng 24 vẫn nói chỉ báo bận chậm lại.

## Ổn định bố cục, hiệu năng

Không trạng thái nào đổi kích thước hay vị trí của component liền kề: số khối khớp số phần tử thật, bề rộng theo bậc phần trăm, nên dữ liệu về không làm bố cục nhảy — chính đó là vai của skeleton. Lúc mờ chéo, khung giữ chỗ và nội dung chồng ở cùng chỗ; khung giữ chỗ không chiếm thêm chỗ, rời DOM khi hết chiều ra. Luật CSS của [ADR-0146](../../adr/0146-ngan-sach-hieu-nang-fe-co-trang-toi-da-100-dom-luoi-3000-do-cpu-4x-tren-may-dev-cam-backdrop-filter-bong-hai-lop.md): không `backdrop-filter`, không bóng, nhịp chỉ trên `opacity`, nền đặc. Ngân sách DOM: một khối cho mỗi thanh; danh sách phân trang vẽ đúng số dòng một trang, không hơn ngân sách DOM của lưới ở ADR-0146.

## Do / Don't

- ✅ Dựng skeleton **đúng hình** nội dung thật: header (avatar + hai dòng), section (tiêu đề + 3–4 cặp nhãn–giá trị), bảng (đúng số cột, số hàng một trang). Không một khối xám lớn cho cả trang.
- ✅ Chỉ giữ chỗ cho phần **đang tải**; phần đã có (tiêu đề trang, nút) hiện thật ngay.
- ✅ `aria-hidden` trên mọi khối, một vùng đọc-lên nói thay: "Đang tải <đối tượng>…" / "Đã tải xong <đối tượng>."
- ✅ Số dòng skeleton = số dòng mỗi trang đang chọn.
- ✅ Tắt skeleton ở **cả** nhánh lỗi, không chỉ nhánh thành công.
- ❌ Không để skeleton nhận focus, và không dùng nó làm trạng thái rỗng.
- ❌ Không ba thanh dài bằng nhau cho một đoạn văn; không bề rộng tự do.
- ❌ Không dùng màu tương phản cao cho khối.
- ❌ Không gắn `data-core-loop` cho skeleton.
- ❌ Không thay nội dung bằng skeleton khi tải lại sau lọc hay sắp xếp.

## Cần chốt

| # | Câu hỏi | Ai trả lời được |
| --- | --- | --- |
| 1 | ~~Có áp `deferredLoading()` cho nơi dùng hiện có không?~~ **Đã chốt 2026-11-11 (người dùng): áp — skeleton chờ một giây** (`delay` 1000ms, `minDuration` 500ms, mặc định của hàm). Mục *Thời gian* đã viết lại; hàng 12 của bảng hành vi đổi phân loại; nợ FE ở bảng đầu tệp, hàng *Luật thời gian* và *Nơi dùng*. Câu hỏi lúc mở, giữ làm bằng chứng: các ca ghim `đang tải` của danh sách và chi tiết đòi skeleton hiện **ngay** (ví dụ `chưa có dữ liệu → hai Card ở trạng thái loading … kèm skeleton`); áp luật một giây là đổi **khi** skeleton xuất hiện, và ca ghim phải dùng đồng hồ giả | Đã trả lời. `test-engineer` đổi ca ghim sang đồng hồ giả |
| 2 | Khuôn ghép sẵn cho trang danh sách và trang chi tiết (ba dòng, bảng một trang). Chưa có; bản cũ để ngỏ `preset` nhưng không dựng. Nơi dùng ghép tay hôm nay | Dự án đầu tiên lặp lại cùng một khuôn ở ba màn |
| 3 | Hàng giữ chỗ của `Table` vẫn nhịp chậm ở chế độ giảm chuyển động (theo `loop`), còn skeleton đứng yên. Cần một luật cho cả hai | `design-expert`, khi viết [`Table.md`](./Table.md) |
| 4 | ~~Luật một giây có áp cho khung giữ chỗ không vẽ bằng `core-skeleton` không?~~ **Đã chốt 2026-11-11 (phiên chính, theo uỷ quyền chung duyệt đề xuất giao diện, token, hành vi): có** — hàng giữ chỗ của `Table` (`tbody[coreTablePlaceholder]`) và thanh giữ chỗ của `Card` (`card__skeleton`) theo cùng luật chờ như `core-skeleton`: hiện khi `loading` kéo dài quá `delay` 1000ms, giữ tối thiểu `minDuration` 500ms. Vì sao: một hành vi đồng nhất cho mọi khung giữ chỗ; người dùng không thấy ba kiểu chờ trên cùng một trang. Chính `Table`, `Card` trì hoãn khung vì nơi dùng không làm được — giữ `state` khác `loading` trong một giây đầu thì thân bảng rơi vào ca rỗng. Spec đã sửa: [`Table.md`](./Table.md), [`Card.md`](./Card.md) dòng `loading` ở *Trạng thái*. **Hiện trạng mã (đọc 2026-11-24): xem hàng *Luật thời gian* ở bảng đầu tệp** — `Card` theo; `ValueHelp` và `CoreTablePlaceholder` chưa tự trì hoãn (còn nợ) | Đã trả lời |
| 5 | **Đã chốt 2026-11-11 (phiên chính chốt theo uỷ quyền 11/11): component dùng chung** [`BusyIndicator.md`](./BusyIndicator.md), selector `core-busy-indicator`. Chỉ báo bận ba chấm cần ở bảng, trang chi tiết, có thể ở form đang tải: **một component dùng chung** (`app-busy`, có spec riêng) hay **mỗi component chứa tự vẽ** theo cùng một khuôn. Đây là quyết định hình dạng thư viện — spec lượt này để bảng, trang chi tiết tự mang lớp phủ và chưa đẻ component | Người dùng, trước lô 2 |
| 6 | **Đã chốt 2026-11-13 (người dùng):** skeleton quay lại cho lần tải đầu của bảng, lưới (số dòng = số dòng một trang); tải trang kế mờ thân (`--core-opacity-busy`); chỉ báo bận chỉ còn vòng quay; vẫn hai component | Đã trả lời |
| 7 | Trang chi tiết (`ObjectPage`) tải lần đầu: skeleton hay vòng quay. Người dùng chưa quyết. Khuyến nghị: skeleton, cùng luật chờ một giây, để nhất quán với bảng | Người dùng |
| 8 | **Trễ hiện một giây so với `loading`.** `loading`: hiện thứ gì đó càng sớm càng tốt, nói rõ đang tải; luật `deferredLoading()` không hiện gì trong giây đầu và giữ tối thiểu 500ms (người dùng chốt 2026-11-11, `Cần chốt` 1, 4) để tránh nháy — [`BusyIndicator.md`](./BusyIndicator.md) trễ hiện cùng cách. **Đã chốt 2026-11-16 (người dùng): giữ trễ hiện một giây** và thêm luật web LW14 *tránh nhấp nháy khi tải nhanh* ở [`../DESIGN.md`](../DESIGN.md) §1.1, hàng 75 của §1.2, thay vì một hàng ngoại lệ lặp ở từng spec | Đã trả lời |
| 9 | **Khối giữ chỗ trên nền trang, theme sáng.** `--core-color-bg-placeholder` sáng bằng đúng `--core-color-bg-canvas`, nên skeleton đặt thẳng trên nền trang (không trong thẻ, khung lưới) vô hình (kiểm HIG-web 2026-11-16, SK1). Hai hướng: (a) luật dùng — skeleton chỉ đặt trong bề mặt; (b) đổi giá trị sáng của token sang một bậc đậm hơn — việc của bảng token. Chưa có đề xuất chốt | Người dùng; bảng token nếu theo (b) |

## Danh sách hành vi của bản cũ và phân loại

[ADR-0131](../../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) quyết định 17, [`../../wiki-core/fe/05-component-library.md`](../../wiki-core/fe/05-component-library.md) §11.2. Nguồn: spec `SkeletonLoader` cũ, mã `skeleton-loader.component.*` (không có unit test riêng), các màn dùng `app-skeleton-loader`, ca `đang tải` của màn.

Viết tắt tệp ca, đều dưới `src/FE/src/app/`: **[DS-DT]** = `platform/quan-tri/nguoi-dung/pages/danh-sach/danh-sach-nguoi-dung.dang-tai.spec.ts`; **[VT-DT]** = `platform/quan-tri/vai-tro/pages/danh-sach/danh-sach-vai-tro.dang-tai.spec.ts`; **[DV-DT]** = `platform/he-thong/don-vi/pages/danh-sach/danh-sach-don-vi.dang-tai.spec.ts`; **[DS-B]**, **[VT-B]**, **[DV-B]** = cùng thư mục, tệp `*.giu-hanh-vi-bang.spec.ts` của ba danh sách đó; **[CT-DT]** = `platform/quan-tri/nguoi-dung/pages/chi-tiet/chi-tiet-nguoi-dung.page.dang-tai.spec.ts`; **[PH]** = `shared/components/page-header/page-header.component.spec.ts`; **[E-ND]** = `src/FE/e2e/man/10-nguoi-dung.spec.ts`. Nơi dùng hôm nay: danh sách đơn vị, người dùng, vai trò; trang chi tiết người dùng; hồ sơ cá nhân; đầu trang (`page-header`, thuộc lượt khác).

| # | Hành vi của bản cũ | Phân loại | Ca đang ghim |
| --- | --- | --- | --- |
| 1 | Hình `text` (dòng cuối ngắn hơn khi nhiều dòng), `block`, `circle` | **giữ.** Thêm `heading`, `control` | [CT-DT] `chưa có dữ liệu → hai Card ở trạng thái loading (aria-busy) kèm skeleton` — đổi phép đo `core-card .skeleton-loader` sang phần tử của skeleton mới |
| 2 | Skeleton lần đầu của danh sách: **đúng số dòng của trang** — 20 mặc định, 50 khi URL mang `pageSize=50` | **giữ** `lines`; nơi dùng giữ `[lines]="list.query().pageSize"` | [DS-DT] / [VT-DT] / [DV-DT] `mặc định (URL không mang pageSize): 20 vạch`; `URL mang pageSize=50: 50 vạch` — mỗi `describe` tên `skeleton lần đầu khớp số dòng mỗi trang`. Phép đo hôm nay đếm `tbody .skeleton-loader`; đổi sang đếm thanh dòng (`.skeleton__line`) của skeleton mới trong `tbody`, giữ nguyên số 20 và 50 |
| 3 | Bốn bậc `width`: `full` / `wide` / `half` / `short` | **giữ**, đổi tên `wide` → `long`, `half` → `medium`. Hôm nay nơi dùng chỉ truyền `full`, `short` | *chưa có ca* |
| 4 | `size` `sm`/`lg` cho cả `text` và `block` (hồ sơ dùng `size="sm"` cho thanh nhãn; đầu trang dùng `size="lg"`) | **bỏ có chủ đích** với `text`/`block`: `size` chỉ còn cho `circle`. Thanh nhãn nhỏ → `variant="text"` `width="short"`; tiêu đề lớn → `variant="heading"`; ô nhập → `variant="control"`. Nơi dùng đổi theo | *chưa có ca* |
| 5 | `variant="group"` kèm `preset`: khuôn ghép sẵn — input khai nhưng **không render gì** | **bỏ có chủ đích** — chưa từng làm việc; nơi dùng ghép tay (`Cần chốt` #2) | *chưa có ca* |
| 6 | `repeat`: lặp cả cụm | **bỏ có chủ đích** — hôm nay không nơi dùng nào truyền; `@for` của nơi dùng làm được | *chưa có ca* |
| 7 | `rounded`: ép bo tròn cho `block` | **bỏ có chủ đích** — hôm nay không nơi dùng nào truyền | *chưa có ca* |
| 8 | `aria-hidden` trên mọi khối; không `tabindex` | **giữ** | *chưa có ca* ở mức màn — ca ở unit test của component mới |
| 9 | Tắt khi `prefers-reduced-motion: reduce`, **không lặp lại** ở component — ăn khối toàn cục | **giữ** — mục *Giảm chuyển động* | *chưa có ca* |
| 10 | Vùng đọc-lên: nơi dùng tự thêm `<span class="sr-only" aria-live="polite">` cạnh cụm skeleton ở hồ sơ (câu `chung.dangTai`) | **nơi dùng tự lo** — đổi sang `[coreLiveRegion]` ([`Alert.md`](./Alert.md)) khi có thể; không bắt buộc ở lượt này | *chưa có ca* |
| 11 | Tải lại khi đã có dữ liệu **không** thay bằng skeleton: giữ dòng cũ, `aria-busy="true"` | **nơi dùng tự lo** | [DV-B] / [VT-B] `đang tải lại trên dữ liệu cũ → GIỮ dòng cũ, aria-busy="true", không skeleton`; [DS-B] `… không dựng lại skeleton` — đổi phép đo `tbody .skeleton-loader` sang skeleton mới, giữ khẳng định `0`. [CT-DT] `tải lại sau thao tác khi đã có dữ liệu → giữ nguyên hai thẻ, không thay bằng skeleton (Screens/10 §Tải lại)` — cùng cách |
| 12 | Skeleton hiện **ngay** khi `loading` bật | **bỏ có chủ đích** — người dùng chốt 2026-11-11 (`Cần chốt` #1): skeleton hiện khi `loading` kéo dài quá `delay` 1000ms, giữ tối thiểu `minDuration` 500ms | Ca của nơi dùng `core-skeleton` ở hàng 1 ([CT-DT]) đổi sang đồng hồ giả khai `toFake`, tiến quá 1000ms rồi mới đo skeleton. Hàng giữ chỗ của `Table` và thanh giữ chỗ của `Card` cũng chờ một giây (`Cần chốt` #4): ca đo chúng đi đồng hồ giả quá 1000ms rồi mới đo khung |
| 13 | Skeleton tiêu đề của đầu trang **thấy được** (bề rộng > 0), không co về 0px trong hàng flex | **nơi dùng tự lo** — `core-skeleton` đo bề rộng theo **phần trăm của vùng chứa**; trong phần tử flex không có bề rộng xác định, phần trăm co về 0. Chủ đầu trang ([`PageHeader.md`](./PageHeader.md), lượt khác) cho vùng chứa tiêu đề bề rộng xác định hay `flex: 1` | [PH] `skeleton tiêu đề phải thấy được (bề rộng > 0), không co về 0px trong hàng flex`; [E-ND] `chiBao: 'core-page-header .skeleton-loader'` (ca đặt vùng đang tải của trang chi tiết) — đổi selector theo skeleton mới |

Việc cho `test-engineer` ở lượt thay: đổi phép đo hàng 1, 2, 11, 13 theo DOM mới; viết ca cho `deferredLoading` (đồng hồ giả khai `toFake`) ở unit test của component mới.

## Lịch sử quyết định

| Ngày | Giá trị cũ → giá trị mới | Vì sao |
| --- | --- | --- |
| 2026-11-11 | Nơi dùng hiện có bật skeleton ngay khi `loading` bật, `deferredLoading()` có sẵn mà không ai áp → mọi nơi dùng `core-skeleton` bật skeleton qua `deferredLoading()`: không hiện gì nếu tải xong dưới 1000ms, đã hiện thì giữ tối thiểu 500ms | Người dùng chốt `Cần chốt` 1 — tải nhanh không nháy khung giữ chỗ. Cái giá: ca ghim `đang tải` của nơi dùng phải chạy đồng hồ giả; một giây đầu của lần tải chậm không có dấu hiệu nhìn thấy, chỉ `aria-busy`. Khung giữ chỗ tự vẽ của `Table`, `Card` chưa thuộc lời chốt — `Cần chốt` 4 |
| 2026-11-11 | `core-skeleton` dùng cho lần tải đầu của trang, section, thẻ, bảng → **chỉ trong thẻ**; danh sách và trang dùng chỉ báo bận ba chấm trễ 1000 ms | Fiori: khung giữ chỗ chỉ có ở `sap.f.cards.loading`; danh sách dùng `enableBusyIndicator` (lô 0b) |
| 2026-11-11 | Bảng *Độ lệch so với NXT* → bảng *Ngoại lệ so với Fiori* | Thứ bậc Fiori → NXT |
| 2026-11-11 | Chỉ báo bận do mỗi component chứa tự vẽ (câu hỏi mở) → component dùng chung `core-busy-indicator` | Phiên chính chốt theo uỷ quyền 11/11 |
| 2026-11-13 | Dòng *Nguồn gốc*, *Mốc Fiori*, bảng *Ngoại lệ so với Fiori* → *Mốc nguồn*, *Ngoại lệ so với nguồn hình thức*; nhịp mờ `--core-motion-duration-loop` → `--core-motion-duration-pulse`; phạm vi dùng mở rộng sang lần tải đầu của bảng, lưới (*Cần chốt* 6, người dùng chốt) | ADR-0143: Fiori, NXT thôi là nguồn; DESIGN §7 |
| 2026-11-16 | Dòng *Mốc nguồn* theo bản xem trước → trỏ HIG `loading`; ngoại lệ #1 (đứng yên khi giảm chuyển động) giữ, nguồn đo là hàng 24; thêm *Cần chốt* 8 (trễ hiện một giây) | ADR-0153 quyết định 11, 12 |
| 2026-11-16 (lượt sau) | Trễ hiện một giây so với `loading`: điểm HIG khác hiện trạng, chờ chốt → giữ, thành luật web LW14 (bảng dịch hàng 75); ngoại lệ #1 `tro-nang` giữ | Người dùng chốt `Cần chốt` 8 ngày 2026-11-16 |
| 2026-11-17 | Nền skeleton một token mọi nơi → trong lớp nổi đọc `--core-color-bg-placeholder-raised`; câu "thấy được cả trên nền trang" → sửa đúng hiện trạng, thêm `Cần chốt` 9 | Bậc `-raised` người dùng chốt 2026-11-17 (theme tối skeleton trong menu `loading` vô hình); kiểm HIG-web 2026-11-16 |
| 2026-11-26 | Dữ liệu về thì skeleton đổi thẳng sang nội dung → mờ chéo theo hàng *Skeleton → nội dung* của [`../DESIGN.md`](../DESIGN.md) §7; nhịp `opacity` và luật đứng yên khi giảm chuyển động giữ | Người dùng chọn mức Rõ trên bản xem trước chuyển động; ADR-0173; chỉ trên nhánh dự án |
| 2026-11-26 (lượt sau) | Nửa vào của mờ chéo do nội dung tự lo → hàm chung `coreNoiDungVao` cùng `coreSkeletonRa`, keyframe chung ở `_mo-cheo.scss`; bảng đầu tệp theo mã đã về | Hiện trạng mã sau lượt thi công; ADR-0173 |
