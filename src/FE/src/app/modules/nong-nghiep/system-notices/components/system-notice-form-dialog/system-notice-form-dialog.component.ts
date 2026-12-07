import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  input,
  viewChild,
} from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';

import { CoreAlert, CoreLiveRegion } from '../../../../../shared/components/alert/public-api';
import { CoreButton } from '../../../../../shared/components/button/public-api';
import { CoreCheckbox } from '../../../../../shared/components/checkbox/public-api';
import { CoreCombobox } from '../../../../../shared/components/combobox/public-api';
import { CoreDialogConfirm } from '../../../../../shared/components/dialog-host/dialog-confirm.component';
import { CoreDialogHost } from '../../../../../shared/components/dialog-host/dialog.component';
import { CoreFormField, CoreInput } from '../../../../../shared/components/form-field/public-api';
import {
  CoreGrid,
  CoreSpan,
  type CoreResponsiveSpan,
} from '../../../../../shared/components/layout/public-api';
import { focusOSaiKhiGuiSai } from '../../../../../shared/forms/focus-o-sai-dau-tien';
import type { SystemNoticeFormStore } from '../../state/system-notice-form.store';

/**
 * Hộp soạn thông báo hệ thống (spec màn 77, mục *Hộp soạn / gửi / xem thông báo*): `Dialog` `lg`, hai cột (một cột khi hộp
 * hẹp). Dumb: đọc `SystemNoticeFormStore` qua `input()`, không gọi máy chủ. Không thẻ lịch gửi, không ô Kênh, không ô tệp.
 * [Gửi…] chỉ khi có quyền Gửi (`canSend`) và thông báo còn Nháp.
 */
@Component({
  selector: 'app-system-notice-form-dialog',
  imports: [
    ReactiveFormsModule,
    TranslatePipe,
    CoreAlert,
    CoreButton,
    CoreCheckbox,
    CoreCombobox,
    CoreDialogConfirm,
    CoreDialogHost,
    CoreFormField,
    CoreGrid,
    CoreInput,
    CoreLiveRegion,
    CoreSpan,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './system-notice-form-dialog.component.html',
})
export class SystemNoticeFormDialogComponent {
  readonly store = input.required<SystemNoticeFormStore>();
  /** Có quyền Gửi (thao tác riêng, `P6-Q13` d): thiếu thì hộp chỉ có [Huỷ] · [Lưu nháp]. */
  readonly canSend = input(false);
  /** Hai cột theo bề rộng vùng chứa của chính lưới, một cột khi hẹp (Layout.md). */
  protected readonly half: CoreResponsiveSpan = { base: 'full', sm: 6 };
  private readonly formEl = viewChild<ElementRef<HTMLFormElement>>('formEl');

  constructor() {
    focusOSaiKhiGuiSai(
      computed(() => this.store().failedSubmits()),
      () => this.formEl()?.nativeElement,
    );
  }
}
