import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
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
import type { ToolbarConfig } from '../../../../../shared/components/toolbar/public-api';
import { CoreTooltip } from '../../../../../shared/components/tooltip/public-api';
import {
  DisplayDatePipe,
  DisplayTextPipe,
  DisplayUnitPipe,
} from '../../../../../shared/pipes/format/format-pipes';
import { unitLabel } from '../../../shared/state/summary-text';
import type { YieldEntry, YieldPeriod } from '../../models/yield-forecast.model';
import { YieldForecastsService } from '../../services/yield-forecasts.service';
import { YieldEntryStore } from '../../state/yield-entry.store';
import { YieldEntryDialogComponent } from '../yield-entry-dialog/yield-entry-dialog.component';

const k = (path: string): string => `nongNghiep.yieldForecasts.detail.households.${path}`;

/** Ba cột + hành động (spec màn 59, mục *Chi tiết kỳ dự báo*): Nông hộ (định danh) · Dự báo sản lượng · Cập nhật lần cuối. */
const COLUMNS: readonly DataGridColumn[] = [
  {
    key: 'household',
    labelKey: k('column.household'),
    identifier: true,
    grow: true,
    width: '18rem',
  },
  { key: 'forecast', labelKey: k('column.forecast'), align: 'end', width: '16rem' },
  { key: 'updatedAt', labelKey: k('column.updatedAt'), width: '14rem' },
];

/**
 * Bảng *Dự báo theo nông hộ* của trang chi tiết kỳ (spec màn 59): liệt kê MỌI nông hộ có vườn trong mùa vụ, kể cả hộ chưa nhập;
 * tài khoản liên kết chỉ một dòng — của mình. Nút `edit` ở hàng ("Nhập dự báo…" hay "Sửa dự báo…") chỉ khi kỳ chưa Đã đóng, mùa vụ
 * còn Khởi tạo hay Trong mùa vụ và có quyền Nhập; mỗi hộ một hộp nhập (không nhập hàng loạt ở bản đầu). Ô tìm theo tên nông hộ
 * (không vẽ cho tài khoản liên kết). Lưu xong bảng tải lại giữ trang và báo `changed` để trang tải lại thẻ số.
 */
@Component({
  selector: 'app-yield-entries',
  imports: [
    TranslatePipe,
    YieldEntryDialogComponent,
    CoreButton,
    CoreDataGrid,
    CoreDataGridCell,
    CoreEmptyState,
    CoreIcon,
    CoreTooltip,
    DisplayDatePipe,
    DisplayTextPipe,
    DisplayUnitPipe,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [ListStateStore, YieldEntryStore],
  templateUrl: './yield-entries.component.html',
})
export class YieldEntriesComponent {
  readonly period = input.required<YieldPeriod>();
  /** Có quyền Nhập dự báo. */
  readonly canEnter = input(false);
  /** Tài khoản liên kết nông hộ: không ô tìm theo tên nông hộ, một dòng của mình. */
  readonly scoped = input(false);
  /** Một số vừa được lưu: trang tải lại thẻ số. */
  readonly changed = output<void>();

  private readonly service = inject(YieldForecastsService);
  private readonly store = inject<ListStateStore<YieldEntry>>(ListStateStore);
  private readonly translate = inject(TranslateService);
  protected readonly entry = inject(YieldEntryStore);

  protected readonly columns = COLUMNS;
  protected readonly list = this.store.connect((q) => this.service.entries(this.period().id, q), {
    rowKey: 'householdId',
  });
  protected readonly rowKey = (e: YieldEntry): string => e.householdId;

  /** Ô tìm chỉ cho nhân viên: tài khoản liên kết chỉ có một dòng của mình (spec màn 59, C8). */
  protected readonly toolbarConfig = computed<ToolbarConfig | null>(() =>
    this.scoped() ? null : { search: { placeholderKey: k('search') } },
  );

  /** Kỳ chưa đóng và mùa vụ còn mở thì mới nhập được (`DBSL-AC-02.6`, `04.8`). */
  protected readonly enterable = computed(() => {
    const p = this.period();
    return (
      this.canEnter() &&
      p.status !== 'closed' &&
      (p.seasonStatus === 'created' || p.seasonStatus === 'running')
    );
  });

  protected unit(code: string | null): string {
    return code === null || code === '' ? '' : unitLabel(this.translate, code);
  }

  protected open(e: YieldEntry): void {
    this.entry.openFor(this.period(), e, {
      saved: () => {
        this.list.reload({ keepPage: true });
        this.changed.emit();
      },
    });
  }

  /** Tải lại bảng (trang chi tiết gọi sau Sửa kỳ, Đóng kỳ). */
  reload(): void {
    this.list.reload({ keepPage: true });
  }
}
