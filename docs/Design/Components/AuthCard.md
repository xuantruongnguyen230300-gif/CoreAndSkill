---
kind: luat
scope: core
verified: chua-doi-chieu
---

# AuthCard

🚧 **ĐÃ CHỐT — ĐANG THI CÔNG.** Mã đã viết lại (đọc 2026-11-10) cho khung đăng nhập, và viết lại hình thức ở lô khung của đợt đổi giao diện (đọc 2026-11-16) ([ADR-0131](../../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) quyết định 12, pha 4); hình thức viết lại theo [ADR-0143](../../adr/0143-nguon-hinh-thuc-ios-don-gian-tu-dung-tren-token-va-cdk-bo-fiori-nxt-ha-co-tep-sinh-go-cong-cu-chep-mat-do-gon-menu-thu-hep.md) và bảng token của [`../DESIGN.md`](../DESIGN.md). Bảng dưới khai phần đã về, kèm các chỗ chưa khớp spec. Mục không có tên trong bảng thì chưa ai đối chiếu. Nhãn giữ `🚧` vì chưa ai mở tệp này ra đối chiếu trọn từng mục của spec với mã; hàng *Ca lưới giao diện* đã khớp DOM mới. Bản xem trước đã duyệt không có mẫu đăng nhập: bố cục khung là **một thẻ căn giữa trên nền trung tính** (người dùng chốt 2026-11-16, thay bố cục chia đôi — *Lịch sử quyết định*); control bên trong — ô nhập, nút, dải thông điệp lỗi — theo spec của chính chúng.

| Mục trong spec | Có thật hôm nay | Còn nợ |
| --- | --- | --- |
| Selector, input | `src/FE/src/app/shared/components/auth-page/auth-page.component.ts`, chuỗi `selector: 'core-auth-page'`, chuỗi `readonly brandName = input<string \| null>(null);`; `src/FE/src/app/shared/components/auth-card/auth-card.component.ts`, chuỗi `selector: 'core-auth-card'`, chuỗi `readonly errorMessage = input<string \| null>(null);` | — |
| `<main>`, khối thương hiệu, khe chiếu | `auth-page/auth-page.component.html`, chuỗi `<main class="auth-page__main">`, chuỗi `auth-page__thuong-hieu`, chuỗi `auth-page__ten`, chuỗi `select="[coreAuthBrand]"`, chuỗi `select="[coreAuthFooter]"` (đọc mã 2026-11-16) | — |
| Khu lỗi, lỗi nhiều dòng cắt một dòng | `auth-card/auth-card.component.html`, chuỗi `coreLiveRegion="assertive"`, chuỗi `<core-alert tone="danger"`, chuỗi `class="sr-only"`, chuỗi `class="auth-card__loi"`; `auth-card/auth-card.component.scss`, chuỗi `-webkit-line-clamp: 1;`, chuỗi `white-space: pre-line;` — chuỗi đầy đủ vẫn nằm trong DOM của vùng đọc-lên | — |
| Một cột; nền khung là canvas | `auth-page/auth-page.component.scss`, chuỗi `min-block-size: 100dvh;`, chuỗi `background: tp.$bg;`; `auth-page/_token.scss`, chuỗi `$bg: var(--core-auth-page-bg, var(--core-color-bg-canvas));` | — |
| Khối form: thẻ nổi, bề rộng cố định, một khe trong form, chỗ giữ sẵn cho khu lỗi | `auth-card/auth-card.component.scss`, chuỗi `inline-size: min(100%, tp.$width);`, chuỗi `gap: tp.$form-gap;`, chuỗi `border-radius: var(--core-radius-container);`, chuỗi `box-shadow: var(--core-elevation-card);`, chuỗi `.auth-card__cho-loi {`; `auth-page/auth-page.component.scss`, chuỗi `justify-content: center;` (căn giữa dọc và ngang trong `main`, đọc mã 2026-11-16) | — |
| Khe hai phía của khu lỗi là khe trong form (mục *Kích thước*, viết 2026-11-17) | `auth-card/auth-card.component.scss`, chuỗi `gap: tp.$gap;` trên cột của thẻ — chỗ giữ `.auth-card__cho-loi {` là một vùng như khối tiêu đề và form, nên mang khe vùng ở cả hai phía; đo 2026-11-16 khoảng tiêu đề → nhãn đầu trông hẫng | Khu lỗi cách khối tiêu đề và trường đầu bằng `--core-auth-card-form-gap` — `frontend-expert` |
| Token tầng component | `src/FE/src/app/shared/components/auth-page/_token.scss`, chuỗi `--core-auth-page-brand-name-font`; `auth-card/_token.scss`, chuỗi `--core-auth-card-form-gap`, chuỗi `$width: var(--core-auth-card-width, var(--core-size-dialog-sm));` | — |
| Nơi dùng | `src/FE/src/app/platform/xac-thuc/pages/dang-nhap/dang-nhap.page.html` và `doi-mat-khau-bat-buoc/doi-mat-khau-bat-buoc.page.html`, chuỗi `<core-auth-page [brandName]="tenHeThong">`, chuỗi `coreAuthFooter` | — |
| Ca lưới giao diện | `src/FE/e2e/ha-tang/canary-phep-do.spec.ts`, chuỗi `test.describe('A9 — AuthCard theo bề rộng'` và chuỗi `--core-auth-card-head-gap` (ca A6, khe tiêu đề → mô tả), chuỗi `.auth-page__main` và chuỗi `--core-auth-page-panel-padding-block` (A9, đo hình thức khối form ở hai bề rộng; ca đo giữa dọc ở T3); `e2e/ha-tang/lop-a/a3-khong-cuon.ts` (A3) và `a6-khe.ts`, chuỗi `h1.closest('.auth-card')`; ca A1 `test.describe('A1 — một <h1>'`. Phép đo đã theo DOM mới: `.auth-card-vung` và `.auth-field__input` không còn trong `src/FE/e2e`. Chạy xanh ngày 2026-11-10 theo báo cáo của `test-engineer` — lượt này đối chiếu mã ca, không chạy lại | — |
| Hình thức theo token mới | Token đã khai ở hai `_token.scss` (hàng trên); thẻ nổi, nền canvas đã về (hàng *Khối form*); tên sản phẩm phía trên thẻ, chuỗi `auth-page__ten` (`auth-page/auth-page.component.scss`, chuỗi `font: tp.$brand-name-font;`) — đọc mã 2026-11-16 | — |

**Nền:** tự dựng, không bọc thư viện — theo [`../COMPONENTS.md`](../COMPONENTS.md) §4, đây là bề mặt trình bày: không bẫy focus, không lớp nổi, không ảo hoá. Hai thành phần cùng thư mục `src/FE/src/app/shared/components/auth-card/` và `auth-page/`: `core-auth-page` là khung (lưới, panel thương hiệu, cột form, chân trang), `core-auth-card` là khối form đứng trong cột form.

**Mốc nguồn:** HIG không có trang tương ứng — suy diễn từ `layout`, `text-fields`, `buttons` (đọc 2026-11-16); giá trị: tự dựng; token: nhóm `--core-auth-card-*`, `--core-auth-page-*`.

---

## Mục đích

Khung của màn xác thực chạy ngoài khung ứng dụng — **một thẻ** căn giữa dọc và ngang trên nền trung tính: tên sản phẩm ở trên thẻ, thẻ có tiêu đề, mô tả, khu lỗi và nội dung, chân trang ở đáy khung.

## Khi nào dùng / khi nào KHÔNG dùng

| Dùng | Không dùng |
| --- | --- |
| Đăng nhập — một form cho mọi tài khoản, kể cả tài khoản vận hành ([`../Screens/01-dang-nhap.md`](../Screens/01-dang-nhap.md), [ADR-0162](../../adr/0162-man-dang-nhap-chon-don-vi-tu-danh-sach-cong-khai-bo-ma-don-vi-nhung-luc-build-nho-lua-chon-tren-trinh-duyet.md)) | 🛑 Bất kỳ màn nào **sau khi đã đăng nhập** → khung ứng dụng [`AppShell`](./AppShell.md) — **trừ** màn đổi mật khẩu bắt buộc ở ô bên trái |
| Đổi mật khẩu bắt buộc ngay sau lần đăng nhập đầu — luồng [`../../luong/D2-doi-mat-khau-lan-dau.md`](../../luong/D2-doi-mat-khau-lan-dau.md) | 🛑 Một khối nội dung trong trang → [`Card.md`](./Card.md); 🛑 hộp thoại chặn trên một trang đang mở → [`Dialog.md`](./Dialog.md) |
| | 🛑 Trang lỗi 403/404 → khung ứng dụng, để người dùng còn đường quay lại. Hai trang này chỉ hiện khi đã đăng nhập; chưa đăng nhập thì về màn đăng nhập kèm `returnUrl` ([`../../quy-uoc/fe-routing-guard.md`](../../quy-uoc/fe-routing-guard.md) §1) |

**Quyết định: đây là khung thứ hai của ứng dụng — màn xác thực chạy KHÔNG có thanh điều hướng bên và KHÔNG có thanh trên.** Lý do không phải thẩm mỹ: cây menu là dữ liệu **phụ thuộc quyền của người đang đăng nhập**, và trước khi đăng nhập dữ liệu đó chưa có — dựng khung ứng dụng ở màn đăng nhập nghĩa là hiện một dải điều hướng rỗng, hoặc một cây menu mặc định mà bấm vào sẽ bị đá ngược về đúng màn đang đứng. Khu tài khoản của thanh trên cũng không có người dùng nào để hiện.

**Màn đổi mật khẩu bắt buộc chạy trong khung này dù phiên đã có.** Trong lúc cờ buộc đổi mật khẩu còn bật, mọi endpoint ngoài bốn cửa mở đều bị chặn ([`../../luong/D2-doi-mat-khau-lan-dau.md`](../../luong/D2-doi-mat-khau-lan-dau.md) §3), nên menu vẫn không dựng được.

Cái giá nói thẳng: có **hai** bố cục gốc phải bảo trì, và mọi thứ dùng chung giữa hai bên (theme, ngôn ngữ) phải sống ở tầng dưới cả hai. Đổi lại, không có một nhánh `if` nào trong khung ứng dụng cho ca "chưa đăng nhập" — những nhánh đó chính là chỗ lỗi phân quyền hay trốn vào.

**Khung xác thực không có nút đổi theme.** Lựa chọn đã lưu vẫn áp trước khi trang vẽ; người chưa từng chọn nhận theme sáng — mặc định và cái giá đã chấp nhận ở [`../DESIGN.md`](../DESIGN.md) §8. Đổi theme làm ở thanh trên của khung ứng dụng, sau khi đăng nhập; chỉ ngôn ngữ mới cần đổi được trước đó.

## Biến thể

| Biến thể | Chứa gì | Dùng khi |
| --- | --- | --- |
| `form` | Tiêu đề + mô tả + khu lỗi + nội dung chiếu (form, liên kết phụ) | **Mặc định và duy nhất.** Đăng nhập, đổi mật khẩu bắt buộc |

Biến thể `wide` (thẻ rộng, lưới hai cột) chưa có nơi dùng nên không dựng; một bước xác thực nhiều trường (đăng ký có hồ sơ) cần nó thì thêm vào spec này, không đẻ component thứ hai ([`../COMPONENTS.md`](../COMPONENTS.md) §1).

🛑 **Không có biến thể chỉ hiện thông báo.** Không luồng xác thực nào của v1 kết thúc bằng một màn không còn gì để nhập — khôi phục mật khẩu tự phục vụ nằm ngoài v1 ([`../../adr/0029-dat-lai-mat-khau-ho-va-khoi-phuc-xuyen-don-vi.md`](../../adr/0029-dat-lai-mat-khau-ho-va-khoi-phuc-xuyen-don-vi.md)).

## Kích thước

| Cỡ | Bề rộng khối form | Cỡ control bên trong | Dùng khi |
| --- | --- | --- | --- |
| `md` | `--core-auth-card-width`, một cột, cố định | Trường `FormField` cỡ `md`; nút gửi chính cỡ `md` ([`Button.md`](./Button.md) — control chỉ hai cỡ) | **Mặc định**, duy nhất |

Bề rộng khối form là **cố định**, không co theo nội dung: một khung xác thực đổi bề rộng giữa hai bước liền nhau sẽ nhảy mỗi lần chuyển bước, người dùng đọc đó là "trang vừa tải lại". Nó chỉ co khi cột form hẹp hơn nó. Bề rộng dùng chung thang với `Dialog`: `--core-auth-card-width` là bí danh bậc `sm`.

Khe dọc trong khối form:

| Khe | Token |
| --- | --- |
| Giữa các vùng: khối tiêu đề → form, form → liên kết phụ | `--core-auth-card-gap` |
| Hai phía của khu lỗi: khối tiêu đề → khu lỗi, khu lỗi → trường đầu | `--core-auth-card-form-gap` — mặc định theo đề xuất 2026-11-17, người dùng chưa duyệt riêng |
| Tiêu đề → mô tả | `--core-auth-card-head-gap` |
| Giữa hai trường liền nhau, và trường cuối → nút gửi chính | `--core-auth-card-form-gap` |

**Khu lỗi gọn khi trống.** Chỗ giữ sẵn của khu lỗi (mục *Trạng thái*, dòng `error`) giữ nguyên cao một dòng `Alert` để form không dịch khi lỗi hiện (LW7), nhưng **không** mang khe vùng `--core-auth-card-gap` ở cả hai phía như một vùng riêng: khu lỗi thuộc form, nên hai phía của nó là khe trong form `--core-auth-card-form-gap`. Khi không có lỗi, khoảng từ mô tả tới nhãn trường đầu chỉ còn hai khe nhỏ cộng một dòng giữ chỗ — không thành khoảng hẫng giữa tiêu đề và form (kiểm HIG-web 2026-11-16).

**Khe trong form là của khung, không của từng màn.** Mọi màn dùng `AuthCard` nhận cùng khe mà không phải tự khai; một màn quên khai không được làm khe về 0. Cách áp — lớp dùng chung, khe nội dung có tên — là việc thi công.

**Vì sao một khe cho cả trường lẫn nút.** Thứ thuộc về nhau phải gần nhau hơn thứ khác nhóm, nếu không mắt ghép sai. Trong một [`FormField.md`](./FormField.md) nhãn, ô và dòng thông điệp cách nhau bậc `--core-space-gap-xs`; giữa hai trường là `--core-auth-card-form-gap`, lớn hơn — nên thông điệp lỗi (popup dưới ô, [`FormField.md`](./FormField.md)) đọc thành của ô phía trên, không phải lời dẫn của ô phía dưới. Khe này nhỏ hơn khe giữa vùng `--core-auth-card-gap`, nên nút gửi vẫn thuộc form.

**Tên sản phẩm.** **Dạng chữ**, vào qua input `brandName` của `core-auth-page` ([`../Screens/01-dang-nhap.md`](../Screens/01-dang-nhap.md), bảng *Cố ý không có*: không ảnh logo trong mặc định của Core). Tên đứng **phía trên thẻ**, căn giữa, ở mọi bề rộng, không phải heading — để `<h1>` vẫn là tiêu đề duy nhất và nói bước đang ở. `brandName` là `null` thì khối thương hiệu không có trong DOM. Khung không còn panel thương hiệu (bỏ 2026-11-16).

## Trạng thái

| Trạng thái | Xử lý | Áp dụng |
| --- | --- | --- |
| `default` | Nền khung `--core-auth-page-bg` (trung tính, canvas); khối form là thẻ nổi: nền `--core-color-bg-surface`, bo `--core-radius-container`, bóng `--core-elevation-card` ([`Card.md`](./Card.md)). Tên sản phẩm phía trên thẻ: chữ `--core-auth-page-brand-name-text`, cỡ `--core-auth-page-brand-name-font` | Có |
| `hover` | **Không áp dụng.** Khung là bề mặt, không phải control bấm được; hover thuộc về ô nhập, nút và liên kết bên trong | — |
| `focus-visible` | **Không áp dụng cho chính khung** — khung không nhận focus. Nhưng nó **quyết định focus đầu tiên**: khi màn mở, focus đặt vào ô nhập đầu tiên còn trống (trang gọi `focus()` của `FormField`) | — |
| `active` | **Không áp dụng.** Cùng lý do với `hover` | — |
| `disabled` | **Không áp dụng cho chính khung.** Không có ca nào cả màn xác thực bị vô hiệu hoá mà vẫn hiển thị; ca gần nhất là `loading` | — |
| `loading` | Nút gửi chính chuyển sang `loading`; mọi ô nhập `disabled` và **giữ giá trị đã gõ**; `aria-busy="true"` trên `<form>`. Khung **không** đổi kích thước, không hiện lớp phủ. Ba dấu hiệu này do **trang gọi** đặt lên nội dung chiếu: khung không có input `loading` và không chạm tới form hay nút. Gửi hỏng thì focus trở lại chỗ cũ — mục *Accessibility* | Có |
| `error` | Khu lỗi là một [`Alert`](./Alert.md) tone `danger` đặt **trên** trường đầu tiên, chữ **"Lỗi"** chỉ cho trình đọc màn hình (không hàng tiêu đề thấy được; người thấy nhận ra lỗi qua icon, nền và chính câu lỗi), nằm trong vùng đọc-lên `[coreLiveRegion]` mức `assertive` nên được đọc ngay khi xuất hiện. Lỗi từng trường vẫn hiện dưới trường theo [`FormField.md`](./FormField.md) — hai chỗ này không thay nhau. Khoá `fieldErrors` **không khớp ô nào** cũng vào khu lỗi này, không thành `Toast`. Khu lỗi **giữ ngắt dòng** của chuỗi — mỗi mã một dòng ([`../../quy-uoc/fe-ui-conventions.md`](../../quy-uoc/fe-ui-conventions.md) §6.2) — nhưng chỉ **hiện một dòng**, cắt bằng dấu ba chấm; các dòng còn lại nằm trong DOM cho trình đọc màn hình (người dùng chốt 2026-11-16). `errorMessage` là `null` thì `core-alert` không tồn tại trong DOM, nhưng khu lỗi có **chỗ giữ sẵn cố định** bằng chiều cao **một dòng** của `Alert` (khe gọn, không thành khoảng trống thừa — người dùng chốt 2026-11-16) để khối form không dịch khi lỗi xuất hiện; lỗi dài hơn thì cắt bằng dấu ba chấm, chuỗi đầy đủ vẫn nằm trong vùng đọc-lên và mô tả cho trình đọc màn hình; vùng đọc-lên vẫn nằm trong cây accessibility | Có |
| `empty` | **Không áp dụng.** `AuthCard` luôn có tiêu đề và ít nhất một hành động; một khung xác thực rỗng là lỗi định tuyến, không phải một trạng thái để thiết kế | — |

**Vì sao lỗi xác thực hiện ở khu lỗi chung chứ không dưới ô mật khẩu:** máy chủ trả "tên đăng nhập hoặc mật khẩu không đúng" — cố ý không nói sai cái nào, vì nói ra là để lộ tài khoản nào tồn tại. Gắn thông báo đó dưới ô mật khẩu là ngầm khẳng định tên đăng nhập đã đúng, tức là phá đúng thứ mà câu chữ đang cố giữ.

**Vì sao khu lỗi mang tiêu đề "Lỗi".** `Alert` phải nói tone bằng chữ, không chỉ bằng màu và icon; câu lỗi sai thông tin đăng nhập ([`../Screens/01-dang-nhap.md`](../Screens/01-dang-nhap.md) mục *Câu chữ*) tự rõ nghĩa nhưng không tự nói rằng đó là lỗi với người không thấy màu.

## Token dùng

| Nhóm | Token |
| --- | --- |
| Khối form | `--core-auth-card-width`, `--core-auth-card-gap`, `--core-auth-card-head-gap`, `--core-auth-card-form-gap`, `--core-auth-card-title-font`, `--core-auth-card-title-text`, `--core-auth-card-description-font`, `--core-auth-card-description-text` |
| Khung | `--core-auth-page-bg`, `--core-auth-page-panel-padding-block`, `--core-auth-page-panel-padding-inline`, `--core-auth-page-panel-gap` |
| Tên sản phẩm | `--core-auth-page-brand-gap` (khe tới thẻ), `--core-auth-page-brand-name-font`, `--core-auth-page-brand-name-text` |

Token tầng component đọc kèm mặc định ở `_token.scss` của hai thành phần ([`../DESIGN.md`](../DESIGN.md) §6.5): `--core-auth-page-bg` (`--core-color-bg-canvas`), `--core-auth-page-brand-name-text` (`--core-color-text-strong`), `--core-auth-card-width` (`--core-size-dialog-sm`); token chưa nêu mặc định giữ giá trị của mã hôm nay. Tên sản phẩm đạt cặp `text-strong` / `bg-canvas`. Token gỡ cùng panel: `--core-auth-page-brand-bg`, `--core-auth-page-brand-text`, `--core-auth-page-brand-padding`, `--core-auth-page-brand-line-font`, `--core-auth-page-brand-line-text`, `--core-auth-page-brand-line-gap`, `--core-auth-page-brand-width`.

## Responsive

**Khung là một cột cao tối thiểu `100dvh`**: `main` chiếm phần chiều cao còn lại và **căn giữa dọc lẫn ngang** khối thương hiệu cùng khối form (tên sản phẩm phía trên thẻ), rồi [`Footer.md`](./Footer.md) biến thể `auth` ở đáy khung. Cột có chiều cao *tối thiểu* nên khi nội dung cao hơn khung nhìn thì `main` cao theo nội dung — đầu khối không bị đẩy ra khỏi mép trên.

- **Đủ chỗ** — khung nhìn cao hơn nội dung: `Footer` sát đáy khung nhìn, không có thanh cuộn.
- **Thiếu chỗ** — khung nhìn thấp hơn nội dung, ví dụ điện thoại nằm ngang: cột cao theo nội dung, `Footer` xếp ngay dưới khối form, cách nó đúng `--core-auth-page-panel-gap`, và trang cuộn.

**Ngưỡng cuộn không phải một con số px cố định.** Trang cuộn khi và chỉ khi chiều cao khung nhìn nhỏ hơn tổng: đệm dọc trên của khung + tên sản phẩm (nếu hiện) + khe tới thẻ + khối form + `--core-auth-page-panel-gap` + `Footer` + đệm dọc dưới. Chiều cao khối form đổi theo màn (ba hay bốn trường), theo khu lỗi và dòng lỗi đang hiện, theo độ dài câu chữ của ngôn ngữ; một ngưỡng px cố định thì hoặc bắt cuộn khi còn đủ chỗ, hoặc để nội dung tràn khi đã hết chỗ.

| Ngưỡng | Hành vi |
| --- | --- |
| Mọi bề rộng | Một cột. Tên sản phẩm (nếu có `brandName`) căn giữa phía trên thẻ; thẻ căn giữa **ngang và dọc**, bề rộng `--core-auth-card-width` hoặc hẹp hơn nếu khung hẹp hơn; không có điểm ngắt riêng |

Bố cục không đổi theo khung nhìn hay vùng chứa — không còn điểm ngắt hai cột (bỏ cùng panel, 2026-11-16; *Cần chốt* 3 hết đối tượng).

**Bỏ panel thương hiệu.** Panel xanh nửa trái chỉ mang tên sản phẩm nên trống; bỏ, tên chuyển lên phía trên thẻ. `[coreAuthBrand]` còn lại làm dòng chữ thêm dưới tên (Core không chiếu gì); không đặt control bấm được hay thông tin cần cho việc xác thực vào đó. Bản quyền và phiên bản ở `Footer`.

🛑 **Cột dùng chiều cao *tối thiểu*, không dùng chiều cao cố định.** Cột cố định `100dvh` mà căn giữa thì ở khung nhìn thấp, phần đầu khối form bị đẩy lên quá mép trên và không cuộn tới được.

🛑 **`Footer` không dùng `position: fixed`.** Nó thuộc luồng cuộn; dính cứng vào đáy thì ở khung nhìn thấp nó đè lên nút chính.

🛑 **Dùng `100dvh`, không dùng `100vh`.** Trên trình duyệt di động, `100vh` tính theo chiều cao khi thanh địa chỉ **đã ẩn**, nên khi thanh địa chỉ còn hiện thì khung bị đẩy quá đáy và trang sinh ra một đoạn cuộn thừa không chứa nội dung nào.

## Accessibility

| Khoản | Yêu cầu |
| --- | --- |
| Landmark | `<main>` do `core-auth-page` vẽ, chứa tên sản phẩm và khối form. `Footer` đứng **ngoài** `<main>` để giữ vai trò `contentinfo` ([`Footer.md`](./Footer.md) §Accessibility). Tên sản phẩm là `<p>` đứng trong `<main>`, trước thẻ |
| Tiêu đề | `<h1>` duy nhất của trang, nằm trong khối form, nói rõ bước đang ở, ví dụ "Đăng nhập". Tên sản phẩm là `<p>`, **không** phải heading; tên là dữ liệu từ seam `CORE_BRANDING`, không đi qua khoá dịch |
| Form | `<form>` thật với `submit` — `Enter` trong ô nhập phải gửi được form |
| Khu lỗi | Đọc lên ngay khi xuất hiện, không cần chuyển focus; đứng **trước** các trường trong DOM. `Alert` không tự đặt `role` ([`Alert.md`](./Alert.md) §Accessibility): khối lỗi nằm trong vùng `[coreLiveRegion]` mức `assertive` (`role="alert"`) có sẵn từ lúc khối form dựng, và `core-alert` chỉ được chèn vào đó khi có lỗi. Phép thử: sau một lỗi máy chủ, `main` có một phần tử `role="alert"` hiện và mang chữ của lỗi |
| Focus ban đầu | Vào ô nhập đầu tiên còn trống; không vào nút gửi — người dùng sẽ gõ vào hư không. Ô vừa nhận focus này mà người dùng rời đi khi chưa sửa gì thì **không** báo lỗi — [`FormField.md`](./FormField.md), mục *Danh sách hành vi của bản cũ*, hàng 2 |
| Focus sau khi gửi hỏng | Form mở khoá sau một lần gửi hỏng — khu lỗi hiện, hoặc lỗi về ô — thì focus **trở về đúng phần tử đang giữ focus ngay trước lúc gửi**: ô người dùng vừa bấm `Enter`, hoặc nút gửi chính nếu họ bấm nút. Phần tử đó không còn trong DOM hay không nhận focus được nữa → ô đầu tiên đang báo lỗi; không ô nào báo lỗi → ô đầu tiên của form. Không bao giờ để focus nằm lại ở `<body>`: khoá form lúc gửi làm phần tử đang focus mất focus, và trả lại là việc của trang ngay sau khi mở khoá |
| Tóm tắt lỗi | **Không có** khối tóm tắt lỗi đầu form, kể cả khi từ hai ô lỗi trở lên — ngoại lệ khai ở [`FormField.md`](./FormField.md) §Accessibility, dòng *Lỗi*. Gửi khi còn ô sai thì focus về ô sai đầu tiên |
| Bàn phím | Thứ tự Tab theo thứ tự đọc: ô nhập theo thứ tự trên màn → nút hiện/ẩn mật khẩu (ngay sau ô mật khẩu) → nút gửi chính → liên kết phụ → liên kết của `Footer` (nếu có). Khối thương hiệu không có phần tử nhận focus; nội dung chiếu vào `[coreAuthBrand]` không được đặt control bấm được. Chỗ đổi ngôn ngữ chờ thiết kế — khi có, đặt **cuối** thứ tự Tab vì nó là công cụ chứ không phải một bước của luồng |
| Vòng focus | Do từng control bên trong vẽ theo [`../DESIGN.md`](../DESIGN.md) §2 (`--core-focus-ring-*`); khung không vẽ vòng focus nào |
| Chuyển động | Khung không có chuyển động nào; không `animation` hay `transition` trên khung |
| Chữ | Chữ của khung đi qua tầng i18n ([`../../RULES.md`](../../RULES.md) §7 F8): tiêu đề khu lỗi qua khoá `chung.thongBao.loi` ("Lỗi"). Đặc biệt quan trọng ở đây vì người dùng có thể chưa đổi được ngôn ngữ trước khi đăng nhập |

## API dự kiến

Bảng checklist — [`../../wiki-core/fe/05-component-library.md`](../../wiki-core/fe/05-component-library.md) §6.1, luật F70:

| # | Mục | Có / không áp dụng | Tên input, output, slot, khoá dịch, token hoặc lý do |
| --- | --- | --- | --- |
| 1 | Bốn quy ước | Có | `input()` dạng hàm; `input.required` chỉ cho `title`; tên trung tính nghiệp vụ; không `inject` gì |
| 2 | Điểm mở rộng | Có | Nội dung mặc định, `[coreAuthBrand]`, `[coreAuthFooter]` |
| 3 | `ControlValueAccessor` | Không áp dụng | Khung và khối form, không phải control form |
| 4 | `input()`, `model()`, `output()` | Có | Chỉ `input()`; không `model()`, không `output()` — trang xác thực gọi API rồi truyền `errorMessage`, `brandName` xuống |
| 5 | Chuỗi qua khoá dịch | Có | `chung.thongBao.loi`; mọi chữ khác thuộc trang chiếu vào |
| 6 | Token tầng component | Có | Bảng *Token dùng*: `--core-auth-card-*`, `--core-auth-page-*` kèm token ngữ nghĩa làm mặc định |
| 7 | Harness | Không áp dụng | Bề mặt trình bày, spec không khai harness; không `*.harness.ts` dưới `auth-card/`, `auth-page/` (đọc mã 2026-11-13); lưới giao diện đo DOM |
| 8 | API công khai ổn định | Có | Đổi tên hay kiểu một input, khe chiếu, hay khoá dịch là thay đổi phá vỡ: mục *Dự án phải làm gì* trong `CHANGELOG.md` ([`../../quy-uoc/repo-artifact.md`](../../quy-uoc/repo-artifact.md) §15.2) |

Bảng chi tiết:

`core-auth-page` — khung:

| Tên | Chiều | Kiểu | Mặc định | Ghi chú |
| --- | --- | --- | --- | --- |
| `brandName` | input | `string \| null` | `null` | Tên sản phẩm. Trang đọc seam `CORE_BRANDING` rồi truyền xuống — component dumb không tự inject token (luật F11, [`../../RULES-FE.md`](../../RULES-FE.md)). `null` thì không có khối thương hiệu trong DOM |
| Nội dung mặc định | content projection | `core-auth-card` | — | Khối form; `core-auth-page` đặt nó trong `<main>` |
| `[coreAuthBrand]` | content projection | chữ | — | Dòng chữ thêm dưới tên sản phẩm do dự án hạ nguồn chiếu vào. Core không chiếu gì. Chỉ hiện khi có `brandName`; không chứa control bấm được |
| `[coreAuthFooter]` | content projection | `core-footer` biến thể `auth` | — | Đặt **ngoài** `<main>`, ở đáy cột form |

`core-auth-card` — khối form:

| Tên | Chiều | Kiểu | Mặc định | Ghi chú |
| --- | --- | --- | --- | --- |
| `title` | input | `string` | — | Bắt buộc. Nội dung của `<h1>` |
| `description` | input | `string \| null` | `null` | Một câu dưới tiêu đề. `null` thì không có trong DOM |
| `errorMessage` | input | `string \| null` | `null` | Chuỗi đã dịch. `null` thì khu lỗi không tồn tại trong DOM, không chỉ là ẩn |
| Nội dung mặc định | content projection | `<form>`, liên kết phụ | — | Form, nút gửi chính và liên kết phụ vào qua khe này, không qua input — một màn xác thực có quá nhiều hình dạng để mô tả bằng dữ liệu |
| `showLanguageSwitcher` · `languages` · `currentLanguage` · `pendingLanguage` · `languageChangeRequested` | — | — | — | **Chờ thiết kế** — năm mục này gắn với `LanguageSwitcher` đã rút ([`../COMPONENTS.md`](../COMPONENTS.md) §8 bước 1); chưa chốt hình dạng, người dựng không thêm |

Cả hai là component **dumb** ([`../COMPONENTS.md`](../COMPONENTS.md) §5): không gọi API đăng nhập, không đọc token, không điều hướng, không `inject` gì; trang xác thực ở tầng nền tảng làm những việc đó rồi truyền `errorMessage`, `brandName` xuống. Không có input `loading`: form và nút là nội dung chiếu của trang, khung không chạm tới được; trang tự đặt ba dấu hiệu của §Trạng thái `loading` lên form và nút của nó.

**Khoá i18n.** `chung.thongBao.loi` — "Lỗi" — tiêu đề khu lỗi. Mọi chữ khác của màn xác thực thuộc trang chiếu vào: [`../Screens/01-dang-nhap.md`](../Screens/01-dang-nhap.md).

## Hành vi giữ

[ADR-0131](../../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) quyết định 17. Phân loại: **giữ** · **nơi dùng tự lo** · **bỏ có chủ đích**. Mục *bỏ có chủ đích* ở đây thuộc giao diện và đã được người dùng duyệt theo dòng nhật ký 2026-11-10 ([`../../adr/nhat-ky-quyet-dinh.md`](../../adr/nhat-ky-quyet-dinh.md)), nên không mang tiền tố chờ duyệt.

Tệp ca ghim — khoá `T<n>` dùng ở cột cuối, đường dẫn tính từ `src/FE/`:

| Khoá | Tệp |
| --- | --- |
| T1 | `src/app/shared/components/auth-card/auth-card.component.spec.ts` |
| T2 | `src/app/shared/components/auth-card/auth-card.component.khe-form.spec.ts` |
| T3 | `src/app/shared/components/auth-page/auth-page.component.spec.ts` |
| T4 | `src/app/platform/xac-thuc/pages/dang-nhap/dang-nhap.page.spec.ts` |
| T5 | `src/app/platform/xac-thuc/pages/doi-mat-khau-bat-buoc/doi-mat-khau-bat-buoc.page.spec.ts` |
| T6 | `e2e/man/01-dang-nhap.spec.ts` |
| T7 | `e2e/man/01-doi-mat-khau-bat-buoc.spec.ts` |

| # | Hành vi | Phân loại | Ca đang ghim |
| --- | --- | --- | --- |
| 1 | Màn xác thực chạy ngoài khung ứng dụng — không thanh điều hướng, không thanh trên | **Giữ** | T6, T7 ca khói «trang … tải được, đúng một h1» (trang tải mà không dựng khung ứng dụng) |
| 2 | Đúng một `<h1>`, trong `<main>` | **Giữ** | T6 «trang đăng nhập tải được, có đúng một h1» · T7 «… vào được, đúng một h1» · lưới A1 |
| 3 | `errorMessage = null` → không có khu lỗi trong DOM | **Giữ** — "không có khu lỗi" nay là không có `core-alert`; vùng đọc-lên rỗng ở lại | T1 «errorMessage = null → không có khu lỗi» (ca đổi sang hỏi `core-alert`) |
| 4 | Khu lỗi `role="alert"`, đứng **trước** form trong DOM, giữ ngắt dòng | **Giữ**; phần tử đổi từ `NoticeBanner` sang `Alert` trong vùng `[coreLiveRegion]` — `role="alert"` chuyển từ phần tử banner sang vùng đọc-lên | T1 «câu nhiều dòng → khu lỗi role=alert giữ ngắt dòng (white-space: pre-line)» · «khu lỗi là NoticeBanner vai danger có tiêu đề tiền tố "Lỗi", đứng TRƯỚC form trong DOM» (cách tìm phần tử đổi theo DOM của `Alert`; ca đầu hỏi `role="alert"` ở vùng đọc-lên) · T6 trạng thái *lỗi đăng nhập* chờ `main [role="alert"]` |
| 5 | Tên sản phẩm lấy từ `CORE_BRANDING`, đứng **trước** `<h1>` trong DOM | **Giữ**; chỗ nhận `brandName` ở `core-auth-page`, tên nằm phía trên thẻ | T1 «vùng thương hiệu: tên từ CORE_BRANDING đứng TRƯỚC <h1>» (ca đổi sang đứng ở `core-auth-page`) |
| 6 | `aria-busy` nằm trên `<form>` của trang, không nằm trên khung | **Giữ** | T1 «aria-busy KHÔNG nằm trên khung — nó thuộc <form> của trang» · T5 «đang gửi → aria-busy="true" nằm trên <form>, không trên div.auth-card» · T6 trạng thái *đang tải (đang gửi)* chờ `main form[aria-busy="true"]` |
| 7 | Đang gửi: mọi ô `disabled`, **giữ giá trị đã gõ**; nút gửi chính quay | **Nơi dùng tự lo** (trang đặt) | T5 «đang gửi → ba ô và nút hiện/ẩn disabled, giữ giá trị; API lỗi → mở lại» · `src/app/platform/xac-thuc/pages/dang-nhap/dang-nhap.giu-hanh-vi-icon.spec.ts` khối «nút gửi đang tải» |
| 8 | Gửi hỏng mà màn ở lại → focus về phần tử đang giữ focus trước lúc gửi; không có thì ô lỗi đầu, rồi ô đầu form; không bao giờ ở `<body>` | **Nơi dùng tự lo** (trang gọi `shared/forms/tra-focus-sau-khi-mo-form`) | T4 khối «focus sau khi gửi hỏng» · T5 khối «focus sau khi gửi hỏng» · T6 «lỗi máy chủ khi Enter ở ô mật khẩu … ô tên đăng nhập → focus về đúng ô đó, không ở body» |
| 9 | Không có khối tóm tắt lỗi đầu form; gửi khi còn ô sai thì focus về ô sai đầu tiên, không gọi API | **Nơi dùng tự lo** | T5 «gửi khi ô mật khẩu mới trống → focus về ô sai ĐẦU TIÊN … không gọi API» · «gửi rỗng cả ba ô → focus về ô mật khẩu hiện tại» · lưới A12 |
| 10 | Cột cao tối thiểu `100dvh`: đủ chỗ thì `Footer` sát đáy và không thanh cuộn; thiếu chỗ thì `Footer` ngay sau khối form, trang cuộn, không bị cắt | **Giữ** | T3 «đủ chỗ (1280×900): cột đúng bằng khung nhìn, Footer sát đáy, không thanh cuộn» · «thiếu chỗ (1280×300): cột cao theo nội dung, Footer ngay sau khung, trang cuộn, không bị cắt» · lưới A3 |
| 11 | Khối form căn giữa dọc và ngang, ở mọi bề rộng | **Đổi** 2026-11-16: trước đó căn từ trên (2026-11-13) — *Lịch sử quyết định*. Hết lý do dịch khi lỗi hiện (khu lỗi có chỗ giữ sẵn); cột cao tối thiểu nên không đẩy đầu khối ra khỏi mép trên | T3 ca «căn dọc của main» (đo giữa dọc ở hai bề rộng); lưới A9 đo hình thức khối form ở hai bề rộng, không đo căn dọc |
| 12 | Hai khe riêng trong form: giữa hai trường và trường cuối → nút chính khác nhau | **Bỏ có chủ đích** — một khe `--core-auth-card-form-gap`; khe vẫn là của khung; **không còn đo từ dòng lỗi** (2026-11-12): thông điệp lỗi của ô nay là popup trong khung ô (FormField) nên không nằm trong luồng — khe tính từ mép dưới khung ô hay dòng hướng dẫn (phần tử cuối còn trong luồng của trường trên) | T2 bốn ca — số đo đổi theo spec này; phép «đo từ mép dưới dòng lỗi/gợi ý tới nhãn trường dưới» đổi thành «từ mép dưới phần tử cuối còn trong luồng»; lưới A6a |
| 13 | Khe tiêu đề → mô tả là khe riêng nhỏ hơn khe giữa vùng | **Giữ** — `--core-auth-card-head-gap` nhỏ hơn `--core-auth-card-gap` | T1 «khe tiêu đề → mô tả = --sp-3 (6px), không phải 18px» (số đo đổi theo token mới) · lưới A6c |
| 14 | Khung xác thực không có nút đổi theme; theme đã lưu vẫn áp trước khi vẽ | **Giữ** | Chưa có ca riêng cho khung |

## Ngoại lệ so với nguồn hình thức

Không có. HIG không có trang cho màn đăng nhập; chuẩn đo là các hàng của bảng dịch mà control bên trong mang ([`../DESIGN.md`](../DESIGN.md) §1.2): cỡ control hai bậc, nút gửi chính cùng cỡ trường (hàng 2, 40), nhãn ngoài ô (hàng 46), ô mật khẩu che chữ (hàng 47), một nút chính (hàng 39). Khối form là thẻ nổi theo [`../DESIGN.md`](../DESIGN.md) §5.1.

- **Đã có hàng của bảng dịch, không lặp:** chỗ giữ sẵn cố định của khu lỗi — bố cục không dịch khi lỗi hiện (hàng 22, LW7); khung không có nút đổi theme, theme đã lưu vẫn áp (hàng 15, LW5).

## Ổn định bố cục, hiệu năng

`loading` không đổi kích thước khung, khối form hay vị trí nút (mục *Trạng thái*); bề rộng khối form cố định giữa các bước. Khu lỗi có chỗ giữ sẵn nên khối form không dịch khi lỗi xuất hiện, dù căn giữa dọc (lỗi dài hơn thì cắt bằng dấu ba chấm); `Footer` `auth` thuộc luồng cuộn, không `position: fixed`. Tuân luật CSS của [ADR-0146](../../adr/0146-ngan-sach-hieu-nang-fe-co-trang-toi-da-100-dom-luoi-3000-do-cpu-4x-tren-may-dev-cam-backdrop-filter-bong-hai-lop.md): không `backdrop-filter`, bóng ≤ 2 lớp, khung không có chuyển động. Ngân sách DOM: không áp dụng — không danh sách.

## Do / Don't

- ✅ Chạy hoàn toàn ngoài khung ứng dụng — không thanh điều hướng, không thanh trên.
- ✅ Dùng `<form>` thật để `Enter` gửi được.
- ✅ Đặt focus ban đầu vào ô nhập đầu tiên còn trống.
- ✅ Giữ bề rộng khối form cố định giữa các bước xác thực. Dùng `100dvh` làm chiều cao **tối thiểu** của cột.
- ✅ Để `Footer` ngoài `<main>`.
- ❌ Không hiện thanh điều hướng rỗng hay menu mặc định khi chưa đăng nhập.
- ❌ Không gắn lỗi "sai tài khoản hoặc mật khẩu" vào riêng ô mật khẩu.
- ❌ Không đặt chiều cao *cố định* cho cột để căn giữa — thiếu chỗ thì đầu khối bị đẩy ra khỏi mép trên và không cuộn tới được.
- ❌ Không đặt control bấm được vào `[coreAuthBrand]`, không chiếu thông tin cần cho việc đăng nhập vào đó.
- ❌ Không để `Footer` nằm ngoài khung nhìn khi còn đủ chỗ, và không ghim nó bằng `position: fixed`.

## Cần chốt

| # | Câu hỏi | Ai trả lời được |
| --- | --- | --- |
| 1 | Chỗ đổi ngôn ngữ trong khung xác thực: spec `LanguageSwitcher` đã rút, bản xem trước đã duyệt không có component đổi ngôn ngữ, và v1 chỉ có một ngôn ngữ nên không màn nào ép phải có. Khi một bản cài có từ hai ngôn ngữ thì chưa có chỗ nào cho người chưa đăng nhập đổi | `design-expert`, khi có nhu cầu thật |
| 2 | **Đã chốt 2026-11-16 (người dùng):** bỏ panel thương hiệu xanh nửa trái; tên sản phẩm lên phía trên thẻ | Đã trả lời |
| 3 | **Hết đối tượng 2026-11-16:** khung không còn hai cột nên không còn ngưỡng `$bp-md` ở đây | Đã trả lời |
| 4 | **Hết đối tượng 2026-11-16:** hai token của dòng thương hiệu dưới `$bp-md` (`--core-auth-page-brand-line-gap`, `--core-auth-page-brand-width`) gỡ cùng panel và dòng đó — mục *Token dùng* | Đã trả lời |
| 5 | **Đã chốt (người dùng 2026-11-13, đổi 2026-11-16):** khối form là thẻ nổi theo [`Card.md`](./Card.md); căn **giữa dọc và ngang** (2026-11-16, thay *căn từ trên*) | Đã trả lời |
| 6 | **Đã chốt (người dùng 2026-11-13):** chỗ giữ sẵn cố định; lỗi dài hơn cắt bằng "…" và đưa mô tả đầy đủ cho trình đọc màn hình | Đã trả lời |

## Lịch sử quyết định

| Quyết định | Nội dung |
| --- | --- |
| Xét theo Fiori (2026-11-11, Q8 của ADR-0141, người dùng duyệt) | Khung đăng nhập giữ template NXT — panel thương hiệu, nội dung từ `CORE_BRANDING` và khe `[coreAuthBrand]` — không đổi bố cục. Vì sao: Fiori không có chuẩn trang đăng nhập, nên NXT đứng theo thứ bậc; control bên trong đổi hình theo spec của chính chúng. Bảng *Độ lệch so với NXT* đổi tên thành *Ngoại lệ so với NXT*, thêm bảng *Ngoại lệ so với Fiori* — [`../CLAUDE.md`](../CLAUDE.md) §6 |
| 2026-11-12 | Khe trong form đo từ dòng lỗi dưới ô → đo từ phần tử cuối còn trong luồng (khung ô, dòng hướng dẫn); câu lỗi bọc `pre-line` ở khối form thay vì sửa `Alert` sinh | Thông điệp lỗi của ô thành popup (FormField); tệp sinh không sửa tay. Phiên chính chốt theo uỷ quyền 2026-11-12 |
| Mốc nguồn (2026-11-13, [ADR-0143](../../adr/0143-nguon-hinh-thuc-ios-don-gian-tu-dung-tren-token-va-cdk-bo-fiori-nxt-ha-co-tep-sinh-go-cong-cu-chep-mat-do-gon-menu-thu-hep.md)) | Dòng *Nguồn gốc*, *Mốc Fiori*, hai bảng *Ngoại lệ so với Fiori/NXT* → dòng *Mốc nguồn* (tự dựng), bảng *Ngoại lệ so với nguồn hình thức* (không có). Template đăng nhập của NXT hết là nguồn; bố cục khung giữ, hình khối khối form chờ *Cần chốt* 5 |
| Một thẻ căn giữa thay chia đôi (2026-11-16, người dùng chốt) | Panel thương hiệu xanh nửa trái cộng cột form, khối form căn từ trên → **một thẻ** căn giữa dọc và ngang trên nền trung tính, tên sản phẩm phía trên thẻ, khu lỗi giữ chỗ một dòng. Vì sao: màn trống xấu — ở 1440×900 nửa trái chỉ có một dòng chữ nhỏ, thẻ dính mép trên-phải, khe giữ chỗ lỗi hai dòng thành lỗ trống ~50px dưới tiêu đề. Bỏ theo: panel, dòng thương hiệu dưới `$bp-md`, điểm ngắt hai cột, bảy token của chúng (mục *Token dùng*) |
| Khối form (2026-11-13, người dùng chốt) | Khối phẳng, căn giữa dọc dưới `$bp-xs`; nút gửi chính cỡ `lg` → thẻ nổi, căn từ trên mọi chiều cao, khu lỗi có chỗ giữ sẵn; nút gửi chính cỡ `md`. Vì sao: [`../DESIGN.md`](../DESIGN.md) §5.1, §9.1; control chỉ hai cỡ |
| Mốc nguồn HIG, khe khu lỗi (2026-11-17) | Dòng *Mốc nguồn* "tự dựng" → HIG không có trang tương ứng, suy diễn từ `layout`, `text-fields`, `buttons`; bảng ngoại lệ đo theo bảng dịch. Khu lỗi mang khe vùng `--core-auth-card-gap` ở hai phía → khe trong form `--core-auth-card-form-gap`; chỗ giữ một dòng giữ nguyên. Vì sao: ADR-0153 quyết định 11, 12; kiểm HIG-web 2026-11-16 thấy khoảng tiêu đề → trường đầu hẫng. Khe: mặc định theo đề xuất, người dùng chưa duyệt riêng |
