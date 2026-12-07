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

import { AuthService } from '../../../../../../core/auth/auth.service';
import { ListStateStore } from '../../../../../../core/list/list-state.store';
import { CoreButton } from '../../../../../../shared/components/button/public-api';
import type { CoreComboboxOption } from '../../../../../../shared/components/combobox/public-api';
import {
  CoreDataGrid,
  CoreDataGridCell,
  type DataGridColumn,
  type DataGridRowContext,
} from '../../../../../../shared/components/data-grid/public-api';
import { CoreAlert, CoreLiveRegion } from '../../../../../../shared/components/alert/public-api';
import { CoreEmptyState } from '../../../../../../shared/components/empty-state/public-api';
import { CoreFilter, CoreFilterChips } from '../../../../../../shared/components/filter/public-api';
import { CoreIcon } from '../../../../../../shared/components/icon/public-api';
import { CoreFill } from '../../../../../../shared/components/layout/public-api';
import { focusKhiMoDanhSach } from '../../../../../../shared/components/list-view/list-view-focus';
import { CorePageHeader } from '../../../../../../shared/components/page-header/public-api';
import { CoreTag } from '../../../../../../shared/components/tag/public-api';
import type {
  ToolbarActionEvent,
  ToolbarConfig,
} from '../../../../../../shared/components/toolbar/public-api';
import { CoreTooltip } from '../../../../../../shared/components/tooltip/public-api';
import {
  DisplayNumberPipe,
  DisplayTextPipe,
} from '../../../../../../shared/pipes/format/format-pipes';
import { ConfirmActionDialogComponent } from '../../../components/confirm-action-dialog/confirm-action-dialog.component';
import { ListFilterPanelComponent } from '../../../components/list-filter-panel/list-filter-panel.component';
import { dateText } from '../../../models/date-text';
import { nongNghiepPermission, nongNghiepRoute } from '../../../models/nong-nghiep-resources';
import { STOCK_DOC_STATUS_TAGS } from '../../../models/status-tags';
import { ConfirmActionStore } from '../../../state/confirm-action.store';
import { ReasonDialogStore } from '../../../state/reason-dialog.store';
import { ReasonDialogComponent } from '../../../components/reason-dialog/reason-dialog.component';
import { type ListFilterDef, ListFilterState } from '../../../state/list-filter.state';
import { STOCK_ERROR, type StockDocument, type TransferAvailability } from '../../models/stock.model';
import { STOCK_DOC_SCREEN, type StockListColumn } from '../../models/stock-doc-screen.model';
import { StockDocumentService } from '../../services/stock-document.service';
import { StockLookupService } from '../../services/stock-lookup.service';
import { StockPostDialogComponent } from '../../components/stock-post-dialog.component';
import { StockPostStore } from '../../state/stock-post.store';
import { StockReceiveStore } from '../../state/stock-receive.store';
import { stockStatusTag } from '../../state/stock-tags';

const ACTION_ADD = 'add';

/**
 * Danh sách chứng từ kho — `Design/Screens/61-…` CT1, khuôn Pha 2 C1: không cột Mã, số phiếu là liên kết ở ô định danh, không dải
 * tổng, không chế độ xem, không cột chọn, không Xuất (card chưa khai). Sắp xếp mặc định Ngày chứng từ GIẢM dần. Cột hành động:
 * `edit`, `delete` — chỉ phiếu Khởi tạo do người dùng lập có quyền; phiếu Đã ghi sổ hay hệ thống sinh không nút (mở bằng liên kết).
 * Ghi sổ không làm từ danh sách mà ở trang phiếu để người dùng thấy dòng hàng trước khi ghi. Lưới dùng chung cho nhập, xuất,
 * điều chuyển — cột và bộ lọc do `STOCK_DOC_SCREEN` khai.
 */
@Component({
  selector: 'app-stock-doc-list',
  imports: [
    ConfirmActionDialogComponent,
    ListFilterPanelComponent,
    ReasonDialogComponent,
    StockPostDialogComponent,
    CoreAlert,
    CoreLiveRegion,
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
  providers: [ListStateStore, ConfirmActionStore, StockPostStore, ReasonDialogStore, StockReceiveStore],
  templateUrl: './stock-doc-list.page.html',
})
export class StockDocListPage implements AfterViewInit {
  private readonly service = inject(StockDocumentService);
  private readonly store = inject<ListStateStore<StockDocument>>(ListStateStore);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly translate = inject(TranslateService);
  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  protected readonly screen = inject(STOCK_DOC_SCREEN);
  protected readonly confirm = inject(ConfirmActionStore);
  protected readonly receive = inject(StockReceiveStore);
  private readonly lookup = inject(StockLookupService);

  protected readonly route = nongNghiepRoute(this.screen.resource);
  protected readonly defaultSort = 'docDate';
  protected readonly filterPanelId = `stock-${this.screen.resource}-filter`;
  protected readonly show = (c: StockListColumn): boolean => this.screen.columns.includes(c);
  protected readonly k = (path: string): string => `nongNghiep.${this.screen.i18n}.${path}`;

  protected readonly list = this.store.connect((q) => this.service.list(q), { rowKey: 'id' });
  protected readonly rowKey = (d: StockDocument): string => d.id;
  /** Chưa chọn cột sắp xếp thì danh sách đi theo Ngày chứng từ GIẢM dần — lưới cũng hiện đúng chiều đó. */
  protected readonly sortDescending = computed(() =>
    this.list.sortBy() ? this.list.sortDescending() : true,
  );

  private readonly can = (action: 'create' | 'update' | 'delete'): boolean =>
    this.auth.coQuyen(nongNghiepPermission(this.screen.resource, action));
  protected readonly canCreate = computed(() => this.can('create'));
  protected readonly canUpdate = computed(() => this.can('update'));
  protected readonly canDelete = computed(() => this.can('delete'));
  /** Duyệt, Từ chối nhận hàng của kho nhận: quyền `receive-approve` VÀ là người phụ trách kho nhận (cờ của máy chủ; NS6). */
  protected readonly canApprove = computed(
    () =>
      this.screen.receiveApproval === true &&
      this.auth.coQuyen(nongNghiepPermission(this.screen.resource, 'receive-approve')),
  );

  // ---- điều kiện lập điều chuyển nông sản (NS7) ----
  protected readonly gated = this.screen.itemKind === 'produce' && this.screen.kind === 'transfer';
  protected readonly availability = signal<TransferAvailability | null>(null);
  protected readonly availabilityState = signal<'loading' | 'ready' | 'error'>(
    this.gated ? 'loading' : 'ready',
  );
  protected readonly canOpenCreate = computed(
    () => this.canCreate() && (!this.gated || this.availability()?.available === true),
  );
  protected readonly canViewWarehouses = computed(() =>
    this.auth.coQuyen(nongNghiepPermission('produce-warehouses', 'read')),
  );
  protected readonly canViewConfig = computed(() =>
    this.auth.coQuyen(nongNghiepPermission('produce-warehouse-config', 'read')),
  );
  protected readonly warehousesRoute = nongNghiepRoute('produce-warehouses');
  protected readonly configRoute = nongNghiepRoute('produce-warehouse-config');

  protected readonly columns: readonly DataGridColumn[] = this.buildColumns();

  private buildColumns(): readonly DataGridColumn[] {
    const k = (path: string): string => `nongNghiep.${this.screen.i18n}.${path}`;
    const defs: Readonly<Record<StockListColumn, DataGridColumn>> = {
      docNo: {
        key: 'docNo',
        labelKey: k('column.docNo'),
        identifier: true,
        sortable: true,
        width: '14rem',
      },
      businessType: {
        key: 'businessType',
        labelKey: k('column.businessType'),
        sortable: true,
        grow: true,
        width: '16rem',
      },
      lineCount: {
        key: 'lineCount',
        labelKey: k('column.lineCount'),
        sortable: true,
        align: 'end',
        width: '9rem',
      },
      docDate: { key: 'docDate', labelKey: k('column.docDate'), sortable: true, width: '12rem' },
      recipient: { key: 'recipient', labelKey: k('column.recipient'), width: '16rem' },
      warehouse: { key: 'warehouse', labelKey: k('column.warehouse'), width: '16rem' },
      totalQuantity: {
        key: 'totalQuantity',
        labelKey: k('column.totalQuantity'),
        align: 'end',
        width: '14rem',
      },
      note: { key: 'note', labelKey: k('column.note'), grow: true, width: '16rem' },
      status: { key: 'status', labelKey: k('column.status'), sortable: true, width: '12rem' },
    };
    return this.screen.columns.map((c) => defs[c]);
  }

  // ---- bộ lọc ----
  private readonly filterDefs: readonly ListFilterDef[] = [
    {
      key: 'period',
      labelKey: this.k('filter.period'),
      kind: 'dateRange' as const,
      rangeKeys: ['docDateFrom', 'docDateTo'],
    },
    ...(this.screen.businessTypes.length > 0
      ? [{ key: 'businessType', labelKey: this.k('filter.businessType'), kind: 'multi' as const }]
      : []),
    { key: 'status', labelKey: this.k('filter.status'), kind: 'multi' as const },
  ];

  private readonly filterOptionsMap = computed<Record<string, readonly CoreComboboxOption[]>>(
    () => {
      const t = (key: string): string => this.translate.instant(key) as string;
      return {
        businessType: this.screen.businessTypes.map((b) => ({
          key: b.wire,
          label: t(b.labelKey),
        })),
        status: [
          { key: 'DRAFT', label: t(STOCK_DOC_STATUS_TAGS.draft.labelKey) },
          ...(this.screen.receiveApproval === true
            ? [{ key: 'PENDING_RECEIPT', label: t(STOCK_DOC_STATUS_TAGS.pendingReceipt.labelKey) }]
            : []),
          { key: 'POSTED', label: t(this.screen.postedLabelKey) },
          ...(this.screen.receiveApproval === true
            ? [{ key: 'REJECTED', label: t(STOCK_DOC_STATUS_TAGS.rejected.labelKey) }]
            : []),
        ],
      };
    },
  );
  protected readonly filterOptions = this.filterOptionsMap;
  protected readonly filter = new ListFilterState(
    this.store,
    this.filterDefs,
    this.translate,
    this.k('search.label'),
    (key) => this.filterOptionsMap()[key] ?? [],
  );
  protected readonly chipsTemplateOn = computed(() => this.filter.removableChips().length > 0);

  private readonly tplRowActions =
    viewChild.required<TemplateRef<DataGridRowContext<StockDocument>>>('tplRowActions');
  /** Cột hành động chỉ vẽ khi người dùng có việc để làm. */
  protected readonly rowActions = computed(() =>
    this.canUpdate() || this.canDelete() || this.canApprove() ? this.tplRowActions() : null,
  );

  protected readonly toolbarConfig = computed<ToolbarConfig>(() => ({
    search: { placeholderKey: this.k('search.label') },
    filter: true,
    primary: { id: ACTION_ADD, labelKey: this.k('action.add'), hidden: !this.canOpenCreate() },
  }));

  protected readonly reload = (): void => this.list.reload({ keepPage: true });

  constructor() {
    this.loadAvailability();
  }

  /** Điều kiện lập điều chuyển: dải không vẽ tới khi lời đọc về; lỗi thì không cho lập (an toàn hơn — NS7). */
  protected loadAvailability(): void {
    if (!this.gated) return;
    this.availabilityState.set('loading');
    this.lookup.transferAvailability().subscribe({
      next: (a) => {
        this.availability.set(a);
        this.availabilityState.set('ready');
      },
      error: () => this.availabilityState.set('error'),
    });
  }

  ngAfterViewInit(): void {
    focusKhiMoDanhSach(this.host, this.list.isDefaultQuery);
  }

  protected setFilter(e: { key: string; value: string | null }): void {
    this.filter.set(e.key, e.value);
  }

  protected setRange(e: { from: string | null; to: string | null }): void {
    this.filter.setRange(e.from, e.to);
  }

  protected onToolbar(e: ToolbarActionEvent): void {
    if (e.id === ACTION_ADD) {
      void this.router.navigate([this.route, 'new'], { queryParamsHandling: 'preserve' });
    }
  }

  protected date(iso: string): string {
    return dateText(iso);
  }

  protected typeLabelKey(wire: string): string | null {
    return this.screen.businessTypes.find((b) => b.wire === wire)?.labelKey ?? null;
  }

  protected tag(d: StockDocument) {
    return stockStatusTag(d.status, this.screen.postedLabelKey);
  }

  /** Duyệt…, Từ chối…: phiếu Chờ duyệt kho nhận, người dùng là người phụ trách kho nhận (NS6). */
  protected rowApprovable(d: StockDocument): boolean {
    return this.canApprove() && d.status === 'pendingReceipt' && d.isReceiveResponsible;
  }

  protected approve(d: StockDocument): void {
    this.receive.approve(d, this.reload);
  }

  protected rejectDoc(d: StockDocument): void {
    this.receive.reject(d, this.reload);
  }

  /** Nút `edit`, `delete`: chỉ phiếu Khởi tạo do người dùng lập (CT1). */
  protected rowEditable(d: StockDocument): boolean {
    return d.status === 'draft' && !d.isSystemGenerated;
  }

  protected openDelete(d: StockDocument): void {
    const t = (key: string): string =>
      this.translate.instant(key, { soPhieu: d.docNo, docNo: d.docNo }) as string;
    this.confirm.ask({
      severity: 'danger',
      title: t('nongNghiep.chung.chungTu.xoa.tieuDe'),
      message: t('nongNghiep.chung.chungTu.xoa.moTa'),
      confirmLabel: t('nongNghiep.chung.hanhDong.xoa'),
      run: () => this.service.delete(d.id),
      success: t('nongNghiep.chung.chungTu.toast.daXoa'),
      done: this.reload,
      blocked: { code: STOCK_ERROR.alreadyPosted, message: t('nongNghiep.chung.chungTu.loi.daKhoa') },
      notFoundCode: STOCK_ERROR.docNotFound,
    });
  }
}
