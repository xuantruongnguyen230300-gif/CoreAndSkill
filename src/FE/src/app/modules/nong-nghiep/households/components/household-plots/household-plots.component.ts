import { ChangeDetectionStrategy, Component, inject, input, signal } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import { ListStateStore } from '../../../../../core/list/list-state.store';
import { CoreButton } from '../../../../../shared/components/button/public-api';
import {
  CoreDataGrid,
  CoreDataGridCell,
  type DataGridColumn,
} from '../../../../../shared/components/data-grid/public-api';
import { CoreEmptyState } from '../../../../../shared/components/empty-state/public-api';
import { CoreIcon } from '../../../../../shared/components/icon/public-api';
import { CoreTag } from '../../../../../shared/components/tag/public-api';
import { DisplayTextPipe, DisplayUnitPipe } from '../../../../../shared/pipes/format/format-pipes';
import { PlotDialogComponent } from '../../../plots/components/plot-dialog/plot-dialog.component';
import { PlotViewDialogComponent } from '../../../plots/components/plot-view-dialog/plot-view-dialog.component';
import type { Plot } from '../../../plots/models/plot.model';
import { PlotsService } from '../../../plots/services/plots.service';
import { PlotDialogStore } from '../../../plots/state/plot-dialog.store';
import { addressText } from '../../../shared/models/address.model';
import {
  CATALOG_STATUS_LABEL_KEY,
  CATALOG_STATUS_TONE,
} from '../../../shared/models/catalog.model';

/** Cột của section *Vườn*: Tên vườn · Địa chỉ · Diện tích (ha) · Năng lực sản xuất · Trạng thái (spec màn 50). */
const COLUMNS: readonly DataGridColumn[] = [
  {
    key: 'name',
    labelKey: 'nongNghiep.plots.column.name',
    identifier: true,
    grow: true,
    width: '16rem',
  },
  { key: 'address', labelKey: 'nongNghiep.plots.column.address', width: '18rem' },
  { key: 'area', labelKey: 'nongNghiep.plots.column.area', align: 'end', width: '10rem' },
  {
    key: 'capacity',
    labelKey: 'nongNghiep.plots.column.productionCapacity',
    align: 'end',
    width: '11rem',
  },
  { key: 'status', labelKey: 'nongNghiep.chung.trangThai.nhan', width: '10rem' },
];

/**
 * Section *Vườn* của chi tiết nông hộ — `Design/Screens/50-nong-nghiep-nong-ho-vuon.md`, mục *Chi tiết nông hộ*: `DataGrid`
 * KHÔNG Toolbar, hai mươi dòng một trang, Pagination của `DataGrid`; bấm tên mở hộp xem vườn. Thêm vườn không ở đây (ở màn
 * Vườn, hay tab Vườn của nhóm) trừ hồ sơ của tôi (`canAdd`, spec màn 51): hộp Thêm điền sẵn và khoá nông hộ.
 */
@Component({
  selector: 'app-household-plots',
  imports: [
    TranslatePipe,
    CoreButton,
    CoreDataGrid,
    CoreDataGridCell,
    CoreEmptyState,
    CoreIcon,
    CoreTag,
    DisplayTextPipe,
    DisplayUnitPipe,
    PlotDialogComponent,
    PlotViewDialogComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [ListStateStore, PlotDialogStore],
  templateUrl: './household-plots.component.html',
  styleUrl: './household-plots.component.scss',
})
export class HouseholdPlotsComponent {
  readonly householdId = input.required<string>();
  /** Có quyền Sửa vườn thì hộp xem có [Sửa…]. */
  readonly canEdit = input(false);
  /** Nhóm của nông hộ — card vườn không trả tên nhóm nên hộp xem đọc từ hồ sơ hộ. */
  readonly groupName = input<string | null>(null);

  private readonly service = inject(PlotsService);
  private readonly store = inject<ListStateStore<Plot>>(ListStateStore);
  protected readonly dialog = inject(PlotDialogStore);

  protected readonly columns = COLUMNS;
  protected readonly statusLabel = CATALOG_STATUS_LABEL_KEY;
  protected readonly statusTone = CATALOG_STATUS_TONE;

  protected readonly list = this.store.connect(
    (q) => this.service.list({ ...q, filters: { ...q.filters, householdId: this.householdId() } }),
    { rowKey: 'id' },
  );
  protected readonly rowKey = (p: Plot): string => p.id;
  protected readonly viewing = signal<Plot | null>(null);

  private readonly hooks = { saved: () => this.list.reload({ keepPage: true }) };

  /** Mở hộp Thêm vườn: nông hộ điền sẵn và khoá (hồ sơ của tôi). */
  openAdd(): void {
    this.dialog.openCreate({ householdId: this.householdId(), lockHousehold: true }, this.hooks);
  }

  protected addressText(p: Plot): string {
    return addressText(p.address);
  }

  protected editFromView(): void {
    const p = this.viewing();
    this.viewing.set(null);
    if (p) this.dialog.openEdit(p, this.hooks);
  }
}
