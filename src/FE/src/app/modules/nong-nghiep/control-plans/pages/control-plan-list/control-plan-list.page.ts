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
import { focusKhiMoDanhSach } from '../../../../../shared/components/list-view/list-view-focus';
import type { UiMenuItem } from '../../../../../shared/components/menu-list/ui-menu-item';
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
import { RowMenuComponent } from '../../../shared/components/row-menu/row-menu.component';
import { dateText } from '../../../shared/models/date-text';
import {
  nongNghiepPermission,
  nongNghiepRoute,
} from '../../../shared/models/nong-nghiep-resources';
import { CONTROL_PLAN_STATUS_TAGS } from '../../../shared/models/status-tags';
import { ConfirmActionStore } from '../../../shared/state/confirm-action.store';
import { ListFilterState } from '../../../shared/state/list-filter.state';
import type { ControlPlan, ControlPlanStatus } from '../../models/control-plan.model';
import { ControlPlansService } from '../../services/control-plans.service';
import { ControlPlanActions } from '../../state/control-plan-actions';

const ACTION_ADD = 'add';
const MENU_LOCK = 'lock';
const MENU_CANCEL = 'cancel';
const MENU_DELETE = 'delete';
const RESOURCE = 'control-plans';
const ROUTE = nongNghiepRoute(RESOURCE);
const k = (path: string): string => `nongNghiep.controlPlans.${path}`;

const STATUS_WIRE: Readonly<Record<string, ControlPlanStatus>> = {
  NEW: 'new',
  PENDING: 'pending',
  IN_PROGRESS: 'inProgress',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
};

const COLUMNS: readonly DataGridColumn[] = [
  {
    key: 'name',
    labelKey: k('col.name'),
    identifier: true,
    sortable: true,
    grow: true,
    width: '24rem',
  },
  { key: 'frequency', labelKey: k('col.frequency'), sortable: true, width: '11rem' },
  { key: 'startDate', labelKey: k('col.startDate'), sortable: true, width: '11rem' },
  { key: 'endDate', labelKey: k('col.endDate'), sortable: true, width: '11rem' },
  { key: 'households', labelKey: k('col.households'), align: 'end', sortable: true, width: '9rem' },
  { key: 'assessors', labelKey: k('col.assessors'), width: '16rem' },
  { key: 'status', labelKey: k('col.status'), sortable: true, width: '13rem' },
];

const FILTERS = [
  { key: 'period', labelKey: 'nongNghiep.chung.khoangNgay.nhan', kind: 'dateRange' },
  { key: 'assessorUserId', labelKey: k('filter.assessor') },
  { key: 'status', labelKey: k('filter.status'), kind: 'multi' },
] as const;

/**
 * Danh sách kế hoạch kiểm soát nội bộ — `Design/Screens/76-…`, mục *Danh sách kế hoạch kiểm soát* (khuôn C1): lối vào chi tiết là
 * liên kết ở ô tên (mã kế hoạch là chữ phụ dưới tên), không cột Mã riêng, không Nhập, Xuất. Cột hành động theo trạng thái:
 * `edit` (Mới), menu `…` — Chốt… (Mới), Hủy… (Mới, Chờ đánh giá, Đang đánh giá), Xoá… (Mới); mục không áp dụng thì KHÔNG vẽ;
 * kế hoạch Hoàn thành, Hủy không có nút. Sắp mặc định Thời gian bắt đầu giảm dần. Lọc Người phụ trách dùng 20 người đầu của
 * `staff-options` (lọc theo chữ chưa có ở panel lọc — báo ở báo cáo lượt).
 */
@Component({
  selector: 'app-control-plan-list',
  imports: [
    ConfirmActionDialogComponent,
    ListFilterPanelComponent,
    RowMenuComponent,
    RouterLink,
    TranslatePipe,
    CoreButton,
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
  providers: [ListStateStore, ConfirmActionStore],
  templateUrl: './control-plan-list.page.html',
})
export class ControlPlanListPage implements AfterViewInit {
  private readonly service = inject(ControlPlansService);
  private readonly store = inject<ListStateStore<ControlPlan>>(ListStateStore);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly translate = inject(TranslateService);
  private readonly actions = inject(ControlPlanActions);
  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  protected readonly confirm = inject(ConfirmActionStore);

  protected readonly columns = COLUMNS;
  protected readonly defaultSort = 'startDate';
  protected readonly filterPanelId = 'control-plan-filter';
  protected readonly route = ROUTE;
  protected readonly tags = CONTROL_PLAN_STATUS_TAGS;

  protected readonly list = this.store.connect((q) => this.service.list(q), { rowKey: 'id' });
  protected readonly rowKey = (p: ControlPlan): string => p.id;
  /** Chưa chọn cột sắp xếp thì đi theo Thời gian bắt đầu GIẢM dần (kế hoạch mới nhất trước). */
  protected readonly sortDescending = computed(() =>
    this.list.sortBy() ? this.list.sortDescending() : true,
  );

  private readonly can = (a: 'create' | 'update' | 'lock' | 'cancel' | 'delete'): boolean =>
    this.auth.coQuyen(nongNghiepPermission(RESOURCE, a));
  protected readonly canCreate = computed(() => this.can('create'));
  private readonly canUpdate = computed(() => this.can('update'));
  private readonly canLock = computed(() => this.can('lock'));
  private readonly canCancel = computed(() => this.can('cancel'));
  private readonly canDelete = computed(() => this.can('delete'));

  private readonly staff = signal<readonly CoreComboboxOption[]>([]);
  private staffRequested = false;
  private readonly filterOptionsMap = computed<Record<string, readonly CoreComboboxOption[]>>(
    () => {
      const t = (key: string): string => this.translate.instant(key) as string;
      return {
        assessorUserId: this.staff(),
        status: Object.entries(STATUS_WIRE).map(([wire, status]) => ({
          key: wire,
          label: t(CONTROL_PLAN_STATUS_TAGS[status].labelKey),
        })),
      };
    },
  );
  protected readonly filterOptions = this.filterOptionsMap;
  protected readonly filter = new ListFilterState(
    this.store,
    FILTERS,
    this.translate,
    k('search'),
    (key) => this.filterOptionsMap()[key] ?? [],
  );

  private readonly tplRowActions =
    viewChild.required<TemplateRef<DataGridRowContext<ControlPlan>>>('tplRowActions');
  /** Cột hành động chỉ vẽ khi người dùng có việc để làm; người chỉ có Xem thì không cột. */
  protected readonly rowActions = computed(() =>
    this.canUpdate() || this.canLock() || this.canCancel() || this.canDelete()
      ? this.tplRowActions()
      : null,
  );

  protected readonly toolbarConfig = computed<ToolbarConfig>(() => ({
    search: { placeholderKey: k('search') },
    filter: true,
    primary: { id: ACTION_ADD, labelKey: k('create'), hidden: !this.canCreate() },
  }));

  protected readonly reload = (): void => this.list.reload({ keepPage: true });

  ngAfterViewInit(): void {
    focusKhiMoDanhSach(this.host, this.list.isDefaultQuery);
  }

  protected openFilter(): void {
    this.filter.open();
    if (this.staffRequested) return;
    this.staffRequested = true;
    this.service
      .staffOptions('')
      .pipe(catchError(() => of([])))
      .subscribe((rows) =>
        this.staff.set(
          rows.map((s) => ({
            key: s.userId,
            label: s.fullName || s.userName,
            description: s.userName,
          })),
        ),
      );
  }

  protected setFilter(e: { key: string; value: string | null }): void {
    this.filter.set(e.key, e.value);
  }

  protected setRange(e: { key: string; from: string | null; to: string | null }): void {
    this.filter.setRange(e.from, e.to, e.key);
  }

  protected onToolbar(e: ToolbarActionEvent): void {
    if (e.id === ACTION_ADD) this.openAdd();
  }

  protected openAdd(): void {
    void this.router.navigate([ROUTE, 'new'], { queryParamsHandling: 'preserve' });
  }

  protected date(iso: string): string {
    return dateText(iso);
  }

  protected canEditRow(p: ControlPlan): boolean {
    return this.canUpdate() && p.status === 'new';
  }

  /** Người phụ trách: tên đầu và "+n"; danh sách đủ ở lời chú và ở chi tiết. */
  protected assessorText(p: ControlPlan): string {
    const names = p.assessors.map((a) => a.fullName || a.userName);
    return names.length <= 1 ? (names[0] ?? '') : `${names[0]} +${names.length - 1}`;
  }

  protected assessorFull(p: ControlPlan): string {
    return p.assessors.map((a) => a.fullName || a.userName).join(', ');
  }

  // ---- menu `…`: mục không áp dụng cho trạng thái của dòng hay thiếu khoá thì KHÔNG vẽ ----
  protected menuItems(p: ControlPlan): UiMenuItem[] {
    const t = (key: string): string => this.translate.instant(k(`action.${key}`)) as string;
    const items: UiMenuItem[] = [];
    if (this.canLock() && p.status === 'new') items.push({ key: MENU_LOCK, label: t('lock') });
    if (this.canCancel() && ['new', 'pending', 'inProgress'].includes(p.status)) {
      items.push({ key: MENU_CANCEL, label: t('cancel'), danger: true });
    }
    if (this.canDelete() && p.status === 'new') {
      items.push({ key: MENU_DELETE, label: t('delete'), danger: true });
    }
    return items;
  }

  protected onMenu(key: string, p: ControlPlan): void {
    if (key === MENU_LOCK) this.confirm.ask(this.actions.lock(p, this.reload));
    else if (key === MENU_CANCEL) this.confirm.ask(this.actions.cancel(p, this.reload));
    else if (key === MENU_DELETE) this.confirm.ask(this.actions.remove(p, this.reload));
  }
}
