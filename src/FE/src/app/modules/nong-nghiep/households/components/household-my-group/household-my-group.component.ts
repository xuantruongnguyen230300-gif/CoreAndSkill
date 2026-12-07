import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';

import { CoreButton } from '../../../../../shared/components/button/public-api';
import {
  CoreDescription,
  CoreDescriptions,
} from '../../../../../shared/components/descriptions/public-api';
import { DisplayTextPipe } from '../../../../../shared/pipes/format/format-pipes';
import type { ProductionGroup } from '../../../production-groups/models/production-group.model';
import { addressText } from '../../../shared/models/address.model';
import { nongNghiepRoute } from '../../../shared/models/nong-nghiep-resources';
import type { Household } from '../../models/household.model';

const GROUPS_ROUTE = nongNghiepRoute('production-groups');

/**
 * Phần *Nhóm sản xuất của tôi* của hồ sơ nông hộ (spec màn 51): Descriptions chỉ đọc — Tên nhóm · Loài nuôi trồng · Tiêu
 * chuẩn · Địa chỉ · Chế độ công khai — kèm liên kết "Xem nhóm" khi có quyền Xem nhóm; hộ bị loại khỏi nhóm thì chữ "Chưa thuộc
 * nhóm nào" (NH-AC-05.11). Component dumb: nhóm (`group`) do trang đọc, `null` khi chưa có hay không đọc được.
 */
@Component({
  selector: 'app-household-my-group',
  imports: [
    RouterLink,
    TranslatePipe,
    CoreButton,
    CoreDescription,
    CoreDescriptions,
    DisplayTextPipe,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './household-my-group.component.html',
  styleUrl: './household-my-group.component.scss',
})
export class HouseholdMyGroupComponent {
  readonly household = input.required<Household>();
  readonly group = input<ProductionGroup | null>(null);
  readonly canSeeGroup = input(false);

  protected readonly groupsRoute = GROUPS_ROUTE;

  protected groupAddressText(g: ProductionGroup): string {
    return addressText(g.address);
  }
}
