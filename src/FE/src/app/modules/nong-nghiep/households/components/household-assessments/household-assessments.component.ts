import {
  ChangeDetectionStrategy,
  Component,
  effect,
  inject,
  input,
  untracked,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';

import { CoreButton } from '../../../../../shared/components/button/public-api';
import {
  CoreDataGrid,
  CoreDataGridCell,
  type DataGridColumn,
} from '../../../../../shared/components/data-grid/public-api';
import { CoreEmptyState } from '../../../../../shared/components/empty-state/public-api';
import { CoreIcon } from '../../../../../shared/components/icon/public-api';
import { CoreTag } from '../../../../../shared/components/tag/public-api';
import {
  DisplayDatePipe,
  DisplayNumberPipe,
  DisplayTextPipe,
} from '../../../../../shared/pipes/format/format-pipes';
import { nongNghiepRoute } from '../../../shared/models/nong-nghiep-resources';
import type { HouseholdAssessment } from '../../models/household-assessment.model';
import { HouseholdAssessmentsStore } from '../../state/household-assessments.store';

const k = (path: string): string => `nongNghiep.households.detail.assessments.${path}`;

/** Bốn cột của section *Các lần đánh giá*: Kế hoạch (ghim trái, grow) · Ngày hoàn thành · Điểm (%) · Kết quả (spec màn 50). */
const COLUMNS: readonly DataGridColumn[] = [
  { key: 'plan', labelKey: k('col.plan'), identifier: true, grow: true, width: '18rem' },
  { key: 'date', labelKey: k('col.date'), width: '12rem' },
  { key: 'score', labelKey: k('col.score'), align: 'end', width: '9rem' },
  { key: 'result', labelKey: k('col.result'), width: '11rem' },
];

/**
 * Section *Các lần đánh giá* của chi tiết nông hộ — `Design/Screens/50-nong-nghiep-nong-ho-vuon.md`, mục *Chi tiết nông hộ*
 * (DG-AC-03.2): `DataGrid` KHÔNG Toolbar, hai mươi dòng một trang, Pagination của `DataGrid`, sắp Ngày hoàn thành giảm dần;
 * CHỈ ĐỌC, chỉ phiếu Đã hoàn thành, không hành động khắc phục (DG-AC-03.3). Bấm tên kế hoạch mở phiếu chỉ đọc (màn 76). Nơi
 * dùng chỉ dựng component này khi phiên có quyền Xem kết quả đánh giá (thiếu quyền thì không vẽ section, không gọi API).
 */
@Component({
  selector: 'app-household-assessments',
  imports: [
    RouterLink,
    TranslatePipe,
    DisplayDatePipe,
    DisplayNumberPipe,
    DisplayTextPipe,
    CoreButton,
    CoreDataGrid,
    CoreDataGridCell,
    CoreEmptyState,
    CoreIcon,
    CoreTag,
  ],
  providers: [HouseholdAssessmentsStore],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './household-assessments.component.html',
})
export class HouseholdAssessmentsComponent {
  readonly householdId = input.required<string>();

  protected readonly store = inject(HouseholdAssessmentsStore);

  protected readonly columns = COLUMNS;
  protected readonly plansRoute = nongNghiepRoute('control-plans');
  protected readonly rowKey = (row: HouseholdAssessment): string => row.id;

  constructor() {
    // Hộ đang mở đổi (cùng component, id khác) thì nạp lại từ trang đầu.
    effect(() => {
      const id = this.householdId();
      untracked(() => this.store.load(id));
    });
  }
}
