import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';

import { CoreCard } from '../../../../../shared/components/card/public-api';
import {
  CoreDataGrid,
  CoreDataGridCell,
  type DataGridColumn,
  type DataGridState,
} from '../../../../../shared/components/data-grid/public-api';
import { CoreEmptyState } from '../../../../../shared/components/empty-state/public-api';
import { CoreTag } from '../../../../../shared/components/tag/public-api';
import {
  DisplayDatePipe,
  DisplayNumberPipe,
  DisplayTextPipe,
} from '../../../../../shared/pipes/format/format-pipes';
import { nongNghiepRoute } from '../../../shared/models/nong-nghiep-resources';
import type { HomeAssessment } from '../../models/home.model';

const k = (path: string): string => `nongNghiep.trangChu.farmer.assess.${path}`;

/** Bốn cột theo Screens/79: Kế hoạch · Ngày hoàn thành · Điểm (%) · Kết quả. Không hành động khắc phục (DG-AC-03.3). */
const COLUMNS: readonly DataGridColumn[] = [
  { key: 'plan', labelKey: k('col.plan'), identifier: true, grow: true, width: '16rem' },
  { key: 'date', labelKey: k('col.date'), width: '10rem' },
  { key: 'score', labelKey: k('col.score'), align: 'end', width: '9rem' },
  { key: 'result', labelKey: k('col.result'), width: '10rem' },
];

/**
 * Khối *Kết quả kiểm tra gần nhất* của trang Nông hộ (Screens/79; DG-AC-03.2): `core-card` có `title` chứa một `core-data-grid`
 * không Toolbar, tối đa 5 dòng, CHỈ ĐỌC. Bấm tên kế hoạch mở phiếu chỉ đọc (màn 76). Chỉ được dựng khi vai trò có quyền Xem
 * kết quả đánh giá — nơi gọi quyết (`recentAssessments` không `null`). Dumb.
 */
@Component({
  selector: 'app-home-assess-block',
  imports: [
    RouterLink,
    TranslatePipe,
    DisplayDatePipe,
    DisplayNumberPipe,
    DisplayTextPipe,
    CoreCard,
    CoreDataGrid,
    CoreDataGridCell,
    CoreEmptyState,
    CoreTag,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './home-assess-block.component.html',
})
export class HomeAssessBlockComponent {
  readonly assessments = input.required<readonly HomeAssessment[]>();

  protected readonly columns = COLUMNS;
  protected readonly plansRoute = nongNghiepRoute('control-plans');
  protected readonly rowKey = (row: HomeAssessment): string => row.id;
  protected readonly state = computed<DataGridState>(() =>
    this.assessments().length === 0 ? 'empty' : 'ready',
  );
}
