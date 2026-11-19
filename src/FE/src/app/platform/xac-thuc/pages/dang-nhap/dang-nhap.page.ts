import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Injector,
  afterNextRender,
  computed,
  effect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import {
  AbstractControl,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';

import { AuthService } from '../../../../core/auth/auth.service';
import { maCommitNgan } from '../../../../core/config/phien-ban';
import { CORE_BRANDING } from '../../../../core/config/core-branding';
import { CORE_ROUTES } from '../../../../core/config/core-routes';
import { ApiFailureError } from '../../../../core/http/api-result.model';
import { cauLoiKhongPhaiApi, dichLoiChoMan } from '../../../../core/http/dich-loi';
import { applyFormFailure } from '../../../../shared/forms/apply-form-failure';
import { cauTungMa } from '../../../../shared/forms/field-errors-text';
import { fieldErrorText } from '../../../../shared/forms/field-error-text';
import { phanTuDangFocus, traFocus } from '../../../../shared/forms/tra-focus-sau-khi-mo-form';
import { CoreAuthCard } from '../../../../shared/components/auth-card/auth-card.component';
import { CoreAuthPage } from '../../../../shared/components/auth-page/auth-page.component';
import { CoreBusyIndicator } from '../../../../shared/components/busy-indicator/busy-indicator.component';
import { CoreFooter } from '../../../../shared/components/footer/footer.component';
import { CoreButton } from '../../../../shared/components/button/public-api';
import { CoreCombobox } from '../../../../shared/components/combobox/public-api';
import { CoreFormField } from '../../../../shared/components/form-field/public-api';
import { datFocusLucMo } from '../../../../shared/forms/focus-luc-mo';
import { CoreInput } from '../../../../shared/components/form-field/public-api';
import { CorePasswordReveal } from '../../../../shared/components/password-reveal/password-reveal.component';
import { CoreIcon } from '../../../../shared/components/icon/public-api';
import { DonViDangNhapStore } from '../../state/don-vi-dang-nhap.store';
import { docDonViDaNho, ghiDonViDaNho, xoaDonViDaNho } from '../../state/don-vi-da-nho';

type TenTruong = 'tenantCode' | 'userName' | 'password';

/** Khoá lỗi trường đơn vị trong `fieldErrors` của `CORE.VALIDATION.FAILED` (contracts/auth.md §3). */
const KHOA_LOI_DON_VI = 'TenantCode';

/**
 * Design/Screens/01-dang-nhap.md. MỘT form cho mọi tài khoản (ADR-0162 quyết định 3): ô Đơn vị chọn từ danh sách công
 * khai `GET /auth/tenants`, rồi tên đăng nhập, mật khẩu; danh sách đúng một mục thì ô ẩn và mục đó là `tenantCode`.
 * Không có `authGuard` — nơi duy nhất người chưa đăng nhập vào được. `returnUrl` chỉ nhận đường dẫn NỘI BỘ (`/`,
 * không `//`) — 07-auth-identity.md §2.2, chặn chuyển hướng mở. Mã đơn vị dùng lần cuối nhớ trên trình duyệt, chỉ ghi
 * sau khi đăng nhập thành công (`state/don-vi-da-nho.ts`).
 */
@Component({
  selector: 'app-dang-nhap',
  standalone: true,
  imports: [
    CorePasswordReveal,
    ReactiveFormsModule,
    TranslatePipe,
    CoreAuthPage,
    CoreAuthCard,
    CoreBusyIndicator,
    CoreCombobox,
    CoreFormField,
    CoreInput,
    CoreIcon,
    CoreFooter,
    CoreButton,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [DonViDangNhapStore],
  templateUrl: './dang-nhap.page.html',
  styleUrl: './dang-nhap.page.scss',
})
export class DangNhapPage {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly routes = inject(CORE_ROUTES);
  private readonly translate = inject(TranslateService);
  private readonly branding = inject(CORE_BRANDING);
  private readonly injector = inject(Injector);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  /** Phần tử giữ focus lúc khoá form — trả lại sau khi mở khoá vì gửi hỏng (AuthCard.md §Accessibility). */
  private phanTuGiuFocus: HTMLElement | null = null;

  protected readonly donVi = inject(DonViDangNhapStore);

  protected readonly namHienTai = new Date().getFullYear();
  /** 7 ký tự đầu mã commit lúc build; `null` → `Footer` ẩn phần phiên bản (Footer.md §Phiên bản hiển thị). */
  protected readonly maCommit = maCommitNgan();
  protected readonly tenHeThong = this.branding.name;

  private readonly oDonVi = viewChild(CoreCombobox);
  private readonly oTenDangNhap = viewChild<ElementRef<HTMLInputElement>>('oTenDangNhap');
  private readonly oMatKhau = viewChild<ElementRef<HTMLInputElement>>('oMatKhau');
  /** `read: ElementRef`: `#nutThuLai` đứng trên `coreButton` (một component), nên không đọc thì nhận thể hiện `CoreButton`, không phải phần tử. */
  private readonly nutThuLai = viewChild('nutThuLai', { read: ElementRef<HTMLButtonElement> });

  protected readonly form = this.fb.group({
    tenantCode: this.fb.control('', [Validators.required]),
    userName: this.fb.control('', [Validators.required]),
    password: this.fb.control('', [Validators.required]),
  });

  protected readonly dangGui = signal(false);
  protected readonly daGui = signal(false);
  protected readonly loiChung = signal<string | null>(null);
  /** Khu lỗi của khung: lỗi của danh sách đơn vị (tải hỏng, rỗng) đứng trước lỗi của lần gửi — chưa có danh sách thì chưa gửi được. */
  protected readonly khuLoi = computed(() => this.donVi.cauLoi() ?? this.loiChung());

  constructor() {
    // Vào màn: form khoá tới khi danh sách đơn vị về (Screens/01 mục *Trạng thái*).
    this.taiDonVi();
    // Tải hỏng: focus vào nút "Thử lại" khi focus còn ở `<body>` hay ở chính nút vừa bấm. Theo dõi chính nút (không theo
    // `trangThai`): tải hỏng ngay lúc dựng thì trạng thái đổi TRƯỚC khi nút được vẽ, đặt hẹn theo trạng thái là hẹn sớm
    // hơn nút. Chỉ chạm DOM — không ghi signal nào.
    effect(() => {
      const nut = this.nutThuLai()?.nativeElement;
      if (nut) afterNextRender(() => this.focusNutThuLai(nut), { injector: this.injector });
    });
  }

  /** Tải (hay tải lại, nút "Thử lại") danh sách đơn vị; form khoá tới khi về. */
  protected taiDonVi(): void {
    this.form.disable({ emitEvent: false });
    this.donVi.tai(() => this.khiCoDonVi());
  }

  /**
   * Danh sách về. Không mục nào: ba ô ở lại khoá, khu lỗi báo (cửa `DonViDangNhapStore`). Đúng một mục: ô Đơn vị
   * không còn trên màn, `tenantCode` là mã của mục đó (control tắt nên không validate, `getRawValue` vẫn có). Từ hai
   * mục: chọn sẵn mã đã nhớ nếu còn trong danh sách; không còn — đơn vị đã ngưng — thì bỏ mã đó.
   */
  private khiCoDonVi(): void {
    const ds = this.donVi.donVi();
    if (ds.length === 0) return;
    const { tenantCode, userName, password } = this.form.controls;
    this.form.enable({ emitEvent: false });
    if (ds.length === 1) {
      tenantCode.setValue(ds[0].code);
      tenantCode.disable({ emitEvent: false });
    } else {
      const nho = docDonViDaNho();
      const conTrongDanhSach = nho !== null && ds.some((d) => d.code === nho);
      if (nho !== null && !conTrongDanhSach) xoaDonViDaNho();
      tenantCode.setValue(conTrongDanhSach ? nho : '');
    }
    for (const c of [tenantCode, userName, password]) {
      c.markAsUntouched();
      c.updateValueAndValidity({ emitEvent: false });
    }
    // Chỉ đặt focus khi focus còn ở `<body>`: người dùng đã bấm vào đâu thì không giật đi (bảng dịch hàng 30).
    afterNextRender(
      () => {
        if (phanTuDangFocus(this.host.nativeElement) === null) {
          this.focusO((c) => c.value === '', true);
        }
      },
      { injector: this.injector },
    );
  }

  private focusNutThuLai(nut: HTMLButtonElement): void {
    const dang = document.activeElement;
    if (dang === null || dang === document.body || dang === nut) nut.focus();
  }

  /**
   * Focus ô đầu tiên (theo thứ tự trên màn) thoả `chon`; không ô nào thoả thì ô đầu tiên. Ô Đơn vị chỉ có khi danh
   * sách từ hai mục. `lucMo`: danh sách vừa về → đặt cờ ô tự nhận focus (`datFocusLucMo`); còn lại là trả focus sau
   * gửi → `focus()` thường, không cờ (fe-ui-conventions.md §6.5).
   */
  private focusO(chon: (c: AbstractControl<string>) => boolean, lucMo = false): void {
    const { tenantCode, userName, password } = this.form.controls;
    const dichVu = (el: ElementRef<HTMLInputElement> | undefined): (() => void) | null =>
      el ? () => (lucMo ? datFocusLucMo(el.nativeElement) : el.nativeElement.focus()) : null;
    const oDonVi = this.oDonVi();
    const cacO = [
      ...(oDonVi && !this.donVi.motMuc()
        ? [{ c: tenantCode, dat: (): void => oDonVi.focus(lucMo) }]
        : []),
      { c: userName, dat: dichVu(this.oTenDangNhap()) },
      { c: password, dat: dichVu(this.oMatKhau()) },
    ];
    (cacO.find(({ c }) => chon(c)) ?? cacO[0]).dat?.();
  }

  private khoaForm(): void {
    this.phanTuGiuFocus = phanTuDangFocus(this.host.nativeElement);
    this.dangGui.set(true);
    this.form.disable({ emitEvent: false });
  }

  /** Mở khoá TRƯỚC khi gắn lỗi máy chủ: `enable` chạy lại validator và xoá lỗi `server` đã gắn. */
  private moForm(): void {
    this.dangGui.set(false);
    this.form.enable({ emitEvent: false });
    if (this.donVi.motMuc()) {
      this.form.controls.tenantCode.disable({ emitEvent: false });
    }
  }

  /** Sau lần render kế (ô đã hết `disabled`): về phần tử cũ, không được thì ô lỗi đầu tiên, rồi ô đầu form. */
  private traFocusSauLoi(): void {
    const truoc = this.phanTuGiuFocus;
    this.phanTuGiuFocus = null;
    afterNextRender(() => traFocus(truoc, () => this.focusO((c) => c.invalid)), {
      injector: this.injector,
    });
  }

  protected loiCua(ten: TenTruong): string | null {
    return fieldErrorText(this.form.controls[ten], this.daGui(), this.translate);
  }

  protected gui(): void {
    // Danh sách chưa về, hỏng hay rỗng: form khoá, không có gì để gửi.
    if (!this.donVi.dungDuoc()) return;
    this.daGui.set(true);
    this.loiChung.set(null);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.focusO((c) => c.invalid);
      return;
    }

    const { tenantCode, userName, password } = this.form.getRawValue();
    this.khoaForm();
    this.auth.dangNhap({ tenantCode, userName, password }).subscribe({
      next: () => {
        // Nhớ đơn vị CHỈ sau khi đăng nhập thành công — chọn nhầm rồi trượt thì không nhớ (ADR-0162 quyết định 5).
        ghiDonViDaNho(tenantCode);
        this.moForm();
        this.dieuHuongSauDangNhap();
      },
      error: (err: unknown) => {
        this.moForm();
        this.xuLyLoi(err);
        this.traFocusSauLoi();
      },
    });
  }

  private dieuHuongSauDangNhap(): void {
    // returnUrl chỉ nhận đường dẫn NỘI BỘ — chặn chuyển hướng mở (07-auth-identity.md §2.2).
    const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
    const hopLe = returnUrl !== null && returnUrl.startsWith('/') && !returnUrl.startsWith('//');

    if (this.auth.phaiDoiMatKhau()) {
      // Mang returnUrl SANG màn đổi mật khẩu bắt buộc — nó cần dùng lại sau khi đổi xong
      // (Design/Screens/01-dang-nhap.md, luồng "đổi xong → returnUrl hợp lệ | sauDangNhap").
      // Guard tự tìm URL này khi chặn trực tiếp KHÔNG mang returnUrl — đúng vì lúc đó không có
      // đường quay lại nào để mang (fe-routing-guard.md §5.2).
      void this.router.navigate(
        [this.routes.doiMatKhauBatBuoc],
        hopLe ? { queryParams: { returnUrl } } : {},
      );
      return;
    }

    void this.router.navigateByUrl(hopLe ? returnUrl : this.routes.sauDangNhap);
  }

  private xuLyLoi(err: unknown): void {
    if (!(err instanceof ApiFailureError)) {
      this.loiChung.set(cauLoiKhongPhaiApi(this.translate));
      return;
    }

    const ma = err.body?.error.code;

    // INVALID_CREDENTIALS: MỘT câu cho cả bốn ca, KHÔNG tô đỏ ô nào (không lộ phần nào sai — auth.md §3), kể cả ô
    // Đơn vị và kể cả khi máy chủ gửi kèm `fieldErrors` trỏ vào `TenantCode`. Rơi xuống `dichLoiChoMan` dưới đây.

    // CORE.VALIDATION.FAILED gắn vào đúng ô theo khoá UserName/Password/TenantCode. Khoá TenantCode khi ô Đơn vị ẩn
    // (danh sách một mục) không có ô để gắn: vào khu lỗi với câu của mã.
    if (ma === 'CORE.VALIDATION.FAILED') {
      this.loiChung.set(this.loiHopLe(err));
      return;
    }

    // CORE.RATE_LIMIT.EXCEEDED (429): `ApiFailureError` chỉ mang envelope, không mang header —
    // đủ dùng vì BE gửi CÙNG số giây trong `messageParams.RetryAfterSeconds` (auth.md §10).
    // Lớp lỗi xuyên suốt (5xx, 403 CORE.AUTH.*) → khu lỗi trống: interceptor đã hiện hộp lỗi kèm traceId.
    this.loiChung.set(dichLoiChoMan(this.translate, err));
  }

  /** `VALIDATION.FAILED`: câu cho khu lỗi chung, hoặc `null` khi mọi mã đã hiện dưới ô. */
  private loiHopLe(err: ApiFailureError): string | null {
    const fieldErrors = err.body?.error.fieldErrors ?? {};
    const loiDonVi = fieldErrors[KHOA_LOI_DON_VI] ?? [];
    if (!this.donVi.motMuc() || loiDonVi.length === 0 || !err.body) {
      return applyFormFailure(this.form, err, this.translate);
    }
    const conLai = Object.fromEntries(
      Object.entries(fieldErrors).filter(([khoa]) => khoa !== KHOA_LOI_DON_VI),
    );
    const cauDonVi = cauTungMa(this.translate, loiDonVi);
    const cacLoiKhac = Object.values(conLai).some((loi) => loi.length > 0)
      ? applyFormFailure(
          this.form,
          new ApiFailureError(
            { ...err.body, error: { ...err.body.error, fieldErrors: conLai } },
            err.status,
          ),
          this.translate,
        )
      : null;
    return [cauDonVi, cacLoiKhac].filter((c) => c !== null).join('\n');
  }
}
