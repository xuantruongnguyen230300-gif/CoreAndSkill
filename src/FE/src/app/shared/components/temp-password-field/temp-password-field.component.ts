import { CdkCopyToClipboard } from '@angular/cdk/clipboard';
import { LiveAnnouncer } from '@angular/cdk/a11y';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  booleanAttribute,
  contentChild,
  effect,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { FormControlDirective, FormResetEvent } from '@angular/forms';
import { TranslateService, TranslatePipe } from '@ngx-translate/core';

import { sinhMatKhauTam } from '../../forms/sinh-mat-khau-tam';
import { CoreButton } from '../button/public-api';
import { CoreFormField, CoreInput } from '../form-field/public-api';
import { CoreIcon } from '../icon/public-api';
import { CorePasswordReveal } from '../password-reveal/password-reveal.component';

/** Thời gian nút Sao chép giữ nhãn "Đã sao chép" rồi trở lại, mili giây. */
export const THOI_GIAN_BAO_DA_SAO_CHEP_MS = 2000;

/**
 * Ô "mật khẩu tạm" dùng chung: một `core-form-field` có nút hiện/ẩn, thêm hai nút **Tạo mật khẩu** và **Sao chép**.
 *
 * Màn đặt ô nhập vào làm nội dung chiếu, gắn reactive form như mọi ô khác — component này không dựng ô mới:
 * `<core-temp-password-field [label] [hint] [error] required><input coreInput id="…" type="password"
 * autocomplete="new-password" [formControl]="…" /></core-temp-password-field>`. Control lấy từ chính
 * `[formControl]` của ô chiếu vào, nên màn không truyền control hai lần.
 *
 * - **Tạo mật khẩu**: `sinhMatKhauTam()` điền vào ô, đánh dấu control dirty và touched, chuyển ô sang chế độ hiện chữ
 *   để người quản trị thấy mật khẩu vừa tạo. Bấm lại thì sinh mật khẩu mới.
 * - **Sao chép**: chép giá trị đang có trong ô vào clipboard (`cdkCopyToClipboard`). Tắt khi ô rỗng. Nhãn đổi thành
 *   "Đã sao chép" kèm dấu tích 2 giây, và báo trình đọc màn hình qua `LiveAnnouncer`. Không toast: hộp đang mở.
 * - Mật khẩu không gửi đi đâu, không ghi log; hộp đặt lại control thì ô trở về chế độ ẩn.
 *
 * Component dumb: không gọi HTTP, không giữ phiên; chỉ chạm control của form do màn cấp.
 */
@Component({
  selector: 'core-temp-password-field',
  imports: [
    CdkCopyToClipboard,
    CoreButton,
    CoreFormField,
    CoreIcon,
    CorePasswordReveal,
    TranslatePipe,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './temp-password-field.component.html',
  styleUrl: './temp-password-field.component.scss',
})
export class CoreTempPasswordField {
  private readonly announcer = inject(LiveAnnouncer);
  private readonly dich = inject(TranslateService);
  private readonly destroyRef = inject(DestroyRef);

  /** Nhãn của ô (đã dịch). */
  readonly label = input.required<string>();
  /** Gợi ý dưới ô (đã dịch). */
  readonly hint = input<string>();
  /** Câu lỗi đã tính sẵn, `null` = không có lỗi. */
  readonly error = input<string | null>();
  readonly required = input(false, { transform: booleanAttribute });

  /** Control của ô chiếu vào — lấy từ `[formControl]` của nó. */
  private readonly formControl = contentChild(FormControlDirective);
  /** `<input coreInput>` chiếu vào: DI của nó không đi qua `core-form-field` trong view này nên được gắn khung ở dưới. */
  private readonly oNhapCore = contentChild(CoreInput);
  private readonly khung = viewChild(CoreFormField);
  /** Phần tử `<input coreInput>` chiếu vào — chỗ nút hiện/ẩn điều khiển. */
  protected readonly oNhap = contentChild<CoreInput, ElementRef<HTMLInputElement>>(CoreInput, {
    read: ElementRef,
  });

  /** Ô đang hiện dạng chữ (hai chiều với nút hiện/ẩn). */
  protected readonly hien = signal(false);
  /** Giá trị đang có trong ô — cho nút Sao chép. */
  protected readonly giaTri = signal('');
  /** Control đang khoá (form khoá lúc gửi): hai nút khoá theo. */
  protected readonly khoa = signal(false);
  protected readonly vuaSaoChep = signal(false);

  private hen: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    // Nhãn `for`, id, `aria-invalid`, `aria-required`, `aria-describedby` của ô do `core-form-field` cấp.
    effect(() => {
      const o = this.oNhapCore();
      const khung = this.khung();
      if (o && khung) o.ganKhung(khung);
    });
    effect((onCleanup) => {
      const c = this.formControl()?.control;
      if (!c) return;
      const dongBo = () => {
        this.giaTri.set(typeof c.value === 'string' ? c.value : '');
        this.khoa.set(c.disabled);
      };
      dongBo();
      // `events` gồm đổi giá trị, đổi trạng thái (khoá/mở) và đặt lại.
      const dangKy = c.events.subscribe((e) => {
        if (e instanceof FormResetEvent) {
          this.hien.set(false);
          this.tatBaoDaSaoChep();
        }
        dongBo();
      });
      onCleanup(() => dangKy.unsubscribe());
    });
    this.destroyRef.onDestroy(() => clearTimeout(this.hen));
  }

  protected taoMatKhau(): void {
    const c = this.formControl()?.control;
    if (!c || c.disabled) return;
    c.setValue(sinhMatKhauTam());
    c.markAsDirty();
    c.markAsTouched();
    this.hien.set(true);
    // Mật khẩu mới thì lần "Đã sao chép" trước không còn đúng.
    this.tatBaoDaSaoChep();
  }

  protected daSaoChep(thanhCong: boolean): void {
    if (!thanhCong) return;
    this.vuaSaoChep.set(true);
    this.announcer.announce(
      String(this.dich.instant('chung.matKhauTam.daSaoChepThongBao')),
      'polite',
    );
    clearTimeout(this.hen);
    this.hen = setTimeout(() => this.vuaSaoChep.set(false), THOI_GIAN_BAO_DA_SAO_CHEP_MS);
  }

  private tatBaoDaSaoChep(): void {
    clearTimeout(this.hen);
    this.vuaSaoChep.set(false);
  }
}
