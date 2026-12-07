import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  TemplateRef,
  computed,
  effect,
  inject,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { catchError, of } from 'rxjs';

import { AuthService } from '../../../../../core/auth/auth.service';
import { ApiFailureError } from '../../../../../core/http/api-result.model';
import { ListStateStore } from '../../../../../core/list/list-state.store';
import { ToastService } from '../../../../../core/toast/toast.service';
import { CoreAlert } from '../../../../../shared/components/alert/public-api';
import { CoreButton } from '../../../../../shared/components/button/public-api';
import type { CoreComboboxOption } from '../../../../../shared/components/combobox/public-api';
import {
  CoreDataGrid,
  CoreDataGridCell,
  type DataGridRowContext,
} from '../../../../../shared/components/data-grid/public-api';
import { CoreEmptyState } from '../../../../../shared/components/empty-state/public-api';
import { CoreFilter, CoreFilterChips } from '../../../../../shared/components/filter/public-api';
import { CoreIcon } from '../../../../../shared/components/icon/public-api';
import { CoreFill } from '../../../../../shared/components/layout/public-api';
import { CoreChipKhoa } from '../../../../../shared/components/list-view/chip-khoa.component';
import { focusKhiMoDanhSach } from '../../../../../shared/components/list-view/list-view-focus';
import type { UiMenuItem } from '../../../../../shared/components/menu-list/ui-menu-item';
import { CorePageHeader } from '../../../../../shared/components/page-header/public-api';
import {
  CoreSegmented,
  type CoreSegmentedOption,
} from '../../../../../shared/components/segmented/public-api';
import { CoreTab, CoreTabs } from '../../../../../shared/components/tabs/public-api';
import { CoreTag } from '../../../../../shared/components/tag/public-api';
import type {
  ToolbarActionEvent,
  ToolbarConfig,
} from '../../../../../shared/components/toolbar/public-api';
import { CoreTooltip } from '../../../../../shared/components/tooltip/public-api';
import { ConfirmActionDialogComponent } from '../../../shared/components/confirm-action-dialog/confirm-action-dialog.component';
import { ListFilterPanelComponent } from '../../../shared/components/list-filter-panel/list-filter-panel.component';
import { ReasonDialogComponent } from '../../../shared/components/reason-dialog/reason-dialog.component';
import { RowMenuComponent } from '../../../shared/components/row-menu/row-menu.component';
import { dateText } from '../../../shared/models/date-text';
import type { LookupItem } from '../../../shared/models/lookup.model';
import { nongNghiepPermission } from '../../../shared/models/nong-nghiep-resources';
import { TASK_STATUS_TAGS } from '../../../shared/models/status-tags';
import { LookupOptionsService } from '../../../shared/services/lookup-options.service';
import { ConfirmActionStore } from '../../../shared/state/confirm-action.store';
import { HouseholdScopeStore } from '../../../shared/state/household-scope.store';
import { scopeChips } from '../../../shared/state/list-chrome';
import { ListFilterState } from '../../../shared/state/list-filter.state';
import { ListSummaryStore } from '../../../shared/state/list-summary.store';
import { lookupComboOptions } from '../../../shared/state/lookup-combo';
import { ReasonDialogStore } from '../../../shared/state/reason-dialog.store';
import { TaskDatesDialogComponent } from '../../components/task-dates-dialog/task-dates-dialog.component';
import {
  TaskDetailDialogComponent,
  type TaskDetailActions,
} from '../../components/task-detail-dialog/task-detail-dialog.component';
import { TaskFormDialogComponent } from '../../components/task-form-dialog/task-form-dialog.component';
import { TaskReportDialogComponent } from '../../components/task-report-dialog/task-report-dialog.component';
import { TASK_ERROR, type Task, type TaskSummary } from '../../models/task.model';
import { TasksService } from '../../services/tasks.service';
import { TaskActions } from '../../state/task-actions';
import { TaskDatesStore } from '../../state/task-dates.store';
import { TaskFormStore } from '../../state/task-form.store';
import { TaskReportStore } from '../../state/task-report.store';
import {
  COLUMNS,
  FILTERS,
  STATUS_KEYS,
  type SourceKey,
  type StatusKey,
  k,
  toWireQuery,
} from './task-list.config';

const ACTION_ADD = 'add';
const MENU_REWORK = 'rework';
const MENU_EDIT = 'edit';

/**
 * Danh sách công việc — `Design/Screens/57-nong-nghiep-cong-viec.md`, mục *Danh sách công việc*; khuôn Pha 2 (spec màn 52, C1):
 * dải lọc nhanh `Segmented` (nguồn) + `Tabs` lọc có số đếm (trạng thái; panel tắt), lọc khoảng ngày, cột hành động có ngữ cảnh
 * (một nút theo trạng thái + `…`). Báo hoàn thành, Duyệt, Yêu cầu làm lại, Thêm/Sửa công việc phát sinh đều là hộp. Nguồn và tab
 * mặc định (`process`, `all`) không lên URL. Không Xoá (`CV-BR-14`). Tài khoản liên kết nông hộ: chip chỉ đọc, không cột và ô
 * tìm theo nông hộ, chỉ Báo hoàn thành và Thêm công việc phát sinh (spec màn 60).
 */
@Component({
  selector: 'app-task-list',
  imports: [
    ConfirmActionDialogComponent,
    ListFilterPanelComponent,
    ReasonDialogComponent,
    RowMenuComponent,
    TaskDatesDialogComponent,
    TaskDetailDialogComponent,
    TaskFormDialogComponent,
    TaskReportDialogComponent,
    TranslatePipe,
    CoreAlert,
    CoreButton,
    CoreChipKhoa,
    CoreDataGrid,
    CoreDataGridCell,
    CoreEmptyState,
    CoreFilter,
    CoreFilterChips,
    CoreIcon,
    CorePageHeader,
    CoreSegmented,
    CoreTab,
    CoreTabs,
    CoreTag,
    CoreTooltip,
  ],
  hostDirectives: [CoreFill],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    ListStateStore,
    ListSummaryStore,
    ConfirmActionStore,
    ReasonDialogStore,
    TaskReportStore,
    TaskFormStore,
    TaskDatesStore,
  ],
  templateUrl: './task-list.page.html',
  styleUrl: './task-list.page.scss',
})
export class TaskListPage implements AfterViewInit {
  private readonly service = inject(TasksService);
  private readonly store = inject<ListStateStore<Task>>(ListStateStore);
  private readonly summaryStore = inject<ListSummaryStore<TaskSummary>>(ListSummaryStore);
  private readonly auth = inject(AuthService);
  private readonly translate = inject(TranslateService);
  private readonly lookups = inject(LookupOptionsService);
  private readonly scope = inject(HouseholdScopeStore);
  private readonly actions = inject(TaskActions);
  private readonly toast = inject(ToastService);
  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  protected readonly confirm = inject(ConfirmActionStore);
  protected readonly reason = inject(ReasonDialogStore);
  protected readonly report = inject(TaskReportStore);
  protected readonly form = inject(TaskFormStore);
  protected readonly dates = inject(TaskDatesStore);

  protected readonly defaultSort = 'plannedEndDate';
  protected readonly filterPanelId = 'task-filter';
  protected readonly statusTags = TASK_STATUS_TAGS;

  protected readonly list = this.store.connect((q) => this.service.list(toWireQuery(q)), {
    rowKey: 'id',
  });
  protected readonly rowKey = (t: Task): string => t.id;

  // ---- phạm vi và quyền ----
  protected readonly scoped = this.scope.scoped;
  /** Hồ sơ nông hộ Ngừng hoạt động: không tạo chứng từ mới, vẫn Báo hoàn thành (spec màn 60, `CV-BR-17`). */
  protected readonly householdInactive = computed(
    () => this.scoped() && !this.scope.householdActive(),
  );
  private readonly has = (action: 'create' | 'update' | 'report' | 'approve'): boolean =>
    this.auth.coQuyen(nongNghiepPermission('tasks', action));
  protected readonly canCreate = computed(() => this.has('create') && !this.householdInactive());
  private readonly canUpdate = computed(() => this.has('update') && !this.scoped());
  private readonly canReport = computed(() => this.has('report'));
  private readonly canApprove = computed(() => this.has('approve') && !this.scoped());

  // ---- nguồn, tab trạng thái (nằm trên URL, mặc định không lên URL) ----
  protected readonly source = computed<SourceKey>(() =>
    this.list.query().filters['source'] === 'extra' ? 'extra' : 'process',
  );
  protected readonly status = computed<StatusKey>(() => {
    const s = this.list.query().filters['status'] as StatusKey | undefined;
    return s !== undefined && STATUS_KEYS.includes(s) ? s : 'all';
  });
  protected readonly sourceOptions = computed<CoreSegmentedOption<SourceKey>[]>(() => [
    { value: 'process', label: this.translate.instant(k('source.process')) as string },
    { value: 'extra', label: this.translate.instant(k('source.extra')) as string },
  ]);

  // ---- số đếm của các tab ----
  protected readonly summaryState = this.summaryStore.state;
  protected tabCount(key: StatusKey): number | string {
    const s = this.summaryStore.value();
    if (s === null || this.summaryStore.state() === 'error') return '—';
    return s[key];
  }

  // ---- bộ lọc ----
  private readonly seasons = signal<readonly LookupItem[]>([]);
  private seasonsRequested = false;
  private readonly filterOptionsMap = computed<Record<string, readonly CoreComboboxOption[]>>(
    () => ({
      season: lookupComboOptions({
        items: this.seasons(),
        activeOnly: false,
        withCode: false,
        inactiveText: '',
      }),
    }),
  );
  protected readonly filterOptions = this.filterOptionsMap;
  protected readonly searchLabelKey = computed(() =>
    this.scoped() ? k('search.labelHousehold') : k('search.label'),
  );
  protected readonly filter = new ListFilterState(
    this.store,
    FILTERS,
    this.translate,
    k('search.label'),
    (key) => this.filterOptionsMap()[key] ?? [],
  );

  /** Chip chỉ đọc của tài khoản liên kết nông hộ — điều kiện hệ thống áp phải hiện (ListScreen.md §3 điều 2). */
  protected readonly lockedChips = computed(() => scopeChips(this.scoped(), this.translate));
  protected readonly chipsTemplateOn = computed(
    () => this.filter.removableChips().length > 0 || this.lockedChips().length > 0,
  );

  /** Có điều kiện lọc nào ngoài nguồn: từ khoá, panel lọc, hay tab khác "Tất cả" — phân biệt ca "chưa có" với "lọc không ra". */
  protected readonly isFiltered = computed(
    () =>
      (this.list.query().searchText ?? '') !== '' ||
      this.filter.activeCount() > 0 ||
      this.status() !== 'all',
  );

  private readonly tplRowActions =
    viewChild.required<TemplateRef<DataGridRowContext<Task>>>('tplRowActions');
  protected readonly columns = computed(() =>
    this.scoped() ? COLUMNS.filter((c) => c.key !== 'household') : COLUMNS,
  );
  /** Cột hành động chỉ vẽ khi người dùng có việc để làm; người chỉ có Xem thì không cột. */
  protected readonly rowActionsOn = computed(
    () => this.canReport() || this.canApprove() || this.canUpdate(),
  );
  protected readonly rowActionsTpl = computed(() =>
    this.rowActionsOn() ? this.tplRowActions() : null,
  );

  protected readonly toolbarConfig = computed<ToolbarConfig>(() => ({
    search: { placeholderKey: this.searchLabelKey() },
    filter: true,
    primary: { id: ACTION_ADD, labelKey: k('action.add'), hidden: !this.canCreate() },
  }));

  // ---- hộp xem ----
  protected readonly viewing = signal<Task | null>(null);
  protected readonly openingId = signal<string | null>(null);
  protected readonly viewingActions = computed<TaskDetailActions>(() => {
    const t = this.viewing();
    return t === null ? NO_ACTIONS : this.actionsOf(t);
  });

  /** Tải lại danh sách và các số đếm — sau mọi lệnh ghi. */
  protected readonly reload = (): void => {
    this.list.reload({ keepPage: true });
    this.summaryStore.reload();
  };

  constructor() {
    this.summaryStore.connect((q) => this.service.summary(toWireQuery(q)));
    // Số đếm theo nguồn và bộ lọc đang áp, TRỪ tab trạng thái (card §3): đổi nguồn hay bộ lọc thì số đổi theo.
    effect(() => {
      const q = this.list.query();
      untracked(() =>
        this.summaryStore.load({ searchText: q.searchText, filters: { ...q.filters, status: '' } }),
      );
    });
    // Địa chỉ liên kết đã mang `?season=` thì nạp danh mục để chip có tên mùa vụ.
    if (this.filter.filters.applied()['season']) this.loadSeasons();
  }

  ngAfterViewInit(): void {
    focusKhiMoDanhSach(this.host, this.list.isDefaultQuery);
  }

  // ---- thao tác trên dải lọc nhanh ----
  protected setSource(value: SourceKey): void {
    this.list.setFilters({ source: value === 'process' ? '' : value });
  }

  protected setStatus(value: string | undefined): void {
    if (value === undefined || !STATUS_KEYS.includes(value as StatusKey)) return;
    this.list.setFilters({ status: value === 'all' ? '' : value });
  }

  protected openFilter(): void {
    this.filter.open();
    this.loadSeasons();
  }

  protected setFilter(e: { key: string; value: string | null }): void {
    this.filter.set(e.key, e.value);
  }

  protected setRange(e: { key: string; from: string | null; to: string | null }): void {
    this.filter.setRange(e.from, e.to, e.key);
  }

  /** "Xoá tìm kiếm và bộ lọc": xoá panel lọc và ô tìm, GIỮ nguồn và tab trạng thái (spec màn 57, *Trạng thái*). */
  protected clearFilters(): void {
    const keep: Record<string, string> = {};
    const f = this.list.query().filters;
    if (f['source']) keep['source'] = f['source'];
    if (f['status']) keep['status'] = f['status'];
    this.list.applyQuery({ searchText: '', filters: keep });
  }

  protected onToolbar(e: ToolbarActionEvent): void {
    if (e.id === ACTION_ADD) this.openAdd();
  }

  protected openAdd(): void {
    this.form.openCreate({
      saved: () => {
        // Việc mới là việc phát sinh: chuyển sang nguồn đó để người dùng thấy ngay việc vừa thêm.
        if (this.source() === 'process') this.setSource('extra');
        else this.reload();
        this.summaryStore.reload();
      },
    });
  }

  protected date(iso: string): string {
    return dateText(iso);
  }

  protected planned(t: Task): string {
    return `${dateText(t.plannedStartDate)} – ${dateText(t.plannedEndDate)}`;
  }

  // ---- hành động theo trạng thái (spec màn 57, bảng *Hành động theo trạng thái*) ----
  /** Người báo của việc chính là người dùng hiện tại: không Duyệt, không Yêu cầu làm lại việc của mình (`CV-AC-03.7`). */
  private reportedByMe(t: Task): boolean {
    const me = this.auth.nguoiDung();
    return (
      t.reportedBy !== null &&
      me !== null &&
      (t.reportedBy === me.userName || t.reportedBy === me.fullName)
    );
  }

  /** Mỗi nút cần quyền, đúng trạng thái và mùa vụ Trong mùa vụ (`CV-BR-12`). */
  protected actionsOf(t: Task): TaskDetailActions {
    const writable = t.seasonRunning;
    const reviewable = writable && !this.reportedByMe(t);
    return {
      report: this.canReport() && writable && (t.status === 'todo' || t.status === 'rework'),
      approve:
        this.canApprove() &&
        writable &&
        (t.status === 'pendingExtra' || (t.status === 'pending' && reviewable)),
      rework: this.canApprove() && t.status === 'pending' && reviewable,
      edit: this.canUpdate() && writable && t.status !== 'done',
    };
  }

  protected menuItems(t: Task): UiMenuItem[] {
    const a = this.actionsOf(t);
    const label = (key: string): string => this.translate.instant(k(`row.${key}`)) as string;
    const items: UiMenuItem[] = [];
    if (a.rework) items.push({ key: MENU_REWORK, label: label('rework') });
    if (a.edit) items.push({ key: MENU_EDIT, label: label('edit') });
    return items;
  }

  protected onMenu(key: string, t: Task): void {
    if (key === MENU_REWORK) this.startRework(t);
    else if (key === MENU_EDIT) this.startEdit(t);
  }

  protected startReport(t: Task): void {
    this.report.openFor(t, { saved: this.reload });
  }

  protected startApprove(t: Task): void {
    this.confirm.ask(this.actions.approve(t, this.reload));
  }

  protected startRework(t: Task): void {
    this.reason.ask(this.actions.rework(t, this.reload));
  }

  /** Sửa: việc theo quy trình chỉ đổi ngày dự kiến (hộp riêng); việc phát sinh đổi mọi ô (đọc chi tiết để có vật tư và `version`). */
  protected startEdit(t: Task): void {
    this.openingId.set(t.id);
    this.service.get(t.id).subscribe({
      next: (fresh) => {
        this.openingId.set(null);
        if (fresh.source === 'process') this.dates.openFor(fresh, { saved: this.reload });
        else this.form.openEdit(fresh, { saved: this.reload });
      },
      error: (err: unknown) => this.openFailed(err),
    });
  }

  // ---- hộp xem: nút ở chân đóng hộp xem rồi mở hộp tương ứng ----
  protected openDetail(t: Task): void {
    this.openingId.set(t.id);
    this.service.get(t.id).subscribe({
      next: (fresh) => {
        this.openingId.set(null);
        this.viewing.set(fresh);
      },
      error: (err: unknown) => this.openFailed(err),
    });
  }

  protected closeDetail(): void {
    this.viewing.set(null);
  }

  protected fromDetail(kind: 'report' | 'approve' | 'rework' | 'edit'): void {
    const t = this.viewing();
    this.viewing.set(null);
    if (t === null) return;
    if (kind === 'report') this.startReport(t);
    else if (kind === 'approve') this.startApprove(t);
    else if (kind === 'rework') this.startRework(t);
    else this.startEdit(t);
  }

  /** Công việc không còn tồn tại hay ngoài phạm vi: hộp không mở, danh sách tải lại (K12, `CH-TB-11`). */
  private openFailed(err: unknown): void {
    this.openingId.set(null);
    if (err instanceof ApiFailureError && err.body?.error.code === TASK_ERROR.notFound) {
      this.toast.canhBao(this.translate.instant(k('detail.notFound')) as string);
      this.reload();
    }
  }

  private loadSeasons(): void {
    if (this.seasonsRequested) return;
    this.seasonsRequested = true;
    this.lookups
      .items('seasons')
      .pipe(catchError(() => of([] as readonly LookupItem[])))
      .subscribe((items) => this.seasons.set(items));
  }
}

const NO_ACTIONS: TaskDetailActions = { report: false, approve: false, rework: false, edit: false };
