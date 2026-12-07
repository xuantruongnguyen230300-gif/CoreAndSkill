import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';

import { CoreAvatar } from '../../../../../shared/components/avatar/public-api';
import {
  CoreDescription,
  CoreDescriptions,
} from '../../../../../shared/components/descriptions/public-api';
import { DisplayTextPipe, DisplayUnitPipe } from '../../../../../shared/pipes/format/format-pipes';
import { nongNghiepRoute } from '../../../shared/models/nong-nghiep-resources';
import type { Household } from '../../models/household.model';

const GROUPS_ROUTE = nongNghiepRoute('production-groups');

/**
 * Header tóm tắt của chi tiết nông hộ (spec màn 50, mục *Chi tiết nông hộ*; cũng là header của hồ sơ của tôi, spec màn 51):
 * avatar chữ cái đầu tên và năm cặp nhãn–giá trị — Mã nông hộ · Nhóm sản xuất (liên kết sang chi tiết nhóm khi có quyền Xem
 * nhóm) · Số điện thoại · Tổng diện tích · Năng lực sản xuất. Component dumb; đặt làm `[coreObjectPageHeader]` của ObjectPage.
 */
@Component({
  selector: 'app-household-summary',
  imports: [
    RouterLink,
    TranslatePipe,
    CoreAvatar,
    CoreDescription,
    CoreDescriptions,
    DisplayTextPipe,
    DisplayUnitPipe,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './household-summary.component.html',
  styleUrl: './household-summary.component.scss',
})
export class HouseholdSummaryComponent {
  readonly household = input.required<Household>();
  /** Có quyền Xem nhóm thì tên nhóm là liên kết. */
  readonly canSeeGroup = input(false);

  protected readonly groupsRoute = GROUPS_ROUTE;
}
