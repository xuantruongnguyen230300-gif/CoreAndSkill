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
import { CoreDialogConfirm } from '../../../../../shared/components/dialog-host/dialog-confirm.component';
import { CoreDialogHost } from '../../../../../shared/components/dialog-host/dialog.component';
import { CoreFormField, CoreInput } from '../../../../../shared/components/form-field/public-api';
import { focusOSaiKhiGuiSai } from '../../../../../shared/forms/focus-o-sai-dau-tien';
import type { YieldEntryStore } from '../../state/yield-entry.store';

/**
 * Hộp nhập dự báo của một nông hộ (spec màn 59, mục *Hộp nhập dự báo của một nông hộ*): `Dialog` `sm`, thân là `<form>` với MỘT ô
 * số; focus lúc mở vào ô số. Dumb: đọc `YieldEntryStore` qua `input()`; không gọi máy chủ.
 */
@Component({
  selector: 'app-yield-entry-dialog',
  imports: [
    ReactiveFormsModule,
    TranslatePipe,
    CoreAlert,
    CoreButton,
    CoreDialogConfirm,
    CoreDialogHost,
    CoreFormField,
    CoreInput,
    CoreLiveRegion,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './yield-entry-dialog.component.html',
})
export class YieldEntryDialogComponent {
  readonly store = input.required<YieldEntryStore>();
  private readonly formEl = viewChild<ElementRef<HTMLFormElement>>('formEl');

  constructor() {
    focusOSaiKhiGuiSai(
      computed(() => this.store().failedSubmits()),
      () => this.formEl()?.nativeElement,
    );
  }
}
