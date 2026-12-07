import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import {
  CoreDescription,
  CoreDescriptions,
} from '../../../../../shared/components/descriptions/public-api';
import { CoreTag } from '../../../../../shared/components/tag/public-api';
import { DisplayDatePipe, DisplayTextPipe } from '../../../../../shared/pipes/format/format-pipes';
import { addressText } from '../../../shared/models/address.model';
import type { Household } from '../../models/household.model';

/**
 * Phần *Thông tin chung* của chi tiết nông hộ (spec màn 50): Tên nông hộ · Số điện thoại · E-mail · Giới tính · Ngày sinh ·
 * Số CCCD · Nơi cấp · Ngày cấp · Địa chỉ liên hệ; giá trị trống hiện "—" (NH-AC-04.5). Component dumb.
 */
@Component({
  selector: 'app-household-general-info',
  imports: [
    TranslatePipe,
    CoreDescription,
    CoreDescriptions,
    CoreTag,
    DisplayDatePipe,
    DisplayTextPipe,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './household-general-info.component.html',
})
export class HouseholdGeneralInfoComponent {
  readonly household = input.required<Household>();

  protected addressText(h: Household): string {
    return addressText(h.address);
  }

  protected genderKey(h: Household): string | null {
    return h.gender === null ? null : `nongNghiep.households.gender.${h.gender}`;
  }
}
