---
kind: quyet-dinh
scope: du-an
verified: chua-doi-chieu
---

# ADR-0172 — Nhánh dự án `projects/trung-tam-day-them/dev`: từ 600px, `core-page-header` cấp 1 trong khung đưa hàng chính của nó lên thẻ của thanh đầu bằng cách dời đúng một view giữa chỗ neo tại chỗ và chỗ neo của `core-topbar`, do `CoreShellState` điều phối; đường dẫn ở lại vùng nội dung, thẻ một chiều cao ở mọi màn; API của `core-page-header` giữ, màn không sửa; dưới 600px, ngoài khung và cấp 2 vẽ tại chỗ như hôm nay

> **Trạng thái:** Đã chấp nhận (2026-11-23) · Bổ sung bởi [ADR-0176](0176-nhanh-du-an-manager-green-mot-module-nong-nghiep-go-trung-tam-sau-khi-commit-db-dev-rieng-mau-xanh-la-qua-bang-token-sau-pha.md) (2026-11-28)
>
> **Sửa tại chỗ cùng ngày, trước dòng mã đầu tiên theo ADR này:** người dùng trả lời ba câu của bản đầu — đường dẫn ở lại vùng nội dung, thẻ giữ một chiều cao ở mọi màn; dưới 600px đầu trang ở vùng nội dung như hôm nay; thay đổi chỉ trên nhánh dự án. Cả ba theo đề xuất của bản đầu. Quyết định 1, 2, 3, 4, 6, 7 và các mục kéo theo sửa theo; mục *Câu chờ người dùng* của bản đầu gỡ.

## Bối cảnh

### Người dùng chốt ngày 2026-11-23

Người dùng duyệt bản xem trước chụp từ màn thật:

- Phần thanh đầu nằm bên phải cột thanh bên thành một thẻ.
- Trái thẻ mang tiêu đề, mô tả và nút hành động của trang. Hôm nay chúng do `core-page-header` vẽ ở đầu vùng nội dung của từng màn.
- Phải thẻ mang nút giao diện và icon tài khoản.
- Vùng nội dung không còn hàng tiêu đề riêng.
- Áp cho mọi màn trong khung, màn Core lẫn màn module.

Cùng ngày, người dùng trả lời ba câu của bản đầu ADR này:

| Câu | Người dùng chốt |
| --- | --- |
| Đường dẫn phía trên tiêu đề ở màn chi tiết đi đâu | Ở lại đầu vùng nội dung. Hàng chính — nút quay lại, tiêu đề, thẻ trạng thái, mô tả, hành động — lên thẻ. Thẻ giữ một chiều cao ở mọi màn |
| Dưới 600px, đầu trang đi đâu | Về vùng nội dung như hôm nay; từ 600px trở lên hàng chính mới lên thẻ |
| Thay đổi có gộp `main` không | Không: chỉ trên nhánh dự án, như ADR-0167 |

Hình — kích thước thẻ, tiêu đề dài — do `design-expert` ghi ở `docs/Design/`, cùng lượt. ADR này chỉ quyết **cơ chế** đưa nội dung đầu trang của từng màn lên thanh đầu.

### Cái gì đổi so với lập luận cũ

Người dùng chốt ngày 2026-10-08, rồi giữ ngày 2026-11-11 khi gỡ `placement`: thanh đầu không mang tiêu đề trang. Lý lẽ ghi ở spec `Topbar` đã rút: một dòng tiêu đề trên thanh đầu chỉ **lặp lại** `<h1>` của `PageHeader`. Bố cục mới không lặp — tiêu đề **dời** lên thanh đầu, vùng nội dung không còn nó. Lý lẽ đó không áp cho bố cục mới. Trên `main`, quyết định cũ giữ.

### Đọc hiện trạng ngày 2026-11-23

| Đo gì | Kết quả |
| --- | --- |
| Đầu trang luôn vẽ tại chỗ | `src/FE/src/app/shared/components/page-header/src/page-header.ts`, chuỗi `<div class="core-page-header__body">` — gốc thân, ngay trong khuôn của component |
| Thanh đầu chỉ có khe do nơi dựng khung đổ vào | `src/FE/src/app/shared/components/app-shell/topbar.component.html`, chuỗi `<div class="core-topbar__center"><ng-content select="[coreTopbarCenter]" /></div>`; chú thích `topbar.component.ts`, chuỗi `Không mang tiêu đề trang.` |
| Trạng thái khung chưa giữ gì về đầu trang | `grep -c "TemplateRef\|ViewContainerRef\|ViewRef" src/FE/src/app/shared/components/app-shell/shell-state.ts` in `0` |
| Thành phần của khung tìm `CoreShellState` bằng DI | `topbar.component.ts`, `sidenav.component.ts`, `brand.component.ts`, chuỗi `inject(CoreShellState, { optional: true })`. `coreShellStateOf` (tìm theo DOM) được xuất nhưng không nơi nào trong mã gọi |
| Thanh đầu cao cố định, khung dựa vào chiều cao đó | `src/FE/src/app/shared/components/app-shell/_token.scss`, chuỗi `$topbar-height: var(--core-layout-header-height);`; `app-shell.component.scss`, chuỗi `inset-block-start: tp.$topbar-height;` |
| Màn có nội dung chiếu vào đầu trang mang injector của màn | Ví dụ `src/FE/src/app/platform/quan-tri/vai-tro/pages/chi-tiet/chi-tiet-vai-tro.page.html`, chuỗi `routerLink=".."` trong `[corePageBack]`. Đếm: `grep -rl -e corePageActions -e corePageBack -e corePageMeta src/FE/src/app --include=*.html --exclude-dir=trung-bay` |
| Số màn dùng `core-page-header` | `grep -rl "<core-page-header" src/FE/src/app --include=*.html --exclude-dir=trung-bay` |
| Không spec unit nào dựng khung cùng đầu trang | `grep -ln "core-page-header\|PageHeaderHarness" $(grep -rl "CoreAppShell\|ShellComponent\|core-app-shell" src/FE/src/app --include=*.spec.ts)` không in dòng nào |
| e2e dò nội dung đầu trang qua phần tử chủ | `grep -rn "core-page-header" src/FE/e2e --include=*.ts`; ví dụ `src/FE/e2e/man/ca-khoi-danh-sach.ts`, chuỗi `page.locator('core-page-header button, core-page-header a')` trong một ca đếm `0` |
| Harness gắn vào phần tử chủ | `src/FE/src/app/shared/components/page-header/page-header.harness.ts`, chuỗi `static hostSelector = 'core-page-header';`. `getBreadcrumb()` chỉ được gọi ở `page-header.spec.ts`: `grep -rn "getBreadcrumb" src/FE/src --include=*.ts` |
| Hàng chính đã có gốc riêng, tách khỏi đường dẫn và khe mặc định | `page-header.ts`, chuỗi `<div class="core-page-header__row">`; đường dẫn đứng trước nó, chuỗi `<core-breadcrumb [items]="breadcrumb()"`; khe mặc định sau nó, chuỗi `<ng-content />` |

## Quyết định

1. **Người dùng chốt bố cục ở *Bối cảnh*, và chốt thay đổi Core của nó ở lại nhánh, không gộp `main`**, cùng tinh thần quyết định 10 của [ADR-0167](0167-module-trung-tam-mot-khoa-ba-cach-viet-schema-trung-tam-bang-class-giu-ten-khoa-quyen-trong-migration-dau-fe-goi-http-go-module-vi-du-chua-cho-ngan-hang.md) và quyết định 1 của [ADR-0170](0170-nhanh-du-an-thay-navy-dong-bang-bo-pastel-hai-che-do-nen-chu-trang-6e4efb-nen-trang-co-trang-tri-thanh-ben-chuyen-sac-vien-thuoc-component-giu-api.md). Trên nhánh, luật 1 của [ADR-0016](0016-phan-phoi-core-bang-clone.md) tạm hoãn cho đúng các tệp ở hàng đầu bảng *Tiêu cực*.

2. **Kiến trúc sư chốt cơ chế: mỗi `core-page-header` dựng hàng chính của nó (`core-page-header__row`) thành đúng một embedded view, một lần trong đời component; đổi chỗ là chèn chính `ViewRef` đó vào `ViewContainerRef` khác, không dựng thể hiện thứ hai.**
   - **Phần không dời.** Đường dẫn và khe mặc định vẽ thẳng trong khuôn của `core-page-header`, luôn ở vùng nội dung. Chỗ neo tại chỗ của hàng chính nằm giữa hai phần đó, đúng vị trí hàng chính hôm nay.
   - **Vì sao bất biến này bắt buộc.** Khuôn của hàng chính chứa `<ng-content>`. Dựng hai thể hiện thì nút chiếu đi theo thể hiện dựng sau. Khi thể hiện trước bị huỷ, Angular gỡ luôn các nút chiếu đó khỏi DOM, dù chúng đang nằm ở thể hiện sau — nút hành động biến mất khỏi thanh đầu mà không lỗi nào báo.
   - **Chỗ neo của thanh đầu.** `core-topbar` khai một chỗ neo — một `ViewContainerRef` — sau phần đầu (nút ☰, `[coreTopbarStart]`) và trước `[coreTopbarEnd]`. Nó đăng ký chỗ neo với `CoreShellState` khi dựng, gỡ khi huỷ. Khe `[coreTopbarCenter]` giữ cho nơi dựng khung.
   - **Một nơi điều phối.** `CoreShellState` giữ danh sách đầu trang đủ điều kiện ở quyết định 3, theo thứ tự đăng ký. Hàng chính của đầu trang đăng ký sau cùng còn sống nằm ở thanh đầu; hàng chính của đầu trang khác nằm ở chỗ neo tại chỗ của chính nó. Chỉ `CoreShellState` dời view; `core-page-header` không tự dời.
   - **Giữ focus khi dời.** Focus đang ở trong hàng chính lúc dời thì sau khi dời trả về đúng phần tử đó. Dời gặp ở hai lúc: đổi khổ qua 600px, và chỗ trên thanh đầu đổi chủ.
   - **Huỷ.** Khi bị huỷ, `core-page-header` gỡ đăng ký và huỷ view của nó ngay, dù view đang ở đâu. Huỷ lần hai không lỗi — trường hợp khung bị huỷ trước.

3. **Kiến trúc sư chốt điều kiện lên thanh đầu, không thêm input.** Hàng chính của một `core-page-header` lên thanh đầu khi đủ cả bốn:
   - `headingLevel` là 1 — mặc định, tức tiêu đề của chính trang;
   - `inject(CoreShellState, { optional: true })` trả về trạng thái — như `core-topbar`, `core-sidenav`, `core-brand`. Không tìm theo DOM: chỗ đặt phải biết trước lần vẽ đầu;
   - khung đã có chỗ neo của thanh đầu;
   - khung không ở khổ hẹp: `CoreShellState.mobile()` là `false`, tức từ 600px trở lên — người dùng chốt.

   Thiếu một điều kiện thì vẽ tại chỗ, như hôm nay. Thuộc nhóm này: màn ngoài khung, spec unit không dựng khung, đầu trang cấp 2 của trang trưng bày, khung không có `core-topbar`, mọi màn dưới 600px. Khổ đổi qua 600px thì `CoreShellState` dời view theo, giữ focus theo quyết định 2.

   Chỗ đặt quyết **trước** lần chèn view đầu tiên — không vẽ tại chỗ rồi mới dời. Màn chi tiết gọi `focusTitle()` trong `afterNextRender`. Dời một phần tử đang có focus khỏi DOM thì focus rơi về `body`.

4. **Người dùng chốt phần lên thẻ: chỉ hàng chính, thẻ một chiều cao ở mọi màn.**
   - Hàng chính gồm nút quay lại `[corePageBack]`, tiêu đề, thẻ trạng thái `[corePageMeta]`, mô tả, hành động `[corePageActions]`.
   - Đường dẫn và khe mặc định ở lại đầu vùng nội dung. Ở màn có đường dẫn, vùng nội dung vẫn mở đầu bằng hàng đường dẫn. Hôm nay không màn nào dùng khe mặc định.
   - Thẻ không cao lên theo màn. Thanh đầu giữ chiều cao cố định mà khung dùng để đặt cột thanh bên và dải phủ — neo ở *Bối cảnh*.
   - Tiêu đề và mô tả dài trong thẻ cao cố định là việc của `design-expert`. Ngoại lệ #3 của `PageHeader.md` hôm nay không cho cắt `<h1>`.

5. **Hợp đồng với màn không đổi.** Input, output `navigate`, `focusTitle()`, ba khe `[corePageBack]`, `[corePageMeta]`, `[corePageActions]` và khe mặc định giữ nguyên. Nội dung chiếu giữ injector của màn — `routerLink` tương đối, `*coreHasPermission`, menu khai bằng `ng-template` —, vì view vẫn là view khai trong khuôn của `core-page-header`.

6. **Trợ năng.**
   - Từ 600px, thứ tự DOM trùng thứ tự hình: nút ☰ → thương hiệu → nút quay lại, hành động của trang → nút giao diện → tài khoản → cây điều hướng → vùng nội dung, mở đầu bằng đường dẫn nếu có.
   - Từ 600px, `<h1>` duy nhất của trang nằm trong `<header>` của khung; dưới 600px nó ở `<main>` như hôm nay. Liên kết *Bỏ qua tới nội dung* giữ đích `<main>`.
   - Đường dẫn — một `<nav>` — ở `<main>`, nên theo thứ tự đọc nó đứng sau `<h1>`.
   - Màn không có `core-page-header` cấp 1 thì chỗ neo trống. Ví dụ trang lỗi: `<h1>` của EmptyState vẫn ở `<main>`.
   - Hai đầu trang cấp 1 cùng sống thì một cái vẽ tại chỗ, nên phép đo A1 — đúng một `<h1>` — vẫn bắt được lỗi.

7. **Kiểm thử đi cùng lượt thi công.**
   - **Harness.** `PageHeaderHarness` đổi `hostSelector` sang gốc hàng chính `.core-page-header__row` — có mặt ở cả hai chỗ. Các thành viên đọc hàng chính giữ nguyên. `getBreadcrumb()` bỏ: đường dẫn không nằm trong hàng chính, nên ca tìm thẳng `BreadcrumbHarness`.
   - **Bộ chọn e2e.** Bộ chọn trỏ vào phần tử của hàng chính qua tiền tố `core-page-header` — nút, thẻ trạng thái, chỉ báo `loading` — đổi sang gốc hàng chính. Bộ chọn trỏ vào đường dẫn giữ tiền tố `core-page-header`, vì đường dẫn không dời. Ca `main core-page-header` đếm `0` của trang lỗi giữ nguyên: nó đo phần tử chủ, và phần tử chủ vẫn nằm trong `<main>`.
   - **Ca đếm `0`.** Mọi ca đếm `0` trong phạm vi đầu trang kèm một ca dương cùng phạm vi, để ca không xanh rỗng khi phần cần đo vắng mặt. Ca đếm `0` gộp nút và liên kết của cả đầu trang phủ cả hai phần: hàng chính và đường dẫn.
   - Ca mới, tối thiểu:
     - từ 600px, đầu trang cấp 1 trong khung có hàng chính ở thanh đầu, còn đường dẫn ở `<main>`;
     - dưới 600px, ngoài khung, và ở cấp 2, hàng chính vẽ tại chỗ, giữa đường dẫn và khe mặc định;
     - đổi khổ qua 600px theo cả hai chiều: hàng chính dời đúng chỗ, nút hành động chiếu vào còn, focus đang ở trong hàng chính giữ trên đúng phần tử;
     - nút hành động chiếu vào còn sau khi đầu trang thứ hai xuất hiện rồi biến mất;
     - đổi tuyến xong, thanh đầu không còn hàng chính của màn cũ;
     - `focusTitle()` đưa focus tới `<h1>` trên thanh đầu;
     - `routerLink=".."` trong `[corePageBack]` vẫn tính theo tuyến của màn;
     - khung bị huỷ trước đầu trang không ném lỗi.

8. **Không thêm luật vào `RULES-FE.md`.** Bất biến ở quyết định 2 do các ca của quyết định 7 canh. Chưa có vi phạm thật nào lặp lại để dựng cổng ([ADR-0114](0114-bo-so-no-luat-ve-rules-viec-ton-sang-issues-review-khong-sinh-viec-stop-chan-review-mot-lan-go-nhanh-chua-co-src.md)).

## Phương án đã cân nhắc và vì sao loại

### Phương án A — `TemplatePortal` của Angular CDK gắn vào `CdkPortalOutlet` khai trong thanh đầu

Đây là hướng (a) của lời giao, ở dạng chuẩn.

**Được:** API quen, ít mã. `@angular/cdk/portal` đã có trong mã.

**Mất:**

- Outlet dựng view mới mỗi lần gắn. Nhánh vẽ tại chỗ vẫn phải có — ngoài khung, cấp 2, đầu trang thứ hai, dưới 600px —, nên có lúc cùng một khuôn chứa `<ng-content>` có hai thể hiện.
- Thanh đầu khai trước vùng nội dung, nên được dò thay đổi trước trong cùng lượt. Khi chỗ trên thanh đầu đổi chủ — đầu trang trên cùng bị huỷ, hay đổi khổ qua 600px — outlet dựng thể hiện mới trước khi thể hiện tại chỗ bị huỷ. Lúc thể hiện tại chỗ bị huỷ, nút chiếu bị gỡ khỏi thanh đầu.
- Gắn và gỡ bằng tay theo đúng thứ tự thì tránh được lỗi trên. Khi đó CDK chỉ còn là lớp bọc `ViewContainerRef`, và vẫn dựng lại hàng chính mỗi lần dời: phần tử mang focus bị thay bằng phần tử mới, nên không trả focus về được.

**Vì sao loại:** dời một view có sẵn bằng API lõi cho cùng kết quả, không mang hai nguy cơ trên.

### Phương án B — Tín hiệu trong `CoreShellState`, thanh đầu tự vẽ

Đây là hướng (b) của lời giao: `CoreShellState` giữ tiêu đề, mô tả, `loading`, đường dẫn; thanh đầu tự vẽ từ đó.

**Được:** thanh đầu tự chủ hình của nó; không dời DOM.

**Mất:**

- Nút hành động, nút quay lại, thẻ trạng thái là nội dung chiếu mang injector của màn. Tín hiệu không chở được nội dung.
- Muốn chở thì hoặc thêm khuôn — tức phương án này cộng thêm A —, hoặc đổi hành động thành mảng mô tả: sửa mọi màn có hành động, mất menu khai bằng khuôn, mất tooltip, mất `loading` của nút.
- `focusTitle()` và output `navigate` phải đi vòng qua khung.

**Vì sao loại:** không đạt tiêu chí *không sửa từng màn* cho màn có hành động, và sinh hai đường cho một đầu trang.

### Phương án C — CSS dời hình

Thân ở lại `<main>`; định vị kéo nó lên vùng thanh đầu.

**Được:** `<h1>` ở trong `<main>`; DOM và test không đổi.

**Mất:**

- `<main>` là vùng cuộn (`cdkScrollable`, `overflow`). Con của nó chỉ thoát vùng cắt bằng `position: fixed`, mà cách đó vỡ khi một tổ tiên mang `transform` hay `contain`.
- Thứ tự focus lệch hình: nút giao diện, tài khoản trước; rồi cây điều hướng; rồi mới tới tiêu đề và hành động nằm trên cùng — WCAG 2.4.3.
- `scroll="page"` cần một bản dàn khác.
- Một thẻ có hai chủ vẽ.

**Vì sao loại:** giòn và lệch thứ tự.

### Phương án D — `DomPortal` dời chính phần tử `core-page-header`

**Được:** bộ chọn e2e `core-page-header …` và harness giữ nguyên.

**Mất:** Angular vẫn coi phần tử đó là nút của view màn. Lỗi xảy ra theo ba bước:

1. Phần tử nằm trong một `@if` hay `@for`, và khối đó đóng.
2. Angular gỡ phần tử khỏi thanh đầu.
3. Lúc huỷ, CDK trả phần tử về chú thích neo, mà chú thích này vẫn còn trong trang. Phần tử đã chết hiện lại trong vùng nội dung.

**Vì sao loại:** cách này dời nút Angular sở hữu, và lỗi xảy ra lặng lẽ.

### Phương án E — Mỗi màn tự khai một khuôn cho thanh đầu

**Mất:** sửa mọi màn đếm ở *Bối cảnh*; mỗi module mới phải nhớ. **Vì sao loại:** trái tiêu chí của lời giao.

### Phương án F — Thêm input `placement`, mặc định lên thanh đầu, thay cho quy tắc cấp 1

**Được:** nói rõ ý định ở từng chỗ dùng.

**Mất:** thêm một input công khai, trong khi hôm nay chưa màn nào cần giá trị khác — trang trưng bày đã dùng cấp 2. `PageHeader.md` đã gỡ `placement` có chủ đích.

**Vì sao loại:** chưa có ca cần. Thêm khi có — mục *Dấu hiệu*.

### Phương án G — Chỗ neo do `platform/shell` đặt vào khe `[coreTopbarCenter]`

**Được:** `core-topbar` giữ là hộp khe thuần.

**Mất:** mọi nơi dựng khung phải nhớ đặt chỗ neo. Nơi nào quên — kể cả khung lồng của trang trưng bày — thì đầu trang lặng lẽ vẽ tại chỗ.

**Vì sao loại:** bố cục áp cho mọi màn, nên chỗ neo thuộc về khung.

### Phương án H — Giữ thanh đầu không mang tiêu đề

**Vì sao loại:** người dùng duyệt bố cục mới.

## Hệ quả

### Tích cực

- Không màn nào sửa mã. Module mới được bố cục mới mà không phải biết nó.
- Ngoài khung, trong spec unit và dưới 600px, đầu trang vẽ y như hôm nay, nên spec unit của các màn không đổi và người dùng điện thoại không thấy gì khác.
- Thanh đầu giữ một chiều cao, nên cột thanh bên và dải phủ không phải đặt lại theo màn.
- Nội dung chiếu giữ ngữ cảnh của màn: tuyến tương đối, quyền, menu.
- Rút lui chỉ chạm ba tệp Core; mục *Rút lui nếu sai*.

### Tiêu cực

| Cái giá | Nghĩa là |
| --- | --- |
| **Nhánh lệch `main` thêm ở mã TS của hai component Core, không chỉ style** | `shared/components/page-header/` — component, style, harness, spec; `shared/components/app-shell/` — `shell-state.ts`, `topbar.component.*`, spec; `platform/shell/` — chú thích và spec của khung; các tệp e2e dò đầu trang. Mỗi lần gộp `main` vào nhánh là xung đột ở đó. `main` không có hành vi này |
| **Từ 600px, `<h1>` và hành động của trang ra khỏi `<main>`** | Người dùng trình đọc màn hình nhảy thẳng tới vùng chính sẽ bỏ qua tiêu đề. Liên kết *Bỏ qua tới nội dung* bỏ qua cả tiêu đề lẫn hành động. Trong bố cục này không có cách nào khác — phương án C đổi lại lệch thứ tự focus |
| **Thứ tự Tab đổi, và khác nhau theo khổ** | Từ 600px, hành động của trang đứng trước cây điều hướng; dưới 600px, chúng đứng sau như hôm nay. Người dùng bàn phím quen thứ tự cũ phải học lại |
| **Màn có đường dẫn chia đầu trang ra hai nơi** | Hàng chính ở thẻ, đường dẫn ở đầu vùng nội dung. Ở các màn đó vùng nội dung vẫn mở đầu bằng một hàng; theo thứ tự đọc, đường dẫn đứng sau `<h1>`, không trước như hôm nay |
| **Hàng chính không còn nằm dưới phần tử chủ** | Bộ chọn theo tổ tiên `core-page-header …` trỏ vào phần tử của hàng chính — e2e, CSS của màn — sai mà không báo; ca đếm `0` thành xanh rỗng. Bộ chọn trỏ vào đường dẫn thì vẫn đúng, nên hai loại trông giống nhau mà một loại sai. Quyết định 7 sửa các chỗ hôm nay. Chỗ viết sau không có cổng nào canh |
| **Một bất biến tinh tế, chỉ test canh** | Người sửa sau thay việc dời view bằng `ngTemplateOutlet` hay `CdkPortalOutlet` thì nút hành động mất lúc đổi chủ. Ca *nút chiếu còn sau khi đầu trang thứ hai xuất hiện rồi biến mất* là chỗ duy nhất bắt được |
| **Hai nơi vẽ cho một component** | Mọi ca hình của đầu trang phải đo ở cả hai chỗ — từ 600px và dưới 600px; style ở hai chỗ khác ngữ cảnh. Đổi khổ qua 600px là một lần dời DOM: menu hay tooltip đang mở trong hàng chính lúc đó phải được thử. Truy vấn vùng chứa `core-trang` của mô tả không áp trên thanh đầu, và quy tắc `main > :has(> .core-page-header)` vẫn khớp vì phần tử chủ còn trong `<main>` — `design-expert` quyết hình, `frontend-expert` sửa theo |
| **Lật quyết định 2026-10-08 và 2026-11-11 của người dùng trên nhánh** | Spec `AppShell.md`, `Screens/00` hôm nay ghi *tuyệt đối* không đưa tiêu đề lên thanh đầu. Trên `main` câu đó vẫn đúng: hai nhánh có hai bố cục khung |
| **Số ADR chỉ có trên nhánh** | Như ADR-0165, ADR-0170: `main` sẽ dùng lại số 0172 |

### Dấu hiệu quyết định này bắt đầu sai

- Một màn trong khung cần đầu trang cấp 1 ở lại vùng nội dung → quy tắc *cấp 1 là lên* hết đủ. Thêm input theo phương án F, bằng một dòng nhật ký.
- Có báo cáo *nút hành động biến mất khỏi thanh đầu*, hay *thanh đầu còn tiêu đề màn cũ* → bất biến ở quyết định 2 đã vỡ.
- Một lớp nổi — hộp thoại, lớp phủ — chứa `core-page-header` cấp 1 và được dựng bằng injector của màn → nó lên nhầm thanh đầu. Hôm nay không có; chưa có lệnh dò — review canh.
- Người dùng bàn phím hay trình đọc màn hình báo khó tìm hành động của trang → xét lại quyết định 6.
- Có yêu cầu đưa đường dẫn lên thẻ, hay cho thẻ cao theo tiêu đề dài → quyết định 4 sai. Thanh đầu thôi cao cố định, và cột thanh bên, dải phủ phải đặt theo chiều cao đo được.
- Khách đổi bố cục lần nữa → rút lui rẻ, mục dưới.

### Rút lui nếu sai

1. `CorePageHeader` bỏ nhánh đăng ký: view luôn chèn vào chỗ neo tại chỗ.
2. Gỡ chỗ neo khỏi `core-topbar`, gỡ danh sách đầu trang khỏi `CoreShellState`.
3. Harness để `hostSelector` ở gốc hàng chính — vẫn đúng khi vẽ tại chỗ — hay trả về phần tử chủ cùng `getBreadcrumb()`. Bộ chọn e2e đã đổi sang gốc hàng chính vẫn đúng.
4. `design-expert` trả `docs/Design/` về bố cục cũ. Viết một ADR ngắn lật ADR này.

Không màn nào sửa, vì API không đổi. Không có dữ liệu. Ước tính một lượt `frontend-expert` cộng một lượt `design-expert`. `main` không bị chạm.

## Sáu câu hỏi trước khi chấp nhận

| # | Câu hỏi | Trả lời |
| --- | --- | --- |
| 1 | Vấn đề thật, đã đo chưa | **Có thật:** người dùng duyệt bố cục trên ảnh chụp màn thật. Hôm nay không có đường nào cho nội dung của một màn hiện trên thanh đầu — neo ở *Bối cảnh*. Không phải bài toán hiệu năng, nên không có gì để đo |
| 2 | Phương án đơn giản hơn, vì sao không đủ | B — tín hiệu — không chở được nội dung chiếu. E — mỗi màn tự khai — sửa mọi màn. C — CSS — lệch thứ tự focus |
| 3 | Chi phí vận hành thêm | Hai nơi vẽ, phải test cả hai và cả hai phía của 600px; một bất biến chỉ test canh; bộ chọn theo tổ tiên thành bẫy cho người viết test sau; thêm tệp Core lệch `main` |
| 4 | Ai bảo trì | `frontend-expert`: mã và ca của quyết định 7. `design-expert`: hình của thẻ. Phần lệch `main` không có chủ riêng: người gộp `main` vào nhánh giải xung đột |
| 5 | Rút lui thế nào | Mục *Rút lui nếu sai*: ba tệp Core, không màn nào sửa, không dữ liệu |
| 6 | Có buộc Core biết nghiệp vụ không | Không: cơ chế không biết tên module hay tên màn. Nhưng Core của nhánh mang một bố cục chỉ đúng cho một dự án — như ADR-0170. Ngưỡng hai module của `kien-truc-core-module.md` §4.2 không phải câu ở đây: đây không phải mã của một module nâng lên Core, mà là đổi hành vi một component Core cho mọi màn đang dùng nó, màn Core lẫn màn module |

## ADR cũ — phần nào còn hiệu lực

Mọi quan hệ dưới đây chỉ đúng trên nhánh này; trên `main` các ADR đó giữ nguyên.

| ADR | Quan hệ | Còn hiệu lực |
| --- | --- | --- |
| [0016](0016-phan-phoi-core-bang-clone.md) | Tạm hoãn một phần | **Hoãn:** luật 1 cho các tệp Core kể ở hàng đầu bảng *Tiêu cực*. **Còn:** mọi phần khác; phần hoãn của ADR-0165, ADR-0167, ADR-0168, ADR-0170, ADR-0171 giữ nguyên |
| [0170](0170-nhanh-du-an-thay-navy-dong-bang-bo-pastel-hai-che-do-nen-chu-trang-6e4efb-nen-trang-co-trang-tri-thanh-ben-chuyen-sac-vien-thuoc-component-giu-api.md) | Sửa một phần | **Hết hiệu lực:** quyết định 5, vế *giữ nguyên component — không đổi hành vi*, cho `CorePageHeader`, `CoreTopbar`, `CoreShellState`. **Còn:** vế *không thêm input* — ADR này không thêm input; mọi quyết định khác |
| [0167](0167-module-trung-tam-mot-khoa-ba-cach-viet-schema-trung-tam-bang-class-giu-ten-khoa-quyen-trong-migration-dau-fe-goi-http-go-module-vi-du-chua-cho-ngan-hang.md) | Không đổi | Quyết định 10 — Core của đợt ở lại nhánh; ADR này theo cùng tinh thần |

## Bảng chuyển tiếp — có thật hôm nay → sẽ thành

Neo đọc 2026-11-23, trong lúc `design-expert` sửa `docs/Design/` song song. **Lượt viết ADR này sửa:** tệp này, [`muc-luc.md`](muc-luc.md), dòng trạng thái của ADR-0016, ADR-0170.

| Có thật hôm nay | Sẽ thành | Khi nào | Ai |
| --- | --- | --- | --- |
| Spec ghi thanh đầu không mang tiêu đề: `docs/Design/Components/AppShell.md:473`, `docs/Design/Components/AppShell.md:502`, `docs/Design/Screens/00-khung-ung-dung.md:117`, `docs/Design/Screens/00-khung-ung-dung.md:270` | Bố cục thẻ của *Bối cảnh*, theo ba câu người dùng đã trả lời. Mục *Harness* của `PageHeader.md` theo quyết định 7: `hostSelector` gốc hàng chính, bỏ `getBreadcrumb()` | Lượt đang chạy | `design-expert` |
| Hàng chính luôn tại chỗ — neo `page-header.ts` ở *Bối cảnh* | Một view, dời theo quyết định 2–4 | Lượt kế tiếp | `frontend-expert` |
| Thanh đầu không có chỗ neo; `CoreShellState` không giữ gì về đầu trang — neo ở *Bối cảnh* | Chỗ neo và danh sách theo quyết định 2 | Cùng lượt trên | `frontend-expert` |
| Chú thích sai sau thay đổi: `topbar.component.ts`, chuỗi `Không mang tiêu đề trang.`; `src/FE/src/app/platform/shell/shell.component.ts`, chuỗi `Thanh trên không mang tiêu đề trang.` | Chú thích theo quyết định 2 | Cùng lượt trên | `frontend-expert` |
| Harness gắn phần tử chủ; e2e dò qua phần tử chủ — neo ở *Bối cảnh* | Theo quyết định 7. PASS: mọi dòng còn khớp `grep -rnw "core-page-header" src/FE/e2e --include=*.ts` — `-w` bỏ qua `.core-page-header__row` — chỉ dò đường dẫn hay phần tử chủ, không dò phần tử của hàng chính. Đối chiếu bằng mắt, không đếm bằng máy được | Cùng lượt trên | `frontend-expert`; ca biên: `test-engineer` |

## Liên quan

- [ADR-0170](0170-nhanh-du-an-thay-navy-dong-bang-bo-pastel-hai-che-do-nen-chu-trang-6e4efb-nen-trang-co-trang-tri-thanh-ben-chuyen-sac-vien-thuoc-component-giu-api.md), [ADR-0171](0171-nhanh-du-an-backdrop-filter-chi-o-core-card-tru-the-so-lieu-nen-dac-du-phong-do-cuon-tren-gpu-theo-adr-0146-va-thu-tay-khong-dat-thi-lui-cong-f79-chi-mien-card.md) — bộ Pastel cùng đợt.
- [`../Design/Components/AppShell.md`](../Design/Components/AppShell.md), [`../Design/Components/PageHeader.md`](../Design/Components/PageHeader.md) — hình của khung và đầu trang.
- [`../RULES-FE.md`](../RULES-FE.md) F27 — khung giữ `<nav>`, `<header>`, `<main>`; không đổi.
