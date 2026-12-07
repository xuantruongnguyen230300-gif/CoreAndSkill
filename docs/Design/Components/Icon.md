---
kind: luat
scope: core
verified: chua-doi-chieu
---

# Icon

🚧 **ĐÃ CHỐT — ĐANG THI CÔNG.** Hình thức theo spec này là **Lucide**, vẽ bằng nét SVG nội tuyến trong `CoreIcon`, tên icon ở tầng API giữ ổn định ([ADR-0143](../../adr/0143-nguon-hinh-thuc-ios-don-gian-tu-dung-tren-token-va-cdk-bo-fiori-nxt-ha-co-tep-sinh-go-cong-cu-chep-mat-do-gon-menu-thu-hep.md) quyết định 4, [ADR-0144](../../adr/0144-gia-tri-token-chi-o-bang-may-doc-cua-design-md-bo-sinh-css-co-cong-khop-bang-icon-lucide-ten-on-dinh-phong-inter-khong-them-thu-vien-ui.md) quyết định 6, 8; người dùng chốt 2026-11-13). Mã hôm nay (đọc 2026-11-12) vẫn là `CoreIcon` vẽ SAP-icons v5 bằng đường SVG đặc — cột *Sẽ thành*. Chưa đối chiếu trọn tệp: chưa đo `forced-colors` trên trình duyệt thật (*Cần chốt* 1). Bảng dưới khai phần đã mở source ra so.

| Có thật hôm nay (đọc mã 2026-11-12) | Sẽ thành |
| --- | --- |
| Lớp, selector, ba input, lớp chủ, `data-icon`, `data-size`: `src/FE/src/app/shared/components/icon/icon.component.ts`, chuỗi `selector: 'core-icon'`, chuỗi `export class CoreIcon`, chuỗi `readonly name = input.required<CoreIconName>();`, chuỗi `'[attr.data-icon]': 'name()'`, chuỗi `class: 'core-icon',` | — |
| Cách vẽ và trợ năng (đọc mã 2026-12-07): `src/FE/src/app/shared/components/icon/icon.component.html`, chuỗi `viewBox="0 0 24 24"`, chuỗi `[attr.aria-hidden]="label() ? null : 'true'"` — không `innerHTML`. **Mọi đường nét gộp thành MỘT `<path>`:** chuỗi `<path [attr.d]="v.net" />`, với `v.net` do hàm `gopDuongVe` ở `src/FE/src/app/shared/components/icon/icon.component.ts` tạo — chuỗi `export function gopDuongVe(du: CoreIconData): CoreIconDuongVe {` — nối các đường nét của dữ liệu thành một `d`; một `<path>` nhiều đường con vẽ đúng như nhiều `<path>` cùng kiểu nét, vì nét không phụ thuộc quy tắc tô. Đường nào bắt đầu bằng `m` thì viết lại thành `M` tuyệt đối trước khi nối (hàm `moTuyetDoi`): `m` đầu một đường là toạ độ tuyệt đối, nhưng đứng sau đường khác trong cùng `d` nó thành tương đối. Kết quả gộp nhớ một lần cho mỗi tên: chuỗi `const DA_GOP = new Map<string, CoreIconDuongVe>();`. **Chấm đặc (`fills`) giữ `<path>` riêng:** chuỗi `<path class="core-icon__dac" [attr.d]="d" />`, mỗi chấm một phần tử — gộp hình tô có thể đục lỗ theo quy tắc `nonzero`; tô `currentColor` ở `icon.component.scss`, chuỗi `.core-icon__dac {`. Vì sao gộp: mỗi icon một `<path>` thay vì nhiều, để hàng lưới không nhân số phần tử DOM ([ADR-0146](../../adr/0146-ngan-sach-hieu-nang-fe-co-trang-toi-da-100-dom-luoi-3000-do-cpu-4x-tren-may-dev-cam-backdrop-filter-bong-hai-lop.md) quyết định 2). Ca: `icon.component.spec.ts`, chuỗi `mọi đường nét của icon gộp trong MỘT path`, chuỗi `icon có chấm đặc vẽ thêm path riêng`, chuỗi `describe('gopDuongVe'` | — |
| Tệp dữ liệu SAP-icons v5: `src/FE/src/app/shared/components/icon/sinh-du-lieu-icon.ts`, chuỗi `export type CoreIconName =`, chuỗi `export const CORE_ICONS: Readonly<Record<CoreIconName, CoreIconData>> = {`, chuỗi `export interface CoreIconData` | **Nợ FE W4:** bảng dữ liệu Lucide khoá bằng tên ổn định thay tệp này — [`../Icons.md`](../Icons.md) §1 |
| Hàm kiểm tên: `src/FE/src/app/shared/components/icon/icon-ten.ts`, chuỗi `export function toIconName(`, chuỗi `Object.hasOwn(CORE_ICONS, ten)`, chuỗi `export function toMenuIconName(`, chuỗi `export const ICON_MENU_MAC_DINH: CoreIconName = 'record';`, chuỗi `isDevMode()` | — |
| Style trong lớp, token qua partial: `src/FE/src/app/shared/components/icon/icon.component.scss`, chuỗi `@layer core.components`, chuỗi `@use './token' as tp;`, chuỗi `--icon-effective-size: #{tp.$size};`, chuỗi `@media (forced-colors: active)`, chuỗi `fill: CanvasText;`; partial `src/FE/src/app/shared/components/icon/_token.scss`, chuỗi `$size: var(--core-icon-size, var(--core-size-icon-md));`; ba token cỡ ở `src/FE/src/styles/sinh-ngu-nghia.css`, chuỗi `--core-size-icon-md:` | Partial xoá khi mặc định sinh từ bảng token ([`../DESIGN.md`](../DESIGN.md) §6.5); hàng `fill: CanvasText;` đổi sang nét theo spec này — **Nợ FE W4** |
| Harness: `src/FE/src/app/shared/components/icon/icon.harness.ts`, chuỗi `export class IconHarness` | — |
| Xuất công khai: `src/FE/src/app/shared/components/icon/public-api.ts`, chuỗi `export { CoreIcon } from './icon.component';` | — |
| Giấy phép Lucide (ISC kèm MIT): `src/FE/public/giay-phep/lucide.txt`, chuỗi `ISC License` — [`../Icons.md`](../Icons.md) §1 | — |
| Ca kiểm: `src/FE/src/app/shared/components/icon/icon.component.spec.ts`, chuỗi `describe('CoreIcon'`, chuỗi `describe('toIconName'`, chuỗi `describe('toMenuIconName'`, chuỗi `describe('CORE_ICONS'` | Ca kiểm `forced-colors` trên trình duyệt — *Cần chốt* 1 |
| Nơi dùng: mẫu thẻ trong `src/FE/src/app/platform/`, chuỗi `<core-icon`; menu từ máy chủ qua `toMenuIconName`: `src/FE/src/app/platform/shell/shell.component.ts`, chuỗi `icon: toMenuIconName(muc.icon) ?? undefined,`; `src/FE/src/app/platform/trang-chu/pages/trang-chu/trang-chu.page.ts`, chuỗi `icon: toMenuIconName(muc.icon),` | — |

**Nền:** tự dựng, HTML và SVG thuần — một `<svg>` vẽ từ dữ liệu; không bọc thư viện, không CDK. Không có hành vi "khó" nào theo [`../COMPONENTS.md`](../COMPONENTS.md) §4. Thư mục `src/FE/src/app/shared/components/icon/` — hàng `icon` của bảng đối chiếu ở [`../COMPONENTS.md`](../COMPONENTS.md) §3.1; tệp chia theo [`../../quy-uoc/fe-ui-conventions.md`](../../quy-uoc/fe-ui-conventions.md) §1.5.

**Mốc nguồn:** HIG không có trang tương ứng — suy diễn từ `buttons` và `sidebars`, nơi HIG dựa vào bộ ký hiệu của hệ điều hành (đọc 2026-11-16); bộ ký hiệu thay bằng Lucide theo luật web LW12; giá trị: bản xem trước đã duyệt 2026-11-13, khối "icon" (SVG nội tuyến vẽ theo Lucide); token: nhóm `--core-size-icon-*`, `--core-icon-size`.

---

## Mục đích

Vẽ một icon Lucide của Core bằng SVG nội tuyến — trang trí theo mặc định, mang nghĩa khi có `label`.

## Khi nào dùng / khi nào KHÔNG dùng

| Dùng | Không dùng |
| --- | --- |
| Icon đi kèm nhãn chữ trong nút, mục menu, mục điều hướng, tag, khối trống | 🛑 Nút chỉ có icon — đừng đặt `(click)` lên `core-icon`. Dùng nút chỉ-có-icon của [`Button.md`](./Button.md) kèm nhãn cho trình đọc màn hình |
| Icon đứng một mình mà nghĩa hiển nhiên, không tương tác, có `label` — chấm trạng thái trong ô bảng | 🛑 Logo, hình minh hoạ thương hiệu → tài sản ở `Assets/` của dự án, không vào bộ icon ([`../Icons.md`](../Icons.md) §1) |
| Icon do component khác của Core vẽ bên trong nó — nút đóng, mũi tên phân trang, icon trạng thái của ô nhập | 🛑 Hình không có trong bộ → thêm theo [`../Icons.md`](../Icons.md) §6. Không dán SVG tay vào template |
| | 🛑 Emoji làm icon → chọn icon trong bộ, hoặc dùng chữ |
| | 🛑 Chỉ báo đang tải → [`BusyIndicator.md`](./BusyIndicator.md); đang xử lý không dùng icon, vẽ bằng CSS ([`../Icons.md`](../Icons.md) §5, dòng *Đang xử lý*) |
| | 🛑 Hình minh hoạ trang trống, trang lỗi → [`EmptyState.md`](./EmptyState.md) |

## Biến thể

Không có biến thể màu: nét vẽ `currentColor`, nên icon mang màu chữ của phần tử chứa nó. Màu riêng do component chứa icon đặt — [`../Icons.md`](../Icons.md) §4.

| Biến thể | Vai | Dùng khi |
| --- | --- | --- |
| Trang trí — mặc định, không `label` | Vô hình với trình đọc màn hình | Có chữ đi kèm nói cùng điều; icon nằm trong nút đã có nhãn |
| Mang nghĩa — có `label` | Trình đọc đọc `label` như tên của một hình | Icon là thông tin duy nhất và không tương tác |

Một trục duy nhất: trợ năng. Chỉ một bộ icon (Lucide) — [`../Icons.md`](../Icons.md) §1.

## Kích thước

> 📖 Giá trị: đọc [`../DESIGN.md`](../DESIGN.md). File này chỉ gọi tên token.

| `size` | Token | Dùng khi |
| --- | --- | --- |
| `sm` | `--core-size-icon-sm` | Trong nút, tag, ô bảng |
| `md` | `--core-size-icon-md` | Icon độc lập |
| `lg` | `--core-size-icon-lg` | Khối trống, điều hướng |
| không đặt — **mặc định** | `--core-icon-size`, tầng component, trỏ về `--core-size-icon-md` | Component chứa icon tự đặt `--core-icon-size` cho icon bên trong. Nơi gọi không phải chọn cỡ |

Icon luôn vuông: bề rộng và bề cao cùng một token (`inline-size`, `block-size` của phần tử chủ; `svg` lấp đầy). Cỡ không đổi theo mật độ, không theo cỡ chữ; người dùng phóng to trình duyệt thì icon phóng theo. Bốn luật hình học ở [`../Icons.md`](../Icons.md) §3.

## Trạng thái

| Trạng thái | Xử lý | Áp dụng |
| --- | --- | --- |
| `default` | Vẽ đường của tên ở `name` trong `svg` `viewBox` 24, nét `currentColor`, không tô, đầu và nối nét tròn, độ dày nét `--core-size-icon-stroke` | Có |
| `hover` | **Không áp dụng.** Icon không nhận tương tác; màu đổi theo phần tử cha khi cha đổi | Không |
| `focus-visible` | **Không áp dụng.** `svg` mang `focusable="false"` và không nằm trong thứ tự Tab; vòng focus thuộc phần tử tương tác chứa icon | Không |
| `active` | **Không áp dụng** — cùng lý do với `hover` | Không |
| `disabled` | **Không áp dụng.** Icon không có thuộc tính vô hiệu; màu theo phần tử cha. Cha vô hiệu bằng độ mờ `--core-opacity-disabled` thì icon mờ theo cha; cha đổi màu icon thì đặt qua token tầng component của cha, trỏ về nhóm `--core-color-icon-*` | Không |
| `loading` | **Không áp dụng.** Đường vẽ nằm sẵn trong bundle, không chờ tải gì — không nháy ô vuông như icon font | Không |
| `error` | **Không áp dụng** trong component. Tên sai trong template tĩnh là lỗi lúc build; tên lạ đến lúc chạy dừng ở hàm kiểm tên (mục *API dự kiến*) và nơi gọi không đặt `core-icon`. Phòng thủ: tên không có trong bảng thì vẽ `svg` rỗng, không ném lỗi (`icon.component.ts`, chuỗi `const du = BANG_TRA[ten];` rồi chuỗi `if (!du) return null;`) | Không |
| `empty` | **Không áp dụng.** `name` bắt buộc, không có "icon rỗng". Mục không có icon thì nơi gọi không đặt `core-icon` — ví dụ tên lạ từ máy chủ, đã qua `toMenuIconName` mà ra `null`. Mục menu điều hướng mà máy chủ trả `icon: null` hay rỗng không rơi vào ca này: `toMenuIconName` trả icon mặc định | Không |

## Token dùng

| Nhóm | Token |
| --- | --- |
| Cỡ theo input `size` | `--core-size-icon-sm` · `--core-size-icon-md` · `--core-size-icon-lg` |
| Cỡ kế thừa — tầng component | `--core-icon-size`, trỏ về `--core-size-icon-md` |
| Màu | Không có token riêng: `currentColor`. Component chứa icon đọc token tầng component của nó, trỏ về nhóm `--core-color-icon-*` |
| Độ dày nét | `--core-size-icon-stroke` |
| Chế độ màu cưỡng bức (`forced-colors: active`) | Từ khoá màu hệ thống `CanvasText` cho nét — từ khoá của CSS, không phải token |

Mặc định của `--core-icon-size` viết một lần ở partial `_token.scss`; không tệp nào dưới `src/FE/src/styles/` khai `--core-icon-size`, nên cỡ gán ở tổ tiên tới icon bằng kế thừa ([ADR-0138](../../adr/0138-token-tang-component-doc-kem-mac-dinh-tu-partial-canh-component-core-khong-gan-o-root-hay-host-siet-ngan-sach-initial.md) quyết định 1, 2). Biến nội bộ `--icon-effective-size` theo khuôn `--<gốc>-<tên>` của [`../COMPONENTS.md`](../COMPONENTS.md) §6.

## Responsive

| Ngưỡng | Hành vi |
| --- | --- |
| Mọi điểm ngắt | Không đổi. Icon không có truy vấn bề rộng nào; cỡ do token và do component chứa nó quyết |

## Accessibility

| Khoản | Yêu cầu |
| --- | --- |
| Vai trò — trang trí | `svg` mang `aria-hidden="true"`, không có `role`, không có tên truy cập |
| Vai trò — mang nghĩa | Có `label`: `svg` mang `role="img"` và `aria-label` bằng `label`, bỏ `aria-hidden` |
| Focus | `focusable="false"` trên `svg`; không `tabindex`; không bao giờ là điểm dừng của phím Tab |
| Bàn phím | Không có phím nào — icon không tương tác |
| Đọc lên | Trang trí: không gì. Mang nghĩa: đúng chuỗi `label` |
| Nhãn | `label` là chuỗi đã dịch, nơi gọi truyền vào; nói **nghĩa**, không tả hình — "Cảnh báo", không phải "Tam giác chấm than". Không dùng tên truy cập tiếng Anh của nguồn icon |
| Tương phản | Icon mang nghĩa ≥ 3:1 với nền — [`../Icons.md`](../Icons.md) §4. Quét axe không đo được tương phản của hình, nên review giữ |
| Màu cưỡng bức | Trong `forced-colors: active`, nét chuyển sang `CanvasText`, nên icon không mất trong chế độ tương phản cao — *Cần chốt* 1 |
| An toàn | Vẽ `path` bằng ràng buộc thuộc tính `d` từ dữ liệu, không `innerHTML` — không có chỗ nào để chèn mã, và không cần nới CSP |

Phép thử *trang trí hay mang nghĩa* và hai ca của icon mang nghĩa ở [`../Icons.md`](../Icons.md) §7.

## API

Selector phần tử `core-icon`, lớp `CoreIcon`, tệp `icon/icon.component.ts`. Thư mục còn xuất ở `public-api.ts`: bảng `CORE_ICONS`, kiểu `CoreIconName` — hợp các khoá của `CORE_ICONS` —, `CoreIconData`, `CoreIconSize`, hàm `toIconName`, hàm `toMenuIconName`, hằng `ICON_MENU_MAC_DINH`; lớp harness `IconHarness` ở `icon.harness.ts`. Checklist [`../../wiki-core/fe/05-component-library.md`](../../wiki-core/fe/05-component-library.md) §6.1, luật F70:

| # | Mục | Có / không áp dụng | Tên input, output, slot, khoá dịch, token hoặc lý do |
| --- | --- | --- | --- |
| 1 | Bốn quy ước | Có | `input()` dạng hàm; `input.required` cho `name`; tên trung tính nghiệp vụ — `name`, `size`, `label`; không `ViewChild` |
| 2 | Điểm mở rộng | Không áp dụng | Hình đến từ bảng icon; thêm hình theo [`../Icons.md`](../Icons.md) §6 |
| 3 | `ControlValueAccessor` | Không áp dụng | Không phải control biểu mẫu |
| 4 | `input()`, `model()`, `output()` | Có | Ba `input()` (`name`, `size`, `label`); không `model()`, không `output()` |
| 5 | Chuỗi ghi đè qua khoá dịch | Không áp dụng | Không có chuỗi mặc định; `label` do nơi gọi truyền đã dịch ([`../../wiki-core/fe/08-i18n.md`](../../wiki-core/fe/08-i18n.md)) |
| 6 | Token tầng component | Có | `--core-icon-size` |
| 7 | Harness | Có | `IconHarness` — đọc tên (qua `data-icon`), cỡ, `label`, icon có đang trang trí không |
| 8 | API công khai ổn định | Có | Đổi tên hay kiểu của một input, đổi chữ ký `toIconName`, hay **bỏ một tên khỏi `CORE_ICONS`** là thay đổi phá vỡ — mục *Dự án phải làm gì* trong `CHANGELOG.md` ([`../../quy-uoc/repo-artifact.md`](../../quy-uoc/repo-artifact.md) §15.2). Thêm một tên thì không phá vỡ |

| Tên | Chiều | Kiểu | Mặc định | Ghi chú |
| --- | --- | --- | --- | --- |
| `name` | `input.required` | `CoreIconName` | Không có mặc định — bắt buộc | Không nhận `string`, không tiền tố `sap-icon://`. Template được kiểm kiểu chặt — `src/FE/tsconfig.json`, chuỗi `"strictTemplates": true` — nên gõ sai tên trong template tĩnh là lỗi lúc build. Tên ổn định, ghi trần ([`../Icons.md`](../Icons.md) §5.2) |
| `size` | `input` | `CoreIconSize` — `'sm'` · `'md'` · `'lg'` | Không đặt: kế thừa `--core-icon-size` | Đặt khi icon đứng ngoài một component đã quy cỡ cho nó |
| `label` | `input` | `string \| null` | `null` — trang trí | Chỉ cho icon mang nghĩa mà không có chữ đi kèm. Đặt `label` thì `svg` thành `role="img"` |
| `data-icon` | thuộc tính trên phần tử chủ | `CoreIconName` | Luôn có, bằng `name` | Cho harness và test tìm icon theo tên mà không đọc `path` |
| `data-size` | thuộc tính trên phần tử chủ | `CoreIconSize` | Chỉ có khi đặt `size` | Style đọc cỡ từ thuộc tính này |
| Output | — | — | Không có | Icon không phát sự kiện |

**Dữ liệu — `CORE_ICONS`:** khoá là tên icon ổn định, giá trị `CoreIconData` mang tên Lucide nguồn và đường vẽ trong `viewBox` 24 ([`../Icons.md`](../Icons.md) §1). Core chưa hỗ trợ chiều chữ phải-sang-trái nên component không lật icon có hướng — *Cần chốt* 2. Thêm tên theo [`../Icons.md`](../Icons.md) §6.

**Hàm kiểm tên `toIconName`** — cho tên đến lúc chạy, như trường `icon` của menu từ máy chủ ([`../../contracts/meta-menu.md`](../../contracts/meta-menu.md) §1.3). Nhận `string | null | undefined`, trả `CoreIconName | null`:

| Đầu vào | Trả | Cảnh báo |
| --- | --- | --- |
| Một khoá của `CORE_ICONS`, đúng nguyên chuỗi | Chính tên đó, kiểu `CoreIconName` | Không |
| `null`, `undefined`, chuỗi rỗng | `null` | Không — không có icon là dữ liệu hợp lệ |
| Tên lạ — tiền tố `sap-icon://`, tên Tabler cũ, khác hoa thường | `null` | Bản dev ghi một cảnh báo nêu tên lạ; bản production im lặng (`icon-ten.ts`, chuỗi `isDevMode()`) |

- Hàm thuần, khai cạnh `CORE_ICONS`. Không cắt tiền tố, không ánh xạ tên cũ sang tên mới — khoá của `CORE_ICONS` là nguồn duy nhất của tên ([`../Icons.md`](../Icons.md) §5.7). Tra khoá bằng `Object.hasOwn`, không `in` — `constructor`, `toString` không phải khoá.
- Nơi gọi trực tiếp: chỗ nhận tên icon từ máy chủ mà không phải mục menu điều hướng. Kết quả `null` thì không đặt `core-icon`. `core/` không import hàm này (luật F1).

**Hàm `toMenuIconName` và hằng `ICON_MENU_MAC_DINH`** — cho trường `icon` của mục menu điều hướng từ máy chủ, nơi mục luôn có icon:

| Đầu vào | Trả | Cảnh báo |
| --- | --- | --- |
| `null`, `undefined`, chuỗi rỗng | `ICON_MENU_MAC_DINH` (`record`) | Không |
| Một khoá của `CORE_ICONS` | Chính tên đó | Không |
| Tên lạ | `null` — **không** thay bằng icon mặc định | Bản dev cảnh báo (qua `toIconName`) |

- Nơi gọi: `platform/shell` (`shell.component.ts`) và `platform/trang-chu` (`trang-chu.page.ts`). Kết quả `null` thì không vẽ icon. Chi tiết nghiệp vụ hiển thị: [`../Icons.md`](../Icons.md) §5.3, §5.7.
- 🛑 Không ép kiểu `string` sang `CoreIconName` bằng `as` ở bất kỳ đâu — làm thế là bỏ qua đúng phép kiểm mà kiểu tồn tại để làm.

## Ngoại lệ so với nguồn hình thức

Không có. Bộ ký hiệu của HIG là tài sản của hệ điều hành; Core dùng Lucide tự phục vụ: luật web LW12, hàng 8 của bảng dịch ở [`../DESIGN.md`](../DESIGN.md) §1.2, không lặp ở đây. Tên icon ổn định ở tầng API, ánh xạ sang hình Lucide qua `toIconName`, `toMenuIconName` (từng là ngoại lệ #1, `nghiep-vu`), là hợp đồng menu từ máy chủ — [`../../contracts/meta-menu.md`](../../contracts/meta-menu.md) §1.3, [`../Icons.md`](../Icons.md) §1 — không là chỗ khác trang nguồn.

## Ổn định bố cục, hiệu năng

Không trạng thái nào đổi kích thước hay vị trí của component liền kề: icon vuông, cỡ do token quyết, đường vẽ nằm sẵn trong bundle nên không chờ tải, không nháy ô trống. Luật CSS của [ADR-0146](../../adr/0146-ngan-sach-hieu-nang-fe-co-trang-toi-da-100-dom-luoi-3000-do-cpu-4x-tren-may-dev-cam-backdrop-filter-bong-hai-lop.md): không `backdrop-filter`, không bóng, không chuyển động. Ngân sách DOM: một `<svg>` và **một `<path>`** cho mỗi icon — mọi đường nét gộp vào một `d` (hàng *Cách vẽ và trợ năng* ở bảng đầu tệp); chỉ icon có chấm đặc mới thêm `<path>`, mỗi chấm một. Nơi dùng có danh sách (hàng bảng, mục menu) tính icon vào ngân sách DOM của danh sách đó.

## Do / Don't

- ✅ Truyền tên trong bộ, không tiền tố: `name="add"`.
- ✅ Để icon trang trí khi có chữ đi kèm; nhãn của nút chỉ có icon đặt trên nút.
- ✅ Đưa tên từ máy chủ qua `toIconName` trước khi tới `core-icon` (mục menu điều hướng thì qua `toMenuIconName`); kết quả `null` thì không đặt `core-icon`.
- ✅ Để component chứa icon quyết cỡ qua `--core-icon-size`; chỉ đặt `size` khi icon đứng ngoài component nào quy cỡ cho nó.
- ❌ Đặt `(click)` hay `tabindex` lên `core-icon` — dùng nút.
- ❌ Truyền `label` cho icon đứng cạnh chữ — trình đọc sẽ đọc hai lần.
- ❌ Ép `string` sang `CoreIconName` bằng `as`.
- ❌ Đặt màu literal cho icon, hay đổi `stroke`, `fill` — đổi màu bằng `currentColor` của cha.
- ❌ Dán SVG vào template thay cho `core-icon`.

## Cần chốt

| # | Câu hỏi | Ai trả lời được |
| --- | --- | --- |
| 1 | Trong `forced-colors: active`, nét bị ép về `CanvasText` kể cả khi icon nằm trong mục đang chọn mà hệ thống tô bằng màu khác. Mất tương phản thật hay không chỉ thấy khi chạy; chưa có ca kiểm trên trình duyệt thật | Người đo trên trang trưng bày, trong chế độ tương phản cao |
| 2 | Icon có hướng — mũi tên, chevron — chưa tự lật khi `dir="rtl"`; cờ `ltr` đã nằm trong dữ liệu nhưng component không đọc | Không cần tới khi có ngôn ngữ viết từ phải sang trái |
| 3 | Giấy phép Lucide (ISC kèm MIT) chưa vào repo: kiến trúc sư đọc giấy phép trong gói và tệp SVG của phiên bản ghim, ghi một dòng ở [`../../adr/nhat-ky-quyet-dinh.md`](../../adr/nhat-ky-quyet-dinh.md), rồi `frontend-expert` đặt dưới `src/FE/public/giay-phep/` — [`../Icons.md`](../Icons.md) §1, luật F77 | Kiến trúc sư |

## Lịch sử quyết định

| Ngày | Giá trị cũ → giá trị mới | Vì sao |
| --- | --- | --- |
| 2026-11-12 | Spec mô tả `core-icon`, `IconComponent`, bảng `ICONS` Tabler, `icon.data.ts`, token `--core-icon-stroke`, tên Tabler → mô tả `core-icon`, `CoreIcon`, `CORE_ICONS` SAP-icons v5 và TNT, `sinh-du-lieu-icon.ts`, không token nét | Mã lô 1 đợt Fiori đã về; phiên chính chốt theo uỷ quyền 2026-11-12. Căn cứ: ADR-0140 quyết định 26, ADR-0141 quyết định 36, 37 |
| 2026-11-12 | Bảng *Icon thêm tay — đường 2* (`power`) và thủ tục hai đường → một thủ tục qua công cụ chép | Không còn thêm tay vào tệp dữ liệu — tệp sinh cấm sửa (luật F74); `power` đã thay bằng `media-pause`, `media-play` ([`../Icons.md`](../Icons.md) §5.5) |
| 2026-11-12 | Bảng *Độ lệch so với NXT* → *Ngoại lệ so với Fiori* và *Ngoại lệ so với NXT* | Khuôn spec đợt Fiori — [`../CLAUDE.md`](../CLAUDE.md) §6 |
| 2026-11-13 | SAP-icons v5 và TNT vẽ đặc, hai bộ → Lucide vẽ nét, một bộ; tên ổn định giữ; dòng *Nguồn gốc*, *Mốc Fiori*, hai bảng ngoại lệ → *Mốc nguồn*, *Ngoại lệ so với nguồn hình thức* | ADR-0143 quyết định 4, ADR-0144 quyết định 6, 8; người dùng chốt 2026-11-13 |
| 2026-11-12 | *Cần chốt* 3, 4 mở → đóng: giấy phép bộ TNT Apache-2.0 kèm phát hành giấy phép OpenUI5; mã `tro-nang` cho SVG thay phông; thêm dòng nguồn dữ liệu icon (gói 2.28.1 `dist/v5`) | Phiên chính chốt theo uỷ quyền 2026-11-12 — nhật ký quyết định, ba dòng cùng ngày |
| 2026-11-16 | Dòng *Mốc nguồn* theo bản xem trước → trỏ HIG (không có trang, suy diễn), bộ ký hiệu là luật web LW12; hàng ngoại lệ về tên icon gỡ, nội dung chuyển vào văn xuôi | ADR-0153 quyết định 11, 12 |
| 2026-12-07 | Không đổi hình hay API. Hàng *Cách vẽ và trợ năng*: neo `[attr.viewBox]="duLieu()?.viewBox ?? null"`, `fill="currentColor"`, `[attr.d]="d.path"` (một `<path>` cho mỗi đường) → mọi đường nét gộp thành MỘT `<path>` qua `gopDuongVe`, chấm đặc giữ `<path>` riêng; neo hàng trạng thái `error` `BANG_TRA[this.name()] ?? null` → `const du = BANG_TRA[ten];`; mục *Ổn định bố cục, hiệu năng* ghi một `<path>` mỗi icon | Mã đổi để đạt ngân sách DOM của lưới ([ADR-0146](../../adr/0146-ngan-sach-hieu-nang-fe-co-trang-toi-da-100-dom-luoi-3000-do-cpu-4x-tren-may-dev-cam-backdrop-filter-bong-hai-lop.md) quyết định 2); hình vẽ ra như nhau, chỉ số phần tử đổi. Phiên chính giao sửa spec theo mã đọc 2026-12-07 |
