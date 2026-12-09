---
kind: luat
scope: core
verified: chua-doi-chieu
---

# Quy ước giao diện — Angular, component dùng chung, token, i18n, form

> 🚧 **ĐÃ CHỐT — ĐANG THI CÔNG** (đối chiếu 2026-09-21, **chỉ §5.5, §6.1, §6.2, §6.4, §6.5**; riêng §5.5 đối chiếu lại 2026-09-23 sau khi ADR-0063 thi công xong khuôn ngày giờ chốt 2026-11-06 đối chiếu 2026-11-09 sau khi thi công xong, và §6.1 đối chiếu lại 2026-09-24 sau khi ADR-0078 thi công xong; 2026-10-08 thêm đoạn `ViewEncapsulation.None` của §4.2, đoạn *Ô tự đặt focus lúc mở* của §6.5, §7 và §7.1). Mọi mục còn lại **chưa đối chiếu với `src/FE`**, kể cả mục đã có code.
>
> | Có thật hôm nay | Sẽ thành |
> | --- | --- |
> | §5.5 phần `LOCALE_ID` và dữ liệu locale **đã khớp** ([ADR-0063](../adr/0063-locale-id-den-tu-seam-core-i18n.md) thi công xong, đối chiếu 2026-09-23): `src/FE/src/app/core/config/core-i18n.ts` có `registerLocaleData(ngonNgu.localeData, ngonNgu.code);` và `{ provide: LOCALE_ID, useValue: i18n.defaultLanguage },`; `src/FE/src/app/app.config.ts` chỉ còn truyền `localeData: localeVi` **vào** `provideCoreI18n({`; `app.config.spec.ts` có ca `KHÔNG cấp LOCALE_ID trực tiếp — giá trị đó đến từ provideCoreI18n`. Việc **vắng mặt** hai chuỗi đó ngoài seam do cổng F36 canh chứ không do câu này — [`../RULES.md`](../RULES.md) §7 | — |
> | §5.5 không khuôn ngày giờ — ✅ **CÓ THẬT** (đối chiếu 2026-11-09): `src/FE/src/app/core/config/core-i18n.ts`, chuỗi `{ provide: DATE_PIPE_DEFAULT_OPTIONS, useValue: { dateFormat: macDinh.dateTimeFormat } },`; `src/FE/src/app/app.config.ts`, chuỗi `dateTimeFormat: 'HH:mm dd/MM/y',`; hai lệnh tự rà ở §5.5 không in dòng nào | — |
> | §6.2 **đã khớp** (đối chiếu 2026-09-24; chữ ký nhận `ApiFailureError` và đoạn *Toast và banner* 2026-09-25): `src/FE/src/app/shared/forms/apply-form-failure.ts` có `export function applyFormFailure(`, `if (laLoiXuyenSuot(loi.status, loi.body))` và trả `cauTungMa(`; `field-errors-text.ts` cùng thư mục cũng chặn bằng `laLoiXuyenSuot(`; màn đăng nhập gọi `dichLoiChoMan(this.translate, err)`; `src/FE/src/app/shared/forms/field-errors-text.ts` có `.join('\n')`; `src/FE/src/app/shared/forms/focus-o-sai-dau-tien.ts` có `export function focusOSaiKhiGuiSai(` và `export function focusOSaiDauTien(`. Trạng thái tải hỏng (đối chiếu 2026-09-26): khung luôn có tiêu đề, thân `dichLoiChoMan` — `ho-so.page.ts` `loiTaiHoSo`, `chi-tiet-nguoi-dung.page.html` `#khoiLoiTai`, `ma-tran-phan-quyen.page.html` `[errorHeading]`; `tra-cuu-vai-tro.store.ts` `cauLoi(` | — |
> | §6.5: `src/FE/src/app/shared/forms/field-error-text.ts` có `export function fieldErrorText(` | — |
> | Khu đơn vị khớp §6.2 về vai: `src/FE/src/app/platform/he-thong/don-vi/state/tao-don-vi.store.ts` có `private readonly _lanGuiSai = signal(0);`; `src/FE/src/app/platform/he-thong/don-vi/components/hop-tao-don-vi/hop-tao-don-vi.component.ts` có `focusOSaiKhiGuiSai(this.lanGuiSai` (component nhận qua `input()`) | — |
> | §6.2 mã gốc → ô **đã khớp** (đối chiếu 2026-09-24): `src/FE/src/app/shared/forms/apply-form-failure.ts` có `maGocVaoO: BangMaGocVaoO<F> = {},` và `return oMaGoc ? null : dichLoi(translate, body, loi.status);`; dưới `src/FE/src/app/platform/`, `tao-don-vi.store.ts`, `tao-nguoi-dung.store.ts`, `hop-vai-tro.store.ts` có `const MA_GOC_VAO_O:`, `hop-chi-tiet-nguoi-dung.store.ts` có `const MA_GOC_VAO_O_SUA:` | — |
> | §6.4 dưới `src/FE/src/app/platform/` (đối chiếu 2026-11-11): ô form dùng `app-form-field` bọc `input` mang `appInput` — `hop-tao-don-vi.component.html` có `<app-form-field` và `id="dv-tao-ma"`; `grep -rn 'app-form-row' src/FE/src/app --include=*.html` không in gì, nên mẫu §6.4 còn tả cặp `FormRow`/`Input` đã thay. Hai form tạo `hop-tao-don-vi`, `hop-tao-nguoi-dung` nằm trong `app-drawer`: nút gửi `type="submit"` ở chân drawer, gắn vào form bằng thuộc tính `form` — chuỗi `form="hop-tao-don-vi-form"`. **Lệch ở `.html` có cả `<app-dialog` lẫn `<form`:** banner lỗi đứng trước `<form>`; nút gửi mang `appDialogFooter` và `(click)`, không `type="submit"` — ví dụ `hop-sua-nguoi-dung.component.html`, chuỗi `(click)="submitted.emit()"` | Chưa quyết: viết lại mẫu §6.4 theo `FormField`; form trong Dialog theo cách gắn `form` như Drawer, hay ghi ngoại lệ |
> | §6.1 CVA (đối chiếu 2026-11-10): `src/FE/src/app/shared/components/form-field/input.directive.ts` và `src/FE/src/app/shared/components/checkbox/checkbox.component.ts` có `this.ngControl.valueAccessor = this` — cách đăng ký khớp. Chỗ đặt khớp cột `Nền` ([`../Design/COMPONENTS.md`](../Design/COMPONENTS.md) §3): `src/FE/src/app/shared/components/button/button.component.ts` mang chú thích chuỗi `Tự dựng — chép từ entry point` | — |
> | Khu người dùng gọi hàm §6.2 (đối chiếu 2026-09-24): `src/FE/src/app/platform/quan-tri/nguoi-dung/state/tao-nguoi-dung.store.ts` có `applyFormFailure(`; `hop-chi-tiet-nguoi-dung.store.ts` cùng thư mục có `applyFormFailure(` và `fieldErrorsText(` | — |
> | §6.3 hàm nhập lại (đối chiếu 2026-09-25): `src/FE/src/app/shared/forms/nhap-lai-phai-khop.ts` có `export function nhapLaiPhaiKhop(`; `ho-so.page.ts`, `doi-mat-khau-bat-buoc.page.ts` gọi nó | — |
> | §6.2 màn đăng nhập không còn ngoại lệ — có mã, **test chưa chạy** (đối chiếu 2026-11-18): `src/FE/src/app/platform/xac-thuc/pages/dang-nhap/dang-nhap.page.ts` không còn khoá `loiSaiThongTinVanHanh`, `loiCauHinhMaDonVi`; mọi mã rơi về `dichLoiChoMan(this.translate, err)` hay vào ô qua `CORE.VALIDATION.FAILED` | Spec màn đăng nhập xanh |
> | §4.2 đoạn `ViewEncapsulation.None` **đã khớp** (đối chiếu 2026-11-22): `src/FE/src/app/shared/components/auth-card/auth-card.component.ts` có `encapsulation: ViewEncapsulation.None`, `styleUrl: './auth-card.component.scss'` và chú thích chuỗi `` `ViewEncapsulation.None` (luật F55) ``; mọi luật của `auth-card.component.scss` nằm trong khối `core-auth-card {` bên trong `@layer core.components {`. `src/FE/src/app/shared/components/auth-page/auth-page.component.ts` có `styleUrl: './auth-page.component.scss'`, không còn `encapsulation:`; luật của `auth-page.component.scss` mở đầu bằng `:host {`. Lệnh dò style nội tuyến không in gì | — |
> | §7, §7.1 điểm ngắt **đã khớp** (đối chiếu 2026-10-08): `src/FE/src/styles/_spacing.scss` có `@mixin duoi-man-hinh($nguong) {` và `@media (max-width: $nguong - 0.02px) {`; `src/FE/src/app/core/theme/diem-ngat.ts` có `export const TRUY_VAN_DUOI_BP_XS = '(max-width: 479.98px)';`, mỗi hằng có khối chú thích liền trên nêu `$bp-*`; `src/FE/src/app/shared/components/table/table.component.ts` và `src/FE/src/app/shared/components/app-shell/app-shell.component.ts` có `from '../../../core/theme/diem-ngat';`, và `src/FE/src/app/shared/components/auth-page/auth-page.component.scss` có `@include s.duoi-man-hinh(s.$bp-xs) {` (hai neo này đối chiếu lại 2026-11-10). Việc **vắng mặt** `@media` độ rộng ngoài `_spacing.scss` và hằng điểm ngắt ngoài tệp phản chiếu do cổng F58 canh chứ không do câu này — trạng thái cổng: dòng F58 ở [`../RULES-FE.md`](../RULES-FE.md) | — |
> | Hai khối lệnh cổng của tệp này chạy tay nguyên văn trên `src/FE` (2026-10-06): F9 ở §1.4, F8 ở §5.2 — không khối nào in dòng nào; mỗi khối đỏ đúng trên một tệp vi phạm giả đặt ngoài repo. Trạng thái cổng của từng luật: [`../RULES-FE.md`](../RULES-FE.md) | — |
> | §9 kiểu `UiMenuItem`, `CoreFilterChip`, `ChipLoc`, `CoreComboboxOption`, `CoreSegmentedOption`, `FooterLink` chép theo mã (đối chiếu 2026-11-12); `DataGridColumn` chép theo mã (đối chiếu 2026-11-16); `CoreNavItem` chép theo mã (đối chiếu 2026-11-24); `ToastItem`, `ToastRef` (đối chiếu 2026-11-10, chưa đối chiếu lại) — neo ở đầu từng tiểu mục của §9 | — |
> | §5.5 ngoại lệ `Intl` của `shared/pipes/format/` (chốt 2026-11-10) — ✅ **CÓ THẬT** (đối chiếu 2026-11-10): `src/FE/src/app/shared/pipes/format/format-core.ts`, chuỗi `new Intl.NumberFormat(locale, options)`; hai lệnh tự rà ở §5.5 không in dòng nào. Đường đọc mã ngôn ngữ ngoài seam (chốt 2026-11-10, đối chiếu cùng ngày): `src/FE/src/app/core/config/core-i18n.ts`, chuỗi `export function injectCoreLocale(): string {`; `src/FE/src/app/shared/pipes/format/format-pipes.ts`, chuỗi `locale: injectCoreLocale(),` | — |
> | §3.7, §4.1 token tầng component ([ADR-0138](../adr/0138-token-tang-component-doc-kem-mac-dinh-tu-partial-canh-component-core-khong-gan-o-root-hay-host-siet-ngan-sach-initial.md), chốt 2026-11-11) — đã chuyển xong (đọc mã 2026-11-11): mỗi component có token tầng component có partial `src/FE/src/app/shared/components/<tên>/_token.scss`, ví dụ `button/_token.scss`, chuỗi `$primary-bg: var(--core-button-primary-bg,`; `ls src/FE/src/styles/_tp-*.scss` không có tệp; `grep -c "@use 'tp-" src/FE/src/styles/styles.scss` in `0` | — |
> | §3.7 khung ô dùng chung và hàm dò token (chốt 2026-11-11, đọc mã cùng ngày): khung dùng chung đã về mã (đọc 2026-11-11): `src/FE/src/app/shared/components/form-field/_form-field-khung.scss`, chuỗi `@mixin o-khung`; picker đứng riêng `@include` nó — `src/FE/src/app/shared/components/date-picker/date-picker.component.scss`, chuỗi `@include khung.o-khung(`. Một hàm dò dùng chung — 🚧 đã chốt dời xuống `core/` (người dùng chốt 2026-11-22), đang thi công, test chưa chạy: hôm nay ở `src/FE/src/app/core/theme/do-token.testing.ts`, chuỗi `export function giaTriToken(`; lệnh `grep -rln 'function giaTriToken(' src/FE/src` chỉ in tệp đó; lệnh `grep -rln "shared/components/do-token" src/FE/src` không in gì | Spec ở `shared/` và `core/` chạy xanh với đường import mới |
> | **Chưa đối chiếu:** §1–§4 (trừ đoạn `ViewEncapsulation.None` của §4.2), §5.1–§5.4, phần còn lại của §6.3, §8–§10 (trừ các kiểu mang neo ở §9); mẫu `FormNguoiDungPage` ở §6.1; F23 chưa có section ([`../wiki-core/fe/trien-khai/05-gate.md`](../wiki-core/fe/trien-khai/05-gate.md) §3.1) | Đối chiếu từng mục rồi mới lật `verified:` |
>
> **Nguồn giao diện duy nhất là [`../Design/`](../Design/)**; khi hai bên lệch, `Design/` thắng.

---

## 1. Angular — khuôn bắt buộc cho mọi code mới

Stack: **Angular standalone + signals**, **Angular CDK**, **ngx-translate**; component dùng chung tự dựng trên token CSS ba tầng, không thư viện UI ([`../adr/0143-nguon-hinh-thuc-ios-don-gian-tu-dung-tren-token-va-cdk-bo-fiori-nxt-ha-co-tep-sinh-go-cong-cu-chep-mat-do-gon-menu-thu-hep.md`](../adr/0143-nguon-hinh-thuc-ios-don-gian-tu-dung-tren-token-va-cdk-bo-fiori-nxt-ha-co-tep-sinh-go-cong-cu-chep-mat-do-gon-menu-thu-hep.md), [`../adr/0144-gia-tri-token-chi-o-bang-may-doc-cua-design-md-bo-sinh-css-co-cong-khop-bang-icon-lucide-ten-on-dinh-phong-inter-khong-them-thu-vien-ui.md`](../adr/0144-gia-tri-token-chi-o-bang-may-doc-cua-design-md-bo-sinh-css-co-cong-khop-bang-icon-lucide-ten-on-dinh-phong-inter-khong-them-thu-vien-ui.md) quyết định 8). Phiên bản, toolchain: [`../adr/0028-toolchain-fe-va-ke-hoach-nang-cap.md`](../adr/0028-toolchain-fe-va-ke-hoach-nang-cap.md); file này **không** chép số phiên bản (hướng đã khoá `K47` ở [`../wiki-core/fe/16-nen-tang-va-nang-cap.md`](../wiki-core/fe/16-nen-tang-va-nang-cap.md)).

| Dùng | **Cấm** |
| --- | --- |
| Component standalone (`standalone: true`) | `NgModule` cho bất kỳ mục đích nào |
| `@if` / `@for` / `@switch` | `*ngIf` / `*ngFor` / `*ngSwitch` |
| `input()` / `input.required()` / `output()` | decorator `@Input()` / `@Output()` |
| `inject()` | tiêm qua tham số constructor |
| `signal()` / `computed()` / `effect()` | `BehaviorSubject` cho state của component |
| `model()` cho hai chiều | `@Input()` + `@Output()` đặt tên theo quy ước `xChange` |
| `viewChild()` / `contentChild()` hàm | decorator `@ViewChild()` |

### 1.1 Khuôn một component

```typescript
// components/the-nguoi-dung/the-nguoi-dung.component.ts
import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import type { NguoiDung } from '../../models/nguoi-dung.model';

@Component({
  selector: 'app-the-nguoi-dung',
  standalone: true,
  imports: [TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './the-nguoi-dung.component.html',
  styleUrl: './the-nguoi-dung.component.scss',
})
export class TheNguoiDungComponent {
  readonly nguoiDung = input.required<NguoiDung>();
  readonly chiTiet = input(false);

  readonly chon = output<string>();

  protected readonly chuCaiDau = computed(() =>
    this.nguoiDung().fullName.charAt(0).toUpperCase(),
  );

  protected phatChon(): void {
    this.chon.emit(this.nguoiDung().id);
  }
}
```

Ba điều bắt buộc:

1. **`ChangeDetectionStrategy.OnPush` cho mọi component.**
2. **`input.required()` khi input thật sự bắt buộc.**
3. **Thành viên chỉ dùng trong template để `protected`.**

> 📖 Lý do, bẫy, ví dụ mở rộng: [`fe-ui-conventions.md`](../wiki-core/fe/ly-do/fe-ui-conventions.md) §1.1

### 1.2 `@for` phải có `track` — luật F13

```html
@for (item of items(); track item.id) {
  <app-the-nguoi-dung [nguoiDung]="item" (chon)="moChiTiet($event)" />
} @empty {
  <p class="rong">{{ 'nguoiDung.trong.tieuDe' | translate }}</p>
}
```

`track` **bắt buộc về cú pháp** — thiếu là lỗi biên dịch, nên F13 do `ng build` ép. Cú pháp đúng chưa đủ:

| Biểu thức track | Đánh giá |
| --- | --- |
| `track item.id` | ✔ đúng — khoá ổn định của bản ghi |
| `track $index` | ⚠ chỉ đúng cho danh sách **không bao giờ** chèn/xoá/sắp xếp lại |
| `track item` | ✘ so sánh theo tham chiếu; mapper tạo object mới mỗi lần tải là render lại toàn bộ |

> 📖 Lý do, bẫy, ví dụ mở rộng: [`fe-ui-conventions.md`](../wiki-core/fe/ly-do/fe-ui-conventions.md) §1.2

### 1.3 `@if` và cách viết nhánh

```html
@if (dangTai()) {
  <app-skeleton-loader variant="text" [lines]="3" />
} @else if (loi()) {
  <app-empty-state
    variant="error"
    [title]="'nguoiDung.loi.taiThatBai' | translate"
    [actionLabel]="'chung.thuLai' | translate"
    (actionClicked)="tai()"
  />
} @else {
  @for (item of items(); track item.id) {
    <app-the-nguoi-dung [nguoiDung]="item" />
  } @empty {
    <app-empty-state variant="first-use" [title]="'nguoiDung.trong.tieuDe' | translate" />
  }
}
```

**Khoá i18n trong mẫu là khoá thật**, từ bảng Câu chữ ở [`../Design/Screens/10-nguoi-dung.md`](../Design/Screens/10-nguoi-dung.md) — spec màn là nguồn của câu chữ **và** khoá; file này không đặt khoá minh hoạ riêng.

**`@empty` của `@for` không thay được nhánh `@if (loi())`.**

> 📖 Lý do, bẫy, ví dụ mở rộng: [`fe-ui-conventions.md`](../wiki-core/fe/ly-do/fe-ui-conventions.md) §1.3

### 1.4 Cổng

```bash
# Luật F9 — không còn cú pháp Angular cũ.
# PASS khi không in ra dòng nào.
[ -d src/FE/src/app ] || { echo "F9: không có src/FE/src/app để quét"; exit 1; }
grep -rnE '\*ngIf|\*ngFor|\*ngSwitch|@Input\(\)|@Output\(\)|@ViewChild\(|NgModule' \
  src/FE/src/app --include='*.ts' --include='*.html'
```

Cổng quét **văn bản**: chú thích **gọi tên** cú pháp cũ, không gõ lại.

> 📖 Lý do, bẫy, ví dụ mở rộng: [`fe-ui-conventions.md`](../wiki-core/fe/ly-do/fe-ui-conventions.md) §1.4

### 1.5 Đặt tên và selector

| Loại | Tên file | Tên class | Selector |
| --- | --- | --- | --- |
| Page (smart) | `<ten>.page.ts` | `TenPage` | `<tt>-<ten>` |
| Component (dumb) | `<ten>.component.ts` | `TenComponent` | `<tt>-<ten>` |
| Component gắn lên phần tử native — chỉ khi spec cần ngữ nghĩa của chính phần tử đó | `<ten>.component.ts` | `TenComponent` | `<phần tử>[<tt>Ten]`, mỗi phần tử một vế: `button[coreButton], a[coreButton]` |
| Directive | `<ten>.directive.ts` | `TenDirective`; dưới `shared/`: `Core<Ten>` (đoạn *Tên lớp* dưới) | `<tt>Ten` (camelCase) |
| Directive gắn lên phần tử native | `<ten>.directive.ts`, cùng thư mục với component đi kèm nó | `TenDirective`; dưới `shared/`: `Core<Ten>` | `<phần tử>[<tt>Ten]`: `input[coreInput], textarea[coreInput], select[coreInput]` — lớp `CoreInput` ở `shared/components/form-field/src/form-field.ts` |
| Service | `<ten>.service.ts` | `TenService` | — |
| Mapper | `<ten>.mapper.ts` | hàm `mapTen()` | — |

**Tiền tố selector theo thư mục — định nghĩa gốc** — giá trị của `<tt>` trong bảng trên (chốt 2026-11-11, dòng *Tiền tố selector theo thư mục* ở [`../adr/nhat-ky-quyet-dinh.md`](../adr/nhat-ky-quyet-dinh.md)):

| Thư mục | `<tt>` | Ví dụ |
| --- | --- | --- |
| `shared/` — `shared/components/`, `shared/directives/`, `shared/pipes/` | `core` | Mọi component và directive dùng chung — tiền tố `core` giữ qua lượt viết lại hình thức ([ADR-0143](../adr/0143-nguon-hinh-thuc-ios-don-gian-tu-dung-tren-token-va-cdk-bo-fiori-nxt-ha-co-tep-sinh-go-cong-cu-chep-mat-do-gon-menu-thu-hep.md) quyết định 12): `core-busy-indicator`, và khung `core-app-shell`, `core-sidenav`, `core-topbar`; tên pipe dùng chung: `coreDate` |
| `platform/`, gốc ứng dụng, mã module | `app` | `app-root`, page và component của màn, trang trưng bày, pipe riêng của module |

**Tên pipe** mang `<tt>` của thư mục chứa nó, viết `<tt>Ten` camelCase như selector thuộc tính (chốt 2026-11-16, dòng *Tên pipe dùng chung theo tiền tố thư mục* ở [`../adr/nhat-ky-quyet-dinh.md`](../adr/nhat-ky-quyet-dinh.md)). Cổng: chưa có — review (`core-reviewer`) canh.

> ✅ **CÓ THẬT** (đối chiếu 2026-11-16): mọi pipe của `shared/pipes/format/` mang `core<Tên>` — `src/FE/src/app/shared/pipes/format/format-pipes.ts`, chuỗi `@Pipe({ name: 'coreDate' })`; `src/FE/src/app/shared/pipes/format/format-label-pipes.ts`, chuỗi `@Pipe({ name: 'coreMoney', pure: false })`. Mục *Phá vỡ* ở `CHANGELOG.md`, chuỗi `pipe của `shared/pipes/format/``.

**Tên lớp component mã riêng dưới `shared/components/` — định nghĩa gốc:** `Core<Tên>` viết PascalCase, không hậu tố `Component` — `CoreBusyIndicator`, `CoreIcon`, `CoreButton`, `CoreDialog`. Tên tệp và selector vẫn theo hai bảng trên. Cột *Tên class* `TenComponent` của bảng đầu áp cho `platform/`, gốc ứng dụng và mã module.

**Tên lớp directive mã riêng dưới `shared/` — định nghĩa gốc:** cùng khuôn, `Core<Tên>` không hậu tố `Directive`, cho mọi directive dưới `shared/directives/` và mọi directive mã riêng đặt cạnh component dưới `shared/components/` — `CoreHasPermission`, `CoreSort`, `CoreTooltip`, `CoreInput`, `CoreLiveRegion`. Tên tệp `<ten>.directive.ts` và selector `coreTen` giữ như hai bảng trên. Cột *Tên class* `TenDirective` áp cho `platform/`, gốc ứng dụng và mã module. Lý do như component: một thư mục một khuôn tên, và mã sinh gọi tới directive riêng bằng tên lớp (chốt 2026-11-12, dòng *Tên lớp directive mã riêng dưới `shared/`* ở [`../adr/nhat-ky-quyet-dinh.md`](../adr/nhat-ky-quyet-dinh.md)). 🚧 **ĐÃ CHỐT — ĐANG THI CÔNG** (đọc mã 2026-11-12): có thật — `src/FE/src/app/shared/components/table/src/table.ts`, chuỗi `export class CoreSort`; `src/FE/src/app/shared/components/form-field/src/form-field.ts`, chuỗi `export class CoreInput`. Còn khuôn cũ — `src/FE/src/app/shared/directives/has-permission.directive.ts`, chuỗi `export class HasPermissionDirective`, nơi dùng ở `src/FE/src/app/platform/quan-tri/vai-tro/pages/danh-sach/danh-sach-vai-tro.page.ts` và `src/FE/src/app/platform/quan-tri/nguoi-dung/pages/chi-tiet/chi-tiet-nguoi-dung.page.ts`, chuỗi `HasPermissionDirective,`. Sẽ thành `CoreHasPermission` ở lô 2 — `frontend-expert`, cùng lượt đổi tên lớp hai nơi dùng và spec; selector `[coreHasPermission]` đã đúng. Cổng: chưa có — review (`core-reviewer`) canh. Lý do: mã sinh gọi tới component riêng bằng tên lớp, nên một thư mục chỉ mang một khuôn tên (chốt 2026-11-12, dòng *Tên lớp mã riêng dưới `shared/`* ở [`../adr/nhat-ky-quyet-dinh.md`](../adr/nhat-ky-quyet-dinh.md)). 🚧 **ĐÃ CHỐT — ĐANG THI CÔNG** (đọc mã 2026-11-12): có thật — `src/FE/src/app/shared/components/busy-indicator/busy-indicator.component.ts`, chuỗi `export class CoreBusyIndicator`; `src/FE/src/app/shared/components/icon/icon.component.ts`, chuỗi `export class CoreIcon`. Còn khuôn cũ ở thư mục chưa thay — `src/FE/src/app/shared/components/footer/footer.component.ts`, chuỗi `export class FooterComponent`. Sẽ thành `Core<Tên>` ở lô 2 — `frontend-expert`, cùng lượt thay thư mục đó. Cổng: chưa có — review (`core-reviewer`) canh. ESLint khai tiền tố theo thư mục: mỗi tiền tố một khối `files` ở `eslint.config.js`, cả `@angular-eslint/component-selector` lẫn `directive-selector`. 🚧 **ĐÃ CHỐT — ĐANG THI CÔNG** (đọc mã 2026-11-11): một tiền tố `app` cho mọi thư mục — `src/FE/eslint.config.js`, chuỗi `prefix: 'app',`; mọi selector dưới `shared/` mang `app`, như `src/FE/src/app/shared/components/button/button.component.ts`, chuỗi `selector: 'button[appButton]`. Sẽ thành bảng trên ở lô 2 — `frontend-expert`, cùng lượt đổi nơi dùng, harness, neo lưới.

Selector component có hai dạng, phần tử và thuộc tính, và giữ qua lượt viết lại hình thức (ADR-0143 quyết định 12); rule `component-selector` nhận hai dạng, `type: 'element'` và `type: 'attribute'` — ✅ CÓ THẬT (đối chiếu 2026-11-10): `src/FE/eslint.config.js`, chuỗi `type: 'attribute',`.

**Tên tiếng Việt không dấu cho định danh miền nghiệp vụ** (`NguoiDung`, `PhanQuyen`); định danh kỹ thuật giữ tiếng Anh (`input`, `signal`, `PagedList`). Không trộn hai thứ trong cùng một danh từ.

---

## 2. Thư viện chuyên dụng — chỉ vào qua component của Core

### 2.1 Luật

> **Component dùng chung tự dựng ở `shared/components/`. Thư viện chuyên dụng, khi có, chỉ được bọc bên trong một component của Core** — màn chỉ thấy `app-*` và API của Core; kiểu, sự kiện, tên slot của thư viện không lọt ra ngoài. Mỗi thư viện một ADR, vì đó là thêm phụ thuộc ngoài ([`../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md`](../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) quyết định 6).

Ranh giới, thư mục theo cột "Nền": [`../wiki-core/fe/05-component-library.md`](../wiki-core/fe/05-component-library.md) §2, §3. Component Design ghi **tự dựng** nằm ở `shared/components/`. Luật F5 và F24 *Hết áp dụng* ở [`../RULES-FE.md`](../RULES-FE.md).

> 📐 **ĐÍCH ĐẾN — CHƯA THI CÔNG.** Chưa ca thư viện chuyên dụng nào — mục `dependencies` của `src/FE/package.json` không khai thư viện UI nào ngoài `@angular/cdk` (đối chiếu 2026-11-10).

> 📖 Lý do, bẫy, ví dụ mở rộng: [`fe-ui-conventions.md`](../wiki-core/fe/ly-do/fe-ui-conventions.md) §2.1

### 2.2 Chỗ được import thư viện — theo ADR của từng ca

Không có allowlist chung. ADR của mỗi thư viện chuyên dụng chốt thư mục của component bọc nó và luật giới hạn chỗ import thư viện, bằng mã luật mới. Ba ca trở lên cần cùng một kiểu giới hạn thì gộp thành một luật chung (ADR-0131, *Điều kiện xét lại* 3).

> 📖 Lý do, bẫy, ví dụ mở rộng: [`fe-ui-conventions.md`](../wiki-core/fe/ly-do/fe-ui-conventions.md) §2.2

### 2.3 Vì sao bọc — và cái giá của việc bọc

🛑 **Bọc không phải là chuyển tiếp mọi thuộc tính.** Bọc đúng là **thu hẹp**: phơi đúng những gì sản phẩm cần, đặt tên theo API ở spec component của `Design/` (`sortDescending`, không phải `sortOrder` của thư viện), giấu phần còn lại.

> 📖 Lý do, bẫy, ví dụ mở rộng (gồm phép thử nhanh để biết một bọc có hẹp đúng cách): [`fe-ui-conventions.md`](../wiki-core/fe/ly-do/fe-ui-conventions.md) §2.3

### 2.4 Khi chưa có component cần

Thứ tự ưu tiên, không đảo:

1. Ghép từ component dùng chung đang có dưới `shared/components/`.
2. Viết spec ở `docs/Design/` trước, rồi dựng component từ spec — thủ tục dựng và lượt thay: [`../wiki-core/fe/05-component-library.md`](../wiki-core/fe/05-component-library.md) §11.
3. Component khó mà tự dựng trên CDK không đủ: bọc một thư viện chuyên dụng bên trong một component của Core, theo §2.1 — một ADR.

> 📖 Lý do, bẫy, ví dụ mở rộng: [`fe-ui-conventions.md`](../wiki-core/fe/ly-do/fe-ui-conventions.md) §2.4

---

## 3. Design token — màu khai một chỗ

### 3.1 Luật F71

> **F71 — Style chỉ đọc token: không màu literal (hex hay hàm màu), không `px` khác `0`, `1`.** Phạm vi đầy đủ, phần cổng canh và phần review canh: dòng F71 ở [`../RULES-FE.md`](../RULES-FE.md) §7.

```scss
// ✔ đúng
.the {
  background: var(--color-surface);
  border: 1px solid var(--color-border-subtle);
  color: var(--color-text);
  box-shadow: var(--shadow-1);
}
```

> 📖 Lý do, bẫy, ví dụ mở rộng: [`fe-ui-conventions.md`](../wiki-core/fe/ly-do/fe-ui-conventions.md) §3.1

### 3.2 Miễn trừ theo CÚ PHÁP, không theo GIÁ TRỊ

🛑 **Không bao giờ miễn trừ theo giá trị.**

Dạng duy nhất được tha là đọc token ra rồi pha alpha: `rgb(var(--x) / a)`. Bộ dò gỡ dạng đó khỏi dòng **rồi mới hỏi lại** phần còn lại, không loại cả dòng. Ngoài dạng đó, miễn trừ chỉ theo tệp nêu tên ở bảng của [`../wiki-core/fe/trien-khai/05-gate.md`](../wiki-core/fe/trien-khai/05-gate.md) §8.4 — không có lối miễn từng dòng.

> 📖 Lệnh chạy tay và bẫy khi hiện thực bộ dò: [`../wiki-core/fe/trien-khai/05-gate.md`](../wiki-core/fe/trien-khai/05-gate.md) §8.4, §8.5

> 📖 Lý do, bẫy, ví dụ mở rộng: [`fe-ui-conventions.md`](../wiki-core/fe/ly-do/fe-ui-conventions.md) §3.2

### 3.3 Nơi duy nhất được giữ literal

`src/styles/_nguyen-thuy.scss` — tầng primitive — là tệp duy nhất mang literal màu ([`../adr/0132-nen-giao-dien-nxt-token-ba-tang-mot-mat-do-gon-layer-khai-mot-lan-lop-noi-top-layer-font-plus-jakarta-icon-tabler-chep-vao-repo.md`](../adr/0132-nen-giao-dien-nxt-token-ba-tang-mot-mat-do-gon-layer-khai-mot-lan-lop-noi-top-layer-font-plus-jakarta-icon-tabler-chep-vao-repo.md) quyết định 2). Cổng F71 miễn đúng các tệp nêu tên ở bảng của [`../wiki-core/fe/trien-khai/05-gate.md`](../wiki-core/fe/trien-khai/05-gate.md) §8.4, **không** miễn cả thư mục.

> ✅ CÓ THẬT (đối chiếu 2026-11-10): section `F71` của `scripts/fe-gate.sh` — bộ dò `scripts/fe-do-gia-tri-viet-cung.mjs` chạy trên `src/FE` với đủ bảng §8.4 — in `OK`, dòng tổng `màu: 0 · px: 0`: không literal màu nào ngoài `_nguyen-thuy.scss`, không `px` khác `0`, `1` nào ngoài các tệp miễn `px` của bảng đó. Trạng thái luật: dòng F71 của [`../RULES-FE.md`](../RULES-FE.md).

```scss
// src/styles/_nguyen-thuy.scss — tệp duy nhất trong src/ được mang literal màu
:root {
  /* Mỗi token primitive ở docs/Design/DESIGN.md chiếm đúng một dòng:   <tên token>: <giá trị>;
     Giá trị theo theme nằm ở tầng ngữ nghĩa, không ở tệp này.
     Danh sách KHÔNG chép sang tài liệu nào — kể cả file này. */
}
```

🛑 **Khối trên cố ý rỗng** — dạy **hình dạng**, không dạy nội dung.

File này **không được** chứa một dòng `--token: giá-trị` nào — luật **D30** ở [`../RULES.md`](../RULES.md).

> 📖 Lý do, bẫy, ví dụ mở rộng: [`fe-ui-conventions.md`](../wiki-core/fe/ly-do/fe-ui-conventions.md) §3.3

### 3.4 Chiều cập nhật — `Design/` là nguồn, code đuổi theo

```
docs/Design/  ──(người quyết định thiết kế sửa)──▶  tệp token (§3.3, §3.7)  ──▶  component
```

Không có chiều ngược. Cần màu mới:

1. Thêm token vào [`../Design/DESIGN.md`](../Design/DESIGN.md) kèm tên và ngữ cảnh dùng.
2. Thêm biến vào tệp token của đúng tầng: nguyên thuỷ, ngữ nghĩa ở `src/styles/` ([`../adr/0132-nen-giao-dien-nxt-token-ba-tang-mot-mat-do-gon-layer-khai-mot-lan-lop-noi-top-layer-font-plus-jakarta-icon-tabler-chep-vao-repo.md`](../adr/0132-nen-giao-dien-nxt-token-ba-tang-mot-mat-do-gon-layer-khai-mot-lan-lop-noi-top-layer-font-plus-jakarta-icon-tabler-chep-vao-repo.md) quyết định 2); tầng component ở partial `_token.scss` của component (§3.7).
3. Dùng `var(--ten-token)` trong component — token tầng component của chính nó thì qua partial (§3.7).

> ⚠️ **Đừng chép danh sách token vào file này hay tài liệu nào khác.**

> 📖 Lý do, bẫy, ví dụ mở rộng: [`fe-ui-conventions.md`](../wiki-core/fe/ly-do/fe-ui-conventions.md) §3.4

### 3.5 Theme trước paint và font — định nghĩa gốc

Cơ chế `data-core-color` và mặc định sáng thuộc [`../Design/DESIGN.md`](../Design/DESIGN.md) §8; hợp đồng thuộc tính theo [ADR-0143](../adr/0143-nguon-hinh-thuc-ios-don-gian-tu-dung-tren-token-va-cdk-bo-fiori-nxt-ha-co-tep-sinh-go-cong-cu-chep-mat-do-gon-menu-thu-hep.md) quyết định 3. Mục này chỉ khai **cách thi công**.

| Quyết định | Nội dung |
| --- | --- |
| Áp theme **trước paint** | `index.html` có **đúng một** script nội tuyến, đặt trong `<head>` trước mọi `<link rel="stylesheet">`: đọc `localStorage` khoá `theme`, đặt `data-core-color` trên `<html>` |
| Giá trị lưu ↔ thuộc tính | Giá trị lưu giữ ba lựa chọn `'light'`, `'dark'`, `'system'`. `'dark'` → `dark`; `'system'` → `auto` — khối `[data-core-color="auto"]` theo hệ điều hành; `'light'`, vắng hoặc giá trị lạ → `light`. Thuộc tính luôn có mặt ([`../wiki-core/fe/04-design-token-system.md`](../wiki-core/fe/04-design-token-system.md) §4.3) |
| Đọc `localStorage` | Bọc `try/catch`; ném lỗi ⇒ coi như vắng ([`../wiki-core/fe/14-security.md`](../wiki-core/fe/14-security.md) §6.3) |
| CSP cho script đó | Qua **hash** `'sha256-…'` trong `script-src`; **không** `'unsafe-inline'`. Script đổi một ký tự thì hash đổi — tính lại và cập nhật header ở tầng phục vụ ([`../wiki-core/fe/14-security.md`](../wiki-core/fe/14-security.md) §4) |
| `ThemeService` ở `core/theme/` | Đọc/ghi **cùng** khoá `localStorage` và **cùng** thuộc tính; không áp lại lúc khởi động — script đã áp |
| Font | `@font-face` khai ở `src/styles/_font.scss`; tệp ở `src/FE/public/fonts/`, tự phục vụ, **không CDN**, không gói npm; họ sans là một tệp biến thiên trục `wght` cho mỗi dải `latin`, `vietnamese` — thang cân nặng của token quyết nét được dùng, không giới hạn nét nạp ([`../Design/DESIGN.md`](../Design/DESIGN.md) §3.1; [`../adr/0132-nen-giao-dien-nxt-token-ba-tang-mot-mat-do-gon-layer-khai-mot-lan-lop-noi-top-layer-font-plus-jakarta-icon-tabler-chep-vao-repo.md`](../adr/0132-nen-giao-dien-nxt-token-ba-tang-mot-mat-do-gon-layer-khai-mot-lan-lop-noi-top-layer-font-plus-jakarta-icon-tabler-chep-vao-repo.md) quyết định 13) |

```html
<!-- index.html — script nội tuyến DUY NHẤT; CSP cho phép bằng hash của đúng nội dung này -->
<script>
  (function () {
    var t = null;
    try {
      t = localStorage.getItem('theme');
    } catch (e) {}
    document.documentElement.setAttribute(
      'data-core-color',
      t === 'dark' ? 'dark' : t === 'system' ? 'auto' : 'light',
    );
  })();
</script>
```

✅ CÓ THẬT (đối chiếu 2026-11-12): `src/FE/src/index.html`, chuỗi `t === 'dark' ? 'dark' : t === 'system' ? 'auto' : 'light',`; `src/FE/src/app/core/theme/theme.service.ts`, chuỗi `preference === 'system' ? 'auto' : preference`. Hash của script trong `Caddyfile`, chuỗi `'sha256-2OXsrKyFYY3svsk+v0//ujLxyIAbp4U5M96HBRnR9Sg='`, khớp nội dung script ngày đó.

> 📖 Lý do, bẫy, ví dụ mở rộng: [`fe-ui-conventions.md`](../wiki-core/fe/ly-do/fe-ui-conventions.md) §3.5

### 3.6 CSS của component đọc token nào

| Được đọc | Không đọc |
| --- | --- |
| Token tầng component của chính nó — `--core-<tên thư mục component>-…` | Tầng nguyên thuỷ |
| Mọi token tầng ngữ nghĩa — nhóm ở danh sách đóng của [`../Design/DESIGN.md`](../Design/DESIGN.md) §1 | Token tầng component của component khác — trừ chỗ có tên ở §3.7, hàng *Đọc ngoài thư mục chủ* |

- Component cha đặt `--core-icon-size` trên phần tử của mình để đổi cỡ icon lồng bên trong: đó là ghi đè một bí danh, không phải đọc ([`../Design/DESIGN.md`](../Design/DESIGN.md) §1). "Cha" là component **gần icon nhất** có phép gán — giá trị đi bằng kế thừa nên phép gán gần hơn thắng. `Button` gán `--core-icon-size` trên chính phần tử chủ (`button.component.scss`, chuỗi `--core-icon-size: #{tp.$icon-size};`), nên tổ tiên của nút gán `--core-icon-size` thì icon trong nút **không** đổi; đường đổi từ ngoài là `--core-button-icon-size`. Ca ghim: `src/FE/src/app/shared/components/ghi-de-token-tang-component.spec.ts`, nhóm chuỗi `(d) --core-icon-size: thứ tự ưu tiên`.
- **Gán lại token ngữ nghĩa cho cây con — chỉ ở chỗ có tên dưới đây;** chỗ mới cần một dòng ở `nhat-ky-quyet-dinh.md` trước mã. Phép gán chỉ đổi chỗ đọc thẳng token đó: token suy ra đã giải ở `:root` nên giữ giá trị gốc — `--core-color-primary-base` và màu trộn từ nó không theo (ADR-0132 quyết định 3). Chỗ có tên, ✅ CÓ THẬT (đối chiếu 2026-11-23), chỉ trên nhánh dự án (ADR-0170): phần đầu thanh trên nằm trên cột thanh bên gán `--core-focus-ring-color` bằng `--core-focus-ring-color-sidebar` — `src/FE/src/app/shared/components/app-shell/topbar.component.scss`, chuỗi `--core-focus-ring-color: #{tp.$sidenav-focus-ring};` — để nút ☰ và nội dung chiếu vào khe `[coreTopbarStart]` có vòng focus ≥ 3:1 trên nền tối (`DESIGN.md` §12.6). Lệnh rà, PASS khi chỉ in chỗ có tên: `grep -rnE '^[[:space:]]*--core-(color|elevation|focus|surface|space|size|radius|border-width|typography|font-family|motion|z|layout|opacity)-[a-z0-9-]+[[:space:]]*:' src/FE/src/app --include='*.scss'`
- Mã component đọc nguyên thuỷ hay đọc token component khác thì sửa: sang token ngữ nghĩa đúng vai; không vai nào khớp thì sang token tầng component của chính nó, khai ở `DESIGN.md` trước mã.
- Ép: lệnh dò đọc nguyên thuỷ ở [`../Design/DESIGN.md`](../Design/DESIGN.md) §1; đọc token component khác thì review canh — người review đọc từng `var(--core-…)` trong tệp style của component.

Quyết định và phương án đã loại: [`../adr/0133-css-component-doc-moi-token-ngu-nghia-khong-doc-nguyen-thuy-khong-doc-token-component-khac.md`](../adr/0133-css-component-doc-moi-token-ngu-nghia-khong-doc-nguyen-thuy-khong-doc-token-component-khac.md).

### 3.7 Mặc định của token tầng component — partial `_token.scss` cạnh component

🚧 **ĐÃ CHỐT — ĐANG THI CÔNG.** Hôm nay tầng component còn khai ở `src/styles/` — hàng §3.7 của bảng đầu tệp. Mã mới và lượt chuyển viết theo mục này. Vì sao, và các phương án đã loại: [`../adr/0138-token-tang-component-doc-kem-mac-dinh-tu-partial-canh-component-core-khong-gan-o-root-hay-host-siet-ngan-sach-initial.md`](../adr/0138-token-tang-component-doc-kem-mac-dinh-tu-partial-canh-component-core-khong-gan-o-root-hay-host-siet-ngan-sach-initial.md). Luật: F73 ở [`../RULES-FE.md`](../RULES-FE.md).

| Việc | Cách viết |
| --- | --- |
| Token tầng component không có giá trị khai trong Core | Không gán `--core-<tên thư mục>-…` ở `src/styles/`, ở `:root`, ở `:host` hay ở selector nào trong stylesheet của chính component. Mặc định nằm ở chỗ đọc, dạng `var(<token>, <bí danh>)`, nên giá trị gán ở `:root`, ở phần tử tổ tiên hay trên chính phần tử vẫn tới component bằng kế thừa |
| Một partial mỗi thư mục component | `shared/components/<tên>/_token.scss`: chỉ biến Sass, mỗi token một dòng, bí danh đúng cột *Bí danh* của [`../Design/DESIGN.md`](../Design/DESIGN.md) §12.5. Partial không phát CSS, nên `@use` nó ở bao nhiêu stylesheet cũng không nhân CSS |
| Đọc qua biến của partial | Mọi stylesheet trong thư mục `@use './token' as tp;` rồi đọc `tp.$<tên>`. Không viết `var(--core-<tên thư mục>-…)` ngoài partial: thiếu phần mặc định thì thuộc tính mất giá trị khi không ai ghi đè, và build vẫn xanh |
| Nội suy trong giá trị custom property | Sass không tính biểu thức trong giá trị custom property: viết `#{tp.$<tên>}`. Quên `#{}` thì CSS ra nguyên chữ `tp.$<tên>` — build vẫn xanh |
| Bí danh tới một token tầng component khác của chính nó | Trỏ tới biến kia trong cùng partial, qua nội suy |
| Đọc ngoài thư mục chủ | Chỉ ở chỗ có tên dưới đây, mỗi chỗ một dòng `@use` mà lệnh 4 in ra. (1) `src/styles/_lop-noi.scss` — CSS của phần tử CDK dựng quanh `Dialog`, `Drawer`, ngoài mọi view — `@use` partial của hai component đó. (2) Hai chỗ đọc chéo ADR-0138 quyết định 3 kê tên: `pagination` đọc `form-field`, trang ma trận phân quyền đọc `table`. (3) `date-picker` đứng ngoài `app-form-field` vẽ khung ô bằng mixin của partial `form-field/_form-field-khung.scss`, `@use` từ `date-picker.component.scss`: khung ô có một định nghĩa và `FormField` làm chủ; picker không viết `var(--core-form-field-…)` nào, không khai biến khung riêng (dòng 2026-11-11 ở [`../adr/nhat-ky-quyet-dinh.md`](../adr/nhat-ky-quyet-dinh.md)). Chỗ mới là trái §3.6 cho tới khi một quyết định ghi tên nó vào hàng này |
| Gán token tầng component của component khác | Vẫn được, trong `@layer core.components`: cha đặt `--core-icon-size` trên phần tử của mình; thanh hành động đặt `--core-button-secondary-*` lên nút của nó. Đó là gán, không phải đọc (§3.6) |
| Test đọc token theo tên | Phần tử dò đặt ngoài component không giải được token tầng component — token không có giá trị khai, và `var()` không giải được thì thuộc tính lặng lẽ nhận giá trị như khi không đặt. Spec và lưới giao diện so với bí danh ngữ nghĩa ở `DESIGN.md` §12.5, qua hàm dò dùng chung: `giaTriToken` ở `core/theme/do-token.testing.ts` cho spec ở `core/` lẫn `shared/` — spec import thẳng từ tệp đó, không qua tệp tái xuất nào; `docToken`, `docDo` ở `e2e/ha-tang/lop-a/chung.ts` cho lưới. Hàm dò ném lỗi khi token không có giá trị khai trên phần tử dò — token tầng component đã chuyển, hay tên sai. Spec không viết hàm dò riêng |

```scss
// shared/components/button/_token.scss — chỉ biến Sass, không phát CSS; mỗi token một dòng
$gap: var(--core-button-gap, <bí danh ở DESIGN.md §12.5>);
$secondary-bg: var(--core-button-secondary-bg, <bí danh ở DESIGN.md §12.5>);
```

```scss
// shared/components/button/button.component.scss
@use './token' as tp;

@layer core.components {
  :host {
    --button-bg: #{tp.$secondary-bg}; // giá trị custom property: nội suy
    gap: tp.$gap; // thuộc tính thường: đọc thẳng
    background-color: var(--button-bg);
  }
}
```

**Lệnh tự rà F73**, chạy ở gốc repo. Lệnh 1 chỉ PASS sau lượt chuyển cuối của ADR-0138; lệnh 2, 3 PASS khi không in gì; lệnh 4 PASS khi in đúng những chỗ hàng *Đọc ngoài thư mục chủ* kê tên.

```bash
# 1. Không tệp nào dưới src/styles/ và không stylesheet nào của chính component gán token tầng component của nó
for d in src/FE/src/app/shared/components/*/; do c=$(basename "$d"); p=$c; [ "$c" = layout ] && p='layout-(flow|grid)'; grep -rnE --include='*.scss' -e "^[[:space:]]*--core-$p-[a-z0-9-]+[[:space:]]*:" src/FE/src/styles "$d"; done
# 2. Không đọc thẳng token tầng component của chính nó ngoài partial
for d in src/FE/src/app/shared/components/*/; do c=$(basename "$d"); p=$c; [ "$c" = layout ] && p='layout-(flow|grid)'; grep -rnE --include='*.scss' --exclude='_token.scss' -e "var\(--core-$p-[a-z0-9-]+" "$d"; done
# 3. Biến Sass trong giá trị custom property mà không nội suy
grep -rnE --include='*.scss' -e '^[[:space:]]*--[a-z0-9-]+[[:space:]]*:[^#]*[a-z-]+\.\$[a-z]' src/FE/src
# 4. Stylesheet @use tệp của thư mục khác — partial token hay partial khung; đường dẫn có `/` mà không mở bằng `./`
grep -rnE --include='*.scss' -e "@use '(\.\./|[^.'][^']*/)" src/FE/src
```

Điểm mù: lệnh 3 bỏ sót dòng đã có một chỗ nội suy đúng đứng trước chỗ quên nội suy; lệnh 2 không thấy token đọc trong chuỗi style của `.ts`, `.html`.

---

## 4. Tổ chức file style

### 4.1 Bốn nhóm, bốn file

```
src/styles/
├── _tokens.scss      # token cũ — màu, bóng, vòng focus, họ chữ là bí danh var() tới token mới; hình học giữ giá trị (ADR-0132 quyết định 7)
├── _typography.scss  # họ chữ, cỡ chữ, cân nặng, chiều cao dòng
├── _spacing.scss     # thang khoảng cách, breakpoint
└── styles.scss       # điểm vào: @use các file trên + reset + lớp tiện ích toàn cục
```

Token tầng nguyên thuỷ và ngữ nghĩa là CSS dưới `src/FE/src/styles/` do một bộ sinh đọc bảng máy đọc ở `DESIGN.md` phát ([`../adr/0144-gia-tri-token-chi-o-bang-may-doc-cua-design-md-bo-sinh-css-co-cong-khop-bang-icon-lucide-ten-on-dinh-phong-inter-khong-them-thu-vien-ui.md`](../adr/0144-gia-tri-token-chi-o-bang-may-doc-cua-design-md-bo-sinh-css-co-cong-khop-bang-icon-lucide-ten-on-dinh-phong-inter-khong-them-thu-vien-ui.md) quyết định 1–3). Tầng component không ở `src/styles/`: mặc định của nó ở partial `_token.scss` trong thư mục component — §3.7. CSS toàn cục chỉ giữ nền: nguyên thuỷ, ngữ nghĩa, font, câu khai `@layer`, reset, base, lớp tiện ích, và token cũ tới khi người đọc cuối của chúng được thay.

Hai thứ quanh lớp nổi **không** là CSS toàn cục của repo:

- **CSS cấu trúc của lớp nổi CDK** — khung chứa, pane, nền che — không có tệp trong repo. CDK tự nạp lúc chạy, vào lớp `cdk-overlay` mà câu khai `@layer` đặt đầu: `src/FE/src/styles/sinh-lop.css`, chuỗi `@layer cdk-overlay, core.reset`.
- **Nhịp chuyển động dùng chung của lớp nổi neo** nằm ở `src/FE/src/app/shared/components/_lop-noi-neo.scss`. Đó là một partial SCSS chỉ chứa mixin, tự nó không phát ra CSS. Stylesheet của từng lớp nổi — menu, ô chọn, popover, bảng chọn ngày — `@include` mixin vào luật của chính mình, nên CSS sinh ra thuộc stylesheet component và theo luật F55 như mọi luật khác của stylesheet đó.

Chỉ trên hai nhánh `projects/trung-tam-day-them/dev`, `projects/manager-green/dev`, danh sách thêm hai tệp ([ADR-0173](../adr/0173-nhanh-du-an-chuyen-dong-muc-ro-tran-350-ms-chieu-ra-theo-duong-dong-cua-cdk-chuyen-trang-view-transitions-goc-do-tren-gpu-vuot-ngan-sach-thi-giam-dung-cho.md)). Cả hai không thuộc luật F55 — luật đó chỉ cho stylesheet của component:

- **CSS của chuyển trang** ở `_chuyen-trang.scss`, quyết định 5 — phương án F, chỉ chiều vào, không View Transitions, không phần tử giả `::view-transition-*`. Gồm phần trượt của phần tử chủ của màn mà router chèn sau `<router-outlet>` trong vùng nội dung của khung, chọn bằng `.core-app-shell__main > router-outlet ~ *`, và phần mờ lần lượt của khối mang dấu `data-core-khoi-vao` — §4.6. Phần tử chủ của màn nằm ngoài tầm stylesheet đóng gói của mọi component. Đổi lớp `core-app-shell__main` hay chỗ đặt `<router-outlet>` thì sửa tệp này cùng lượt.
- **Mờ chéo khung chờ → nội dung** ở `_mo-cheo.scss`, vai *Skeleton → nội dung* của `DESIGN.md` §7. Gồm keyframe dùng chung `core-mo-cheo-ra`, `core-mo-cheo-vao`, chỉ chạy `opacity`, và luật trên hai dấu `data-core-skeleton-ra`, `data-core-mo-vao` — §4.6. Hàm gắn dấu nằm ở `src/FE/src/app/shared/components/skeleton/src/chieu-ra.ts`; dấu gắn được lên phần tử của bất kỳ component hay màn nào, nên luật trên dấu không có chủ là một stylesheet component.

Ngưỡng dòng cho từng file: [`fe-architecture.md`](fe-architecture.md) §5.

> 📖 Lý do, bẫy, ví dụ mở rộng: [`fe-ui-conventions.md`](../wiki-core/fe/ly-do/fe-ui-conventions.md) §4.1

### 4.2 Style của component

Style nằm trong `styleUrl` của chính component — không khai `styles` nội tuyến trong `@Component`. Style chạm phần tử chủ thì dùng `:host`. Bốn luật:

1. **Không `::ng-deep`.** Component dùng chung cần cho nơi dùng đổi hình thức thì mở token tầng component hay slot, không cho nơi dùng chạm vào bên trong nó.
2. **Không `!important`** trừ khi kèm chú thích nói rõ đè cái gì và vì sao không đè được bằng độ ưu tiên chọn lọc; thiếu chú thích là finding trong review.
3. **Không selector theo thẻ trần** (`div`, `span`) ở cấp cao. Đặt lớp có tên.
4. **`ViewEncapsulation.None` chỉ khi component phải đặt style lên nội dung chiếu qua `<ng-content>`** — phần tử đó mang thuộc tính đóng gói của trang chiếu nó, nên style đóng gói của component không chạm tới, còn `::ng-deep` bị luật 1 cấm. Style chỉ chạm phần tử chủ thì không cần `None`. Component tắt đóng gói phải đủ ba điều kiện (luật F55):
   - Mọi selector cấp cao nhất trong stylesheet của nó mở đầu bằng **selector phần tử của chính component** — tức style chỉ có hiệu lực trong cây DOM của component. Cách viết: bọc cả tệp trong một khối `core-<tên> { … }`. Ngoại lệ có tên duy nhất: phần tử nằm ngoài cây DOM của phần tử chủ — đoạn *Ngoại lệ của điều kiện đầu* ngay dưới.
   - Chú thích ở `@Component` nói style chạm phần tử chiếu nào, và vì sao.
   - Style vẫn nằm trong `styleUrl`.

**Ngoại lệ của điều kiện đầu — phần tử ngoài cây DOM của phần tử chủ** (người dùng chốt 2026-11-22). Selector mở đầu bằng selector phần tử của component không với tới phần tử nằm ngoài cây DOM của phần tử chủ. Luật vẽ phần tử đó mở đầu bằng lớp thay cho selector phần tử khi đủ ba điều kiện — thiếu một là finding:

1. Phần tử thuộc một trong các loại dưới, không loại nào khác. Phần tử nằm trong cây DOM của phần tử chủ không thuộc ngoại lệ, kể cả khi viết gốc lớp tiện hơn.

   | Loại | Phần tử | Gốc của selector | Ví dụ dưới `src/FE/src/app/shared/components/` |
   | --- | --- | --- | --- |
   | (a) Lớp phủ CDK | Phần tử CDK dựng ngoài phần tử chủ — pane, nền che — nhận lớp qua `panelClass`, `backdropClass`; nội dung đưa vào lớp phủ qua `ng-template`, `TemplatePortal`, `ComponentPortal` | Lớp ở `panelClass`, `backdropClass`, hay lớp ở một phần tử bất kỳ của nội dung đó — phần tử gốc hay phần tử con. Lớp còn gắn trên phần tử trong cây DOM của phần tử chủ thì không đứng một mình làm gốc: ghép sau một lớp chỉ có trong lớp phủ, như `.core-filter-chips__pane .core-filter-chip` | `combobox/src/combobox-popup.scss` cả tệp — gốc `.core-combobox__popup` ở phần tử gốc nội dung, `.core-combobox__option` ở phần tử con; `dialog/src/dialog.scss`, `.core-dialog-backdrop`, `.core-dialog-pane` |
   | (b) Tổ tiên của phần tử chủ | Chủ thể selector là tổ tiên, chọn qua `:has(` | Đối số của `:has(` nêu lớp chủ hay selector phần tử của chính component | `action-bar/src/action-bar.scss`, `:where(html, .core-app-shell__main):has(.core-action-bar)` |
   | (c) Lớp của directive trên phần tử native | Directive không có `styleUrl`; lớp do `host` của directive gắn, stylesheet của component chứa nó vẽ lớp đó, và directive còn dùng ngoài component đó | Lớp `host` của directive | `form-field/src/form-field.scss`, `.core-input` |
   | (d) Phần tử chủ của component khác không có `styleUrl` | Component khai cùng thư mục, không có stylesheet riêng | Lớp `host` của component đó | `dialog/src/dialog.scss`, `.core-confirm-dialog, .core-notify-dialog` |
   | (e) View của chính component bị dời khỏi phần tử chủ — chỉ trên nhánh dự án ([ADR-0172](../adr/0172-nhanh-du-an-dau-trang-cap-mot-trong-khung-len-the-thanh-dau-bang-cach-doi-mot-view-core-page-header-giu-api-man-khong-sua.md) quyết định 2) | Embedded view dựng từ khuôn của chính component, được chèn vào chỗ neo của component khác | Lớp ở phần tử gốc của view; luật cho phần tử con ghép sau lớp đó | `page-header/src/page-header.scss`, `.core-page-header__row` |

2. Lớp ở cột *Gốc* mang tiền tố `core-` và do chính thư mục component gắn: tên lớp, bỏ phần bổ nghĩa `--…`, có trong một tệp `.ts` hay `.html` cùng thư mục — `host`, template, cấu hình lớp phủ. Lớp của component khác không làm gốc được.
3. Chú thích đứng ngay trên luật đầu của khối — hay ở đầu tệp, khi cả tệp thuộc ngoại lệ — nhắc `F55` và nói phần tử nằm ở đâu so với phần tử chủ. Khối là dãy luật cấp cao nhất liền nhau, không luật nào mở đầu bằng selector phần tử của component; một luật như thế đứng xen thì luật ngoại lệ sau nó cần chú thích mới.

**Component gắn lên phần tử native** (§1.5) — `button[coreButton]`:

- Style chỉ chạm phần tử chủ và template của chính nó thì giữ đóng gói mặc định, viết `:host`, `:host([data-variant='primary'])`. Nội dung chiếu chỉ cần nhận custom property — cỡ icon lồng bên trong — thì vẫn không cần `None`: custom property kế thừa qua ranh giới đóng gói. `ViewEncapsulation.None` chỉ khi điều kiện của luật 4 đúng.
- Cần `None` thì "selector phần tử của chính component" là **đúng selector của component**, đủ mọi vế: bọc cả tệp trong `button[coreButton], a[coreButton], … { … }`. Không dùng class do host gắn — `.button` — làm gốc cấp cao nhất: class đó gắn được lên phần tử bất kỳ ngoài component.
- Style của component mới nằm trong `@layer core.components` (ADR-0132 quyết định 10), nên khối bọc đứng trong lớp: `@layer core.components { button[coreButton], a[coreButton], … { … } }`.

**Directive gắn lên phần tử native** — `input[coreInput]` — không có tệp style. Ô nhập trông thế nào do stylesheet của component chứa nó quyết: `core-form-field` vẽ `.core-input` (đọc mã 2026-11-22: `src/FE/src/app/shared/components/form-field/src/form-field.scss`, chuỗi `.core-input {`; lớp do `host` của `CoreInput` gắn — `form-field/src/form-field.ts`, chuỗi `class: 'core-input',`). Khối đó mở đầu bằng lớp, không bằng `core-form-field`, theo loại (c) của ngoại lệ trên: `CoreInput` còn đứng ngoài `core-form-field`, trong `core-combobox[data-framed]`. Một `input[coreInput]` đứng ngoài `core-form-field` chỉ nhận lớp `.core-input` mà CSS đó vẽ, và chỉ khi stylesheet đó đang có trong trang; cần style ở đó là câu hỏi cho spec, không phải một khối CSS toàn cục mới.

```bash
# Component tắt đóng gói style — mỗi tệp in ra phải đủ ba điều kiện của luật 4
grep -rln 'ViewEncapsulation.None' src/FE/src/app --include='*.ts' --exclude='*.spec.ts'
# Selector cấp cao nhất của một stylesheet — PASS khi mọi dòng in ra mở đầu bằng selector của component, hoặc thuộc ngoại lệ
grep -nE '^[^[:space:]/@}$]' <tệp style>
# Cùng phép đó cho tệp bọc trong `@layer` — selector cấp cao nhất thụt hai dấu cách
grep -nE '^  [^[:space:]/@}$-]' <tệp style>
# Style nội tuyến — PASS khi không in gì
grep -rnE '^[[:space:]]*styles:' src/FE/src/app --include='*.ts' --exclude='*.spec.ts'
# Chú thích mở khối ngoại lệ của một stylesheet
grep -n 'F55' <tệp style>
# Lớp gốc của khối ngoại lệ — PASS khi in ít nhất một dòng
grep -rln '<lớp gốc, bỏ --…>' <thư mục component> --include='*.ts' --include='*.html' --exclude='*.spec.ts'
```

Lệnh thứ hai chỉ thấy dòng bắt đầu ở cột đầu, lệnh thứ ba chỉ thấy dòng thụt đúng hai dấu cách. Một khối `@media` hay `@supports` lồng thêm một tầng thì selector bên trong nó lọt cả hai — đọc tay các khối `@` của tệp đó. Lệnh thứ ba áp cho tệp mà dòng đầu không phải `@use` là `@layer`; ở tệp không bọc lớp, dòng thụt hai dấu cách là khai báo, không phải selector.

Lệnh dò selector in cả dòng của khối ngoại lệ: dòng mở đầu bằng `.core-…`, `:where(`, hay một thẻ tổ tiên trước `:has(`, thay vì `core-<tên>`. Phân biệt bằng tay, từng dòng: đi ngược lên qua các luật liền trên cho tới một dòng mà lệnh chú thích in ra — không gặp luật nào mở đầu bằng selector phần tử của component trên đường đi —, đọc chú thích đó xem nêu loại nào trong bốn, rồi chạy lệnh lớp gốc. Thiếu chú thích, loại không khớp nơi lớp được gắn, hay lệnh lớp gốc không in gì thì dòng đó là vi phạm F55, không phải ngoại lệ. Điểm mù: chú thích nêu đúng lý do mà thiếu chữ `F55` thì lệnh chú thích không in; chú thích có chữ `F55` mà nêu sai loại thì chỉ người đọc thấy.

> 🚧 **ĐÃ CHỐT — ĐANG THI CÔNG** (đọc mã 2026-11-22):
>
> | Có thật hôm nay | Sẽ thành |
> | --- | --- |
> | Selector cấp cao nhất của họ component dưới `shared/components/` đã sửa ngày 2026-11-22, **test chưa chạy**: `src/FE/src/app/shared/components/filter/src/filter.css`, chuỗi `core-filter .core-filter__trigger {`; `src/FE/src/app/shared/components/form-field/src/form-field.scss`, chuỗi `core-form-field .core-form-field__label {`. Chạy hai lệnh dò selector trên stylesheet của mọi component mà lệnh đầu in ra: dòng không mở đầu bằng selector phần tử của component đều rơi vào bốn loại (a)–(d) | Spec của `src/FE/src/app/shared/components/` chạy xanh — `frontend-expert` |
> | Chú thích nhắc `F55` có ở `src/FE/src/app/shared/components/combobox/src/combobox-popup.scss`, `date-picker/src/date-picker.scss`, `dialog/src/dialog.scss`, `action-bar/src/action-bar.scss`, cùng chuỗi `F55 không có lối đi`. Một phần khối ngoại lệ ở tệp khác chưa có chú thích đủ điều kiện 3 — chạy lệnh chú thích cạnh lệnh dò selector trên từng stylesheet để thấy | Mọi khối ngoại lệ có chú thích theo điều kiện 3 — `frontend-expert` |

> 📖 Lý do, bẫy, ví dụ mở rộng: [`fe-ui-conventions.md`](../wiki-core/fe/ly-do/fe-ui-conventions.md) §4.2

### 4.3 Lớp tiện ích

Được phép một tập lớp tiện ích nhỏ trong `styles.scss` (căn lề, ẩn khi in, chỉ cho trình đọc màn hình); **không** dựng hệ tiện ích tự chế song song với hệ token.

**Tên lớp tiện ích.** Lớp tiện ích toàn cục mang tiền tố `core-`, chẳng hạn `.core-truncate` ([`../adr/0132-nen-giao-dien-nxt-token-ba-tang-mot-mat-do-gon-layer-khai-mot-lan-lop-noi-top-layer-font-plus-jakarta-icon-tabler-chep-vao-repo.md`](../adr/0132-nen-giao-dien-nxt-token-ba-tang-mot-mat-do-gon-layer-khai-mot-lan-lop-noi-top-layer-font-plus-jakarta-icon-tabler-chep-vao-repo.md) quyết định 1). Lớp mới trùng vai một lớp đang có thì không thêm — dùng lớp đang có, và lớp đang có giữ tên, như `.sr-only` (quyết định 10). Tiền tố `core-` chỉ dành cho lớp tiện ích toàn cục và lớp gốc của ngoại lệ F55 ở §4.2 — cả hai sống ở phạm vi toàn cục; class khác của component không mang tiền tố ([`../Design/COMPONENTS.md`](../Design/COMPONENTS.md) §6).

Lớp `form-grid` (lưới của `<form>` màn, thân `Dialog`) khai **một lần** ở đây; số cột, khe và cách một trường chiếm cả hàng do [`../Design/Components/FormField.md`](../Design/Components/FormField.md) §Responsive, đoạn *Lưới form*, quyết. Màn không tự viết `grid-template-columns` cho form.

> 📖 Lý do, bẫy, ví dụ mở rộng: [`fe-ui-conventions.md`](../wiki-core/fe/ly-do/fe-ui-conventions.md) §4.3

### 4.4 Override thư viện

Không có thư viện UI nào để đè. Ca thư viện chuyên dụng (§2.1) đè CSS của thư viện ở chỗ ADR của ca đó chốt.

### 4.5 Dấu chỉ báo chờ lặp

Chỉ báo chờ lặp — icon quay của nút đang tải, hàng giữ chỗ, chỉ báo bận — mang thuộc tính **`data-core-loop`**. Khối giảm chuyển động toàn cục ở `core.reset` (luật F63) bỏ qua phần tử mang dấu **cùng mọi con cháu** của nó, kể cả `::before`, `::after`; chỉ báo vẫn lặp theo `--core-motion-duration-loop`, ở mode giảm thì chậm lại thay vì đứng yên ([`../adr/0132-nen-giao-dien-nxt-token-ba-tang-mot-mat-do-gon-layer-khai-mot-lan-lop-noi-top-layer-font-plus-jakarta-icon-tabler-chep-vao-repo.md`](../adr/0132-nen-giao-dien-nxt-token-ba-tang-mot-mat-do-gon-layer-khai-mot-lan-lop-noi-top-layer-font-plus-jakarta-icon-tabler-chep-vao-repo.md) quyết định 12).

- Dấu đặt trên phần tử gốc của chỉ báo: chuyển động của phần tử con — chấm của chỉ báo bận — được miễn cùng.
- Không gắn dấu cho thứ không phải chỉ báo chờ, cũng không cho phần tử bọc chứa thứ khác: mọi chuyển động bên dưới nó thành chuyển động người dùng không tắt được.

> 🚧 **ĐÃ CHỐT — ĐANG THI CÔNG** (đọc mã 2026-11-12):
>
> | Có thật hôm nay | Sẽ thành |
> | --- | --- |
> | Khối loại trừ: `src/FE/src/styles/styles.scss`, chuỗi `*:not([data-core-loop], [data-core-loop] *)`; token: `src/FE/src/styles/sinh-ngu-nghia.css`, chuỗi `--core-motion-duration-loop:` | — |
> | Không phần tử nào mang dấu: `grep -rln 'data-core-loop' src/FE/src/app` chỉ in một tệp spec nhắc tên dấu. Vòng quay của `coreButton`, `core-skeleton` và `core-busy-indicator` đứng yên dưới cờ giảm chuyển động | Gốc của từng chỉ báo mang dấu — `frontend-expert`, ở lượt viết lại hình thức của component đó (W4); hoặc luật này đổi nếu chọn cho chỉ báo đứng yên dưới cờ giảm chuyển động. Chưa ai chọn |

> 📖 Lý do, bẫy, ví dụ mở rộng: [`fe-ui-conventions.md`](../wiki-core/fe/ly-do/fe-ui-conventions.md) §4.5

### 4.6 Dấu chuyển động của ADR-0173 — chỉ trên hai nhánh `projects/trung-tam-day-them/dev`, `projects/manager-green/dev`

Năm dấu của [`../adr/0173-nhanh-du-an-chuyen-dong-muc-ro-tran-350-ms-chieu-ra-theo-duong-dong-cua-cdk-chuyen-trang-view-transitions-goc-do-tren-gpu-vuot-ngan-sach-thi-giam-dung-cho.md`](../adr/0173-nhanh-du-an-chuyen-dong-muc-ro-tran-350-ms-chieu-ra-theo-duong-dong-cua-cdk-chuyen-trang-view-transitions-goc-do-tren-gpu-vuot-ngan-sach-thi-giam-dung-cho.md). Hai dấu đầu sống trong lớp `core.reset` của `src/FE/src/styles/styles.scss`; hai dấu mờ chéo sống ở `src/FE/src/styles/_mo-cheo.scss`, dấu khối chuyển trang ở `src/FE/src/styles/_chuyen-trang.scss` — §4.1.

- **`data-core-fade`** — quyết định 6. Phần tử có nhánh mờ thiết kế sẵn — đọc token mà bộ sinh đổi giá trị khi giảm chuyển động — mang dấu, và khối giảm chuyển động của luật F63 bỏ qua **riêng phần tử đó**. Con cháu của nó, và `::before`, `::after` của chính nó, vẫn trong khối. Khác `data-core-loop` ở §4.5: dấu kia miễn cả cây con.
  - Chỉ gắn cho phần tử mà §7 của [`../Design/DESIGN.md`](../Design/DESIGN.md) cho mờ khi giảm chuyển động — lớp nổi, hộp thoại, nền che, toast, khối chuyển trang, skeleton → nội dung, nội dung mở rộng, hàng lần lượt. Gắn cho thứ khác thì chuyển động của nó chạy đủ thời lượng khi người dùng đã bật giảm chuyển động, nếu nó đọc token không có giá trị giảm.
- **`data-core-theme-switching`** — quyết định 7. Chỉ `ThemeService` của `core/theme` gắn dấu lên gốc, trong đúng quãng đổi `data-core-color`, rồi gỡ ở khung kế; trong quãng đó mọi `transition` về `none`. Không mã nào khác gắn dấu này: gắn lâu hơn một khung là tắt mọi chuyển tiếp của ứng dụng.
- **`data-core-skeleton-ra`, `data-core-mo-vao`** — mờ chéo khung chờ → nội dung, vai *Skeleton → nội dung* của `DESIGN.md` §7.
  - Chỉ hai hàm của `src/FE/src/app/shared/components/skeleton/src/chieu-ra.ts` gắn: `coreSkeletonRa` ở `(animate.leave)` của khung giữ chỗ mà `@if` gỡ; `coreNoiDungVao` ở `(animate.enter)` của gốc nội dung thay nó. Không gắn tay vào mẫu.
  - Hai hàm gắn kèm `data-core-fade` trong lúc mờ chạy, qua hằng `DAU_MO_SAN` của `src/FE/src/app/shared/components/chuyen-dong-lop-noi.ts`, nên khi giảm chuyển động chỉ còn mờ 100 ms. Lệnh rà dưới đây tìm chuỗi, nên chỉ thấy nơi gắn qua hằng nếu tệp đó còn nhắc tên dấu trong chú thích.
  - Keyframe chiều ra kết thúc bằng `-ra`: hàm chờ hoạt cảnh nhận chiều ra theo hậu tố đó. Đổi tên keyframe thì giữ hậu tố.
  - Component có nhịp riêng trên cùng thuộc tính tự đè bằng luật cụ thể hơn trong stylesheet của chính nó.
- **`data-core-khoi-vao`** — khối mờ vào lần lượt khi chuyển trang, quyết định 5.
  - Chỉ dịch vụ chuyển trang của `src/FE/src/app/core/navigation/chuyen-trang.ts` gắn, sau lần vẽ kế của một lần điều hướng đổi đường dẫn, lên khối đang có mặt — con trực tiếp của phần tử chủ màn, hay từng `core-card` của khối bọc thẻ —, rồi gỡ sau một khoảng dài hơn trần 700 ms.
  - Khối chèn sau không mang dấu; lần tải đầu và điều hướng chỉ đổi query, fragment không gắn.
  - Phần tử mang dấu này cũng mang `data-core-fade`, để khi giảm chuyển động các khối mờ vào cùng lúc trong 100 ms (quyết định 6).

```bash
# Ở gốc repo — nơi gắn năm dấu. PASS khi data-core-theme-switching chỉ ở theme.service.ts, styles.scss và spec của ThemeService nếu có;
# data-core-skeleton-ra, data-core-mo-vao chỉ ở chieu-ra.ts, _mo-cheo.scss cùng spec; data-core-khoi-vao chỉ ở chuyen-trang.ts,
# _chuyen-trang.scss cùng spec. Mỗi tệp in ra cho data-core-fade đọc tay: phần tử mang dấu thuộc một vai ở gạch đầu dòng đầu
grep -rln -e 'data-core-fade' -e 'data-core-theme-switching' -e 'data-core-skeleton-ra' -e 'data-core-mo-vao' -e 'data-core-khoi-vao' src/FE/src --include='*.ts' --include='*.html' --include='*.scss'
```

✅ CÓ THẬT (đọc mã 2026-11-26): khối mang `data-core-khoi-vao` mang kèm `data-core-fade` và gỡ cả hai cùng lúc — `src/FE/src/app/core/navigation/chuyen-trang.ts`, chuỗi `el.setAttribute(DAU_MO_SAN, '');`.

---

## 5. i18n — template không chứa chữ tiếng Việt

### 5.1 Luật F8

> **Mọi câu người dùng đọc đến từ file ngôn ngữ. Template `.html` không chứa chữ tiếng Việt.**

```html
<!-- ✔ đúng -->
<h1>{{ 'nguoiDung.tieuDe' | translate }}</h1>
<app-button variant="primary" (clicked)="luu()">{{ 'chung.luu' | translate }}</app-button>

<!-- ✘ sai -->
<h1>Quản trị người dùng</h1>
```

### 5.2 Cổng dò dấu thanh

```bash
# Luật F8 — PASS khi không in ra dòng nào.
# Ép LC_ALL=C.UTF-8: ở locale C (Git Bash, CI), grep so lớp ký tự theo BYTE và bắt nhầm ký tự
# UTF-8 khác có chung byte với một chữ có dấu.
# Miễn trừ có tên của vế này — đúng một thư mục, so đường dẫn đầy đủ: hàng F8 ở docs/RULES-FE.md.
[ -d src/FE/src/app ] || { echo "F8: không có src/FE/src/app để quét"; exit 1; }
find src/FE/src/app -name '*.html' -not -path 'src/FE/src/app/platform/trung-bay/*' | while IFS= read -r f; do
  perl -0777 -pe 's{<!--.*?-->}{ "\n" x (() = ($& =~ /\n/g)) }gse' "$f" \
    | LC_ALL=C.UTF-8 grep -nE '[àáảãạăằắẳẵặâầấẩẫậèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵđ]' \
    | sed "s|^|$f:|"
done
```

**Giới hạn:** cổng không bắt chuỗi cứng tiếng Anh (`"Save"`).

**Vế thứ hai của F8** — mọi khoá dịch viết literal trong `src/app` có trong `vi.json` — chạy cùng section; lệnh gốc ở [`../wiki-core/fe/trien-khai/05-gate.md`](../wiki-core/fe/trien-khai/05-gate.md) §8.6.

> 📖 Lý do, bẫy, ví dụ mở rộng: [`fe-ui-conventions.md`](../wiki-core/fe/ly-do/fe-ui-conventions.md) §5.2

### 5.3 Đặt khoá dịch — định nghĩa gốc

Mục này là **Đặt khoá dịch — định nghĩa gốc**: nguồn duy nhất của quy ước đặt khoá i18n phía FE; tài liệu FE khác trỏ về đây.

Khoá phẳng theo miền, phân cấp bằng dấu chấm, camelCase ở mỗi đoạn — `nguoiDung.cot.hoTen`, `loi.CORE.CLIENT.VALIDATION_REQUIRED`.

| Quy tắc | Vì sao |
| --- | --- |
| Đoạn đầu là **miền**, không phải tên màn hình | Màn hình đổi tên nhiều hơn miền đổi tên |
| Khoá phản ánh **vai trò của chuỗi trong giao diện**, không phản ánh nội dung câu | `chung.luu` sống được khi câu đổi thành "Ghi lại"; `chung.luuLaiHoSo` thì không |
| Khoá dưới `chung.` chỉ cho câu thật sự dùng ở nhiều miền | Nếu không, `chung.` biến thành ngăn kéo rác |
| Khoá lỗi là `loi.<mã lỗi BE>` — giữ nguyên mã BE, **không** đổi sang camelCase | Để tra được bằng chính mã BE trả về, không cần một bảng chuyển đổi thứ hai |
| Khoá lỗi của **validator phía client** là `loi.<mã>` như mọi khoá lỗi khác — giữ nguyên mã, không đổi sang camelCase. 📖 Danh mục mã `CORE.CLIENT.*` và khuôn `VALIDATION_<VALIDATOR>`: đọc [`be-cqrs-handler.md`](be-cqrs-handler.md) §7.4 | Cùng nhóm `loi.*` nên chỉ một đường tra câu lỗi. Danh mục `CORE.CLIENT.*` ở `be-cqrs-handler.md` §7.4; chép một phần sang đây là bản sao thứ hai, và FE sẽ tra một mã không có thật ([`../../.claude/CLAUDE.md`](../../.claude/CLAUDE.md) §5) |
| Khoá mà **BE cấp cả phần đuôi** giữ nguyên **đúng dạng BE gửi**, không đổi sang camelCase: `menu.<code>` ([`../contracts/meta-menu.md`](../contracts/meta-menu.md) §1.2 — `labelKey` là khoá i18n, `code` là kebab-case) và `permission.<code>` ([`../contracts/permissions.md`](../contracts/permissions.md) §4 — `nameKey`, ví dụ `permission.core.user.reset-password`; `resourceNameKey` ở §5 cùng khuôn) | Cùng lý do với `loi.<mã BE>`, một tầng nữa: hình dạng khoá **không phải của FE**. FE nhận nó trên dây và tra thẳng, nên "sửa cho đúng camelCase" ở tệp ngôn ngữ làm khoá thôi khớp và giao diện hiện **nguyên chuỗi khoá** — sidebar mất chữ, ma trận quyền mất tên hàng. Cổng F8 không bắt được vì `labelKey`/`nameKey` đến từ dây, không có trong mã nguồn FE. Đổi hình dạng khoá là đổi hợp đồng BE, không phải đổi tệp `vi.json` |
| Trong tệp JSON, khoá **lồng theo từng đoạn**, kể cả khoá lỗi: `loi` → `CORE` → `CLIENT` → `VALIDATION_REQUIRED`. Không viết một khoá phẳng chứa dấu chấm | Thư viện dịch coi dấu chấm là ranh giới cấp; khoá phẳng chứa dấu chấm tra trúng hay trượt tuỳ phiên bản thư viện, và trượt thì **im lặng** hiện nguyên chuỗi khoá. Lồng cấp thì đúng ở mọi phiên bản |
| Mọi ngôn ngữ có **cùng tập khoá** | Thiếu khoá ở một ngôn ngữ thì câu đó hiện ra dưới dạng chính khoá |


**Luật F23 — mọi tệp ngôn ngữ trong CÙNG một tầng có cùng tập khoá với `vi.json` của tầng đó.** Cổng quét **từng tầng riêng**, `public/i18n/` và `public/i18n-app/` ([`../wiki-core/fe/08-i18n.md`](../wiki-core/fe/08-i18n.md) §2.3), không gộp. Thư mục vắng hay chỉ có một tệp: báo rồi bỏ qua, thoát 0. Đỏ khi một thư mục có từ hai tệp mà thiếu `vi.json`, hoặc tập khoá lệch. Hành vi này khai **ở đây**; lệnh ở [`../wiki-core/fe/trien-khai/05-gate.md`](../wiki-core/fe/trien-khai/05-gate.md) §8.15.

**Bộ đổi ngôn ngữ chưa có spec:** spec `LanguageSwitcher` đã rút. Khi dựng lại, spec mới quyết hành vi theo số mục của `CORE_I18N.languages`.

> 📖 Lý do, bẫy, ví dụ mở rộng: [`fe-ui-conventions.md`](../wiki-core/fe/ly-do/fe-ui-conventions.md) §5.3

### 5.4 Tham số và số nhiều

```json
{
  "nguoiDung": {
    "daChon": "Đã chọn {{soLuong}} người dùng",
    "xacNhanXoa": "Xoá {{ten}} khỏi hệ thống?"
  }
}
```

```html
<p>{{ 'nguoiDung.daChon' | translate: { soLuong: soDaChon() } }}</p>
```

**Tham số truyền theo TÊN, không theo thứ tự** — cùng luật với `messageParams` ([`be-api-controller.md`](be-api-controller.md)).

**Số nhiều** — khuôn: khai hai khoá con (`mot`, `nhieu`) và chọn ở template.

> 📖 Lý do, bẫy, ví dụ mở rộng: [`fe-ui-conventions.md`](../wiki-core/fe/ly-do/fe-ui-conventions.md) §5.4

### 5.5 Ngày, giờ, số

Định dạng bằng pipe chuẩn của Angular, locale theo ngôn ngữ hiện tại — **không** tự ghép chuỗi ngày, không tự chèn dấu phân cách hàng nghìn.

```html
{{ nguoiDung().createdAt | date }}
{{ tongTien() | number: '1.0-0' }}
```

**Pipe `date` không nhận đối số định dạng ở template** — không tên khuôn như `'short'`, không chuỗi khuôn như `'dd/MM/y'`. Khuôn đến từ seam `CORE_I18N`: mỗi mục ngôn ngữ khai trường bắt buộc `dateTimeFormat` — khuôn ngày giờ —, và `provideCoreI18n` cấp khuôn của mục `defaultLanguage` vào `DATE_PIPE_DEFAULT_OPTIONS`; chữ ký ở [`fe-architecture.md`](fe-architecture.md) §2.5. Giá trị là của app, khai ở `app.config.ts`: `vi` là `HH:mm dd/MM/y` — hiện `03:12 10/09/2026` (người dùng chốt 2026-11-06, dòng cùng ngày ở [`../adr/nhat-ky-quyet-dinh.md`](../adr/nhat-ky-quyet-dinh.md)). Seam hôm nay cấp đúng một khuôn, khuôn ngày giờ, cho pipe `date`; màn cần hiện chỉ ngày dùng `coreDate` không `time` của `shared/pipes/format/` — ngoại lệ có tên bên dưới — không viết khuôn ở template, không thêm trường vào mục ngôn ngữ. Đã thi công — bảng đầu file.

**`LOCALE_ID`, dữ liệu locale và `DATE_PIPE_DEFAULT_OPTIONS` đến từ seam `CORE_I18N`** — luật F36, [ADR-0063](../adr/0063-locale-id-den-tu-seam-core-i18n.md): `provideCoreI18n` cấp `LOCALE_ID` từ `defaultLanguage` và đăng ký locale của mọi ngôn ngữ khai; `app.config.ts` không cấp `LOCALE_ID`, `DATE_PIPE_DEFAULT_OPTIONS` riêng, không gọi `registerLocaleData` ngoài seam. Code ngoài seam cần **đọc** mã ngôn ngữ thì gọi `injectCoreLocale()` của `core-i18n.ts` trong ngữ cảnh inject, không `inject(LOCALE_ID)`: cổng F36 quét văn bản, nên tên token ngoài seam đỏ cả khi chỉ đọc, và một hằng mã ngôn ngữ viết tay thì cổng không thấy — đúng nguồn thứ hai mà F36 chặn. Phần `LOCALE_ID` và dữ liệu locale đã thi công — bảng đầu file, và cổng F36 canh.

**Ngoại lệ có tên — `shared/pipes/format/`** (kiến trúc sư chốt 2026-11-10, dòng cùng ngày ở [`../adr/nhat-ky-quyet-dinh.md`](../adr/nhat-ky-quyet-dinh.md)): thư mục của pipe và hàm định dạng ([`../Design/Components/Format.md`](../Design/Components/Format.md)) là nơi **duy nhất ngoài** `core-i18n.ts` được gọi API định dạng của nền tảng — `Intl.DateTimeFormat`, `Intl.NumberFormat`. Ngôn ngữ của nó lấy từ `LOCALE_ID` qua `injectCoreLocale()` (luật F36), không hằng thứ hai. Biên của ngoại lệ:

- Màn và component khác không gọi `Intl` hay `toLocale*String(` — dùng pipe của thư mục đó, hoặc thêm tuỳ chọn vào nó.
- Pipe `date` của Angular không đổi: luật *không đối số* ở trên vẫn áp cho nó; không còn màn nào dùng `| date` — các màn từng dùng nó đã chuyển sang `coreDate` (2026-11-16, sau khi gỡ thư viện định dạng trùng ở `shared/components/format/`).
- Hai đường ra cùng một chuỗi: `coreDate` có giờ cho đúng đầu ra của `| date` không đối số ở ngôn ngữ `vi` — unit test của `format` giữ ca đối chiếu đó. Ngôn ngữ thứ hai lệch thứ tự ngày giờ thì xử theo `Format.md` *Cần chốt* 3, không sửa riêng một bên.

Vế khuôn ngày giờ chưa có cổng; tự rà — chạy ở gốc repo:

```bash
grep -rnE '\|[[:space:]]*date[[:space:]]*:' src/FE/src/app --include=*.html
grep -rnE 'DATE_PIPE_DEFAULT_OPTIONS|formatDate\(|toLocale(Date|Time)?String\(|Intl\.DateTimeFormat' src/FE/src/app --include=*.ts \
  | grep -v '\.spec\.ts:' | grep -v '^src/FE/src/app/core/config/core-i18n\.ts:' \
  | grep -v '^src/FE/src/app/shared/pipes/format/'
```

**PASS:** không lệnh nào in dòng nào. Điểm mù: đối số của pipe viết xuống dòng, và template nội tuyến trong `.ts`.

> 📖 Lý do, bẫy, ví dụ mở rộng: [`fe-ui-conventions.md`](../wiki-core/fe/ly-do/fe-ui-conventions.md) §5.5

---

## 6. Form — typed reactive form

### 6.1 Khuôn

Chỉ dùng **reactive form có kiểu**. Không template-driven form (`ngModel`) cho form nghiệp vụ. Component dùng chung dưới `shared/components/` cũng không dùng `ngModel`: control của nó cài CVA và tự ghi giá trị vào phần tử native — đối chiếu 2026-11-10: `grep -rln 'ngModel' src/FE/src/app/shared --include='*.html'` không in gì.

> 📖 Khuôn ví dụ đầy đủ (class minh hoạ, chưa khớp tên file/class thật nào trong `src/FE` hôm nay — thực tế form tạo nằm trong ngăn kéo `app-drawer`, như `hop-tao-nguoi-dung.component.ts`; tên tệp còn giữ tiền tố `hop-`): [`fe-ui-conventions.md`](../wiki-core/fe/ly-do/fe-ui-conventions.md) §6.1.

**Tên control trùng tên field của request** — `applyFieldErrors` chỉ đổi chữ hoa đầu khi chuyển khoá `fieldErrors` về tên control.

**`NonNullableFormBuilder` chứ không `FormBuilder`.**

**`getRawValue()` chứ không `value`.**

**Mọi control nhận `[formControl]` — `input[appInput]`, `app-checkbox`, `app-radio-group` — cài `ControlValueAccessor`.** Luật này **không** phụ thuộc thư mục: component bọc thư viện chuyên dụng ([§2.1](#21-luật)) cũng cài CVA như mọi control khác. Đăng ký **không** qua `providers` với `NG_VALUE_ACCESSOR`. Khuôn:

```typescript
// shared/components/form-field/input.directive.ts — phần đăng ký CVA
protected readonly ngControl = inject(NgControl, { self: true, optional: true }); // token được F11 tha — 05-gate.md §8.8
constructor() {
  if (this.ngControl) this.ngControl.valueAccessor = this;
}
// Trạng thái error của spec: this.ngControl?.invalid && this.ngControl?.touched
```

API chi tiết ở spec component: [`../Design/Components/FormField.md`](../Design/Components/FormField.md) mục *API dự kiến*.

> 📖 Lý do, bẫy, ví dụ mở rộng: [`fe-ui-conventions.md`](../wiki-core/fe/ly-do/fe-ui-conventions.md) §6.1

### 6.2 Gắn lỗi từ `fieldErrors` của BE

Page (hoặc store của nó) **không** tự viết vòng lặp gắn lỗi và **không** tự chọn câu cho khu lỗi chung; gọi `applyFormFailure` ở `shared/forms/` — nhánh `error` của khuôn §6.1 là dạng gọi chuẩn. Ngoại lệ chỉ có ở đoạn *Ngoại lệ có tên — màn đăng nhập* dưới đây; màn không có tên ở đó thì không tự chọn câu.

**Hàm gắn lỗi của phản hồi thất bại vào form — định nghĩa gốc:** `shared/forms/apply-form-failure.ts` — `applyFormFailure<F extends FormGroup>(form: F, loi: ApiFailureError, translate: TranslateService, maGocVaoO: BangMaGocVaoO<F> = {}): string | null`. Nó bọc `applyFieldErrors` ([`../wiki-core/fe/09-forms-validation.md`](../wiki-core/fe/09-forms-validation.md) §4 — chữ ký, khoá lồng nhau, khoá không khớp) để **một** luật quyết việc lỗi không được biến mất, không lặp ở từng hộp:

- Lỗi thuộc lớp lỗi xuyên suốt ([`fe-api-client.md`](fe-api-client.md) §2.2) → `null`, form không bị đụng.
- Mọi mã trong `fieldErrors` đã hiện dưới một ô → trả `null`.
- Còn mã **chưa hiện ở ô nào** — khoá không khớp control, hoặc màn không có form (hộp Gán vai trò, [`../Design/Screens/10-nguoi-dung.md`](../Design/Screens/10-nguoi-dung.md); nó gọi `fieldErrorsText(translate, loi: ApiFailureError)` cùng thư mục, cùng luật) → trả câu của **từng mã chưa hiện**, đúng thứ tự BE gửi, **không** lặp mã đã hiện dưới ô, nối bằng `\n` — mỗi mã một dòng; chỗ hiện giữ ngắt dòng. Page đặt vào `NoticeBanner` đầu form hoặc đầu thân hộp.
- `fieldErrors` không mang mã nào (vắng, `{}`, mọi danh sách rỗng) → **đường lùi**: câu của mã ở gốc envelope; `null` nếu mã gốc đã vào ô.

**Mã gốc vào ô** ([ADR-0086](../adr/0086-ma-goc-vao-o-qua-bang-cua-applyformfailure.md)): `BangMaGocVaoO<F>` là `Readonly<Record<string, Extract<keyof F['controls'], string>>>` — mã gốc → tên control **cấp một**, gõ sai tên là lỗi biên dịch. Mã gốc vào ô khi đủ ba điều kiện: `loi.body` khác `null`, bảng có mã đó, `form.get(ô)` khác `null`. Khi đó `server` của ô là câu `dichLoi` của mã gốc rồi tới câu các mã con cùng ô; lỗi server lần trước bị thay, lỗi validator client giữ nguyên, ô được `markAsTouched`; mã gốc **không bao giờ** lên khu chung. Thiếu một điều kiện → như không có bảng. Store khai bảng `MA_GOC_VAO_O` theo bảng *Mã lỗi → chỗ hiện* của screen spec, và đưa mọi `ApiFailureError` vào hàm, không lọc theo danh sách mã — trừ `CORE.CONCURRENCY.CONFLICT` ở màn có nhánh tải lại.

🛑 **Mã gốc không nói thay mã con.** Câu của mã gốc chỉ dùng ở đường lùi hoặc dưới ô của bảng trên — mã nào cũng vậy, kể cả `CORE.TENANT.ADMIN_CREATE_FAILED` và `CORE.VALIDATION.FAILED`. Screen spec quyết **chỗ hiện** (bảng *Mã lỗi → chỗ hiện*); **câu nào** thì chỉ mục này quyết. Chốt 2026-09-24.

**Màn đăng nhập không còn ngoại lệ** ([ADR-0162](../adr/0162-man-dang-nhap-chon-don-vi-tu-danh-sach-cong-khai-bo-ma-don-vi-nhung-luc-build-nho-lua-chon-tren-trinh-duyet.md)): một form cho mọi tài khoản, nên câu của mã đúng cho mọi ca. Khoá `TenantCode` trong `fieldErrors` khi ô Đơn vị ẩn — danh sách một mục — không có ô để gắn: vào khu lỗi với câu của mã, như mọi khoá không có ô. Neo: `src/FE/src/app/platform/xac-thuc/pages/dang-nhap/dang-nhap.page.ts`, chuỗi `Khoá TenantCode khi ô Đơn vị ẩn` (đối chiếu 2026-11-18, test chưa chạy).

Màn đăng nhập theo luật chung: `CORE.VALIDATION.FAILED` đi qua `applyFormFailure`; mọi mã khác đi qua `dichLoiChoMan` ([`fe-api-client.md`](fe-api-client.md) §2.2) vào khu lỗi, không vào ô nào — một câu, không chỉ ra phần nào sai (chống dò tài khoản). Bảo đảm thật ở BE: bốn ca một mã, không `fieldErrors` ([`../contracts/auth.md`](../contracts/auth.md) §3). Màn khác cần câu riêng cho khu lỗi thì thêm hàng vào bảng trên kèm căn cứ đã được duyệt, không tự chọn câu trong code.

**Lỗi do interceptor hiện và khu lỗi của màn không đi cùng nhau.** Form dùng `applyFormFailure` tự hiện lỗi của mình, nên lời gọi ghi của nó mang `MAN_TU_HIEN_LOI` — thiếu thì lỗi hiện hai lần. Cờ chỉ tắt chỗ hiện của interceptor — toast hay hộp, theo *Kênh hiện lỗi* ở [`fe-api-client.md`](fe-api-client.md) §2.2 — cho lỗi **của màn**: lớp lỗi xuyên suốt luôn mở hộp thông báo lỗi, và khu lỗi của màn **bỏ qua** lớp đó — `applyFormFailure`, `fieldErrorsText`, `dichLoiChoMan` trả `null`. Lỗi kèm `fieldErrors` thì interceptor không hiện gì, có cờ hay không. Tên cờ theo [ADR-0142](../adr/0142-loi-tu-tang-core-fe-hien-bang-hop-thong-bao-khong-bang-toast-co-bo-qua-toast-loi-doi-ten-man-tu-hien-loi.md), kênh theo [ADR-0163](../adr/0163-toast-goc-phai-duoi-bon-tone-moi-toast-tu-tat-loi-thuong-ve-toast-loi-nang-giu-hop-thong-bao-hop-theo-tone-o-chua-luu-la-cham-tron.md).

**Hàm đưa focus về ô sai khi gửi sai — định nghĩa gốc:** `shared/forms/focus-o-sai-dau-tien.ts` — `focusOSaiKhiGuiSai(lanGuiSai, goc)` gọi trong constructor của component (cần injection context), và `focusOSaiDauTien(goc)` là phần thuần bên dưới nó. Lớp logic tăng `lanGuiSai` (một `signal<number>`, khởi tạo `0`) ở nhánh "bấm gửi nhưng form không hợp lệ"; component đọc nó, và **sau lần render kế tiếp** mới đặt focus về ô sai đầu tiên trong `goc` — ô sai nhận ra bằng `aria-invalid="true"`, do `app-input` đặt khi `invalid && touched`. Luật hiển thị ở [`../wiki-core/fe/09-forms-validation.md`](../wiki-core/fe/09-forms-validation.md) §5. Hộp thoại có hai form thì `goc` chọn form của hộp đang mở. Store giữ `lanGuiSai`, component hộp nhận nó qua `input()` — component không biết store ([`fe-architecture.md`](fe-architecture.md) §3.1).

Ba điểm khi gọi:

1. **Khoá của `fieldErrors` là tên property gốc phía BE** (PascalCase) — chuyển về tên control nằm **trong** hàm dùng chung, không lặp ở page ([`fe-api-client.md`](fe-api-client.md) §1.3).
2. **Giá trị là danh sách mã lỗi, không phải danh sách câu.** Hàm dùng chung dịch từng mã.
3. **Lỗi từ server bị xoá ngay khi người dùng sửa ô đó.**

**Mã con chưa có khoá dịch hiện câu dự phòng chung, không bao giờ hiện chuỗi khoá thô** (người dùng chốt 2026-10-06). Câu dự phòng là khoá `loi.CORE.VALIDATION.INVALID` — bậc 3 của [`../wiki-core/fe/08-i18n.md`](../wiki-core/fe/08-i18n.md) §5.4; mã con không mang câu BE nào nên không có bậc 2. Áp cho mọi chỗ hiện mã con: dưới ô và ở khu lỗi chung. Một hàm dịch một mã con — `cauMaCon` ở `shared/forms/field-errors-text.ts`; nơi khác không tự gọi `translate.instant` cho mã con. Thêm khoá cho mã mới vẫn là việc của F16 ([`../RULES-FE.md`](../RULES-FE.md)): câu dự phòng giữ màn không lộ tên kỹ thuật, không nói được lý do thật.

> ✅ **CÓ THẬT** (đối chiếu 2026-10-06): `src/FE/src/app/shared/forms/field-errors-text.ts` — câu dự phòng ở chuỗi `const KHOA_CAU_DU_PHONG = 'loi.CORE.VALIDATION.INVALID';`; dưới ô, `applyFieldErrors` dịch qua `cauMaCon`; khu lỗi chung, `cauTungMa` (gọi từ `applyFormFailure` và `fieldErrorsText`) dịch từng mã ở chuỗi `loi.map((l) => cauMaCon(translate, l))`. Ca mã thiếu bản dịch: `field-errors-text.spec.ts`, `apply-form-failure.spec.ts`.

**Ngoại lệ — màn trong `AuthCard`:** `fieldErrors` không khớp ô nào đưa vào khu lỗi của `AuthCard` qua input `errorMessage` ([`../Design/Components/AuthCard.md`](../Design/Components/AuthCard.md) mục *API dự kiến*), **không** qua hộp của interceptor.

> 📖 Lý do, bẫy, ví dụ mở rộng: [`fe-ui-conventions.md`](../wiki-core/fe/ly-do/fe-ui-conventions.md) §6.2

### 6.3 Validate phía client hay phía server

| Loại kiểm tra | Client | Server | Vì sao |
| --- | --- | --- | --- |
| Bắt buộc, độ dài, khuôn dạng, kiểu | ✔ | ✔ | Client cho phản hồi tức thì; server vì client bỏ qua được |
| So sánh giữa các field trong cùng form (ngày kết thúc sau ngày bắt đầu) | ✔ | ✔ | Như trên |
| Trùng lặp trong cơ sở dữ liệu (email đã tồn tại) | ✘ | ✔ | Client không biết dữ liệu; kiểm ở client là một lời hứa không giữ được — hai người có thể đăng ký cùng lúc |
| Quyền được thực hiện thao tác | ✘ | ✔ | Quyền phía client chỉ để **ẩn nút**, không để quyết định |
| Luật nghiệp vụ (hạn mức, trạng thái hợp lệ để chuyển tiếp) | ✘ | ✔ | Luật thuộc về Domain; chép sang FE là tạo bản sao sẽ lệch |

**Form đổi mật khẩu — ranh giới cụ thể của dòng 2.** Client chỉ kiểm **ô nhập lại có khớp ô mật khẩu mới không** (`CORE.CLIENT.VALIDATION_MISMATCH`); *mật khẩu mới phải khác mật khẩu hiện tại* do **BE** kiểm, tới dưới dạng `CORE.AUTH.NEW_PASSWORD_SAME_AS_CURRENT` trong `fieldErrors` ([`../contracts/auth.md`](../contracts/auth.md) §6).

**Hàm kiểm ô nhập lại phải khớp — định nghĩa gốc:** `shared/forms/nhap-lai-phai-khop.ts` — `nhapLaiPhaiKhop(tenGoc, tenNhapLai): ValidatorFn`, cấp group, đặt lỗi `mismatch` lên ô nhập lại. Form có ô nhập lại dùng nó, không tự viết. Ô gõ lại mã đơn vị (`khoi-phuc-tao-quan-tri.store.ts`) là luật khác.

**Hệ quả:** lỗi chỉ server biết (dòng 3–5) tới dưới dạng `error.fieldErrors` hoặc `error.code`; ô nhập phải có chỗ hiện lỗi kể cả khi không có validator client.

> 📖 Lý do, bẫy, ví dụ mở rộng: [`fe-ui-conventions.md`](../wiki-core/fe/ly-do/fe-ui-conventions.md) §6.3

### 6.4 Hiển thị lỗi

```html
<form #formEl [formGroup]="form" (ngSubmit)="gui()">
  @if (loiChung(); as loi) {
    <app-notice-banner severity="danger" size="sm">{{ loi }}</app-notice-banner>
  }
  @let loiEmail = loiCua('email');
  <app-form-row
    controlId="nguoi-dung-email"
    [label]="'nguoiDung.cot.email' | translate"
    [required]="true"
    [error]="loiEmail"
  >
    <app-input
      id="nguoi-dung-email"
      type="text"
      autocomplete="email"
      [formControl]="form.controls.email"
      [describedBy]="loiEmail !== null ? 'nguoi-dung-email-error' : null"
    />
  </app-form-row>

  <app-button variant="primary" type="submit" [loading]="dangGui()">
    {{ 'chung.luu' | translate }}
  </app-button>
</form>
```

Hai vai tách nhau giữa hai component cũ `FormRow` và `Input` — spec đã rút, mã sống tới lượt [`../Design/Components/FormField.md`](../Design/Components/FormField.md) thay chúng ([`../Design/COMPONENTS.md`](../Design/COMPONENTS.md) §3.1): `app-form-row` vẽ nhãn, dấu bắt buộc và **dòng lỗi**; `app-input` chỉ vẽ ô và viền lỗi. `id` của `app-input` trùng `controlId` của `app-form-row`. Chuỗi truyền vào `error` đã dịch; có lỗi hay không do `fieldErrorText` quyết (§6.5).

**Viền lỗi và `aria-invalid` của `app-input` suy từ control** — `invalid && touched` (mã của `Input` cũ), trang **không** truyền. Chỉ `describedBy` do trang truyền, suy từ **cùng** biến truyền cho `error` của `FormRow`.

**Id của dòng lỗi và dòng gợi ý suy từ `controlId`**: `<controlId>-error` và `<controlId>-hint` (mã của `FormRow` cũ); ô có cả gợi ý lẫn lỗi thì `describedBy` nhận hai id cách nhau một dấu cách.

Nút gửi dùng `type="submit"` và `loading`, không dùng `(clicked)`.

Chi tiết nền về form: [`../wiki-core/fe/09-forms-validation.md`](../wiki-core/fe/09-forms-validation.md).

> 📖 Lý do, bẫy, ví dụ mở rộng: [`fe-ui-conventions.md`](../wiki-core/fe/ly-do/fe-ui-conventions.md) §6.4

### 6.5 `fieldErrorText` — lỗi hiện lúc nào, câu nào

Hàm ở `shared/forms/field-error-text.ts`, cạnh `applyFieldErrors`; page gọi qua một dòng uỷ quyền (§6.1), không tự viết lại điều kiện hiện lỗi.

Hiện thực: `src/FE/src/app/shared/forms/field-error-text.ts` — `export function fieldErrorText(`, nhận `control`, `formSubmitted`, `translate`, trả `string | null`. Lỗi client dịch bằng khoá `loi.CORE.CLIENT.VALIDATION_<KHOÁ VIẾT HOA>`, tham số dịch là object lỗi của validator.

Luật — lý do từng dòng ở tệp `ly-do` cùng mục. Luật *lỗi hiện khi nào* nằm ở đây; spec [`../Design/Components/FormField.md`](../Design/Components/FormField.md) chỉ vẽ chuỗi nhận được (hàng `empty` của mục *Trạng thái*):

1. Control không có lỗi → `null`.
2. Control chưa `touched` **và** `formSubmitted` là `false` → `null`.
3. **Ô tự đặt focus lúc mở**, chưa `dirty`, `formSubmitted` là `false` → `null`, vì rời ô đó — kể cả khi chuyển sang cửa sổ khác — **không** làm control `touched`, nên dòng 2 áp. Ô được sửa, hoặc form gửi, thì theo các dòng còn lại. Chặn ở chỗ đánh dấu `touched`, không ở `fieldErrorText`: đoạn *Ô tự đặt focus lúc mở* ngay dưới.
4. Control đã `touched`, hoặc form đã gửi → trả câu lỗi, tính lại mỗi lần giá trị đổi.
5. Trả **một** câu đã dịch: câu của lỗi `server` (đã dịch sẵn ở [`../wiki-core/fe/09-forms-validation.md`](../wiki-core/fe/09-forms-validation.md) §4.1) hoặc của mã validator phía client.
6. Ô mang **nhiều** lỗi cùng lúc → câu của lỗi **đầu tiên**: lỗi server theo thứ tự BE trả, lỗi client theo thứ tự validator khai ở control. Sửa xong lỗi đó, hoặc gửi lại, thì lỗi kế hiện ra.
7. Control mang **cả** lỗi `server` lẫn lỗi validator client → câu của `server`, cho tới khi giá trị ô đổi.

`formSubmitted` là signal "đã gửi" của page — `daGui()` ở §6.1.

**Ô tự đặt focus lúc mở — định nghĩa gốc.** Ô tự đặt focus lúc mở là ô mà màn hay `Dialog` đặt focus vào khi mở, không do người dùng chọn. Code nhận ra nó bằng **cờ trên phần tử**: thuộc tính `data-focus-luc-mo`, do đúng một hàm gắn — `shared/forms/focus-luc-mo.ts`:

- `datFocusLucMo(phanTu: HTMLElement, tuyChon?: FocusOptions): void` — gắn cờ rồi mới đặt focus. Mọi lần đặt focus lúc mở đi qua hàm này, không gọi thẳng `focus()`. Mỗi chỗ có đúng một hàm chọn phần tử rồi gọi nó: `Dialog` — `datFocusDauHop` ở `shared/components/dialog-host/dialog-focus.ts`; màn xác thực — hàm chọn ô của chính trang gọi `datFocusLucMo` trên phần tử ô (đối chiếu 2026-11-12).
- `roiOLaCham(phanTu: EventTarget | null, control: AbstractControl | null): boolean` — `false` khi phần tử vừa mất focus mang cờ **và** control chưa `dirty`; còn lại `true`. CVA gọi `onTouched` lúc rời ô (§6.1) chỉ khi hàm này trả `true`. Lần gọi `onTouched` đi cùng `onChange` thì không qua hàm: control đã `dirty`.

`fieldErrorText` không đổi. Cờ không bao giờ gỡ: ô chưa sửa vẫn là ô chưa sửa dù người dùng tự bấm vào lại; gửi form thì `markAllAsTouched` mở mọi ô. Focus đặt vì lý do khác không cần cờ: về ô sai sau khi gửi (§6.2) — form đã gửi, có cờ hay không cũng như nhau; về ô sau khi tải lại bản mới vì xung đột — theo luật thường, không gắn.

> ✅ **CÓ THẬT** (đối chiếu 2026-10-08) — dòng 3 và đoạn *Ô tự đặt focus lúc mở* (chốt 2026-10-08, dòng cùng ngày ở [`../adr/nhat-ky-quyet-dinh.md`](../adr/nhat-ky-quyet-dinh.md)):
>
> - Tệp `src/FE/src/app/shared/forms/focus-luc-mo.ts` có `export function datFocusLucMo(phanTu: HTMLElement, tuyChon?: FocusOptions): void {` — gắn `setAttribute(CO_FOCUS_LUC_MO, '')` trước `phanTu.focus(tuyChon)` — và `export function roiOLaCham(phanTu: EventTarget | null, control: AbstractControl | null): boolean {`. Spec cạnh nó, `focus-luc-mo.spec.ts`, có các ca `có cờ, control chưa sửa → false`, `có cờ, control đã sửa (dirty) → true`, `không cờ → true, dù control chưa sửa`, `gắn cờ TRƯỚC khi phần tử nhận focus`.
> - CVA (đối chiếu lại 2026-11-12): directive `CoreInput` — `src/FE/src/app/shared/components/form-field/src/form-field.ts`, chuỗi `export class CoreInput {` — bọc hàm touched mà Angular đăng ký vào accessor của chính phần tử: chuỗi `if (roiOLaCham(this.el, this.ngControl?.control ?? null)) touched();`. `src/FE/src/app/shared/forms/field-error-text.ts` giữ `(!control.touched && !formSubmitted)`.
> - Chỗ đặt focus lúc mở đi qua `datFocusLucMo` (đối chiếu 2026-11-12): `src/FE/src/app/shared/components/dialog-host/dialog-focus.ts` — `datFocusLucMo(dich);` trong `datFocusDauHop`; `src/FE/src/app/platform/xac-thuc/pages/dang-nhap/dang-nhap.page.ts` — `lucMo ? datFocusLucMo(el.nativeElement) : el.nativeElement.focus()` (ô gõ thường); ô Đơn vị (combobox) đi qua `oDonVi.focus(lucMo)` tới `src/FE/src/app/shared/components/combobox/src/combobox.ts` — `if (lucMo) datFocusLucMo(box);` và `if (roiOLaCham(this.box().nativeElement, control)) this.onTouched();`, cùng nhánh đó ngoài lúc mở đặt focus thường (`el.nativeElement.focus()`) — trả focus vì lý do khác, không gắn cờ, đúng đoạn trên; `src/FE/src/app/platform/xac-thuc/pages/doi-mat-khau-bat-buoc/doi-mat-khau-bat-buoc.page.ts` — `if (o) datFocusLucMo(o.nativeElement);`.

> 📖 Lý do, bẫy, ví dụ mở rộng: [`fe-ui-conventions.md`](../wiki-core/fe/ly-do/fe-ui-conventions.md) §6.5

---

## 7. Responsive

Điểm ngắt là **biến SCSS** `$bp-*`, giá trị quyết ở [`../Design/DESIGN.md`](../Design/DESIGN.md) §6.3 và áp ở `_spacing.scss`; component dùng qua mixin — không gõ số pixel rải rác. Không khai điểm ngắt thành CSS custom property. SCSS viết truy vấn theo độ rộng **chỉ qua hai mixin dưới đây**: ngoài `_spacing.scss`, không tệp SCSS nào viết `@media` theo độ rộng (luật F58).

```scss
// src/styles/_spacing.scss — phần điểm ngắt. Mixin nhận một biến $bp-*, không nhận số.
@mixin tu-man-hinh($nguong) {
  @media (min-width: $nguong) {
    @content;
  }
}

// Phép trừ biên duy nhất của SCSS — §7.1.
@mixin duoi-man-hinh($nguong) {
  @media (max-width: $nguong - 0.02px) {
    @content;
  }
}
```

Thang `$bp-*` có một bậc `$bp-xs` riêng của CoreAndSkill; giá trị chỉ quyết ở `DESIGN.md` §6.3 (kiến trúc sư chốt thang 2026-11-10, dòng cùng ngày ở [`../adr/nhat-ky-quyet-dinh.md`](../adr/nhat-ky-quyet-dinh.md)). Hậu tố của biến chỉ gồm chữ thường — cổng F58 đọc dòng `$bp-<chữ thường>: <N>px;` và báo mọi dạng khác —, nên bậc `2xl` chỉ khai khi có nơi dùng đầu tiên, cùng lượt nới bộ đọc của F58.

Component `@use 'spacing' as s;` rồi `@include s.tu-man-hinh(s.$bp-md) { … }`. Cần gỡ một hành vi chỉ có ở màn rộng thì `@include s.duoi-man-hinh(s.$bp-md) { … }` — mobile-first vẫn là mặc định (luật đầu bảng dưới).

| Luật | Vì sao |
| --- | --- |
| Thiết kế từ màn hình nhỏ trở lên (`min-width`), không ngược lại | Quy tắc cộng dồn dễ đọc hơn quy tắc trừ bớt |
| Không ẩn nội dung ở màn hình nhỏ để "cho gọn" | Nội dung bị ẩn là nội dung người dùng di động không bao giờ có |
| Bảng dữ liệu rộng: cuộn ngang **trong khung của nó**, không để cả trang cuộn ngang | Trang cuộn ngang làm mất luôn thanh điều hướng |
| Giá trị breakpoint chỉ khai ở `_spacing.scss` — ngoại lệ có tên duy nhất: tệp phản chiếu cho TypeScript ở §7.1 | Ba màn hình dùng ba ngưỡng khác nhau là lỗi không ai báo |

### 7.1 Dưới điểm ngắt, và điểm ngắt trong TypeScript — định nghĩa gốc

> ✅ **CÓ THẬT** (đối chiếu 2026-11-12): `src/FE/src/app/core/theme/diem-ngat.ts` có `export const TRUY_VAN_DUOI_BP_SM = '(max-width: 599.98px)';` — neo đầy đủ ở bảng đầu tệp, hàng §7.

**Dưới điểm ngắt** là `max-width` bằng giá trị của biến `$bp-*` **trừ `0.02px`** — một phép trừ cho cả SCSS lẫn TypeScript. Không trừ `1px`, không viết số nguyên.

**Ngoại lệ có tên** của luật *giá trị breakpoint chỉ khai ở `_spacing.scss`*: `matchMedia` cần điểm ngắt mà điều kiện `@media` của SCSS không đọc được từ TypeScript, nên giá trị có bản thứ hai — ở **đúng một tệp**, `src/FE/src/app/core/theme/diem-ngat.ts`. Luật F58.

| Ràng buộc | Nội dung |
| --- | --- |
| Dạng hằng | Chuỗi media query dựng sẵn, truyền thẳng vào `matchMedia`. Không xuất số px, không xuất hàm dựng truy vấn |
| Tên | `TRUY_VAN_DUOI_BP_<X>` cho `(max-width: …)`, `TRUY_VAN_TU_BP_<X>` cho `(min-width: …)`; `<X>` là hậu tố của `$bp-<x>` viết HOA |
| Giá trị | `DUOI`: giá trị `$bp-<x>` trừ `0.02px`. `TU`: đúng giá trị `$bp-<x>` |
| Chú thích | Khối `/** … */` liền trên mỗi hằng nêu đích danh **một** biến `$bp-<x>`, khớp hậu tố tên |
| Khai khi nào | Khi có nơi dùng — không phản chiếu sẵn cả thang |
| Ngoài tệp này | Không `.ts` nào viết `(max-width:` / `(min-width:` hay khai hằng điểm ngắt dạng số; component import hằng từ tệp này |

```typescript
// src/FE/src/app/core/theme/diem-ngat.ts — HÌNH DẠNG. Số thật tính từ _spacing.scss, không chép vào tài liệu.
/** Phản chiếu `$bp-xs` — dưới điểm ngắt. */
export const TRUY_VAN_DUOI_BP_XS = '(max-width: <giá trị $bp-xs trừ 0.02>px)';
```

Đổi một `$bp-*` thì đổi hằng cùng hậu tố ở tệp này; cổng F58 so từng hằng với `_spacing.scss` và nêu hằng lệch. Phép dò: [`../wiki-core/fe/trien-khai/05-gate.md`](../wiki-core/fe/trien-khai/05-gate.md) §8.16.

> 📖 Lý do, bẫy, ví dụ mở rộng: [`fe-ui-conventions.md`](../wiki-core/fe/ly-do/fe-ui-conventions.md) §7

---

## 8. Accessibility — mức tối thiểu bắt buộc

Mức sàn. Nền đầy đủ: [`../wiki-core/fe/15-accessibility.md`](../wiki-core/fe/15-accessibility.md).

| Yêu cầu | Kiểm bằng |
| --- | --- |
| Mọi ô nhập có `<label>` gắn đúng, hoặc `aria-label` khi không có nhãn nhìn thấy | Rule accessibility của angular-eslint trong lệnh lint |
| Nút chỉ có biểu tượng phải có `aria-label` | Rule `elements-content` của lint chỉ bắt nút **không có phần tử con nào** — nút chứa một icon lọt. Phần còn lại: cảnh báo bản dev của component nút, quét axe của lưới giao diện ([`../adr/0117-luoi-giao-dien-playwright-do-dom-theo-spec-design-axe-aa-api-gia-anh-chi-tham-khao.md`](../adr/0117-luoi-giao-dien-playwright-do-dom-theo-spec-design-axe-aa-api-gia-anh-chi-tham-khao.md)) trên màn lưới đi qua, và review. Kích hoạt lint hay `input.required`: vi phạm thật thứ hai lọt tới review hay lưới |
| Ô nhập mang nghĩa chuẩn — tên đăng nhập, mật khẩu hiện tại, mật khẩu mới, email — khai `autocomplete` đúng giá trị ([`../Design/Components/FormField.md`](../Design/Components/FormField.md) §Accessibility) | Review. Axe chỉ bắt giá trị sai, không bắt thiếu. Kích hoạt lint: vi phạm thật thứ hai lọt tới review |
| Thao tác được bằng bàn phím: tab tới được, Enter/Space kích hoạt | Thử tay khi làm màn hình mới |
| Không dùng **chỉ** màu để truyền trạng thái — kèm biểu tượng hoặc chữ | Review |
| Tương phản chữ/nền đạt mức AA | Token trong [`../Design/`](../Design/) đã tính; không tự chế màu mới |
| `@if` đổi nội dung vùng động thì vùng đó có `aria-live` | Review |

Bộ rule accessibility cho template bật sẵn trong `eslint.config.js`, **không** được tắt — nằm trong danh sách rule cấm `eslint-disable` ([`fe-architecture.md`](fe-architecture.md) §4.5).

---

## 9. Kiểu dữ liệu công khai của thư viện UI — định nghĩa gốc

Mọi kiểu trong mục này là **bề mặt công khai của Core**: đổi chúng là đổi hợp đồng — mục *Dự án phải làm gì* trong `CHANGELOG.md` ([`repo-artifact.md`](repo-artifact.md) §15.2).

🛑 **Đừng đếm số kiểu ở mục này rồi chép ra chỗ khác** ([`../../.claude/CLAUDE.md`](../../.claude/CLAUDE.md) §6).

Khối dưới chép theo mã, đối chiếu 2026-11-12: `UiMenuItem` — `src/FE/src/app/shared/components/menu-list/ui-menu-item.ts`, chuỗi `readonly disabledReason?: string;`; `CoreFilterChip` — `src/FE/src/app/shared/components/filter/src/filter.ts`, chuỗi `export interface CoreFilterChip {`; `ChipLoc` — mã riêng `src/FE/src/app/shared/components/list-view/chip-loc.ts`, chuỗi `export interface ChipLoc {`.

```typescript
/** Một mục của core-menu-list (Design/Components/Menu.md). Khai ở shared/components/menu-list/ui-menu-item.ts. */
export interface UiMenuItem {
  readonly key: string;
  readonly label: string;
  readonly icon?: CoreIconName;         // tên icon ổn định — kiểu của Icons.md
  readonly disabled?: boolean;          // vẫn hiện, vẫn nhận focus; kích hoạt bị bỏ qua
  readonly disabledReason?: string;     // đã dịch; hiện bằng lời chú khi rê chuột hay focus
  readonly danger?: boolean;            // hành động phá huỷ — tự dồn xuống cuối, sau một vạch ngăn; chữ như mục thường
}

/** Chip gỡ được của core-filter-chips (Design/Components/Filter.md). */
export interface CoreFilterChip {
  key: string;
  label: string;                        // "Tên điều kiện: giá trị" đã ghép
}

/** Chip điều kiện của màn danh sách — mã riêng, rộng hơn CoreFilterChip: chip chỉ đọc vẽ bằng core-chip-khoa. */
export interface ChipLoc {
  readonly key: string;
  readonly label: string;               // tên điều kiện: "Trạng thái"
  readonly value?: string | null;       // giá trị: "Hoạt động"
  readonly removable?: boolean;         // false = chip chỉ đọc (điều kiện hệ thống áp)
  readonly lockReason?: string;         // đã dịch; BẮT BUỘC khi removable = false, đi vào Tooltip
}
```

Không component nào nhận cây, nên mục này không có kiểu nút cây: `UiTreeNode` và `FilterField` không còn xuất hiện ở đâu dưới `src/FE/src` (đối chiếu 2026-11-10).

`CoreFilterChip` cùng `ChipLoc` thay `FilterChipItem` và `ToolbarChip`: `chipGoDuoc(`, `chipKhoa(` của `chip-loc.ts` tách một danh sách `ChipLoc` thành chip gỡ được và chip chỉ đọc ([`../Design/Components/Filter.md`](../Design/Components/Filter.md)). `Toolbar` đã gỡ khỏi mã theo [ADR-0131](../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) quyết định 10 (đối chiếu 2026-11-10): `ls src/FE/src/app/shared/components` không còn thư mục `toolbar`, và `grep -rl 'ToolbarChip' src/FE/src` không in gì.

> 📖 Lý do, bẫy, ví dụ mở rộng: [`fe-ui-conventions.md`](../wiki-core/fe/ly-do/fe-ui-conventions.md) §9

### Họ kiểu CỘT — mỗi component bảng tự khai kiểu cột

Mỗi component hiển thị dữ liệu dạng cột khai kiểu cột của riêng nó, trong chính thư mục component; **không có kiểu gốc chung**. `DataGrid` có **một** kiểu cột — `DataGridColumn`; bảng tĩnh `table[coreTable]` do nơi dùng tự vẽ `thead`, `tbody` nên không có kiểu cột. Chép theo mã, đối chiếu 2026-11-16: `src/FE/src/app/shared/components/data-grid/data-grid.types.ts`, chuỗi `export interface DataGridColumn {`.

```typescript
/** core-data-grid — khai ở shared/components/data-grid/data-grid.types.ts. */
export interface DataGridColumn {
  readonly key: string;        // cũng là khoá trong sortBy khi cột sắp xếp được, và khoá của coreDataGridCell
  readonly labelKey: string;   // khoá dịch của tiêu đề — lưới tự dịch
  readonly width?: string;     // bề rộng CSS; cột grow dùng nó làm bề rộng tối thiểu
  readonly align?: 'start' | 'end';
  readonly sortable?: boolean;
  readonly identifier?: boolean; // ghim sau cột chọn (nếu có), là th scope="row"
  readonly grow?: boolean;       // đúng một cột
}
```

Ô của cột không đi theo kiểu cột: dòng không có trường cùng `key` thì nơi dùng khai `ng-template[coreDataGridCell]`; cột thêm qua seam `CORE_SCREEN_EXT` vẽ bằng một mẫu lặp đọc `value(row)` của `ScreenExtColumn` ([`fe-architecture.md`](fe-architecture.md) §2.7).

> 📐 `EditableColumnDef` chưa có tệp thật trong `src/FE` hôm nay — chữ ký ở [`fe-ui-conventions-chua-thi-cong.md`](fe-ui-conventions-chua-thi-cong.md).

**Trường cùng nghĩa mang cùng tên và cùng kiểu ở mọi kiểu cột.** Kiểu cột mới, hay trường mới ở một kiểu đã có, chép đúng tên và kiểu của trường cùng nghĩa ở kiểu kia. Không có cổng nào kiểm điều này; người review kiểm.

> 📖 Lý do, bẫy, ví dụ mở rộng: [`fe-ui-conventions.md`](../wiki-core/fe/ly-do/fe-ui-conventions.md) §9

### Kiểu danh sách lựa chọn

Mỗi component nhận mảng lựa chọn khai kiểu của riêng nó; **không** gộp thành một kiểu chung. Chép theo mã, đối chiếu 2026-11-12: `CoreComboboxOption` — `src/FE/src/app/shared/components/combobox/src/combobox.ts`, chuỗi `export interface CoreComboboxOption<K = string> {`; `CoreSegmentedOption` — `src/FE/src/app/shared/components/segmented/src/segmented.ts`, chuỗi `export interface CoreSegmentedOption<T extends string = string> {`; `FooterLink` — `src/FE/src/app/shared/components/footer/footer.component.ts`, chuỗi `export interface FooterLink {`.

```typescript
export interface CoreComboboxOption<K = string> {           // core-combobox — mục không chọn được thì bỏ khỏi mảng, không khoá
  key: K; label: string;
  description?: string;                                     // mã, viết tắt — căn cuối dòng, cũng được tìm
  group?: string;                                           // mục cùng nhóm phải liền nhau trong options
  keywords?: string;                                        // chỉ để tìm, không hiện
}
export interface CoreSegmentedOption<T extends string = string> {   // core-segmented — generic theo kiểu giá trị
  value: T;
  label: string;
  icon?: CoreIconName;
  disabled?: boolean;                                       // chỉ option này không chọn được
}
// LanguageOption khai ở core/config/core-i18n.ts (fe-architecture.md §2.5), không tệp nào re-export — cùng kiểu với CORE_I18N.languages
export interface FooterLink { readonly label: string; readonly href: string; readonly external?: boolean }
```

Lối tắt khoảng ngày (`presets`, kiểu `DateRangePreset`) **không có trong mã** — `date-picker` không mang chúng (đối chiếu 2026-11-12); spec còn tả chúng, chờ *Cần chốt* 12 của [`../Design/Components/DatePicker.md`](../Design/Components/DatePicker.md).

`Tabs` và `Timeline` nhận phần tử con (`app-tab`, `app-timeline-item`), không nhận mảng dữ liệu, nên không có kiểu mục công khai — [`../Design/Components/Tabs.md`](../Design/Components/Tabs.md), [`../Design/Components/Timeline.md`](../Design/Components/Timeline.md).

### Kiểu của khung ứng dụng

`ToastItem` và `ToastRef` khai ở `core/` vì `ToastService` ở đó; component vẽ toast đọc chúng, không ngược lại. 🚧 Hai kiểu đang đổi theo [ADR-0163](../adr/0163-toast-goc-phai-duoi-bon-tone-moi-toast-tu-tat-loi-thuong-ve-toast-loi-nang-giu-hop-thong-bao-hop-theo-tone-o-chua-luu-la-cham-tron.md) — bốn tone, mọi toast tự tắt, không toast ở lại; khối `ToastItem` và đoạn `ToastRef` dưới chép lại theo mã khi lượt thi công xong (D44) — bảng chuyển tiếp ở ADR đó. Chép theo mã, đối chiếu 2026-11-10: `src/FE/src/app/core/toast/toast.model.ts`, chuỗi `readonly thoiGianTuTatMs: number | null;`; `src/FE/src/app/core/toast/toast.service.ts`, chuỗi `export class ToastRef {`.

`CoreNavItem` là mục của `core-sidenav`; chép theo mã, đối chiếu 2026-11-24.

Nguồn mẫu: `src/FE/src/app/shared/components/app-shell/nav-item.ts`, chuỗi `export interface CoreNavItem {`
```typescript
/** Một mục của core-sidenav (Design/Components/AppShell.md). Khai ở shared/components/app-shell/nav-item.ts. */
export interface CoreNavItem {                              // cây tối đa hai cấp; khoá track là vị trí trong mảng, không có id
  label: string;                                            // đã dịch
  icon?: CoreIconName;                                      // tên icon ổn định — tên từ máy chủ qua toMenuIconName ở platform/shell
  link?: string;                                            // mục có children là nút mở/đóng nhóm: link của nó bị bỏ qua
  exact?: boolean;                                          // so khớp chính xác — trang tổng quan
  badge?: string | number;
  children?: CoreNavItem[];
  heading?: boolean;                                        // tiêu đề nhóm: mở/đóng các mục bên dưới
  disabled?: boolean;                                       // tính năng tắt — KHÔNG dùng cho "không có quyền": mục đó máy chủ lọc
  hint?: string;                                            // lời chú của mục disabled, đã dịch, hiện bằng tooltip
}
```

```typescript
/** Một toast đang hiện — phần tử của ToastService.danhSach(). Khai ở core/toast/toast.model.ts. */
export interface ToastItem {
  readonly id: number;                                      // tăng dần — hai toast trùng nội dung là hai lần hiện
  readonly severity: 'success' | 'info' | 'warning' | 'danger';
  readonly summary: string;                                 // đã dịch
  readonly traceId: string | null;
  readonly hanhDong: ToastHanhDong | null;                  // { nhan: string; chay: () => void } — chạy tối đa một lần
  readonly thoiGianTuTatMs: number | null;                  // đã giải ở service; null = không tự tắt
}
```

`ToastRef` là lớp, không phải interface: mỗi lời gọi `thanhCong`, `thongTin`, `canhBao`, `loi` của `ToastService` trả một `ToastRef` mang `id`, `afterDismissed` — phát đúng một lần lý do ẩn (`'timeout' | 'action' | 'dismiss'`) rồi hoàn tất — và `dismiss()`. Hành vi: [`../Design/Components/Toast.md`](../Design/Components/Toast.md).

> 📐 `UploadItem` (dùng cho `FileUpload`) chưa có tệp thật trong `src/FE` hôm nay — chữ ký ở [`fe-ui-conventions-chua-thi-cong.md`](fe-ui-conventions-chua-thi-cong.md).

Ba luật đi kèm:

1. **`UiMenuItem` mang tiền tố `Ui`, các kiểu khác thì không**: `MenuItem` đã là tên entity phía backend ([`be-entity-domain.md`](be-entity-domain.md)). Kiểu nút cây, khi có component nhận cây, cũng mang tiền tố `Ui` (`UiTreeNode`): `TreeNode` là tên chung mà nhiều thư viện cây dùng, nên tên trần dễ trùng khi một thư viện chuyên dụng vào sau.
2. **Không kiểu nào để lọt kiểu của thư viện UI ra ngoài** ([`../Design/COMPONENTS.md`](../Design/COMPONENTS.md) §4 luật 2).
3. **Mọi chuỗi hiển thị trong MỌI kiểu ở mục này đã đi qua i18n TRƯỚC khi tới component** — không kiểu nào mang khoá dịch.

Bộ chọn của ba component lớp nổi — `app-dialog`, `app-dialog-confirm`, `app-dialog-layout`, `DialogService`; `app-drawer`, `app-drawer-layout`, `DrawerService`; `[appMenuTriggerFor]`, `[appMenu]`, `[appMenuItem]`, `app-menu-list` — và đủ API của chúng: spec cùng tên dưới [`../Design/Components/`](../Design/Components/). Mục này không chép lại.

> 📖 Lý do, bẫy, ví dụ mở rộng: [`fe-ui-conventions.md`](../wiki-core/fe/ly-do/fe-ui-conventions.md) §9

## 10. Đối chiếu luật

| Luật | Nội dung | Mục |
| --- | --- | --- |
| F8 | Template không chứa chữ tiếng Việt | §5 |
| F9 | Không còn cú pháp Angular cũ | §1.4 |
| F13 | Mọi `@for` có `track` — `ng build` ép | §1.2 |
| F23 | Mọi file ngôn ngữ có cùng tập khoá | §5.3 |
| F58 | Truy vấn độ rộng chỉ qua hai mixin của `_spacing.scss` và tệp phản chiếu điểm ngắt cho TypeScript | §7, §7.1 |
| F71 | Style chỉ đọc token — không màu literal, không `px` khác `0`, `1`; miễn trừ theo cú pháp `rgb(var(--x) / a)` và theo tệp nêu tên | §3 |

Bảng đầy đủ: [`../RULES.md`](../RULES.md) §7. Nền lý thuyết: [`../wiki-core/fe/04-design-token-system.md`](../wiki-core/fe/04-design-token-system.md) · [`../wiki-core/fe/05-component-library.md`](../wiki-core/fe/05-component-library.md) · [`../wiki-core/fe/08-i18n.md`](../wiki-core/fe/08-i18n.md).
