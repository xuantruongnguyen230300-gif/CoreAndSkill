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
import { addressText } from '../../../shared/models/address.model';
import { nongNghiepPermission, nongNghiepRoute } from '../../../shared/models/nong-nghiep-resources';
import { ConfirmActionStore } from '../../../shared/state/confirm-action.store';
import { ListFilterState } from '../../../shared/state/list-filter.state';
import { activeOptions } from '../../../shared/state/list-chrome';
import { WarehouseViewDialogComponent } from '../../components/warehouse-view-dialog/warehouse-view-dialog.component';
import {
  WAREHOUSE_ERROR,
  WAREHOUSE_STATUS_TAGS,
  WAREHOUSE_TYPE_TAGS,
  type UserChoice,
  type Warehouse,
} from '../../models/warehouse.model';
import { WAREHOUSE_SCREEN } from '../../models/warehouse-screen.model';
import { WarehousesService } from '../../services/warehouses.service';
import { StockLookupService } from '../../../shared/stock/services/stock-lookup.service';

const ACTION_ADD = 'add';
/** Cột danh sách (spec màn 62, *Quản lý kho — danh sách*; màn 70 thêm *Cấp kho* khi bật kho nhóm); sắp xếp được: Mã kho, Tên kho, Người phụ trách, Trạng thái. */
const buildColumns = (k: (p: string) => string, withLevel: boolean): readonly DataGridColumn[] => [
  { key: 'code', labelKey: k('column.code'), identifier: true, sortable: true, width: '10rem' },
  { key: 'name', labelKey: k('column.name'), sortable: true, grow: true, width: '16rem' },
  { key: 'type', labelKey: k('column.type'), width: '10rem' },
  ...(withLevel ? [{ key: 'level', labelKey: k('column.level'), width: '12rem' }] : []),
  { key: 'address', labelKey: k('column.address'), width: '18rem' },
  { key: 'manager', labelKey: k('column.manager'), sortable: true, width: '14rem' },
  { key: 'area', labelKey: k('column.area'), align: 'end' as const, width: '10rem' },
  { key: 'capacity', labelKey: k('column.capacity'), align: 'end' as const, width: '10rem' },
  { key: 'status', labelKey: k('column.status'), sortable: true, width: '11rem' },
];

const buildFilters = (k: (p: string) => string) =>
  [
    { key: 'isActive', labelKey: 'nongNghiep.chung.trangThai.nhan' },
    { key: 'responsibleUserId', labelKey: k('filter.manager') },
  ] as const;

/**
 * Quản lý kho nguyên vật liệu, danh sách — `Design/Screens/62-…`; theo khuôn danh mục K1–K15 của spec 44 (có cột Mã kho ghim trái, ba
 * nút `show` · `edit` · `delete`, hộp xem chỉ đọc, xoá có hộp "đang được dùng"). Không Nhập, không Xuất. Sắp xếp mặc định Mã tăng
 * dần. Kho đã có tồn (`hasStock`) không vẽ nút xoá. Thiếu quyền Thêm thì không nút "Thêm mới".
 */
@Component({
  selector: 'app-warehouse-list',
  imports: [
    ConfirmActionDialogComponent,
    ListFilterPanelComponent,
    WarehouseViewDialogComponent,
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
  templateUrl: './warehouse-list.page.html',
})
export class WarehouseListPage implements AfterViewInit {
  private readonly service = inject(WarehousesService);
  private readonly lookup = inject(StockLookupService);
  protected readonly screen = inject(WAREHOUSE_SCREEN);
  protected readonly k = (path: string): string => `nongNghiep.${this.screen.i18n}.${path}`;
  protected readonly produce = this.screen.itemKind === 'produce';
  /** Công tắc "Sử dụng kho nhóm sản xuất" (kho nông sản): có thì danh sách có cột Cấp kho. */
  protected readonly useGroup = signal(false);
  private readonly store = inject<ListStateStore<Warehouse>>(ListStateStore);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly translate = inject(TranslateService);
  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  protected readonly confirm = inject(ConfirmActionStore);

  protected readonly columns = computed(() => buildColumns(this.k, this.produce && this.useGroup()));
  protected readonly defaultSort = 'code';
  protected readonly filterPanelId = 'warehouse-filter';
  protected readonly route = nongNghiepRoute(this.screen.resource);
  protected readonly typeTags = WAREHOUSE_TYPE_TAGS;
  protected readonly statusTags = WAREHOUSE_STATUS_TAGS;

  protected readonly list = this.store.connect((q) => this.service.list(q), { rowKey: 'id' });
  protected readonly rowKey = (w: Warehouse): string => w.id;

  private readonly can = (action: 'create' | 'update' | 'delete'): boolean =>
    this.auth.coQuyen(nongNghiepPermission(this.screen.resource, action));
  protected readonly canCreate = computed(() => this.can('create'));
  protected readonly canUpdate = computed(() => this.can('update'));
  protected readonly canDelete = computed(() => this.can('delete'));

  protected readonly viewing = signal<Warehouse | null>(null);

  // ---- bộ lọc ----
  private readonly managers = signal<readonly UserChoice[]>([]);
  private managersRequested = false;
  private readonly filterOptionsMap = computed<Record<string, readonly CoreComboboxOption[]>>(
    () => ({
      isActive: activeOptions(this.translate),
      responsibleUserId: this.managers().map((u) => ({
        key: u.id,
        label: u.fullName ? `${u.userName} — ${u.fullName}` : u.userName,
      })),
    }),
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
    viewChild.required<TemplateRef<DataGridRowContext<Warehouse>>>('tplRowActions');
  protected readonly rowActions = computed(() => this.tplRowActions());

  protected readonly toolbarConfig = computed<ToolbarConfig>(() => ({
    search: { placeholderKey: this.k('search.label') },
    filter: true,
    primary: { id: ACTION_ADD, labelKey: this.k('action.add'), hidden: !this.canCreate() },
  }));

  protected readonly reload = (): void => this.list.reload({ keepPage: true });

  constructor() {
    if (this.filter.filters.applied()['responsibleUserId']) this.loadManagers();
    if (this.produce) {
      this.lookup
        .config('produce')
        .pipe(catchError(() => of(null)))
        .subscribe((c) => this.useGroup.set(c?.useGroupWarehouse === true));
    }
  }

  ngAfterViewInit(): void {
    focusKhiMoDanhSach(this.host, this.list.isDefaultQuery);
  }

  protected openFilter(): void {
    this.filter.open();
    this.loadManagers();
  }

  private loadManagers(): void {
    if (this.managersRequested) return;
    this.managersRequested = true;
    this.service
      .users('')
      .pipe(catchError(() => of([] as readonly UserChoice[])))
      .subscribe((items) => this.managers.set(items));
  }

  protected setFilter(e: { key: string; value: string | null }): void {
    this.filter.set(e.key, e.value);
  }

  protected onToolbar(e: ToolbarActionEvent): void {
    if (e.id === ACTION_ADD) {
      void this.router.navigate([this.route, 'new'], { queryParamsHandling: 'preserve' });
    }
  }

  protected address(w: Warehouse): string {
    return w.address ? addressText(w.address) : '';
  }

  protected openEdit(w: Warehouse): void {
    this.viewing.set(null);
    void this.router.navigate([this.route, w.id, 'edit'], { queryParamsHandling: 'preserve' });
  }

  /** Xoá: hộp xác nhận `danger`; kho đã có tồn hay chứng từ thì hộp "đang được dùng" (VTKH-AC-02.6, KHO-BR-12). */
  protected openDelete(w: Warehouse): void {
    const t = (key: string, params?: object): string =>
      this.translate.instant(key, params) as string;
    this.confirm.ask({
      severity: 'danger',
      title: t(this.k('delete.title'), { name: w.name }),
      message: t(this.k('delete.message'), { name: w.name }),
      confirmLabel: t('nongNghiep.chung.hanhDong.xoa'),
      run: () => this.service.delete(w.id),
      success: t(this.k('toast.deleted'), { name: w.name }),
      done: this.reload,
      inUse: {
        code: WAREHOUSE_ERROR.inUse,
        title: t(this.k('inUse.title')),
        message: (name) => t(this.k('inUse.message'), { name: name ?? w.name }),
        places: [
          { param: 'DocumentLineCount', key: this.k('inUse.byDocuments') },
          { param: 'BalanceCount', key: this.k('inUse.byStock') },
        ],
        hint: t(this.k('inUse.hint')),
      },
      notFoundCode: WAREHOUSE_ERROR.notFound,
    });
  }
}
