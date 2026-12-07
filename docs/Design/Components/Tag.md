---
kind: luat
scope: core
verified: chua-doi-chieu
---

# Tag

🚧 **ĐÃ CHỐT — ĐANG THI CÔNG.** Mã `Tag` đã về ngày 2026-11-12 (lô 2, đọc mã): hai component `core-tag`, `core-badge`, thay `Badge` cũ ([ADR-0131](../../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) quyết định 10); mã chịu mọi luật như mã viết tay ([ADR-0143](../../adr/0143-nguon-hinh-thuc-ios-don-gian-tu-dung-tren-token-va-cdk-bo-fiori-nxt-ha-co-tep-sinh-go-cong-cu-chep-mat-do-gon-menu-thu-hep.md) quyết định 8). Spec `Badge` đã rút ngày 2026-11-10 theo [`../COMPONENTS.md`](../COMPONENTS.md) §8. Chưa có người mở tệp này ra đối chiếu trọn với mã nên `verified:` giữ `chua-doi-chieu`. **Đọc lại mã 2026-11-19 sau lượt W2 của `frontend-expert`:** hình viên thuốc nền nhạt, tông nhấn `accent`, sáu tông phân loại `cat-1` … `cat-6` (thêm 2026-11-19, [ADR-0165](../../adr/0165-nhanh-du-an-dat-navy-dong-nen-vua-lam-mac-dinh-bang-token-core-them-token-nhan-va-phan-loai-cho-tag-badge-avatar-the-so-lieu-khong-gop-ve-main.md) — chỉ trên nhánh dự án), tên token `--core-tag-none-*` và harness đã về mã. Ca đo tông mới ở `tag.spec.ts` (W3) chạy xanh 2026-11-22. Nhãn còn `🚧` vì nợ ở cột *Còn nợ → sẽ thành*: `TagHarness.isWrapped()` chưa có, `CHANGELOG.md` chưa ghi việc gỡ `size`, `dot`, `wrap` của tag. **Bộ Pastel (2026-11-23, [ADR-0170](../../adr/0170-nhanh-du-an-thay-navy-dong-bang-bo-pastel-hai-che-do-nen-chu-trang-6e4efb-nen-trang-co-trang-tri-thanh-ben-chuyen-sac-vien-thuoc-component-giu-api.md), chỉ trên nhánh dự án):** hình tag, badge không đổi — viên thuốc nền nhạt, cùng tên token tông; chỉ **giá trị** các tông đổi ở bảng token: trạng thái và phân loại lấy năm màu sắc của khách (`info`, `cat-1` lam; `success`, `cat-3` lục; `warning`, `cat-4` cam; `cat-5` hồng; `cat-6` tím chủ đạo; `cat-2` tạm trộn lam với lục), tông nhấn từ đồng sang hồng — `accent` của `core-badge` nền hồng, chữ tối. CSS sinh đã mang giá trị Pastel (đọc mã 2026-11-23) — hàng *Bộ Pastel* của bảng dưới. **Hướng "tông phân loại lưu trên bản ghi"** (mục *Ô chọn tông phân loại trong form*, *Cần chốt* 9) **tạm dừng** từ 2026-11-23, chưa bỏ: mục đó mang `📐`, không ai dựng.

| Mục trong spec | Có thật hôm nay (đọc mã 2026-11-12; hàng ghi 2026-11-19, 2026-12-07 đã đọc lại) | Còn nợ → sẽ thành |
| --- | --- | --- |
| Hai lớp và selector | `src/FE/src/app/shared/components/tag/src/tag.ts`, chuỗi `selector: 'core-tag'`, chuỗi `export class CoreTag`, chuỗi `selector: 'core-badge'`, chuỗi `export class CoreBadge`; xuất từ `src/FE/src/app/shared/components/tag/public-api.ts` | Không còn nợ |
| `core-tag` — năm tông trạng thái, icon mặc định theo tông, xuống dòng | `src/FE/src/app/shared/components/tag/src/tag.ts`, chuỗi `export type CoreTone =`, chuỗi `const TONE_ICON`, chuỗi `readonly tone = input<CoreTone>('none');`, chuỗi `readonly icon = input<CoreIconName \| null \| undefined>(undefined);`; `src/FE/src/app/shared/components/tag/src/tag.scss`, chuỗi `overflow-wrap: anywhere;` (đọc mã 2026-11-19; stylesheet nay là `tag.scss`, không còn `tag.css`) | Không còn nợ |
| Hình viên thuốc nền nhạt theo spec này (ADR-0143) | **Đã về** (đọc mã 2026-11-19): `src/FE/src/app/shared/components/tag/src/tag.scss`, chuỗi `border-radius: tp.$tag-radius;`, chuỗi `background-color: var(--_tag-bg);`, chuỗi `padding-inline: var(--core-space-inset-sm);`; ca `src/FE/src/app/shared/components/tag/src/tag.spec.ts`, ca `a pill with the light fill of its tone, the height of the tag token, and never a tab stop` | Không còn nợ |
| `inverted` | **Có ở mã.** `src/FE/src/app/shared/components/tag/src/tag.ts`, chuỗi `readonly inverted = input(false, { transform: booleanAttribute });`, chuỗi `'[attr.data-inverted]': 'inverted() \|\| null',`. Không còn quy tắc CSS riêng: `tag.scss` không có chuỗi `data-inverted` — vẽ như tag thường; ca `tag.spec.ts`, ca `inverted is drawn like a plain tag: same fill, same padding, same weight`. Màn chi tiết người dùng dùng (đọc spec màn `10`) | Không còn nợ — vẽ như tag thường (người dùng chốt 2026-11-13); mẫu hình đặc chờ duyệt (*Cần chốt* 5) |
| Không tương tác | `src/FE/src/app/shared/components/tag/src/tag.spec.ts`, ca `a pill with the light fill of its tone, the height of the tag token, and never a tab stop` (không `tabindex`, không `data-size`, không `data-wrap`); ca `a long label wraps inside the pill, is never cut with an ellipsis` | Không còn nợ |
| Nhãn đứng thẳng trong viên, không `<span>` bọc | **Có** (đọc mã 2026-12-07): `src/FE/src/app/shared/components/tag/src/tag.ts`, mẫu của `core-tag` — chuỗi `<core-icon [name]="name" />` rồi chuỗi `<ng-content />`, không phần tử bọc nhãn; nhãn là mục flex ẩn danh của viên. `src/FE/src/app/shared/components/tag/src/tag.scss`, chuỗi `core-tag.core-tag {` mang `overflow-wrap: anywhere;` — hạ kích thước nội dung nhỏ nhất của chữ xuống một ký tự, nên mục ẩn danh co được khi nhãn dài (hàng *xuống dòng* ở trên). Vì sao: một `<span>` bọc mỗi tag nhân với số hàng của lưới ([ADR-0146](../../adr/0146-ngan-sach-hieu-nang-fe-co-trang-toi-da-100-dom-luoi-3000-do-cpu-4x-tren-may-dev-cam-backdrop-filter-bong-hai-lop.md) quyết định 2). Ca `tag.spec.ts`, ca `chữ đứng thẳng trong viên, không bọc phần tử nào` — không icon: không phần tử con; có icon: đúng một phần tử con, chính `core-icon` | Không còn nợ |
| Style, tên token | `src/FE/src/app/shared/components/tag/src/tag.scss`, chuỗi `@layer core.components`; `src/FE/src/app/shared/components/tag/src/_token.scss`, chuỗi `$tag-none-bg: var(--core-tag-none-bg, var(--core-color-bg-subtle));`, chuỗi `$tag-none-text: var(--core-tag-none-text, var(--core-color-text-subtle));`. Mã đọc `--core-tag-<tông>-bg`, `--core-tag-<tông>-text` cho mọi tông, tông `none` là `--core-tag-none-*` — khớp bảng *Token dùng*; icon đọc màu chữ (`tag.scss`, chuỗi `color: inherit;`), không còn token `-dot`; badge đọc `--core-badge-*` | Không còn nợ |
| Harness | **Có ở mã** (đọc 2026-11-19): `src/FE/src/app/shared/components/tag/tag.harness.ts`, chuỗi `export class TagHarness`, chuỗi `export class BadgeHarness`; ca `tag.spec.ts`, ca `harness reads text, tone and icon`. Thiếu: `TagHarness.isWrapped()` (mã có `getText`, `getTone`, `hasIcon`); `public-api.ts` không xuất harness | **Nợ:** `isWrapped()` hay gỡ khỏi mục *Harness* — *Cần chốt* 6 — `frontend-expert` |
| Mặc định tông của `core-badge` | `src/FE/src/app/shared/components/tag/src/tag.ts`, chuỗi `readonly tone = input<'danger' \| 'neutral' \| 'brand' \| 'accent'>('neutral');` | Không còn nợ |
| `core-tag` — tông `accent`, `cat-1` … `cat-6` (ADR-0165) | **Đã về** (đọc mã 2026-11-19): `src/FE/src/app/shared/components/tag/src/tag.ts`, chuỗi `export type CoreTone =`, chuỗi `'accent'`, chuỗi `'cat-6'`; không icon mặc định (`const TONE_ICON`: `accent`, `cat-<n>` là `null`); `src/FE/src/app/shared/components/tag/src/_token.scss`, chuỗi `$tag-accent-bg: var(--core-tag-accent-bg, var(--core-color-bg-accent-subtle));`, chuỗi `$tag-cat-bg: (`, chuỗi `$tag-cat-text: (`; `tag.scss`, chuỗi `.core-tag[data-tone='accent'] {`, chuỗi `.core-tag[data-tone='cat-#{$n}'] {`. Trang trưng bày: `src/FE/src/app/platform/trung-bay/components/mau-tag/mau-tag.component.ts`, chuỗi `{ tone: 'cat-1', chu: 'Nhóm A' },` | Không còn nợ. Ca W3 xanh 2026-11-22: `tag.spec.ts`, `describe('CoreTag — accent and category tones (Tag.md, ADR-0165)'`, ca `the seven new tones draw seven different fills (a tone that fell back to none would repeat)`, ca `accent and category tones carry no default icon; an explicit icon is still drawn`, ca `harness finds a tag by its category tone and reads the tone back` |
| `core-badge` — tông `accent` (ADR-0165) | **Đã về** (đọc mã 2026-11-19): cùng chuỗi `tone` của `core-badge` ở hàng trên; `src/FE/src/app/shared/components/tag/src/_token.scss`, chuỗi `$badge-accent-bg: var(--core-badge-accent-bg, var(--core-color-bg-accent));`; `tag.scss`, chuỗi `.core-badge[data-tone='accent'] {`. Trưng bày: `mau-tag.component.html`, chuỗi `<core-badge value="Mới" tone="accent" />` | Không còn nợ. Ca W3 xanh 2026-11-22: `tag.spec.ts`, ca `badge accent: solid accent fill and its on-accent text; brand and danger keep their own`, ca `badge harness filters by the accent tone` |
| Bộ Pastel — giá trị tông trạng thái, nhấn, phân loại ([ADR-0170](../../adr/0170-nhanh-du-an-thay-navy-dong-bang-bo-pastel-hai-che-do-nen-chu-trang-6e4efb-nen-trang-co-trang-tri-thanh-ben-chuyen-sac-vien-thuoc-component-giu-api.md)) | **Có** (đọc mã 2026-11-23): `src/FE/src/styles/sinh-ngu-nghia.css`, chuỗi `--core-color-bg-accent: var(--core-color-pastel-pink-light);`, chuỗi `--core-color-cat-1: var(--core-color-pastel-blue-light);`; tệp không còn chuỗi `navy`, `bronze`. Tag, badge đọc tên token ngữ nghĩa qua `tag/src/_token.scss` — không đổi | Ca đo tông (W3) chạy lại trên giá trị mới — `test-engineer` |
| Nơi dùng `core-tag` — tông theo Q4 | "Đã khoá" `warning`: `src/FE/src/app/platform/quan-tri/nguoi-dung/pages/danh-sach/danh-sach-nguoi-dung.page.html`, chuỗi `<core-tag tone="warning">`; cùng cách ở `the-thong-tin-nguoi-dung.component.html`; `chi-tiet-nguoi-dung.page.html` dùng `<core-tag tone="warning" inverted>`. "Ngưng hoạt động" `none`: `src/FE/src/app/platform/he-thong/don-vi/pages/danh-sach/danh-sach-don-vi.page.html`, chuỗi `<core-tag tone="none">`. Tên vai trò, nhãn loại không khai tông (mặc định `none`) | Không còn nợ |
| Nơi dùng `core-badge` | Chỉ trang trưng bày — `src/FE/src/app/platform/trung-bay/components/mau-tag/mau-tag.component.html`, chuỗi `<core-badge`. `Toolbar` đã rút | — |
| Bản cũ | Không còn thư mục `shared/components/badge/`; không còn `<core-badge variant=` dưới `src/FE` | Không còn nợ |
| `CHANGELOG.md` | Đã ghi một phần (đọc 2026-11-19): `CHANGELOG.md`, chuỗi `` `core-badge` từ nay là **số đếm** việc chờ ``, chuỗi `` `core-tag` thêm tông `accent`, `cat-1` … `cat-6` ``; mục *Dự án phải làm gì* nêu `variant` thành `tone`, `none`, và bảy tông mới của `CoreTone`. Chưa thấy dòng gỡ `size`, `dot`, `wrap` của tag: các dòng `wrap`, `dot` của `CHANGELOG.md` nói về `TableColumnDef`, `core-badge`, token `stepper`, `timeline`, không phải `core-tag` | **Nợ:** thêm dòng gỡ `size`, `dot`, `wrap` của `core-tag` vào mục *Dự án phải làm gì* — checklist API mục 8 — `frontend-expert` |

**Nền:** tự dựng — `core-tag` là viên thuốc nền nhạt chứa chữ (và icon), `core-badge` là một `<span>` có nền; không hành vi. Không bọc thư viện, không cần CDK. Thư mục `src/FE/src/app/shared/components/tag/`, chứa **hai** component: `core-tag` (nhãn trạng thái hay phân loại) và `core-badge` (số đếm hay chấm báo) — cùng một thư mục `tag`.

**Mốc nguồn:** HIG không có trang tương ứng — suy diễn từ `labels` và `color` (đọc 2026-11-16); giá trị: bản xem trước đã duyệt 2026-11-13, khối "huy hiệu trạng thái" (`core-tag`) và khối "số đếm trên nút lọc" (`core-badge`); token: nhóm `--core-tag-*`, `--core-badge-*`.

---

## Mục đích

Gắn một nhãn chữ ngắn vào một đối tượng để nói **trạng thái** của nó hoặc **nó thuộc loại gì** (`core-tag`), và nói **đang có bao nhiêu mục chờ** mà không phải mở ra (`core-badge`).

## Khi nào dùng / khi nào KHÔNG dùng

| Dùng | Không dùng |
| --- | --- |
| `core-tag`: trạng thái một bản ghi trong ô bảng, thẻ, đầu trang — "Hoạt động", "Đã khoá", "Ngưng hoạt động" | 🛑 Bấm vào được để lọc hay bỏ → chip lọc của [`Filter.md`](./Filter.md). Tag **không** tương tác |
| `core-tag`: định danh không mang màu ngữ nghĩa — tên vai trò, loại, phiên bản | 🛑 Thông báo cần người dùng xử lý → [`Alert.md`](./Alert.md) |
| `core-badge`: số đếm việc chờ — đơn chờ duyệt, thông báo mới, số điều kiện lọc đang bật | 🛑 Tiến độ có giá trị → `progress` của pha 3 ([`Progress.md`](./Progress.md)) |
| `core-badge` `dot`: chấm báo "có cái mới" kèm tên cho trình đọc màn hình | 🛑 Số liệu chính của một vùng → `core-stat` của [`Card.md`](./Card.md), không dùng badge |
| | 🛑 Hành động → [`Button.md`](./Button.md). Một nhãn đổi màu khi rê chuột là lời hứa bấm được mà nó không giữ |
| | 🛑 Thay cho một cột dữ liệu thật: bốn tag trong một ô bảng là một danh sách bị nén |

## Biến thể

### `core-tag` — năm tông trạng thái, tông nhấn, sáu tông phân loại

| Tông | Nền · chữ | Icon mặc định (tên ổn định, hình ở [`../Icons.md`](../Icons.md)) | Dùng khi |
| --- | --- | --- | --- |
| `none` | `--core-color-bg-subtle` · `--core-color-text-subtle` — **mặc định** | không icon | Trạng thái không cần chú ý: "Ngưng hoạt động", "Nháp"; tên loại, tên vai trò không cần phân biệt bằng màu. **Nhãn môn học và nhãn vai trò dùng `none`** trong lúc hướng *tông lưu trên bản ghi* tạm dừng (người dùng chốt 2026-11-23; mục *Ô chọn tông phân loại trong form*) |
| `info` | `--core-color-bg-info-subtle` · `--core-color-text-info` | `information` | Đang xử lý, thông tin |
| `success` | `--core-color-bg-success-subtle` · `--core-color-text-success` | `sys-enter-2` | Hoàn tất tốt, đang dùng được: "Hoạt động", "Đã duyệt" |
| `warning` | `--core-color-bg-warning-subtle` · `--core-color-text-warning` | `alert` | Hợp lệ nhưng cần chú ý, khắc phục được: "Đã khoá", "Sắp hết hạn" |
| `danger` | `--core-color-bg-danger-subtle` · `--core-color-text-danger` | `error` | Lỗi, bị từ chối, quá hạn |
| `accent` | `--core-color-bg-accent-subtle` · `--core-color-text-on-accent-subtle` | không icon | Nhấn **một** nhãn không mang nghĩa tốt xấu: "Mới", "Nổi bật". Ít dùng — nhấn mọi nhãn là không nhấn gì |
| `cat-1` … `cat-6` | `--core-color-cat-<n>-subtle` · `--core-color-cat-<n>-text` | không icon | Định danh cần phân biệt bằng màu: loại, nhóm, danh mục, vai trò. Mỗi giá trị **một tông cố định** ở mọi màn; cách chọn `n`: [`../DESIGN.md`](../DESIGN.md) §2, đoạn *Chọn `n`*. Môn học, vai trò **chưa** dùng tông này — hàng `none`. Tag chỉ đọc nền nhạt `-subtle` và chữ `-text`, không đọc màu đặc `--core-color-cat-<n>`: màu đặc phân loại không đứng một mình làm đồ hoạ ([`../DESIGN.md`](../DESIGN.md) §2) |

Icon mặc định khớp bộ icon trạng thái của [`Alert.md`](./Alert.md) và [`Dialog.md`](./Dialog.md) — cùng nghĩa cùng icon; hình vẽ bằng Lucide. Bản xem trước chỉ có hai tông `success`, `warning` và không icon: ba tông còn lại và icon mặc định theo tông là suy ra từ token trạng thái của [`../DESIGN.md`](../DESIGN.md) §2; người dùng chốt giữ (2026-11-13). Tông `accent`, `cat-<n>` theo bản xem trước bộ màu đã duyệt 2026-11-19 ([ADR-0165](../../adr/0165-nhanh-du-an-dat-navy-dong-nen-vua-lam-mac-dinh-bang-token-core-them-token-nhan-va-phan-loai-cho-tag-badge-avatar-the-so-lieu-khong-gop-ve-main.md) quyết định 4); nơi gọi muốn icon thì truyền `icon`.

🛑 **Tông nhấn, tông phân loại không mang nghĩa trạng thái** ([`../DESIGN.md`](../DESIGN.md) §2): tốt, xấu, cần chú ý, lỗi chỉ nói bằng `success`, `warning`, `danger`, `info`. Không chọn `cat-<n>` cho một trạng thái chỉ vì màu "hợp".

| Công tắc | Dùng khi |
| --- | --- |
| `icon` | Thay icon mặc định, hay `null` để bỏ icon |
| `inverted` | API giữ ([ADR-0143](../../adr/0143-nguon-hinh-thuc-ios-don-gian-tu-dung-tren-token-va-cdk-bo-fiori-nxt-ha-co-tep-sinh-go-cong-cu-chep-mat-do-gon-menu-thu-hep.md) quyết định 12): nhãn nổi hẳn ở đầu trang chi tiết. Vẽ **như tag thường** tới khi người dùng duyệt mẫu hình đặc |

🛑 **Màu không bao giờ là kênh duy nhất** — [`../DESIGN.md`](../DESIGN.md) §2. Nhãn luôn có **chữ**; icon là kênh thứ hai. Không có chấm, không có tông `brand` cho tag.

### Ô chọn tông phân loại trong form

📐 **ĐÍCH ĐẾN — CHƯA THI CÔNG, TẠM DỪNG (2026-11-23).** Mục này thuộc hướng *tông phân loại lưu trên bản ghi* của môn học, vai trò. Hướng đó **tạm dừng, chưa bỏ**: nó chạm hợp đồng API và schema của module nên cần quyết riêng, ngoài [ADR-0170](../../adr/0170-nhanh-du-an-thay-navy-dong-bang-bo-pastel-hai-che-do-nen-chu-trang-6e4efb-nen-trang-co-trang-tri-thanh-ben-chuyen-sac-vien-thuoc-component-giu-api.md). Không ai dựng mục này, không màn nào ghép nó, tới khi người dùng mở lại hướng đó. Trong lúc tạm dừng, nhãn môn học và nhãn vai trò dùng tông **`none`** (người dùng chốt 2026-11-23; mục *Biến thể*, hàng `none`); cách chọn `n` cho giá trị khác: [`../DESIGN.md`](../DESIGN.md) §2, đoạn *Chọn `n`*. Ba quyết định người dùng đã chốt cùng ngày **không** phụ thuộc hướng này và vẫn hiệu lực: nhiều vai trò thì hiện nhãn đầu kèm "+n" ([`Tooltip.md`](./Tooltip.md), [`DataGrid.md`](./DataGrid.md) mục *Kích thước*); nhãn dài xuống dòng (*Cần chốt* 8); nhãn trạng thái giữ tông trạng thái (mục *Biến thể*, đoạn 🛑).

Khi hướng đó mở lại: bản ghi mang tông lưu sẵn — môn học, vai trò — cho chọn tông ở form của chính nó bằng **`RadioGroup` có sẵn**, ghép với `core-tag`; không component mới, không thêm input cho component nào:

- `core-radio-group` hướng dọc (mặc định), `label` là `chung.mauPhanLoai.nhan`; sáu `core-radio` theo thứ tự `cat-1` … `cat-6`, giá trị là số `1` … `6` — đúng giá trị trường tông của bản ghi.
- Nhãn mỗi phương án là nội dung chiếu của `core-radio`: một `core-tag` tông `cat-<n>`, không icon, chữ là tên màu ở bảng dưới. Người dùng thấy đúng viên nhãn sẽ hiện ở danh sách; tên truy cập của phương án là tên màu.
- Phương án đang chọn: nút tròn của `RadioGroup` — màu không là kênh duy nhất ([`../DESIGN.md`](../DESIGN.md) §2).
- Bàn phím, thứ tự `Tab`, đọc lên, lỗi, chỉ đọc, vô hiệu: theo [`RadioGroup.md`](./RadioGroup.md) — cả nhóm một điểm dừng `Tab`, mũi tên đổi phương án.
- **Form tạo:** không phương án nào chọn sẵn; gợi ý `chung.mauPhanLoai.goiYTao` (`hint` của nhóm) nói để trống thì hệ thống tự chọn màu; máy chủ cấp lúc lưu. Form không đoán trước tông sẽ cấp: đoán ở FE thì hai người tạo cùng lúc sẽ thấy cùng một màu mà nhận hai màu khác. Không bắt buộc. Đã chọn thì không bỏ chọn được — muốn để hệ thống tự chọn lại thì Huỷ form.
- **Form sửa:** chọn sẵn tông đang lưu; luôn có giá trị.
- Tương phản: chữ trên nền nhạt của sáu tông đã đo trên bề mặt và lớp nổi ([`../DESIGN.md`](../DESIGN.md) §12.6, hàng *Chữ phân loại trên nền nhạt*) — hộp thoại là lớp nổi.
- Trần sáu phương án của nhóm: *Cần chốt* 9.

| Tông | Tên màu | Khoá i18n |
| --- | --- | --- |
| `cat-1` | Xanh dương | `chung.mauPhanLoai.cat1` |
| `cat-2` | Xanh ngọc | `chung.mauPhanLoai.cat2` |
| `cat-3` | Xanh lá | `chung.mauPhanLoai.cat3` |
| `cat-4` | Cam | `chung.mauPhanLoai.cat4` |
| `cat-5` | Hồng | `chung.mauPhanLoai.cat5` |
| `cat-6` | Tím | `chung.mauPhanLoai.cat6` |
| Nhãn nhóm | Màu | `chung.mauPhanLoai.nhan` |
| Gợi ý dưới nhóm — chỉ form tạo | Để trống thì hệ thống tự chọn màu. | `chung.mauPhanLoai.goiYTao` |

Tên màu đặt theo dải phân loại của bộ Pastel (ADR-0170; bảng token ở [`../DESIGN.md`](../DESIGN.md) §12.3) — bản trước đặt theo dải Navy + Đồng đã thay. `cat-2` còn là màu tạm trộn lam với lục, chờ màu thứ sáu của khách (ADR-0170 mục *Câu hỏi còn treo*): tên của nó đổi theo màu được chọn. Người dùng chưa duyệt các tên này làm chữ giao diện. Khoá ở nhóm `chung.*` vì màn Core (vai trò) và màn module (môn học) cùng dùng; `core-tag` không tự đọc khoá nào — nơi ghép truyền chữ đã dịch (mục *API* hàng 5 giữ *Không áp dụng*).

### `core-badge` — số đếm

| Tông | Dùng khi |
| --- | --- |
| `danger` | Việc cần xử lý, thông báo chưa đọc |
| `neutral` | **Mặc định.** Số đếm thông tin: số mục trong tab, số điều kiện lọc đang bật |
| `brand` | Số đếm nhấn mạnh theo thương hiệu — nền `--core-color-bg-primary`, chữ `--core-color-text-on-primary` |
| `accent` | Huy hiệu nhấn không đòi xử lý: "Mới" cạnh một mục, số liệu nổi bật — nền `--core-color-bg-accent`, chữ `--core-color-text-on-accent` (ADR-0165). Việc cần xử lý vẫn là `danger` |

Mặc định `neutral` — sai theo hướng an toàn: quên khai thì ra số đếm thông tin, không ra số đếm đỏ. Số lớn hơn `max` hiện `max+` ("99+").

## Kích thước

**Một cỡ.** Tag cao `--core-tag-height`, bo `--core-radius-pill`, chữ `--core-typography-label-xs-*`, đệm ngang `--core-space-inset-sm`; icon cỡ `--core-size-icon-xs` qua `--core-icon-size`, khe icon – chữ `--core-space-gap-xs`. Nhãn dài **không cắt**: xuống dòng trong viên, viên cao lên theo.

| Khoản (`core-badge`) | Token |
| --- | --- |
| Chiều cao, bề rộng tối thiểu | `--core-badge-height` |
| Chấm khi `dot` | `--core-badge-dot-size` — mặc định là số đo cục bộ ở [`../DESIGN.md`](../DESIGN.md) §12.4, không đọc token đệm |
| Đệm ngang | `--core-space-inset-xs` |
| Chữ | `--core-typography-caption-sm-*`, `tabular-nums` |

## Trạng thái

| Trạng thái | Xử lý | Áp dụng |
| --- | --- | --- |
| `default` | `core-tag`: viên thuốc nền nhạt `--core-tag-<tông>-bg`, chữ và icon `--core-tag-<tông>-text`; `inverted` vẽ như tag thường. Badge: `--core-badge-bg`, chữ `--core-badge-text` theo tông | Có |
| `hover` | **Không áp dụng.** Tag và badge không tương tác. Nhãn không còn bị cắt nên không còn lời chú khi rê | — |
| `focus-visible` | **Không áp dụng.** Tag và badge không nhận focus và không được đặt `tabindex`: bảng 50 hàng có cột trạng thái sẽ thêm 50 điểm dừng `Tab` chỉ để đọc chữ (WCAG 2.4.3). Lời chú theo focus chỉ dành cho phần tử tương tác | — |
| `active` | **Không áp dụng.** Cùng lý do với `hover` | — |
| `disabled` | **Không áp dụng.** Tag mô tả một sự thật về đối tượng; sự thật đó không "bị khoá". Đối tượng bị khoá thì chính nhãn nói điều đó ("Đã khoá") | — |
| `loading` | **Không áp dụng.** Chưa biết trạng thái thì chưa vẽ tag; danh sách đang tải do lớp phủ bận của [`Table.md`](./Table.md) lo | — |
| `error` | **Không áp dụng như một trạng thái hình thức.** Lỗi là **nội dung**: tông `danger` chính là cách nói "đối tượng này đang hỏng" | — |
| `empty` | **Tag không có nhãn → không vẽ.** Nơi dùng đặt `@if (nhan())` quanh `core-tag`. Badge: ẩn khi đếm bằng 0 — do nơi dùng quyết | Có, dạng suy biến |

Sáu dòng "không áp dụng" là **điểm mạnh có chủ đích**: một tag không có trạng thái tương tác nghĩa là nó không bao giờ vào thứ tự Tab và không bao giờ là chỗ để một hành vi len vào. Nếu một dòng nào cần đổi thành "Có" thì component đang bị đẩy sang gánh vai chip lọc — tách ra, đừng sửa dòng đó.

## Token dùng

Token riêng của tag và badge, mặc định đọc ở `_token.scss` ([`../DESIGN.md`](../DESIGN.md) §6.5); số đo `--core-tag-height`, `--core-badge-dot-size` ở §12.4:

| Nhóm | Token |
| --- | --- |
| Tag — màu theo tông | Nền `--core-tag-<tông>-bg`, chữ và icon `--core-tag-<tông>-text`, tông `none`, `info`, `success`, `warning`, `danger`, `accent`, `cat-1` … `cat-6` (ví dụ `--core-tag-cat-3-bg`); mặc định là token ngữ nghĩa ở bảng *Biến thể*. Mã đọc đúng tên này (đọc 2026-11-19; tông `none` là `--core-tag-none-*`); icon đọc màu chữ, không có token riêng |
| Tag — hình | `--core-tag-height`, `--core-tag-radius` |
| Badge — màu | `--core-badge-bg`, `--core-badge-text`, `--core-badge-neutral-bg`, `--core-badge-neutral-text`, `--core-badge-brand-bg`, `--core-badge-brand-text`, `--core-badge-accent-bg`, `--core-badge-accent-text` |
| Badge — hình | `--core-badge-radius`, `--core-badge-height`, `--core-badge-dot-size` |

Tầng ngữ nghĩa đọc thẳng ([ADR-0133](../../adr/0133-css-component-doc-moi-token-ngu-nghia-khong-doc-nguyen-thuy-khong-doc-token-component-khac.md)):

| Nhóm | Token |
| --- | --- |
| Màu | `--core-color-bg-{subtle,info-subtle,success-subtle,warning-subtle,danger-subtle,accent-subtle}`, `--core-color-text-{subtle,info,success,warning,danger,on-accent-subtle}`, `--core-color-cat-{1…6}-subtle`, `--core-color-cat-{1…6}-text`; badge: `--core-color-bg-primary`, `--core-color-text-on-primary`, `--core-color-bg-danger`, `--core-color-text-on-danger`, `--core-color-bg-accent`, `--core-color-text-on-accent` |
| Khoảng cách | `--core-space-gap-xs`, `--core-space-inset-xs`, `--core-space-inset-sm` |
| Kích thước | `--core-size-icon-xs` (icon trong tag, qua `--core-icon-size`) |
| Chữ | `--core-typography-label-xs-*` (tag); `--core-typography-caption-sm-*` (badge) |
| Hình | `--core-radius-pill` |

Chế độ màu cưỡng bức: tag và badge có viền `CanvasText`.

## Responsive

Component không có ngưỡng `$bp-*` riêng.

| Điều kiện | Hành vi |
| --- | --- |
| Nhãn dài | Xuống dòng trong viên, không cắt |
| Ô bảng hẹp | Xuống dòng trong ô; cột trạng thái dồn xuống dòng con của [`Table.md`](./Table.md) khi bảng hẹp, nếu màn khai `popinBelow` |

## Accessibility

| Khoản | Yêu cầu |
| --- | --- |
| Thẻ | `<span>`, không `role`. 🛑 Không `<button>`, không `<a>`, không `tabindex` |
| Nhãn | Chữ nhìn thấy **là** nhãn, luôn đủ — nhãn xuống dòng, không cắt. Không dùng `aria-label` nói điều khác chữ đang hiện |
| Lời chú | **Không áp dụng** — nhãn không bị cắt nên không có lời chú |
| Icon | Icon của tag là trang trí — `core-icon` không có `label` ([`Icon.md`](./Icon.md)); chữ đã nói trạng thái |
| Badge có `label` | Số hiển thị `aria-hidden="true"`; `label` nằm trong `.sr-only`. Không có `label`: trình đọc đọc số trần |
| Badge `dot` | Bắt buộc có `label`, hoặc nằm trong phần tử cha đã có `aria-label`/`aria-labelledby` — bản dev ghi cảnh báo khi thiếu cả hai (WCAG 1.1.1) |
| Cập nhật động | Badge không tự thông báo khi số đổi (không có vùng đọc-lên). Cần báo thì vùng chứa mang `coreLiveRegion` ([`Alert.md`](./Alert.md)); 🛑 không đặt `aria-live` lên từng tag — hai chục vùng live trong một bảng đọc chồng lên nhau |
| Ngữ cảnh trong bảng | Tag đứng một mình không nói nó mô tả cái gì; ô `th` của cột ("Trạng thái") cung cấp ngữ cảnh — một lý do nữa để [`Table.md`](./Table.md) bắt buộc `scope="col"` |
| Màu | Nhãn chữ là kênh bắt buộc; màu là kênh thứ hai — [`../DESIGN.md`](../DESIGN.md) §2.7 |
| Chữ | Nhãn và `label` đi qua i18n — [`../../wiki-core/fe/08-i18n.md`](../../wiki-core/fe/08-i18n.md); nơi gọi truyền chuỗi đã dịch |

## API

Hai lớp cùng tệp `shared/components/tag/src/tag.ts`: `CoreTag` (`core-tag`) và `CoreBadge` (`core-badge`); kiểu `CoreTone` xuất cùng — `shared/components/tag/public-api.ts`. `CoreTone` thêm `'accent'`, `'cat-1'` … `'cat-6'` (ADR-0165): thêm thành viên vào kiểu không phá nơi gọi đang có, nhưng `Record<…, CoreTone>` và `switch` vét cạn trên kiểu phải thêm nhánh — mục *Dự án phải làm gì* của `CHANGELOG.md` ghi. Checklist [`../../wiki-core/fe/05-component-library.md`](../../wiki-core/fe/05-component-library.md) §6.1, luật F70:

| # | Mục | Có / không áp dụng | Tên input, output, slot, khoá dịch, token hoặc lý do |
| --- | --- | --- | --- |
| 1 | Bốn quy ước | Có | `input()` dạng hàm; không `input.required`; tên trung tính nghiệp vụ (`tone`, không `status`); không `ViewChild` |
| 2 | Điểm mở rộng | Có | Nhãn `core-tag` qua `<ng-content>`; `ng-template`: không áp dụng — không danh sách |
| 3 | `ControlValueAccessor` | Không áp dụng | Không phải control form |
| 4 | `input()`, `model()`, `output()` | Có | Toàn `input()`; không `model()`, không `output()` — không trạng thái hai chiều, không tương tác |
| 5 | Chuỗi ghi đè qua khoá dịch | Không áp dụng | Không có chuỗi mặc định; nhãn và `label` do nơi gọi truyền |
| 6 | Token tầng component | Có | `--core-tag-*` (tag), `--core-badge-*` (badge) |
| 7 | Harness | Có | `TagHarness`, `BadgeHarness` — mục *Harness* |
| 8 | API công khai ổn định | Có | Đổi tên hay kiểu một input là thay đổi phá vỡ: mục *Dự án phải làm gì* trong `CHANGELOG.md` ([`../../quy-uoc/repo-artifact.md`](../../quy-uoc/repo-artifact.md) §15.2). Đổi nghĩa của selector `core-badge` (nhãn → số đếm) là thay đổi phá vỡ đã nằm trong lượt lô 2 |

### `core-tag`

| Tên | Chiều | Kiểu | Mặc định | Ghi chú |
| --- | --- | --- | --- | --- |
| `tone` | `input` | `CoreTone` = `'none' \| 'info' \| 'success' \| 'warning' \| 'danger' \| 'accent' \| 'cat-1' \| 'cat-2' \| 'cat-3' \| 'cat-4' \| 'cat-5' \| 'cat-6'` | `'none'` | Sai theo hướng an toàn — quên khai ra nhãn trung tính. Phản ánh ra `data-tone` |
| `inverted` | `input` | `boolean` | `false` | Nhãn nổi hẳn; có ở mã; vẽ như tag thường tới khi duyệt mẫu hình đặc |
| `icon` | `input` | `CoreIconName \| null \| undefined` | `undefined` | `undefined`: icon mặc định theo tông (bảng *Biến thể*); `null`: không icon; tên icon ổn định: icon đó |
| `size`, `dot`, `wrap` | — | — | — | **Đã gỡ** — một cỡ, không chấm, luôn xuống dòng |
| (nội dung mặc định) | `<ng-content>` | chữ | — | Nhãn |

### `core-badge`

| Tên | Chiều | Kiểu | Mặc định | Ghi chú |
| --- | --- | --- | --- | --- |
| `value` | `input` | `number \| string \| undefined` | `undefined` | Số đếm. Không có thì vẽ viên rỗng — nơi dùng ẩn badge khi bằng 0 |
| `max` | `input` | `number` | `99` | Số lớn hơn `max` hiện `max+`; chỉ áp khi `value` là `number` |
| `tone` | `input` | `'danger' \| 'neutral' \| 'brand' \| 'accent'` | `'neutral'` | Sai theo hướng an toàn |
| `dot` | `input` | `boolean` | `false` | Chỉ chấm, không số |
| `label` | `input` | `string \| undefined` | `undefined` | Câu đọc cho trình đọc màn hình, có đơn vị: "12 đơn chờ duyệt" |

Không có `output` nào ở cả hai: không tương tác. Cả hai là component **dumb** — nơi gọi ánh xạ mã trạng thái sang `tone`; component không tự biết "1" là "Hoạt động" ([`../COMPONENTS.md`](../COMPONENTS.md) §5). Mỗi ánh xạ trạng thái → tông là việc của màn, và **cùng một trạng thái dùng cùng một tông, cùng một chữ ở mọi màn**.

### Điểm mở rộng

Nhãn của `core-tag` là nội dung chiếu `<ng-content>` — chứa được chữ đã dịch hay một chuỗi ghép. Tag không nhận `ng-template`: không có danh sách dữ liệu nào do nơi dùng quyết.

### Harness

Dựng trên `@angular/cdk/testing`. **Có ở mã** (`shared/components/tag/tag.harness.ts`, đọc 2026-11-19); thiếu `isWrapped()` — *Cần chốt* 6.

| Lớp | `hostSelector` | Thành viên |
| --- | --- | --- |
| `TagHarness` | `core-tag` | `with({ text?, tone? })`; `getText()`, `getTone()`, `hasIcon()`, `isWrapped()` (**chưa có ở mã**) |
| `BadgeHarness` | `core-badge` | `with({ tone? })`; `getText()` (số hiển thị), `getLabel()` (câu cho trình đọc), `getTone()`, `isDot()` |

## Ngoại lệ so với nguồn hình thức

Không có. HIG không có trang cho nhãn trạng thái hay số đếm; chuẩn đo là hàng 11, 12, 13 của bảng dịch ở [`../DESIGN.md`](../DESIGN.md) §1.2. Năm tông, icon mặc định theo tông, chữ luôn có: hàng 11 — trạng thái luôn có kênh thứ hai ngoài màu (từng là ngoại lệ #2, `tro-nang`, người dùng chốt giữ 2026-11-13). Mặc định tông `neutral` của `core-badge` là chọn mặc định của component, không là chỗ khác trang nguồn (từng là ngoại lệ #1, `nghiep-vu`). Tông `info` suy ra từ màu chủ đạo là điểm va chờ người dùng ở hàng 12 — [`../DESIGN.md`](../DESIGN.md) §10 câu 5; trên nhánh dự án bộ Pastel lấy `info` từ màu lam của khách, không còn suy ra từ màu chủ đạo (ADR-0170), nên điểm va đó hết đối tượng ở nhánh này. Tông `accent`, `cat-<n>`: theo hàng 11 (luôn có chữ) và hàng 12 (không mang nghĩa trạng thái, mỗi giá trị một tông cố định) — không là chỗ khác nguồn; chỗ trùng sắc giữa tông phân loại và tông trạng thái ở *Cần chốt* 7.

## Ổn định bố cục, hiệu năng

Không trạng thái nào đổi kích thước hay vị trí của component liền kề: tag và badge không có trạng thái tải, lỗi, chọn hay mở lớp nổi; nơi dùng ẩn badge khi bằng 0 thì chỗ trống do nơi dùng giữ. Nhãn dài làm viên cao lên chỉ trong ô chứa nó. Luật CSS của [ADR-0146](../../adr/0146-ngan-sach-hieu-nang-fe-co-trang-toi-da-100-dom-luoi-3000-do-cpu-4x-tren-may-dev-cam-backdrop-filter-bong-hai-lop.md): không `backdrop-filter`, không bóng, không chuyển động. Ngân sách DOM: tag nằm trong hàng lưới nên mỗi phần tử thừa nhân với số hàng — nhãn đứng thẳng trong viên, không `<span>` bọc (hàng *Nhãn đứng thẳng trong viên* ở bảng đầu tệp); tag không phải component danh sách nên không có ngân sách riêng.

## Do / Don't

- ✅ Nhãn 1–3 từ, viết hoa kiểu câu: "Hoạt động", "Đã khoá", "Ngưng hoạt động". Không viết hoa toàn bộ.
- ✅ Cùng một trạng thái dùng cùng một tông và cùng một chữ ở mọi màn.
- ✅ Để icon mặc định theo tông; chỉ bỏ icon (`icon = null`) cho phân loại.
- ✅ `inverted` chỉ cho trạng thái chính ở đầu trang chi tiết.
- ✅ `label` của badge là câu đầy đủ có đơn vị: "12 đơn chờ duyệt".
- ✅ Ẩn badge khi đếm bằng 0; `@if` quanh tag khi nhãn rỗng.
- ❌ Không chấm màu thay chữ; không dùng nền đặc cho nhãn trạng thái thường.
- ❌ Không cho tag bấm được — đó là chip lọc.
- ❌ Không dùng màu trạng thái cho một định danh (không `success` cho "Quản trị") — định danh cần màu thì dùng `cat-<n>`.
- ❌ Không dùng `accent` hay `cat-<n>` để nói tốt, xấu, cần chú ý, lỗi.
- ✅ Một giá trị phân loại — một tông `cat-<n>` cố định ở mọi màn.
- ❌ Không đặt `tabindex` cho tag.
- ❌ Không dùng `core-badge` làm nhãn trạng thái.

## Cần chốt

| # | Câu hỏi | Ai trả lời được |
| --- | --- | --- |
| 1 | Hai chỗ hôm nay phân biệt "tên vai trò" với "nhãn loại Hệ thống" bằng `neutral` cạnh `outline`. Spec này không có `outline`, nên cả hai thành `neutral`. Có cần một tông thứ hai cho định danh phụ không | Người dùng, ở lần duyệt mắt cuối của đợt — xem hàng 2 bảng hành vi |
| 2 | Định dạng số của badge: component không định dạng. Có để `format` (pha 3) định dạng `value` trong badge, hay nơi dùng truyền chuỗi | `design-expert`, khi viết spec `format` |
| 3 | Số điều kiện lọc của nút lọc dùng `core-badge` — spec của nút đó thuộc lượt `filter`; tông và cách đọc ("3 điều kiện đang bật" nằm ở tên nút hay ở `label` của badge) do lượt đó quyết | `design-expert`, lượt `filter` |
| 4 | **Đã chốt 2026-11-11: `core-badge` giữ API đang có.** Hình theo khối số đếm của bản xem trước; chuyển `core-badge` thành huy hiệu của nút và đếm của tab là việc của spec `Filter`, `Tabs` khi cần | Người dùng, khi spec đó cần |
| 5 | **Đã chốt 2026-11-13 (người dùng):** giữ input `inverted` nhưng vẽ như tag thường tới khi người dùng duyệt mẫu hình đặc; giữ năm tông và icon mặc định theo tông | Đã trả lời. Mẫu hình đặc: người dùng, khi cần |
| 6 | **Còn một chỗ mã khác spec (đọc mã 2026-11-19):** `TagHarness` thiếu `isWrapped()` (nhãn đang xuống dòng hay không); `BadgeHarness` khớp. Hai chỗ kia đã hết: harness đã về mã; tên token `--core-tag-none-*` khớp spec. Khuyến nghị: thêm `isWrapped()` vào harness — hoặc gỡ khỏi mục *Harness* nếu không ca nào cần đo | `frontend-expert` |
| 7 | Tông phân loại trùng sắc tông trạng thái. Câu hỏi gốc (bộ Navy + Đồng): `cat-1` xanh thép gần sắc `info` nền nhạt chủ đạo. **Bộ Pastel (ADR-0170) làm điểm này nặng hơn:** năm màu sắc của khách gánh cả trạng thái lẫn phân loại — `info` và `cat-1` cùng lam, `success` và `cat-3` cùng lục, `warning` và `cat-4` cùng cam; nền nhạt và chữ của mỗi cặp chỉ khác vài phần trăm trộn ([`../DESIGN.md`](../DESIGN.md) §12.3). Một cột có cả hai thì nhãn trạng thái và nhãn phân loại khác nhau ở chữ và icon (tông trạng thái có icon mặc định, tông phân loại không). ADR-0170 nhận cái giá này (*Tiêu cực*, hàng *Tông trạng thái và tông phân loại dùng chung sắc*). Còn mở: một màn có được đặt nhãn `cat-1`, `cat-3`, `cat-4` cạnh nhãn trạng thái cùng sắc trong một cột không. Đề xuất: được — chữ là kênh bắt buộc, icon là kênh thứ hai; nhãn trạng thái **giữ tông trạng thái** (người dùng chốt 2026-11-23) | Người dùng, khi màn đầu tiên dùng `cat-<n>` |
| 8 | **Đã chốt 2026-11-23 (người dùng): xuống dòng.** Nhãn dài trong ô lưới — tên môn, tên vai trò do người dùng nhập — xuống dòng trong viên như mọi nơi, hàng lưới cao lên; không cắt `…`. Cột chứa nhãn đó khai `wrap` ([`DataGrid.md`](./DataGrid.md) mục *Kích thước*, đoạn *Ngoại lệ — cột `wrap`*). Mã hôm nay chưa theo: ô lưới `white-space: nowrap` (`src/FE/src/app/shared/components/data-grid/data-grid.component.scss`, chuỗi `white-space: nowrap;`) | Đã trả lời; `frontend-expert` dựng |
| 9 | 📐 **Tạm dừng cùng hướng *tông lưu trên bản ghi* (2026-11-23) — chỉ trả lời khi hướng đó mở lại.** **Ô chọn tông phân loại trong form** (mục cùng tên, thêm 2026-11-23). (a) Nhóm có sáu phương án, vượt trần năm mà [`RadioGroup.md`](./RadioGroup.md) *Cần chốt* 7 đang để mặc định (chưa duyệt; mục *Khi nào dùng* của spec đó còn ghi tới tám). Đề xuất: cho nhóm chọn tông sáu phương án — mỗi phương án là một viên nhãn ngắn, phải thấy cả sáu cùng lúc mới so được màu; ô chọn thả xuống giấu màu đi. (b) ~~Duyệt các câu mang tiền tố chờ duyệt ở bảng của mục đó — tên màu, nhãn nhóm, gợi ý form tạo~~ **đã trả lời 2026-12-04 (người dùng): duyệt toàn bộ, tiền tố đã gỡ** | Người dùng |

## Danh sách hành vi của bản cũ và phân loại

[ADR-0131](../../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) quyết định 17, [`../../wiki-core/fe/05-component-library.md`](../../wiki-core/fe/05-component-library.md) §11.2. Nguồn: spec `Badge` cũ, `badge.giu-hanh-vi-icon.spec.ts`, các màn dùng `core-badge`, ca khối danh sách của `Toolbar`, lưới giao diện.

Viết tắt tệp ca, đều dưới `src/FE/`: **[BG]** = `src/app/shared/components/badge/badge.giu-hanh-vi-icon.spec.ts`; **[TB-K]** = `src/app/shared/components/toolbar/toolbar.component.khoi-danh-sach.spec.ts`; **[E-ND]** = `e2e/man/10-nguoi-dung.spec.ts`. Nơi dùng hôm nay, dưới `src/FE/src/app/`: `platform/he-thong/don-vi/pages/danh-sach/danh-sach-don-vi.page.html`, `platform/quan-tri/nguoi-dung/pages/danh-sach/danh-sach-nguoi-dung.page.html`, `platform/quan-tri/nguoi-dung/pages/chi-tiet/chi-tiet-nguoi-dung.page.html`, `platform/quan-tri/nguoi-dung/components/the-vai-tro-nguoi-dung/the-vai-tro-nguoi-dung.component.html`, `platform/quan-tri/nguoi-dung/components/hop-gan-vai-tro/hop-gan-vai-tro.component.html`, `platform/quan-tri/vai-tro/pages/danh-sach/danh-sach-vai-tro.page.html`, và nút lọc của `shared/components/toolbar/toolbar.component.html`.

| # | Hành vi của bản cũ | Phân loại | Ca đang ghim |
| --- | --- | --- | --- |
| 1 | Bốn tông trạng thái `success` / `warning` / `danger` / `info` mang đúng nghĩa; cùng trạng thái cùng tông cùng chữ ở mọi màn. Hôm nay: Hoạt động → `success`, Ngưng hoạt động / Đã khoá → `danger` | **giữ.** Tên input đổi `variant` → `tone`; nơi dùng đổi tên thuộc tính, không đổi tông | *chưa có ca* ở mức màn — các spec màn kiểm theo chữ của nhãn; ca ở unit test của component mới |
| 2 | `neutral` mặc định cho định danh; `outline` cho định danh phụ ("Hệ thống" cạnh tên vai trò) | **giữ** `neutral`. **bỏ có chủ đích** `outline`: NXT không có biến thể nền trong suốt — nơi dùng `the-vai-tro-nguoi-dung` đổi `outline` thành `neutral`. Mất khác biệt hình thức giữa tên vai trò và nhãn loại đứng cạnh nhau: chữ vẫn phân biệt (`Cần chốt` #1) | *chưa có ca* |
| 3 | Icon dẫn: đúng một phần tử trang trí, đứng trước chữ; không sinh chữ; `null` hay chuỗi rỗng không vẽ icon | **giữ.** Input `icon` kiểu `CoreIconName \| '' \| null`; icon là `core-icon` không `label` | [BG] `có icon: đúng một phần tử trang trí, đứng trước chữ`; `có icon: chữ badge đọc lên vẫn chỉ là nội dung, icon không sinh chữ`; `icon null: không có phần tử icon nào`; `icon là chuỗi rỗng: không có phần tử icon nào` — đổi phép đo từ lớp `pi` sang `core-icon` và selector `core-tag`, không đổi ý khẳng định |
| 4 | Hai cỡ `sm` / `md`; ô bảng và hộp gán vai trò dùng `sm` | **giữ** | *chưa có ca* |
| 5 | Hình dạng `pill` / `square` | **bỏ có chủ đích.** NXT chỉ có viên thuốc; `wrap` đổi sang bo `--core-tag-radius-wrap`. Hôm nay không nơi dùng nào truyền `shape` | *chưa có ca* |
| 6 | `uppercase` kèm giãn chữ | **bỏ có chủ đích.** Chữ hoa có dấu ở cỡ nhỏ khó đọc; spec cũ đã khuyên không bật cho tiếng Việt, và nhãn NXT viết hoa kiểu câu. Hôm nay không nơi dùng nào bật | *chưa có ca* |
| 7 | `onSurface2` đổi viền khi tag nằm trên nền `surface-2` để đạt 3:1 | **bỏ có chủ đích.** Tag NXT không có viền — nền tông nhạt làm ranh giới, nên lý do cũ hết. Mã cũ chưa từng cưỡng chế cờ này | *chưa có ca* |
| 8 | Nhãn rỗng hoặc `null` → không vẽ gì, kể cả viên rỗng (spec cũ; mã cũ chưa làm) | **nơi dùng tự lo.** Component chiếu nội dung nên không biết nhãn rỗng; nơi dùng đặt `@if` — các màn hôm nay đều truyền chuỗi dịch nên không rỗng | *chưa có ca* |
| 9 | Không tương tác, không focus, không `tabindex`, không `aria-live` trên từng nhãn | **giữ** | *chưa có ca* — ca ở unit test của component mới: không `tabindex`, không `role` |
| 10 | Không cắt nhãn bằng dấu ba chấm (spec cũ: nhãn trạng thái bị cắt là nhãn nói dối) | **bỏ có chủ đích.** Theo NXT: cắt "…" cộng lời chú khi thật sự bị cắt; nơi cần thấy đủ chữ dùng `wrap`. Cái giá: người dùng bàn phím không thấy chữ đầy đủ của nhãn bị cắt — bù bằng nhãn 1–3 từ và `wrap` ở màn chi tiết | *chưa có ca* |
| 11 | Số điều kiện lọc của `Toolbar`: badge `neutral` cỡ `sm`, `aria-hidden`, mang con số; 0 điều kiện thì không vẽ | **nơi dùng tự lo** — nút lọc thuộc lượt `filter`. Component mới cho phép: `core-badge` `tone="neutral"` (không cỡ — một cỡ duy nhất), `aria-hidden="true"` đặt ở nơi dùng; `@if` khi bằng 0 | [TB-K] `0 điều kiện: không badge, không aria-label — tên đọc lên là chữ nhìn thấy`; `3 điều kiện: badge neutral sm aria-hidden mang con số; aria-label mở đầu bằng đúng chữ nhìn thấy` — phép đo `.badge--sm` đổi theo DOM mới. [E-ND] đếm `.toolbar__nut-loc core-badge` bằng 1 — đổi selector theo nút lọc mới |
| 12 | Badge đếm số trong spec cũ để ngỏ (`Cần chốt` #3 của `Badge`) | **giữ** — nay có: `core-badge` | *chưa có ca* |

Việc cho `test-engineer` ở lượt thay: ca hàng 3 và 11 đổi phép đo theo bảng trên; viết các ca *chưa có ca* ở unit test của component mới.

## Lịch sử quyết định

| Ngày | Giá trị cũ → giá trị mới | Vì sao |
| --- | --- | --- |
| 2026-11-11 | `core-tag` viên thuốc có nền, sáu tông `neutral` · `info` · `success` · `warning` · `danger` · `brand`, chấm `dot`, cắt chữ kèm lời chú → kiểu `ObjectStatus`: chữ màu kèm icon, không nền (trừ `inverted`), năm tông `none` · `info` · `success` · `warning` · `danger`, xuống dòng | Fiori `sap.m.ObjectStatus` (lô 0b) |
| 2026-11-11 | "Đã khoá" tông `danger` → `warning`; "Ngưng hoạt động" → `none` | Người dùng duyệt Q4 |
| 2026-11-11 | Bảng *Độ lệch so với NXT* → bảng *Ngoại lệ so với Fiori* | Thứ bậc Fiori → NXT |
| 2026-11-11 | `core-badge` chờ đối chiếu Fiori → giữ theo NXT, tiền tố `core-badge` ở lô 2 | Phiên chính chốt theo uỷ quyền 11/11 |
| 2026-11-12 | Tên lớp `TagComponent`, `BadgeComponent`, kiểu `TagTone` → `CoreTag`, `CoreBadge`, `CoreTone` của tệp sinh; tên token badge `--core-tag-badge-*` → `--core-badge-*`, tông `none` đọc `--core-tag-neutral-*` | Mã lô 2 là tệp sinh, tên theo NXT đổi tiền tố (ADR-0139 quyết định 8). Phiên chính chốt theo uỷ quyền 2026-11-12 |
| 2026-11-12 | *Cần chốt* `inverted` (bỏ nếu không màn nào dùng) → **giữ**, ghi nợ token nền đặc theo tông, chưa làm | Fiori có `ObjectStatus.inverted`; `Screens/10-nguoi-dung.md` dùng ở trang chi tiết. Phiên chính chốt theo uỷ quyền 2026-11-12 |
| 2026-11-12 | `inverted` từ "chưa có, nợ token" → **có**; mặc định tông `core-badge` `danger` → `neutral`; còn harness | Mã đã về (đợt 1 component); phiên chính chốt theo uỷ quyền 2026-11-12 |
| 2026-11-13 | `core-tag` chữ màu kèm icon không nền (`ObjectStatus`) → viên thuốc nền nhạt theo token trạng thái; dòng *Nguồn gốc*, *Mốc Fiori*, hai bảng ngoại lệ → *Mốc nguồn*, *Ngoại lệ so với nguồn hình thức* | ADR-0143: Fiori, NXT thôi là nguồn; khối huy hiệu của bản xem trước đã duyệt |
| 2026-11-16 | Dòng *Mốc nguồn* theo bản xem trước → trỏ HIG `labels`, `color` (suy diễn); hai hàng ngoại lệ gỡ vì đã là hàng 11 của bảng dịch và chọn mặc định của component | ADR-0153 quyết định 11, 12 |
| 2026-11-19 | `core-tag` năm tông trạng thái → thêm `accent` và `cat-1` … `cat-6` (nền nhạt, chữ theo token nhấn, phân loại; không icon mặc định); `core-badge` ba tông → thêm `accent` (nền nhấn đặc). Chỉ trên nhánh dự án | Người dùng chốt đưa token nhấn, phân loại vào Core trên nhánh này và cho component dùng ngay; `design-expert` chốt tên tông theo tông có sẵn — [ADR-0165](../../adr/0165-nhanh-du-an-dat-navy-dong-nen-vua-lam-mac-dinh-bang-token-core-them-token-nhan-va-phan-loai-cho-tag-badge-avatar-the-so-lieu-khong-gop-ve-main.md) quyết định 4 |
| 2026-11-19 | Bảng đầu tệp: hình viên thuốc nền nhạt, tông `accent`, `cat-1` … `cat-6`, tông `accent` của `core-badge`, harness từ "chưa về" → "đã về mã"; stylesheet `tag.css` → `tag.scss`; neo `inverted` và tông mặc định của `core-badge` đổi theo mã; mục *Harness* gỡ `getSize()`, `hasDot()` (hết đối tượng sau khi `size`, `dot` đã gỡ); mục *Token dùng* gỡ câu "tên token của mã khác"; *Cần chốt* 6 còn lại `isWrapped()` | Đọc lại mã 2026-11-19 sau lượt W2 của `frontend-expert`; tên `--core-tag-none-*` của mã khớp `--core-tag-<tông>-*` của spec nên spec không đổi tên token. Giá trị thiết kế không đổi; nhãn giữ `🚧` vì còn `isWrapped()`, kết quả ca W3 (ca đã viết, đang chạy), dòng `CHANGELOG.md` |
| 2026-11-23 | Chọn tông `cat-<n>`: "nơi gọi giữ bảng giá trị → tông" → trỏ luật *Chọn `n`* ở [`../DESIGN.md`](../DESIGN.md) §2; thêm *Cần chốt* 8 (nhãn dài trong ô lưới) | Spec màn bắt đầu đặt tag phân loại cho môn học, vai trò — dữ liệu do người dùng tạo, không có bảng viết sẵn; luật dùng màu có chủ ở `DESIGN.md` §2, tệp này chỉ trỏ tới |
| 2026-11-23 (sau) | *Cần chốt* 8 nhãn dài trong ô lưới: đề xuất cắt `…` → **xuống dòng**, hàng cao hơn (cột `wrap` của `DataGrid.md`); thêm mục *Ô chọn tông phân loại trong form* (`RadioGroup` ghép `core-tag`, sáu tên màu chờ duyệt) và *Cần chốt* 9 | Người dùng chốt 2026-11-23: tông của môn học, vai trò lưu trên bản ghi, đổi được ở form ([`../DESIGN.md`](../DESIGN.md) §2, đoạn *Chọn `n`*); nhãn dài trong ô lưới xuống dòng |
| 2026-11-23 (bộ Pastel) | Giá trị tông theo Navy + Đồng → bộ Pastel ([ADR-0170](../../adr/0170-nhanh-du-an-thay-navy-dong-bang-bo-pastel-hai-che-do-nen-chu-trang-6e4efb-nen-trang-co-trang-tri-thanh-ben-chuyen-sac-vien-thuoc-component-giu-api.md)): `info`, `success`, `warning` lấy lam, lục, cam của khách; `cat-1` … `cat-6` dựng từ năm màu sắc của khách; `accent` đồng → hồng. Hình, tên token, API không đổi. *Cần chốt* 7 viết lại theo cặp trùng sắc mới; tên màu chờ duyệt của mục *Ô chọn tông* đổi theo dải Pastel. Chỉ trên nhánh dự án | Khách không nhận Navy + Đồng; người dùng duyệt bản xem trước Pastel 2026-11-23, tag nền nhạt theo bộ Pastel |
| 2026-11-23 (tạm dừng) | Mục *Ô chọn tông phân loại trong form* và *Cần chốt* 9 từ "đề xuất chờ duyệt" → `📐` **tạm dừng**; ba quyết định cùng ngày giữ hiệu lực: nhãn đầu kèm "+n", nhãn dài xuống dòng, nhãn trạng thái giữ tông trạng thái | Người dùng tạm dừng hướng tông phân loại lưu trên bản ghi — chạm hợp đồng API và schema của module, quyết riêng ngoài ADR-0170; hướng đó chưa bỏ nên mục giữ nguyên nội dung, chỉ đổi nhãn |
| 2026-11-23 (lượt chốt sau) | Nhãn môn học, vai trò "tông `cat-<n>` lưu trên bản ghi" → tông `none` trong lúc hướng đó tạm dừng; hàng `cat-<n>` ghi rõ tag không đọc màu đặc phân loại | Người dùng chốt 2026-11-23; luật *màu đặc phân loại không đứng một mình làm đồ hoạ* ở [`../DESIGN.md`](../DESIGN.md) §2 |
| 2026-12-07 | Không đổi hình hay API. Mẫu `core-tag`: nhãn bọc `<span class="core-tag__label">` → đứng thẳng trong viên, không bọc; thêm hàng *Nhãn đứng thẳng trong viên* ở bảng đầu tệp; mục *Ổn định bố cục, hiệu năng* bỏ câu "ngân sách DOM: không áp dụng" | Mã đổi để đạt ngân sách DOM của lưới ([ADR-0146](../../adr/0146-ngan-sach-hieu-nang-fe-co-trang-toi-da-100-dom-luoi-3000-do-cpu-4x-tren-may-dev-cam-backdrop-filter-bong-hai-lop.md) quyết định 2): tag lặp ở mỗi hàng lưới. Phiên chính giao sửa spec theo mã đọc 2026-12-07 |
