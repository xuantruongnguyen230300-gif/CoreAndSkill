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
import {
  CoreSegmented,
  type CoreSegmentedOption,
} from '../../../../../shared/components/segmented/public-api';
import { CoreTag } from '../../../../../shared/components/tag/public-api';
import type {
  ToolbarActionEvent,
  ToolbarConfig,
} from '../../../../../shared/components/toolbar/public-api';
import { CoreTooltip } from '../../../../../shared/components/tooltip/public-api';
import {
  DisplayNumberPipe,
  DisplayTextPipe,
} from '../../../../../shared/pipes/format/format-pipes';
import { HarvestsService } from '../../../harvests/services/harvests.service';
import { ProcurementPlansService } from '../../../procurement-plans/services/procurement-plans.service';
import { ConfirmActionDialogComponent } from '../../../shared/components/confirm-action-dialog/confirm-action-dialog.component';
import { ListFilterPanelComponent } from '../../../shared/components/list-filter-panel/list-filter-panel.component';
import { dateText } from '../../../shared/models/date-text';
import type { LookupItem } from '../../../shared/models/lookup.model';
import {
  nongNghiepPermission,
  nongNghiepRoute,
} from '../../../shared/models/nong-nghiep-resources';
import { PURCHASE_ORDER_STATUS_TAGS } from '../../../shared/models/status-tags';
import { LookupOptionsService } from '../../../shared/services/lookup-options.service';
import { ConfirmActionStore } from '../../../shared/state/confirm-action.store';
import { ExportStore } from '../../../shared/state/export.store';
import { HouseholdScopeStore } from '../../../shared/state/household-scope.store';
import { scopeChips } from '../../../shared/state/list-chrome';
import { type ListFilterDef, ListFilterState } from '../../../shared/state/list-filter.state';
import { ListSummaryStore } from '../../../shared/state/list-summary.store';
import { lookupComboOptions } from '../../../shared/state/lookup-combo';
import {
  DEFAULT_PURCHASE_KIND,
  PURCHASE_KINDS,
  type PurchaseKind,
  type PurchaseOrder,
  type PurchaseOrderCounts,
  purchaseKindOf,
} from '../../models/purchase-order.model';
import { PurchaseOrdersService } from '../../services/purchase-orders.service';
import { PurchaseOrderActions } from '../../state/purchase-order-actions';
import { purchaseOrderColumns } from '../../state/purchase-order-columns';

const ACTION_ADD = 'add';
const ACTION_EXPORT = 'export';
const RESOURCE = 'purchase-orders';
const ROUTE = nongNghiepRoute(RESOURCE);
const k = (path: string): string => `nongNghiep.purchaseOrders.${path}`;

const FILTERS: readonly ListFilterDef[] = [
  { key: 'seasonId', labelKey: k('filter.season') },
  { key: 'procurementPlanId', labelKey: k('filter.plan') },
  { key: 'procurementPeriodId', labelKey: k('filter.batch') },
  { key: 'harvestRound', labelKey: k('filter.harvestRound') },
  { key: 'status', labelKey: k('filter.status'), kind: 'multi' },
  {
    key: 'purchaseDate',
    labelKey: k('filter.purchaseDate'),
    kind: 'dateRange',
    rangeKeys: ['purchaseFrom', 'purchaseTo'],
  },
  {
    key: 'completedDate',
    labelKey: k('filter.completedDate'),
    kind: 'dateRange',
    rangeKeys: ['completedFrom', 'completedTo'],
  },
];
/** Bộ lọc chỉ có ở chế độ *theo kế hoạch* (bỏ khi đổi sang *khác* — P1) và bộ lọc không vẽ với tài khoản nông hộ. */
const PLAN_ONLY = ['procurementPlanId', 'procurementPeriodId'];
const SCOPED_HIDDEN = ['status'];

/**
 * Danh sách phiếu thu mua — `Design/Screens/68-…`; khuôn C1 cộng dải chế độ xem `Segmented` KÈM SỐ ĐẾM (ngoại lệ 1 của spec màn 66):
 * *Thu mua theo kế hoạch (n)* và *Thu mua khác (n)* (số do máy chủ tính theo bộ lọc và ô tìm hiện tại), hai bộ cột; chế độ nằm trên
 * URL `mode=plan|other`, đổi chế độ về trang 1, giữ từ khoá và bộ lọc chung, bỏ bộ lọc Kế hoạch, Đợt. Số phiếu là liên kết tới trang
 * xem; cột hành động `edit`, `delete` CHỈ phiếu Lưu nháp. Tài khoản nông hộ: chip "Chỉ dữ liệu của nông hộ tôi", chỉ phiếu Hoàn thành,
 * không cột và ô lọc Nông hộ, Trạng thái, không Thêm, không cột hành động. Xuất khi có quyền Xuất.
 */
@Component({
  selector: 'app-purchase-order-list',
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
    CoreSegmented,
    CoreTag,
    CoreTooltip,
    DisplayNumberPipe,
    DisplayTextPipe,
  ],
  hostDirectives: [CoreFill],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [ListStateStore, ListSummaryStore, ConfirmActionStore, ExportStore],
  templateUrl: './purchase-order-list.page.html',
  styleUrl: './purchase-order-list.page.scss',
})
export class PurchaseOrderListPage implements AfterViewInit {
  private readonly service = inject(PurchaseOrdersService);
  private readonly store = inject<ListStateStore<PurchaseOrder>>(ListStateStore);
  private readonly countsStore = inject<ListSummaryStore<PurchaseOrderCounts>>(ListSummaryStore);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly translate = inject(TranslateService);
  private readonly lookups = inject(LookupOptionsService);
  private readonly plans = inject(ProcurementPlansService);
  private readonly harvests = inject(HarvestsService);
  private readonly scope = inject(HouseholdScopeStore);
  private readonly actions = inject(PurchaseOrderActions);
  private readonly exporter = inject(ExportStore);
  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  protected readonly confirm = inject(ConfirmActionStore);

  protected readonly filterPanelId = 'purchase-order-filter';
  protected readonly route = ROUTE;
  protected readonly tags = PURCHASE_ORDER_STATUS_TAGS;
  protected readonly defaultSort = 'purchaseDate';

  protected readonly list = this.store.connect((q) => this.service.list(q), { rowKey: 'id' });
  protected readonly rowKey = (o: PurchaseOrder): string => o.id;
  protected readonly sortDescending = computed(() =>
    this.list.sortBy() ? this.list.sortDescending() : true,
  );

  // ---- phạm vi, quyền, chế độ ----
  protected readonly scoped = this.scope.scoped;
  private readonly can = (action: 'create' | 'update' | 'delete' | 'export'): boolean =>
    this.auth.coQuyen(nongNghiepPermission(RESOURCE, action)) &&
    (action === 'export' || !this.scoped());
  protected readonly canCreate = computed(() => this.can('create'));
  private readonly canUpdate = computed(() => this.can('update'));
  private readonly canDelete = computed(() => this.can('delete'));
  private readonly canExport = computed(() => this.can('export'));
  protected readonly mode = computed<PurchaseKind>(() =>
    purchaseKindOf(this.list.query().filters['mode']),
  );
  private readonly counts = this.countsStore.value;
  protected readonly modeOptions = computed<CoreSegmentedOption<PurchaseKind>[]>(() => {
    const c = this.counts();
    return PURCHASE_KINDS.map((m) => ({
      value: m,
      label: this.translate.instant(k(`mode.${m}`), { count: c === null ? '-' : c[m] }) as string,
    }));
  });

  /** Hai bộ cột theo chế độ (spec màn 68). */
  protected readonly columns = computed<readonly DataGridColumn[]>(() =>
    purchaseOrderColumns(this.mode(), this.scoped()),
  );

  // ---- bộ lọc ----
  private readonly seasons = signal<readonly LookupItem[]>([]);
  private readonly planItems = signal<readonly LookupItem[]>([]);
  private readonly periodItems = signal<readonly { id: string; name: string }[]>([]);
  private readonly rounds = signal<readonly { no: number; name: string }[]>([]);
  private optionsRequested = false;
  private readonly filterOptionsMap = computed<Record<string, readonly CoreComboboxOption[]>>(
    () => {
      const t = (key: string): string => this.translate.instant(key) as string;
      const inactiveText = t('nongNghiep.chung.trangThai.inactive');
      return {
        seasonId: lookupComboOptions({
          items: this.seasons(),
          activeOnly: false,
          withCode: false,
          inactiveText,
        }),
        procurementPlanId: lookupComboOptions({
          items: this.planItems(),
          activeOnly: false,
          withCode: false,
          inactiveText,
        }),
        procurementPeriodId: this.periodItems().map((p) => ({ key: p.id, label: p.name })),
        harvestRound: this.rounds().map((r) => ({ key: String(r.no), label: r.name })),
        status: [
          { key: 'DRAFT', label: t(PURCHASE_ORDER_STATUS_TAGS.draft.labelKey) },
          { key: 'COMPLETED', label: t(PURCHASE_ORDER_STATUS_TAGS.completed.labelKey) },
        ],
      };
    },
  );
  protected readonly filterOptions = this.filterOptionsMap;
  /** Danh sách bộ lọc theo chế độ và phạm vi: *khác* bỏ Kế hoạch, Đợt; tài khoản nông hộ bỏ Trạng thái (luôn Hoàn thành). */
  private readonly filterDefs = (): readonly ListFilterDef[] =>
    FILTERS.filter(
      (f) =>
        !(this.scope.scoped() && SCOPED_HIDDEN.includes(f.key)) &&
        !(this.mode() === 'other' && PLAN_ONLY.includes(f.key)),
    );
  protected readonly filter = new ListFilterState(
    this.store,
    FILTERS.filter((f) => !(this.scope.scoped() && SCOPED_HIDDEN.includes(f.key))),
    this.translate,
    k('search.label'),
    (key) => this.filterOptionsMap()[key] ?? [],
  );
  /** Bộ lọc nhìn thấy ở chế độ hiện tại — panel chỉ vẽ ô còn áp dụng. */
  protected readonly visibleDefs = computed(() => {
    const keep = new Set(this.filterDefs().map((f) => f.key));
    return this.filter.defs.filter((d) => keep.has(d.key));
  });
  protected readonly lockedChips = computed(() => scopeChips(this.scoped(), this.translate));
  protected readonly chipsTemplateOn = computed(
    () => this.filter.removableChips().length > 0 || this.lockedChips().length > 0,
  );

  private readonly tplRowActions =
    viewChild.required<TemplateRef<DataGridRowContext<PurchaseOrder>>>('tplRowActions');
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

  /** Tải lại danh sách và số đếm — sau Xoá số của cả hai nút đổi theo. */
  protected readonly reload = (): void => {
    this.list.reload({ keepPage: true });
    this.countsStore.reload();
  };

  constructor() {
    this.countsStore.connect((q) => this.service.counts(q));
    // Số đếm theo từ khoá và bộ lọc đang áp, KHÔNG theo chế độ (card §3): đổi thì tải lại, giữ số cũ tới khi số mới về.
    effect(() => {
      const q = this.list.query();
      const filters: Record<string, string> = { ...q.filters };
      delete filters['mode'];
      untracked(() => this.countsStore.load({ searchText: q.searchText, filters }));
    });
    const applied = this.filter.filters.applied();
    if (applied['seasonId'] || applied['procurementPlanId'] || applied['harvestRound']) {
      this.loadOptions();
    }
  }

  ngAfterViewInit(): void {
    focusKhiMoDanhSach(this.host, this.list.isDefaultQuery);
  }

  /** Đổi chế độ: về trang 1, giữ từ khoá và bộ lọc chung, BỎ bộ lọc chỉ có ở chế độ kia (Kế hoạch, Đợt) và cột sắp xếp. */
  protected setMode(mode: PurchaseKind): void {
    if (mode === this.mode()) return;
    const filters: Record<string, string> = { ...this.list.query().filters };
    if (mode === 'other') for (const key of PLAN_ONLY) delete filters[key];
    this.store.applyQuery({
      filters: { ...filters, mode: mode === DEFAULT_PURCHASE_KIND ? '' : mode },
      sort: { sortBy: null, sortDescending: false },
    });
  }

  protected openFilter(): void {
    this.filter.open();
    this.loadOptions();
  }

  /** Đợt phụ thuộc Kế hoạch (C5): đổi kế hoạch thì ô Đợt về trống và nạp đợt của kế hoạch đó. */
  protected setFilter(e: { key: string; value: string | null }): void {
    this.filter.set(e.key, e.value);
    if (e.key === 'procurementPlanId') {
      this.filter.set('procurementPeriodId', null);
      this.loadPeriods(e.value);
    }
  }

  protected setRange(e: { key: string; from: string | null; to: string | null }): void {
    this.filter.setRange(e.from, e.to, e.key);
  }

  /** "Xoá tìm kiếm và bộ lọc": giữ chế độ xem (không phải điều kiện lọc). */
  protected clearAll(): void {
    const mode = this.list.query().filters['mode'];
    this.store.applyQuery({ searchText: '', filters: mode ? { mode } : {} });
  }

  protected onToolbar(e: ToolbarActionEvent): void {
    if (e.id === ACTION_ADD) this.openAdd();
    else if (e.id === ACTION_EXPORT) {
      const q = this.list.query();
      const { mode, ...filters } = q.filters;
      this.exporter.run(
        RESOURCE,
        {
          searchText: q.searchText,
          sortBy: q.sortBy,
          sortDescending: q.sortDescending,
          filters: { ...filters, kind: purchaseKindOf(mode) === 'plan' ? 'PLANNED' : 'OTHER' },
        },
        this.list.totalCount(),
        k('export.success'),
      );
    }
  }

  /** Thêm: form mở với hình thức chọn sẵn theo chế độ đang xem (`?mode=`). */
  protected openAdd(): void {
    void this.router.navigate([ROUTE, 'new'], { queryParams: { mode: this.mode() } });
  }

  protected date(iso: string | null): string {
    return dateText(iso);
  }

  // ---- hành động theo trạng thái: CHỈ phiếu Lưu nháp (spec màn 68, *Phân quyền theo nút*) ----
  protected canEditRow(o: PurchaseOrder): boolean {
    return this.canUpdate() && o.status === 'draft';
  }

  protected canDeleteRow(o: PurchaseOrder): boolean {
    return this.canDelete() && o.status === 'draft';
  }

  protected startEdit(o: PurchaseOrder): void {
    void this.router.navigate([ROUTE, o.id, 'edit'], { queryParamsHandling: 'preserve' });
  }

  protected startDelete(o: PurchaseOrder): void {
    this.confirm.ask(this.actions.remove(o, this.reload));
  }

  private loadOptions(): void {
    if (this.optionsRequested) return;
    this.optionsRequested = true;
    const empty = [] as readonly LookupItem[];
    this.lookups
      .items('seasons')
      .pipe(catchError(() => of(empty)))
      .subscribe((items) => this.seasons.set(items));
    if (!this.scoped()) {
      this.lookups
        .items('procurement-plans')
        .pipe(catchError(() => of(empty)))
        .subscribe((items) => this.planItems.set(items));
    }
    // Lần thu hoạch: các số đã có ở danh sách thu hoạch (mỗi số một mục).
    this.harvests
      .list({ page: 1, pageSize: 100, sortBy: 'roundNo', sortDescending: false })
      .pipe(catchError(() => of(null)))
      .subscribe((page) => {
        const seen = new Map<number, string>();
        for (const h of page?.items ?? []) {
          if (h.roundNo !== null && !seen.has(h.roundNo))
            seen.set(h.roundNo, h.roundName ?? String(h.roundNo));
        }
        this.rounds.set([...seen].map(([no, name]) => ({ no, name })));
      });
    this.loadPeriods(this.filter.filters.draft()['procurementPlanId'] || null);
  }

  private loadPeriods(planId: string | null): void {
    if (planId === null) {
      this.periodItems.set([]);
      return;
    }
    this.plans
      .get(planId)
      .pipe(catchError(() => of(null)))
      .subscribe((p) =>
        this.periodItems.set((p?.periods ?? []).map((x) => ({ id: x.id, name: x.name }))),
      );
  }
}
