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
} from '../../../../../shared/pipes/format/format-pipes';
import { ConfirmActionDialogComponent } from '../../../shared/components/confirm-action-dialog/confirm-action-dialog.component';
import { ListFilterPanelComponent } from '../../../shared/components/list-filter-panel/list-filter-panel.component';
import { nongNghiepPermission, nongNghiepRoute } from '../../../shared/models/nong-nghiep-resources';
import { dateText } from '../../../shared/models/date-text';
import { type StatusTag, STOCKTAKE_STATUS_TAGS } from '../../../shared/models/status-tags';
import { STOCKTAKE_SCREEN } from '../../models/stocktake-screen.model';
import { ConfirmActionStore } from '../../../shared/state/confirm-action.store';
import { type ListFilterDef, ListFilterState } from '../../../shared/state/list-filter.state';
import type { WarehouseChoice } from '../../../shared/stock/models/stock.model';
import { StockLookupService } from '../../../shared/stock/services/stock-lookup.service';
import { STOCKTAKE_ERROR, type Stocktake } from '../../models/stocktake.model';
import { StocktakesService } from '../../services/stocktakes.service';

const ACTION_ADD = 'add';
/** Cột danh sách: nông sản (spec màn 73) có Ngày tạo, Người phụ trách thay Người tạo. */
const buildColumns = (k: (p: string) => string, produce: boolean): readonly DataGridColumn[] => [
  { key: 'docNo', labelKey: k('column.docNo'), identifier: true, sortable: true, width: '13rem' },
  { key: 'name', labelKey: k('column.name'), sortable: true, grow: true, width: '16rem' },
  { key: 'warehouse', labelKey: k('column.warehouse'), sortable: true, width: '16rem' },
  { key: 'itemCount', labelKey: k('column.itemCount'), sortable: true, align: 'end' as const, width: '11rem' },
  ...(produce
    ? [
        { key: 'createdAt', labelKey: k('column.createdAt'), sortable: true, width: '12rem' },
        { key: 'owner', labelKey: k('column.owner'), width: '14rem' },
      ]
    : [{ key: 'createdBy', labelKey: k('column.createdBy'), width: '14rem' }]),
  { key: 'status', labelKey: k('column.status'), sortable: true, width: '12rem' },
];

const buildFilters = (k: (p: string) => string): readonly ListFilterDef[] => [
  { key: 'warehouseId', labelKey: k('filter.warehouse'), kind: 'multi' },
  { key: 'status', labelKey: k('filter.status'), kind: 'multi' },
];

/** Khoá `sortBy` của card (§2) theo khoá cột. */
const SORT_OF: Readonly<Record<string, string>> = {
  warehouse: 'warehouseName',
  itemCount: 'lineCount',
};

/**
 * Danh sách kiểm kê kho — `Design/Screens/64-…` mục 4 và khuôn CT1: Mã kiểm kê ghim trái là liên kết, không dải tổng, không Xuất.
 * Lọc Kho (chọn nhiều), Trạng thái; ô tìm theo mã (hay tên đợt). Nút chính "Lập đợt kiểm kê". Hành động `edit`, `delete` chỉ đợt
 * Đang kiểm kê; đợt Đã cân bằng không nút (`VTKK-AC-02.5`).
 */
@Component({
  selector: 'app-stocktake-list',
  imports: [
    ConfirmActionDialogComponent,
    ListFilterPanelComponent,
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
    DisplayTextPipe,
  ],
  hostDirectives: [CoreFill],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [ListStateStore, ConfirmActionStore],
  templateUrl: './stocktake-list.page.html',
})
export class StocktakeListPage implements AfterViewInit {
  private readonly service = inject(StocktakesService);
  protected readonly screen = inject(STOCKTAKE_SCREEN);
  protected readonly k = (path: string): string => `nongNghiep.${this.screen.i18n}.${path}`;
  private readonly lookup = inject(StockLookupService);
  private readonly store = inject<ListStateStore<Stocktake>>(ListStateStore);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly translate = inject(TranslateService);
  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  protected readonly confirm = inject(ConfirmActionStore);

  protected readonly columns = buildColumns(this.k, this.screen.itemKind === 'produce');
  protected readonly defaultSort = 'stocktakeAt';
  protected readonly filterPanelId = 'stocktake-filter';
  protected readonly route = nongNghiepRoute(this.screen.resource);

  protected readonly list = this.store.connect((q) => this.service.list(q), { rowKey: 'id' });
  protected readonly rowKey = (s: Stocktake): string => s.id;
  protected readonly sortDescending = computed(() =>
    this.list.sortBy() ? this.list.sortDescending() : true,
  );

  private readonly can = (action: 'create' | 'update' | 'delete'): boolean =>
    this.auth.coQuyen(nongNghiepPermission(this.screen.resource, action));
  protected readonly canCreate = computed(() => this.can('create'));
  protected readonly canUpdate = computed(() => this.can('update'));
  protected readonly canDelete = computed(() => this.can('delete'));

  private readonly warehouses = signal<readonly WarehouseChoice[]>([]);
  private warehousesRequested = false;
  private readonly filterOptionsMap = computed<Record<string, readonly CoreComboboxOption[]>>(
    () => {
      const t = (key: string): string => this.translate.instant(key) as string;
      return {
        warehouseId: this.warehouses().map((w) => ({ key: w.id, label: w.name, description: w.code })),
        status: [
          { key: 'IN_PROGRESS', label: t(this.statusTag('counting').labelKey) },
          { key: 'BALANCED', label: t(this.statusTag('balanced').labelKey) },
        ],
      };
    },
  );
  protected readonly filterOptions = this.filterOptionsMap;
  protected readonly filter = new ListFilterState(
    this.store,
    buildFilters(this.k),
    this.translate,
    this.k('search.label'),
    (key) => this.filterOptionsMap()[key] ?? [],
  );
  protected readonly chipsTemplateOn = computed(() => this.filter.removableChips().length > 0);

  private readonly tplRowActions =
    viewChild.required<TemplateRef<DataGridRowContext<Stocktake>>>('tplRowActions');
  protected readonly rowActions = computed(() =>
    this.canUpdate() || this.canDelete() ? this.tplRowActions() : null,
  );

  protected readonly toolbarConfig = computed<ToolbarConfig>(() => ({
    search: { placeholderKey: this.k('search.label') },
    filter: true,
    primary: { id: ACTION_ADD, labelKey: this.k('action.add'), hidden: !this.canCreate() },
  }));

  protected readonly reload = (): void => this.list.reload({ keepPage: true });

  constructor() {
    if (this.filter.filters.applied()['warehouseId']) this.loadWarehouses();
  }

  ngAfterViewInit(): void {
    focusKhiMoDanhSach(this.host, this.list.isDefaultQuery);
  }

  /** Tag trạng thái: tông chung, nhãn theo tài nguyên. */
  protected statusTag(status: 'counting' | 'balanced'): StatusTag {
    return { tone: STOCKTAKE_STATUS_TAGS[status].tone, labelKey: this.k(`status.${status}`) };
  }

  /** Ngày tạo đợt (không giờ). */
  protected date(iso: string | null): string {
    return dateText(iso?.slice(0, 10) ?? null);
  }

  protected sortChange(e: { sortBy: string | null; sortDescending: boolean }): void {
    this.list.setSort(e.sortBy === null ? null : (SORT_OF[e.sortBy] ?? e.sortBy), e.sortDescending);
  }

  protected openFilter(): void {
    this.filter.open();
    this.loadWarehouses();
  }

  private loadWarehouses(): void {
    if (this.warehousesRequested) return;
    this.warehousesRequested = true;
    this.lookup
      .warehouses()
      .pipe(catchError(() => of([] as readonly WarehouseChoice[])))
      .subscribe((w) => this.warehouses.set(w));
  }

  protected setFilter(e: { key: string; value: string | null }): void {
    this.filter.set(e.key, e.value);
  }

  protected onToolbar(e: ToolbarActionEvent): void {
    if (e.id === ACTION_ADD) {
      void this.router.navigate([this.route, 'new'], { queryParamsHandling: 'preserve' });
    }
  }

  protected openDelete(s: Stocktake): void {
    const t = (key: string): string =>
      this.translate.instant(key, { soPhieu: s.docNo, docNo: s.docNo }) as string;
    this.confirm.ask({
      severity: 'danger',
      title: t('nongNghiep.chung.chungTu.xoa.tieuDe'),
      message: t('nongNghiep.chung.chungTu.xoa.moTa'),
      confirmLabel: t('nongNghiep.chung.hanhDong.xoa'),
      run: () => this.service.delete(s.id),
      success: t('nongNghiep.chung.chungTu.toast.daXoa'),
      done: this.reload,
      blocked: {
        code: STOCKTAKE_ERROR.alreadyBalanced,
        message: t('nongNghiep.chung.chungTu.loi.daKhoa'),
      },
      notFoundCode: STOCKTAKE_ERROR.notFound,
    });
  }
}
