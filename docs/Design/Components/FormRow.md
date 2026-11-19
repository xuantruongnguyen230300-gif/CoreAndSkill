---
kind: lich-su
scope: core
verified: chua-doi-chieu
---

# FormRow

> # 🗄️ TÀI LIỆU LỊCH SỬ
>
> **Spec đã rút ngày 2026-11-10 — đừng ghép vào screen spec nào, đừng dựng theo nó.** Component `FormRow` gộp vào [`FormField.md`](./FormField.md): nhãn, thông điệp lỗi, hướng dẫn nay do `core-form-field` vẽ quanh ô. Mã cũ của component còn ở `src/FE` tới khi lượt thay của lô gỡ PrimeNG xoá nó; spec thì rút ngay vì bản mới đã viết. Rút vì component được gộp và thay, không phải vì spec sai. Quyết định: [ADR-0131](../../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) quyết định 9, 10, 12.
>
> | Trong file này | Thực tế hiện nay |
> | --- | --- |
> | Nhãn `🚧` cấp tệp và bảng *Đã có → còn thiếu* của `app-form-row` | Đã rút: không nhãn cấp tệp, không dòng ở mục lục — thủ tục [`../COMPONENTS.md`](../COMPONENTS.md) §8 |
> | Lỗi thay chỗ gợi ý; khuôn `id` `<controlId>-error`, `<controlId>-hint`; input `layout`, `span`, `disabled`, `controlId` | Hướng dẫn ở lại khi có thông điệp; `id` sinh tự động, `aria-describedby` tự nối; không `layout`, `span`, `disabled` — [`FormField.md`](./FormField.md) mục *Danh sách hành vi*, hàng 10, 11, 27, 28 |
> | Giá trị của lớp tiện ích `form-grid` ở mục *Responsive* | Chuyển sang [`FormField.md`](./FormField.md) mục *Responsive*, đoạn *Lưới form* |
>
> Nguồn sống: [`FormField.md`](./FormField.md) và hàng `form-field` ở [`../COMPONENTS.md`](../COMPONENTS.md) §3.1.

**Nền:** tự dựng. Theo tiêu chí ở [`../COMPONENTS.md`](../COMPONENTS.md) §4 đây là component thuần trình bày — nó không có hành vi khó, chỉ có **luật hiển thị lỗi**, và luật đó là thứ phải tự quyết chứ không nhận từ thư viện.

## Đã có → còn thiếu

Component: `src/FE/src/app/shared/components/form-row/form-row.component.ts` — selector `app-form-row`, class gốc `.form-row`.

| Khoản | Đã có | Còn thiếu |
| --- | --- | --- |
| API | Có `label` (`input.required`), `layout`, `required`, `hint`, `error`, `disabled`, `controlId` (tự sinh) | **`span` chưa có.** §API dự kiến khai `span: 1 \| 2` để `FormRow` chiếm hai cột trong lưới `form-grid`; không có input nào tương ứng |
| Chuỗi rỗng coi là không lỗi | Có, đúng luật spec: `coLoi` tính `(this.error() ?? '').length > 0` | — |
| Khuôn id dòng phụ | Có, đúng `<controlId>-error` và `<controlId>-hint` — khớp hợp đồng mà [`Input.md`](./Input.md) và [`Checkbox.md`](./Checkbox.md) trông vào | — |
| `<label for>` thật | Có, `[for]="controlId()"` | — |
| Dấu bắt buộc mang `aria-hidden` | Có, `<span aria-hidden="true">*</span>`, màu `--color-danger` | Câu "Trường có dấu * là bắt buộc" ở đầu form là việc của trang, chưa soát trang nào |
| Lỗi thay chỗ gợi ý | Có, đúng spec: `@if (coLoi())` … `@else if (hint())` — hai dòng không bao giờ cùng hiện | — |
| `role="alert"` chỉ khi có lỗi | Có, và đúng cảnh báo của spec: vùng lỗi **chỉ tồn tại khi có lỗi**, không phải một vùng rỗng luôn có sẵn | — |
| Icon lỗi `pi-times-circle` | Có, `aria-hidden="true"` | Chưa đặt cỡ `--icon-sm` mà spec khai — icon ăn theo `font-size: var(--fs-xs)` của dòng lỗi |
| Nhãn không đổi màu khi lỗi | Đúng — không có quy tắc nào đổi màu nhãn theo `coLoi()` | — |
| Không vẽ vòng focus ở mức vùng chứa | Đúng — không có `:focus`/`:focus-visible` nào trên `.form-row` | — |
| `default` | Nhãn `--fs-sm` `--fw-medium` `--color-text`; gợi ý `--fs-xs` `--color-text-muted` — khớp spec | — |
| `layout` | Input khai đủ ba giá trị | **`inline` và `group` không render gì.** Không có class nào theo `layout()` trong template, và `.form-row` luôn là `flex-direction: column` — tức luôn là `stacked`. Riêng `group` còn là một khoảng trống về ngữ nghĩa: §Accessibility đòi `<fieldset>` + `<legend>`, template luôn dùng `<label>` |
| Khe nhãn → ô | `--sp-5` — `form-row.component.scss` § `.form-row` khai `gap: var(--sp-5)` | ⚠️ **Lệch** từ 2026-10-05: spec đổi sang `--sp-4` cho mọi form ([`../DESIGN.md`](../DESIGN.md) §4) |
| Khe ô → dòng gợi ý/lỗi | — | **Đang là `--sp-5`, spec khai `--sp-3`.** `.form-row` dùng **một** `gap` cho cả hai khe, nên khe thứ hai không đặt riêng được |
| `disabled` | Nhãn chuyển `--color-text-disabled`; vùng chứa không đổi nền, đúng spec | **Dòng gợi ý chưa chuyển** `--color-text-disabled` — spec đòi "nhãn **và gợi ý**"; `.form-row--disabled` chỉ chạm `.form-row__nhan`. Và `disabled` **không được truyền xuống ô**: §API khai "Truyền xuống ô", nhưng ô vào qua `<ng-content>` nên `FormRow` không chạm tới được — trang phải tự đặt `disabled` cho cả hai |

Chưa đối chiếu: §Responsive (lưới hai cột, `inline` tự chuyển thành `stacked` dưới `$bp-md` — đều là luật của vùng chứa form, không có gì tương ứng trong SCSS của component), bảng "lúc nào hiện lỗi" (luật của trang gọi và của ô, không phải của component — hai dòng *đang gõ lần đầu* và *ô tự nhận focus lúc mở* đã neo vào code ở §"Ba quyết định về hiển thị lỗi", các dòng còn lại chưa so), và tầng i18n của `label`/`hint`/`error` (chuỗi do nơi gọi truyền vào).

---

## Mục đích

Gói một ô nhập cùng nhãn, dấu bắt buộc, gợi ý và chỗ hiện lỗi — và là **nơi duy nhất** trong hệ quyết định lỗi hiện **ở đâu**. Lỗi hiện **lúc nào** là luật ở mục Trạng thái, và cơ chế form thi công luật đó trước khi chuỗi lỗi tới component này.

## Khi nào dùng / khi nào KHÔNG dùng

| Dùng | Không dùng |
| --- | --- |
| Mọi trường trong một form hoặc `Dialog` có form | 🛑 Ô nhập không có nhãn nhìn thấy (ô tìm trong `Toolbar`) → dùng [`Input.md`](./Input.md) trần với `aria-label` |
| Nhóm `Check` cần một nhãn chung ("Quyền hạn") | 🛑 Trường của màn xác thực → [`AuthField.md`](./AuthField.md), nó có bố cục riêng |
| Trường chỉ đọc trong màn chi tiết | 🛑 Hiện lỗi cấp toàn form (API trả lỗi chung) → [`NoticeBanner.md`](./NoticeBanner.md) |

## Biến thể

| Biến thể | Bố cục | Dùng khi |
| --- | --- | --- |
| `stacked` | Nhãn trên, ô dưới | **Mặc định.** Hợp mọi form, hợp mọi bề rộng |
| `inline` | Nhãn trái, ô phải, nhãn rộng cố định | Màn chi tiết chỉ đọc, nơi nhãn ngắn và đều nhau. 🛑 Không dùng cho form nhập — nhãn dài ngắn khác nhau sẽ răng cưa |
| `group` | Một nhãn chung, nhiều control con (`Check`, `SegmentedControl`) | Nhóm lựa chọn. Dùng `<fieldset>` + `<legend>`, không dùng `<label>` |

**Biến thể `group` bắt buộc dùng `<fieldset>`/`<legend>`, không phải một `<label>` to.** Một `<label>` chỉ gắn được với **một** control; nhóm ba ô đánh dấu dưới một `<label>` khiến trình đọc màn hình đọc nhãn nhóm cho đúng một ô và bỏ hai ô còn lại.

## Kích thước

| Khoản | Giá trị |
| --- | --- |
| Khe nhãn → ô | `--sp-4` — cùng bậc ở mọi form, kể cả [`AuthField.md`](./AuthField.md) ([`../DESIGN.md`](../DESIGN.md) §4) |
| Khe ô → dòng gợi ý/lỗi | `--sp-3` |
| Khe giữa hai `FormRow` | `--sp-6` |
| Khe giữa hai nhóm trường | `--sp-7` |
| Bề rộng nhãn ở biến thể `inline` | Cố định, chọn một lần cho cả form |

`FormRow` **không có ba cỡ** như control. Nó là vùng chứa; cỡ do `Input` bên trong quyết định.

**Chiều cao của `FormRow` phải ổn định giữa trạng thái có lỗi và không lỗi.** Dòng lỗi xuất hiện làm cả form dịch xuống, đẩy trường tiếp theo ra khỏi chỗ con trỏ đang hướng tới — người dùng đang định bấm vào ô sau thì bấm trúng ô khác. Chừa sẵn chiều cao một dòng dưới mỗi ô, hoặc gộp chỗ cho gợi ý và lỗi vào **cùng một dòng** (xem §Trạng thái).

## Trạng thái

| Trạng thái | Xử lý | Áp dụng |
| --- | --- | --- |
| `default` | Nhãn `--fs-sm` `--fw-medium` `--color-text`; ô ở trạng thái `default`; dòng gợi ý `--fs-xs` `--color-text-muted` nếu có | Có |
| `hover` | **Không áp dụng.** `FormRow` không tương tác; hover thuộc về `Input` bên trong | — |
| `focus-visible` | **Không áp dụng ở mức vùng chứa.** Focus thuộc `Input`. `FormRow` **không** được vẽ thêm vòng ngoài — hai vòng lồng nhau làm rối chỗ focus thật sự đang ở đâu | — |
| `active` | **Không áp dụng.** Cùng lý do với `hover` | — |
| `disabled` | Nhãn và gợi ý chuyển `--color-text-disabled`; ô ở trạng thái `disabled`. Vùng chứa **không** đổi nền — tô nền cả hàng làm form trông như bị hỏng | Có |
| `loading` | Nhãn giữ nguyên; ô ở trạng thái `loading`. Không thay cả hàng bằng skeleton — nhãn vẫn phải đọc được để người dùng biết đang chờ cái gì | Có |
| `error` | Ô ở trạng thái `error`; **dòng gợi ý bị thay bằng dòng lỗi** ở cùng vị trí, màu `--color-danger`, có icon `pi-times-circle` cỡ `--icon-sm`; nhãn **không đổi màu** | Có |
| `empty` | **Không áp dụng.** Trường rỗng là chuyện bình thường; rỗng mà bắt buộc thì là `error` sau khi người dùng đã rời trường | — |

### Ba quyết định về hiển thị lỗi

**1. Lỗi thay chỗ gợi ý, không nằm thêm một dòng.** Đây là cách giữ chiều cao ổn định. Cái giá: gợi ý biến mất đúng lúc người dùng cần nó nhất. Chấp nhận được, vì thông báo lỗi tốt phải **chứa** thông tin của gợi ý — "Mật khẩu phải từ 8 ký tự" nói được cả luật lẫn cái sai.

**2. Nhãn không đổi màu khi lỗi.** Tô đỏ cả nhãn làm mắt không biết nhìn đâu, và một form có năm lỗi sẽ đỏ rực. Tín hiệu lỗi nằm ở viền ô, ở icon và ở dòng chữ — ba kênh, đủ theo [`../DESIGN.md`](../DESIGN.md) §2.7.

**3. Lỗi hiện khi nào — luật ba nhánh:**

| Lúc nào | Hiện lỗi? | Vì sao |
| --- | --- | --- |
| Người dùng đang gõ lần đầu, chưa rời trường | 🛑 Không | Báo "email không hợp lệ" khi người ta mới gõ được ba ký tự là quấy rối |
| Người dùng đã rời trường (`blur`) | ✅ Có | Đây là lúc họ coi như đã điền xong trường đó |
| Người dùng bấm submit | ✅ Có, **mọi** trường | Kèm cuộn tới trường lỗi đầu tiên và đặt focus vào đó |
| Trường **đã từng** báo lỗi, người dùng đang sửa | ✅ Kiểm lại theo từng ký tự | Lúc này phản hồi tức thì là hữu ích: nó xác nhận họ đang sửa đúng hướng |
| **Mọi** ô tự nhận focus lúc mở (màn xác thực, ô nhập đầu của `Dialog`, ô nhập đầu của `Drawer` `edit`); người dùng rời ô hoặc chuyển sang cửa sổ khác **khi chưa sửa gì** | 🛑 Không — ô đó chỉ báo *bắt buộc* khi đã được sửa, hoặc khi bấm gửi (chốt 2026-10-08, mở rộng cùng ngày cho mọi ô tự nhận focus) | Người dùng không chọn vào ô này, màn đặt họ vào đó. Rời đi khi chưa gõ là chưa bắt đầu điền, không phải đã điền xong; báo "bắt buộc" lúc đó là báo một lỗi họ chưa mắc. Chuyển cửa sổ cũng làm ô mất focus, nên không tách được hai ca này. Ô đã được sửa thì theo các dòng trên |

Nhánh thứ tư là nhánh hay bị bỏ quên và là nhánh làm form dễ chịu hẳn.

Luật áp cho **mọi** ô tự nhận focus lúc mở, không riêng màn xác thực: ô đầu của [`Dialog.md`](./Dialog.md) §Accessibility, dòng *Focus lúc mở*, và ô đầu của [`Drawer.md`](./Drawer.md) `edit` (§Accessibility, dòng *Focus khi mở*). Phạm vi của luật là chỉ báo **bắt buộc** (ô rỗng): lỗi định dạng khi đã gõ thì theo các dòng trên. Hôm nay hai màn xác thực tự đặt focus vào ô lúc mở ([`AuthCard.md`](./AuthCard.md) §Accessibility, dòng *Focus ban đầu*); `Dialog` và `Drawer` `edit` cũng đặt focus lúc mở qua cùng một hàm gắn cờ — hiện trạng từng nơi ở bảng đầu [`AuthField.md`](./AuthField.md), [`Dialog.md`](./Dialog.md), [`Drawer.md`](./Drawer.md).

**`FormRow` không tự áp bảng này.** Nó vẽ đúng chuỗi `error` nhận vào. Bảng được thi công ở hàm `fieldErrorText` của cơ chế form: hàm trả `null` cho tới khi control đã chạm (`touched` — người dùng đã rời ô) hoặc form đã gửi một lần, và từ đó trả câu lỗi đã dịch mỗi khi giá trị đổi — [`../../quy-uoc/fe-ui-conventions.md`](../../quy-uoc/fe-ui-conventions.md) §6.5. Hai dòng của bảng đứng trên chỗ đánh dấu `touched`, không trên `fieldErrorText` (đọc mã 2026-10-08):

- Dòng *đang gõ lần đầu*: gõ không làm control `touched` — `src/FE/src/app/shared/components/input/input.component.ts` và `auth-field.component.ts` § `doiGia` chỉ gọi `onChange`, `onTouched` chỉ gọi từ § `chamVao` gắn vào `(blur)`. Ca `đang gõ lần đầu (sai định dạng), chưa rời ô → chưa touched, chưa báo lỗi` (`input.component.cham.spec.ts`).
- Dòng *ô tự nhận focus lúc mở*: thi công là cờ cộng chặn `touched`, theo [`../../quy-uoc/fe-ui-conventions.md`](../../quy-uoc/fe-ui-conventions.md) §6.5 đoạn *Ô tự đặt focus lúc mở*. Cờ do `src/FE/src/app/shared/forms/focus-luc-mo.ts` § `datFocusLucMo` gắn; § `chamVao` của `Input` và `AuthField` chỉ gọi `onTouched` khi § `roiOLaCham` trả `true` — ô mang cờ mà control chưa `dirty` thì không. `fieldErrorText` không đổi (`shared/forms/field-error-text.ts` § `(!control.touched && !formSubmitted)`). Ca kiểm: `focus-luc-mo.spec.ts`; `input.component.cham.spec.ts` (`ô tự nhận focus lúc mở, rời ô khi chưa gõ → không touched, không aria-invalid`, `… gõ rồi xoá hết rồi rời ô → touched, báo lỗi`, `… bấm gửi (markAllAsTouched) → touched`); `auth-field.component.cham.spec.ts`; e2e `src/FE/e2e/man/01-dang-nhap.spec.ts` ca `ô tên đăng nhập tự nhận focus: Tab rời ô khi chưa gõ → không dòng lỗi, không aria-invalid` (người soạn chưa chạy test).

**Một ô nhận nhiều mã lỗi cùng lúc** — BE trả hơn một mã cho cùng một trường trong `fieldErrors` — thì dòng lỗi hiện câu của **mã đầu tiên theo thứ tự BE trả**. Người dùng sửa xong lỗi đó, hoặc gửi lại, thì mã kế tiếp còn lại hiện ra. Không gộp nhiều câu vào một dòng: dòng lỗi thay chỗ gợi ý và phải giữ chiều cao ổn định (quyết định 1). `error` vẫn là **một** chuỗi; chọn mã nào là việc của `fieldErrorText` ở cùng mục §6.5.

## Token dùng

| Nhóm | Token |
| --- | --- |
| Màu | `--color-text`, `--color-text-muted`, `--color-text-disabled`, `--color-danger` |
| Chữ | `--fs-xs`, `--fs-sm`, `--fw-medium`, `--fw-regular`, `--lh-snug`, `--lh-normal` |
| Khoảng cách | `--sp-3`, `--sp-4`, `--sp-5`, `--sp-6`, `--sp-7` |
| Kích thước | `--icon-sm` |
| Điểm ngắt | `$bp-md`, `$bp-xs` |

## Responsive

| Ngưỡng | Hành vi |
| --- | --- |
| ≥ `$bp-lg` | Lưới form tối đa hai cột; trường dài (mô tả, địa chỉ) chiếm cả hai cột |
| `$bp-md` … `$bp-lg` | Hai cột giữ nguyên nếu `Dialog` đủ rộng, ngược lại về một cột |
| < `$bp-md` | Một cột; biến thể `inline` **tự chuyển thành `stacked`** — nhãn ngang ở màn hẹp đẩy ô nhập còn vài chục pixel |
| < `$bp-xs` | Khe giữa hai `FormRow` giảm từ `--sp-6` xuống `--sp-5` |

Lưới ở bảng trên là lớp tiện ích `form-grid`, khai một lần ở [`../../quy-uoc/fe-ui-conventions.md`](../../quy-uoc/fe-ui-conventions.md) §4.3 — không phải component. Bảng này là **giá trị** của lớp đó: số cột theo ngưỡng, khe cột và khe hàng bằng khe giữa hai `FormRow` ở §Kích thước; `span` ở §API chiếm cột trong lưới này.

## Accessibility

| Khoản | Yêu cầu |
| --- | --- |
| Nhãn | `<label for="<id ô>">`. 🛑 Không dùng `<div>` hay `<span>` làm nhãn — bấm vào nhãn phải đặt focus vào ô, và đó là hành vi chỉ `<label>` có |
| Nhóm | Biến thể `group` dùng `<fieldset>` + `<legend>` |
| Bắt buộc | `required` trên ô **và** dấu hiệu nhìn thấy ở nhãn. Dấu sao phải có `aria-hidden="true"` và nghĩa của nó nói ở đầu form ("Trường có dấu * là bắt buộc") — trình đọc màn hình đọc "sao" là vô nghĩa |
| Gợi ý | `id` là `<controlId>-hint`; ô trỏ tới nó qua `aria-describedby` |
| Lỗi | `id` là `<controlId>-error`; ô trỏ tới qua `aria-describedby` **và** mang `aria-invalid="true"` |
| Thông báo lỗi động | Vùng lỗi mang `role="alert"` để trình đọc màn hình đọc lên ngay khi nó xuất hiện. 🛑 Không đặt `role="alert"` sẵn trên một vùng rỗng luôn tồn tại — nhiều trình đọc sẽ đọc lại mọi thay đổi trong đó, kể cả khi chỉ là xoá chữ |
| Submit lỗi | Đặt focus vào trường lỗi **đầu tiên**, và có một tóm tắt lỗi ở đầu form khi có từ hai lỗi trở lên. **Ngoại lệ — form trong [`AuthCard.md`](./AuthCard.md): không có tóm tắt lỗi** (chốt 2026-10-08) — chỗ đầu form ở đó là khu lỗi của khung, dành riêng cho lỗi không thuộc ô nào; đặt thêm một khối tóm tắt cùng chỗ là trộn hai loại lỗi mà [`AuthCard.md`](./AuthCard.md) §Trạng thái dòng `error` cố ý tách. Focus về trường lỗi đầu tiên vẫn giữ |
| Chữ | Nhãn, gợi ý, thông báo lỗi qua i18n — [`../../RULES.md`](../../RULES.md) §7 F8 |

**Tóm tắt lỗi ở đầu form không phải trang trí.** Người dùng trình đọc màn hình bấm submit và không thấy gì thay đổi — họ không "nhìn thấy" năm ô viền đỏ. Một khối tóm tắt có `role="alert"`, liệt kê từng lỗi kèm liên kết nhảy tới trường, là cách duy nhất họ biết chuyện gì vừa xảy ra. Khối đó là [`NoticeBanner.md`](./NoticeBanner.md) vai `danger` — thân qua slot chứa danh sách liên kết, hành vi đặt focus vào trường đã khai ở §Accessibility của file đó; không có component riêng.

## API dự kiến

| Tên | Chiều | Kiểu | Mặc định | Ghi chú |
| --- | --- | --- | --- | --- |
| `label` | input | `string` | — | Bắt buộc. Không có mặc định |
| `layout` | input | `'stacked' \| 'inline' \| 'group'` | `'stacked'` | |
| `required` | input | `boolean` | `false` | Chỉ vẽ dấu hiệu. Việc đặt `required` lên ô là của cơ chế form |
| `hint` | input | `string \| null` | `null` | |
| `error` | input | `string \| null` | `null` | `null` = không lỗi. Chuỗi rỗng **cũng** coi là không lỗi — tránh ca "có lỗi nhưng không có chữ", vốn tạo ra một dòng đỏ trống |
| `disabled` | input | `boolean` | `false` | Truyền xuống ô |
| `controlId` | input | `string` | tự sinh | Id để `<label for>` gắn vào, và là gốc của hai id dòng phụ: `<controlId>-hint`, `<controlId>-error`. Tự sinh nếu không truyền — nhưng trang truyền `describedBy` cho [`Input.md`](./Input.md) thì phải truyền `controlId` tường minh, vì trang không biết id tự sinh |
| `span` | input | `1 \| 2` | `1` | Số cột chiếm trong lưới `form-grid` của vùng chứa form — §Responsive |

Ô nhập vào qua slot mặc định, không qua input. Như vậy `FormRow` bọc được cả `Input`, cả nhóm `Check`, cả `SegmentedControl` — nếu nhận ô qua một input kiểu chuỗi thì nó chỉ bọc được đúng một loại.

`FormRow` là component **dumb**: nó **không** biết luật kiểm tra dữ liệu. Nó nhận một chuỗi lỗi đã được cơ chế form dịch sẵn và vẽ ra.

## Do / Don't

- ✅ Mọi trường có nhãn đều đi qua `FormRow`.
- ✅ Thông báo lỗi nói **cách sửa**, không chỉ nói sai: "Mật khẩu phải từ 8 ký tự", không phải "Không hợp lệ".
- ✅ Chừa sẵn chiều cao cho dòng lỗi để form không nhảy.
- ✅ Bấm submit thì đặt focus vào trường lỗi đầu tiên.
- ❌ Không đổi màu nhãn khi lỗi.
- ❌ Không báo lỗi khi người dùng đang gõ lần đầu.
- ❌ Không dùng `inline` cho form nhập liệu.
- ❌ Không dùng `<div>` làm nhãn.
- ❌ Không vẽ vòng focus ở mức vùng chứa.

## Cần chốt

Không còn.
