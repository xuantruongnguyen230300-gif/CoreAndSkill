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
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { catchError, filter, map, of, startWith } from 'rxjs';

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
import { dateText } from '../../../shared/models/date-text';
import { nongNghiepPermission, nongNghiepRoute } from '../../../shared/models/nong-nghiep-resources';
import { type StatusTag, OPENING_STOCK_STATUS_TAGS } from '../../../shared/models/status-tags';
import { STOCK_DOC_SCREEN } from '../../../shared/stock/models/stock-doc-screen.model';
import { ConfirmActionStore } from '../../../shared/state/confirm-action.store';
import { type ListFilterDef, ListFilterState } from '../../../shared/state/list-filter.state';
import { WarehousesService } from '../../../material-warehouses/services/warehouses.service';
import type { UserChoice } from '../../../material-warehouses/models/warehouse.model';
import { CarryForwardDialogComponent } from '../../components/carry-forward-dialog/carry-forward-dialog.component';
import { OPENING_ERROR, type OpeningStock } from '../../models/opening-stock.model';
import { OpeningStocksService } from '../../services/opening-stocks.service';
import { CarryForwardStore } from '../../state/carry-forward.store';

const ACTION_ADD = 'add';
const LINK_CARRY = 'carry-forward';

/** Cột và bộ lọc của danh sách: `produce` (spec màn 73) chỉ Kho, Năm tài chính, Trạng thái; vật tư có thêm Loại nghiệp vụ, Kỳ chốt, Số vật tư, Người phụ trách (màn 63). */
const buildColumns = (k: (p: string) => string, produce: boolean): readonly DataGridColumn[] => [
  {
    key: 'warehouse',
    labelKey: k('column.warehouse'),
    identifier: true,
    sortable: true,
    grow: true,
    width: '18rem',
  },
  { key: 'fiscalYear', labelKey: k('column.fiscalYear'), sortable: true, width: '10rem' },
  ...(produce
    ? []
    : [
        { key: 'origin', labelKey: k('column.origin'), width: '16rem' },
        { key: 'closedAt', labelKey: k('column.closedAt'), width: '11rem' },
        { key: 'lineCount', labelKey: k('column.lineCount'), sortable: true, align: 'end' as const, width: '9rem' },
        { key: 'manager', labelKey: k('column.manager'), width: '14rem' },
      ]),
  { key: 'status', labelKey: k('column.status'), sortable: true, width: '12rem' },
];

const buildFilters = (k: (p: string) => string, produce: boolean): readonly ListFilterDef[] => [
  { key: 'fiscalYear', labelKey: k('filter.fiscalYear') },
  ...(produce ? [] : [{ key: 'origin', labelKey: k('filter.origin'), kind: 'multi' as const }]),
  { key: 'status', labelKey: k('filter.status'), kind: 'multi' },
  ...(produce ? [] : [{ key: 'responsibleUserId', labelKey: k('filter.manager') }]),
];

/**
 * Danh sách tồn kho vật tư đầu kỳ — `Design/Screens/63-…`; khuôn C1 và CT1: số liệu là liên kết ở ô Kho, không dải tổng, không Nhập,
 * Xuất. Sắp xếp mặc định Năm tài chính GIẢM dần. Cột hành động `edit`, `delete` chỉ bản Chưa chốt sổ của loại Khai báo lần đầu. Liên
 * kết phụ "Kết chuyển kho…" (tuyến con `carry-forward`, quyền Kết chuyển) mở hộp trên danh sách; đóng hộp thì về tuyến danh sách.
 */
@Component({
  selector: 'app-opening-stock-list',
  imports: [
    CarryForwardDialogComponent,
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
  providers: [ListStateStore, ConfirmActionStore, CarryForwardStore, WarehousesService],
  templateUrl: './opening-stock-list.page.html',
})
export class OpeningStockListPage implements AfterViewInit {
  private readonly service = inject(OpeningStocksService);
  private readonly warehouses = inject(WarehousesService);
  private readonly store = inject<ListStateStore<OpeningStock>>(ListStateStore);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly translate = inject(TranslateService);
  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  protected readonly confirm = inject(ConfirmActionStore);
  protected readonly carry = inject(CarryForwardStore);

  protected readonly screen = inject(STOCK_DOC_SCREEN);
  protected readonly produce = this.screen.itemKind === 'produce';
  protected readonly k = (path: string): string => `nongNghiep.${this.screen.i18n}.${path}`;
  protected readonly route = nongNghiepRoute(this.screen.resource);
  protected readonly columns = buildColumns(this.k, this.produce);
  protected readonly defaultSort = 'fiscalYear';
  protected readonly filterPanelId = 'opening-stock-filter';

  protected readonly list = this.store.connect((q) => this.service.list(q), { rowKey: 'id' });
  protected readonly rowKey = (o: OpeningStock): string => o.id;
  /** Chưa chọn cột sắp xếp thì danh sách đi theo Năm tài chính GIẢM dần. */
  protected readonly sortDescending = computed(() =>
    this.list.sortBy() ? this.list.sortDescending() : true,
  );

  private readonly can = (
    action: 'create' | 'update' | 'delete' | 'carry-forward',
  ): boolean => this.auth.coQuyen(nongNghiepPermission(this.screen.resource, action));
  protected readonly canCreate = computed(() => this.can('create'));
  protected readonly canUpdate = computed(() => this.can('update'));
  protected readonly canDelete = computed(() => this.can('delete'));
  protected readonly canCarry = computed(() => this.can('carry-forward'));

  // ---- bộ lọc ----
  private readonly managers = signal<readonly UserChoice[]>([]);
  private managersRequested = false;
  private readonly years = Array.from({ length: 5 }, (_, i) => String(new Date().getFullYear() - 3 + i));
  private readonly filterOptionsMap = computed<Record<string, readonly CoreComboboxOption[]>>(
    () => {
      const t = (key: string): string => this.translate.instant(key) as string;
      return {
        fiscalYear: this.years.map((y) => ({ key: y, label: y })),
        origin: [
          { key: 'INITIAL', label: t(this.k('origin.initial')) },
          { key: 'CARRY_FORWARD', label: t(this.k('origin.carryForward')) },
        ],
        status: [
          { key: 'DRAFT', label: t(this.statusTag('draft').labelKey) },
          { key: 'CLOSED', label: t(this.statusTag('closed').labelKey) },
        ],
        responsibleUserId: this.managers().map((u) => ({
          key: u.id,
          label: u.fullName ? `${u.userName} — ${u.fullName}` : u.userName,
        })),
      };
    },
  );
  protected readonly filterOptions = this.filterOptionsMap;
  protected readonly filter = new ListFilterState(
    this.store,
    buildFilters(this.k, this.produce),
    this.translate,
    this.k('search.label'),
    (key) => this.filterOptionsMap()[key] ?? [],
  );
  protected readonly chipsTemplateOn = computed(() => this.filter.removableChips().length > 0);

  private readonly tplRowActions =
    viewChild.required<TemplateRef<DataGridRowContext<OpeningStock>>>('tplRowActions');
  protected readonly rowActions = computed(() =>
    this.canUpdate() || this.canDelete() ? this.tplRowActions() : null,
  );

  protected readonly toolbarConfig = computed<ToolbarConfig>(() => ({
    search: { placeholderKey: this.k('search.label') },
    filter: true,
    primary: { id: ACTION_ADD, labelKey: this.k('action.declare'), hidden: !this.canCreate() },
    links: [
      {
        id: LINK_CARRY,
        labelKey: this.k('action.carryForward'),
        route: `${this.route}/carry-forward`,
        hidden: !this.canCarry(),
      },
    ],
  }));

  protected readonly reload = (): void => this.list.reload();

  // ---- Kết chuyển kho: hộp mở trên danh sách khi tuyến con `carry-forward` hoạt động ----
  private readonly onCarryRoute = toSignal(
    this.router.events.pipe(
      filter((e) => e instanceof NavigationEnd),
      map(() => this.isCarryRoute()),
      startWith(this.isCarryRoute()),
    ),
    { initialValue: false },
  );
  private carryOpened = false;

  constructor() {
    if (this.filter.filters.applied()['responsibleUserId']) this.loadManagers();
    effect(() => {
      if (this.onCarryRoute() && this.canCarry() && !this.carry.open()) {
        untracked(() => {
          this.carryOpened = true;
          this.carry.show(() => this.reload());
        });
      }
    });
    effect(() => {
      const open = this.carry.open();
      if (this.carryOpened && !open) {
        untracked(() => {
          this.carryOpened = false;
          if (this.onCarryRoute()) void this.router.navigate([this.route]);
        });
      }
    });
  }

  private isCarryRoute(): boolean {
    return this.router.url.split('?')[0].endsWith('/carry-forward');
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
    this.warehouses
      .users('')
      .pipe(catchError(() => of([] as readonly UserChoice[])))
      .subscribe((items) => this.managers.set(items));
  }

  protected setFilter(e: { key: string; value: string | null }): void {
    this.filter.set(e.key, e.value);
  }

  protected openCarry(): void {
    void this.router.navigate([this.route, 'carry-forward']);
  }

  protected onToolbar(e: ToolbarActionEvent): void {
    if (e.id === ACTION_ADD) {
      void this.router.navigate([this.route, 'new'], { queryParamsHandling: 'preserve' });
    }
  }

  /** Tag trạng thái: tông chung, nhãn theo tài nguyên (vật tư `status.draft`; nông sản câu của spec màn 73). */
  protected statusTag(status: 'draft' | 'closed'): StatusTag {
    return { tone: OPENING_STOCK_STATUS_TAGS[status].tone, labelKey: this.k(`status.${status}`) };
  }

  protected date(iso: string | null): string {
    return dateText(iso?.slice(0, 10) ?? null);
  }

  /** `edit`, `delete`: chỉ bản Chưa chốt sổ của loại Khai báo lần đầu (spec màn 63). */
  protected rowEditable(o: OpeningStock): boolean {
    return o.status === 'draft' && o.origin === 'initial';
  }

  protected openDelete(o: OpeningStock): void {
    const t = (key: string, params?: object): string =>
      this.translate.instant(key, params) as string;
    const params = { soPhieu: o.docNo, docNo: o.docNo };
    this.confirm.ask({
      severity: 'danger',
      title: t('nongNghiep.chung.chungTu.xoa.tieuDe', params),
      message: t('nongNghiep.chung.chungTu.xoa.moTa'),
      confirmLabel: t('nongNghiep.chung.hanhDong.xoa'),
      run: () => this.service.delete(o.id),
      success: t('nongNghiep.chung.chungTu.toast.daXoa'),
      done: this.reload,
      blocked: {
        code: OPENING_ERROR.alreadyClosed,
        message: t('nongNghiep.chung.chungTu.loi.daKhoa'),
      },
      notFoundCode: OPENING_ERROR.notFound,
    });
  }
}
