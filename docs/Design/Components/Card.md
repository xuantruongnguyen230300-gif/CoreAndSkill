---
kind: luat
scope: core
verified: chua-doi-chieu
---

# Card

🚧 **ĐÃ CHỐT — ĐANG THI CÔNG.** Mã `card` đã về ở lô 2 (đọc mã 2026-11-13) — `core-card` và `core-stat`; spec viết đè hình thức ngày 2026-11-13 theo [ADR-0143](../../adr/0143-nguon-hinh-thuc-ios-don-gian-tu-dung-tren-token-va-cdk-bo-fiori-nxt-ha-co-tep-sinh-go-cong-cu-chep-mat-do-gon-menu-thu-hep.md). **Đọc lại mã 2026-11-19 sau lượt W2 của `frontend-expert`:** `headingLevel` kiểu đóng, chữ mặc định qua khoá dịch, `CardHarness`, đệm `lg`, giữ chỗ thân thẻ, tên token `--core-card-stat-*`, input `iconTone` đã về mã; thiếu `StatHarness`. Ca W3 chạy xanh 2026-11-22. Chưa có người mở tệp này ra đối chiếu trọn với mã nên `verified:` giữ `chua-doi-chieu`; nhãn còn `🚧` vì nợ ở cột *Còn nợ → sẽ thành* (`StatHarness`). **Bộ Pastel (2026-11-23, chỉ trên nhánh dự án) đã vào mã (đọc 2026-11-23), kính chưa qua phép đo cuộn:** thẻ thường mang kính mờ có nền đặc dự phòng; thẻ số liệu nền chuyển sắc theo tông, **không** làm mờ; ô biểu tượng tròn chuyển sắc — các hàng *Bộ Pastel* cuối bảng dưới.

**Hình đích bộ Pastel** ([ADR-0170](../../adr/0170-nhanh-du-an-thay-navy-dong-bang-bo-pastel-hai-che-do-nen-chu-trang-6e4efb-nen-trang-co-trang-tri-thanh-ben-chuyen-sac-vien-thuoc-component-giu-api.md) cho màu, thẻ số liệu; [ADR-0171](../../adr/0171-nhanh-du-an-backdrop-filter-chi-o-core-card-tru-the-so-lieu-nen-dac-du-phong-do-cuon-tren-gpu-theo-adr-0146-va-thu-tay-khong-dat-thi-lui-cong-f79-chi-mien-card.md) cho kính — quyết định 2 bề mặt, 3 khuôn dự phòng, 4 phép đo, 5 lùi theo từng bề mặt, 6 cổng F79): thẻ nổi trên nền trang có lớp trang trí, bo `--core-radius-container` (16 từ ADR-0170), nền trong suốt làm mờ phía sau khi trình duyệt cho phép, nền đặc `--core-color-bg-surface` khi không; bóng `--core-elevation-card` là viền sáng mảnh vẽ bằng bóng trong cộng một lớp bóng mềm. Thẻ số liệu (thẻ không tiêu đề, chỉ chứa một `core-stat`) thay nền kính bằng dải chuyển sắc theo tông. Mục *Trạng thái* dòng `default`, mục *`core-stat`*.

**Hình đích (ADR-0143):** thẻ `--core-color-bg-surface` nổi trên `--core-color-bg-canvas`, bo `--core-radius-container`, bóng `--core-elevation-card`, **không viền** (theme tối: bóng là viền sáng mảnh); tiêu đề `--core-typography-heading-xs-size`/`-weight`; hover của thẻ bấm được đổi nền **tức thì**; vòng focus là bóng quanh phần tử. Nội dung từng thẻ ở các màn giữ nguyên.

| Mục trong spec | Có thật hôm nay (đọc mã 2026-11-13; hàng ghi 2026-11-19 đã đọc lại) | Còn nợ → sẽ thành |
| --- | --- | --- |
| Lớp, kiểu | `src/FE/src/app/shared/components/card/src/card.ts`, chuỗi `selector: 'core-card',`, chuỗi `export class CoreCard`, chuỗi `selector: 'core-stat',`, chuỗi `export class CoreStat`, chuỗi `export type CoreCardState = 'ready' \| 'loading' \| 'empty' \| 'error';` | Không còn nợ |
| Tiêu đề, cấp heading | `card/src/card.ts`, chuỗi `readonly title = input<string>();`, chuỗi `readonly headingLevel = input<2 \| 3 \| 4>(2);` — kiểu đóng (đọc mã 2026-11-19) | Không còn nợ |
| Chữ mặc định | `card/src/card.ts`, chuỗi `readonly viewAllLabel = input<string \| null>(null);`, chuỗi `readonly errorText = input<string \| null>(null);`, chuỗi `'chung.card.loi'`, chuỗi `'chung.stat.tang'` — mặc định `null` đọc khoá dịch. Khoá có ở `src/FE/public/i18n/vi.json` dưới `chung`: chuỗi `"xemTatCa": "Xem tất cả"`, chuỗi `"khongDoi": "Không đổi"` (đọc mã 2026-11-19; chỉ có `vi.json` trong `public/i18n/`) | Không còn nợ |
| Luật chờ khi tải | `card/src/card.ts`, chuỗi `coreDeferredLoading(computed(() => this.state() === 'loading'))`; mặc định `skeleton/src/skeleton.ts`, chuỗi `const delay = options.delay ?? 1000;`, chuỗi `const minDuration = options.minDuration ?? 500;` | Không còn nợ |
| Sáu khe chiếu | `card/src/card.ts`, chuỗi `select="[coreCardStatus]"`, chuỗi `select="[coreCardActions]"`, chuỗi `select="[coreCardKpi]"`, chuỗi `select="[coreCardStateAction]"`, chuỗi `select="[coreCardFooter]"`; chân ẩn khi rỗng: `card/src/_trang-thai.scss`, chuỗi `.core-card__footer-slot:empty {` (stylesheet nay là `.scss`, không còn `card.css`) | Không còn nợ |
| Hình thức | `src/FE/src/app/shared/components/card/src/card.scss`, chuỗi `box-shadow: var(--core-elevation-card);` và chuỗi `border-radius: tp.$radius;`. Tên và mặc định token ở `src/FE/src/app/shared/components/card/_token.scss`, chuỗi `$bg: var(--core-card-bg, var(--core-color-bg-surface));`, chuỗi `$radius: var(--core-card-radius, var(--core-radius-container));` khớp bảng *Token dùng* (đọc 2026-11-19) | Chưa đối chiếu từng dòng stylesheet đọc token nào |
| Đệm `lg` | `card/src/card.scss`, chuỗi `.core-card[data-padding='lg'] {`, chuỗi `--_pad: var(--core-space-inset-xl);` (đọc mã 2026-11-19; người dùng chốt 2026-11-16, `Cần chốt` 1) | Không còn nợ |
| Giữ chỗ thân theo `state` | **Đã về** (đọc mã 2026-11-19): `card/_token.scss`, chuỗi `$body-min-height: var(--core-card-body-min-height, 0);`; `card/src/_trang-thai.scss`, chuỗi `min-block-size: tp.$body-min-height;`; ca `card/src/card.harness.spec.ts`, ca `chiều cao thẻ KHÔNG đổi giữa ready, loading, empty, error (thân giữ chỗ)` | Không còn nợ — số đo mượn token có sẵn, *Cần chốt* 7 |
| Tên token stat | **Đã đổi** (đọc mã 2026-11-23): `card/_token.scss`, chuỗi `@function stat-icon-bg($tone) {` (token theo tông `--core-card-stat-icon-bg-<tông>`); không còn chuỗi `var(--core-stat-icon-bg,` dưới `card/` | Không còn nợ |
| Tông ô biểu tượng của `core-stat` (thêm 2026-11-19, [ADR-0165](../../adr/0165-nhanh-du-an-dat-navy-dong-nen-vua-lam-mac-dinh-bang-token-core-them-token-nhan-va-phan-loai-cho-tag-badge-avatar-the-so-lieu-khong-gop-ve-main.md) — chỉ trên nhánh dự án) | **Đã về** (đọc mã 2026-11-19): `src/FE/src/app/shared/components/card/src/card.ts`, chuỗi `readonly iconTone = input<StatIconTone>('brand');`, chuỗi `'[attr.data-icon-tone]': 'iconTone()'`; `src/FE/src/app/shared/components/card/_token.scss`, chuỗi `@function stat-icon-bg($tone) {`, chuỗi `@function stat-icon-bg-end($tone) {` (đọc mã 2026-11-23); `card/src/stat.scss`, chuỗi `&.core-stat[data-icon-tone='#{$tone}'] > .core-stat__icon {`. Kiểu `StatIconTone` khai nội bộ ở `card.ts`, không xuất ở `card/public-api.ts`. Trưng bày: `src/FE/src/app/platform/trung-bay/components/mau-card/mau-card.component.html`, chuỗi `[iconTone]="t"`. Ca W3 xanh 2026-11-22: `card/src/card.spec.ts`, `describe('CoreStat — iconTone (Card.md, ADR-0165)'`, ca `defaults to brand when iconTone is not given, and reflects every tone to data-icon-tone`, ca `the nine tones draw nine different icon circles (a tone that falls back to brand would repeat)` | Không còn nợ |
| Icon | `card/src/card.ts`, chuỗi `name="error"`, chuỗi `name="inbox"`, chuỗi `name="slim-arrow-right"`, chuỗi `'trend-up'` — tên API ổn định, hình Lucide do `Icon` ([`../Icons.md`](../Icons.md)) | Không còn nợ |
| Harness | **`CardHarness` có ở mã** (đọc 2026-11-19): `src/FE/src/app/shared/components/card/card.harness.ts`, chuỗi `export class CardHarness`; xuất ở `card/public-api.ts`, chuỗi `export { CardHarness } from './card.harness';`; ca `card/src/card.harness.spec.ts`, `describe('CardHarness'`. **`StatHarness` chưa có** (`grep -rln StatHarness src/FE/src/app` không in tệp nào) nên `StatHarness.getIconTone()` mà spec khai cũng chưa có | `StatHarness` — `frontend-expert`, `test-engineer` (`Cần chốt` 6c) |
| Nơi dùng | `core-card` ở `platform/ho-so`, `platform/trang-chu`, `platform/quan-tri/phan-quyen`, trang trưng bày; liệt kê bằng `grep -rln "<core-card" src/FE/src/app --include=*.html`. `core-stat` chỉ ở trang trưng bày | Không còn nợ |
| Bộ Pastel — kính mờ ở thẻ thường, nền đặc dự phòng (mục *Trạng thái*, dòng `default`) | **Có** (đọc mã 2026-11-23): `card/src/_kinh.scss`, chuỗi `@supports ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {`, chuỗi `background: tp.$bg-translucent;`, chuỗi `@media (prefers-reduced-transparency: reduce) {`; nền trong mờ `card/_token.scss`, chuỗi `$bg-translucent: var(--core-card-bg-translucent, var(--core-color-bg-surface-translucent));`; thẻ bấm được rê thì thôi làm mờ — `_kinh.scss`, chuỗi `&.core-card[data-clickable]:hover {` | `🚧` tới khi đo cuộn trên trang thẻ chỉ có ở bản dev đạt (ADR-0171 quyết định 4) — `test-engineer`; miễn trừ F79 cho `card/` (ADR-0171 quyết định 6) chưa đối chiếu trong lượt này |
| Bộ Pastel — bo 16 | `card/_token.scss`, chuỗi `$radius: var(--core-card-radius, var(--core-radius-container));` — mã đã đọc token vai | Không đổi mã: giá trị `--core-radius-container` đổi 14 → 16 ở bảng của `DESIGN.md`, CSS sinh theo |
| Bộ Pastel — thẻ số liệu nền chuyển sắc theo tông, không làm mờ (mục *`core-stat`*) | **Có** (đọc mã 2026-11-23): `card/src/_the-so-lieu.scss`, chuỗi `$chon: ':not(:has(> .core-card__header)):has(> .core-card__body > core-stat:only-child)';`, chuỗi `$angle: 135deg;`; `card/src/card.scss`, chuỗi `background: linear-gradient(sl.$angle, tp.stat-bg($tone) 0%, tp.stat-bg-end($tone) 100%);`; không làm mờ: `card/src/_kinh.scss`, chuỗi `&.core-card#{sl.$chon} {`; token `card/_token.scss`, chuỗi `@function stat-bg($tone) {` | Chưa chạy test — `test-engineer` |
| Bộ Pastel — ô biểu tượng tròn 44, dải chéo, icon 20 trên nền đậm | **Có** (đọc mã 2026-11-23): `card/_token.scss`, chuỗi `$stat-icon-size: var(--core-card-stat-icon-size, 2.75rem);`, chuỗi `$stat-icon-radius: var(--core-card-stat-icon-radius, var(--core-radius-pill));`, chuỗi `$stat-icon-on-tone: var(--core-card-stat-icon-on-tone, var(--core-color-icon-on-tone));`; `card/src/stat.scss`, chuỗi `--core-icon-size: var(--core-size-icon-lg);` | Không còn nợ — số đo `2.75rem` có hàng `card-stat-icon-size` ở `DESIGN.md` §12.4 |
| Chuyển động (🚧 đã chốt 2026-11-26, đang thi công — ADR-0173) | Thẻ bấm được rê không nổi, không bóng; thanh giữ chỗ chỉ nhịp `opacity`: `card/src/_trang-thai.scss`, chuỗi `animation: core-card-pulse var(--core-motion-duration-pulse)` (đọc mã 2026-11-26) | Theo mục *Chuyển động* — `frontend-expert` |
| `core-stat` — input `fullValue` nhận số đủ cho lời chú và tên truy cập (thêm 2026-11-27, người dùng chốt qua phiên chính) | **Có** (đọc mã 2026-11-27): `card/src/card.ts`, chuỗi `readonly fullValue = input<string | null>(null);`, chuỗi `<span class="core-stat__figure" [coreTooltip]="full">` (lời chú trên cụm giá trị), chuỗi `<span class="core-visually-hidden">{{ full }}</span>` (chữ ẩn mang số đủ), phần nhìn thấy `<span aria-hidden="true">` bọc `value` và `unit` | Harness `getFullValue()` — **chưa có** (cả `StatHarness` chưa có ở mã); ca đo — `test-engineer` |

**Nền:** tự dựng — thuần trình bày: một bề mặt có bóng, không viền, có tiêu đề và vài khe nội dung; `core-stat` là một khối chữ cộng icon. Hành vi duy nhất ngoài trình bày là liên kết (`routerLink`) khi thẻ có đích — một directive Angular có sẵn, không thư viện UI, không CDK. Thư mục `src/FE/src/app/shared/components/card/`, chứa **hai** component: `core-card` (bề mặt gom nhóm, kiêm thẻ trang tổng quan) và `core-stat` (một chỉ số chính kèm xu hướng).

**Mốc nguồn:** HIG `boxes` (đọc 2026-11-16) cho bề mặt gom nhóm; thẻ điều hướng `link`/`clickable`, `core-stat`, `state` `loading`/`empty`/`error`: HIG không nói — suy diễn; giá trị: bản xem trước đã duyệt 2026-11-13, khối "Thẻ" (trắng nổi trên nền xám, bóng nhẹ); bộ Pastel: bản xem trước đã duyệt 2026-11-23, mục "Tab tổng quan" và "Giống ảnh mẫu" — thẻ kính, thẻ số liệu (ADR-0170); token: nhóm `--core-card-*`.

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

**Tông ô biểu tượng** (`iconTone`, ADR-0165): thẻ nền trung tính, chỉ ô tròn quanh `icon` mang màu. Tông chọn theo **nhóm** của chỉ số, không theo xu hướng — tốt xấu của kỳ này là việc của `deltaTone`.

🚧 **Bộ Pastel — thẻ số liệu** ([ADR-0170](../../adr/0170-nhanh-du-an-thay-navy-dong-bang-bo-pastel-hai-che-do-nen-chu-trang-6e4efb-nen-trang-co-trang-tri-thanh-ben-chuyen-sac-vien-thuoc-component-giu-api.md) quyết định 5; chỉ trên nhánh dự án; thay câu *thẻ nền trung tính* ở trên). **Thẻ số liệu** là `core-card` **không có `title`** mà thân chỉ chứa đúng một `core-stat` (người dùng chốt 2026-11-23). Không thêm input nào (ADR-0170 quyết định 5): thẻ nhận ra mình là thẻ số liệu và đọc tông qua `data-icon-tone` của `core-stat` con bằng bộ chọn CSS `:has()` — người dùng chốt 2026-11-23, theo đề xuất của `design-expert` mà [ADR-0171](../../adr/0171-nhanh-du-an-backdrop-filter-chi-o-core-card-tru-the-so-lieu-nen-dac-du-phong-do-cuon-tren-gpu-theo-adr-0146-va-thu-tay-khong-dat-thi-lui-cong-f79-chi-mien-card.md) quyết định 2 giao; bộ chọn đã dùng trong mã (`shared/components/page-header/src/page-header.scss`, chuỗi `main > :has(> .core-page-header) {`). Thẻ có `title`, hay thân chứa thêm thứ khác ngoài một `core-stat`, là thẻ thường. Dựng không được mà không đổi API thì `frontend-expert` báo, không tự thêm input. Dựng không được mà không đổi API thì `frontend-expert` báo, không tự thêm input.

| Phần | Hình | Token |
| --- | --- | --- |
| Nền thẻ số liệu | Dải chuyển sắc theo tông, **đặc**, **không** `backdrop-filter` (người dùng chốt 2026-11-23: thẻ số liệu bỏ làm mờ, chỉ giữ nền chuyển sắc). Hướng 135° — từ góc trên trái tới góc dưới phải — cho **cả chín tông** (người dùng chốt 2026-11-23; bản xem trước đo ảnh mẫu ra `cat-1` 45°, `cat-4` 90°, không giữ). Bóng, bo như thẻ thường | Đầu dải `--core-card-stat-bg-<tông>` → `--core-color-bg-stat-<tông>`; cuối dải `--core-card-stat-bg-<tông>-end` → `--core-color-bg-stat-<tông>-end` |
| Ô biểu tượng | **Tròn**, cạnh `--core-card-stat-icon-size` (số đo cục bộ — 44px ở bản xem trước, cần hàng `card` ở [`../DESIGN.md`](../DESIGN.md) §12.4), dải chéo 135° đậm hơn nền thẻ | Đầu dải `--core-card-stat-icon-bg-<tông>` → `--core-color-bg-stat-icon-<tông>`; cuối `--core-card-stat-icon-bg-<tông>-end` → `--core-color-bg-stat-icon-<tông>-end`; bo `--core-card-stat-icon-radius` → `--core-radius-pill` |
| Icon trong ô | Cỡ `--core-size-icon-lg`; trang trí (`aria-hidden`) — chỉ số nói bằng nhãn và giá trị | `--core-card-stat-icon-on-tone` → `--core-color-icon-on-tone` (trắng ở theme sáng, tối ở theme tối) |
| Nhãn, giá trị, xu hướng | Như thẻ thường — màu ở bảng *Token dùng*; tương phản trên dải tính ở [`../DESIGN.md`](../DESIGN.md) §12.6 | `--core-card-stat-*-text` |

`<tông>` là một trong chín tông của `iconTone` — đủ chín, **cùng độ đậm** (người dùng chốt 2026-11-23: không tông nào nhạt hay đậm hơn tông khác), mỗi tông một bộ bốn token ngữ nghĩa ở [`../DESIGN.md`](../DESIGN.md) §12.3; giá trị và nguồn (số đo ảnh mẫu hay công thức chung) đọc ở đó, spec không chép:

| `iconTone` | Nền thẻ: đầu dải → cuối dải | Ô biểu tượng: đầu dải → cuối dải | Hướng dải nền |
| --- | --- | --- | --- |
| `brand` | `--core-color-bg-stat-brand` → `--core-color-bg-stat-brand-end` | `--core-color-bg-stat-icon-brand` → `--core-color-bg-stat-icon-brand-end` | 135° |
| `accent` | `--core-color-bg-stat-accent` → `--core-color-bg-stat-accent-end` | `--core-color-bg-stat-icon-accent` → `--core-color-bg-stat-icon-accent-end` | 135° |
| `cat-1` | `--core-color-bg-stat-cat-1` → `--core-color-bg-stat-cat-1-end` | `--core-color-bg-stat-icon-cat-1` → `--core-color-bg-stat-icon-cat-1-end` | 135° |
| `cat-2` | `--core-color-bg-stat-cat-2` → `--core-color-bg-stat-cat-2-end` | `--core-color-bg-stat-icon-cat-2` → `--core-color-bg-stat-icon-cat-2-end` | 135° |
| `cat-3` | `--core-color-bg-stat-cat-3` → `--core-color-bg-stat-cat-3-end` | `--core-color-bg-stat-icon-cat-3` → `--core-color-bg-stat-icon-cat-3-end` | 135° |
| `cat-4` | `--core-color-bg-stat-cat-4` → `--core-color-bg-stat-cat-4-end` | `--core-color-bg-stat-icon-cat-4` → `--core-color-bg-stat-icon-cat-4-end` | 135° |
| `cat-5` | `--core-color-bg-stat-cat-5` → `--core-color-bg-stat-cat-5-end` | `--core-color-bg-stat-icon-cat-5` → `--core-color-bg-stat-icon-cat-5-end` | 135° |
| `cat-6` | `--core-color-bg-stat-cat-6` → `--core-color-bg-stat-cat-6-end` | `--core-color-bg-stat-icon-cat-6` → `--core-color-bg-stat-icon-cat-6-end` | 135° |
| `danger` | `--core-color-bg-stat-danger` → `--core-color-bg-stat-danger-end` | `--core-color-bg-stat-icon-danger` → `--core-color-bg-stat-icon-danger-end` | 135° |

Token tầng component theo cùng tên tông: `--core-card-stat-bg-<tông>`, `--core-card-stat-bg-<tông>-end`, `--core-card-stat-icon-bg-<tông>`, `--core-card-stat-icon-bg-<tông>-end` — mục *Token dùng*. Ô biểu tượng mọi tông dải chéo 135°. Thẻ không chứa `core-stat` vẽ như thẻ thường, kể cả có kính. **Không bóng màu** dưới ô biểu tượng (người dùng chốt 2026-11-23, `Cần chốt` 9) — bản xem trước có, spec bỏ. Ở bảng `iconTone` dưới, cột *Nền ô · icon* là hình **trước** bộ Pastel (ô nền nhạt, icon đậm) — trên nhánh dự án ô theo bảng trên; cột *Dùng khi* giữ nguyên.

| `iconTone` | Nền ô · icon | Dùng khi |
| --- | --- | --- |
| `brand` | `--core-color-bg-primary-subtle` · `--core-color-icon-primary` — **mặc định**, hình hôm nay | Chỉ số chung, không cần phân biệt |
| `accent` | `--core-color-bg-accent-subtle` · `--core-color-text-on-accent-subtle` | Một chỉ số nổi bật trong dải — tối đa một ô mỗi dải |
| `cat-1` … `cat-6` | `--core-color-cat-<n>-subtle` · `--core-color-cat-<n>-text` | Phân biệt chỉ số theo nhóm; cùng tông với tag phân loại của nhóm đó ([`Tag.md`](./Tag.md)) |
| `danger` | `--core-color-bg-danger-subtle` · `--core-color-icon-danger` | Bản thân chỉ số là việc cần xử lý (quá hạn, còn nợ) — không dùng để báo một chỉ số đang xấu đi |

Tông phân loại, tông nhấn không mang nghĩa trạng thái ([`../DESIGN.md`](../DESIGN.md) §2).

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
| Vòng icon của stat | `--core-size-control-md` — 🚧 bộ Pastel: `--core-card-stat-icon-size` (số đo cục bộ ở [`../DESIGN.md`](../DESIGN.md) §12.4, hàng `card` — chưa có), icon trong ô `--core-size-icon-lg` |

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
| `default` | Nền `--core-card-bg` → `--core-color-bg-surface`, bo `--core-card-radius`, bóng `--core-elevation-card`, không viền; tiêu đề `--core-card-title-text` → `--core-color-text-strong`, phụ đề `--core-card-subtitle-text` → `--core-color-text-subtle`. 🚧 **Kính mờ — bộ Pastel** (ADR-0171 quyết định 2, 3, 5; người dùng chốt 2026-11-23), cả hai theme, ba khối theo đúng thứ tự trong tệp style của thẻ: **(1)** ngoài mọi `@supports` — nền đặc `--core-card-bg` như trên: đây là hình khi trình duyệt không hỗ trợ làm mờ, và là đích lùi khi phép đo cuộn trượt; **(2)** trong `@supports ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px)))` — nền `--core-card-bg-translucent` → `--core-color-bg-surface-translucent`, `backdrop-filter: blur(var(--core-surface-blur)) saturate(var(--core-surface-saturate))` (cả dạng `-webkit-`); **(3)** `@media (prefers-reduced-transparency: reduce)` — `backdrop-filter: none`, nền đặc `--core-card-bg`. Chế độ màu cưỡng bức: nền hệ thống, không làm mờ. Kính **chỉ ở phần tử chủ** của `core-card`: không phần tử con nào (đầu thẻ, thân, chân, bảng trong thẻ) mang `backdrop-filter` riêng; nội dung trong thẻ nền trong suốt, không tô lại `--core-color-bg-surface`. **Thẻ số liệu không mang kính** — mục *`core-stat`* | Có |
| `hover` | **Chỉ khi `clickable`**, bọc `@media (hover: hover)`: nền `--core-card-bg-hover` → `--core-color-bg-surface-hover` (đặc — trên thẻ kính, rê chuột làm thẻ đặc lại và thôi làm mờ, nên thẻ có phản hồi cả khi không có kính; người dùng chốt 2026-11-23, `Cần chốt` 10), tiêu đề gạch chân; liên kết chân thẻ gạch chân — nền, gạch chân đổi **tức thì**. Thẻ nổi lên một khoảng trượt, bóng `--core-elevation-card-hover` ở lớp giả hiện bằng `opacity` — nhịp ở hàng *Thẻ bấm được* của [`../DESIGN.md`](../DESIGN.md) §7 (🚧 mã hôm nay không nổi). Thẻ thường không phản ứng — một thẻ sáng lên khi rê chuột mà bấm không ăn là lời hứa suông | Có |
| `focus-visible` | **Chỉ khi `clickable`**: bóng `--core-focus-ring-width` màu `--core-focus-ring-color` quanh **cả thẻ** (liên kết tiêu đề phủ cả thẻ). Liên kết "Xem tất cả" có bóng riêng quanh chính nó | Có |
| `active` | **Không áp dụng.** Là liên kết, không có trạng thái nhấn riêng | — |
| `disabled` | **Không áp dụng.** Thẻ không bị khoá; đích mà người dùng không có quyền thì **bỏ `link`**. Bản cũ có `disabled` cho biến thể bấm được — hàng 7 bảng hành vi | — |
| `loading` | `state="loading"`: thân thay bằng ba thanh giữ chỗ `--core-card-skeleton-bg` → `--core-color-bg-placeholder`, nhịp `opacity` `--core-motion-duration-pulse` như [`Skeleton.md`](./Skeleton.md), khi `loading` kéo dài quá `delay` 1000ms, giữ tối thiểu `minDuration` 500ms — cùng luật chờ với `core-skeleton`; trước đó thân không vẽ thanh nào; `aria-busy="true"` trên thẻ đặt ngay, chữ ẩn `loadingText`; **đầu và chân giữ nguyên** (tiêu đề nói thẻ này là gì); bộ đếm và chỉ số đầu thẻ ẩn; chân "Xem tất cả" **vẫn hiện**. Không có vùng đọc-lên: trang tổng quan tải nhiều thẻ cùng lúc, thông báo từng thẻ sẽ ồn. **Tải lại khi đã có dữ liệu thì giữ nội dung cũ** (`state="ready"`), không thay bằng thanh giữ chỗ | Có — mã đã có luật chờ; nhịp nợ ở bảng đầu tệp |
| `error` | `state="error"`: icon `error` (hình `circle-exclamation-point`) màu `--core-card-error-icon` → `--core-color-icon-danger` + `errorText` + khe `[coreCardStateAction]` (nút "Thử lại" do nơi dùng đặt); ẩn bộ đếm; chân "Xem tất cả" vẫn hiện. **Thẻ không đổi nền hay bóng theo lỗi** — lỗi nằm ở icon và chữ | Có |
| `empty` | `state="empty"`: icon `inbox` màu `--core-card-state-icon` → `--core-color-icon-subtle` + `emptyText`; ẩn bộ đếm và chân "Xem tất cả"; đầu giữ nguyên | Có |

**Bộ đếm** "5/12" hiện khi có cả `count` lẫn `total`, `count < total` và `state` là `ready`; ẩn trong mọi trường hợp còn lại. Không rút gọn số ("5/1,2 nghìn" khó đọc) — dùng phân cách nghìn.

**Vì sao `loading` và `empty` giữ nguyên phần đầu:** phần đầu mang tiêu đề, thứ duy nhất cho người dùng biết khối này là gì. Thay cả thẻ bằng một khối xám làm họ mất chỗ đứng, và ở màn nhiều thẻ không phân biệt được thẻ nào đang tải.

**Chuyển động** — 🚧 đã chốt, đang thi công ([ADR-0173](../../adr/0173-nhanh-du-an-chuyen-dong-muc-ro-tran-350-ms-chieu-ra-theo-duong-dong-cua-cdk-chuyen-trang-view-transitions-goc-do-tren-gpu-vuot-ngan-sach-thi-giam-dung-cho.md), mức Rõ, chỉ trên nhánh dự án; ADR-0149 quyết định 8 tạm hoãn trên nhánh). Nhịp ở [`../DESIGN.md`](../DESIGN.md) §7, spec không đặt số:

- **Rê thẻ bấm được:** hàng *Thẻ bấm được* — nổi lên, bóng lớp giả hiện; nền đổi tức thì.
- **Xuất hiện:** thẻ không tự animate. Khi chuyển trang, thẻ là một khối của chuỗi lần lượt (hàng *Chuyển trang*) — chuỗi mờ chạy trên **chính thẻ**, không trên phần tử bọc ngoài chứa thẻ kính (§7 *Kính*).
- **Thân `loading` → nội dung:** mờ chéo theo hàng *Skeleton → nội dung* — *suy diễn*: thanh giữ chỗ của thẻ cùng họ khung giữ chỗ với `Skeleton` (LW14); nhịp `opacity` của thanh giữ chỗ giữ như hôm nay.
- **Giảm chuyển động:** §7 *Giảm chuyển động* — không nổi; mờ chéo chỉ còn mờ ngắn.

## Token dùng

> 📖 Giá trị: [`../DESIGN.md`](../DESIGN.md) §12.3. Số đo cục bộ duy nhất của Card — `card-stat-icon-size` — có hàng ở §12.4; phần còn lại tệp này chỉ gọi tên.

| Nhóm | Token → mặc định |
| --- | --- |
| Card — nền, hình | `--core-card-bg` → `--core-color-bg-surface`; `--core-card-bg-hover` → `--core-color-bg-surface-hover`; `--core-card-radius` → `--core-radius-container`; `--core-card-divider` → `--core-color-border-subtle`; `--core-card-body-min-height` → `0` (thẻ có `state` đặt `--core-layout-scroll-region-min`) |
| Card — chữ | `--core-card-title-text` → `--core-color-text-strong`; `--core-card-subtitle-text`, `--core-card-count-text`, `--core-card-state-text` → `--core-color-text-subtle`; `--core-card-link-text`, `--core-card-link-text-hover` → `--core-color-text-link`, `--core-color-text-link-hover` |
| Card — trạng thái | `--core-card-state-icon` → `--core-color-icon-subtle`; `--core-card-error-icon` → `--core-color-icon-danger`; `--core-card-skeleton-bg` → `--core-color-bg-placeholder` |
| Stat | `--core-card-stat-label-text` → `--core-color-text-subtle`; `--core-card-stat-value-text` → `--core-color-text-strong`; `--core-card-stat-positive-text`, `-negative-text`, `-neutral-text` → `--core-color-text-success`, `--core-color-text-danger`, `--core-color-text-subtle`; `--core-card-stat-icon-bg`, `-icon-color`, `-icon-radius` → `--core-color-bg-primary-subtle`, `--core-color-icon-primary`, `--core-radius-container` — cặp nền, icon là của tông `brand` (giữ tên) |
| Stat — tông ô biểu tượng | Tông khác `brand`: `--core-card-stat-icon-<tông>-bg`, `--core-card-stat-icon-<tông>-color`, tông `accent`, `cat-1` … `cat-6`, `danger` (ví dụ `--core-card-stat-icon-cat-3-bg`); mặc định là cặp token ngữ nghĩa ở bảng *Tông ô biểu tượng* (ADR-0165) — hình trước bộ Pastel |
| Card — kính, 🚧 bộ Pastel | `--core-card-bg-translucent` → `--core-color-bg-surface-translucent`; đọc thẳng `--core-surface-blur`, `--core-surface-saturate` (độ dài và hệ số của `backdrop-filter`); nền đặc dự phòng là `--core-card-bg` |
| Thẻ số liệu, 🚧 bộ Pastel | Nền thẻ: `--core-card-stat-bg-<tông>` → `--core-color-bg-stat-<tông>`, `--core-card-stat-bg-<tông>-end` → `--core-color-bg-stat-<tông>-end`. Ô biểu tượng: `--core-card-stat-icon-bg-<tông>` → `--core-color-bg-stat-icon-<tông>`, `--core-card-stat-icon-bg-<tông>-end` → `--core-color-bg-stat-icon-<tông>-end`, `--core-card-stat-icon-on-tone` → `--core-color-icon-on-tone`, `--core-card-stat-icon-size` → số đo cục bộ ở §12.4 (hàng `card-stat-icon-size`), `--core-card-stat-icon-radius` → `--core-radius-pill` (trước đó `--core-radius-container`). `<tông>` gồm `brand`, `accent`, `cat-1` … `cat-6`, `danger`. Tên `--core-card-stat-icon-bg` không hậu tố của tông `brand` giữ cho hình trước bộ Pastel; bộ Pastel dùng tên có hậu tố cho mọi tông, kể cả `brand` |

Tầng ngữ nghĩa đọc thẳng ([ADR-0133](../../adr/0133-css-component-doc-moi-token-ngu-nghia-khong-doc-nguyen-thuy-khong-doc-token-component-khac.md)):

| Nhóm | Token |
| --- | --- |
| Khoảng cách | `--core-space-inset-xs`, `--core-space-inset-md`, `--core-space-inset-lg`, `--core-space-inset-xl`, `--core-space-gap-xs`, `--core-space-gap-sm`, `--core-space-gap-md` |
| Kích thước | `--core-size-control-sm`, `--core-size-control-md`, `--core-size-icon-sm`, `--core-size-icon-md`, `--core-size-icon-lg` (icon ô thẻ số liệu, bộ Pastel), `--core-layout-scroll-region-min` (giữ chỗ thân thẻ có `state`) |
| Chữ | `--core-typography-heading-xs-size`, `--core-typography-heading-lg-size`, `--core-typography-body-sm-size`, `--core-typography-body-md-size`, `--core-typography-label-sm-size`, `--core-typography-label-md-size`, `--core-typography-caption-size` — mỗi vai kèm `-weight` |
| Hình, viền, bóng | `--core-radius-control`, `--core-border-width-default`, `--core-elevation-card` |
| Focus, chuyển động | `--core-focus-ring-width`, `--core-focus-ring-color`, `--core-motion-duration-pulse`, `--core-opacity-pulse`; rê thẻ bấm được: `--core-motion-duration-card-hover`, `--core-motion-ease-card-hover`, `--core-motion-distance-card-hover`, `--core-elevation-card-hover`; thân `loading` → nội dung: `--core-motion-duration-skeleton-crossfade`, `--core-motion-ease-standard` |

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
| `core-stat` | Icon chính và icon xu hướng `aria-hidden`. Có `fullValue`: giá trị nhìn thấy (`value`, `unit`) `aria-hidden`, chữ ẩn thị giác mang `fullValue` — đọc số đủ, không đọc số rút gọn; lời chú chỉ cho con trỏ (phần giá trị không là điểm dừng `Tab`), nên người dùng bàn phím và trình đọc màn hình nhận số đủ qua chữ ẩn, không qua lời chú. Màu giữ nguyên. Xu hướng đọc bằng **chữ ẩn** "Tăng" / "Giảm" / "Không đổi" đặt trước `delta`; màu tốt/xấu của `delta` luôn đi cùng chữ và icon (WCAG 1.4.1). Tông ô biểu tượng là trang trí — không nói điều gì nhãn chưa nói; icon trên nền ô ≥ 3:1 ([`../DESIGN.md`](../DESIGN.md) §12.6) |
| Chữ | Mọi chuỗi mặc định qua i18n (mục *Khoá i18n*); chuỗi của nơi dùng đã dịch — [`../../wiki-core/fe/08-i18n.md`](../../wiki-core/fe/08-i18n.md) |

Phím: `Tab`/`Shift+Tab` đi qua control trong đầu, thân, chân; thẻ `clickable` có đúng một điểm dừng; `Enter` trên liên kết tiêu đề hay "Xem tất cả" đi tới `link` (router).

## API

Hai lớp cùng tệp `card/src/card.ts`: `CoreCard` (`core-card`) và `CoreStat` (`core-stat`); kiểu `CoreCardState = 'ready' | 'loading' | 'empty' | 'error'` — xuất từ `card/public-api.ts`. 🚧 Đọc mã 2026-11-19: `headingLevel` và chữ mặc định đã khớp bảng dưới; còn thiếu `StatHarness` — bảng đầu tệp, `Cần chốt` 6.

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
| `fullValue` | `input` | `string \| null` | `null` | Giá trị **đủ** khi `value` đã rút gọn: "7.500.000 ₫" cho `value` "7,5" `unit` "triệu ₫". Chuỗi **đã định dạng** như `value` — component không tự định dạng số. Khác `null` thì: (1) lời chú ([`Tooltip.md`](./Tooltip.md)) hiện chuỗi này khi rê chuột lên giá trị (`value` cộng `unit`); (2) tên truy cập: phần giá trị nhìn thấy `aria-hidden="true"`, một chữ ẩn thị giác mang `fullValue` thay vào — trình đọc màn hình đọc số đủ chứ không đọc "bảy phẩy năm triệu"; nhãn, xu hướng, `delta`, `caption` không đổi. `null` thì không lời chú, không chữ ẩn, `value` + `unit` đọc như cũ. Mặc định `null` = sai theo hướng an toàn: quên khai thì ra đúng hình hôm nay |
| `icon` | `input` | `CoreIconName \| null` | `null` | Icon trong vòng bo, trang trí |
| `iconTone` | `input` | `'brand' \| 'accent' \| 'cat-1' \| 'cat-2' \| 'cat-3' \| 'cat-4' \| 'cat-5' \| 'cat-6' \| 'danger'` | `'brand'` | Tông ô biểu tượng — bảng *Tông ô biểu tượng*. Chỉ có tác dụng khi có `icon`. Phản ánh ra `data-icon-tone`. Mặc định giữ hình hôm nay: quên khai thì không đổi gì (ADR-0165) |
| `delta` | `input` | `string \| null` | `null` | Đã định dạng: "2,1%". Không có thì không hiện dòng thay đổi |
| `trend` | `input` | `'up' \| 'down' \| 'flat'` | `'flat'` | Chọn icon và chữ ẩn |
| `deltaTone` | `input` | `'positive' \| 'negative' \| 'neutral'` | `'neutral'` | Tốt/xấu khai báo riêng. Mặc định trung tính: quên khai thì không tô xanh hay đỏ sai |
| `caption` | `input` | `string \| null` | `null` | Kỳ so sánh: "so với tháng trước". **Hiện cả khi không có `delta`** (chấp nhận 2026-11-27 theo mã): thẻ không có biến động mà cần một chú thích — ví dụ "Số hiện tại, không đổi theo tháng chọn" của thẻ *Học sinh đang học* ở module `trung-tam` đã gỡ (đọc ở `ea5f502`) — vì `core-card` thẻ số liệu chỉ chứa đúng một `core-stat` nên chú thích không có chỗ nào khác để đặt. Không `delta` thì dòng chú thích không mang tông tốt xấu, không icon xu hướng, không chữ ẩn "Tăng"/"Giảm" |

### Điểm mở rộng

Thân, hành động, trạng thái, chỉ số đầu thẻ, chân đều là **nội dung chiếu** — không input mang chuỗi cho những chỗ chứa component con. `ng-template`: không áp dụng — không danh sách dữ liệu do card quyết.

### Checklist API — [`../../wiki-core/fe/05-component-library.md`](../../wiki-core/fe/05-component-library.md) §6.1, luật F70

| # | Mục | Ở `Card` |
| --- | --- | --- |
| 1 | Bốn quy ước | Có: `input()` dạng hàm; `input.required` chỉ cho `value` của `core-stat` (`fullValue` thêm 2026-11-27 là `input` tuỳ chọn, mặc định `null`); tên trung tính nghiệp vụ; không `ViewChild` |
| 2 | Điểm mở rộng | Có: sáu khe chiếu ở bảng trên. `ng-template`: không áp dụng |
| 3 | `ControlValueAccessor` | Không áp dụng — không phải control form |
| 4 | `input()`, `model()`, `output()` | Có: toàn `input()`; không `model()`; không `output()` — lý do ở đoạn dưới bảng khe |
| 5 | Chuỗi ghi đè qua khoá dịch | Có: bảy chuỗi mặc định — mục *Khoá i18n*; `fullValue` là chuỗi của nơi dùng, đã dịch và đã định dạng — không khoá mới |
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
| `CardHarness` | `core-card` | `with({ heading?, state? })`; `getHeading()`, `getHeadingLevel()`, `getSubtitle()`, `getState()`, `isBusy()`, `isClickable()`, `getCount()`, `getViewAllLink()` (`href` và tên), `getStateText()`, `hasFooter()`; mã còn có `getActionLabels()` (nhãn nút hành động của đầu thẻ và của khe `[coreCardStateAction]`) và `getHeight()` (chiều cao cả thẻ, để đo giữ chỗ theo `state`) — hai thành viên ngoài spec cũ, nay ghi vào đây |
| `StatHarness` | `core-stat` | `with({ label? })`; `getLabel()`, `getValue()`, `getUnit()`, `getFullValue()` (chữ ẩn mang số đủ — `null` khi không có `fullValue`), `getDelta()` (kèm chữ xu hướng), `getTrend()`, `getIconTone()` — **chưa có ở mã** (cả lớp) |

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

Không có. Chuẩn đo là `boxes` đã dịch ([`../DESIGN.md`](../DESIGN.md) §1.2); chữ mặc định qua khoá dịch và `headingLevel` kiểu đóng là luật mã (F8, kiểu), không phải chỗ khác HIG. Kính mờ của bộ Pastel là chỗ khác hàng 16 và LW11 của bảng dịch (không vật liệu kính); nó không thành hàng ngoại lệ ở đây vì đã có quyết định riêng: ADR-0171 hoãn vế `backdrop-filter` của LW11 cho bề mặt thẻ — hàng LW11 do lượt `DESIGN.md` sửa.

`boxes` khuyên: hộp nhỏ so với khung chứa, không lồng hộp trong hộp, tiêu đề ngắn nói nội dung, viết hoa chữ đầu câu cho tiêu đề. Thẻ theo cả bốn: không lồng card trong card, không bọc mọi thứ, tiêu đề 1–4 từ ở *Do / Don't*, viết hoa chữ đầu câu (hàng 73 của bảng dịch, LW10). Mục macOS của `boxes` nói tiêu đề nằm trên hộp **theo mặc định** của control hệ thống — mặc định của một control, không phải điều `boxes` đòi — nên tiêu đề nằm trong bề mặt thẻ, ở phần đầu, không là chỗ khác HIG. `core-stat`, thẻ điều hướng, ba `state`: HIG không có trang — suy diễn, không có chuẩn để đo.

## Ổn định bố cục, hiệu năng

- **Bố cục:** `loading`, `empty`, `error` giữ nguyên đầu và chân thẻ, chỉ thân đổi nội dung; thẻ `fill` giữ chiều cao nhờ cha. Thẻ có `state` giữ thân cao tối thiểu `--core-card-body-min-height` (mục *Kích thước*) nên đổi `state` không đổi chiều cao thẻ, không đẩy phần bên dưới; số đo giữ chỗ còn mượn token có sẵn (`Cần chốt` 7). Hover, focus không đổi cỡ thẻ — thẻ bấm được nổi lên bằng `transform`, không đổi hộp bố cục.
- **Hiệu năng:** [ADR-0146](../../adr/0146-ngan-sach-hieu-nang-fe-co-trang-toi-da-100-dom-luoi-3000-do-cpu-4x-tren-may-dev-cam-backdrop-filter-bong-hai-lop.md) — một bóng `--core-elevation-card` (≤ 2 lớp, kể cả viền sáng vẽ bằng bóng trong); bóng rê một lớp ở lớp giả, hiện bằng `opacity`, không chuyển tiếp `box-shadow`; chuyển động chỉ `transform`, `opacity` (§7); không chuyển động nào trên `backdrop-filter`, không đặt `opacity` nhỏ hơn 1 hay `filter` lên tổ tiên của thẻ kính trong lúc chạy (§7 *Kính*); ô đo *rê qua dải thẻ bấm được*, *skeleton → nội dung* của ADR-0173 qđ 9; không `mix-blend-mode`. 🚧 Trên nhánh dự án, `backdrop-filter` được phép **chỉ** ở phần tử chủ của thẻ thường, trong khuôn ba khối của mục *Trạng thái* (ADR-0171 quyết định 2, 3, hoãn một phần ADR-0146 quyết định 7); thẻ số liệu và mọi phần tử con không mang nó. Kính chưa xong khi chưa đo cuộn trên trang thẻ chỉ có ở bản dev, trong khung ứng dụng thật, CPU 1× và 4×, kính bật và tắt (ADR-0171 quyết định 4); không đạt thì thẻ lùi về nền đặc — gỡ khối `@supports` và khối giảm trong suốt, nền ngoài khối đã là nền đặc (ADR-0171 quyết định 5). Card không có danh sách riêng nên không có ngân sách DOM.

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
- ❌ Không để `core-stat` tự định dạng số — truyền chuỗi đã định dạng, kể cả `fullValue`.
- ❌ Không rút gọn `value` mà bỏ `fullValue`: người đọc màn hình nghe số xấp xỉ, người nhìn không có chỗ xem số đủ.
- ❌ Không dùng `core-stat` cho "hero number" khổng lồ trên dashboard nghiệp vụ.

## Cần chốt

| # | Câu hỏi | Ai trả lời được |
| --- | --- | --- |
| 1 | **Đã trả lời 2026-11-16 (người dùng):** `padding="lg"` dùng `--core-space-inset-xl` | Đã trả lời |
| 2 | Thẻ có `link` (chân "Xem tất cả") lẫn `[coreCardFooter]`: hai chân cùng lúc? Cả hai đều có vạch — thứ tự và khoảng cách giữa chúng chưa chốt | `design-expert`, khi dựng ca đầu tiên có cả hai |
| 3 | `core-stat` có qua phép thử Core ở [`../CLAUDE.md`](../CLAUDE.md) §1 không? Chính mục đó lấy "ô số liệu có nhãn, giá trị, biến động, dùng cho dashboard chỉ số" làm ví dụ của component **nghiệp vụ**. `core-stat` NXT không mang chữ nghiệp vụ nào và nằm trong cùng entry point `card`, nên spec này giữ nó ở Core; nếu bị loại thì tách ra, không bỏ cả entry | Người dùng, hay `architect` |
| 4 | **Đã hết:** `--core-color-bg-muted` và `--core-color-bg-placeholder` cùng giá trị ở [`../DESIGN.md`](../DESIGN.md) §12.3; `--core-card-skeleton-bg` đọc `--core-color-bg-placeholder` như [`Skeleton.md`](./Skeleton.md) | Đã trả lời |
| 5 | Thẻ `clickable` thay cho biến thể `interactive` dạng nút của bản cũ; hôm nay không nơi dùng nào. Ca "thẻ bấm được mở một hộp thoại, không điều hướng" (hành động tại chỗ) chưa có chỗ trong API | Dự án đầu tiên có lưới thẻ cần hành động tại chỗ |
| 6 | **Còn một chỗ mã khác spec (đọc mã 2026-11-19):** **(c)** không `StatHarness` (mã có `CardHarness`). Hai chỗ kia đã hết: **(a)** `headingLevel` đã kiểu `2 \| 3 \| 4`; **(b)** chữ mặc định đã `null` đọc khoá `chung.card.*`, `chung.stat.*`. Khuyến nghị: dựng `StatHarness` theo mục *Harness*, kèm `getIconTone()` | `test-engineer` quyết (c); `frontend-expert` dựng |
| 7 | Người dùng chốt 2026-11-16: chiều cao thẻ theo `state` giữ chỗ cố định. Còn thiếu **số đo**: [`../DESIGN.md`](../DESIGN.md) §12.4 chưa có chiều cao thân thẻ; spec mượn `--core-layout-scroll-region-min` (token "chiều cao tối thiểu vùng cuộn", không phải của thẻ). Giữ mượn, hay thêm một bậc ngữ nghĩa cho thân thẻ? **Khuyến nghị:** thêm bậc riêng khi có màn dashboard đầu tiên cho số đo thật — thêm token là mở rộng hệ token | Người dùng |
| 8 | 🚧 **Bộ Pastel — kính:** `@supports` chỉ hỏi trình duyệt có làm mờ được không, không hỏi máy có đủ sức không; phép đo cuộn của ADR-0171 quyết định 4 là chỗ duy nhất quyết kính ở lại hay thẻ lùi về nền đặc (lùi theo từng bề mặt: thẻ và khung `DataGrid` riêng). Tới lúc đo đạt, mọi câu về kính ở tệp này mang `🚧` | `test-engineer` đo; người dùng xem số đo |
| 9 | **Đã chốt (người dùng 2026-11-23):** không bóng màu dưới ô biểu tượng của thẻ số liệu | Đã trả lời |
| 10 | **Đã chốt (người dùng 2026-11-23), hướng (a):** thẻ kính bấm được rê chuột thì nền đặc `--core-card-bg-hover` và thôi `backdrop-filter`; không thêm token | Đã trả lời |
| 11 | **Đã chốt (người dùng 2026-11-23):** một hướng dải 135° cho cả chín tông, ở nền thẻ lẫn ô biểu tượng | Đã trả lời |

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
| 2026-11-19 | Ô biểu tượng `core-stat` một tông nền nhạt chủ đạo → input `iconTone`: `brand` (mặc định, hình cũ), `accent`, `cat-1` … `cat-6`, `danger`; token theo tông. Thêm input, không phá nơi gọi. Chỉ trên nhánh dự án | Người dùng chốt thẻ số liệu dùng token nhấn, phân loại ngay; `design-expert` chốt tên input `iconTone` (không trùng `deltaTone`) và danh sách tông theo bản xem trước bộ màu — [ADR-0165](../../adr/0165-nhanh-du-an-dat-navy-dong-nen-vua-lam-mac-dinh-bang-token-core-them-token-nhan-va-phan-loai-cho-tag-badge-avatar-the-so-lieu-khong-gop-ve-main.md) quyết định 4 |
| 2026-11-19 | Bảng đầu tệp, hàng *Tiêu đề*, *Chữ mặc định*, *Hình thức*, *Đệm `lg`*, *Giữ chỗ thân theo `state`*, *Tên token stat*, *Tông ô biểu tượng*, *Harness* đổi từ "chưa có / nợ" → "đã về mã" (trừ `StatHarness`); đường dẫn stylesheet `card.css` → `card.scss`, `_trang-thai.scss`; mục *Harness* ghi thêm `getActionLabels()`, `getHeight()` của `CardHarness` có ở mã; *Cần chốt* 6 còn lại (c) `StatHarness`, ghi rõ `StatHarness.getIconTone()` chưa có | Đọc lại mã 2026-11-19 sau lượt W2 của `frontend-expert`. Giá trị thiết kế không đổi. Hai thành viên harness ngoài spec cũ được thêm vào spec vì đã có ca ghim ở `card.harness.spec.ts`; ý đồ "cố ý hay sót" chưa hỏi `frontend-expert`. Nhãn giữ `🚧` vì còn `StatHarness`, kết quả ca W3 |
| 2026-11-23 | Thẻ nền đặc `--core-color-bg-surface` bo 14, không `backdrop-filter`; thẻ chứa `core-stat` nền trung tính, ô biểu tượng vuông bo `--core-radius-container` cạnh `--core-size-control-md` nền nhạt icon đậm → thẻ thường **kính mờ** trong `@supports` (nền `--core-color-bg-surface-translucent`, làm mờ `--core-surface-blur`, bão hoà `--core-surface-saturate`), nền đặc dự phòng ngoài khối và khi giảm trong suốt; bo 16 qua giá trị `--core-radius-container`; **thẻ số liệu** (thẻ không `title`, chỉ chứa đúng một `core-stat`, nhận ra bằng `:has()`) nền dải chuyển sắc theo tông, không làm mờ; ô biểu tượng tròn cạnh `--core-card-stat-icon-size`, dải chéo đậm, icon `--core-size-icon-lg` màu `--core-color-icon-on-tone`. Token tầng component thêm: `--core-card-bg-translucent`, `--core-card-stat-bg-<tông>`, `-bg-<tông>-end`, `--core-card-stat-icon-bg-<tông>`, `-icon-bg-<tông>-end`, `-icon-on-tone`, `-icon-size`; `-icon-radius` đổi mặc định sang `--core-radius-pill`. Chỉ trên nhánh dự án | Người dùng duyệt bản xem trước Pastel 2026-11-23 ([ADR-0170](../../adr/0170-nhanh-du-an-thay-navy-dong-bang-bo-pastel-hai-che-do-nen-chu-trang-6e4efb-nen-trang-co-trang-tri-thanh-ben-chuyen-sac-vien-thuoc-component-giu-api.md) quyết định 5; [ADR-0171](../../adr/0171-nhanh-du-an-backdrop-filter-chi-o-core-card-tru-the-so-lieu-nen-dac-du-phong-do-cuon-tren-gpu-theo-adr-0146-va-thu-tay-khong-dat-thi-lui-cong-f79-chi-mien-card.md) quyết định 2–5) và chốt cùng ngày: tên token không mang chữ chỉ vật liệu (`glass`…), thẻ số liệu bỏ làm mờ chỉ giữ nền chuyển sắc, lùi về nền đặc theo từng bề mặt. Thẻ nhận ra thẻ số liệu bằng `:has()` vì ADR-0170 quyết định 5 cấm thêm input |
| 2026-11-23 (lượt chốt sau) | Thẻ số liệu "thẻ chứa đúng một `core-stat`, cách nhận ra chờ duyệt" → `core-card` **không `title`**, thân chỉ một `core-stat`, nhận ra bằng `:has()`, không input mới; chín tông `iconTone` liệt kê đủ, cùng độ đậm; kính đổi nguồn từ ADR-0170 sang [ADR-0171](../../adr/0171-nhanh-du-an-backdrop-filter-chi-o-core-card-tru-the-so-lieu-nen-dac-du-phong-do-cuon-tren-gpu-theo-adr-0146-va-thu-tay-khong-dat-thi-lui-cong-f79-chi-mien-card.md) | Người dùng chốt 2026-11-23 sau đề xuất của `design-expert` (ADR-0171 quyết định 2 giao việc đề xuất); `architect` tách phần kính khỏi ADR-0170 |
| 2026-11-23 (trả lời câu hỏi) | Hướng dải thẻ số liệu theo ảnh mẫu (`cat-1` 45°, `cat-4` 90°) → 135° cho cả chín tông; bóng màu dưới ô biểu tượng (bản xem trước) → không bóng; rê thẻ kính bấm được → nền đặc, thôi làm mờ. Bảng đầu tệp cập nhật theo mã đọc cùng ngày | Người dùng trả lời `Cần chốt` 9, 10, 11 ngày 2026-11-23; nhóm B của `frontend-expert` đã thi công |
| 2026-11-26 | Chuyển động: không có, rê thẻ bấm được đổi nền tức thì, thẻ không animate lúc xuất hiện → rê nổi lên, bóng lớp giả (nền vẫn tức thì); là khối của chuỗi lần lượt khi chuyển trang; thân `loading` → nội dung mờ chéo (*suy diễn*) — [`../DESIGN.md`](../DESIGN.md) §7 | Người dùng chọn mức Rõ trên bản xem trước chuyển động; ADR-0173; chỉ trên nhánh dự án |
| 2026-11-26 (giảm theo đo) | Rê thẻ bấm được: `--core-motion-duration-card-hover` 280ms → 200ms; đường cong, độ nổi không đổi (giảm về mức Vừa theo đo hiệu năng — [`../DESIGN.md`](../DESIGN.md) §12.3) | Người dùng chốt 2026-11-26 sau phép đo; ADR-0173 qđ 9 |
| 2026-11-27 (người dùng chốt, qua phiên chính) | `core-stat` chỉ nhận `value` đã định dạng một dạng, không có chỗ cho số đủ khi `value` rút gọn → thêm input tuỳ chọn `fullValue` (mặc định `null`): lời chú khi rê chuột và chữ ẩn thay giá trị nhìn thấy trong cây trợ năng; mở rộng component có sẵn, không đẻ component mới; harness `getFullValue()` | Trang chủ doanh thu của `trung-tam-day-them` hiện số tiền rút gọn "204,6 triệu ₫", người dùng chốt số đủ đồng ở lời chú và trong tên truy cập (`ea5f502:docs/Design/Screens/43-trung-tam-trang-chu-doanh-thu.md` *Cần chốt* 4; module đã gỡ) |
| 2026-11-27 (người dùng chốt, qua phiên chính; đối chiếu mã) | `caption` của `core-stat` chỉ hiện khi có `delta` → hiện cả một mình; hàng *có thật hôm nay* của `fullValue` "chưa có" → "có" theo mã `card.ts` | Thẻ *Học sinh đang học* của trang chủ doanh thu cần chú thích mà không có biến động; mã đã dựng đúng, chấp nhận thay vì đổi cách khác (`core-card` thẻ số liệu không chứa thêm gì ngoài một `core-stat`) |
