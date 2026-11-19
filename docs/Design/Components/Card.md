---
kind: luat
scope: core
verified: chua-doi-chieu
---

# Card

🚧 **ĐÃ CHỐT — ĐANG THI CÔNG.** Mã `card` đã về ở lô 2 (đọc mã 2026-11-13) — `core-card` và `core-stat`; spec viết đè hình thức ngày 2026-11-13 theo [ADR-0143](../../adr/0143-nguon-hinh-thuc-ios-don-gian-tu-dung-tren-token-va-cdk-bo-fiori-nxt-ha-co-tep-sinh-go-cong-cu-chep-mat-do-gon-menu-thu-hep.md). Chưa có người mở tệp này ra đối chiếu trọn với mã nên `verified:` giữ `chua-doi-chieu`; nhãn còn `🚧` vì nợ ở cột *Còn nợ → sẽ thành*.

**Hình đích (ADR-0143):** thẻ `--core-color-bg-surface` nổi trên `--core-color-bg-canvas`, bo `--core-radius-container`, bóng `--core-elevation-card`, **không viền** (theme tối: bóng là viền sáng mảnh); tiêu đề `--core-typography-heading-xs-size`/`-weight`; hover của thẻ bấm được đổi nền **tức thì**; vòng focus là bóng quanh phần tử. Nội dung từng thẻ ở các màn giữ nguyên.

| Mục trong spec | Có thật hôm nay (đọc mã 2026-11-13) | Còn nợ → sẽ thành |
| --- | --- | --- |
| Lớp, kiểu | `src/FE/src/app/shared/components/card/src/card.ts`, chuỗi `selector: 'core-card',`, chuỗi `export class CoreCard`, chuỗi `selector: 'core-stat',`, chuỗi `export class CoreStat`, chuỗi `export type CoreCardState = 'ready' \| 'loading' \| 'empty' \| 'error';` | Không còn nợ |
| Tiêu đề, cấp heading | `card/src/card.ts`, chuỗi `readonly title = input<string>();`, chuỗi `readonly headingLevel = input(2, { transform: numberAttribute });` — kiểu `number`, không phải `2 \| 3 \| 4` | Kiểu đóng `2 \| 3 \| 4` (`Cần chốt` 6) — `frontend-expert` |
| Chữ mặc định | `card/src/card.ts`, chuỗi `readonly viewAllLabel = input('Xem tất cả');`, chuỗi `readonly errorText = input('Không tải được dữ liệu. Hãy thử lại sau.');`, chuỗi `'Tăng'` — chữ trần trong mã. Khoá `chung.card.*`, `chung.stat.*` **chưa có** ở `src/FE/public/i18n/vi.json` (chỉ có `chung.dangTai`) | Mặc định `null` đọc khoá dịch, thêm khoá vào `vi.json` (luật F8, F23) — `frontend-expert` |
| Luật chờ khi tải | `card/src/card.ts`, chuỗi `coreDeferredLoading(computed(() => this.state() === 'loading'))`; mặc định `skeleton/src/skeleton.ts`, chuỗi `const delay = options.delay ?? 1000;`, chuỗi `const minDuration = options.minDuration ?? 500;` | Không còn nợ |
| Sáu khe chiếu | `card/src/card.ts`, chuỗi `select="[coreCardStatus]"`, chuỗi `select="[coreCardActions]"`, chuỗi `select="[coreCardKpi]"`, chuỗi `select="[coreCardStateAction]"`, chuỗi `select="[coreCardFooter]"`; chân ẩn khi rỗng: `card/src/card.css`, chuỗi `.core-card__footer-slot:empty {` | Không còn nợ |
| Hình thức | `src/FE/src/app/shared/components/card/src/card.scss`, chuỗi `box-shadow: var(--core-elevation-card);` và chuỗi `border-radius: tp.$radius;` | Chưa đối chiếu lại từng token với bảng *Token dùng* |
| Đệm `lg` | `card/src/card.css`, chuỗi `.core-card[data-padding='lg'] { --_pad: var(--core-space-section-sm); }` (đọc mã 2026-11-16) | `--core-space-inset-xl` (người dùng chốt 2026-11-16, `Cần chốt` 1) — `frontend-expert` |
| Giữ chỗ thân theo `state` | **Chưa có** (đọc mã 2026-11-16): không chuỗi `card-body-min-height` dưới `card/src/` | Token `--core-card-body-min-height` theo mục *Kích thước* — `frontend-expert` |
| Tên token stat | `card/src/card.css`, chuỗi `var(--core-stat-icon-bg,` — mã đọc nhóm `--core-stat-*` | Đổi sang `--core-card-stat-*` theo bảng *Token dùng* — `frontend-expert` |
| Icon | `card/src/card.ts`, chuỗi `name="error"`, chuỗi `name="inbox"`, chuỗi `name="slim-arrow-right"`, chuỗi `'trend-up'` — tên API ổn định, hình Lucide do `Icon` ([`../Icons.md`](../Icons.md)) | Không còn nợ |
| Harness | **Không có** — `grep -rln CardHarness src/FE/src/app` không in tệp nào | `frontend-expert`, `test-engineer` (`Cần chốt` 6) |
| Nơi dùng | `core-card` ở `platform/ho-so`, `platform/trang-chu`, `platform/quan-tri/phan-quyen`, trang trưng bày; liệt kê bằng `grep -rln "<core-card" src/FE/src/app --include=*.html`. `core-stat` chỉ ở trang trưng bày | Không còn nợ |

**Nền:** tự dựng — thuần trình bày: một bề mặt có bóng, không viền, có tiêu đề và vài khe nội dung; `core-stat` là một khối chữ cộng icon. Hành vi duy nhất ngoài trình bày là liên kết (`routerLink`) khi thẻ có đích — một directive Angular có sẵn, không thư viện UI, không CDK. Thư mục `src/FE/src/app/shared/components/card/`, chứa **hai** component: `core-card` (bề mặt gom nhóm, kiêm thẻ trang tổng quan) và `core-stat` (một chỉ số chính kèm xu hướng).

**Mốc nguồn:** HIG `boxes` (đọc 2026-11-16) cho bề mặt gom nhóm; thẻ điều hướng `link`/`clickable`, `core-stat`, `state` `loading`/`empty`/`error`: HIG không nói — suy diễn; giá trị: bản xem trước đã duyệt 2026-11-13, khối "Thẻ" (trắng nổi trên nền xám, bóng nhẹ); token: nhóm `--core-card-*`.

---

## Mục đích

Tách một khối nội dung thuộc về nhau khỏi nền trang thành **một bề mặt có ranh giới**, kèm tiêu đề và hành động riêng — và, trên trang tổng quan, làm lối vào một danh sách đã lọc sẵn.

## Khi nào dùng / khi nào KHÔNG dùng

| Dùng | Không dùng |
| --- | --- |
| Khối nội dung độc lập trên nền trang: một hồ sơ, một section của form dài, một panel danh sách | 🛑 **Card trong card.** Hai lớp viền lồng nhau tạo khung tranh, không tạo phân cấp. Bên trong card dùng tiêu đề phụ, đường kẻ và khoảng cách (`core-stack` của [`Layout.md`](./Layout.md)) |
| Đóng khung một bảng kèm tiêu đề và tổng số (`padding="none"`) | 🛑 Bọc **mọi thứ** trên trang trong card cho "đẹp" — khi mọi thứ đều có khung thì không gì nổi lên |
| Thẻ trang tổng quan: xem trước vài mục hay một chỉ số, rồi đi tới danh sách đầy đủ đã lọc sẵn (`link`) | 🛑 Thông báo cần chú ý → [`Alert.md`](./Alert.md) |
| `core-stat` trong thân card, trong khe `[coreCardKpi]`, hay trong một dải chỉ số gọn phía trên bảng | 🛑 Nội dung nổi lên trên trang, chặn thao tác → [`Dialog.md`](./Dialog.md) |
| | 🛑 Màn xác thực → `AuthCard` (pha 4); nó có đệm, bo góc và cỡ chữ riêng |
| | 🛑 Thẻ trang tổng quan có trường nhập: thẻ chỉ để xem và đi tiếp; nhập liệu thuộc [`Dialog.md`](./Dialog.md) hay trang riêng |
| | 🛑 `clickable` khi thẻ có hơn một đích (danh sách có liên kết từng dòng, nút, menu) → `link` thường, tức liên kết "Xem tất cả" ở chân thẻ |
| | 🛑 Số liệu "hero" khổng lồ trên dashboard nghiệp vụ → dải `core-stat` gọn cộng bảng hay biểu đồ có ngữ cảnh |

## Biến thể

`core-card` **không có biến thể hình thức** — một bề mặt. Các cách dùng khác nhau ở **điều hướng** và **vùng đệm**:

| Kiểu điều hướng | Cấu hình | Dùng khi | Không dùng khi |
| --- | --- | --- | --- |
| Không điều hướng | không `link` | Section form, khối thông tin trong trang chi tiết | Thẻ trang tổng quan |
| Chân "Xem tất cả" | `link` | Thẻ danh sách hay bảng: từng dòng dẫn tới chi tiết, chân dẫn tới danh sách đầy đủ | — |
| Cả thẻ bấm được | `link` + `clickable` | Thẻ chỉ số hay tóm tắt có **một** đích, không phần tử tương tác bên trong | Thẻ có liên kết từng dòng, nút, menu |

| Vùng đệm (`padding`) | Dùng khi |
| --- | --- |
| `md` | **Mặc định.** |
| `lg` | Thẻ nội dung đọc nhiều |
| `none` | Bảng, danh sách tràn mép |

**Vì sao không còn biến thể `flat` và `interactive`:** `flat` (bỏ bóng, giữ viền) gần như không phân biệt được với `default` khi thẻ chỉ có bóng `--core-elevation-card` rất nhẹ; `interactive` bọc cả thẻ bằng `<button>` — hôm nay không màn nào dùng. Thẻ bấm được là liên kết tới một đích, nên dùng `<a>` (`clickable`), giữ được "mở tab mới" và menu chuột phải. Xem bảng hành vi hàng 7, 8.

### `core-stat`

Một chỉ số chính kèm xu hướng so với kỳ trước. `trend` chọn icon và chữ ẩn, `deltaTone` khai báo tốt hay xấu **riêng**, vì "tăng" không phải lúc nào cũng tốt:

| `trend` × `deltaTone` | Ví dụ |
| --- | --- |
| `up` + `neutral` | Tổng nhân viên tăng |
| `up` + `negative` | Tỉ lệ nghỉ việc tăng |
| `down` + `positive` | Số ngày nghỉ không phép giảm |
| `flat` + `neutral` | Không đổi |

## Kích thước

Card không phải control nên không dùng thang `--core-size-control-*`; kích thước là **mật độ đệm**. Một mật độ (gọn) — [`../DESIGN.md`](../DESIGN.md) §5.1.

| `padding` | Đệm thân | Ghi chú |
| --- | --- | --- |
| `md` | `--core-space-inset-lg` | Mặc định |
| `lg` | `--core-space-inset-xl` | Người dùng chốt 2026-11-16 — `--core-space-section-sm` nhỏ hơn `md` nên không dùng |
| `none` | 0 | Nội dung tự lo đệm |

**Giữ chỗ theo `state` (người dùng chốt 2026-11-16):** chiều cao thẻ **không đổi** khi `state` đổi giữa `loading`, `ready`, `empty`, `error`. Thân có chiều cao tối thiểu `--core-card-body-min-height` → mặc định `0` (thẻ tĩnh không bị ép cao); thẻ tải theo yêu cầu đặt nó bằng một token chiều cao có sẵn — hôm nay `--core-layout-scroll-region-min` (chưa có bậc riêng cho thân thẻ, `Cần chốt` 7). Nội dung `ready` ngắn hơn mức giữ chỗ thì khoảng trống ở đáy thân; dài hơn là lỗi của nơi dùng (giới hạn mục ở *Do / Don't*).

| Khoản | Token |
| --- | --- |
| Bo góc | `--core-card-radius` → `--core-radius-container` |
| Bóng, viền | Bóng `--core-elevation-card`; không viền |
| Khe giữa các phần của đầu thẻ | `--core-space-gap-xs`, `--core-space-gap-sm`, `--core-space-gap-md` |
| Tiêu đề | `--core-typography-heading-xs-size`/`-weight` ở mọi `headingLevel` — cấp heading quyết cấu trúc, không quyết cỡ chữ |
| Giá trị của `core-stat` | `--core-typography-heading-lg-size`/`-weight` |
| Liên kết "Xem tất cả" | Cao tối thiểu `--core-size-control-sm` — vùng bấm ≥ 24px |
| Vòng icon của stat | `--core-size-control-md` |

Bề rộng do lưới của trang quyết; card `min-inline-size: 0` nên co được trong `core-grid` ([`Layout.md`](./Layout.md)). Header xếp tiêu đề bên trái, bộ đếm cộng hành động bên phải; **bộ đếm không bao giờ bị cắt** — tiêu đề xuống dòng thay.

Ba phần, đều tuỳ chọn trừ thân:

| Phần | Nội dung | Ranh giới với phần kế |
| --- | --- | --- |
| Đầu | Tiêu đề (heading thật) + trạng thái + phụ đề + bộ đếm + hành động + chỉ số đầu thẻ. **Chỉ vẽ khi có `title`** | Khoảng đệm, không vạch |
| Thân | Nội dung chiếu mặc định | — |
| Chân | `[coreCardFooter]` hay liên kết "Xem tất cả" | Vạch `--core-card-divider` phía trên |

## Trạng thái

| Trạng thái | Xử lý | Áp dụng |
| --- | --- | --- |
| `default` | Nền `--core-card-bg` → `--core-color-bg-surface`, bo `--core-card-radius`, bóng `--core-elevation-card`, không viền; tiêu đề `--core-card-title-text` → `--core-color-text-strong`, phụ đề `--core-card-subtitle-text` → `--core-color-text-subtle` | Có |
| `hover` | **Chỉ khi `clickable`**, bọc `@media (hover: hover)`: nền `--core-card-bg-hover` → `--core-color-bg-surface-hover`, tiêu đề gạch chân; liên kết chân thẻ gạch chân. Đổi **tức thì**, không chuyển tiếp. Thẻ thường không phản ứng — một thẻ sáng lên khi rê chuột mà bấm không ăn là lời hứa suông | Có |
| `focus-visible` | **Chỉ khi `clickable`**: bóng `--core-focus-ring-width` màu `--core-focus-ring-color` quanh **cả thẻ** (liên kết tiêu đề phủ cả thẻ). Liên kết "Xem tất cả" có bóng riêng quanh chính nó | Có |
| `active` | **Không áp dụng.** Là liên kết, không có trạng thái nhấn riêng | — |
| `disabled` | **Không áp dụng.** Thẻ không bị khoá; đích mà người dùng không có quyền thì **bỏ `link`**. Bản cũ có `disabled` cho biến thể bấm được — hàng 7 bảng hành vi | — |
| `loading` | `state="loading"`: thân thay bằng ba thanh giữ chỗ `--core-card-skeleton-bg` → `--core-color-bg-placeholder`, nhịp `opacity` `--core-motion-duration-pulse` như [`Skeleton.md`](./Skeleton.md), khi `loading` kéo dài quá `delay` 1000ms, giữ tối thiểu `minDuration` 500ms — cùng luật chờ với `core-skeleton`; trước đó thân không vẽ thanh nào; `aria-busy="true"` trên thẻ đặt ngay, chữ ẩn `loadingText`; **đầu và chân giữ nguyên** (tiêu đề nói thẻ này là gì); bộ đếm và chỉ số đầu thẻ ẩn; chân "Xem tất cả" **vẫn hiện**. Không có vùng đọc-lên: trang tổng quan tải nhiều thẻ cùng lúc, thông báo từng thẻ sẽ ồn. **Tải lại khi đã có dữ liệu thì giữ nội dung cũ** (`state="ready"`), không thay bằng thanh giữ chỗ | Có — mã đã có luật chờ; nhịp nợ ở bảng đầu tệp |
| `error` | `state="error"`: icon `error` (hình `circle-exclamation-point`) màu `--core-card-error-icon` → `--core-color-icon-danger` + `errorText` + khe `[coreCardStateAction]` (nút "Thử lại" do nơi dùng đặt); ẩn bộ đếm; chân "Xem tất cả" vẫn hiện. **Thẻ không đổi nền hay bóng theo lỗi** — lỗi nằm ở icon và chữ | Có |
| `empty` | `state="empty"`: icon `inbox` màu `--core-card-state-icon` → `--core-color-icon-subtle` + `emptyText`; ẩn bộ đếm và chân "Xem tất cả"; đầu giữ nguyên | Có |

**Bộ đếm** "5/12" hiện khi có cả `count` lẫn `total`, `count < total` và `state` là `ready`; ẩn trong mọi trường hợp còn lại. Không rút gọn số ("5/1,2 nghìn" khó đọc) — dùng phân cách nghìn.

**Vì sao `loading` và `empty` giữ nguyên phần đầu:** phần đầu mang tiêu đề, thứ duy nhất cho người dùng biết khối này là gì. Thay cả thẻ bằng một khối xám làm họ mất chỗ đứng, và ở màn nhiều thẻ không phân biệt được thẻ nào đang tải.

Chuyển động: không có. Hover của thẻ bấm được đổi nền tức thì ([ADR-0149](../../adr/0149-dot-nay-chi-component-dung-chung-datagrid-moi-chua-go-table-data-table-be-hang-loat-va-xuat-theo-id-tam-hoan-bo-cuc-prototype-da-duyet.md) quyết định 8); thẻ **không animate lúc xuất hiện**; chỉ nhịp `opacity` của thanh giữ chỗ.

## Token dùng

> 📖 Giá trị: [`../DESIGN.md`](../DESIGN.md) §12.3. Card chưa có hàng ở §12.4 vì không có số đo cục bộ; tệp này chỉ gọi tên.

| Nhóm | Token → mặc định |
| --- | --- |
| Card — nền, hình | `--core-card-bg` → `--core-color-bg-surface`; `--core-card-bg-hover` → `--core-color-bg-surface-hover`; `--core-card-radius` → `--core-radius-container`; `--core-card-divider` → `--core-color-border-subtle`; `--core-card-body-min-height` → `0` (thẻ có `state` đặt `--core-layout-scroll-region-min`) |
| Card — chữ | `--core-card-title-text` → `--core-color-text-strong`; `--core-card-subtitle-text`, `--core-card-count-text`, `--core-card-state-text` → `--core-color-text-subtle`; `--core-card-link-text`, `--core-card-link-text-hover` → `--core-color-text-link`, `--core-color-text-link-hover` |
| Card — trạng thái | `--core-card-state-icon` → `--core-color-icon-subtle`; `--core-card-error-icon` → `--core-color-icon-danger`; `--core-card-skeleton-bg` → `--core-color-bg-placeholder` |
| Stat | `--core-card-stat-label-text` → `--core-color-text-subtle`; `--core-card-stat-value-text` → `--core-color-text-strong`; `--core-card-stat-positive-text`, `-negative-text`, `-neutral-text` → `--core-color-text-success`, `--core-color-text-danger`, `--core-color-text-subtle`; `--core-card-stat-icon-bg`, `-icon-color`, `-icon-radius` → `--core-color-bg-primary-subtle`, `--core-color-icon-primary`, `--core-radius-container` |

Tầng ngữ nghĩa đọc thẳng ([ADR-0133](../../adr/0133-css-component-doc-moi-token-ngu-nghia-khong-doc-nguyen-thuy-khong-doc-token-component-khac.md)):

| Nhóm | Token |
| --- | --- |
| Khoảng cách | `--core-space-inset-xs`, `--core-space-inset-md`, `--core-space-inset-lg`, `--core-space-inset-xl`, `--core-space-gap-xs`, `--core-space-gap-sm`, `--core-space-gap-md` |
| Kích thước | `--core-size-control-sm`, `--core-size-control-md`, `--core-size-icon-sm`, `--core-size-icon-md`, `--core-layout-scroll-region-min` (giữ chỗ thân thẻ có `state`) |
| Chữ | `--core-typography-heading-xs-size`, `--core-typography-heading-lg-size`, `--core-typography-body-sm-size`, `--core-typography-body-md-size`, `--core-typography-label-sm-size`, `--core-typography-label-md-size`, `--core-typography-caption-size` — mỗi vai kèm `-weight` |
| Hình, viền, bóng | `--core-radius-control`, `--core-border-width-default`, `--core-elevation-card` |
| Focus, chuyển động | `--core-focus-ring-width`, `--core-focus-ring-color`, `--core-motion-duration-pulse`, `--core-opacity-pulse` |

## Responsive

Component không có ngưỡng `$bp-*` riêng — bố cục thích ứng theo bề rộng vùng chứa.

| Điều kiện | Hành vi |
| --- | --- |
| Card trong `core-grid` | `min-inline-size: 0`, co theo cột; số cột do lưới quyết |
| Đầu thẻ hẹp | Tiêu đề, phụ đề **xuống dòng, không cắt**; bộ đếm giữ nguyên một dòng; hành động xuống dưới tiêu đề khi hết chỗ |
| Chân "Xem tất cả" | Cao tối thiểu `--core-size-control-sm` để vùng chạm ≥ 24px |
| Bảng rộng trong card `padding="none"` | Cuộn ngang **trong khung của nó**, không để cả trang cuộn ngang |

## Accessibility

| Khoản | Yêu cầu |
| --- | --- |
| Thẻ | Mặc định `<div>`, **không `role`**. 🛑 Không bọc cả card bằng `<a>` — đọc lẫn lộn cả nội dung — và không gắn `(click)` lên host |
| Tiêu đề | Heading thật (`<h2>`…`<h4>`) đúng cấp trong trang, do `headingLevel` — `h1` là tiêu đề trang. Component không đoán cấp. `id` ổn định lộ ra qua `headingId` (`card-<n>-title`) để `aria-labelledby` của nội dung bên trong trỏ tới |
| `region` | `region` bật thì card là landmark `region` có tên = tiêu đề; chỉ có hiệu lực khi có `title`. Chỉ cho vài khối chính, tên duy nhất trên trang — mười landmark cùng cấp là nhiễu |
| `clickable` | Mẫu "liên kết kéo giãn": `<a>` nằm **trong** heading, pseudo-element phủ cả thẻ để chuột bấm đâu cũng ăn; tên liên kết = tiêu đề; `aria-describedby` = phụ đề + trạng thái + chỉ số đầu thẻ, nên trình đọc đọc "Tổng nhân sự, liên kết, Tháng 10/2026, 1.284 người, Tăng 2,1%…". Đúng **một** điểm dừng `Tab`, vòng focus bao cả thẻ |
| Phần tử tương tác trong thẻ `clickable` | Cấm — bản dev ghi cảnh báo. Một vùng bấm lồng trong vùng bấm là hành vi không xác định, và bàn phím không thoát ra được (WCAG 4.1.2) |
| "Xem tất cả" | Tên = chữ hiển thị cộng tiêu đề thẻ (`aria-labelledby`), nên nhiều thẻ cùng có "Xem tất cả" vẫn phân biệt được (WCAG 2.4.4) và tên bắt đầu bằng chữ nhìn thấy (2.5.3) |
| Bộ đếm | Chữ "5/12" `aria-hidden`, kèm chữ ẩn "Hiển thị 5 trên 12 mục" (`.sr-only`) |
| `loading` | `aria-busy="true"` trên thẻ, đặt ngay khi `loading` bật, không đợi thanh giữ chỗ hiện; thanh giữ chỗ `aria-hidden`; chữ ẩn `loadingText`. Không `aria-live` — mỗi thẻ tự đọc khi tải xong thành một tràng thông báo |
| `core-stat` | Icon chính và icon xu hướng `aria-hidden`. Xu hướng đọc bằng **chữ ẩn** "Tăng" / "Giảm" / "Không đổi" đặt trước `delta`; màu tốt/xấu của `delta` luôn đi cùng chữ và icon (WCAG 1.4.1) |
| Chữ | Mọi chuỗi mặc định qua i18n (mục *Khoá i18n*); chuỗi của nơi dùng đã dịch — [`../../wiki-core/fe/08-i18n.md`](../../wiki-core/fe/08-i18n.md) |

Phím: `Tab`/`Shift+Tab` đi qua control trong đầu, thân, chân; thẻ `clickable` có đúng một điểm dừng; `Enter` trên liên kết tiêu đề hay "Xem tất cả" đi tới `link` (router).

## API

Hai lớp cùng tệp `card/src/card.ts`: `CoreCard` (`core-card`) và `CoreStat` (`core-stat`); kiểu `CoreCardState = 'ready' | 'loading' | 'empty' | 'error'` — xuất từ `card/public-api.ts`. 🚧 Mã khác bảng dưới ở kiểu `headingLevel` và chữ mặc định — bảng đầu tệp, `Cần chốt` 6.

### `core-card`

| Tên | Chiều | Kiểu | Mặc định | Ghi chú |
| --- | --- | --- | --- | --- |
| `title` | `input` | `string \| undefined` | không có | Không có thì **không có đầu thẻ** — kể cả hành động, chỉ số đầu thẻ, bộ đếm. Tên `title` theo mã (bản cũ của spec này đặt `heading`; đổi 2026-11-12 — phiên chính chốt theo uỷ quyền) |
| `subtitle` | `input` | `string \| null` | `null` | Bổ ngữ, kỳ, đơn vị: "Tháng 10/2026 \| người" |
| `headingLevel` | `input` | `2 \| 3 \| 4` | `2` | Cấp heading. Kiểu đóng, không nhận số khác |
| `padding` | `input` | `'none' \| 'md' \| 'lg'` | `'md'` | Phản ánh ra `data-padding` |
| `region` | `input` | `boolean` | `false` | Landmark `region` có tên. Mặc định `false`: quên khai thì không thêm landmark nào |
| `fill` | `input` | `boolean` | `false` | Chiếm phần chiều cao còn lại của cha dạng cột — cùng `[coreFill]` của [`Layout.md`](./Layout.md) |
| `link` | `input` | `string \| readonly unknown[] \| null` | `null` | Đích của thẻ (lệnh `routerLink`): thường là danh sách đầy đủ đã lọc sẵn. Có `link` mà không `clickable` → chân "Xem tất cả" |
| `queryParams` | `input` | `Params \| null` | `null` | Bộ lọc của danh sách đích |
| `clickable` | `input` | `boolean` | `false` | Cả thẻ là một liên kết tới `link`. Cần `title` và `link`; thân không chứa phần tử tương tác. Phản ánh ra `data-clickable` |
| `viewAllLabel` | `input` | `string \| null` | `null` | Chữ liên kết ở chân; `null` = khoá `chung.card.xemTatCa`. Nên nêu số và đối tượng: "Xem tất cả 12 đơn" |
| `count`, `total` | `input` | `number \| null` | `null` | Số mục đang hiện / tổng số. Bộ đếm theo điều kiện ở mục *Trạng thái* |
| `countLabel` | `input` | `string \| null` | `null` | Chữ ẩn của bộ đếm; `null` = khoá `chung.card.demChu`; `{{count}}`, `{{total}}` thay bằng số đã định dạng |
| `state` | `input` | `CoreCardState` | `'ready'` | Mặc định `'ready'`: quên khai thì thẻ hiện thân như thường. Phản ánh ra `data-state` |
| `loadingText` | `input` | `string \| null` | `null` | Chữ ẩn khi đang tải; `null` = khoá `chung.dangTai` |
| `emptyText` | `input` | `string \| null` | `null` | `null` = khoá `chung.card.trong`. Nên cụ thể: "Không có đơn chờ duyệt" |
| `errorText` | `input` | `string \| null` | `null` | `null` = khoá `chung.card.loi`. Nói chuyện gì xảy ra và làm gì tiếp |
| `headingId` | thuộc tính chỉ đọc | `string` | `card-<n>-title` | `id` của tiêu đề, cho `aria-labelledby` của nội dung bên trong |

**Khe nội dung** (nội dung chiếu; thuộc tính đánh dấu, không phải input):

| Khe | Chứa | Điều kiện |
| --- | --- | --- |
| (mặc định) | Thân | Ẩn khi `state` khác `ready` |
| `[coreCardActions]` | Nút, menu trong đầu thẻ, căn phải. Tối đa 2–3, nhiều hơn gom vào menu | Chỉ hiện khi có `title`; không dùng cùng `clickable` |
| `[coreCardStatus]` | [`Tag.md`](./Tag.md) cạnh tiêu đề | Không tương tác |
| `[coreCardKpi]` | `core-stat` không `label` — header số | Chỉ hiện khi có `title` và `state` là `ready` |
| `[coreCardStateAction]` | Nút dưới chữ của trạng thái `empty`/`error` ("Thử lại") | Không dùng cùng `clickable` |
| `[coreCardFooter]` | Chân thẻ: nút, ghi chú | Có vạch phân cách và đệm; ẩn khi rỗng |

Không có `output`. Hành động trong trạng thái lỗi do nơi dùng chiếu vào `[coreCardStateAction]` — nên không có nút "Thử lại" chết khi không ai lắng nghe. Card là component **dumb**: không biết nó đang tải hay lỗi, nơi gọi truyền `state` ([`../COMPONENTS.md`](../COMPONENTS.md) §5).

### `core-stat`

| Tên | Chiều | Kiểu | Mặc định | Ghi chú |
| --- | --- | --- | --- | --- |
| `label` | `input` | `string \| null` | `null` | "Tổng nhân viên". Bỏ khi stat nằm trong `[coreCardKpi]` — tiêu đề card đã là nhãn |
| `value` | `input.required` | `string` | — | Chuỗi **đã định dạng** bằng `format` (pha 3): "1.284", "18,6". Component không tự định dạng số |
| `unit` | `input` | `string \| null` | `null` | "người", "₫", "tỷ ₫" |
| `icon` | `input` | `CoreIconName \| null` | `null` | Icon trong vòng bo, trang trí |
| `delta` | `input` | `string \| null` | `null` | Đã định dạng: "2,1%". Không có thì không hiện dòng thay đổi |
| `trend` | `input` | `'up' \| 'down' \| 'flat'` | `'flat'` | Chọn icon và chữ ẩn |
| `deltaTone` | `input` | `'positive' \| 'negative' \| 'neutral'` | `'neutral'` | Tốt/xấu khai báo riêng. Mặc định trung tính: quên khai thì không tô xanh hay đỏ sai |
| `caption` | `input` | `string \| null` | `null` | Kỳ so sánh: "so với tháng trước" |

### Điểm mở rộng

Thân, hành động, trạng thái, chỉ số đầu thẻ, chân đều là **nội dung chiếu** — không input mang chuỗi cho những chỗ chứa component con. `ng-template`: không áp dụng — không danh sách dữ liệu do card quyết.

### Checklist API — [`../../wiki-core/fe/05-component-library.md`](../../wiki-core/fe/05-component-library.md) §6.1, luật F70

| # | Mục | Ở `Card` |
| --- | --- | --- |
| 1 | Bốn quy ước | Có: `input()` dạng hàm; `input.required` chỉ cho `value` của `core-stat`; tên trung tính nghiệp vụ; không `ViewChild` |
| 2 | Điểm mở rộng | Có: sáu khe chiếu ở bảng trên. `ng-template`: không áp dụng |
| 3 | `ControlValueAccessor` | Không áp dụng — không phải control form |
| 4 | `input()`, `model()`, `output()` | Có: toàn `input()`; không `model()`; không `output()` — lý do ở đoạn dưới bảng khe |
| 5 | Chuỗi ghi đè qua khoá dịch | Có: bảy chuỗi mặc định — mục *Khoá i18n* |
| 6 | Token tầng component | Có: nhóm `--core-card-*` cho card, `--core-card-stat-*` cho stat — bảng *Token dùng* |
| 7 | Harness | Có — mục dưới |
| 8 | API công khai ổn định | Đổi tên hay kiểu một input, bỏ một khe hay một khoá dịch là thay đổi phá vỡ: mục *Dự án phải làm gì* trong `CHANGELOG.md` ([`../../quy-uoc/repo-artifact.md`](../../quy-uoc/repo-artifact.md) §15.2). Lượt này đã đổi `loading` → `state`, `description` → `subtitle`, `[slot=…]` → `[appCard…]`, bỏ `variant`, `size`, `disabled`, `activated` |

### Khoá i18n

| Khoá | Câu | Dùng ở |
| --- | --- | --- |
| `chung.card.xemTatCa` | Xem tất cả | Chữ liên kết ở chân thẻ khi `viewAllLabel` là `null` |
| `chung.card.demChu` | Hiển thị {{count}} trên {{total}} mục | Chữ ẩn của bộ đếm |
| `chung.card.trong` | Chưa có dữ liệu | Trạng thái `empty` khi `emptyText` là `null` |
| `chung.card.loi` | Không tải được dữ liệu. Hãy thử lại sau. | Trạng thái `error` khi `errorText` là `null` |
| `chung.dangTai` | Đang tải… | Có sẵn — chữ ẩn của trạng thái `loading` khi `loadingText` là `null` |
| `chung.stat.tang`, `chung.stat.giam`, `chung.stat.khongDoi` | Tăng · Giảm · Không đổi | Chữ ẩn xu hướng của `core-stat` |

Khoá mới thêm vào cả `vi.json` lẫn mọi ngôn ngữ khác của tầng `public/i18n/` cùng lượt dựng (luật F23). Dự án hạ nguồn ghi đè bằng khai lại đúng khoá ở tầng dự án.

### Harness

| Lớp | `hostSelector` | Thành viên |
| --- | --- | --- |
| `CardHarness` | `core-card` | `with({ heading?, state? })`; `getHeading()`, `getHeadingLevel()`, `getSubtitle()`, `getState()`, `isBusy()`, `isClickable()`, `getCount()`, `getViewAllLink()` (`href` và tên), `getStateText()`, `hasFooter()` |
| `StatHarness` | `core-stat` | `with({ label? })`; `getLabel()`, `getValue()`, `getUnit()`, `getDelta()` (kèm chữ xu hướng), `getTrend()` |

## Danh sách hành vi của bản cũ và phân loại

[ADR-0131](../../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) quyết định 17, [`../../wiki-core/fe/05-component-library.md`](../../wiki-core/fe/05-component-library.md) §11.2. Nguồn: spec `Card` cũ, mã `card.component.*` (không có unit test riêng), các màn dùng `core-card`, lưới giao diện.

Viết tắt tệp ca, dưới `src/FE/`: **[CT-DT]** = `src/app/platform/quan-tri/nguoi-dung/pages/chi-tiet/chi-tiet-nguoi-dung.page.dang-tai.spec.ts`; **[CT]** = `src/app/platform/quan-tri/nguoi-dung/pages/chi-tiet/chi-tiet-nguoi-dung.page.spec.ts`; **[HS]** = `src/app/platform/ho-so/pages/ho-so/ho-so.page.spec.ts`; **[E-HS]** = `e2e/man/03-ho-so-ca-nhan.spec.ts`.

| # | Hành vi của bản cũ | Phân loại | Ca đang ghim |
| --- | --- | --- | --- |
| 1 | `title` ra heading thật `<h2>`/`<h3>`/`<h4>` theo `headingLevel`, mặc định 2; không có thì không có phần đầu | **giữ** | [CT] `.card__tieu-de` đọc đúng tiêu đề từng thẻ (dòng ghim `the.map((t) => t.querySelector('.card__tieu-de')…`) — đổi selector sang lớp tiêu đề của thẻ mới, không đổi chuỗi mong đợi |
| 2 | Ba cỡ `sm`/`md`/`lg` (đệm thân `--sp-5`/`--sp-6`/`--sp-8`) | **bỏ có chủ đích.** `size` thành `padding` `none`/`md`/`lg` theo NXT; hôm nay không nơi dùng nào truyền `size` | *chưa có ca* |
| 3 | `loading` chỉ đặt `aria-busy` trên thân; trang cha tự ghép skeleton vào ô mặc định; tải lại khi đã có dữ liệu thì giữ nguyên nội dung | **giữ.** `state="loading"` tự vẽ thanh giữ chỗ, đầu thẻ ở nguyên, `aria-busy`; tải lại khi đã có dữ liệu → `state="ready"`. Nơi dùng đổi `[loading]="true"` + skeleton tự ghép thành `state="loading"` | [CT-DT] `chưa có dữ liệu → hai Card ở trạng thái loading (aria-busy) kèm skeleton`; `tải lại sau thao tác khi đã có dữ liệu → giữ nguyên hai thẻ, không thay bằng skeleton (Screens/10 §Tải lại)` — đổi phép đo: `aria-busy` đặt trên thẻ (host) chứ không trên thân, skeleton là thanh giữ chỗ của thẻ chứ không `app-skeleton-loader`; ca thứ hai giữ nguyên ý |
| 4 | Lỗi tải: nơi dùng ghép `NoticeBanner` `danger` (bản cũ đã rút, thay bằng [`Alert.md`](./Alert.md)) + "Thử lại" vào ô mặc định của thẻ; thẻ không có input `error` | **giữ ý, đổi cách.** `state="error"` cộng `[coreCardStateAction]` đặt nút "Thử lại". Chữ lỗi và tiêu đề lỗi do nơi dùng truyền `errorText`; thẻ **không** có tiêu đề lỗi riêng — nơi dùng muốn tiêu đề lỗi thì đặt `[coreCardStatus]`/`heading`. *Hỏi nghiệp vụ không có:* câu lỗi là câu dịch hiện có | [CT] `lớp xuyên suốt (500) → CẢ HAI thẻ ở trạng thái error: tiêu đề cố định, không thân, có Thử lại`; `lỗi thường (422, mã khác NOT_FOUND) → thân mang câu dịch theo mã`; `bấm Thử lại → gọi lại GET chi tiết…`. [HS] `lớp xuyên suốt (500) → tiêu đề có, KHÔNG thân, nút Thử lại còn`; `5xx không envelope (503) → cũng không thân`; `lỗi ngoài lớp (mất kết nối, status 0) → thân là câu mất kết nối` — phép đo `core-card .notice-banner--danger` đổi sang `state="error"` của thẻ; khẳng định "tiêu đề / có thân / không thân / nút Thử lại" giữ nguyên |
| 5 | Thẻ có tiêu đề luôn là `<section aria-labelledby>` (vùng có tên) | **bỏ có chủ đích.** Mặc định không phải landmark; `region` bật khi một thẻ thật sự là khối chính. Cái giá: người dùng trình đọc màn hình mất danh sách landmark theo thẻ — vẫn còn danh sách heading | *chưa có ca* |
| 6 | Chân: slot `slot="footer"` có nền riêng, vạch phân cách, đệm; nút trong chân bấm được bằng bàn phím | **giữ.** `[coreCardFooter]` có bọc, vạch, đệm. Nơi dùng đổi `slot="footer"` thành `coreCardFooter`; **bỏ** nền riêng của chân (`surface-2`) — một bề mặt, một nền | [E-HS] `core-card [slot="footer"] button` nhấn `Enter` — đổi selector sang `[coreCardFooter] button`, giữ khẳng định |
| 7 | Biến thể `interactive`: `<button>` bọc cả thẻ, `disabled`, `activated`; không phát khi `disabled` hay `loading` | **bỏ có chủ đích.** Hôm nay không màn nào truyền `variant="interactive"`. Thẻ bấm được là liên kết tới một đích (`link` + `clickable`); hành động tại chỗ chưa có (`Cần chốt` #5) | *chưa có ca* |
| 8 | Biến thể `flat` (bỏ bóng, giữ viền) | **bỏ có chủ đích.** Không nơi dùng nào; NXT không có | *chưa có ca* |
| 9 | Viền luôn có, kể cả `flat`; viền không đổi sang đỏ khi lỗi | **bỏ có chủ đích** — thẻ không viền (ADR-0143); vế "không đổi theo lỗi" vẫn đúng | *chưa có ca* |
| 10 | Phụ đề `description` dưới tiêu đề | **giữ**, đổi tên `subtitle`. Hôm nay không nơi dùng nào truyền | *chưa có ca* |
| 11 | Card không lồng trong card; `Badge` hay `Avatar` trong chân do nơi gọi bật `onSurface2` | **giữ** luật không lồng. **bỏ có chủ đích** `onSurface2` — chân không còn nền `surface-2` nên không còn lý do (hàng 7 của [`Tag.md`](./Tag.md)) | *chưa có ca* |
| 12 | Không `aria-live` trên thẻ đang tải | **giữ** | *chưa có ca* |

Việc cho `test-engineer` ở lượt thay: đổi phép đo của các ca ở hàng 1, 3, 4, 6; viết các ca *chưa có ca* ở unit test của component mới — trạng thái `state`, bộ đếm, `clickable`, cảnh báo dev khi thẻ bấm được chứa phần tử tương tác.

## Ngoại lệ so với nguồn hình thức

Không có. Chuẩn đo là `boxes` đã dịch ([`../DESIGN.md`](../DESIGN.md) §1.2); chữ mặc định qua khoá dịch và `headingLevel` kiểu đóng là luật mã (F8, kiểu), không phải chỗ khác HIG.

`boxes` khuyên: hộp nhỏ so với khung chứa, không lồng hộp trong hộp, tiêu đề ngắn nói nội dung, viết hoa chữ đầu câu cho tiêu đề. Thẻ theo cả bốn: không lồng card trong card, không bọc mọi thứ, tiêu đề 1–4 từ ở *Do / Don't*, viết hoa chữ đầu câu (hàng 73 của bảng dịch, LW10). Mục macOS của `boxes` nói tiêu đề nằm trên hộp **theo mặc định** của control hệ thống — mặc định của một control, không phải điều `boxes` đòi — nên tiêu đề nằm trong bề mặt thẻ, ở phần đầu, không là chỗ khác HIG. `core-stat`, thẻ điều hướng, ba `state`: HIG không có trang — suy diễn, không có chuẩn để đo.

## Ổn định bố cục, hiệu năng

- **Bố cục:** `loading`, `empty`, `error` giữ nguyên đầu và chân thẻ, chỉ thân đổi nội dung; thẻ `fill` giữ chiều cao nhờ cha. Thẻ có `state` giữ thân cao tối thiểu `--core-card-body-min-height` (mục *Kích thước*) nên đổi `state` không đổi chiều cao thẻ, không đẩy phần bên dưới; số đo giữ chỗ còn mượn token có sẵn (`Cần chốt` 7). Hover, focus không đổi cỡ thẻ.
- **Hiệu năng:** [ADR-0146](../../adr/0146-ngan-sach-hieu-nang-fe-co-trang-toi-da-100-dom-luoi-3000-do-cpu-4x-tren-may-dev-cam-backdrop-filter-bong-hai-lop.md) — không `backdrop-filter`; một bóng `--core-elevation-card`; chuyển động chỉ `opacity` của thanh giữ chỗ. Card không có danh sách riêng nên không có ngân sách DOM.

## Do / Don't

- ✅ Tiêu đề là danh từ ngắn nêu góc nhìn của thẻ, 1–4 từ: "Đơn chờ duyệt", "Hợp đồng sắp hết hạn". Bổ ngữ đặt ở phụ đề, không nhồi vào tiêu đề.
- ✅ Dùng một khuôn tiêu đề nhất quán cho mọi thẻ trên một trang.
- ✅ **Không đặt số vào tiêu đề**: số đi vào bộ đếm, chỉ số đầu thẻ, hay chân "Xem tất cả 12 đơn".
- ✅ Nội dung thẻ chỉ dữ liệu liên quan nhất: danh sách ≤ 5 mục (≤ 3 nếu mỗi mục nhiều dòng), bảng ≤ 3–4 cột × ≤ 5 hàng.
- ✅ `emptyText` nói cụ thể không có gì ("Không có đơn chờ duyệt"); `errorText` nói chuyện gì xảy ra và làm gì tiếp.
- ✅ `deltaTone` phản ánh ý nghĩa nghiệp vụ, không phải hướng mũi tên.
- ✅ Chọn `headingLevel` đúng cấu trúc trang.
- ✅ Giữ phần đầu khi thân `loading`, `error`, `empty`.
- ❌ Không lồng card trong card.
- ❌ Không làm cả thẻ bấm được bằng `<div (click)>`; không đặt nút hay liên kết trong thẻ `clickable`.
- ❌ Không thêm viền hay đổi nền thẻ theo trạng thái — lỗi nằm ở icon và chữ.
- ❌ Không đặt thẻ trên nền cùng màu bề mặt — thẻ `--core-color-bg-surface` nổi trên `--core-color-bg-canvas`.
- ❌ Không để `core-stat` tự định dạng số — truyền chuỗi đã định dạng.
- ❌ Không dùng `core-stat` cho "hero number" khổng lồ trên dashboard nghiệp vụ.

## Cần chốt

| # | Câu hỏi | Ai trả lời được |
| --- | --- | --- |
| 1 | **Đã trả lời 2026-11-16 (người dùng):** `padding="lg"` dùng `--core-space-inset-xl` | Đã trả lời |
| 2 | Thẻ có `link` (chân "Xem tất cả") lẫn `[coreCardFooter]`: hai chân cùng lúc? Cả hai đều có vạch — thứ tự và khoảng cách giữa chúng chưa chốt | `design-expert`, khi dựng ca đầu tiên có cả hai |
| 3 | `core-stat` có qua phép thử Core ở [`../CLAUDE.md`](../CLAUDE.md) §1 không? Chính mục đó lấy "ô số liệu có nhãn, giá trị, biến động, dùng cho dashboard chỉ số" làm ví dụ của component **nghiệp vụ**. `core-stat` NXT không mang chữ nghiệp vụ nào và nằm trong cùng entry point `card`, nên spec này giữ nó ở Core; nếu bị loại thì tách ra, không bỏ cả entry | Người dùng, hay `architect` |
| 4 | **Đã hết:** `--core-color-bg-muted` và `--core-color-bg-placeholder` cùng giá trị ở [`../DESIGN.md`](../DESIGN.md) §12.3; `--core-card-skeleton-bg` đọc `--core-color-bg-placeholder` như [`Skeleton.md`](./Skeleton.md) | Đã trả lời |
| 5 | Thẻ `clickable` thay cho biến thể `interactive` dạng nút của bản cũ; hôm nay không nơi dùng nào. Ca "thẻ bấm được mở một hộp thoại, không điều hướng" (hành động tại chỗ) chưa có chỗ trong API | Dự án đầu tiên có lưới thẻ cần hành động tại chỗ |
| 6 | Mã khác spec ở ba chỗ: **(a)** `headingLevel` kiểu `number`, spec `2 \| 3 \| 4`; **(b)** chữ mặc định trần, spec `null` đọc khoá `chung.card.*`, `chung.stat.*`; **(c)** không `CardHarness`, `StatHarness`. Khuyến nghị: theo spec cả ba | `frontend-expert` (a, b); `test-engineer` quyết (c) |
| 7 | Người dùng chốt 2026-11-16: chiều cao thẻ theo `state` giữ chỗ cố định. Còn thiếu **số đo**: [`../DESIGN.md`](../DESIGN.md) §12.4 chưa có chiều cao thân thẻ; spec mượn `--core-layout-scroll-region-min` (token "chiều cao tối thiểu vùng cuộn", không phải của thẻ). Giữ mượn, hay thêm một bậc ngữ nghĩa cho thân thẻ? **Khuyến nghị:** thêm bậc riêng khi có màn dashboard đầu tiên cho số đo thật — thêm token là mở rộng hệ token | Người dùng |

## Lịch sử quyết định

| Ngày | Giá trị cũ → giá trị mới | Vì sao |
| --- | --- | --- |
| 2026-11-11 | Bo, nền thẻ theo NXT → bo, nền thẻ theo tham số Horizon của thẻ; thẻ giữ khung giữ chỗ, nơi khác không | Fiori `sap.f.Card` (lô 0b) |
| 2026-11-11 | Bảng *Độ lệch so với NXT* → bảng *Ngoại lệ so với Fiori* | Thứ bậc Fiori → NXT (ADR-0139, ADR-0140) |
| 2026-11-12 | Spec ghi lớp `CardComponent`, `StatComponent`, kiểu `CardState` → `CoreCard`, `CoreStat`, `CoreCardState` của tệp sinh | Mã lô 2 là tệp sinh, tên theo NXT đổi tiền tố (ADR-0139 quyết định 8). Phiên chính chốt theo uỷ quyền 2026-11-12 |
| 2026-11-12 | Input `heading` → `title` (theo mã sinh, nơi dùng đã truyền `[title]`); tám chữ mặc định qua khoá dịch; `headingLevel` kiểu đóng `2 \| 3 \| 4`; chân thẻ có bọc, vạch, đệm; bảng *có thật hôm nay* đổi từ "Lệch spec" sang "Không còn nợ", còn thiếu harness | Mã đã về (đợt 1 component); phiên chính chốt theo uỷ quyền 2026-11-12 |
| 2026-11-13 | Bo, viền theo tham số Horizon của thẻ, bóng `--core-elevation-raised`, đầu thẻ `heading-xs` theo `sap.f.Card`, hover đổi nền có chuyển tiếp, ba bảng ngoại lệ → bo `--core-radius-container`, không viền, bóng `--core-elevation-card`, hover tức thì; dòng *Mốc nguồn* thay *Nguồn gốc*, *Mốc Fiori*; hết các ngoại lệ của thẻ | ADR-0143, ADR-0149 quyết định 8; DESIGN.md §5.1 |
| 2026-11-16 | Đệm `lg` đề xuất → `--core-space-inset-xl`; chiều cao thẻ đổi theo `state` → giữ chỗ cố định bằng `--core-card-body-min-height` (số đo mượn token có sẵn) | Người dùng chốt `Cần chốt` 1, 7 |
| 2026-11-16 | Dòng *Mốc nguồn* trỏ bản xem trước → HIG `boxes` (phần gom nhóm), suy diễn cho phần còn lại; bảng ngoại lệ "Không có" đo theo `boxes`. Giá trị, hành vi không đổi | ADR-0153 quyết định 11, 12 |
