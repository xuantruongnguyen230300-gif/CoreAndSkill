import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { type AbstractControl, ReactiveFormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';

import { CoreAlert, CoreLiveRegion } from '../../../../../shared/components/alert/public-api';
import { CoreButton } from '../../../../../shared/components/button/public-api';
import { CoreCombobox } from '../../../../../shared/components/combobox/public-api';
import { CoreDialogConfirm } from '../../../../../shared/components/dialog-host/dialog-confirm.component';
import { CoreDialogHost } from '../../../../../shared/components/dialog-host/dialog.component';
import { CoreFormField, CoreInput } from '../../../../../shared/components/form-field/public-api';
import { CoreGrid, CoreSpan } from '../../../../../shared/components/layout/public-api';
import { RepeatRowsComponent } from '../../../shared/components/repeat-rows/repeat-rows.component';
import { UnitSuffixComponent } from '../../../shared/components/unit-suffix/unit-suffix.component';
import {
  type RequisitionLineGroup,
  RequisitionFormStore,
} from '../../state/requisition-form.store';

/**
 * Hộp Thêm phiếu yêu cầu cấp phát (spec màn 65): `Dialog` `lg`, `<form>` — Nông hộ (cán bộ chọn, tài khoản liên kết chỉ đọc), khối dòng
 * K5 (Nguyên vật liệu, Số lượng, Đơn vị tính chỉ đọc), chân [Huỷ] · [Gửi yêu cầu]. Có chữ phụ "Gửi xong không sửa được". Component dumb
 * (ADR-0049 điều 4): đọc `RequisitionFormStore` qua `input()`.
 */
@Component({
  selector: 'app-requisition-form-dialog',
  imports: [
    ReactiveFormsModule,
    TranslatePipe,
    RepeatRowsComponent,
    UnitSuffixComponent,
    CoreAlert,
    CoreButton,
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
  templateUrl: './requisition-form-dialog.component.html',
})
export class RequisitionFormDialogComponent {
  readonly store = input.required<RequisitionFormStore>();

  protected row(control: AbstractControl): RequisitionLineGroup {
    return control as RequisitionLineGroup;
  }
}
