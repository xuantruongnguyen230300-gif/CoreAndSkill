---
kind: luat
scope: core
verified: chua-doi-chieu
---

# Trang chủ — trang chào của Core — màn hình

🚧 **ĐÃ CHỐT — ĐANG THI CÔNG.** Tuyến và trang đã có ở `src/FE` (`platform/trang-chu/`): `PageHeader`, khối lối tắt dựng từ cây menu, bốn trạng thái (đang tải, lỗi, rỗng, sẵn sàng). Bảng "Có thật hôm nay → sẽ thành" ngay dưới ghi đúng phần đã mở source ra so ngày 2026-11-11, chỉ bằng đọc mã — bảng cũ ghi ngày 2026-11-10 mô tả trang chỉ có lời chào, đã thay. Các lựa chọn bố cục và câu chữ đã được người dùng duyệt chung 2026-11-10 ([nhat-ky-quyet-dinh.md](../../adr/nhat-ky-quyet-dinh.md)). Chưa ai so trọn từng mục còn lại của tệp (§Responsive, từng token của liên kết, ảnh) với mã nên `verified:` giữ `chua-doi-chieu` và nhãn giữ `🚧`.

**Hình thức theo HIG đã dịch ([DESIGN.md](../DESIGN.md) §1.2), xét lại 2026-11-17.** **Nghiệp vụ giữ nguyên**: lời chào, lối tắt dựng từ cây menu đã lọc theo quyền, bỏ mục trang chủ, bốn trạng thái theo trạng thái menu, mọi câu đã duyệt ([ADR-0141](../../adr/0141-phong-72-tam-hoan-vi-giay-phep-giu-plus-jakarta-sap-icons-ve-bang-svg-v5-tam-lech-lon-fiori-nguoi-dung-duyet.md) quyết định 42). HIG không có trang cho trang chào: trang ghép hàng tiêu đề [PageHeader.md](../Components/PageHeader.md) và thẻ [Card.md](../Components/Card.md); vùng nội dung đệm theo [AppShell.md](../Components/AppShell.md); trang trống và lỗi bằng [EmptyState.md](../Components/EmptyState.md) không hình; icon theo [Icons.md](../Icons.md); thông điệp lỗi lớp xuyên suốt theo Q3; điểm ngắt theo khung.

Màn đầu tiên sau khi đăng nhập ([fe-routing-guard.md](../../quy-uoc/fe-routing-guard.md) §1: `/` chuyển hướng về `/trang-chu`). Core chỉ cấp **trang chào tối giản** — lời chào, tên đơn vị, lối tắt tới các màn người dùng có quyền; không gọi endpoint riêng, chỉ dùng lại thông tin phiên và cây menu đã tải cho `core-sidenav` ([fe-architecture.md](../../quy-uoc/fe-architecture.md) §2.3). **Dự án cấp `CORE_HOME` thì spec này không áp dụng** — trang chủ của dự án thay chỗ trang chào, và spec của nó thuộc dự án. **Ngoại lệ có chủ đích (2026-11-27, Q-53 của `trung-tam-day-them`, người dùng đổi cùng ngày):** trang chủ của dự án hiện với mọi người dùng của đơn vị; **trang chào này chỉ còn cho tài khoản vận hành khi chưa làm việc trong một đơn vị**, nội dung nguyên như mô tả dưới đây, trên cùng đường dẫn `/trang-chu` — [79-nong-nghiep-trang-chu-nong-nghiep.md](./79-nong-nghiep-trang-chu-nong-nghiep.md) mục *Trạng thái*, dòng *không quyền*. Spec này chỉ tả điều người dùng thấy; cơ chế ghép ở [ADR-0175](../../adr/0175-nhanh-du-an-tong-quan-trang-chu-mo-cho-moi-nguoi-dung-don-vi-bang-authenticated-only-go-khoa-reports.md); điều người dùng thấy do người dùng duyệt 2026-11-27 (Q-73).

> **Khung:** khung ứng dụng ([00-khung-ung-dung.md](./00-khung-ung-dung.md))
> **Quyền:** không cần permission — như mọi tuyến trong khung, qua `authGuard` và `mustChangePasswordGuard` ([fe-routing-guard.md](../../quy-uoc/fe-routing-guard.md) §2.1, §4). Lối tắt nào hiện do máy chủ lọc theo quyền khi trả menu ([meta-menu.md](../../contracts/meta-menu.md) §1.4); màn không kiểm quyền lần hai.

## Có thật hôm nay → sẽ thành

Đối chiếu 2026-11-11, chỉ bằng đọc mã (không chạy ứng dụng), với `src/FE/src/app/platform/trang-chu/trang-chu.routes.ts`, `src/FE/src/app/platform/trang-chu/pages/trang-chu/trang-chu.page.html`, `src/FE/src/app/platform/trang-chu/pages/trang-chu/trang-chu.page.ts`, `src/FE/src/app/core/menu/menu.store.ts` và `src/FE/public/i18n/vi.json`. Neo bằng chuỗi tìm được trong tệp, không bằng số dòng.

| Khoản | Có thật hôm nay | Sẽ thành |
| --- | --- | --- |
| Tuyến | `trang-chu.routes.ts`: chuỗi `title: 'trangChu.tieuDe'`; chuỗi `inject(CORE_HOME, { optional: true }) ?? TRANG_CHAO_CORE` | Giữ. Khớp [fe-architecture.md](../../quy-uoc/fe-architecture.md) §2.5 |
| Đầu trang | `trang-chu.page.html`: chuỗi `<core-page-header` với chuỗi `[title]="'trangChu.tieuDe'` và `[description]` là `trangChu.loiChao` kèm hai tham số `hoTen`, `tenDonVi` lấy từ `auth.nguoiDung()` (`fullName`, `tenantName`); không truyền `placement` — input đã gỡ khỏi API (`shared/components/page-header/src/page-header.ts`, chuỗi `readonly headingLevel = input<1 \| 2>(1);`; [PageHeader.md](../Components/PageHeader.md)); không nhóm hành động | Giữ — hàng tiêu đề nằm trong vùng nội dung |
| Khối lối tắt | `trang-chu.page.html`: chuỗi `<nav [attr.aria-label]="'trangChu.loiTat.nhan'`, chuỗi `<core-grid columns="auto" minItem="lg" gap="md">`; chuỗi `<core-card>` không heading cho `loiTatGoc()`; chuỗi `<core-card [title]="nhom.tieuDe | translate" [headingLevel]="2">` mỗi nhóm trong `nhomLoiTat()`; mỗi mục là `<a class="loi-tat__lien" [routerLink]="muc.route">` kèm `<core-icon` và chuỗi `{{ muc.nhan` | Giữ |
| Bốn trạng thái | `trang-chu.page.html`: chuỗi `@switch (trangThai())` với bốn nhánh `'loading'` (chuỗi `<core-card state="loading" />` kèm `<span class="sr-only" aria-live="polite">` đọc `chung.dangTai`), `'error'` (chuỗi `variant="error"`, nút `coreButton variant="secondary"` gọi `thuLai()`), `'rong'` (chuỗi `variant="no-permission"`, không nút), mặc định là khối lối tắt. `trang-chu.page.ts`, chuỗi `protected readonly trangThai = computed<TrangThaiLoiTat>` | Giữ |
| Khoá i18n | `vi.json`: `trangChu.tieuDe`, `trangChu.loiChao` ("Xin chào, {{hoTen}}. Bạn đang làm việc tại {{tenDonVi}}." — một khoá hai tham số), `trangChu.loiTat.nhan`, `trangChu.trong.tieuDe`, `trangChu.trong.moTa`, `trangChu.loi.taiThatBai`; khoá `trangChu.tenDonVi` không còn trong `vi.json` lẫn mã | Giữ ([08-i18n.md](../../wiki-core/fe/08-i18n.md) §3.1). Chưa đối chiếu từng câu với bảng *Câu chữ* — mục dưới |
| Nguồn menu để dựng lối tắt | `trang-chu.page.ts`: chuỗi `private readonly menu = inject(MenuStore);`, chuỗi `this.menu.items()`, chuỗi `this.menu.state()`; `menu.store.ts`: chuỗi `readonly items = this._items.asReadonly();` và chuỗi `readonly state = this._state.asReadonly();` — cùng store `core-sidenav` đọc, không request riêng. Bỏ mục trang chủ: chuỗi `MA_MUC_TRANG_CHU = 'trang-chu'` và `muc.route !== this.routes.sauDangNhap` | Giữ |
| Thử lại | `trang-chu.page.ts`, chuỗi `protected thuLai(): void` gọi `this.menu.thuLai(id)` — cùng lời gọi với `shell.component.ts`, chuỗi `protected thuLaiTaiMenu(): void` | Giữ |
| Icon của lối tắt khi mục menu `icon: null` | `trang-chu.page.ts`, chuỗi `icon: toMenuIconName(muc.icon),` — `null`, `undefined`, rỗng ra `record` (hằng `ICON_MENU_MAC_DINH`, `shared/components/icon/icon-ten.ts`, chuỗi `export const ICON_MENU_MAC_DINH: CoreIconName = 'record';`), tên lạ ra `null` (không vẽ: `trang-chu.page.html`, chuỗi `@if (muc.icon; as icon)`); `icon-ten.ts`, chuỗi `export function toMenuIconName(` | Giữ — icon mặc định ([Icons.md](../Icons.md) §5.3) đã về mã |
| Ca đo | `trang-chu.page.spec.ts`: chuỗi `describe('TrangChuPage — lối tắt dựng từ cây menu`; `e2e/man/04-trang-chu.spec.ts`: chuỗi `liên kết vẽ đúng một core-icon mặc định` | Giữ |

**Chưa đối chiếu (lỗ mù):** mọi thứ chỉ thấy khi chạy ứng dụng; hành vi của `CoreTitleStrategy` với tuyến này; §Responsive; ảnh màn hình.

---

## Trang chào của Core (`/trang-chu`)

### Sơ đồ bố cục

```text
- Khung ứng dụng — 00-khung-ung-dung.md
  - main — vùng nội dung: đệm ngang --core-layout-page-padding-inline, đệm dọc --core-space-section-md cả trên lẫn dưới
           (AppShell.md §Kích thước); cuộn theo nội dung
    - PageHeader — hàng tiêu đề: title + description; KHÔNG nhóm hành động
      - title: tiêu đề tuyến "Trang chủ"
      - description: lời chào kèm tên đơn vị — hoTen, tenantName lấy từ phiên (auth.md §5)
    - phần nội dung — cột flex, khe --core-space-section-sm
    - nav aria-label "Lối tắt" — landmark riêng, KHÁC nhãn của core-sidenav
      - dữ liệu: cây menu đã tải cho core-sidenav (meta-menu.md §1), BỎ mục trang-chu (mục có code
          trang-chu, hoặc route trỏ về chính tuyến này) — lối tắt về chỗ đang đứng là vô nghĩa
      - core-grid columns="auto" minItem="lg" gap="md" — cột đều nhau, bề rộng tối thiểu --core-layout-item-min-lg;
          thứ tự DOM = thứ tự máy chủ trả, màn KHÔNG tự sắp (meta-menu.md §1)
        - nhóm đầu (chỉ khi có): mục gốc có route — core-card không heading
        - mỗi mục cha có ít nhất một con có route: core-card heading = bản dịch labelKey của mục cha, headingLevel 2;
            mục cha không còn con nào có route thì KHÔNG vẽ Card
          - thân: <ul> — mỗi <li> một <a routerLink="route">:
              core-icon của mục (--core-size-icon-md, trang trí; mục menu trả `icon: null` thì vẽ icon mặc định `record`, nên mọi lối tắt đều có icon và nhãn thẳng hàng)
              + khe --core-space-gap-sm + bản dịch labelKey
      - thay cả khối bằng core-card state="loading" / EmptyState theo mục Trạng thái
```

| Quyết định bố cục | Căn cứ |
| --- | --- |
| **Không dùng mẫu Tổng quan (dashboard) của NXT nguyên khối.** Mẫu đó dành cho trang vào việc theo vai trò, gom từ ít nhất hai phân hệ, có ít nhất ba thẻ khác loại (danh sách, bảng, chỉ số, biểu đồ); mẫu cũng loại trường hợp "chỉ để mở ứng dụng — đó là menu điều hướng". Trang chào của Core chỉ có lối tắt, không có chỉ số hay biểu đồ — số liệu tổng quan vượt phạm vi (dòng 2026-11-10 về danh sách tính năng BE pha 5). Mượn từ mẫu: lưới thẻ cột đều rộng tối thiểu `--core-layout-item-min-lg`, thứ tự DOM là thứ tự quan trọng, tiêu đề thẻ là danh từ ngắn, thẻ không chứa nút hàng loạt | [nhat-ky-quyet-dinh.md](../../adr/nhat-ky-quyet-dinh.md) dòng pha 5; [Card.md](../Components/Card.md); [Layout.md](../Components/Layout.md) |
| `<h1>` của `PageHeader` là **tiêu đề tuyến** ("Trang chủ"), lời chào xuống `description`. Phương án thay thế: `<h1>` là lời chào | Thanh đầu chỉ mang tên ứng dụng nên tiêu đề tuyến phải ở `<h1>` của `PageHeader` ([00-khung-ung-dung.md](./00-khung-ung-dung.md)); `<title>` tài liệu cũng là tiêu đề tuyến ([fe-routing-guard.md](../../quy-uoc/fe-routing-guard.md) §2.2) — `<h1>` khác `<title>` là hai tên cho một trang |
| Lời chào ở mô tả của hàng tiêu đề — chỗ của câu phụ về phạm vi trang | [PageHeader.md](../Components/PageHeader.md) §API dự kiến |
| Lối tắt là **danh sách liên kết trong `Card`, một `Card` mỗi nhóm menu** — không phải thẻ bấm được cả khối (`clickable`). Phương án thay thế: mỗi lối tắt một `Card` `clickable` | Điều hướng phải là `<a>` ([Button.md](../Components/Button.md) §Khi nào dùng); `Card` `clickable` chỉ cho thẻ có **một** đích và không có phần tử tương tác bên trong ([Card.md](../Components/Card.md) §Biến thể), còn mỗi nhóm ở đây có nhiều đích |
| Không kiểm quyền ở màn; không hiện mục người dùng không có quyền | Menu về đã lọc ([meta-menu.md](../../contracts/meta-menu.md) §1.4); `core-sidenav` cũng ẩn chứ không làm mờ ([AppShell.md](../Components/AppShell.md) §Trạng thái) |
| Không có ô số liệu, không có biểu đồ, không gọi endpoint riêng | [fe-architecture.md](../../quy-uoc/fe-architecture.md) §2.3 — bảng tổng hợp là nghiệp vụ của dự án, đi qua `CORE_HOME` |

**Liên kết lối tắt — trạng thái của từng `<a>`** (cùng khuôn liên kết ở [Footer.md](../Components/Footer.md) §Trạng thái, cỡ chữ của thân trang):

| Trạng thái | Xử lý |
| --- | --- |
| `default` | Chữ `--core-color-text-link`, kiểu `--core-typography-body-md`; icon kế thừa màu chữ; khe giữa hai liên kết `--core-space-gap-sm`; không gạch chân — nằm trong `<nav>`, cả danh sách là liên kết |
| `hover` | Chữ `--core-color-text-link-hover`, gạch chân hiện; bọc `@media (hover: hover)` |
| `focus-visible` | Vòng `--core-focus-ring-width` màu `--core-focus-ring-color`, cách `--core-focus-ring-offset` |
| `active` | Như `hover`, không dịch chuyển |
| `disabled` | **Không áp dụng** — mục không có quyền không được vẽ |

### Câu chữ

Câu không ghi nguồn là câu đã có trong `vi.json` và đã qua một màn khác ([Screen.md](../Templates/Screen.md) §2). Câu mới của màn này người dùng đã duyệt chung 2026-11-10 ([nhat-ky-quyet-dinh.md](../../adr/nhat-ky-quyet-dinh.md), dòng về phạm vi lời duyệt chung).

| Phần tử | Câu hiển thị | Khoá i18n | Nguồn |
| --- | --- | --- | --- |
| Tiêu đề tab · `<h1>` của `PageHeader` | Trang chủ — cùng khoá | `trangChu.tieuDe` | có trong `vi.json` |
| Mô tả dưới tiêu đề | Xin chào, {{hoTen}}. Bạn đang làm việc tại {{tenDonVi}}. — một khoá hai tham số | `trangChu.loiChao` | [08-i18n.md](../../wiki-core/fe/08-i18n.md) §3.1 — không ghép câu từ nhiều khoá |
| `aria-label` của `<nav>` lối tắt | Lối tắt | `trangChu.loiTat.nhan` | phải khác `khung.dieuHuong.nhan` để hai vùng điều hướng phân biệt được |
| Tiêu đề nhóm (`title` của `Card`) · nhãn lối tắt | Bản dịch `labelKey` của mục cha · của mục — khoá **đến từ dữ liệu** | `menu.*` | [meta-menu.md](../../contracts/meta-menu.md) §1.2 |
| Rỗng — tiêu đề · mô tả | Chưa có chức năng nào được cấp · Liên hệ quản trị viên của đơn vị để được cấp quyền. — cùng ý với `khung.dieuHuong.trong` của `core-sidenav`, tách làm hai câu theo khuôn tiêu đề/mô tả của `EmptyState` | `trangChu.trong.tieuDe` · `trangChu.trong.moTa` | [EmptyState.md](../Components/EmptyState.md) §Viết câu chữ |
| Lỗi — tiêu đề | Không tải được danh sách chức năng | `trangChu.loi.taiThatBai` | cùng khuôn "Không tải được danh sách …" ở [11-vai-tro.md](./11-vai-tro.md) |
| Lỗi — mô tả | Câu dịch theo mã; không có envelope thì chọn theo status: `0` hoặc lỗi không đến từ HTTP (timeout) → mất kết nối; ngoài 5xx (5xx đi lớp xuyên suốt) → phản hồi không hợp lệ, kèm mã HTTP | `loi.<mã>` · `loi.CORE.CLIENT.NO_CONNECTION` · `loi.CORE.CLIENT.INVALID_RESPONSE` | [fe-api-client.md](../../quy-uoc/fe-api-client.md) §2.2 · [be-cqrs-handler.md](../../quy-uoc/be-cqrs-handler.md) §7.4 |
| Lỗi — gọi quá nhanh (429) | Bạn thao tác quá nhanh. Thử lại sau {{RetryAfterSeconds}} giây. — câu dùng chung của mã | `loi.CORE.RATE_LIMIT.EXCEEDED` | [01-dang-nhap.md](./01-dang-nhap.md) |
| Nút thử lại | Thử lại | `chung.thuLai` | có trong `vi.json` |
| Đọc lên khi đang tải (`aria-live`, ẩn) | Đang tải… | `chung.dangTai` | có trong `vi.json` |

Mã lỗi → chỗ hiện: màn không gọi endpoint riêng. Request menu là của khung và mang `MAN_TU_HIEN_LOI` ([00-khung-ung-dung.md](./00-khung-ung-dung.md) §Trạng thái — 5xx và 403 `CORE.AUTH.*` vẫn hiện thông điệp lỗi); mọi mã lỗi khác của nó hiện ở khối lỗi dưới đây. `CORE.AUTH.NOT_AUTHENTICATED` (401) và `CORE.AUTH.PASSWORD_CHANGE_REQUIRED` đi đường chung ([fe-routing-guard.md](../../quy-uoc/fe-routing-guard.md) §5.4, §8). ✅ Đã đổi tên cờ và kênh (đọc mã 2026-11-12): `src/FE/src/app/core/http/api-result.model.ts`, chuỗi `export const MAN_TU_HIEN_LOI`; lỗi xuyên suốt hiện bằng hộp thông báo ([ADR-0142](../../adr/0142-loi-tu-tang-core-fe-hien-bang-hop-thong-bao-khong-bang-toast-co-bo-qua-toast-loi-doi-ten-man-tu-hien-loi.md)).

### Trạng thái

Trạng thái của khối lối tắt **đi theo trạng thái menu của khung** — cùng một request, cùng một store; `core-sidenav` và khối này đổi trạng thái cùng lúc. `PageHeader` luôn vẽ ngay: phiên đã có trước khi vào khung.

- **mặc định:** `PageHeader` và các `Card` lối tắt theo sơ đồ.
- **đang tải:** menu chưa về (cùng lúc `core-sidenav` ở `loading`) → một `Card` không heading ở `state="loading"` (ba thanh giữ chỗ, `aria-busy`); cạnh đó một vùng ẩn `aria-live="polite"` đọc `chung.dangTai`. **Không** vẽ `EmptyState` trong lúc chờ ([EmptyState.md](../Components/EmptyState.md) §Trạng thái).
- **rỗng:** `EmptyState` biến thể **`no-permission`** (hình `ErrorScreen`), cỡ tự chọn, `headingLevel` 2, **không có nút** — hiện khi menu về nhưng không còn lối tắt nào sau khi bỏ `trang-chu` (menu rỗng, hoặc chỉ có mục trang chủ). Chọn `no-permission` vì người dùng không tự cấp quyền được và tình huống trùng với `core-sidenav` `empty`.
- **lỗi (lỗi tải):** tải menu hỏng (cùng lúc `core-sidenav` ở `error`) → `EmptyState` `error` (hình `UnableToLoad`), cỡ tự chọn, `headingLevel` 2, nút `secondary` "Thử lại" trong khe `[coreEmptyActions]` gọi lại **đúng request menu của khung** — bấm ở `core-sidenav` hay ở đây đều làm cả hai vùng chuyển sang `loading`. Hết phiên → đường chung, không vẽ gì thêm.
- **403:** không áp dụng ở mức tuyến — màn không qua `permissionGuard`. Ở mức request: 403 `CORE.AUTH.*` của request menu thuộc lớp lỗi xuyên suốt, luôn hiện thông điệp lỗi kèm `traceId` (kênh theo Q3); khối lối tắt vào `error` như mục lỗi, không `Alert` thêm.
- **429:** request menu gặp 429 → khối lỗi như mục lỗi, mô tả là câu của mã mang số giây chờ; nút "Thử lại" bấm lại được.
- **kiểm tra dữ liệu (`fieldErrors`):** không áp dụng — màn không có form.

### Responsive

| Ngưỡng | Hành vi |
| --- | --- |
| Mọi khổ | `Card` xếp `core-grid` tự chia cột theo bề rộng của chính lưới, mỗi cột rộng tối thiểu `--core-layout-item-min-lg`, khe `--core-layout-flow-gap-md` — lưới đo bề rộng của chính nó, không đọc điểm ngắt ([Card.md](../Components/Card.md) §Responsive) |
| Dưới 600px | Thường còn một cột; đệm ngang theo `--core-layout-page-padding-inline` của vùng nội dung; dải điều hướng là dải phủ |

**Ẩn đi đâu:** không ẩn gì. Tiêu đề tuyến luôn là `<h1>` của trang này.

### Icon

Tên ổn định theo [Icons.md](../Icons.md) §5 và §7. Icon từng lối tắt là `icon` của mục menu — dữ liệu máy chủ trả ([meta-menu.md](../../contracts/meta-menu.md) §1.3), qua hàm kiểm tên, `aria-hidden` vì nhãn đứng cạnh; mục `icon: null` thì vẽ icon mặc định `record` ([Icons.md](../Icons.md) §5.3); tên không có trong bộ thì không vẽ. `EmptyState` không hình, không icon ([EmptyState.md](../Components/EmptyState.md)); "Thử lại" không icon.

### Ảnh màn hình

Chưa có ảnh nào.

### Cần chốt

| # | Câu hỏi | Ai trả lời được |
| --- | --- | --- |
| 1 | Mục gốc có `route` gom vào `Card` không heading: dữ liệu seed của Core hôm nay không có mục nào như vậy ngoài `trang-chu` (đã bỏ), nên ca này chưa có gì để nhìn; giữ trong spec để dữ liệu của dự án không rơi mất lối tắt. Bỏ ca này nếu người dùng thấy `Card` không tiêu đề là thừa | Người dùng |

## Ngoại lệ so với nguồn hình thức

Fiori và NXT không còn là nguồn ([../CLAUDE.md](../CLAUDE.md) §5). HIG không có trang cho trang chào; chuẩn đo là các hàng của bảng dịch mà màn chạm ([DESIGN.md](../DESIGN.md) §1.2): một tiêu đề hữu ích, không lấy tên ứng dụng (hàng 19); thứ bậc, nhóm, căn thẳng (hàng 18); heading thật (hàng 74). Không có hàng đã chốt.

**Quyết định của màn so với mẫu Tổng quan của NXT cũ** — giữ làm ghi chú quyết định, không còn là ngoại lệ hình thức:

| Chỗ | NXT ở bản chụp | Màn này | Vì sao |
| --- | --- | --- | --- |
| Tiêu đề trang | `PageHeader` ở thanh trên, kèm kỳ báo cáo | Hàng tiêu đề trong vùng nội dung, kèm lời chào | Tiêu đề trang ở đầu vùng nội dung ([PageHeader.md](../Components/PageHeader.md)); không có kỳ báo cáo; mô tả là lời chào |
| Loại thẻ | Danh sách, bảng, chỉ số, biểu đồ, hoạt động | Chỉ thẻ danh sách liên kết | Số liệu tổng quan vượt phạm vi pha 5; Core không có dữ liệu nghiệp vụ |
| Trạng thái từng thẻ | Mỗi thẻ tải độc lập | Cả khối đi theo trạng thái menu | Một request, một store dùng chung với `core-sidenav` |
| Đích của thẻ | Chân "Xem tất cả" tới danh sách đã lọc | Từng liên kết tới một màn | Lối tắt, không phải tóm tắt dữ liệu |

## Lịch sử quyết định

| Quyết định | Nội dung |
| --- | --- |
| Xét theo Fiori (2026-11-11, ADR-0140, người dùng duyệt) | Đầu trang khối chữ, `main` đệm `--layout-page-pad` → dải tiêu đề Dynamic Page, phần nội dung đệm theo Dynamic Page; khối rỗng, lỗi vòng icon → Illustrated Message `ErrorScreen`, `UnableToLoad`; icon mặc định của lối tắt `point` → `record`. Vì sao: Fiori quyết hình thức; nghiệp vụ, câu, ca ghim giữ (ADR-0141 quyết định 42) |
| Đối chiếu bảng *có thật hôm nay* (2026-11-12, phiên chính chốt theo uỷ quyền 2026-11-12) | Trang chủ **giữ** danh sách liên kết trong `Card` — đúng spec này (không đổi sang "ô lối tắt"); `Card` nhận `[title]`; icon mặc định `record`; cờ `MAN_TU_HIEN_LOI`. Vì sao: mã lô 2–3c đã về; lời giao "ô lối tắt" từ bảng NXT A9 cũ không có căn cứ trong spec |
| Theo HIG (2026-11-17) | Dải tiêu đề Dynamic Page, đệm theo Dynamic Page → hàng tiêu đề `PageHeader`, đệm của vùng nội dung cả trên lẫn dưới; trang trống, lỗi bằng hình Illustrated Message → `EmptyState` không hình; tên SAP-icons → tên ổn định của `Icons.md`; mục *Ngoại lệ so với Fiori/NXT* → *Ngoại lệ so với nguồn hình thức*. Vì sao: Fiori, NXT không còn là nguồn; kiểm HIG-web 2026-11-16 |
