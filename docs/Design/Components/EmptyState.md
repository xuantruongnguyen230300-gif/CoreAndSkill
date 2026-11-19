---
kind: luat
scope: core
verified: chua-doi-chieu
---

# EmptyState

🚧 **ĐÃ CHỐT — ĐANG THI CÔNG.** **Mã lô 2 đã về (đọc 2026-11-12):** thư mục `src/FE/src/app/shared/components/empty-state/` là mã riêng giữ selector `core-empty-state` và khe `[coreEmptyActions]`, còn vẽ hình minh hoạ `sapIllus` theo mã đợt Fiori. Người dùng chốt 2026-11-13: **bỏ hình minh hoạ**, hình thức là khối chữ — tiêu đề, mô tả, hành động — và **chưa về mã**. Chưa ai đối chiếu trọn tệp nên `verified:` giữ `chua-doi-chieu`; mục không có tên trong bảng chưa ai đối chiếu.

| Mục trong spec | Có thật hôm nay (đọc mã 2026-11-12) | Sẽ thành |
| --- | --- | --- |
| Selector, lớp, kiểu — mã riêng | `src/FE/src/app/shared/components/empty-state/public-api.ts`, chuỗi `mã riêng thay entry point` và chuỗi `export { CoreEmptyState, coTheoBeRong } from './empty-state.component';`; `src/FE/src/app/shared/components/empty-state/empty-state.component.ts`, chuỗi `selector: 'core-empty-state'`, chuỗi `export class CoreEmptyState`, chuỗi `export type CoreEmptyStateVariant` | — |
| API — bảy biến thể, hình đè, cỡ tự chọn | `src/FE/src/app/shared/components/empty-state/empty-state.component.ts`, chuỗi `readonly variant = input.required<CoreEmptyStateVariant>();`, chuỗi `readonly illustration = input<CoreEmptyStateIllustration \| null>(null);`, chuỗi `readonly illustrationSize = input<CoreEmptyStateSize>('auto');`, chuỗi `readonly headingLevel = input<1 \| 2 \| 3 \| 4>(3);`. Input `size`, `icon` đã gỡ | **Nợ FE W4:** gỡ `illustration`, `illustrationSize`, kiểu `CoreEmptyStateIllustration`, `CoreEmptyStateSize` |
| Cỡ theo bề rộng của chính khối | `src/FE/src/app/shared/components/empty-state/empty-state.component.ts`, chuỗi `IllustratedMessage.BREAK_POINTS`, chuỗi `[159, 'base'],`, chuỗi `[679, 'dialog'],`, chuỗi `new ResizeObserver(` | **Nợ FE W4:** gỡ cùng hình minh hoạ |
| Token theo cỡ | `src/FE/src/app/shared/components/empty-state/_token.scss`, chuỗi `$width-dot: var(--core-empty-state-illustration-width-dot,` | **Nợ FE W4:** gỡ token hình, cỡ; thêm token khối chữ theo spec này |
| Khe hành động | `src/FE/src/app/shared/components/empty-state/empty-state.component.html`, chuỗi `select="[coreEmptyActions]"` | — |
| Harness | `src/FE/src/app/shared/components/empty-state/empty-state.harness.ts`, chuỗi `export class EmptyStateHarness`, chuỗi `async getIllustration()`, chuỗi `async getIllustrationSize()`, chuỗi `getActions()` | **Nợ FE W4:** gỡ `getIllustration()`, `getIllustrationSize()` |
| Nơi dùng | `src/FE/src/app/app.html`, hai trang lỗi, ba danh sách, chi tiết người dùng, thẻ vai trò người dùng (`grep -rn '<core-empty-state' src/FE/src/app`); không nơi nào còn truyền `size` hay `icon`. Trang 403 dùng `no-permission` — `src/FE/src/app/platform/loi/pages/khong-co-quyen/khong-co-quyen.page.html`, chuỗi `variant="no-permission"`. `value-help` truyền hình `NoSearchResults` — `src/FE/src/app/shared/components/value-help/src/value-help.ts`, chuỗi `illustration="NoSearchResults"` | **Nợ FE W4:** bỏ thuộc tính `illustration` ở nơi dùng này |
| `CHANGELOG.md` | Chưa ghi | Mục *Dự án phải làm gì*: bỏ input `illustration`, `illustrationSize` (và kiểu `CoreEmptyStateIllustration`, `CoreEmptyStateSize`); `size` → bỏ, `icon` → bỏ; lớp `EmptyStateComponent` → `CoreEmptyState` — checklist API mục 8 |

**Nền:** tự dựng. Thuần trình bày: một tiêu đề, một mô tả, một vùng hành động; không hành vi, không thư viện, không CDK. Thư mục `src/FE/src/app/shared/components/empty-state/`.

**Mốc nguồn:** HIG không có trang tương ứng — suy diễn từ `feedback` (đọc 2026-11-16); giá trị: bản xem trước đã duyệt 2026-11-13, khối "trạng thái rỗng, lỗi, không kết quả của lưới"; token: nhóm `--core-empty-state-*`.

---

## Mục đích

Biến một vùng không có gì thành một chỉ dẫn: nói **vì sao** trống và **làm gì tiếp theo**.

## Khi nào dùng / khi nào KHÔNG dùng

| Dùng | Không dùng |
| --- | --- |
| Danh sách chưa có bản ghi nào — lần đầu dùng | 🛑 Đang chờ dữ liệu → chỉ báo bận của bảng, hay [`Skeleton.md`](./Skeleton.md) ở `Card`. Hiện `EmptyState` lúc còn đang tải là nói dối |
| Bộ lọc hay tìm kiếm không khớp — mời xoá bộ lọc | 🛑 Lỗi kỹ thuật **trong một khối có dữ liệu cũ** → [`Alert.md`](./Alert.md) (dải thông điệp). Biến thể `error` dành cho khi **cả vùng** không có gì để hiện ngoài lỗi |
| Người dùng không có quyền xem nội dung (`no-permission`), cả trang 403 | 🛑 Một ô form rỗng — chuyện bình thường |
| Một khu tính năng chưa được cấu hình (`not-configured`) | 🛑 Thông báo ngắn sau thao tác → [`Toast.md`](./Toast.md) |
| Thân trang 404 trong khung ứng dụng (`not-found`) | 🛑 URL khớp tuyến nhưng bản ghi không tồn tại → **không** `not-found`; đó là `record-not-found` |
| Trong thân bảng, thẻ, tab, hộp thoại — khối chữ co theo vùng chứa | 🛑 Thay cả bảng khi bảng đang lỗi tải → giữ hàng tiêu đề cột, hiện lỗi trong thân [`Table.md`](./Table.md) |

**"Trống" là một trạng thái phải thiết kế.** Một bảng không dòng nào và không chữ nào khiến người dùng không phân biệt được ba khả năng — hệ thống hỏng, lọc sai, hay thật sự chưa có dữ liệu — mà ba khả năng đó dẫn tới ba hành động khác nhau.

## Biến thể

`variant` chọn **lý do trống**; câu chữ (`title`, `description`) do nơi dùng truyền. Không có hình.

| Biến thể | Câu nói gì | Hành động nơi dùng đặt |
| --- | --- | --- |
| `first-use` | Chưa có bản ghi nào, và tạo cái đầu tiên thì được gì | Nút nhấn mạnh tạo mới |
| `no-results` | Bộ lọc hiện tại không khớp gì. **Nhắc lại điều kiện đang lọc** | Nút "Xoá bộ lọc" |
| `error` | Không tải được, và có phải lỗi tạm thời không | Nút "Thử lại" |
| `no-permission` | Không có quyền xem, và xin quyền ở đâu | Không nút, hoặc liên kết đi tiếp |
| `not-configured` | Tính năng cần cấu hình trước | Nút nhấn mạnh tới trang cấu hình |
| `not-found` | Đường dẫn không khớp trang nào. **Nói về đường dẫn** | Liên kết đi tiếp |
| `record-not-found` | Tuyến đúng nhưng bản ghi không tồn tại hay đã bị xoá. **Nói về bản ghi**, chỉ đường về danh sách | Liên kết về danh sách |

Bảy biến thể trả lời cùng một câu hỏi *vì sao vùng này không có nội dung*; `not-found` và `record-not-found` cùng một nghĩa (*thứ được trỏ tới không có ở đây*) nhưng hai câu, hai hành động.

**Bảy biến thể vượt ngưỡng năm của [`../COMPONENTS.md`](../COMPONENTS.md) §2.3, và vượt có lý do.** Cả bảy trả lời **cùng một** câu hỏi — *vì sao vùng này không có nội dung*. Dựng trang lỗi thành component riêng thì có hai component cùng bố cục, cùng luật câu chữ.

🛑 **`first-use` và `no-results` không được dùng chung một câu.** Người dùng vừa gõ bộ lọc mà thấy lời mời "Thêm bản ghi đầu tiên" sẽ tưởng dữ liệu đã mất.

**Vai nút:** `first-use`, `not-configured` dùng nút nhấn mạnh; còn lại nút thường. Hành động đi sang tuyến khác là **liên kết** `<a coreButton routerLink>` — [`Button.md`](./Button.md).

## Kích thước

Một cỡ khối chữ, căn giữa: tiêu đề `--core-typography-heading-sm-*`; mô tả `--core-typography-body-sm-*`, màu `--core-empty-state-text`; khe giữa các phần `--core-space-gap-xs`; đệm ngang `--core-empty-state-padding-inline`, đệm dọc `--core-empty-state-padding-block`. `EmptyState` **không có nền riêng và không có viền** — nó nằm trong vùng chứa đã có nền. Không hình minh hoạ, không cỡ tự chọn theo bề rộng khối.


## Trạng thái

| Trạng thái | Xử lý | Áp dụng |
| --- | --- | --- |
| `default` | Tiêu đề, mô tả, vùng hành động — căn giữa theo trục ngang | Có |
| `hover` | **Không áp dụng ở mức component.** Hover thuộc nút, liên kết bên trong | — |
| `focus-visible` | **Không áp dụng ở mức component.** Nút, liên kết trong `[coreEmptyActions]` mang vòng focus của nó | — |
| `active` | **Không áp dụng.** Không phải control | — |
| `disabled` | **Không áp dụng.** Không có quyền hành động thì dùng `no-permission` và **không vẽ nút** | — |
| `loading` | **Không áp dụng.** Trang giữ trạng thái tải cho tới khi có câu trả lời chắc chắn rồi mới chọn `EmptyState` hay dữ liệu | — |
| `error` | Là **biến thể** `error` — không tô màu riêng | Có — qua biến thể |
| `empty` | **Đây chính là trạng thái rỗng** | Có |

Component **không tự thông báo** khi xuất hiện. Ca không có kết quả trong `Table` do vùng báo kết quả của bảng đọc to — [`Table.md`](./Table.md); nơi dùng khác tự báo qua vùng đọc-lên (`coreLiveRegion` của [`Alert.md`](./Alert.md)).

## Token dùng

Token riêng của `EmptyState`, mặc định ở `_token.scss` ([`../DESIGN.md`](../DESIGN.md) §6.5):

| Nhóm | Token |
| --- | --- |
| Chữ | `--core-empty-state-title-text`, `--core-empty-state-text` (mặc định `--core-color-text-subtle`) |
| Bố cục | `--core-empty-state-padding-block`, `--core-empty-state-padding-inline` (mặc định `--core-space-inset-xl`) |

Token hình và cỡ hình của mã hôm nay (`--core-empty-state-title-font-<cỡ>`, `-max-width-<cỡ>`, `-gap-<cỡ>`, `-illustration-*-<cỡ>`) gỡ ở W4 cùng hình. Đệm dọc dùng bậc có sẵn gần 24px của bản xem trước nhất: `--core-space-section-xl`.

## Responsive

Component không đọc điểm ngắt của khung nhìn.

| Điều kiện | Hành vi |
| --- | --- |
| Khối rộng hay hẹp | Khối chữ căn giữa; mô tả xuống dòng, không cắt |
| Vùng hành động hẹp | Nút tự xuống dòng và căn giữa |
| Mọi bề rộng | Không có điểm ngắt riêng |

## Accessibility

| Khoản | Yêu cầu |
| --- | --- |
| Thẻ | `<div>` bao ngoài, không `role` |
| Tiêu đề | **Heading thật**, đúng cấp theo vị trí trong trang — ngoại lệ trợ năng (Q6). Trong thân bảng thường `<h3>`; dưới `<h1>` của `PageHeader` thì `<h2>`; khối toàn trang không khung thì `<h1>` |
| Hành động | Nút, liên kết trong `[coreEmptyActions]` nằm trong thứ tự Tab; điều hướng bằng **liên kết** |
| Tương phản | Mô tả đạt ≥ 4.5:1 trên nền vùng chứa |
| Chữ | Tiêu đề, mô tả, nhãn nút qua i18n; nơi dùng truyền chuỗi đã dịch — **không** có câu mặc định |
| Giảm chuyển động | Không chuyển động |

Phím: chỉ nút và liên kết trong `[coreEmptyActions]` nhận `Tab` / `Shift+Tab`.

## API

Selector `core-empty-state`, lớp `CoreEmptyState`, tệp `empty-state.component.ts`. Kiểu `CoreEmptyStateVariant` xuất từ `public-api.ts` cùng thư mục. Checklist [`../../wiki-core/fe/05-component-library.md`](../../wiki-core/fe/05-component-library.md) §6.1, luật F70:

| # | Mục | Có / không áp dụng | Tên input, output, slot, khoá dịch, token hoặc lý do |
| --- | --- | --- | --- |
| 1 | Bốn quy ước | Có | `input()` dạng hàm; `input.required` cho `variant`, `title`; tên trung tính nghiệp vụ; không `ViewChild` |
| 2 | Điểm mở rộng | Có | Khe `[coreEmptyActions]` |
| 3 | `ControlValueAccessor` | Không áp dụng | Không phải control form |
| 4 | `input()`, `model()`, `output()` | Có | Toàn `input()`; không `model()`, không `output()` |
| 5 | Chuỗi ghi đè qua khoá dịch | Không áp dụng | Không có chuỗi mặc định; tiêu đề, mô tả do nơi dùng truyền đã dịch |
| 6 | Token tầng component | Có | `--core-empty-state-*` — mục *Token dùng* |
| 7 | Harness | Có | `EmptyStateHarness` — mục *Harness* |
| 8 | API công khai ổn định | Có | Bỏ `illustration`, `illustrationSize` (đã chốt 2026-11-13), `size`, `icon` là thay đổi phá vỡ: mục *Dự án phải làm gì* trong `CHANGELOG.md` ([`../../quy-uoc/repo-artifact.md`](../../quy-uoc/repo-artifact.md) §15.2), ghi khi mã về |

| Tên | Chiều | Kiểu | Mặc định | Ghi chú |
| --- | --- | --- | --- | --- |
| `variant` | `input.required` | `CoreEmptyStateVariant` = `'first-use' \| 'no-results' \| 'error' \| 'no-permission' \| 'not-configured' \| 'not-found' \| 'record-not-found'` | — | **Bắt buộc.** Buộc mỗi nơi trả lời *"trống vì lý do gì"* |
| `title` | `input.required` | `string` | — | Tiêu đề nói **tình huống**. Không câu mặc định |
| `description` | `input` | `string \| null` | `null` | Nói **làm gì tiếp** |
| `headingLevel` | `input` | `1 \| 2 \| 3 \| 4` | `3` | Cấp heading theo vị trí trong trang |
| `[coreEmptyActions]` | `<ng-content select>` | nút, liên kết | — | Tối đa một nút nhấn mạnh. Ẩn khi rỗng |

Input `size`, `icon` đã gỡ. Không `output`. Component **dumb**.

### Harness

| Lớp | `hostSelector` | Thành viên |
| --- | --- | --- |
| `EmptyStateHarness` | `core-empty-state` | `with({ variant?, title? })`; `getVariant()`, `getTitle()`, `getHeadingLevel()`, `getDescription()`, `getActions()` |

## Ngoại lệ so với nguồn hình thức

Không có. HIG không có trang cho trạng thái rỗng; `feedback` chỉ đòi cho thấy khi lệnh không làm được và vì sao — bảy `variant` nói lý do trống, `no-permission` nói xin quyền ở đâu. Không hàng nào của bảng dịch ở [`../DESIGN.md`](../DESIGN.md) §1.2 trỏ tới component này. Heading thật theo cấp trong trang (`headingLevel`) là hàng 74, luật web LW9; `variant` bắt buộc và bảy giá trị là chức năng của component, không là chỗ khác trang nguồn.

## Ổn định bố cục, hiệu năng

Không trạng thái nào đổi kích thước hay vị trí của component liền kề: `EmptyState` thay thế vùng nội dung trống cùng chỗ, chiều cao do vùng chứa quyết; nơi dùng chỉ hiện nó sau khi tải xong, không trong lúc tải. Luật CSS của [ADR-0146](../../adr/0146-ngan-sach-hieu-nang-fe-co-trang-toi-da-100-dom-luoi-3000-do-cpu-4x-tren-may-dev-cam-backdrop-filter-bong-hai-lop.md): không `backdrop-filter`, không bóng, không chuyển động. Ngân sách DOM: không áp dụng — một khối chữ và (theo mã hôm nay) một SVG tĩnh.

## Do / Don't

- ✅ Luôn khai `variant`.
- ✅ Tiêu đề nói **thực trạng**: "Chưa có nhân viên nào", "Không tìm thấy nhân viên phù hợp". Không "Không có dữ liệu".
- ✅ `no-results` **nhắc lại điều kiện đang lọc**.
- ✅ `error` nói có nên thử lại không; `no-permission` nói xin quyền ở đâu; `record-not-found` nói bản ghi không còn **và** đường về.
- ✅ Hành động sang tuyến khác là `<a coreButton routerLink>`.
- ❌ Không hiện `EmptyState` trong lúc còn đang tải.
- ❌ Không vẽ nút mờ khi người dùng không có quyền.
- ❌ Không đùa cợt; không đổ lỗi cho người dùng; không hứa thứ không làm được.

## Cần chốt

| # | Câu hỏi | Ai trả lời được |
| --- | --- | --- |
| 1 | Tên input tiêu đề: `title` ở đây nhưng `heading` ở [`Card.md`](./Card.md) và [`Alert.md`](./Alert.md). Thống nhất về một tên thì mọi nơi dùng phải đổi (đếm bằng `grep -rn "<core-empty-state" src/FE/src/app`) | `architect`, hay người dùng ở lần duyệt mắt cuối |
| 2 | **Đã chốt 2026-11-13 (người dùng):** bỏ hình minh hoạ `sapIllus` và hai input `illustration`, `illustrationSize`; `variant` giữ | Đã trả lời |
| 3 | **Đã chốt 2026-11-13 (người dùng):** đệm dọc dùng `--core-space-section-xl`, bậc có sẵn gần nhất | Đã trả lời |
| 4 | **Chưa có input cỡ** (đọc mã 2026-11-18): `empty-state.component.ts` chỉ có `variant`, `title`, `description`, `headingLevel` — chuỗi `readonly headingLevel = input<1 \| 2 \| 3 \| 4>(3);`, không `size`; không `<core-empty-state` nào ở `src/FE/src/app` truyền `size`. Một số spec màn vẫn ghi `EmptyState` "cỡ `sm`" hay "cỡ `md`" — chữ đó không có hiệu lực ở mã. Hai hướng: sửa spec màn bỏ chữ cỡ (theo hàng 4 của *Danh sách hành vi*: cỡ do nơi dùng chọn bị bỏ có chủ đích, cỡ khối chữ là một), hay thêm input cỡ (mở rộng component) | Người dùng (hình dạng thư viện); rồi `design-expert` sửa các spec màn |

## Danh sách hành vi của bản cũ và phân loại

[ADR-0131](../../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) quyết định 17, [ADR-0141](../../adr/0141-phong-72-tam-hoan-vi-giay-phep-giu-plus-jakarta-sap-icons-ve-bang-svg-v5-tam-lech-lon-fiori-nguoi-dung-duyet.md) quyết định 42. Viết tắt tệp ca, đều dưới `src/FE/src/app/`: **[ES]** = `shared/components/empty-state/empty-state.component.spec.ts`; **[TL]** = `platform/loi/pages/trang-loi.page.spec.ts`; **[TL-I]** = `platform/loi/pages/trang-loi.giu-hanh-vi-icon.spec.ts`; **[CT-I]** = `platform/quan-tri/nguoi-dung/pages/chi-tiet/chi-tiet-nguoi-dung.giu-hanh-vi-icon.spec.ts`; **[MT-I]** = `platform/quan-tri/phan-quyen/pages/ma-tran/ma-tran-phan-quyen.giu-hanh-vi-icon.spec.ts`; **[VT-I]** = `platform/quan-tri/vai-tro/pages/danh-sach/danh-sach-vai-tro.giu-hanh-vi-icon.spec.ts`; **[DS]** = `platform/quan-tri/nguoi-dung/pages/danh-sach/danh-sach-nguoi-dung.page.spec.ts`. Ca ghim hành vi nghiệp vụ không xoá; lượt Fiori chỉ đổi bộ chọn và phép đo hình thức.

| # | Hành vi của bản cũ | Phân loại | Ca đang ghim |
| --- | --- | --- | --- |
| 1 | `headingLevel` 1–4 ra đúng thẻ heading; mặc định `3` | **giữ** | [ES] `headingLevel = 1 → đúng một <h1>, không thẻ tiêu đề khác` và các ca `headingLevel = <mức> → <thẻ>`. [TL] `thân là EmptyState cỡ page, tiêu đề <h2>, mô tả, icon mặc định của biến thể` — phép đo *icon* đổi thành *hình của biến thể* |
| 2 | `variant` bắt buộc, bảy giá trị, mỗi giá trị một hình mặc định; đè được | **giữ** `variant` bắt buộc, bảy giá trị; **bỏ có chủ đích** hình mặc định và việc đè hình (người dùng chốt 2026-11-13) | [TL] ca trên; [TL-I] `đúng một vùng icon trang trí có phần tử bên trong, không chữ` — bỏ khẳng định vùng hình (không còn hình) |
| 3 | Biến thể `error` tô vòng icon danger | **bỏ có chủ đích** — không hình, không vòng icon; sắc thái do câu chữ | *chưa có ca* |
| 4 | Cỡ do nơi dùng chọn | **bỏ có chủ đích** — một cỡ khối chữ | [TL] khẳng định *cỡ lớn nhất* — bỏ khẳng định cỡ |
| 5 | Hành động: liên kết khi đi tuyến khác, nút khi tại chỗ; không nhãn thì không vẽ | **nơi dùng tự lo** — khe `[coreEmptyActions]` | [TL] `đường đi tiếp là liên kết tới sauDangNhap, không phải nút`; [TL-I] `tiêu đề nằm ngoài vùng ẩn; liên kết đi tiếp có chữ làm tên và không có icon`; [CT-I] `nút hành động là liên kết dạng nút (<a coreButton>): tên là chữ nhãn, không icon`; [MT-I] `first-use có liên kết dạng nút tới màn Vai trò: tên là chữ nhãn, không icon`; [VT-I] `nút hành động của khối rỗng: tên là chữ nhãn, icon của khối không chen vào`; [DS] `đang lọc vai trò, nhận CORE.USER.ROLE_NOT_FOUND → nút "Xoá bộ lọc", bấm gỡ roleId khỏi truy vấn` |
| 6 | Vai nút theo biến thể | **nơi dùng tự lo** | *chưa có ca* |
| 7 | `actionClicked` chỉ phát ở nhánh không có `actionRoute` | **nơi dùng tự lo** | *chưa có ca* |
| 8 | Hình trang trí: một vùng `aria-hidden` chứa đúng một phần tử hình, không chữ; tiêu đề nằm ngoài vùng ẩn | **bỏ có chủ đích** — không còn hình | [TL-I], [CT-I], [MT-I], [VT-I] cùng ca `đúng một vùng icon trang trí có phần tử bên trong, không chữ; tiêu đề nằm ngoài vùng ẩn` — đổi thành khẳng định tiêu đề là heading thật; đổi ca, không xoá |
| 9 | Không có trạng thái `loading` | **giữ** | *chưa có ca* |
| 10 | Không nền, không viền riêng | **giữ** | *chưa có ca* |
| 11 | Trần bề rộng phần chữ | **giữ** | *chưa có ca* |
| 12 | Đệm giảm dưới điểm ngắt, nút `block` khi hẹp | **bỏ có chủ đích** — một cỡ khối chữ | *chưa có ca* |
| 13 | Câu chữ: `first-use` ≠ `no-results`; `no-results` nhắc lại điều kiện lọc | **nơi dùng tự lo** | *chưa có ca* ở mức component |
| 14 | `not-found` nói về đường dẫn, `record-not-found` nói về bản ghi | **giữ** hai biến thể | [CT-I] `không tìm thấy người dùng (EmptyState record-not-found)` — ba ca, giữ nguyên |

## Lịch sử quyết định

| Quyết định | Nội dung |
| --- | --- |
| Hình (2026-11-11, ADR-0140, người dùng duyệt) | Icon trong vòng tròn theo NXT → hình minh hoạ Illustrated Message `sapIllus`. Vì sao: Fiori quyết thị giác |
| Nguồn hình thức (2026-11-13, ADR-0143; người dùng chốt) | Illustrated Message của Fiori (hình `sapIllus`, năm cỡ tự chọn, `illustration`, `illustrationSize`) → khối chữ của bản xem trước (tiêu đề `--core-typography-heading-sm-*`, mô tả `--core-typography-body-sm-*`), đệm dọc `--core-space-section-xl`. Dòng *Nguồn gốc*, *Mốc Fiori*, hai bảng ngoại lệ → *Mốc nguồn*, *Ngoại lệ so với nguồn hình thức*. Vì sao: Fiori, NXT thôi là nguồn; bản xem trước không có hình |
| Cỡ (2026-11-11, ADR-0140) | Hai cỡ `sm`, `md` do nơi dùng chọn → tự chọn theo bề rộng khối, năm bậc Base · Dot · Spot · Dialog · Scene. Vì sao: `illustrationSize` `Auto` của Fiori |
| Trang 403 (2026-11-11, Q5, ADR-0141) | Icon khoá → hình `ErrorScreen`. Vì sao: Fiori không có hình riêng cho 403; người dùng chọn `ErrorScreen` |
| Lỗi tải (2026-11-11, ADR-0140) | Icon lỗi tô vòng danger → hình `UnableToLoad`. Vì sao: hình Fiori dùng cho lỗi tải |
| Bề rộng khối chữ cỡ Dot (2026-11-11, phiên chính chốt theo uỷ quyền) | `10rem` → `18rem`, theo `IllustratedMessage.less` base, selector `.sapMIllustratedMessage-Dot` (`figcaption { max-width: 18rem; }`); `10rem` là của cỡ Base. Kích thước và khe quanh hình theo cỡ thành token `--core-empty-state-illustration-*` ([`../DESIGN.md`](../DESIGN.md) §12.5) để lớp `core.fiori` không đọc giá trị trần |
| Mã riêng, tên lớp (2026-11-12, phiên chính chốt theo uỷ quyền 2026-11-12) | Spec ghi lớp `EmptyStateComponent`, kiểu `EmptyStateVariant`, `EmptyStateIllustration` → `CoreEmptyState`, `CoreEmptyStateVariant`, `CoreEmptyStateIllustration`, `CoreEmptyStateSize`. Vì sao: mã lô 2 là mã riêng thay entry point, tên theo khuôn `Core*` vì mã sinh `value-help` gọi tới. Đóng *Cần chốt* 2 — giấy phép `sapIllus` đã đọc |
| Mốc nguồn và bảng ngoại lệ đo theo HIG (2026-11-16, ADR-0153 quyết định 11, 12) | Dòng *Mốc nguồn* theo bản xem trước → trỏ HIG `feedback` (suy diễn); ba hàng ngoại lệ gỡ vì chỉ khác Illustrated Message của Fiori, nay không là nguồn. Vì sao: chuẩn đo đổi sang bảng dịch HIG → web |
