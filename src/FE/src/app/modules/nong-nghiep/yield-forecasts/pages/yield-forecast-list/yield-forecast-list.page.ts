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
import { RouterLink } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { catchError, of } from 'rxjs';

import { AuthService } from '../../../../../core/auth/auth.service';
import { ListStateStore } from '../../../../../core/list/list-state.store';
import { CoreAlert } from '../../../../../shared/components/alert/public-api';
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
import {
  DisplayTextPipe,
  DisplayUnitPipe,
  FORMAT_DEFAULTS,
} from '../../../../../shared/pipes/format/format-pipes';
import { ConfirmActionDialogComponent } from '../../../shared/components/confirm-action-dialog/confirm-action-dialog.component';
import { ListFilterPanelComponent } from '../../../shared/components/list-filter-panel/list-filter-panel.component';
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
import { FORECAST_STATUS_TAGS } from '../../../shared/models/status-tags';
import { LookupOptionsService } from '../../../shared/services/lookup-options.service';
import { ConfirmActionStore } from '../../../shared/state/confirm-action.store';
import { HouseholdScopeStore } from '../../../shared/state/household-scope.store';
import { scopeChips } from '../../../shared/state/list-chrome';
import { ListFilterState } from '../../../shared/state/list-filter.state';
import { ListSummaryStore } from '../../../shared/state/list-summary.store';
import { lookupComboOptions } from '../../../shared/state/lookup-combo';
import { SUMMARY_EMPTY, summaryNumber, unitLabel } from '../../../shared/state/summary-text';
import { YieldPeriodFormDialogComponent } from '../../components/yield-period-form-dialog/yield-period-form-dialog.component';
import type {
  YieldCycle,
  YieldPeriod,
  YieldStatus,
  YieldSummary,
} from '../../models/yield-forecast.model';
import { YieldForecastsService } from '../../services/yield-forecasts.service';
import { YieldForecastActions } from '../../state/yield-forecast-actions';
import { YieldPeriodFormStore } from '../../state/yield-period-form.store';

const ACTION_ADD = 'add';
const ROUTE = nongNghiepRoute('yield-forecasts');
const k = (path: string): string => `nongNghiep.yieldForecasts.${path}`;
/** Mã dây của hai bộ lọc nhiều giá trị (card §2) → giá trị model, để dịch nhãn. */
const CYCLE_WIRE: Readonly<Record<string, YieldCycle>> = {
  MONTH: 'month',
  WEEK: 'week',
  QUARTER: 'quarter',
  CUSTOM: 'custom',
};
const STATUS_WIRE: Readonly<Record<string, YieldStatus>> = {
  UPCOMING: 'upcoming',
  RUNNING: 'running',
  CLOSED: 'closed',
};

/** Sáu cột + hành động (spec màn 59); khoá cột = tên `sortBy` của card §2; sắp xếp được: Tên đợt dự báo, Ngày bắt đầu. */
const COLUMNS: readonly DataGridColumn[] = [
  {
    key: 'name',
    labelKey: k('column.name'),
    identifier: true,
    sortable: true,
    grow: true,
    width: '24rem',
  },
  { key: 'periodType', labelKey: k('column.cycle'), width: '10rem' },
  { key: 'startDate', labelKey: k('column.startDate'), sortable: true, width: '10rem' },
  { key: 'endDate', labelKey: k('column.endDate'), width: '10rem' },
  { key: 'forecast', labelKey: k('column.forecast'), align: 'end', width: '12rem' },
  { key: 'status', labelKey: 'nongNghiep.chung.trangThai.nhan', width: '11rem' },
];

const FILTERS = [
  { key: 'productionGroupId', labelKey: k('filter.group') },
  { key: 'period', labelKey: k('filter.period'), kind: 'dateRange' },
  { key: 'seasonId', labelKey: k('filter.season') },
  { key: 'periodType', labelKey: k('filter.cycle'), kind: 'multi' },
  { key: 'status', labelKey: k('filter.status'), kind: 'multi' },
] as const;

/**
 * Danh sách kỳ dự báo — `Design/Screens/59-nong-nghiep-du-bao-san-luong.md`, mục *Danh sách kỳ dự báo*; khuôn Pha 2 (spec màn 52,
 * C1, C2): dải tổng ngoài phía trên (số do máy chủ tính trên toàn bộ kết quả khớp bộ lọc), lối vào chi tiết là liên kết ở ô tên,
 * cột hành động `edit` và `locked` (Đóng kỳ…) theo trạng thái. Không có Xoá kỳ (`DBSL-BR-07`). Sắp xếp mặc định Ngày bắt đầu giảm
 * dần. Tài khoản liên kết nông hộ: chip chỉ đọc, chỉ kỳ của mùa vụ có vườn của hộ, không Thêm, Sửa, Đóng kỳ (spec màn 60).
 */
@Component({
  selector: 'app-yield-forecast-list',
  imports: [
    ConfirmActionDialogComponent,
    ListFilterPanelComponent,
    RouterLink,
    SummaryStripComponent,
    TranslatePipe,
    YieldPeriodFormDialogComponent,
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
    CoreTag,
    CoreTooltip,
    DisplayTextPipe,
    DisplayUnitPipe,
  ],
  hostDirectives: [CoreFill],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [ListStateStore, ListSummaryStore, ConfirmActionStore, YieldPeriodFormStore],
  templateUrl: './yield-forecast-list.page.html',
  styleUrl: './yield-forecast-list.page.scss',
})
export class YieldForecastListPage implements AfterViewInit {
  private readonly service = inject(YieldForecastsService);
  private readonly store = inject<ListStateStore<YieldPeriod>>(ListStateStore);
  private readonly summaryStore = inject<ListSummaryStore<YieldSummary>>(ListSummaryStore);
  private readonly auth = inject(AuthService);
  private readonly translate = inject(TranslateService);
  private readonly lookups = inject(LookupOptionsService);
  private readonly scope = inject(HouseholdScopeStore);
  private readonly actions = inject(YieldForecastActions);
  private readonly fmt = inject(FORMAT_DEFAULTS);
  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  protected readonly confirm = inject(ConfirmActionStore);
  protected readonly form = inject(YieldPeriodFormStore);

  protected readonly columns = COLUMNS;
  protected readonly defaultSort = 'startDate';
  protected readonly filterPanelId = 'yield-forecast-filter';
  protected readonly route = ROUTE;
  protected readonly statusTags = FORECAST_STATUS_TAGS;

  protected readonly list = this.store.connect((q) => this.service.list(q), { rowKey: 'id' });
  protected readonly rowKey = (p: YieldPeriod): string => p.id;
  /** Chưa chọn cột sắp xếp thì danh sách đi theo Ngày bắt đầu GIẢM dần (kỳ mới nhất trước) — lưới cũng hiện đúng chiều đó. */
  protected readonly sortDescending = computed(() =>
    this.list.sortBy() ? this.list.sortDescending() : true,
  );

  // ---- phạm vi và quyền ----
  protected readonly scoped = this.scope.scoped;
  /** Hồ sơ nông hộ Ngừng hoạt động: dải cảnh báo đầu màn; vẫn Nhập dự báo (sửa bản ghi sẵn có, spec màn 60). */
  protected readonly householdInactive = computed(
    () => this.scoped() && !this.scope.householdActive(),
  );
  private readonly can = (action: 'create' | 'update' | 'close'): boolean =>
    this.auth.coQuyen(nongNghiepPermission('yield-forecasts', action)) && !this.scoped();
  protected readonly canCreate = computed(() => this.can('create'));
  private readonly canUpdate = computed(() => this.can('update'));
  private readonly canClose = computed(() => this.can('close'));

  // ---- dải tổng ----
  protected readonly summaryState = this.summaryStore.state;
  protected readonly summaryItems = computed<readonly SummaryItem[]>(() => {
    const s = this.summaryStore.value();
    const t = (key: string): string => this.translate.instant(k(`stat.${key}`)) as string;
    const empty = s === null;
    return [
      {
        key: 'periods',
        label: t('periods'),
        value: empty ? '-' : summaryNumber(this.fmt, s.periodCount),
        icon: 'appointment-2',
      },
      {
        key: 'households',
        label: t('households'),
        value: empty ? '-' : summaryNumber(this.fmt, s.householdCount),
        icon: 'people-connected',
      },
      this.yieldItem(
        'expectedYield',
        t('expectedYield'),
        'bar-chart',
        s?.expectedYield,
        s?.expectedYieldUnit,
        s,
      ),
      this.yieldItem(
        'currentForecast',
        t('currentForecast'),
        'trend-up',
        s?.currentForecast,
        s?.currentForecastUnit,
        s,
      ),
    ];
  });

  /** Thẻ sản lượng (spec màn 52, C2): khác đơn vị tính thì "-" kèm chữ phụ "Nhiều đơn vị tính"; chưa có số thì "-". */
  private yieldItem(
    key: string,
    label: string,
    icon: 'bar-chart' | 'trend-up',
    value: number | null | undefined,
    unit: string | null | undefined,
    s: YieldSummary | null,
  ): SummaryItem {
    if (value === null || value === undefined) {
      return s?.hasMultipleUnits
        ? {
            key,
            label,
            icon,
            value: SUMMARY_EMPTY,
            caption: this.translate.instant('nongNghiep.chung.tong.nhieuDonVi') as string,
          }
        : { key, label, icon, value: SUMMARY_EMPTY };
    }
    return {
      key,
      label,
      icon,
      value: summaryNumber(this.fmt, value, 2),
      ...(unit ? { unit: unitLabel(this.translate, unit) } : {}),
    };
  }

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
        periodType: Object.entries(CYCLE_WIRE).map(([wire, cycle]) => ({
          key: wire,
          label: t(k(`cycle.${cycle}`)),
        })),
        status: Object.entries(STATUS_WIRE).map(([wire, status]) => ({
          key: wire,
          label: t(FORECAST_STATUS_TAGS[status].labelKey),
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
    viewChild.required<TemplateRef<DataGridRowContext<YieldPeriod>>>('tplRowActions');
  /** Cột hành động chỉ vẽ khi người dùng có việc để làm; người chỉ có Xem thì không cột (màn chỉ đọc). */
  protected readonly rowActions = computed(() =>
    this.canUpdate() || this.canClose() ? this.tplRowActions() : null,
  );

  protected readonly toolbarConfig = computed<ToolbarConfig>(() => ({
    search: { placeholderKey: k('search.label') },
    filter: true,
    primary: { id: ACTION_ADD, labelKey: k('action.add'), hidden: !this.canCreate() },
  }));

  /** Tải lại danh sách và dải tổng — sau Thêm, Sửa, Đóng kỳ số tổng đổi theo. */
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

  protected setFilter(e: { key: string; value: string | null }): void {
    this.filter.set(e.key, e.value);
  }

  protected setRange(e: { key: string; from: string | null; to: string | null }): void {
    this.filter.setRange(e.from, e.to, e.key);
  }

  protected onToolbar(e: ToolbarActionEvent): void {
    if (e.id === ACTION_ADD) this.openAdd();
  }

  /** Thêm xong về trang 1 (kỳ mới nhất đứng đầu); danh sách và dải tổng tải lại. */
  protected openAdd(): void {
    this.form.openCreate({
      saved: () => {
        this.list.reload();
        this.summaryStore.reload();
      },
    });
  }

  protected date(iso: string): string {
    return dateText(iso);
  }

  protected unit(code: string): string {
    return unitLabel(this.translate, code);
  }

  // ---- hành động theo trạng thái (spec màn 59, bảng *Thao tác theo trạng thái*) ----
  /** Mùa vụ còn Khởi tạo hay Trong mùa vụ: kỳ của mùa vụ đã Hoàn thành hay Huỷ chỉ xem (`DBSL-AC-04.8`). */
  private seasonOpen(p: YieldPeriod): boolean {
    return p.seasonStatus === 'created' || p.seasonStatus === 'running';
  }

  protected canEditRow(p: YieldPeriod): boolean {
    return this.canUpdate() && p.status !== 'closed' && this.seasonOpen(p);
  }

  protected canCloseRow(p: YieldPeriod): boolean {
    return this.canClose() && p.status !== 'closed' && this.seasonOpen(p);
  }

  /** Sửa: đọc lại bản mới nhất (lấy `version`, trạng thái đã đổi thì hộp theo trạng thái mới) rồi mở hộp. */
  protected startEdit(p: YieldPeriod): void {
    this.service
      .get(p.id)
      .pipe(catchError(() => of(null)))
      .subscribe((fresh) => {
        if (fresh === null || fresh.status === 'closed') this.reload();
        else this.form.openEdit(fresh, { saved: this.reload });
      });
  }

  protected startClose(p: YieldPeriod): void {
    this.confirm.ask(this.actions.close(p, this.reload));
  }

  /** Nạp danh mục cho hai ô chọn của panel lọc, một lần khi mở panel. */
  private loadOptions(): void {
    if (this.optionsRequested) return;
    this.optionsRequested = true;
    const load = (
      resource: 'production-groups' | 'seasons',
      target: (items: readonly LookupItem[]) => void,
    ): void => {
      this.lookups
        .items(resource)
        .pipe(catchError(() => of([] as readonly LookupItem[])))
        .subscribe(target);
    };
    load('production-groups', (items) => this.groups.set(items));
    load('seasons', (items) => this.seasons.set(items));
  }
}
