---
kind: luat
scope: core
verified: chua-doi-chieu
---

# Avatar

🚧 **ĐÃ CHỐT — ĐANG THI CÔNG.** Mã `Avatar` đã về ngày 2026-11-12 (lô 2, đọc mã): một component và hai hàm thuần; mã chịu mọi luật như mã viết tay ([ADR-0143](../../adr/0143-nguon-hinh-thuc-ios-don-gian-tu-dung-tren-token-va-cdk-bo-fiori-nxt-ha-co-tep-sinh-go-cong-cu-chep-mat-do-gon-menu-thu-hep.md) quyết định 8). **Đã về** (đọc lại mã 2026-11-19 sau lượt W2 của `frontend-expert`): cỡ mặc định `sm`, ba cỡ `sm` · `md` · `lg` theo bảng *Kích thước*, không viền, sáu tông băm theo tên trỏ dải phân loại (đổi 2026-11-19 theo [ADR-0165](../../adr/0165-nhanh-du-an-dat-navy-dong-nen-vua-lam-mac-dinh-bang-token-core-them-token-nhan-va-phan-loai-cho-tag-badge-avatar-the-so-lieu-khong-gop-ve-main.md), chỉ trên nhánh dự án), hình người cho tên rỗng, harness. **Còn nợ:** `with({ name? })` của harness lệch mã (`initials?`), cỡ `md`, `lg` đọc token nguyên thuỷ — cột *Còn nợ*, *Cần chốt* 4, 7. Nhãn còn `🚧` vì các nợ đó. Chưa có người mở tệp này ra đối chiếu trọn với mã nên `verified:` giữ `chua-doi-chieu`.

| Mục trong spec | Có thật hôm nay (đọc mã 2026-11-12; hàng ghi 2026-11-19 đã đọc lại) | Còn nợ → sẽ thành |
| --- | --- | --- |
| Lớp, selector, hàm thuần | `src/FE/src/app/shared/components/avatar/src/avatar.ts`, chuỗi `selector: 'core-avatar'`, chuỗi `export class CoreAvatar`, chuỗi `export function coreInitials(name: string): string`, chuỗi `export function coreAvatarTone(name: string): number` | Không còn nợ |
| Cỡ mặc định `sm`, ba cỡ | `src/FE/src/app/shared/components/avatar/src/avatar.ts`, chuỗi `readonly size = input<'sm' \| 'md' \| 'lg'>('sm');`; `src/FE/src/app/shared/components/avatar/src/_token.scss`, chuỗi `$size-md: var(--core-avatar-size-md, var(--core-size-44));`, chuỗi `$size-lg: var(--core-avatar-size-lg, var(--core-size-56));` (đọc mã 2026-11-19); ca `src/FE/src/app/shared/components/avatar/src/avatar.spec.ts`, ca `md is 44 wide` | Giá trị cỡ đã khớp bảng *Kích thước*. **Nợ:** `md`, `lg` đọc token nguyên thuỷ `--core-size-44`, `--core-size-56` — [`../DESIGN.md`](../DESIGN.md) §1.3 cấm; *Cần chốt* 7 — người dùng |
| Không viền | `src/FE/src/app/shared/components/avatar/src/avatar.scss`, chuỗi `border: 0;` | — |
| Sáu tông băm theo tên (ADR-0165) | **Đã về** (đọc mã 2026-11-19): `src/FE/src/app/shared/components/avatar/src/avatar.ts`, chuỗi `return (h % 6) + 1;` (băm tên ra 1–6, cố định theo người — ngoại lệ trợ năng Q6); `src/FE/src/app/shared/components/avatar/src/avatar.scss`, chuỗi `.core-avatar[data-tone='#{$n}'] {`; `src/FE/src/app/shared/components/avatar/src/_token.scss`, chuỗi `$tone-bg: (`, chuỗi `1: var(--core-avatar-tone-1-bg, var(--core-color-cat-1-subtle)),`, chuỗi `$tone-text: (`; ca `avatar.spec.ts`, ca `is stable for a name and always within 1–6 (six category colours, ADR-0165)`, ca `tone n paints category colour n: background cat-n-subtle, text cat-n-text, for n = 1…6` | Không còn nợ |
| Tên rỗng | `src/FE/src/app/shared/components/avatar/src/avatar.ts`, chuỗi `<core-icon class="core-avatar__placeholder" name="person-placeholder" />` — hình người trên tông 6 khi không có chữ cái đầu (`coreAvatarTone` trả `6` cho tên rỗng: chuỗi `if (!name.trim()) return 6;`); ca `avatar.spec.ts`, ca `an empty name paints the tone-6 colours (current behaviour, Avatar.md Cần chốt 6)` | Không còn nợ; tông 6 là màu olive — *Cần chốt* 6 còn mở |
| Ảnh hỏng rơi về chữ cái, thử lại khi đổi `src` | `src/FE/src/app/shared/components/avatar/src/avatar.ts`, chuỗi `(error)="failed.set(true)"`, chuỗi `linkedSignal({ source: this.src, computation: () => false })` | Không còn nợ |
| Trang trí mặc định, `label` khi đứng một mình | `src/FE/src/app/shared/components/avatar/src/avatar.ts`, chuỗi `[alt]="label() ?? ''"`, chuỗi `<span class="core-visually-hidden">{{ label() }}</span>` | Không còn nợ |
| Cỡ chữ theo cỡ | `src/FE/src/app/shared/components/avatar/src/_token.scss`, chuỗi `$font-sm: var(--core-avatar-font-sm, var(--core-typography-label-sm-size));`, chuỗi `$font-md: var(--core-avatar-font-md, var(--core-typography-label-md-size));`, chuỗi `$font-lg: var(--core-avatar-font-lg, var(--core-typography-heading-md-size));`; `avatar.scss`, chuỗi `font-size: var(--_font);`, chuỗi `font-weight: var(--core-typography-label-md-weight);` (đọc mã 2026-11-19) | Cỡ chữ khớp bảng *Kích thước*; độ đậm là `label-md-weight` ở mọi cỡ — cỡ `sm` chốt ở *Cần chốt* 5 |
| Harness | **Có ở mã** (đọc 2026-11-19): `src/FE/src/app/shared/components/avatar/avatar.harness.ts`, chuỗi `export class AvatarHarness`; ca `avatar.spec.ts`, ca `harness reads initials, size, image and label`. Lệch spec: `with({ initials?, size? })` ở mã, spec khai `with({ name?, size? })`; `public-api.ts` không xuất harness | **Nợ:** quyết bộ lọc `with` — *Cần chốt* 4 — `frontend-expert` |
| Nơi dùng | Nút tài khoản trên thanh đầu — `src/FE/src/app/platform/shell/thanh-tai-khoan/thanh-tai-khoan.component.html`, chuỗi `<core-avatar [name]="user()?.fullName ?? ''" />` (cỡ mặc định); **đầu menu tài khoản cỡ `lg`** (chốt 2026-11-12): cùng tệp, chuỗi `<core-avatar size="lg" [name]="user()?.fullName ?? ''" />` | Không còn nợ |

**Nền:** tự dựng — một hình tròn chứa ảnh hoặc chữ cái đầu. Hành vi duy nhất ngoài trình bày là bắt sự kiện `error` của `<img>` để rơi về chữ cái; một `signal` đủ, không thư viện, không CDK. Thư mục `src/FE/src/app/shared/components/avatar/`.

**Mốc nguồn:** HIG không có trang tương ứng — suy diễn từ `color` (đọc 2026-11-16); giá trị: bản xem trước đã duyệt 2026-11-13, khối "avatar" (nút tài khoản trên thanh trên); token: nhóm `--core-avatar-*`.

---

## Mục đích

Giúp nhận ra một người nhanh trong danh sách, bảng, dòng thời gian hay thanh trên, kể cả khi người đó chưa có ảnh.

## Khi nào dùng / khi nào KHÔNG dùng

| Dùng | Không dùng |
| --- | --- |
| Cạnh tên người: hàng bảng, người duyệt, người tạo, mục [`Timeline.md`](./Timeline.md) | 🛑 Đối tượng không phải người (phòng ban, tệp, sản phẩm) → [`Icon.md`](./Icon.md) |
| Đứng một mình: nút tài khoản ở thanh đầu, đầu menu tài khoản ([`AppShell.md`](./AppShell.md)) | 🛑 Hiện trạng thái (đang hoạt động, đã duyệt) → [`Tag.md`](./Tag.md) đặt cạnh; avatar không mang trạng thái, và tài khoản bị khoá không làm mờ khuôn mặt |
| Đầu một màn hồ sơ | 🛑 Ảnh minh hoạ hoặc ảnh lớn trong hồ sơ → `<img>` thường; ảnh thương hiệu là tài sản, xem [`../Icons.md`](../Icons.md) §1 |
| | 🛑 Thay cho cột tên: avatar không thay được tên. Trong bảng và danh sách luôn hiện tên cạnh avatar |
| | 🛑 Một vòng tròn trang trí ở mỗi hàng bảng đã có cột tên đầy đủ — tốn bề rộng mà không thêm thông tin |

## Biến thể

Không có biến thể do người dùng chọn. **Hình tròn duy nhất**, không có hình vuông: vòng tròn là hình người dùng đã học thành "một người"; ô vuông bo góc ở cùng vị trí đọc thành hình thu nhỏ hay icon.

Hai lớp nội dung, theo thứ tự:

| Thứ tự | Điều kiện | Hiển thị |
| --- | --- | --- |
| 1 | Có `src` **và** ảnh chưa lỗi | Ảnh, `object-fit: cover`, không méo khi ảnh không vuông |
| 2 | Không `src`, hoặc ảnh tải hỏng | Chữ cái đầu trên nền một trong sáu **tông avatar**, chọn theo tên |
| 3 | Tên rỗng | Icon `person-placeholder` (tên ổn định, hình ở [`../Icons.md`](../Icons.md)) trên nền tông |

**Chữ cái đầu theo tên người Việt:** chữ đầu của **từ đầu** (họ) cộng chữ đầu của **từ cuối** (tên), viết hoa theo locale `vi`, không lấy tên đệm: "Nguyễn Thị Ngọc Diệp" → "ND", "Đặng Anh" → "ĐA", "Minh" → "M". **Giữ dấu và chữ Đ** — ngoại lệ trợ năng, i18n (Q6 của ADR-0141, đã duyệt).

**Màu theo tên, ổn định:** băm tên ra một trong sáu tông `1…6` — cùng một người luôn cùng một màu ở mọi màn; **cố định theo người** là ngoại lệ trợ năng đã duyệt (Q6). Tông `<n>` là **màu phân loại thứ `n`**: nền `--core-color-cat-<n>-subtle`, chữ `--core-color-cat-<n>-text` ([ADR-0165](../../adr/0165-nhanh-du-an-dat-navy-dong-nen-vua-lam-mac-dinh-bang-token-core-them-token-nhan-va-phan-loai-cho-tag-badge-avatar-the-so-lieu-khong-gop-ve-main.md) quyết định 4: người dùng chốt bảng tông trỏ dải phân loại; số tông bằng số màu của dải, mỗi tông một màu — `design-expert` chốt). Cơ chế băm và API không đổi; chỉ số tông đổi. Tông chỉ để **phân biệt**, không mang nghĩa trạng thái ([`../DESIGN.md`](../DESIGN.md) §2).

## Kích thước

Ba cỡ, đúng ba cỡ của [`../COMPONENTS.md`](../COMPONENTS.md) §2.2:

| Cỡ | Đường kính · cỡ chữ | Dùng khi |
| --- | --- | --- |
| `sm` | `--core-avatar-size-sm` = `--core-size-control-sm` (bản xem trước: nút tài khoản) · `--core-avatar-font-sm` | **Mặc định.** Nút tài khoản của thanh trên, hàng bảng, danh sách |
| `md` | `--core-avatar-size-md` = `--core-size-44` · `--core-avatar-font-md` = `--core-typography-label-md-size` | Danh sách thành viên, thẻ |
| `lg` | `--core-avatar-size-lg` = `--core-size-56` · `--core-avatar-font-lg` = `--core-typography-heading-md-size` | Đầu menu tài khoản, đầu màn hồ sơ |

**Không viền.**

## Trạng thái

| Trạng thái | Xử lý | Áp dụng |
| --- | --- | --- |
| `default` | Tròn `--core-avatar-radius`; ảnh hoặc chữ cái trên tông `--core-avatar-tone-<n>-bg` / `--core-avatar-tone-<n>-text`; không viền | Có |
| `hover` | **Không áp dụng cho chính avatar.** Không tương tác. Nằm trong `<button>` hay `<a>` (menu tài khoản) thì hover thuộc phần tử bao | — |
| `focus-visible` | **Không áp dụng.** Không nhận focus, không `tabindex`; phần tử bao nhận focus và vòng focus | — |
| `active` | **Không áp dụng.** Cùng lý do với `hover` | — |
| `disabled` | **Không áp dụng.** Avatar mô tả một người; người không "bị vô hiệu hoá". Tài khoản bị khoá nói bằng [`Tag.md`](./Tag.md) cạnh bên | — |
| `loading` | **Không áp dụng cho chính avatar.** Chờ dữ liệu thì nơi dùng đặt [`Skeleton.md`](./Skeleton.md) `variant="circle"` cùng cỡ vào chỗ avatar — không hiện chữ cái rồi đổi sang ảnh (cú nhảy làm người dùng tưởng dữ liệu đổi) | — |
| `error` | **Ảnh tải hỏng** → rơi ngay về chữ cái đầu, im lặng. 🛑 Không để trình duyệt hiện icon ảnh vỡ mặc định. Đổi `src` thì thử tải lại: trạng thái lỗi reset theo `src` | Có |
| `empty` | **Không có ảnh** → chữ cái đầu. **Tên rỗng** → icon `person-placeholder`. Hợp lệ, không phải lỗi: bản ghi hệ thống hay người dùng đã bị xoá vẫn cần một chỗ trong danh sách | Có |

Ảnh hỏng là chuyện thường và không quan trọng — mạng chậm, ảnh bị xoá ở kho lưu trữ — nên báo lỗi ở đây chỉ tạo nhiễu cho một sự cố vô hại.

## Token dùng

Token riêng của avatar, mặc định đọc ở `_token.scss` ([`../DESIGN.md`](../DESIGN.md) §6.5):

| Nhóm | Token |
| --- | --- |
| Màu | Sáu cặp `--core-avatar-tone-<n>-bg` / `--core-avatar-tone-<n>-text`, `n` từ 1 đến 6; mặc định tông `<n>` là `--core-color-cat-<n>-subtle` / `--core-color-cat-<n>-text` (ADR-0165). Bộ Pastel (ADR-0170, chỉ trên nhánh dự án) đổi giá trị, không đổi tên. Avatar không đọc màu đặc `--core-color-cat-<n>`: màu đặc phân loại không đứng một mình làm đồ hoạ ([`../DESIGN.md`](../DESIGN.md) §2) |
| Kích thước | `--core-avatar-size-sm`, `--core-avatar-size-md`, `--core-avatar-size-lg`; `--core-avatar-font-sm`, `--core-avatar-font-md`, `--core-avatar-font-lg` |
| Hình | `--core-avatar-radius` (mặc định `--core-radius-pill`) |

Tầng ngữ nghĩa đọc thẳng ([ADR-0133](../../adr/0133-css-component-doc-moi-token-ngu-nghia-khong-doc-nguyen-thuy-khong-doc-token-component-khac.md)):

| Nhóm | Token |
| --- | --- |
| Icon tên rỗng | `--core-size-icon-sm`, `--core-size-icon-md`, `--core-size-icon-lg` theo cỡ |

## Responsive

Component không có ngưỡng `$bp-*` riêng.

| Điều kiện | Hành vi |
| --- | --- |
| Mọi bề rộng | Cỡ theo khai báo, không co |
| Nút tài khoản ở thanh đầu | Avatar là thông tin hình duy nhất của nút; tên truy cập nằm ở `aria-label` của nút ([`AppShell.md`](./AppShell.md)), avatar bên trong vẫn trang trí |
| Cột avatar trong bảng khi bảng chuyển dạng thẻ | Do spec của bảng quyết; giữ cột tên chữ |

## Accessibility

| Khoản | Yêu cầu |
| --- | --- |
| Thẻ | `<span>` bao ngoài; `<img>` thật ở lớp 1. 🛑 Không đặt ảnh bằng `background-image` — mất `alt` và mất sự kiện lỗi để rơi lùi |
| Mặc định trang trí | Không `role`. Chữ cái `aria-hidden="true"`, ảnh `alt=""`. Đúng khi tên đã hiện bên cạnh: `alt="Ảnh của Nguyễn Văn A"` làm trình đọc đọc tên hai lần ở mỗi hàng bảng |
| Đứng một mình | Truyền `label`: ảnh nhận `alt="{label}"`; dùng chữ cái thì `label` nằm trong `.sr-only`. Chỉ truyền `label` khi **không** có tên hiển thị cạnh avatar |
| Focus | Avatar không nằm trong thứ tự Tab. Cần bấm (mở hồ sơ, mở menu) thì bọc bằng `<a>` hay `<button>` có tên truy cập; avatar là con của phần tử đó |
| Màu | Tông chỉ để phân biệt; chữ cái trên nền tông đạt ≥ 4.5:1 — [`../DESIGN.md`](../DESIGN.md) §12.6, hàng *Chữ phân loại trên nền nhạt* (thấp nhất trong sáu màu, kể cả trên nền thanh trên và lớp nổi). Không có kênh nào chỉ mang nghĩa bằng màu: avatar luôn đi cùng tên hay `label` |
| Chữ | `label` do nơi gọi truyền, đã dịch — [`../../wiki-core/fe/08-i18n.md`](../../wiki-core/fe/08-i18n.md) |

## API

Selector `core-avatar`, lớp `CoreAvatar`, tệp `avatar.ts` ở `shared/components/avatar/src/`. Cùng tệp xuất hai hàm thuần `coreInitials(name: string): string` và `coreAvatarTone(name: string): number` (trả `1…6`; tên rỗng trả `6`) — cho test, và cho nơi dùng cần đúng chữ cái của một người ở chỗ không dựng component. Checklist [`../../wiki-core/fe/05-component-library.md`](../../wiki-core/fe/05-component-library.md) §6.1, luật F70:

| # | Mục | Có / không áp dụng | Tên input, output, slot, khoá dịch, token hoặc lý do |
| --- | --- | --- | --- |
| 1 | Bốn quy ước | Có | `input()` dạng hàm; `input.required` chỉ cho `name`; tên trung tính nghiệp vụ; không `ViewChild` |
| 2 | Điểm mở rộng | Không áp dụng | Avatar là hình tròn chứa ảnh hoặc chữ, không có thân hay ô do nơi dùng quyết |
| 3 | `ControlValueAccessor` | Không áp dụng | Không phải control form |
| 4 | `input()`, `model()`, `output()` | Có | Toàn `input()` (`name`, `src`, `size`, `label`); không trạng thái hai chiều, không tương tác |
| 5 | Chuỗi ghi đè qua khoá dịch | Không áp dụng | Không có chuỗi mặc định; `label` do nơi gọi truyền |
| 6 | Token tầng component | Có | `--core-avatar-*` — đếm bằng `grep -c -- '--core-avatar-' src/FE/src/app/shared/components/avatar/src/_token.scss` |
| 7 | Harness | Có | `AvatarHarness` — mục *Harness*; có ở mã, lệch ở `with` (*Cần chốt* 4) |
| 8 | API công khai ổn định | Có | Đổi tên hay kiểu một input, đổi quy tắc lấy chữ cái hay băm tông (làm một người đổi màu ở mọi nơi) là thay đổi phá vỡ: mục *Dự án phải làm gì* trong `CHANGELOG.md` ([`../../quy-uoc/repo-artifact.md`](../../quy-uoc/repo-artifact.md) §15.2) |

| Tên | Chiều | Kiểu | Mặc định | Ghi chú |
| --- | --- | --- | --- | --- |
| `name` | `input.required` | `string` | — | Họ tên đầy đủ như trong hồ sơ, không viết tắt; quyết định chữ cái và tông. Bắt buộc: không tên thì không có chữ cái và không có tông |
| `src` | `input` | `string \| null` | `null` | URL ảnh. `null`, hoặc ảnh lỗi → rơi về chữ cái; đổi URL thì thử tải lại |
| `size` | `input` | `'sm' \| 'md' \| 'lg'` | `'sm'` | Phản ánh ra `data-size`. Mặc định là cỡ của nút tài khoản và hàng bảng — nơi dùng nhiều nhất |
| `label` | `input` | `string \| null` | `null` | Tên truy cập khi avatar đứng một mình. `null` = avatar là trang trí. Sai theo hướng an toàn: quên khai thì trình đọc bỏ qua avatar, đúng ở ca phổ biến nhất (avatar đứng cạnh cột tên) |

Không có `output` nào: không tương tác. Tông phản ánh ra `data-tone` từ `name` — không có input đổi tông. Component **dumb**: không tự gọi API lấy ảnh, không tự tra tên từ mã người dùng ([`../COMPONENTS.md`](../COMPONENTS.md) §5).

**Nhóm avatar chồng mép** ("và 3 người khác") không phải input của `Avatar` mà là component riêng nhận một mảng — nếu `Avatar` tự biết mình đang chồng lên ai thì nó phải biết về anh em của nó, và đó là ghép cứng. Chưa có; không dựng ở lượt này (`Cần chốt` #1).

### Harness

| Lớp | `hostSelector` | Thành viên |
| --- | --- | --- |
| `AvatarHarness` | `core-avatar` | `with({ name?, size? })` (**mã hôm nay: `initials?`** — *Cần chốt* 4); `getInitials()` (rỗng khi hiện ảnh), `hasImage()`, `getTone()`, `getSize()`, `getLabel()` (tên truy cập: `alt` hay chữ ẩn; `null` khi trang trí) |

## Ngoại lệ so với nguồn hình thức

Không có. HIG không có trang cho ảnh đại diện nên không có chuẩn để đo; không hàng nào của bảng dịch ở [`../DESIGN.md`](../DESIGN.md) §1.2 trỏ tới component này. Chữ cái đầu theo luật tên người Việt, tông theo tên, hình người cho tên rỗng là chức năng của component (từng là ba ngoại lệ `tro-nang`, người dùng duyệt Q6). Tông chỉ để phân biệt người, không mang nghĩa trạng thái nên không chạm hàng 12 (một màu một nghĩa); sáu tông trỏ dải phân loại đã về mã (bảng đầu tệp).

## Ổn định bố cục, hiệu năng

Không trạng thái nào đổi kích thước của avatar hay của phần tử liền kề: cỡ cố định theo `size`; ảnh hỏng rơi về chữ cái trong cùng khung tròn, không đổi kích thước. Nơi dùng đặt `Skeleton` `variant="circle"` cùng cỡ khi chờ. Luật CSS của [ADR-0146](../../adr/0146-ngan-sach-hieu-nang-fe-co-trang-toi-da-100-dom-luoi-3000-do-cpu-4x-tren-may-dev-cam-backdrop-filter-bong-hai-lop.md): không `backdrop-filter`, không bóng, không chuyển động. Ngân sách DOM: không áp dụng — không phải component danh sách; mỗi avatar một `<span>` và một `<img>` hay chữ.

## Do / Don't

- ✅ `name` là họ tên đầy đủ: "Nguyễn Thị Ngọc Diệp".
- ✅ Luôn hiện tên cạnh avatar trong bảng và danh sách.
- ✅ `label` nêu rõ là ai khi đứng một mình: "Nguyễn Văn An", khi không có tên hiện bên cạnh.
- ✅ Dùng `<img>` thật để bắt được sự kiện tải hỏng.
- ✅ Bọc avatar trong `<button>`/`<a>` có tên khi cần bấm.
- ❌ Không truyền `label` khi tên đã hiện bên cạnh — trình đọc đọc tên hai lần.
- ❌ Không dùng avatar làm cách duy nhất để nhận ra một người.
- ❌ Không đặt ảnh bằng `background-image`.
- ❌ Không cho avatar nhận focus.
- ❌ Không làm mờ avatar để nói tài khoản bị khoá — dùng [`Tag.md`](./Tag.md).
- ❌ Không dùng màu trạng thái cho tông của avatar.

## Cần chốt

| # | Câu hỏi | Ai trả lời được |
| --- | --- | --- |
| 1 | Nhóm avatar chồng mép: chưa có, spec cũ ghi "component riêng nhận mảng" nhưng chưa đặt tên và tầng lồng nhau ([`../COMPONENTS.md`](../COMPONENTS.md) §2.4). Dựng khi nào, tên gì | Dự án đầu tiên có màn danh sách thành viên |
| 2 | **Đã trả lời:** tên rỗng vẽ hình người `person-placeholder` | Đã trả lời |
| 3 | **Đã chốt 2026-11-13 (người dùng):** mọi tông dùng chung một cặp nền nhạt primary (`--core-color-bg-primary-subtle` / `--core-color-text-on-primary-subtle`) — **vế màu thay 2026-11-19** bởi ADR-0165: sáu tông trỏ dải phân loại (mục *Biến thể*); `md` = `--core-size-44`, `lg` = `--core-size-56`; cỡ chữ `md` theo `--core-typography-label-md-*`, `lg` theo `--core-typography-heading-md-*`. Tương phản cặp chung ghi vào [`../DESIGN.md`](../DESIGN.md) §12.6 | Đã trả lời |
| 4 | **Harness đã về mã (đọc 2026-11-19), còn một chỗ lệch:** `with` của mã lọc theo `initials` và `size`, spec khai `name` và `size`. Harness không đọc được `name` (tên không nằm trong DOM — chỉ chữ cái đầu, `alt` hay chữ ẩn của `label` ra ngoài). Khuyến nghị: đổi spec sang `initials?` — hay giữ `name?` và thêm cách harness suy ra tên | `frontend-expert`, `design-expert` |
| 5 | **Cỡ chữ `sm` — audit A6, 2026-11-16.** Bản xem trước vẽ 11px đậm; mã đọc `--core-typography-label-sm-size` (12.5px, đậm vừa). Spec chỉ gọi `--core-avatar-font-sm`, không nêu mặc định, và bảng token không có vai 11px đậm — spec thiếu, không phải mã sai. Hai đường: (a) giữ `--core-typography-label-sm-size`, `-weight` và ghi vào *Kích thước* — dùng bậc có sẵn, không mở rộng hệ token; (b) thêm một vai chữ mới cho 11px đậm — mở rộng hệ token, người dùng duyệt. Đề xuất: (a) **Trạng thái 2026-11-16: mặc định theo đề xuất (đường (a): giữ `--core-typography-label-sm-size` và độ đậm theo mã, không thêm vai chữ mới; ghi vào *Kích thước* khi người dùng duyệt), người dùng chưa duyệt riêng** — chưa là quyết định cuối. Đọc mã 2026-11-19: mã đọc `--core-typography-label-sm-size` kèm độ đậm `--core-typography-label-md-weight` (không phải `label-sm-weight`) ở mọi cỡ. | Người dùng |
| 6 | Tên rỗng vẽ hình người trên tông 6 — với dải phân loại đó là màu olive, không còn là nền nhạt chung như trước. Giữ tông 6, hay cho tên rỗng một nền trung tính (thêm một cặp token tầng component, mặc định `--core-color-bg-muted` / `--core-color-icon-subtle`) | Người dùng |
| 7 | Cỡ `md` = `--core-size-44`, `lg` = `--core-size-56` (*Cần chốt* 3, bảng *Kích thước*) là token nguyên thuỷ ([`../DESIGN.md`](../DESIGN.md) §12.2), mà §1.3 cấm CSS component đọc nguyên thuỷ. Mã đọc đúng hai token đó: `src/FE/src/app/shared/components/avatar/src/_token.scss`, chuỗi `var(--core-size-44)`, chuỗi `var(--core-size-56)` (`src/FE/src/app/shared/components/skeleton/_token.scss` cùng cách ở `$circle-md`, `$circle-lg`). Chưa có bậc ngữ nghĩa nào cho đường kính avatar: `--core-layout-sidebar-width-collapsed`, `--core-layout-toolbar-height` mang cùng số nhưng khác nghĩa. Đường (a): thêm hai bậc ngữ nghĩa kích thước avatar (mở rộng hệ token — người dùng duyệt tên và bậc); (b) đổi cỡ `md`, `lg` sang bậc `--core-size-control-*` có sẵn (đổi số đo đã chốt). Chưa tự quyết | Người dùng |

## Danh sách hành vi của bản cũ và phân loại

[ADR-0131](../../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) quyết định 17, [`../../wiki-core/fe/05-component-library.md`](../../wiki-core/fe/05-component-library.md) §11.2. **Bản cũ chưa có mã**: không `avatar.component.ts`, không nơi dùng, không ca ghim — nguồn duy nhất là spec cũ (`📐`, đọc ngày 2026-11-10). Không mục nào dưới đây đòi ca xanh trước khi xoá; bảng để người dựng biết mục nào của spec cũ còn, mục nào đổi.

| # | Điều spec cũ đòi | Phân loại | Ca đang ghim |
| --- | --- | --- | --- |
| 1 | Ba lớp rơi lùi: ảnh → chữ cái đầu → icon người chung | **giữ** cả ba — lớp ba là `person-placeholder` | *chưa có ca* |
| 2 | Ảnh hỏng rơi ngay về chữ cái, không hiện icon ảnh vỡ | **giữ** | *chưa có ca* — ca ở unit test của component mới |
| 3 | Chữ cái theo họ và tên, một hoặc hai chữ | **giữ** — hàm `initials`; không lấy tên đệm | *chưa có ca* |
| 4 | Một màu thương hiệu nhạt cho mọi chữ cái (không dãy màu theo tên) | **bỏ có chủ đích** — tông cố định theo tên (Q6); sáu tông theo dải phân loại từ 2026-11-19 (ADR-0165) | *chưa có ca* |
| 5 | `standalone`: `false` → `alt=""`, `true` → `alt` chứa tên | **giữ ý**, đổi tên: `label` — có thì avatar đứng một mình và mang tên; `null` thì trang trí | *chưa có ca* |
| 6 | Chữ cái đầu bọc `aria-hidden` khi tên hiện cạnh | **giữ** | *chưa có ca* |
| 7 | `onSurface2` đổi viền khi nằm trên `surface-2` | **bỏ có chủ đích** — avatar không viền; mã cũ chưa từng làm | *chưa có ca* |
| 8 | `loading`: vòng tròn xám do `SkeletonLoader` vẽ | **nơi dùng tự lo** — `Skeleton` `variant="circle"` cùng cỡ ([`Skeleton.md`](./Skeleton.md)) | *chưa có ca* |
| 9 | Biến thể `stacked` chồng mép | **bỏ có chủ đích** — chưa có; spec cũ tự ghi là component riêng chưa đặt tên (`Cần chốt` #1) | *chưa có ca* |
| 10 | Ba cỡ `sm`/`md`/`lg` mượn thang `--size-control-*` (28/34/42px) | **giữ** ba cỡ; đường kính theo bảng *Kích thước* | *chưa có ca* |
| 11 | Không nhận focus, không `tabindex`; cần bấm thì bọc | **giữ** | *chưa có ca* |

Việc cho `test-engineer` ở lượt thay: viết các ca *chưa có ca* ở unit test của component mới khi mã về.

## Lịch sử quyết định

| Quyết định | Nội dung |
| --- | --- |
| Cỡ, viền (2026-11-11, ADR-0140, người dùng duyệt) | `sm` 24 · `md` 28 · `lg` 32px có viền mảnh, mặc định `md` → `XS` · `S` · `L` của Fiori, không viền, mặc định `sm`. Vì sao: Fiori quyết thị giác; avatar thanh đầu đo 32px |
| Nguồn hình thức (2026-11-13, ADR-0143) | Thang cỡ Fiori, tham số nền theo tông của Horizon → khối avatar của bản xem trước (`sm` bằng `--core-size-control-sm`), nền chung `--core-color-bg-primary-subtle`; `md`, `lg`, bảng màu mười tông chờ duyệt. Dòng *Nguồn gốc*, *Mốc Fiori*, hai bảng ngoại lệ → *Mốc nguồn*, *Ngoại lệ so với nguồn hình thức*. Vì sao: Fiori, NXT thôi là nguồn |
| Tông (2026-11-11, ADR-0140; Q6 của ADR-0141) | Sáu tông chỉ thị → mười tông avatar Fiori, vẫn cố định theo tên. Vì sao: bảng màu avatar của Horizon; cố định theo người là ngoại lệ trợ năng đã duyệt |
| Tên rỗng (2026-11-11, ADR-0140) | "?" → hình người `person-placeholder`. Vì sao: Fiori vẽ hình đó khi không có chữ cái |
| Tệp sinh (2026-11-12, phiên chính chốt theo uỷ quyền 2026-11-12) | Spec ghi lớp `AvatarComponent`, hàm `initials`, `avatarTone` → `CoreAvatar`, `coreInitials`, `coreAvatarTone` của tệp sinh; mặc định `sm` và không viền ghi là đã về. Vì sao: mã lô 2 là tệp sinh, tên theo NXT đổi tiền tố (ADR-0139 quyết định 8) |
| 2026-11-12 | Sáu tông → mười tông; tên rỗng `?` → hình người `person-placeholder`; cỡ chữ `sm` đọc 12px nguyên thuỷ → `--core-avatar-font-*`; đầu menu tài khoản cỡ `lg` trở lại (đảo chốt AppShell cùng ngày) | Mã đã về (đợt 1 component); phiên chính chốt theo uỷ quyền 2026-11-12 |
| Mốc nguồn và bảng ngoại lệ đo theo HIG (2026-11-16, ADR-0153 quyết định 11, 12) | Dòng *Mốc nguồn* theo bản xem trước → trỏ HIG `color` (suy diễn); ba hàng ngoại lệ gỡ; thêm *Cần chốt* 5 (cỡ chữ `sm`, audit A6). Vì sao: không còn chuẩn HIG để đo các hàng đó |
| Tông theo dải phân loại (2026-11-19, [ADR-0165](../../adr/0165-nhanh-du-an-dat-navy-dong-nen-vua-lam-mac-dinh-bang-token-core-them-token-nhan-va-phan-loai-cho-tag-badge-avatar-the-so-lieu-khong-gop-ve-main.md) quyết định 4; chỉ trên nhánh dự án) | Mười tông băm theo tên, mọi tông một cặp nền nhạt primary → sáu tông băm theo tên, tông `<n>` mặc định `--core-color-cat-<n>-subtle` / `-text`. Đổi số tông làm một người đổi màu ở mọi nơi — thay đổi phá vỡ theo API mục 8, ghi `CHANGELOG.md`. Vì sao: người dùng chốt bảng tông Avatar trỏ dải phân loại; sáu tông để mỗi tông đúng một màu, không hai tông trùng màu |
| Đối chiếu sau W2 (2026-11-19) | Bảng đầu tệp: cỡ, sáu tông, harness từ "nợ FE W2, W4" → "đã về mã"; neo `return (h % 10) + 1;` → `return (h % 6) + 1;`; lệnh đếm token ở API mục 6 đổi đường dẫn `avatar/_token.scss` → `avatar/src/_token.scss`; thêm *Cần chốt* 7 (cỡ `md`, `lg` đọc nguyên thuỷ), ghi `with({ initials? })` ở *Cần chốt* 4. Giá trị thiết kế không đổi. Vì sao: đọc lại mã sau lượt W2 của `frontend-expert`; nhãn giữ `🚧` vì còn `with`, nguyên thuỷ ở cỡ `md`, `lg` |
| Bộ Pastel (2026-11-23, [ADR-0170](../../adr/0170-nhanh-du-an-thay-navy-dong-bang-bo-pastel-hai-che-do-nen-chu-trang-6e4efb-nen-trang-co-trang-tri-thanh-ben-chuyen-sac-vien-thuoc-component-giu-api.md); chỉ trên nhánh dự án) | Hình, tên token, API không đổi; giá trị sáu tông theo dải phân loại Pastel ở bảng token. Ghi rõ avatar chỉ đọc nền nhạt và chữ của tông, không màu đặc. Vì sao: người dùng chốt luật *màu đặc phân loại không đứng một mình làm đồ hoạ* (2026-11-23, `DESIGN.md` §2) |
