---
kind: luat
scope: core
verified: chua-doi-chieu
---

# CheckMatrix

🚧 **ĐÃ CHỐT — ĐANG THI CÔNG — có mã, test chưa chạy.** Viết 2026-11-18 cho bảng quyền màn hình × thao tác của trang chi tiết vai trò ([ADR-0159](../../adr/0159-quyen-theo-man-hinh-va-thao-tac-tren-danh-muc-co-san-trang-chi-tiet-vai-tro-thay-ma-tran-form-nguoi-dung-mang-vai-tro-van-hanh-toan-quyen-moi-don-vi.md) quyết định 1, 2; người dùng duyệt mẫu bảng 2026-11-18). Mã về cùng ngày ở `src/FE/src/app/shared/components/check-matrix/`; chưa ai chạy test, chưa ai đối chiếu trọn spec với mã nên `verified:` giữ `chua-doi-chieu` và chưa lật ✅. **Sửa 2026-11-18 (lượt sau)** theo hai quyết định của người dùng sau khi xem bản xem trước: dấu ô "đã đổi" thành chấm tròn ở góc ô tick (thay dải ở mép đầu ô), và vùng thân đủ cao để thấy chỉ báo khi tải lần đầu — quyết định ghi ở *Lịch sử quyết định*, chưa có ADR riêng. `frontend-expert` đang thi công song song. Bảng dưới khai phần đã neo (đọc mã 2026-11-18, đường dẫn dưới thư mục đó).

| Mục trong spec | Có thật hôm nay | Sẽ thành |
| --- | --- | --- |
| Selector, lớp, tệp | `src/check-matrix.ts`, chuỗi `selector: 'core-check-matrix'`, chuỗi `export class CoreCheckMatrix`; `public-api.ts`, chuỗi `export { CoreCheckMatrix } from './src/check-matrix';` | — |
| API: input, `model` `value` | `src/check-matrix.ts`, chuỗi `readonly groups = input.required<readonly CheckMatrixGroup[]>();`, chuỗi `readonly value = model<readonly string[]>([]);`, chuỗi `readonly requiredColumn = input<string \| null>(null);`; kiểu `src/check-matrix.types.ts`, chuỗi `export interface CheckMatrixCell {` | — |
| Cấu trúc bảng, vùng cuộn, ô vắng, ô "Khác" | `src/check-matrix.html`, chuỗi `scope="rowgroup"`, chuỗi `role="region" tabindex="0"`, chuỗi `class="core-check-matrix__na" aria-hidden="true"`, chuỗi `core-check-matrix__col--extra`; không `role="grid"` | — |
| Cột bắt buộc, tự bật, tự tắt, khoá riêng | `src/check-matrix-logic.ts`, hàm `toggleCell`, `ownLockReason`; vùng đọc `src/check-matrix.html`, chuỗi `role="status" aria-live="polite"`; ca `src/check-matrix.spec.ts`, chuỗi `bật Thêm khi Xem tắt: tự bật Xem, đọc câu "tuBat"` | Chưa chạy test |
| `loading`, `readonly`, `invalid`, `emptyTemplate`, `errorTemplate` | `src/check-matrix.ts`, chuỗi `protected readonly firstLoad = computed(`, chuỗi `protected readonly reloading = computed(`; `src/check-matrix.html`, chuỗi `[readonly]="khoa !== null"`, chuỗi `[invalid]="isInvalid(o)"`, chuỗi `[attr.aria-busy]="loading() \|\| null"`; `src/check-matrix.scss`, chuỗi `opacity: var(--core-opacity-busy);` | — |
| Token tầng component | `src/_token.scss`, chuỗi `$row-height: var(--core-check-matrix-row-height,`, chuỗi `$changed-size: var(--core-check-matrix-changed-size, var(--core-space-gap-lg));`, chuỗi `$busy-height: var(--core-check-matrix-busy-height, calc(var(--core-size-row-md) * 6));` (đọc mã 2026-11-18, sau lượt thi công) | Bảng token ở [`../DESIGN.md`](../DESIGN.md) chưa có nhóm `check-matrix` — *Cần chốt* 5 |
| Harness | `check-matrix.harness.ts`, chuỗi `export class CheckMatrixHarness`, chuỗi `export class CheckMatrixRowHarness`; thành viên `getGroups`, `getRow`, `toggle`, `isReadonly`, `getAnnouncement`; hàng có `getCell`, `getExtra`, `isChanged` | Chưa so từng chữ ký với bảng *API* mục 7 |
| **Lệch của mã 1 — khoá nhãn cột chuẩn** | Nhãn sáu cột chuẩn là khoá chung `permission.action.<action>` theo card [`../../contracts/permissions.md`](../../contracts/permissions.md) §1: `src/FE/src/app/platform/quan-tri/vai-tro/state/bang-quyen-vai-tro.ts`, chuỗi ``label: dich(`permission.action.${action}`, action),`` | Spec [`../Screens/11-vai-tro.md`](../Screens/11-vai-tro.md) từng ghi `vaiTro.quyen.thaoTac.<action>` — **đã sửa theo card** (card là bậc 1, spec không được lệch nó). `CheckMatrix` không biết khoá này: nơi dùng truyền nhãn đã dịch |
| **Dấu ô "đã đổi" — chấm góc ô tick** (người dùng chốt 2026-11-18; mã đã về, đọc 2026-11-18) 🚧 test chưa chạy | `src/check-matrix.scss`, chuỗi `.core-check-matrix__box[data-changed] .core-checkbox__input::after {` — chấm là `::after` trên `.core-checkbox__input` của ô tick; `forced-colors` dùng `Highlight` (cùng tệp, chuỗi `@media (forced-colors: active) {`); token `-changed-size` thay `-changed-width` đã bỏ | Chạy test; đo bằng trình duyệt — `test-engineer` |
| **Tải lần đầu — vùng thân đủ cao** (lỗi quan sát được ở bản xem trước 2026-11-18: hàng tiêu đề dính che chỉ báo) 🚧 mã đã về | `src/check-matrix.scss`, chuỗi `block-size: tp.$busy-height;`; token `-busy-height` ← 6 × `--core-size-row-md` (`src/_token.scss`, chuỗi `$busy-height:`) | Chạy test; đo bằng trình duyệt — `test-engineer` |
| **Code lệch spec — `describedBy` của ô "Khác"** | `src/check-matrix.html` không có thuộc tính `describedBy` nào cho `core-checkbox` ở cột "Khác" | Spec mục *Accessibility*: ô "Khác" trỏ `describedBy` tới `id` của `th` hàng — `frontend-expert` bổ sung |

**Nền:** tự dựng trên `<table>` gốc và [`Checkbox`](./Checkbox.md); không gói CDK nào — bảng ô đánh dấu đi bằng `Tab`, không phải lưới điều hướng bằng phím mũi tên, nên không cần `@angular/cdk/a11y`; lý do khoá ô dùng [`Tooltip`](./Tooltip.md) đã có.

**Mốc nguồn:** HIG `lists-and-tables`, `toggles` (đọc 2026-11-16 — ngày đọc của bảng dịch [`../DESIGN.md`](../DESIGN.md) §1.2 hàng 11, 51–54, 76); giá trị: tự dựng; token: nhóm `--core-check-matrix-*`.

---

## Mục đích

Bảng ô đánh dấu hai chiều — hàng gom theo nhóm, cột dùng chung cho mọi hàng cộng các ô riêng của từng hàng — để bật, tắt nhiều cặp hàng × cột rồi lưu một lần.

## Khi nào dùng / khi nào KHÔNG dùng

| Dùng | Không dùng |
| --- | --- |
| Bảng quyền màn hình × thao tác của một vai trò — [`../Screens/11-vai-tro.md`](../Screens/11-vai-tro.md) mục *Chi tiết vai trò* | 🛑 Danh sách bản ghi có phân trang, sắp xếp, chọn dòng → [`DataGrid.md`](./DataGrid.md) |
| Mọi bảng cấu hình "hàng × cột, mỗi ô là có hay không", đã tải đủ một lần, lưu cả bảng một lần | 🛑 Vài ô đánh dấu cùng một câu hỏi → nhóm [`Checkbox.md`](./Checkbox.md) |
| | 🛑 Thiết lập có hiệu lực ngay khi bật → [`Switch.md`](./Switch.md) |
| | 🛑 Ô cần nhập chữ hay số → chưa có component; không mở rộng bảng này thành lưới sửa tại chỗ |

## Biến thể

| Biến thể | Vai | Khi nào |
| --- | --- | --- |
| Sửa được (mặc định) | Mọi ô không khoá bấm được | Người xem có quyền ghi |
| Chỉ đọc cả bảng — `readonly` | Mọi ô `readonly` của [`Checkbox`](./Checkbox.md), một câu lý do chung | Người xem chỉ có quyền đọc |
| Có cột "Khác" | Cột cuối gom các ô riêng của từng hàng, mỗi ô có nhãn nhìn thấy, xếp ngang | Tự bật khi ít nhất một hàng có ô riêng; không hàng nào có thì không vẽ cột này |
| Có cột bắt buộc — `requiredColumn` | Bật một ô bất kỳ của hàng thì tự bật ô của cột bắt buộc cùng hàng; tắt ô cột bắt buộc thì tự tắt mọi ô của hàng | Một cột là điều kiện của các cột khác — ví dụ *Xem* của bảng quyền (ADR-0159 quyết định 2, chỉ ở FE) |

Không có biến thể nhiều cỡ, không có chế độ thẻ ở khổ hẹp: dạng thẻ xoá quan hệ hàng–cột, đúng thứ bảng tồn tại để cho thấy.

**Ô vắng.** Hàng không có ô ở một cột chung thì ô đó vẽ dấu "—", không có ô tick. Không vẽ ô tick khoá: ô khoá nói *có thao tác này nhưng bạn không đổi được*, ô vắng nói *thao tác này không tồn tại*.

**Ô khoá riêng.** Một ô có thể mang lý do khoá riêng (ví dụ ô bất biến của dữ liệu). Ô khoá đang bật mà nằm cùng hàng với cột bắt buộc thì ô của cột bắt buộc **cũng khoá**, cùng câu lý do — tắt nó buộc tắt ô khoá, mà ô khoá không đổi được.

## Kích thước

Một mật độ gọn ([`../COMPONENTS.md`](../COMPONENTS.md) §2.2); không nhận `size`.

| Khoản | Token |
| --- | --- |
| Cao hàng tối thiểu | `--core-check-matrix-row-height` ← `--core-size-row-md` |
| Đệm ô | `--core-check-matrix-cell-padding` ← `--core-space-inset-lg` |
| Khe giữa các ô trong cột "Khác" | `--core-check-matrix-extra-gap` ← `--core-space-gap-md` |
| Bề rộng cột chung | Vừa ô tick và tiêu đề ngắn nhất có thể; không token riêng — cột tự co theo nội dung |
| Cột đầu (nhãn hàng) | Co theo nhãn dài nhất trong khung; chữ dài xuống dòng, không cắt |

Hàng có cột "Khác" nhiều ô thì ô đó xuống dòng khi hẹp, nên hàng có thể cao hơn `--core-check-matrix-row-height`. Chiều cao đổi theo **dữ liệu**, không theo trạng thái — xem mục *Ổn định bố cục*.

## Trạng thái

| Trạng thái | Xử lý | Áp dụng |
| --- | --- | --- |
| `default` | Đủ nhóm, đủ hàng; ô tick theo `value`; ô khác giá trị mốc mang dấu "đã đổi" — **chấm tròn nhỏ** ở góc trên phải ô tick, màu `--core-check-matrix-changed` ← `--core-color-bg-primary`, đường kính `--core-check-matrix-changed-size` (*Cần chốt* 5), bo `--core-radius-pill`, kèm chữ ẩn `chung.bangDanhDau.daDoi`; chấm là trang trí, không nhận chuột. Không còn dải ở mép đầu ô | Có |
| `hover` | Hàng dưới con trỏ tô `--core-check-matrix-row-hover-bg` ← `--core-color-bg-surface-hover` để dõi hàng; ô tick theo [`Checkbox.md`](./Checkbox.md). Hàng tiêu đề nhóm không đổi nền. Bọc `@media (hover: hover)` | Có |
| `focus-visible` | Theo [`Checkbox.md`](./Checkbox.md) cho từng ô; vùng cuộn nhận vòng `--core-focus-ring-width` màu `--core-focus-ring-color` khi được focus | Có |
| `active` | Theo [`Checkbox.md`](./Checkbox.md) | Có |
| `disabled` | Không áp dụng. Ô không đổi được luôn là `readonly` của [`Checkbox.md`](./Checkbox.md): vẫn nhận focus và đọc được lý do — `disabled` bỏ ô khỏi thứ tự `Tab` nên người dùng bàn phím không biết vì sao ô khoá | Không áp dụng |
| `loading` | `loading` khi **chưa** có `groups`: `<thead>` giữ, thân trống dưới [`BusyIndicator`](./BusyIndicator.md) hiện sau khoảng trễ LW14, `aria-busy="true"`. **Vùng thân cao tối thiểu `--core-check-matrix-busy-height`** (mặc định sáu lần `--core-size-row-md`, theo mã) và chỉ báo đặt giữa vùng thân — phần dưới hàng tiêu đề dính — để hàng tiêu đề không che chỉ báo. `loading` khi **đã** có `groups` (tải lại sau lưu): giữ hàng cũ, mờ `--core-opacity-busy`, mọi ô `readonly` kèm lý do `chung.bangDanhDau.dangTaiLai`, `aria-busy="true"` — không quay lại thân trống. 🛑 Không cho bấm khi còn đang tải | Có |
| `error` | Hai nghĩa. **Tải hỏng:** nơi dùng truyền `errorTemplate` khác `null` → template thay thân, `<thead>` giữ. **Ô lỗi:** khoá ô ở `invalid` → viền lỗi của [`Checkbox.md`](./Checkbox.md) (`invalid`), câu lỗi do nơi dùng đặt ngoài bảng | Có |
| `empty` | `groups` rỗng và không `loading` → `emptyTemplate` thay thân, `<thead>` giữ cột đầu | Có |

## Token dùng

Tầng component `--core-check-matrix-*` đọc kèm mặc định ở `_token.scss` của component ([`../DESIGN.md`](../DESIGN.md) §6.5); spec gọi tên và nêu token ngữ nghĩa làm mặc định.

| Nhóm | Token |
| --- | --- |
| Tầng component | `--core-check-matrix-bg` ← `--core-color-bg-surface`; `-row-height` ← `--core-size-row-md`; `-cell-padding` ← `--core-space-inset-lg`; `-extra-gap` ← `--core-space-gap-md`; `-row-border` ← `--core-color-border-subtle`; `-row-hover-bg` ← `--core-color-bg-surface-hover`; `-group-bg` ← `--core-color-bg-canvas`; `-group-text` ← `--core-color-text-subtle`; `-changed` ← `--core-color-bg-primary`; `-changed-size` ← `--core-space-gap-lg` (*Cần chốt* 5); `-busy-height` ← `calc(var(--core-size-row-md) * 6)` |
| Chữ | `--core-color-text-default`, `--core-color-text-subtle` (dấu "—", dòng phụ của nhãn hàng), `--core-typography-body-md-*` (nhãn hàng, ô), `--core-typography-label-sm-*` (tiêu đề cột, tiêu đề nhóm), `--core-typography-caption-*` (dòng phụ) |
| Hình khối | `--core-border-width-default`; `--core-radius-pill` (chấm "đã đổi"); chấm đọc `--core-check-matrix-changed-size` |
| Xếp chồng, focus, chuyển động | `--core-z-sticky` (tiêu đề cột, cột đầu, nhãn nhóm dính), `--core-focus-ring-width`, `--core-focus-ring-color`, `--core-opacity-busy` |

Khung (viền, bo góc, bóng) **không** thuộc component: nơi dùng đặt bảng trong một bề mặt có sẵn — [`Card.md`](./Card.md) hay section của [`ObjectPage.md`](./ObjectPage.md).

## Responsive

| Điều kiện | Hành vi |
| --- | --- |
| Tổng bề rộng cột vượt khung | Vùng cuộn của bảng cuộn ngang; cột đầu ghim trái; nhãn nhóm nằm trong phần tử `position: sticky` bên trong ô `colspan` nên không trôi khỏi khung khi cuộn ngang |
| Nhiều hàng | Vùng cuộn cuộn dọc khi nơi dùng giới hạn chiều cao; tiêu đề cột dính đỉnh |
| Cột "Khác" hẹp | Các ô riêng xuống dòng trong ô, không tràn sang cột khác |
| < `$bp-xs` | Như trên; không chế độ thẻ, không ẩn cột |

**Ẩn đi đâu:** không thứ gì bị ẩn. Cột đầu ghim chiếm một phần bề rộng ở màn hẹp — cái giá để không mất mốc hàng.

## Accessibility

| Khoản | Yêu cầu |
| --- | --- |
| Cấu trúc | `<table>` gốc, `<caption>` ẩn thị giác mang `label`; một `<thead>` một hàng; mỗi nhóm một `<tbody>` mở bằng hàng `th scope="rowgroup"` trải hết số cột; mỗi hàng mở bằng `th scope="row"`; tiêu đề cột `th scope="col"`. **Không** `role="grid"` |
| Vùng cuộn | `role="region"`, `aria-label` = `label`, `tabindex="0"` — người dùng bàn phím cuộn được khi bảng rộng hơn khung |
| Ô của cột chung | [`Checkbox`](./Checkbox.md) `hideLabel`; tên truy cập từ khoá `chung.bangDanhDau.nhanO` ghép nhãn cột và nhãn hàng — đọc đủ nghĩa khi đi bằng `Tab`, không phụ thuộc trình đọc màn hình có đọc tiêu đề bảng hay không |
| Ô của cột "Khác" | [`Checkbox`](./Checkbox.md) có nhãn nhìn thấy (tên thao tác riêng); `describedBy` trỏ `id` của `th` hàng để nghe được hàng |
| Ô vắng | Dấu "—" `aria-hidden="true"` cộng chữ ẩn `chung.bangDanhDau.khongApDung` — duyệt bảng bằng phím của trình đọc màn hình nghe "Không áp dụng", không nghe ô trống |
| Ô khoá | `readonly` của [`Checkbox`](./Checkbox.md), lý do ở [`Tooltip`](./Tooltip.md) và nối tự động vào mô tả của ô |
| Dấu "đã đổi" | Không chỉ bằng màu: chữ ẩn `chung.bangDanhDau.daDoi` nối vào mô tả của ô; chấm chỉ là trang trí (phần tử giả, không có trong cây trợ năng). Chế độ màu cưỡng bức (`forced-colors: active`) bỏ màu nền tác giả, nên chấm tô bằng `Highlight` để vẫn thấy |
| Tự bật, tự tắt theo cột bắt buộc | Một vùng `role="status"` `aria-live="polite"` ẩn thị giác, của chính component, đọc `chung.bangDanhDau.tuBat` hay `chung.bangDanhDau.tuBoHang`. Focus ở yên ô người dùng vừa bấm |
| Thứ tự `Tab` | Từng ô theo thứ tự DOM — hết hàng này sang hàng sau, trái sang phải, ô "Khác" cuối hàng; ô khoá vẫn nhận focus; ô vắng không nhận |
| Bàn phím | `Tab`, `Shift+Tab` đi giữa ô; `Space` đổi ô. Không phím mũi tên (*Cần chốt* 1) |
| `loading` | `aria-busy="true"` trên `<table>` |

## API

Checklist [`../../wiki-core/fe/05-component-library.md`](../../wiki-core/fe/05-component-library.md) §6.1 — đúng tám dòng:

| # | Mục | Có / không áp dụng | Tên input, output, slot, khoá dịch, token hoặc lý do |
| --- | --- | --- | --- |
| 1 | Bốn quy ước | Có | `input()`, `model()` dạng hàm; `input.required` cho `groups`, `columns`, `label`; tên trung tính nghiệp vụ (`group`, `row`, `cell`, `column`); không `ViewChild` |
| 2 | Điểm mở rộng | Có | `emptyTemplate`, `errorTemplate` theo luật slot ở [`../COMPONENTS.md`](../COMPONENTS.md) §4 luật 2; khối đang tải do component vẽ |
| 3 | `ControlValueAccessor` | Không áp dụng | Giá trị là một tập khoá ô do trang giữ và gửi một lần; trang không đặt bảng trong một form Angular — `model()` `value` đủ |
| 4 | `input()`, `model()`, `output()` | Có | `model` cho `value`; còn lại `input()`; không `output()` riêng — mọi đổi đi qua `value` |
| 5 | Chuỗi qua khoá dịch | Có | Chữ cố định của component ở mục *Khoá i18n*; nhãn nhóm, hàng, cột, ô riêng, lý do khoá nơi dùng truyền **đã dịch** |
| 6 | Token tầng component | Có | `--core-check-matrix-*` — mục *Token dùng* |
| 7 | Harness | Có | `CheckMatrixHarness` (`hostSelector` `core-check-matrix`): `getGroups()`, `getRow({ label })` trả `{ getCell(columnKey), getExtra(label), isChanged(cellKey) }`; `toggle(cellKey)`; `isReadonly(cellKey)`; `getAnnouncement()` |
| 8 | API công khai ổn định | Có | Đổi tên input, khoá dịch, harness là thay đổi phá vỡ: mục *Dự án phải làm gì* của `CHANGELOG.md` ([`../../quy-uoc/repo-artifact.md`](../../quy-uoc/repo-artifact.md) §15.2) |

| Tên | Chiều | Kiểu | Mặc định | Ghi chú |
| --- | --- | --- | --- | --- |
| `label` | `input.required` | `string` | — | Tên bảng: `<caption>` và tên vùng cuộn |
| `rowHeaderLabel` | `input.required` | `string` | — | Tiêu đề cột đầu |
| `columns` | `input.required` | `readonly CheckMatrixColumn[]` | — | Cột chung theo thứ tự hiện. `CheckMatrixColumn` = `{ key: string; label: string }` |
| `extraColumnLabel` | `input` | `string` | `''` | Tiêu đề cột "Khác"; rỗng mà có hàng mang ô riêng thì bản dev báo lỗi |
| `groups` | `input.required` | `readonly CheckMatrixGroup[]` | — | `CheckMatrixGroup` = `{ key: string; label: string; rows: readonly CheckMatrixRow[] }`; `CheckMatrixRow` = `{ key: string; label: string; hint?: string; cells: Readonly<Record<string, CheckMatrixCell>>; extras: readonly CheckMatrixCell[] }` — `cells` khoá theo `CheckMatrixColumn.key`, cột không có khoá là ô vắng; `CheckMatrixCell` = `{ key: string; label: string; baseline: boolean; lockedReason?: string }` — `key` duy nhất trong cả bảng, `baseline` là giá trị mốc (lần tải gần nhất), `label` chỉ dùng cho ô riêng |
| `value` | `model` | `readonly string[]` | `[]` | Khoá các ô đang bật. Trang đặt bằng tập mốc khi tải; "Huỷ thay đổi" là trang đặt lại về tập mốc |
| `requiredColumn` | `input` | `string \| null` | `null` | Khoá cột bắt buộc — biến thể *Có cột bắt buộc*. `null` thì các ô độc lập — sai theo hướng an toàn: không tự đổi ô nào |
| `readonly` | `input` | `boolean` | `false` | Chỉ đọc cả bảng |
| `readonlyReason` | `input` | `string \| null` | `null` | Câu lý do của chỉ đọc cả bảng; thiếu khi `readonly` thì bản dev báo lỗi |
| `loading` | `input` | `boolean` | `false` | Mục *Trạng thái*, dòng `loading` |
| `invalid` | `input` | `readonly string[]` | `[]` | Khoá các ô tô viền lỗi |
| `emptyTemplate` · `errorTemplate` | `input` | `TemplateRef<unknown> \| null` | `null` | Luật slot ở [`../COMPONENTS.md`](../COMPONENTS.md) §4 luật 2 |

Component **dumb**: không gọi API, không biết quyền là gì — trang dựng `groups` từ dữ liệu và đọc `value` khi lưu.

### Khoá i18n

| Khoá | Câu | Chỗ dùng |
| --- | --- | --- |
| `chung.bangDanhDau.nhanO` | *Chờ duyệt:* {{cot}} — {{hang}} | Tên truy cập ô của cột chung |
| `chung.bangDanhDau.khongApDung` | *Chờ duyệt:* Không áp dụng | Chữ ẩn của ô vắng |
| `chung.bangDanhDau.daDoi` | đã đổi, chưa lưu — câu đã duyệt của khoá cũ `phanQuyen.o.daDoi`, đổi khoá | Chữ ẩn của ô đã đổi |
| `chung.bangDanhDau.dangTaiLai` | *Chờ duyệt:* Đang tải lại dữ liệu. | Lý do khoá mọi ô khi tải lại |
| `chung.bangDanhDau.tuBat` | *Chờ duyệt:* {{cot}} của {{hang}} cũng được bật. | Câu đọc lên khi tự bật ô cột bắt buộc |
| `chung.bangDanhDau.tuBoHang` | *Chờ duyệt:* Mọi ô của {{hang}} cũng được bỏ. | Câu đọc lên khi tắt ô cột bắt buộc kéo cả hàng |

## Ngoại lệ so với nguồn hình thức

Chuẩn đo: `lists-and-tables` và `toggles` đã dịch ([`../DESIGN.md`](../DESIGN.md) §1.2). Ô tick có dấu tick, không chỉ bằng màu (hàng 11, 53); ô tick đặt trong thân trang, không trong thanh công cụ (hàng 76); tiêu đề cột danh từ ngắn (hàng 51) — theo bảng dịch, không phải ngoại lệ.

| # | Chỗ | Nguồn hình thức | CoreAndSkill | Lý do | Vì sao |
| --- | --- | --- | --- | --- | --- |
| 1 | Bàn phím trong bảng | `lists-and-tables` — macOS: bảng là một điểm dừng, đi giữa hàng bằng phím mũi tên | Mỗi ô tick là một điểm dừng `Tab`; không phím mũi tên | `tro-nang` | Mỗi ô là một control độc lập có trạng thái riêng; bảng thường của web với control trong ô đi bằng `Tab` và trình đọc màn hình nghe đủ tên ô — không cần mẫu lưới của APG. Đánh đổi: bảng lớn nhiều điểm dừng (*Cần chốt* 1) |
| 2 | Tự bật, tự tắt theo cột bắt buộc | `toggles`: mỗi ô tick độc lập; phân cấp thể hiện bằng ô cha hỗn hợp | Ô cột bắt buộc là điều kiện của cả hàng, không có ô cha hỗn hợp | `nghiep-vu` | Người dùng chốt *tick một thao tác tự tick Xem* (ADR-0159 quyết định 2, Q7) |

## Ổn định bố cục, hiệu năng

- **Bố cục:** `loading`, `error`, `empty` thay **thân** bảng, `<thead>` giữ nguyên; tải lại chỉ đổi độ mờ. Dấu "đã đổi" là chấm vẽ bằng phần tử giả định vị tuyệt đối ở góc ô tick, không đổi bề rộng hay chiều cao ô. Tải lần đầu: vùng thân có chiều cao tối thiểu (mục *Trạng thái*, `loading`), khi dữ liệu về thân thay chỗ chiều cao đó bằng các hàng thật — đổi cao một lần lúc nạp, không đổi khi tương tác. Ô khoá, ô lỗi không đổi cỡ. Lý do khoá ở `Tooltip` là lớp nổi. Chiều cao hàng chỉ đổi theo dữ liệu (số ô riêng, nhãn dài), không theo trạng thái.
- **CSS:** tuân [ADR-0146](../../adr/0146-ngan-sach-hieu-nang-fe-co-trang-toi-da-100-dom-luoi-3000-do-cpu-4x-tren-may-dev-cam-backdrop-filter-bong-hai-lop.md): không `backdrop-filter`, không bóng; tô nền hàng khi rê đổi tức thì; không hoạt cảnh.
- **Ngân sách DOM:** không ảo hoá hàng — mọi ô đã tải là ô tương tác, lưu phải phủ đủ. Số hàng bằng số màn cấp được qua vai trò; ngân sách DOM của lưới ở ADR-0146 áp cho bảng này. Đo khi có mã; vượt thì thành câu hỏi ở *Cần chốt*, không tự ảo hoá.

## Do / Don't

- ✅ Dựng hàng từ **danh mục** đầy đủ, kể cả ô chưa bật — hàng vắng là khoá không còn đường cấp ([`../../contracts/permissions.md`](../../contracts/permissions.md) §2 điểm 2).
- ✅ Trang giữ tập mốc và gửi đủ mọi ô khi lưu; component chỉ giữ `value`.
- ✅ Ô không đổi được là `readonly` kèm một câu lý do đúng ca.
- ❌ Không vẽ ô tick khoá cho ô vắng.
- ❌ Không ẩn hàng hay cột theo bề rộng.
- ❌ Không tự gửi, tự lưu khi người dùng bấm ô.
- ❌ Không đặt nút lưu trong component — nút lưu là của trang ([`ActionBar.md`](./ActionBar.md)).

## Cần chốt

| # | Câu hỏi | Ai trả lời được |
| --- | --- | --- |
| 1 | Bảng nhiều màn có nhiều điểm dừng `Tab`. Có cần phím mũi tên đi giữa ô (mẫu lưới APG, một điểm dừng) không? Đổi thì đổi cả bàn phím lẫn ngữ nghĩa bảng | Người dùng, sau khi thử bảng với số màn thật; `design-expert` ghi lại |
| 2 | Bật, tắt cả một hàng hay cả một nhóm bằng một ô (ô cha hỗn hợp, bảng dịch hàng 54) — nguồn chưa nói, spec không thêm | Người dùng |
| 3 | Duyệt các câu `*Chờ duyệt:*` ở mục *Khoá i18n* | Người dùng |
| 4 | Tên component `CheckMatrix` trung tính nghiệp vụ (bảng ô đánh dấu), không mang chữ "quyền", để đặt được ở `shared/components/` — thư mục không biết nghiệp vụ ([`../../wiki-core/fe/05-component-library.md`](../../wiki-core/fe/05-component-library.md) §3) | Người dùng xác nhận tên |
| 5 | **Đường kính chấm "đã đổi".** Bản xem trước vẽ chấm `0.5rem`; bảng token không có bậc kích thước tương ứng ở lớp ngữ nghĩa (`--core-size-*` ngữ nghĩa cho icon, control, hàng; bậc `0.5rem` chỉ có ở thang khoảng cách). Mã dùng `--core-check-matrix-changed-size` ← `--core-space-gap-lg` (token ngữ nghĩa của thang khoảng cách, giá trị `0.5rem`, dùng làm cỡ — không phải nghĩa của nó). Hai đường: giữ, hay thêm một bậc kích thước ngữ nghĩa cho chấm trạng thái (mở rộng bảng token ở [`../DESIGN.md`](../DESIGN.md) §6). Ngoài ra bảng token chưa có nhóm `check-matrix` cho tầng component (cùng việc với các nhóm khác của §12) | Người dùng; rồi `design-expert` ghi bảng token |

## Lịch sử quyết định

| Ngày | Giá trị cũ → giá trị mới | Vì sao |
| --- | --- | --- |
| 2026-11-18 (lượt dọn sau thi công) | Nhãn cột chuẩn của nơi dùng: `vaiTro.quyen.thaoTac.<action>` → khoá chung `permission.action.<action>` (ghi ở bảng *Có thật hôm nay*, spec màn đã sửa); bề rộng dải "đã đổi": `--core-border-width-strong` → token tầng component `--core-check-matrix-changed-width` ← `--core-border-width-2` | Card `permissions.md` §1 quy định khoá chung; `--core-border-width-strong` đã gỡ khỏi bảng token nên spec cũ trỏ vào token không có — mã dùng `--core-border-width-2`; câu hỏi có thêm token ngữ nghĩa ở *Cần chốt* 5 |
| 2026-11-18 (lượt sau, người dùng xem bản xem trước) | Dấu ô "đã đổi": dải nhấn ở mép đầu ô, rộng `--core-check-matrix-changed-width` ← `--core-border-width-2`, vẽ bằng ảnh nền → **chấm tròn** nhỏ màu chính `--core-check-matrix-changed` ở góc trên phải ô tick, đường kính `--core-check-matrix-changed-size`; `forced-colors`: chấm `Highlight`; chữ ẩn giữ nguyên. Dòng "code lệch spec — dải vẽ bằng ảnh nền" bỏ vì dải không còn. Tải lần đầu: vùng thân không có chiều cao tối thiểu → `--core-check-matrix-busy-height`, chỉ báo giữa vùng thân | Người dùng chọn biến thể (c) của bản xem trước 2026-11-18 (a: không đánh dấu; b: nền ô nhạt; c: chấm góc); lỗi quan sát được ở bản xem trước: khung chỉ cao bằng hàng tiêu đề cộng một dòng nên hàng tiêu đề dính che vòng quay |
