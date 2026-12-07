import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';

import { ListStateStore } from '../../../../../core/list/list-state.store';
import { CoreButton } from '../../../../../shared/components/button/public-api';
import {
  CoreDataGrid,
  CoreDataGridCell,
  type DataGridColumn,
} from '../../../../../shared/components/data-grid/public-api';
import { CoreEmptyState } from '../../../../../shared/components/empty-state/public-api';
import { CoreIcon } from '../../../../../shared/components/icon/public-api';
import { CoreFill } from '../../../../../shared/components/layout/public-api';
import {
  CoreSegmented,
  type CoreSegmentedOption,
} from '../../../../../shared/components/segmented/public-api';
import { CoreTag } from '../../../../../shared/components/tag/public-api';
import type { ToolbarConfig } from '../../../../../shared/components/toolbar/public-api';
import { DisplayMoneyPipe } from '../../../../../shared/pipes/format/format-label-pipes';
import type { CostLine } from '../../models/cost-plan.model';
import { CostPlansService } from '../../services/cost-plans.service';

const k = (path: string): string => `nongNghiep.costPlans.items.${path}`;

/** Năm cột, không cột hành động (spec màn 56); khoá cột sắp xếp được = tên `sortBy` của card §5 (`taskName`, `plotName`, `kind`, `amount`). */
const COLUMNS: readonly DataGridColumn[] = [
  {
    key: 'taskName',
    labelKey: k('column.task'),
    identifier: true,
    sortable: true,
    grow: true,
    width: '18rem',
  },
  { key: 'plotName', labelKey: k('column.plot'), sortable: true, width: '14rem' },
  { key: 'kind', labelKey: k('column.kind'), sortable: true, width: '10rem' },
  { key: 'amount', labelKey: k('column.amount'), sortable: true, align: 'end', width: '12rem' },
  { key: 'note', labelKey: k('column.note'), width: '12rem' },
];

type KindFilter = 'all' | 'labor' | 'material';
const KIND_WIRE: Readonly<Record<KindFilter, string>> = {
  all: '',
  labor: 'LABOR',
  material: 'MATERIAL',
};

/**
 * Tab *Chi tiết dự toán* của kế hoạch chi phí (spec màn 56): `Segmented` Loại chi phí (Tất cả · Nhân công · Vật tư — ba chế độ loại
 * trừ của cùng khối) đặt trên một lưới phân trang phía máy chủ; ô tìm theo tên công việc hay vườn; dòng thiếu đơn giá mang tag
 * `warning`. Lưới KHÔNG fill (trang cuộn theo `main`). Số tiền là số đã chốt của máy chủ — FE không cộng. Trạng thái lưới nằm trên URL
 * (`page`, `pageSize`, `sortBy`, `searchText`, `kind`) cạnh `?tab=items` của trang.
 */
@Component({
  selector: 'app-cost-plan-items',
  imports: [
    TranslatePipe,
    CoreButton,
    CoreDataGrid,
    CoreDataGridCell,
    CoreEmptyState,
    CoreIcon,
    CoreSegmented,
    CoreTag,
    DisplayMoneyPipe,
  ],
  hostDirectives: [CoreFill],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [ListStateStore],
  templateUrl: './cost-plan-items.component.html',
  styleUrl: './cost-plan-items.component.scss',
})
export class CostPlanItemsComponent {
  readonly planId = input.required<string>();

  private readonly service = inject(CostPlansService);
  private readonly store = inject<ListStateStore<CostLine>>(ListStateStore);
  private readonly translate = inject(TranslateService);

  protected readonly columns = COLUMNS;
  protected readonly defaultSort = 'taskName';
  protected readonly list = this.store.connect((q) => this.service.lines(this.planId(), q), {
    rowKey: 'id',
  });
  protected readonly rowKey = (l: CostLine): string => l.id;

  protected readonly toolbarConfig: ToolbarConfig = {
    search: { placeholderKey: k('search') },
  };

  /** Ba chế độ loại trừ của `Segmented`; giá trị trên URL là `kind` của card (`LABOR`, `MATERIAL`, rỗng là tất cả). */
  protected readonly kindOptions = computed<CoreSegmentedOption<KindFilter>[]>(() =>
    (['all', 'labor', 'material'] as const).map((value) => ({
      value,
      label: this.translate.instant(k(`kind.${value}`)) as string,
    })),
  );
  protected readonly kind = computed<KindFilter>(() => {
    const wire = this.list.query().filters['kind'] ?? '';
    return wire === 'LABOR' ? 'labor' : wire === 'MATERIAL' ? 'material' : 'all';
  });

  protected readonly reload = (): void => this.list.reload({ keepPage: true });

  protected setKind(value: KindFilter | undefined): void {
    if (value === undefined || value === this.kind()) return;
    this.list.setFilters({ kind: KIND_WIRE[value] });
  }
}
