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
import { TranslatePipe } from '@ngx-translate/core';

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
import { DIARY_FIELD_ID, type DiseaseDiaryFormStore } from '../../state/disease-diary-form.store';

/**
 * Hộp Ghi nhật ký dịch bệnh (spec màn 58, mục *Hộp ghi nhật ký*): `Dialog` `md`, hai cột (một cột khi hộp hẹp). Dumb: đọc
 * `DiseaseDiaryFormStore` qua `input()`; không gọi máy chủ. [Lưu và tạo mới] giữ Mùa vụ và Nông hộ rồi đưa focus vào ô Vườn.
 */
@Component({
  selector: 'app-disease-diary-form-dialog',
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
  templateUrl: './disease-diary-form-dialog.component.html',
})
export class DiseaseDiaryFormDialogComponent {
  readonly store = input.required<DiseaseDiaryFormStore>();
  protected readonly ids = DIARY_FIELD_ID;
  /** Hai cột theo bề rộng vùng chứa của chính lưới, một cột khi hẹp (Layout.md). */
  protected readonly half: CoreResponsiveSpan = { base: 'full', sm: 6 };
  private readonly formEl = viewChild<ElementRef<HTMLFormElement>>('formEl');
  private readonly injector = inject(Injector);

  constructor() {
    focusOSaiKhiGuiSai(
      computed(() => this.store().failedSubmits()),
      () => this.formEl()?.nativeElement,
    );
    // Sau [Lưu và tạo mới] hộp không mở lại nên không có focus lúc mở: đặt tay vào ô Vườn.
    effect(() => {
      if (this.store().focusPlotTick() === 0) return;
      untracked(() =>
        afterNextRender(() => focusFieldOnOpen(DIARY_FIELD_ID.plotId), { injector: this.injector }),
      );
    });
  }
}
