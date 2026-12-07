import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  TemplateRef,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { catchError, of } from 'rxjs';

import { AuthService } from '../../../../../core/auth/auth.service';
import { ListStateStore } from '../../../../../core/list/list-state.store';
import { CoreButton } from '../../../../../shared/components/button/public-api';
import type { CoreComboboxOption } from '../../../../../shared/components/combobox/public-api';
import {
  CoreDataGrid,
  CoreDataGridCell,
  type DataGridColumn,
  type DataGridRowContext,
} from '../../../../../shared/components/data-grid/public-api';
import { CoreEmptyState } from '../../../../../shared/components/empty-state/public-api';
import { CoreFilter, CoreFilterChips } from '../../../../../shared/components/filter/public-api';
import { CoreIcon } from '../../../../../shared/components/icon/public-api';
import { CoreFill } from '../../../../../shared/components/layout/public-api';
import { CoreChipKhoa } from '../../../../../shared/components/list-view/chip-khoa.component';
import { focusKhiMoDanhSach } from '../../../../../shared/components/list-view/list-view-focus';
import { CorePageHeader } from '../../../../../shared/components/page-header/public-api';
import { CoreTag } from '../../../../../shared/components/tag/public-api';
import type {
  ToolbarActionEvent,
  ToolbarConfig,
} from '../../../../../shared/components/toolbar/public-api';
import { CoreTooltip } from '../../../../../shared/components/tooltip/public-api';
import { DisplayNumberPipe } from '../../../../../shared/pipes/format/format-pipes';
import { ConfirmActionDialogComponent } from '../../../shared/components/confirm-action-dialog/confirm-action-dialog.component';
import { ListFilterPanelComponent } from '../../../shared/components/list-filter-panel/list-filter-panel.component';
import { dateText } from '../../../shared/models/date-text';
import type { LookupItem } from '../../../shared/models/lookup.model';
import {
  nongNghiepPermission,
  nongNghiepRoute,
} from '../../../shared/models/nong-nghiep-resources';
import { PROCUREMENT_PLAN_STATUS_TAGS } from '../../../shared/models/status-tags';
import { LookupOptionsService } from '../../../shared/services/lookup-options.service';
import { ConfirmActionStore } from '../../../shared/state/confirm-action.store';
import { ExportStore } from '../../../shared/state/export.store';
import { HouseholdScopeStore } from '../../../shared/state/household-scope.store';
import { groupScopeChips } from '../../../shared/state/list-chrome';
import { type ListFilterDef, ListFilterState } from '../../../shared/state/list-filter.state';
import { lookupComboOptions } from '../../../shared/state/lookup-combo';
import type { ProcurementPlan, ProcurementPlanStatus } from '../../models/procurement-plan.model';
import { ProcurementPlansService } from '../../services/procurement-plans.service';
import { ProcurementPlanActions } from '../../state/procurement-plan-actions';

const ACTION_ADD = 'add';
const ACTION_EXPORT = 'export';
const RESOURCE = 'procurement-plans';
const ROUTE = nongNghiepRoute(RESOURCE);
const k = (path: string): string => `nongNghiep.procurementPlans.${path}`;
const STATUS_WIRE: Readonly<Record<string, ProcurementPlanStatus>> = {
  CREATED: 'created',
  IN_PROGRESS: 'inProgress',
  COMPLETED: 'completed',
};

const FILTERS: readonly ListFilterDef[] = [
  { key: 'period', labelKey: 'nongNghiep.chung.khoangNgay.nhan', kind: 'dateRange' },
  { key: 'productionGroupId', labelKey: k('filter.group') },
  { key: 'seasonId', labelKey: k('filter.season') },
  { key: 'status', labelKey: k('filter.status'), kind: 'multi' },
];

/**
 * Danh sách kế hoạch thu mua — `Design/Screens/66-…`, mục *Danh sách kế hoạch thu mua*; khuôn C1: lối vào chi tiết là liên kết ở ô
 * tên, cột hành động `edit` và `delete` (kế hoạch Khởi tạo hay Đang tiến hành; Hoàn thành không vẽ). Sắp xếp mặc định Ngày bắt đầu
 * giảm dần. Tài khoản liên kết nông hộ (cấp NHÓM, spec màn 66 P3): chip chỉ đọc, không cột và ô lọc Nhóm sản xuất, không Thêm, Sửa,
 * Xoá. Xuất đúng cái đang xem khi có quyền Xuất.
 */
@Component({
  selector: 'app-procurement-plan-list',
  imports: [
    ConfirmActionDialogComponent,
    ListFilterPanelComponent,
    RouterLink,
    TranslatePipe,
    CoreButton,
    CoreChipKhoa,
    CoreDataGrid,
    CoreDataGridCell,
    CoreEmptyState,
    CoreFilter,
    CoreFilterChips,
    CoreIcon,
    CorePageHeader,
    CoreTag,
    CoreTooltip,
    DisplayNumberPipe,
  ],
  hostDirectives: [CoreFill],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [ListStateStore, ConfirmActionStore, ExportStore],
  templateUrl: './procurement-plan-list.page.html',
  styleUrl: './procurement-plan-list.page.scss',
})
export class ProcurementPlanListPage implements AfterViewInit {
  private readonly service = inject(ProcurementPlansService);
  private readonly store = inject<ListStateStore<ProcurementPlan>>(ListStateStore);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly translate = inject(TranslateService);
  private readonly lookups = inject(LookupOptionsService);
  private readonly scope = inject(HouseholdScopeStore);
  private readonly actions = inject(ProcurementPlanActions);
  private readonly exporter = inject(ExportStore);
  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  protected readonly confirm = inject(ConfirmActionStore);

  protected readonly filterPanelId = 'procurement-plan-filter';
  protected readonly route = ROUTE;
  protected readonly tags = PROCUREMENT_PLAN_STATUS_TAGS;
  protected readonly defaultSort = 'startDate';

  protected readonly list = this.store.connect((q) => this.service.list(q), { rowKey: 'id' });
  protected readonly rowKey = (p: ProcurementPlan): string => p.id;
  /** Chưa chọn cột sắp xếp thì danh sách đi theo Ngày bắt đầu GIẢM dần (kế hoạch mới nhất trước). */
  protected readonly sortDescending = computed(() =>
    this.list.sortBy() ? this.list.sortDescending() : true,
  );

  // ---- phạm vi và quyền (ghi chỉ cho tài khoản KHÔNG liên kết nông hộ — KHTM-AC-01.14) ----
  protected readonly scoped = this.scope.scoped;
  private readonly can = (action: 'create' | 'update' | 'delete' | 'export'): boolean =>
    this.auth.coQuyen(nongNghiepPermission(RESOURCE, action)) &&
    (action === 'export' || !this.scoped());
  protected readonly canCreate = computed(() => this.can('create'));
  private readonly canUpdate = computed(() => this.can('update'));
  private readonly canDelete = computed(() => this.can('delete'));
  private readonly canExport = computed(() => this.can('export'));

  protected readonly columns = computed<readonly DataGridColumn[]>(() => [
    {
      key: 'name',
      labelKey: k('column.name'),
      identifier: true,
      sortable: true,
      grow: true,
      width: '26rem',
    },
    ...(this.scoped()
      ? []
      : [
          {
            key: 'productionGroupName',
            labelKey: k('column.group'),
            sortable: true,
            width: '16rem',
          },
        ]),
    { key: 'seasonName', labelKey: k('column.season'), sortable: true, width: '16rem' },
    { key: 'agriProductName', labelKey: k('column.product'), sortable: true, width: '14rem' },
    { key: 'startDate', labelKey: k('column.startDate'), sortable: true, width: '11rem' },
    { key: 'endDate', labelKey: k('column.endDate'), sortable: true, width: '11rem' },
    { key: 'periodCount', labelKey: k('column.batchCount'), align: 'end', width: '9rem' },
    { key: 'status', labelKey: k('column.status'), sortable: true, width: '12rem' },
  ]);

  // ---- bộ lọc ----
  private readonly groups = signal<readonly LookupItem[]>([]);
  private readonly seasons = signal<readonly LookupItem[]>([]);
  private optionsRequested = false;
  private readonly filterOptionsMap = computed<Record<string, readonly CoreComboboxOption[]>>(
    () => {
      const t = (key: string): string => this.translate.instant(key) as string;
      const inactiveText = t('nongNghiep.chung.trangThai.inactive');
      return {
        productionGroupId: lookupComboOptions({
          items: this.groups(),
          activeOnly: false,
          withCode: false,
          inactiveText,
        }),
        seasonId: lookupComboOptions({
          items: this.seasons(),
          activeOnly: false,
          withCode: false,
          inactiveText,
        }),
        status: Object.entries(STATUS_WIRE).map(([wire, status]) => ({
          key: wire,
          label: t(PROCUREMENT_PLAN_STATUS_TAGS[status].labelKey),
        })),
      };
    },
  );
  protected readonly filterOptions = this.filterOptionsMap;
  protected readonly filter = new ListFilterState(
    this.store,
    // Tài khoản liên kết nông hộ: không ô lọc Nhóm sản xuất (đã cố định — P3).
    this.scope.scoped() ? FILTERS.filter((f) => f.key !== 'productionGroupId') : FILTERS,
    this.translate,
    k('search.label'),
    (key) => this.filterOptionsMap()[key] ?? [],
  );
  protected readonly lockedChips = computed(() => groupScopeChips(this.scoped(), this.translate));
  protected readonly chipsTemplateOn = computed(
    () => this.filter.removableChips().length > 0 || this.lockedChips().length > 0,
  );

  private readonly tplRowActions =
    viewChild.required<TemplateRef<DataGridRowContext<ProcurementPlan>>>('tplRowActions');
  /** Cột hành động chỉ vẽ khi người dùng có việc để làm; người chỉ có Xem thì không cột. */
  protected readonly rowActions = computed(() =>
    this.canUpdate() || this.canDelete() ? this.tplRowActions() : null,
  );

  protected readonly toolbarConfig = computed<ToolbarConfig>(() => ({
    search: { placeholderKey: k('search.label') },
    filter: true,
    export: { id: ACTION_EXPORT, labelKey: 'chung.thanhCongCu.xuat', hidden: !this.canExport() },
    primary: { id: ACTION_ADD, labelKey: k('action.add'), hidden: !this.canCreate() },
  }));
  protected readonly toolbarBusy = computed(() => ({ [ACTION_EXPORT]: this.exporter.busy() }));

  protected readonly reload = (): void => this.list.reload({ keepPage: true });

  constructor() {
    // Địa chỉ liên kết đã mang bộ lọc nhóm hay mùa vụ thì nạp danh mục để chip có tên.
    const applied = this.filter.filters.applied();
    if (applied['productionGroupId'] || applied['seasonId']) this.loadOptions();
  }

  ngAfterViewInit(): void {
    focusKhiMoDanhSach(this.host, this.list.isDefaultQuery);
  }

  protected openFilter(): void {
    this.filter.open();
    this.loadOptions();
  }

  /** Mùa vụ phụ thuộc Nhóm (C5): đổi nhóm thì danh sách mùa vụ theo nhóm và ô Mùa vụ về trống. */
  protected setFilter(e: { key: string; value: string | null }): void {
    this.filter.set(e.key, e.value);
    if (e.key === 'productionGroupId') {
      this.filter.set('seasonId', null);
      this.loadSeasons(e.value);
    }
  }

  protected setRange(e: { key: string; from: string | null; to: string | null }): void {
    this.filter.setRange(e.from, e.to, e.key);
  }

  protected onToolbar(e: ToolbarActionEvent): void {
    if (e.id === ACTION_ADD)
      void this.router.navigate([ROUTE, 'new'], { queryParamsHandling: 'preserve' });
    else if (e.id === ACTION_EXPORT) {
      const q = this.list.query();
      this.exporter.run(
        RESOURCE,
        {
          searchText: q.searchText,
          sortBy: q.sortBy,
          sortDescending: q.sortDescending,
          filters: q.filters,
        },
        this.list.totalCount(),
        k('export.success'),
      );
    }
  }

  protected date(iso: string): string {
    return dateText(iso);
  }

  // ---- hành động theo trạng thái (spec màn 66, bảng *Phân quyền theo nút*) ----
  protected canEditRow(p: ProcurementPlan): boolean {
    return this.canUpdate() && p.status !== 'completed';
  }

  protected canDeleteRow(p: ProcurementPlan): boolean {
    return this.canDelete() && p.status !== 'completed';
  }

  protected startDelete(p: ProcurementPlan): void {
    this.confirm.ask(this.actions.remove(p, this.reload));
  }

  /** Nạp danh mục cho hai ô chọn của panel lọc, một lần khi mở panel. */
  private loadOptions(): void {
    if (this.optionsRequested) return;
    this.optionsRequested = true;
    if (!this.scoped()) {
      this.lookups
        .items('production-groups')
        .pipe(catchError(() => of([] as readonly LookupItem[])))
        .subscribe((items) => this.groups.set(items));
    }
    this.loadSeasons(this.filter.filters.draft()['productionGroupId'] || null);
  }

  private loadSeasons(groupId: string | null): void {
    this.lookups
      .items('seasons', groupId === null ? {} : { productionGroupId: groupId })
      .pipe(catchError(() => of([] as readonly LookupItem[])))
      .subscribe((items) => this.seasons.set(items));
  }
}
