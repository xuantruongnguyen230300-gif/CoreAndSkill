import { ChangeDetectionStrategy, Component } from '@angular/core';

import { CoreFormField } from '../../../../shared/components/form-field/public-api';
import { CoreInput } from '../../../../shared/components/form-field/public-api';
import { PHONG_BAN_MAU } from '../../models/mau-du-lieu.model';
import { TrungBayHangComponent } from '../trung-bay-hang/trung-bay-hang.component';
import { TrungBayMauComponent } from '../trung-bay-mau/trung-bay-mau.component';
import { TrungBayMucComponent } from '../trung-bay-muc/trung-bay-muc.component';

/** Design/Components/FormField.md — `core-form-field` cùng `coreInput` trên `input`, `textarea`, `select`. */
@Component({
  selector: 'app-mau-form-field',
  imports: [
    CoreFormField,
    CoreInput,
    TrungBayHangComponent,
    TrungBayMauComponent,
    TrungBayMucComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './mau-form-field.component.html',
})
export class MauFormFieldComponent {
  protected readonly phongBan = PHONG_BAN_MAU;
}
