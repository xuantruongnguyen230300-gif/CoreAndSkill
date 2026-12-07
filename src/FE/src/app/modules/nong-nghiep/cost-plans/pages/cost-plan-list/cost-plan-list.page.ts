import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  effect,
  inject,
  signal,
  untracked,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { type Observable, catchError, of } from 'rxjs';

import { ListStateStore } from '../../../../../core/list/list-state.store';
import { CoreButton } from '../../../../../shared/components/button/public-api';
import type { CoreComboboxOption } from '../../../../../shared/components/combobox/public-api';
import {
  CoreDataGrid,
  CoreDataGridCell,
  type DataGridColumn,
} from '../../../../../shared/components/data-grid/public-api';
import { CoreEmptyState } from '../../../../../shared/components/empty-state/public-api';
import { CoreFilter, CoreFilterChips } from '../../../../../shared/components/filter/public-api';
import { CoreIcon } from '../../../../../shared/components/icon/public-api';
import { CoreFill } from '../../../../../shared/components/layout/public-api';
import { focusKhiMoDanhSach } from '../../../../../shared/components/list-view/list-view-focus';
import { CorePageHeader } from '../../../../../shared/components/page-header/public-api';
import type { ToolbarConfig } from '../../../../../shared/components/toolbar/public-api';
import { displayMoney } from '../../../../../shared/pipes/format/format-number';
import { DisplayMoneyPipe } from '../../../../../shared/pipes/format/format-label-pipes';
import {
  DisplayNumberPipe,
  DisplayUnitPipe,
  FORMAT_DEFAULTS,
} from '../../../../../shared/pipes/format/format-pipes';
import { ListFilterPanelComponent } from '../../../shared/components/list-filter-panel/list-filter-panel.component';
import {
  type SummaryItem,
  SummaryStripComponent,
} from '../../../shared/components/summary-strip/summary-strip.component';
import { dateText } from '../../../shared/models/date-text';
import type { LookupItem } from '../../../shared/models/lookup.model';
import { nongNghiepRoute } from '../../../shared/models/nong-nghiep-resources';
import { LookupOptionsService } from '../../../shared/services/lookup-options.service';
import { ListFilterState } from '../../../shared/state/list-filter.state';
import { ListSummaryStore } from '../../../shared/state/list-summary.store';
import { lookupComboOptions } from '../../../shared/state/lookup-combo';
import { SUMMARY_EMPTY, summaryNumber } from '../../../shared/state/summary-text';
import type { CostPlan, CostPlanSummary } from '../../models/cost-plan.model';
import { CostPlansService } from '../../services/cost-plans.service';

const ROUTE = nongNghiepRoute('cost-plans');
const k = (path: string): string => `nongNghiep.costPlans.${path}`;

/** Chín cột, không cột hành động (spec màn 56, *Kế hoạch chi phí*); sắp xếp được: Tên kế hoạch, Ngày bắt đầu, Tổng dự toán — khoá cột = tên `sortBy` của card §2. */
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
  { key: 'season', labelKey: k('column.season'), width: '14rem' },
  { key: 'startDate', labelKey: k('column.startDate'), sortable: true, width: '10rem' },
  { key: 'expectedEnd', labelKey: k('column.expectedEnd'), width: '11rem' },
  {
    key: 'totalEstimate',
    labelKey: k('column.totalBudget'),
    sortable: true,
    align: 'end',
    width: '13rem',
  },
  { key: 'householdCount', labelKey: k('column.householdCount'), align: 'end', width: '9rem' },
  { key: 'plotCount', labelKey: k('column.plotCount'), align: 'end', width: '8rem' },
  { key: 'area', labelKey: k('column.area'), align: 'end', width: '9rem' },
];

const FILTERS = [
  { key: 'period', labelKey: k('filter.period'), kind: 'dateRange' },
  { key: 'productionGroupId', labelKey: k('filter.group') },
  { key: 'seasonId', labelKey: k('filter.season') },
] as const;

/**
 * Danh sách kế hoạch chi phí — `Design/Screens/56-nong-nghiep-ke-hoach-san-xuat-chi-phi.md`, mục *Kế hoạch chi phí*. Màn CHỈ ĐỌC:
 * không Thêm mới, không cột hành động, không Nhập, Xuất; lối vào chi tiết là liên kết ở ô tên. Dải tổng ngoài phía trên (C2: số kế
 * hoạch, tổng dự toán đã chốt, nông hộ, vườn — máy chủ tính), lọc Thời gian · Nhóm sản xuất · Mùa vụ. Quyền xem RIÊNG; tài khoản
 * liên kết nông hộ không có quyền nên không có màn (`KHCP-BR-07`) — màn không lọc theo hộ.
 */
@Component({
  selector: 'app-cost-plan-list',
  imports: [
    ListFilterPanelComponent,
    RouterLink,
    SummaryStripComponent,
    TranslatePipe,
    CoreButton,
    CoreDataGrid,
    CoreDataGridCell,
    CoreEmptyState,
    CoreFilter,
    CoreFilterChips,
    CoreIcon,
    CorePageHeader,
    DisplayMoneyPipe,
    DisplayNumberPipe,
    DisplayUnitPipe,
  ],
  hostDirectives: [CoreFill],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [ListStateStore, ListSummaryStore],
  templateUrl: './cost-plan-list.page.html',
  styleUrl: './cost-plan-list.page.scss',
})
export class CostPlanListPage implements AfterViewInit {
  private readonly service = inject(CostPlansService);
  private readonly store = inject<ListStateStore<CostPlan>>(ListStateStore);
  private readonly summaryStore = inject<ListSummaryStore<CostPlanSummary>>(ListSummaryStore);
  private readonly translate = inject(TranslateService);
  private readonly lookups = inject(LookupOptionsService);
  private readonly fmt = inject(FORMAT_DEFAULTS);
  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  protected readonly columns = COLUMNS;
  protected readonly defaultSort = 'startDate';
  protected readonly filterPanelId = 'cost-plan-filter';
  protected readonly route = ROUTE;

  protected readonly list = this.store.connect((q) => this.service.list(q), { rowKey: 'id' });
  protected readonly rowKey = (p: CostPlan): string => p.id;
  /** Chưa chọn cột sắp xếp thì danh sách đi theo Ngày bắt đầu GIẢM dần — lưới cũng hiện đúng chiều đó. */
  protected readonly sortDescending = computed(() =>
    this.list.sortBy() ? this.list.sortDescending() : true,
  );

  protected readonly summaryState = this.summaryStore.state;
  protected readonly summaryItems = computed<readonly SummaryItem[]>(() => {
    const s = this.summaryStore.value();
    const t = (key: string): string => this.translate.instant(k(`stat.${key}`)) as string;
    const n = (v: number | undefined): string =>
      v === undefined ? SUMMARY_EMPTY : summaryNumber(this.fmt, v);
    return [
      { key: 'plans', label: t('plans'), value: n(s?.planCount), icon: 'list' },
      {
        key: 'totalBudget',
        label: t('totalBudget'),
        value: s === null ? SUMMARY_EMPTY : displayMoney(s.totalEstimate, { ...this.fmt }),
        icon: 'wallet',
      },
      {
        key: 'households',
        label: t('households'),
        value: n(s?.householdCount),
        icon: 'people-connected',
      },
      { key: 'plots', label: t('plots'), value: n(s?.plotCount), icon: 'map-fill' },
    ];
  });

  private readonly groups = signal<readonly LookupItem[]>([]);
  private readonly seasons = signal<readonly LookupItem[]>([]);
  private requested = false;
  private readonly filterOptionsMap = computed<Record<string, readonly CoreComboboxOption[]>>(
    () => {
      const inactive = this.translate.instant('nongNghiep.chung.trangThai.inactive') as string;
      const options = (items: readonly LookupItem[]): CoreComboboxOption[] =>
        lookupComboOptions({ items, activeOnly: false, withCode: false, inactiveText: inactive });
      return {
        productionGroupId: options(this.groups()),
        seasonId: options(this.seasons()),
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

  protected readonly toolbarConfig: ToolbarConfig = {
    search: { placeholderKey: k('search.label') },
    filter: true,
  };

  protected readonly reload = (): void => {
    this.list.reload({ keepPage: true });
    this.summaryStore.reload();
  };

  constructor() {
    this.summaryStore.connect((q) => this.service.summary(q));
    // Dải tổng theo từ khoá và bộ lọc đang áp: đổi thì tải lại, giữ số cũ tới khi số mới về.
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

  protected setRange(e: { from: string | null; to: string | null }): void {
    this.filter.setRange(e.from, e.to);
  }

  protected date(iso: string): string {
    return dateText(iso);
  }

  private loadOptions(): void {
    if (this.requested) return;
    this.requested = true;
    const none = (): Observable<readonly LookupItem[]> => of([]);
    this.lookups
      .items('production-groups')
      .pipe(catchError(none))
      .subscribe((v) => this.groups.set(v));
    this.lookups
      .items('seasons')
      .pipe(catchError(none))
      .subscribe((v) => this.seasons.set(v));
  }
}
