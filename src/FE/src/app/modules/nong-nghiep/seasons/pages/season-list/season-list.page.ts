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
import { Router, RouterLink } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { catchError, map, of, switchMap } from 'rxjs';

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
import type { UiMenuItem } from '../../../../../shared/components/menu-list/ui-menu-item';
import { CorePageHeader } from '../../../../../shared/components/page-header/public-api';
import { CoreTag } from '../../../../../shared/components/tag/public-api';
import type {
  ToolbarActionEvent,
  ToolbarConfig,
} from '../../../../../shared/components/toolbar/public-api';
import { CoreTooltip } from '../../../../../shared/components/tooltip/public-api';
import {
  DisplayNumberPipe,
  DisplayTextPipe,
  DisplayUnitPipe,
  FORMAT_DEFAULTS,
} from '../../../../../shared/pipes/format/format-pipes';
import { ConfirmActionDialogComponent } from '../../../shared/components/confirm-action-dialog/confirm-action-dialog.component';
import { ListFilterPanelComponent } from '../../../shared/components/list-filter-panel/list-filter-panel.component';
import { ReasonDialogComponent } from '../../../shared/components/reason-dialog/reason-dialog.component';
import {
  type SummaryItem,
  SummaryStripComponent,
} from '../../../shared/components/summary-strip/summary-strip.component';
import { dateText } from '../../../shared/models/date-text';
import type { LookupItem } from '../../../shared/models/lookup.model';
import {
  nongNghiepPermission,
  nongNghiepRoute,
} from '../../../shared/models/nong-nghiep-resources';
import { SEASON_STATUS_TAGS } from '../../../shared/models/status-tags';
import { LookupOptionsService } from '../../../shared/services/lookup-options.service';
import { ConfirmActionStore } from '../../../shared/state/confirm-action.store';
import { HouseholdScopeStore } from '../../../shared/state/household-scope.store';
import { scopeChips } from '../../../shared/state/list-chrome';
import { ListFilterState } from '../../../shared/state/list-filter.state';
import { ListSummaryStore } from '../../../shared/state/list-summary.store';
import { lookupComboOptions } from '../../../shared/state/lookup-combo';
import { ReasonDialogStore } from '../../../shared/state/reason-dialog.store';
import { summaryNumber, unitLabel, yieldSummaryItem } from '../../../shared/state/summary-text';
import { RowMenuComponent } from '../../../shared/components/row-menu/row-menu.component';
import { SeasonLaunchDialogComponent } from '../../components/season-launch-dialog/season-launch-dialog.component';
import type { Season, SeasonStatus, SeasonSummary } from '../../models/season.model';
import { SeasonsService } from '../../services/seasons.service';
import { SeasonActions } from '../../state/season-actions';
import { SeasonLaunchStore } from '../../state/season-launch.store';

const ACTION_ADD = 'add';
const ROUTE = nongNghiepRoute('seasons');
const k = (path: string): string => `nongNghiep.seasons.${path}`;
const STATUS_WIRE: Readonly<Record<string, SeasonStatus>> = {
  CREATED: 'created',
  IN_SEASON: 'running',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
};
const MENU_LAUNCH = 'launch';
const MENU_COMPLETE = 'complete';
const MENU_CANCEL = 'cancel';

/** Mười cột + hành động (spec màn 55, *Danh sách mùa vụ*); sắp xếp được: Tên mùa vụ, Ngày bắt đầu — khoá cột = tên `sortBy` của card §2. */
const COLUMNS: readonly DataGridColumn[] = [
  { key: 'group', labelKey: k('column.group'), width: '14rem' },
  {
    key: 'name',
    labelKey: k('column.name'),
    identifier: true,
    sortable: true,
    grow: true,
    width: '16rem',
  },
  { key: 'cropSpecies', labelKey: k('column.cropSpecies'), width: '11rem' },
  { key: 'process', labelKey: k('column.process'), width: '14rem' },
  { key: 'startDate', labelKey: k('column.startDate'), sortable: true, width: '10rem' },
  { key: 'expectedEnd', labelKey: k('column.expectedEnd'), width: '11rem' },
  { key: 'householdCount', labelKey: k('column.householdCount'), align: 'end', width: '9rem' },
  { key: 'area', labelKey: k('column.area'), align: 'end', width: '9rem' },
  { key: 'expectedYield', labelKey: k('column.expectedYield'), align: 'end', width: '12rem' },
  { key: 'status', labelKey: 'nongNghiep.chung.trangThai.nhan', width: '11rem' },
];

const FILTERS = [
  { key: 'productionGroupId', labelKey: k('filter.group') },
  { key: 'period', labelKey: k('filter.period'), kind: 'dateRange' },
  { key: 'status', labelKey: 'nongNghiep.chung.trangThai.nhan', kind: 'multi' },
] as const;

/**
 * Danh sách mùa vụ — `Design/Screens/55-nong-nghiep-mua-vu.md`, mục *Danh sách mùa vụ*; khuôn Pha 2 (spec màn 52, C1, C2): không
 * cột Mã, lối vào chi tiết là liên kết ở ô tên, dải tổng ngoài phía trên (số do máy chủ tính trên toàn bộ kết quả khớp bộ lọc),
 * cột hành động có ngữ cảnh (`edit`, menu `…`: Khởi chạy…, Hoàn thành…, Huỷ mùa vụ…) — mục không áp dụng cho trạng thái của dòng
 * thì KHÔNG vẽ. Không có Xoá (`P2-Q54`). Sắp xếp mặc định Ngày bắt đầu giảm dần. Tài khoản liên kết nông hộ chỉ đọc: không Thêm,
 * Sửa, menu `…`, có chip chỉ đọc "Chỉ dữ liệu của nông hộ tôi" (C8).
 */
@Component({
  selector: 'app-season-list',
  imports: [
    ConfirmActionDialogComponent,
    ListFilterPanelComponent,
    ReasonDialogComponent,
    RowMenuComponent,
    RouterLink,
    SeasonLaunchDialogComponent,
    SummaryStripComponent,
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
    DisplayTextPipe,
    DisplayUnitPipe,
  ],
  hostDirectives: [CoreFill],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    ListStateStore,
    ListSummaryStore,
    ConfirmActionStore,
    ReasonDialogStore,
    SeasonLaunchStore,
  ],
  templateUrl: './season-list.page.html',
  styleUrl: './season-list.page.scss',
})
export class SeasonListPage implements AfterViewInit {
  private readonly service = inject(SeasonsService);
  private readonly store = inject<ListStateStore<Season>>(ListStateStore);
  private readonly summaryStore = inject<ListSummaryStore<SeasonSummary>>(ListSummaryStore);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly translate = inject(TranslateService);
  private readonly lookups = inject(LookupOptionsService);
  private readonly scope = inject(HouseholdScopeStore);
  private readonly actions = inject(SeasonActions);
  private readonly fmt = inject(FORMAT_DEFAULTS);
  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  protected readonly confirm = inject(ConfirmActionStore);
  protected readonly reason = inject(ReasonDialogStore);
  protected readonly launch = inject(SeasonLaunchStore);

  protected readonly columns = COLUMNS;
  protected readonly defaultSort = 'startDate';
  protected readonly filterPanelId = 'season-filter';
  protected readonly route = ROUTE;
  protected readonly statusTags = SEASON_STATUS_TAGS;

  protected readonly list = this.store.connect((q) => this.service.list(q), { rowKey: 'id' });
  protected readonly rowKey = (s: Season): string => s.id;
  /** Chưa chọn cột sắp xếp thì danh sách đi theo Ngày bắt đầu GIẢM dần (mùa vụ mới nhất trước) — lưới cũng hiện đúng chiều đó. */
  protected readonly sortDescending = computed(() =>
    this.list.sortBy() ? this.list.sortDescending() : true,
  );

  /** Tài khoản liên kết nông hộ: chỉ đọc (spec màn 60, C8). */
  protected readonly scoped = this.scope.scoped;
  private readonly can = (action: 'create' | 'update' | 'launch' | 'transition'): boolean =>
    this.auth.coQuyen(nongNghiepPermission('seasons', action)) && !this.scoped();
  protected readonly canCreate = computed(() => this.can('create'));
  protected readonly canUpdate = computed(() => this.can('update'));
  private readonly canLaunch = computed(() => this.can('launch'));
  private readonly canTransition = computed(() => this.can('transition'));

  // ---- dải tổng ----
  protected readonly summaryState = this.summaryStore.state;
  protected readonly summaryItems = computed<readonly SummaryItem[]>(() => {
    const s = this.summaryStore.value();
    const t = (key: string): string => this.translate.instant(k(`stat.${key}`)) as string;
    const empty = s === null;
    return [
      {
        key: 'seasons',
        label: t('seasons'),
        value: empty ? '-' : summaryNumber(this.fmt, s.seasonCount),
        icon: 'appointment-2',
      },
      {
        key: 'households',
        label: t('households'),
        value: empty ? '-' : summaryNumber(this.fmt, s.householdCount),
        icon: 'people-connected',
      },
      {
        key: 'area',
        label: t('area'),
        value: empty ? '-' : summaryNumber(this.fmt, s.areaHa, 4),
        unit: this.translate.instant('nongNghiep.chung.donVi.ha') as string,
        icon: 'map-2',
      },
      yieldSummaryItem(this.fmt, this.translate, t('expectedYield'), s),
    ];
  });

  // ---- bộ lọc ----
  private readonly groups = signal<readonly LookupItem[]>([]);
  private groupsRequested = false;
  private readonly filterOptionsMap = computed<Record<string, readonly CoreComboboxOption[]>>(
    () => {
      const t = (key: string): string => this.translate.instant(key) as string;
      return {
        productionGroupId: lookupComboOptions({
          items: this.groups(),
          activeOnly: false,
          withCode: false,
          inactiveText: t('nongNghiep.chung.trangThai.inactive'),
        }),
        status: Object.entries(STATUS_WIRE).map(([wire, status]) => ({
          key: wire,
          label: t(SEASON_STATUS_TAGS[status].labelKey),
        })),
      };
    },
  );
  protected readonly filterOptions = this.filterOptionsMap;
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

  private readonly tplRowActions =
    viewChild.required<TemplateRef<DataGridRowContext<Season>>>('tplRowActions');
  /** Cột hành động chỉ vẽ khi người dùng có việc để làm; người chỉ có Xem thì không cột (màn chỉ đọc). */
  protected readonly rowActions = computed(() =>
    this.canUpdate() || this.canLaunch() || this.canTransition() ? this.tplRowActions() : null,
  );

  protected readonly toolbarConfig = computed<ToolbarConfig>(() => ({
    search: { placeholderKey: k('search.label') },
    filter: true,
    primary: { id: ACTION_ADD, labelKey: k('action.add'), hidden: !this.canCreate() },
  }));

  /** Tải lại danh sách và dải tổng — sau Khởi chạy, Hoàn thành, Huỷ số tổng đổi theo. */
  protected readonly reload = (): void => {
    this.list.reload({ keepPage: true });
    this.summaryStore.reload();
  };

  constructor() {
    this.summaryStore.connect((q) => this.service.summary(q));
    // Dải tổng theo từ khoá và bộ lọc đang áp (không theo trang, sắp xếp): đổi thì tải lại, giữ số cũ tới khi số mới về.
    effect(() => {
      const q = this.list.query();
      untracked(() => this.summaryStore.load({ searchText: q.searchText, filters: q.filters }));
    });
    // Địa chỉ liên kết đã mang bộ lọc nhóm thì nạp danh mục để chip có tên.
    if (this.filter.filters.applied()['productionGroupId']) this.loadGroups();
  }

  ngAfterViewInit(): void {
    focusKhiMoDanhSach(this.host, this.list.isDefaultQuery);
  }

  protected openFilter(): void {
    this.filter.open();
    this.loadGroups();
  }

  protected setFilter(e: { key: string; value: string | null }): void {
    this.filter.set(e.key, e.value);
  }

  protected setRange(e: { from: string | null; to: string | null }): void {
    this.filter.setRange(e.from, e.to);
  }

  protected onToolbar(e: ToolbarActionEvent): void {
    if (e.id === ACTION_ADD) {
      void this.router.navigate([ROUTE, 'new'], { queryParamsHandling: 'preserve' });
    }
  }

  protected date(iso: string): string {
    return dateText(iso);
  }

  protected unit(code: string): string {
    return unitLabel(this.translate, code);
  }

  protected canEditRow(s: Season): boolean {
    return this.canUpdate() && (s.status === 'created' || s.status === 'running');
  }

  // ---- menu `…` của dòng: mục không áp dụng cho trạng thái của dòng thì KHÔNG vẽ ----
  protected menuItems(s: Season): UiMenuItem[] {
    const t = (key: string): string => this.translate.instant(k(`row.${key}`)) as string;
    const items: UiMenuItem[] = [];
    if (this.canLaunch() && s.status === 'created')
      items.push({ key: MENU_LAUNCH, label: t('launch') });
    if (this.canTransition() && s.status === 'running') {
      items.push({ key: MENU_COMPLETE, label: t('complete') });
    }
    if (this.canTransition() && (s.status === 'created' || s.status === 'running')) {
      items.push({ key: MENU_CANCEL, label: t('cancel'), danger: true });
    }
    return items;
  }

  protected onMenu(key: string, s: Season): void {
    if (key === MENU_LAUNCH) this.openLaunch(s);
    else if (key === MENU_COMPLETE) this.confirm.ask(this.actions.complete(s, this.reload));
    else if (key === MENU_CANCEL) this.reason.ask(this.actions.cancel(s, this.reload));
  }

  private openLaunch(s: Season): void {
    this.launch.ask({
      name: s.name,
      previewId: s.id,
      run: () =>
        this.service.get(s.id).pipe(
          switchMap((fresh) => this.service.launch(s.id, fresh.version)),
          map((result) => ({ id: s.id, result })),
        ),
      done: () => this.reload(),
    });
  }

  private loadGroups(): void {
    if (this.groupsRequested) return;
    this.groupsRequested = true;
    this.lookups
      .items('production-groups')
      .pipe(catchError(() => of([] as readonly LookupItem[])))
      .subscribe((items) => this.groups.set(items));
  }
}
