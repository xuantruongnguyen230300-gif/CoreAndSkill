import { ChangeDetectionStrategy, Component, input } from '@angular/core';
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
import { DisplayTextPipe } from '../../../../../shared/pipes/format/format-pipes';
import type { SaleRequestFormStore } from '../../state/sale-request-form.store';

/**
 * Hộp Thêm phiếu yêu cầu bán hàng (spec màn 69): `Dialog` `md`, `<form>`, lưới hai cột — Nông hộ (nhân viên chọn, tài khoản liên kết chỉ
 * đọc), Mùa vụ, Vườn, Nhóm sản xuất và Sản phẩm (chỉ đọc, tự điền), Số lượng dự kiến, Ngày dự kiến thu hoạch, Ghi chú; chân [Huỷ] ·
 * [Gửi yêu cầu]. Có chữ phụ "Gửi xong không sửa được". Component dumb (ADR-0049 điều 4): đọc `SaleRequestFormStore` qua `input()`.
 */
@Component({
  selector: 'app-sale-request-form-dialog',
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
    DisplayTextPipe,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './sale-request-form-dialog.component.html',
})
export class SaleRequestFormDialogComponent {
  readonly store = input.required<SaleRequestFormStore>();
  protected readonly half: CoreResponsiveSpan = { base: 'full', sm: 6 };
}
