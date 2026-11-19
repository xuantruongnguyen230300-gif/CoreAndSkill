---
kind: luat
scope: core
verified: chua-doi-chieu
---

# Layout

🚧 **ĐÃ CHỐT — ĐANG THI CÔNG.** Mã `layout` đã về ngày 2026-11-10 ở `shared/components/layout/` ([ADR-0131](../../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) quyết định 10, pha 3): năm thành phần. Component này thay **phần bố cục dải** của `Toolbar`, cùng `Search` và `Filter` mà `Toolbar` bị chia ra; `Toolbar` cũ đã rút ngày 2026-11-10 khi ba màn danh sách dựng lại xong (đọc mã lúc đó: `shared/components/` không còn thư mục `toolbar`); ADR-0145 dựng lại một `Toolbar` khác hẳn — thanh cấu hình khai báo, spec ở [`Toolbar.md`](./Toolbar.md) — không kế thừa bố cục dải cũ. Chưa có người mở tệp này ra đối chiếu trọn với mã nên `verified:` giữ `chua-doi-chieu`; nhãn còn `🚧` vì nợ ở cột *Còn nợ → sẽ thành*.

| Mục trong spec | Có thật hôm nay (đọc mã 2026-11-10) | Còn nợ → sẽ thành |
| --- | --- | --- |
| Năm thành phần | `src/FE/src/app/shared/components/layout/stack.component.ts`, chuỗi `selector: 'core-stack'`; `inline.component.ts`, chuỗi `selector: 'core-inline'`; `grid.component.ts`, chuỗi `selector: 'core-grid'`; `span.directive.ts`, chuỗi `selector: '[coreSpan]'`; `fill.directive.ts`, chuỗi `selector: '[coreFill]'` | Không còn nợ |
| Lưới theo bề rộng của chính nó | `grid.component.scss`, chuỗi `container: core-grid / inline-size;`, chuỗi `@container core-grid (min-width: 1280px)`; `grid.component.ts`, chuỗi `encapsulation: ViewEncapsulation.None` | Không còn nợ |
| Lớp `.core-fill` | `src/FE/src/styles/styles.scss`, chuỗi `.core-fill {` trong `@layer core.utilities` | Không còn nợ |
| Token tầng component | `src/FE/src/app/shared/components/layout/_token.scss`, chuỗi `--core-layout-flow-gap-md`, chuỗi `--core-layout-grid-item-min-lg` | Không còn nợ |
| Test | `layout.spec.ts` cùng thư mục, chuỗi `khoá theo bề rộng của LƯỚI, không theo khung nhìn` | Không còn nợ |
| Nơi dùng | `the-thong-tin-nguoi-dung.component.html` (`core-stack`), `the-vai-tro-nguoi-dung.component.html` (`core-inline`), `ho-so.page.html` (`core-stack`) dưới `src/FE/src/app/platform/`. Lớp `form-grid` chưa chuyển — `Cần chốt` #2 | `Cần chốt` #2: `form-grid` và `core-grid` cùng quyết lưới form, hai chỗ; hôm nay `form-grid` giữ nguyên |

**Nền:** tự dựng — CSS `flex` và `grid` cộng một directive đặt thuộc tính `data-*`; không có hành vi, không thư viện, không CDK. Thư mục `src/FE/src/app/shared/components/layout/`, chứa **năm** thành phần: ba component `core-stack`, `core-inline`, `core-grid` và hai directive `[coreSpan]`, `[coreFill]`. Tên tệp, lớp, selector theo [`../../quy-uoc/fe-ui-conventions.md`](../../quy-uoc/fe-ui-conventions.md) §1.5: `stack.component.ts` (`StackComponent`), `inline.component.ts` (`InlineComponent`), `grid.component.ts` (`GridComponent`), `span.directive.ts` (`SpanDirective`), `fill.directive.ts` (`FillDirective`). Cổng §27 ghép spec với mã theo tên `layout/layout.component.ts` — thư mục này không có tệp đó, nên cổng **không** canh nhãn của spec này khi mã về; người dựng lật nhãn tay.

**Mốc nguồn:** HIG `layout` (đọc 2026-11-16); giá trị: tự dựng; token: nhóm `--core-layout-*`.

---

## Mục đích

Quyết khoảng cách và vị trí giữa các phần tử — xếp dọc, xếp ngang có xuống dòng, lưới mười hai cột — bằng một thang khoảng cách chung, thay cho `margin` viết tay ở mỗi màn.

## Khi nào dùng / khi nào KHÔNG dùng

| Dùng | Không dùng |
| --- | --- |
| `core-stack`: xếp dọc — các section, các trường trong form, các đoạn nội dung | 🛑 Bố cục **bên trong** một component → component tự lo phần đó |
| `core-inline`: xếp ngang có xuống dòng — nhóm nút, dải điều khiển, danh sách [`Tag.md`](./Tag.md) | 🛑 Bảng dữ liệu → [`Table.md`](./Table.md) |
| `core-grid` cộng `[coreSpan]`: lưới mười hai cột cho bố cục trang và form nhiều cột; `columns="auto"` cho lưới thẻ ([`Card.md`](./Card.md)) | 🛑 Chia màn hình có thanh kéo (splitter) — chưa có component; không tự dựng bằng `core-grid` |
| `[coreFill]`: chuỗi lấp đầy chiều cao để trang danh sách vừa khít màn hình, chỉ một vùng (bảng, danh sách) cuộn | 🛑 Trang đọc dài — không dùng `coreFill`; trang cuộn bình thường |
| | 🛑 Căn một hai phần tử một lần duy nhất bằng `margin` trong SCSS của component — đó là bố cục nội bộ; khi **màn** cần khoảng cách giữa các khối thì dùng các thành phần này |

**Vì sao có chúng:** khoảng cách và bố cục viết tay bằng `margin` ở mỗi màn thì lệch nhau, không đi theo thang token, và vỡ khi đặt vào một drawer hay panel hẹp. Mỗi thành phần chỉ quyết **khoảng cách và vị trí**; không màu, không viền.

## Biến thể

Không có biến thể thị giác. Năm thành phần:

| Thành phần | Việc | Trục |
| --- | --- | --- |
| `core-stack` | Xếp con theo **chiều dọc** với một khoảng cách nhất quán | `gap`, `align` |
| `core-inline` | Hàng ngang **xuống dòng** khi hết chỗ | `gap`, `align`, `justify`, `wrap` |
| `core-grid` | Lưới mười hai cột, hay `auto` theo bề rộng tối thiểu của ô; **đáp ứng theo bề rộng của chính nó** (container query) | `columns`, `minItem`, `gap` |
| `[coreSpan]` | Con trực tiếp của `core-grid` chiếm bao nhiêu cột — một số, `full`, hay đối tượng theo ngưỡng | số cột |
| `[coreFill]` | Lấp phần chiều cao còn lại của cha dạng cột; xếp con theo cột | — |

Khoảng cách theo **bậc**, không theo số: `none · xs · sm · md · lg · xl`, đọc `--core-layout-flow-gap-<bậc>` — bí danh của `--core-space-gap-<bậc>`.

## Kích thước

Không có kích thước. Khoảng cách theo bậc ở trên; hai bộ số riêng của lưới:

| Khoản | Token |
| --- | --- |
| Khe lưới `gap="gutter"` (nhịp bố cục trang) | `--core-layout-grid-gutter-sm`, `--core-layout-grid-gutter-md`, `--core-layout-grid-gutter-lg` — chọn theo **bề rộng của lưới** (xem *Responsive*) |
| Bề rộng tối thiểu của ô khi `columns="auto"` | `--core-layout-grid-item-min-sm`, `--core-layout-grid-item-min-md`, `--core-layout-grid-item-min-lg` — qua `minItem` |

Khoảng cách `gap` của `core-stack`, `core-inline` theo một mật độ gọn duy nhất ([`../DESIGN.md`](../DESIGN.md) §5.1); khe `gutter` của lưới trang **không** đổi theo mật độ vì đó là nhịp bố cục trang.

## Trạng thái

Đây là thành phần trình bày thuần, không tương tác — mọi dòng trừ `default` là **không áp dụng**.

| Trạng thái | Xử lý | Áp dụng |
| --- | --- | --- |
| `default` | `core-stack`: `flex` cột, khe `--core-layout-flow-gap-md`, `align="stretch"`. `core-inline`: `flex` hàng xuống dòng, khe `--core-layout-flow-gap-sm`, `align="center"`, `justify="start"`. `core-grid`: `display: grid` mười hai cột trong một phần tử `track`, khe `gutter`. Mọi con có `min-inline-size: 0` nên không tràn | Có |
| `hover` | **Không áp dụng.** Không tương tác | — |
| `focus-visible` | **Không áp dụng.** Không nhận focus. Thứ tự Tab là **thứ tự DOM** | — |
| `active` | **Không áp dụng** | — |
| `disabled` | **Không áp dụng** | — |
| `loading` | **Không áp dụng.** Vùng đang tải là việc của nội dung bên trong — [`Skeleton.md`](./Skeleton.md) | — |
| `error` | **Không áp dụng** | — |
| `empty` | **Không áp dụng.** Khung không có con thì không chiếm chỗ ngoài khoảng cách của cha; nội dung trống là việc của [`EmptyState.md`](./EmptyState.md) | — |

## Token dùng

Token riêng của bố cục, mặc định ở `_token.scss` ([`../DESIGN.md`](../DESIGN.md) §6.5):

| Nhóm | Token |
| --- | --- |
| Khoảng cách theo bậc | `--core-layout-flow-gap-xs`, `--core-layout-flow-gap-sm`, `--core-layout-flow-gap-md`, `--core-layout-flow-gap-lg`, `--core-layout-flow-gap-xl` |
| Khe lưới | `--core-layout-grid-gutter-sm`, `--core-layout-grid-gutter-md`, `--core-layout-grid-gutter-lg` |
| Ô tối thiểu của lưới | `--core-layout-grid-item-min-sm`, `--core-layout-grid-item-min-md`, `--core-layout-grid-item-min-lg` |

CSS của `layout` **chỉ** đọc token của chính nó; không token ngữ nghĩa nào đọc thẳng. Mọi bí danh của chúng trỏ tầng ngữ nghĩa (`--core-space-gap-*`, `--core-layout-gutter-*`, `--core-layout-item-min-*`). Tên nhóm `layout` của tầng component trùng tên nhóm `layout` của tầng ngữ nghĩa — tên đầy đủ không trùng (`--core-layout-flow-gap-md` khác `--core-layout-gutter-sm`), người đọc phân biệt tầng bằng đoạn kế tiếp.

## Responsive

Component **không dùng `$bp-*`**. Lưới đáp ứng bằng **container query trên chính host `core-grid`** (`container-type: inline-size`): cùng một form hai cột nằm ở trang rộng hay trong một drawer hẹp thì ở drawer tự về một cột — không cần nơi dùng biết nó nằm đâu.

| Bề rộng **của lưới** | Khe `gutter` | `[coreSpan]` theo đối tượng |
| --- | --- | --- |
| Dưới 640px | `--core-layout-grid-gutter-sm` | Chỉ khoá `base` |
| Từ 640px | `--core-layout-grid-gutter-sm` | Thêm khoá `sm` |
| Từ 768px | `--core-layout-grid-gutter-md` | Thêm khoá `md` |
| Từ 1024px | `--core-layout-grid-gutter-md` | Thêm khoá `lg` |
| Từ 1280px | `--core-layout-grid-gutter-lg` | Thêm khoá `xl` |

Mỗi khoá `coreSpan` có hiệu lực từ ngưỡng của nó trở lên. **Ngưỡng là bề rộng lưới (vùng chứa), không phải khung nhìn.** Bốn con số này là ngưỡng vùng chứa của Core, viết trong khối `@container` của lưới — không là custom property và không là `$bp-*` ([`../DESIGN.md`](../DESIGN.md) §6.3, khai điểm ngắt của **khung nhìn**). Câu hỏi giữ nguyên số của NXT hay đổi theo `$bp-*`: `Cần chốt` #1.

Phần tử không có `coreSpan` chiếm một cột; số cột của `coreSpan` bị chặn ở số cột của lưới. Nội dung dài tự xuống dòng; ô có `min-inline-size: 0` nên không tràn.

## Accessibility

| Khoản | Yêu cầu |
| --- | --- |
| Vai trò, focus | Không `role`, không nhận focus. Thứ tự đọc và thứ tự Tab là **thứ tự DOM** |
| 🛑 Đảo thứ tự | **Cấm** dùng `order` hay đặt `grid-column` ngược thứ tự DOM — vi phạm WCAG 1.3.2 (trình tự có nghĩa) và 2.4.3 (thứ tự focus) |
| Chữ | Component không có chuỗi hiển thị |

## API

Kiểu `LayoutGap = 'none' \| 'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl'` xuất cùng `stack.component.ts`; `GridColumns`, `GridMinItem`, `SpanValue`, `ResponsiveSpan` xuất cùng `grid.component.ts` và `span.directive.ts`. Checklist [`../../wiki-core/fe/05-component-library.md`](../../wiki-core/fe/05-component-library.md) §6.1, luật F70:

| # | Mục | Có / không áp dụng | Tên input, output, slot, khoá dịch, token hoặc lý do |
| --- | --- | --- | --- |
| 1 | Bốn quy ước | Có | `input()` dạng hàm; `input.required` chỉ cho `coreSpan`; tên trung tính nghiệp vụ; không `ViewChild` |
| 2 | Điểm mở rộng | Có | Nội dung chiếu `<ng-content>` của ba component; `ng-template`: không áp dụng — không danh sách dữ liệu |
| 3 | `ControlValueAccessor` | Không áp dụng | Không phải control form |
| 4 | `input()`, `model()`, `output()` | Có | Toàn `input()`; không `model()`, không `output()` |
| 5 | Chuỗi ghi đè qua khoá dịch | Không áp dụng | Không có chuỗi hiển thị |
| 6 | Token tầng component | Có | `--core-layout-flow-*`, `--core-layout-grid-*` — mục *Token dùng* |
| 7 | Harness | Không áp dụng | Các thành phần không tương tác và không có thông tin để đọc ngoài thuộc tính `data-*` mà input phản ánh ra; spec nơi dùng kiểm bằng thuộc tính đó |
| 8 | API công khai ổn định | Có | Đổi tên hay kiểu một input, đổi bậc khoảng cách, hay đổi ngưỡng container là thay đổi phá vỡ: mục *Dự án phải làm gì* trong `CHANGELOG.md` ([`../../quy-uoc/repo-artifact.md`](../../quy-uoc/repo-artifact.md) §15.2) |

### `core-stack`

| Tên | Chiều | Kiểu | Mặc định | Ghi chú |
| --- | --- | --- | --- | --- |
| `gap` | `input` | `LayoutGap` | `'md'` | Khoảng cách giữa các con. Phản ánh ra `data-gap` |
| `align` | `input` | `'start' \| 'center' \| 'end' \| 'stretch'` | `'stretch'` | Căn theo trục ngang. Phản ánh ra `data-align` |

### `core-inline`

| Tên | Chiều | Kiểu | Mặc định | Ghi chú |
| --- | --- | --- | --- | --- |
| `gap` | `input` | `LayoutGap` | `'sm'` | Cả hai trục khi xuống dòng |
| `align` | `input` | `'start' \| 'center' \| 'end' \| 'baseline' \| 'stretch'` | `'center'` | Căn theo trục dọc |
| `justify` | `input` | `'start' \| 'center' \| 'end' \| 'between'` | `'start'` | `between` đẩy con đầu và cuối ra hai mép |
| `wrap` | `input` | `boolean` | `true` | Xuống dòng khi hết chỗ. Mặc định `true`: quên khai thì nội dung xuống dòng, không tràn ra ngoài |

### `core-grid`

| Tên | Chiều | Kiểu | Mặc định | Ghi chú |
| --- | --- | --- | --- | --- |
| `columns` | `input` | `1 \| 2 \| … \| 12 \| 'auto'` | `12` | `auto` = nhiều cột nhất vừa với bề rộng, mỗi ô rộng tối thiểu theo `minItem` |
| `minItem` | `input` | `'sm' \| 'md' \| 'lg'` | `'md'` | Chỉ có nghĩa khi `columns="auto"` |
| `gap` | `input` | `LayoutGap \| 'gutter'` | `'gutter'` | `gutter` = khe bố cục trang theo bề rộng của lưới; các bậc khác theo thang khoảng cách |

### `[coreSpan]`

| Tên | Chiều | Kiểu | Mặc định | Ghi chú |
| --- | --- | --- | --- | --- |
| `coreSpan` | `input.required` | `1 … 12 \| 'full' \| { base?, sm?, md?, lg?, xl? }` | — | Số cột chiếm; `full` trải hết hàng. Bắt buộc: directive không có nghĩa nếu thiếu. Chỉ có tác dụng trên **con trực tiếp** của `core-grid` |

### `[coreFill]`

Không input. Phần tử mang nó chiếm phần chiều cao còn lại của cha dạng cột (vùng nội dung khung ứng dụng, `core-stack`, một `coreFill` khác, một `core-card` có `fill`) và xếp con của chính nó theo cột. Gắn dần xuống tới **một vùng** duy nhất cần cuộn — bảng, danh sách — để trang vừa khít màn hình và chỉ vùng đó cuộn. "Phần còn lại" tính **trong** đệm dọc của vùng nội dung: phần tử gốc mang `coreFill` của trang giữ đệm trên và đệm dưới `--core-space-section-md` ([`AppShell.md`](./AppShell.md) mục *Kích thước*), nên khối cuối lấp đầy mà không chạm đáy khung nhìn. Con của cột không vẽ gì — host hộp thoại, vùng đọc to — không được chiếm khe `gap` của cột: chúng làm khoảng dưới khối cuối đổi theo số host, không theo token. CSS ở lớp tiện ích toàn cục `.core-fill` trong `core.utilities` của `src/FE/src/styles/styles.scss` — directive không mang stylesheet — nên việc thêm lớp vào `styles.scss` thuộc cùng lượt dựng (`frontend-expert`); trang có thể đổi `display` (ví dụ `grid`).

Không có `output`, không `model()`. Mọi thành phần là **dumb**. Nội dung là nội dung chiếu mặc định `<ng-content>`; riêng `core-grid` đặt nội dung vào một phần tử `track` bên trong host — chính phần tử đó mới là `display: grid`.

### Điểm mở rộng

Nội dung chiếu `<ng-content>` là toàn bộ API mở rộng. `ng-template`: không áp dụng — không danh sách dữ liệu.

## Ngoại lệ so với nguồn hình thức

Không có. Chuẩn đo là `layout` đã dịch ([`../DESIGN.md`](../DESIGN.md) §1.2):

- Bố cục theo không gian có thật của vùng chứa, không theo loại thiết bị — lưới khoá theo bề rộng của chính nó (hàng 17, LW6; mục *Responsive*).
- Xếp theo thứ tự đọc, nhóm cách nhau bằng bậc khe — `core-stack`, `core-inline` chọn khe theo bậc, không theo số (hàng 18; *Do / Don't*); thứ tự DOM là thứ tự nhìn thấy, cấm đảo bằng `order` (mục *Accessibility*).
- Khuyên của `layout` về đáy cửa sổ (hàng 20, LW13) thuộc `AppShell`, `Pagination`, `ActionBar` — không thuộc component này.

Mục iOS, iPadOS, tvOS, visionOS của `layout` (lề an toàn, hàng cuộn tvOS) không là chuẩn; không trích.

## Ổn định bố cục, hiệu năng

Không trạng thái nào đổi kích thước hay vị trí của component liền kề: các thành phần chỉ xếp con bằng `flex` và `grid`, không có trạng thái tải, lỗi hay chọn; lưới đổi số cột theo bề rộng của chính nó, không theo nội dung của anh em. Luật CSS của [ADR-0146](../../adr/0146-ngan-sach-hieu-nang-fe-co-trang-toi-da-100-dom-luoi-3000-do-cpu-4x-tren-may-dev-cam-backdrop-filter-bong-hai-lop.md): không `backdrop-filter`, không bóng, không chuyển động. Ngân sách DOM: không áp dụng — mỗi thành phần một phần tử, không sinh DOM theo dữ liệu.

## Do / Don't

- ✅ Dùng `core-stack` thay `margin` giữa các section và các trường; dùng `core-inline` thay `margin` giữa các nút.
- ✅ Chọn khoảng cách theo **bậc** (`sm`, `md`), không theo số.
- ✅ Dùng `core-grid` cho form nhiều cột và lưới thẻ; để lưới tự về một cột trong drawer.
- ✅ Gắn `coreFill` dần xuống đúng một vùng cần cuộn.
- ❌ Không đảo thứ tự bằng `order` hay `grid-column` ngược DOM.
- ❌ Không viết `grid-template-columns` tay ở màn cho form — dùng `core-grid`.
- ❌ Không dùng các thành phần này cho bố cục bên trong một component.
- ❌ Không dùng `coreSpan` ngoài con trực tiếp của `core-grid`.

## Cần chốt

| # | Câu hỏi | Ai trả lời được |
| --- | --- | --- |
| 1 | Bốn ngưỡng container (bảng ở mục *Responsive*) khác thang `$bp-*` của khung nhìn ([`../DESIGN.md`](../DESIGN.md) §6.3). Hai thang cho hai việc, nhưng người đọc thấy hai bộ số. Giữ số đang có và ghi ở §6.3 một đoạn nói đó là **ngưỡng vùng chứa**, hay đặt thang `$container-*` cho Core. [ADR-0132](../../adr/0132-nen-giao-dien-nxt-token-ba-tang-mot-mat-do-gon-layer-khai-mot-lan-lop-noi-top-layer-font-plus-jakarta-icon-tabler-chep-vao-repo.md) quyết định 15 hẹn xét thang NXT ở pha 4 | `architect`, ở pha 4 |
| 2 | Lớp tiện ích `form-grid` đã có ([`../../quy-uoc/fe-ui-conventions.md`](../../quy-uoc/fe-ui-conventions.md) §4.3; số cột và khe do [`FormField.md`](./FormField.md) quyết) trùng vai `core-grid` cho form. Hai chỗ cùng quyết lưới form. Giữ `form-grid` cho form và `core-grid` cho bố cục trang, hay để `form-grid` dựng trên `core-grid` | `design-expert`, lượt `form-field` |
| 3 | **Đã trả lời (2026-11-10):** phần bố cục dải của `Toolbar` cũ (khung xếp ngang, nhóm hành động ghim phải, hàng chip xuống dòng) chuyển sang `core-inline` theo [`../Templates/ListScreen.md`](../Templates/ListScreen.md) §2 và đã dựng ở ba trang danh sách | Không còn |
| 4 | Đặt `core-grid` bên trong `core-card` có `padding="none"` (bảng, lưới thẻ) — khe `gutter` có cần bù đệm không | Dự án đầu tiên có lưới thẻ trong thẻ |

## Danh sách hành vi của bản cũ và phân loại

[ADR-0131](../../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) quyết định 17, [`../../wiki-core/fe/05-component-library.md`](../../wiki-core/fe/05-component-library.md) §11.2. Nguồn: phần **Responsive** của spec `Toolbar` (dải xếp ngang), đọc ngày 2026-11-10. `Toolbar` đã rút (spec lịch sử cùng thư mục, mã đã xoá); hành vi ghi dưới đây là phần **bố cục dải**, phần ô tìm và bộ lọc thuộc [`Search.md`](./Search.md) và [`Filter.md`](./Filter.md). Chưa đối chiếu ca ghim của phần bố cục — việc của `test-engineer`.

| # | Hành vi của bản cũ | Phân loại | Ca đang ghim |
| --- | --- | --- | --- |
| 1 | Dải xếp ngang trên một hàng, nhóm hành động ghim phải, nút chính đứng cuối sát mép phải | **nơi dùng tự lo** — `core-inline` `justify="between"` hay khe co giãn; cách ghép theo [`../Templates/ListScreen.md`](../Templates/ListScreen.md) §2 | *chưa đối chiếu* |
| 2 | Hàng chip nằm dưới, trải hết bề rộng, xuống dòng khi tràn | **giữ** — `core-inline` `wrap` | *chưa đối chiếu* |
| 3 | Dưới `$bp-md`: ô tìm trải hết bề rộng, hàng hai là nút lọc cộng nhóm hành động, hàng ba là chip | **bỏ có chủ đích** phần theo khung nhìn: `core-inline` xuống dòng theo bề rộng vùng chứa, không theo `$bp-md`. Cách chia hàng của màn danh sách: [`../Templates/ListScreen.md`](../Templates/ListScreen.md) §2 (`Cần chốt` #3, đã trả lời) | *chưa đối chiếu* |
| 4 | Dưới `$bp-xs`: chip cuộn ngang trong một dải riêng thay vì xuống nhiều dòng | **nơi dùng tự lo** — `core-inline` không cuộn; thuộc nơi dùng (hàng chip là `core-filter-chips`, luôn xuống dòng — [`Filter.md`](./Filter.md)) | *chưa đối chiếu* |

Việc cho `test-engineer`: ca ghim của phần bố cục `Toolbar` đã xoá chưa ai lập thành danh sách; lập từ ba trang danh sách đã dựng lại nếu muốn ghim hành vi hàng 1–4.
