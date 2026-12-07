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
import { AddressFieldComponent } from '../../../shared/components/address-field/address-field.component';
import { PRODUCTION_MAX } from '../../../shared/models/production-numbers';
import { PLOT_FIELD_ID, PlotDialogStore } from '../../state/plot-dialog.store';

/**
 * Hộp Thêm / Sửa vườn — `Design/Screens/50-nong-nghiep-nong-ho-vuon.md`, mục *Danh sách vườn*: `Dialog` cỡ `md`, hai cột.
 * Component dumb về nghiệp vụ: đọc `PlotDialogStore` do nơi dùng cấp ở `providers` (danh sách vườn, chi tiết nông hộ), không
 * gọi máy chủ. [Lưu và tạo mới] chỉ có ở hộp Thêm.
 */
@Component({
  selector: 'app-plot-dialog',
  imports: [
    ReactiveFormsModule,
    TranslatePipe,
    CoreAlert,
    CoreButton,
    CoreCheckbox,
    CoreCombobox,
    CoreDatePicker,
    CoreDialogConfirm,
    CoreDialogHost,
    CoreFormField,
    CoreGrid,
    CoreInput,
    CoreLiveRegion,
    CoreSpan,
    AddressFieldComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './plot-dialog.component.html',
})
export class PlotDialogComponent {
  readonly store = input.required<PlotDialogStore>();
  protected readonly ids = PLOT_FIELD_ID;
  protected readonly max = PRODUCTION_MAX;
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
