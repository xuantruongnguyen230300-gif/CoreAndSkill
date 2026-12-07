import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Injector,
  afterNextRender,
  computed,
  effect,
  inject,
  input,
  untracked,
  viewChild,
} from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';

import { CoreAlert, CoreLiveRegion } from '../../../../../shared/components/alert/public-api';
import { CoreButton } from '../../../../../shared/components/button/public-api';
import { CoreCombobox } from '../../../../../shared/components/combobox/public-api';
import { CoreDatePicker } from '../../../../../shared/components/date-picker/public-api';
import { CoreDialogConfirm } from '../../../../../shared/components/dialog-host/dialog-confirm.component';
import { CoreDialogHost } from '../../../../../shared/components/dialog-host/dialog.component';
import { CoreFormField, CoreInput } from '../../../../../shared/components/form-field/public-api';
import {
  CoreGrid,
  CoreSpan,
  type CoreResponsiveSpan,
} from '../../../../../shared/components/layout/public-api';
import { focusOSaiKhiGuiSai } from '../../../../../shared/forms/focus-o-sai-dau-tien';
import { focusFieldOnOpen } from '../../../shared/state/focus-field';
import {
  YIELD_PERIOD_FIELD_ID,
  type YieldPeriodFormStore,
} from '../../state/yield-period-form.store';

/**
 * Hộp Thêm / Sửa kỳ dự báo (spec màn 59): `Dialog` `lg`, hai cột (một cột khi hộp hẹp), nhóm *Thông tin từ mùa vụ* gồm sáu ô chỉ
 * đọc. Dumb: đọc `YieldPeriodFormStore` qua `input()`; không gọi máy chủ. [Lưu và thêm mới] chỉ ở hộp Thêm, giữ Mùa vụ.
 */
@Component({
  selector: 'app-yield-period-form-dialog',
  imports: [
    ReactiveFormsModule,
    TranslatePipe,
    CoreAlert,
    CoreButton,
    CoreCombobox,
    CoreDatePicker,
    CoreDialogConfirm,
    CoreDialogHost,
    CoreFormField,
    CoreGrid,
    CoreInput,
    CoreLiveRegion,
    CoreSpan,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './yield-period-form-dialog.component.html',
  styleUrl: './yield-period-form-dialog.component.scss',
})
export class YieldPeriodFormDialogComponent {
  readonly store = input.required<YieldPeriodFormStore>();
  private readonly translate = inject(TranslateService);
  protected readonly ids = YIELD_PERIOD_FIELD_ID;
  /** Hai cột theo bề rộng vùng chứa của chính lưới, một cột khi hẹp (Layout.md). */
  protected readonly half: CoreResponsiveSpan = { base: 'full', sm: 6 };
  private readonly formEl = viewChild<ElementRef<HTMLFormElement>>('formEl');
  private readonly injector = inject(Injector);

  protected readonly cycles = computed(() =>
    this.store().cycleOptions.map(([wire, value]) => ({
      wire,
      value,
      label: this.translate.instant(`nongNghiep.yieldForecasts.cycle.${value}`) as string,
    })),
  );

  constructor() {
    focusOSaiKhiGuiSai(
      computed(() => this.store().failedSubmits()),
      () => this.formEl()?.nativeElement,
    );
    // Sau [Lưu và thêm mới] hộp không mở lại nên không có focus lúc mở: đặt tay vào ô Loại kỳ.
    effect(() => {
      if (this.store().focusCycleTick() === 0) return;
      untracked(() =>
        afterNextRender(() => focusFieldOnOpen(YIELD_PERIOD_FIELD_ID.cycle), {
          injector: this.injector,
        }),
      );
    });
  }
}
