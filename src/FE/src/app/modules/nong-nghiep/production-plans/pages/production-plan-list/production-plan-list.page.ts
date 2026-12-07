import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  effect,
  inject,
  untracked,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';

import { ListStateStore } from '../../../../../core/list/list-state.store';
import { CoreButton } from '../../../../../shared/components/button/public-api';
import {
  CoreDataGrid,
  CoreDataGridCell,
  type DataGridColumn,
} from '../../../../../shared/components/data-grid/public-api';
import { CoreEmptyState } from '../../../../../shared/components/empty-state/public-api';
import { CoreFilter, CoreFilterChips } from '../../../../../shared/components/filter/public-api';
import { CoreIcon } from '../../../../../shared/components/icon/public-api';
import { CoreFill } from '../../../../../shared/components/layout/public-api';
import { CoreChipKhoa } from '../../../../../shared/components/list-view/chip-khoa.component';
import { focusKhiMoDanhSach } from '../../../../../shared/components/list-view/list-view-focus';
import { CorePageHeader } from '../../../../../shared/components/page-header/public-api';
import type { ToolbarConfig } from '../../../../../shared/components/toolbar/public-api';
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
import { nongNghiepRoute } from '../../../shared/models/nong-nghiep-resources';
import { HouseholdScopeStore } from '../../../shared/state/household-scope.store';
import { scopeChips } from '../../../shared/state/list-chrome';
import { ListFilterState } from '../../../shared/state/list-filter.state';
import { ListSummaryStore } from '../../../shared/state/list-summary.store';
import { summaryNumber, yieldSummaryItem } from '../../../shared/state/summary-text';
import type { ProductionPlan, ProductionPlanSummary } from '../../models/production-plan.model';
import { ProductionPlansService } from '../../services/production-plans.service';

const ROUTE = nongNghiepRoute('production-plans');
const k = (path: string): string => `nongNghiep.productionPlans.${path}`;

/** Tám cột, không cột hành động (spec màn 56, *Kế hoạch sản xuất*); sắp xếp được: Tên kế hoạch, Ngày bắt đầu — khoá cột = tên `sortBy` của card §1. */
const COLUMNS: readonly DataGridColumn[] = [
  {
    key: 'name',
    labelKey: k('column.name'),
    identifier: true,
    sortable: true,
    grow: true,
    width: '16rem',
  },
  { key: 'season', labelKey: k('column.season'), width: '14rem' },
  { key: 'process', labelKey: k('column.process'), width: '14rem' },
  { key: 'startDate', labelKey: k('column.startDate'), sortable: true, width: '10rem' },
  { key: 'expectedEnd', labelKey: k('column.expectedEnd'), width: '11rem' },
  { key: 'householdCount', labelKey: k('column.householdCount'), align: 'end', width: '9rem' },
  { key: 'plotCount', labelKey: k('column.plotCount'), align: 'end', width: '8rem' },
  { key: 'area', labelKey: k('column.area'), align: 'end', width: '9rem' },
];

const FILTERS = [{ key: 'period', labelKey: k('filter.period'), kind: 'dateRange' }] as const;

/**
 * Danh sách kế hoạch sản xuất — `Design/Screens/56-nong-nghiep-ke-hoach-san-xuat-chi-phi.md`, mục *Kế hoạch sản xuất*. Màn CHỈ ĐỌC:
 * không Thêm mới (`KHSX-AC-01.6`), không cột hành động, không Nhập, Xuất; lối vào chi tiết là liên kết ở ô tên sang TRANG chi tiết.
 * Dải tổng ngoài phía trên (C2), lọc Thời gian theo khoảng ngày (C4), sắp xếp mặc định Ngày bắt đầu giảm dần. Kế hoạch là bản ghi
 * cấp nhóm — chip chỉ đọc chỉ hiện khi tài khoản liên kết nông hộ vẫn được cấp quyền Xem (hiếm: `KHSX-BR-05`).
 */
@Component({
  selector: 'app-production-plan-list',
  imports: [
    ListFilterPanelComponent,
    RouterLink,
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
    DisplayNumberPipe,
    DisplayUnitPipe,
  ],
  hostDirectives: [CoreFill],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [ListStateStore, ListSummaryStore],
  templateUrl: './production-plan-list.page.html',
  styleUrl: './production-plan-list.page.scss',
})
export class ProductionPlanListPage implements AfterViewInit {
  private readonly service = inject(ProductionPlansService);
  private readonly store = inject<ListStateStore<ProductionPlan>>(ListStateStore);
  private readonly summaryStore = inject<ListSummaryStore<ProductionPlanSummary>>(ListSummaryStore);
  private readonly translate = inject(TranslateService);
  private readonly scope = inject(HouseholdScopeStore);
  private readonly fmt = inject(FORMAT_DEFAULTS);
  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  protected readonly columns = COLUMNS;
  protected readonly defaultSort = 'startDate';
  protected readonly filterPanelId = 'production-plan-filter';
  protected readonly route = ROUTE;

  protected readonly list = this.store.connect((q) => this.service.list(q), { rowKey: 'id' });
  protected readonly rowKey = (p: ProductionPlan): string => p.id;
  /** Chưa chọn cột sắp xếp thì danh sách đi theo Ngày bắt đầu GIẢM dần — lưới cũng hiện đúng chiều đó. */
  protected readonly sortDescending = computed(() =>
    this.list.sortBy() ? this.list.sortDescending() : true,
  );

  protected readonly summaryState = this.summaryStore.state;
  protected readonly summaryItems = computed<readonly SummaryItem[]>(() => {
    const s = this.summaryStore.value();
    const t = (key: string): string => this.translate.instant(k(`stat.${key}`)) as string;
    const n = (v: number | undefined): string =>
      v === undefined ? '-' : summaryNumber(this.fmt, v);
    return [
      { key: 'plans', label: t('plans'), value: n(s?.planCount), icon: 'list' },
      {
        key: 'households',
        label: t('households'),
        value: n(s?.householdCount),
        icon: 'people-connected',
      },
      { key: 'plots', label: t('plots'), value: n(s?.plotCount), icon: 'map-fill' },
      yieldSummaryItem(this.fmt, this.translate, t('expectedYield'), s),
    ];
  });

  protected readonly filter = new ListFilterState(
    this.store,
    FILTERS,
    this.translate,
    k('search.label'),
    () => [],
  );
  protected readonly lockedChips = computed(() => scopeChips(this.scope.scoped(), this.translate));
  protected readonly chipsTemplateOn = computed(
    () => this.filter.removableChips().length > 0 || this.lockedChips().length > 0,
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
  }

  ngAfterViewInit(): void {
    focusKhiMoDanhSach(this.host, this.list.isDefaultQuery);
  }

  protected setRange(e: { from: string | null; to: string | null }): void {
    this.filter.setRange(e.from, e.to);
  }

  protected date(iso: string): string {
    return dateText(iso);
  }
}
