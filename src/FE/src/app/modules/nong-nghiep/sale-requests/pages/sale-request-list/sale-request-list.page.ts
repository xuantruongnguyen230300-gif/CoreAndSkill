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
import { catchError, filter, map, of, startWith, switchMap } from 'rxjs';

import { AuthService } from '../../../../../core/auth/auth.service';
import { ApiFailureError } from '../../../../../core/http/api-result.model';
import { dichLoi, dichLoiBatKy } from '../../../../../core/http/dich-loi';
import { ListStateStore } from '../../../../../core/list/list-state.store';
import { CoreButton } from '../../../../../shared/components/button/public-api';
import type { CoreComboboxOption } from '../../../../../shared/components/combobox/public-api';
import {
  CoreDataGrid,
  CoreDataGridCell,
  type DataGridColumn,
  type DataGridRowContext,
} from '../../../../../shared/components/data-grid/public-api';
import { DialogService } from '../../../../../shared/components/dialog-host/dialog.service';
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
import { ConfirmActionDialogComponent } from '../../../shared/components/confirm-action-dialog/confirm-action-dialog.component';
import { ListFilterPanelComponent } from '../../../shared/components/list-filter-panel/list-filter-panel.component';
import { ReasonDialogComponent } from '../../../shared/components/reason-dialog/reason-dialog.component';
import { dateText } from '../../../shared/models/date-text';
import type { LookupItem } from '../../../shared/models/lookup.model';
import {
  nongNghiepPermission,
  nongNghiepRoute,
} from '../../../shared/models/nong-nghiep-resources';
import { SALE_REQUEST_STATUS_TAGS } from '../../../shared/models/status-tags';
import { LookupOptionsService } from '../../../shared/services/lookup-options.service';
import { ConfirmActionStore } from '../../../shared/state/confirm-action.store';
import { HouseholdScopeStore } from '../../../shared/state/household-scope.store';
import { scopeChips } from '../../../shared/state/list-chrome';
import { type ListFilterDef, ListFilterState } from '../../../shared/state/list-filter.state';
import { lookupComboOptions } from '../../../shared/state/lookup-combo';
import { ReasonDialogStore } from '../../../shared/state/reason-dialog.store';
import { SaleRequestFormDialogComponent } from '../../components/sale-request-form-dialog/sale-request-form-dialog.component';
import { SaleRequestViewDialogComponent } from '../../components/sale-request-view-dialog/sale-request-view-dialog.component';
import {
  SALE_REQUEST_ERROR,
  type SaleRequest,
  type SaleRequestStatus,
} from '../../models/sale-request.model';
import { SaleRequestsService } from '../../services/sale-requests.service';
import { SaleRequestFormStore } from '../../state/sale-request-form.store';

const ACTION_ADD = 'add';
const ROUTE = nongNghiepRoute('sale-requests');
const k = (path: string): string => `nongNghiep.saleRequests.${path}`;
const STATUS_WIRE: Readonly<Record<string, SaleRequestStatus>> = {
  PENDING: 'pending',
  CONFIRMED: 'confirmed',
  REJECTED: 'rejected',
};

/** Khoá cột = tên `sortBy` của card (allowlist); nhãn cột dịch theo tên ngắn. */
const SORT_KEY: Readonly<Record<string, string>> = {
  product: 'agriProductName',
  group: 'productionGroupName',
  season: 'seasonName',
  household: 'householdName',
  plot: 'plotName',
  sentDate: 'submittedDate',
};

const FILTERS: readonly ListFilterDef[] = [
  { key: 'seasonId', labelKey: k('filter.season') },
  { key: 'status', labelKey: k('filter.status'), kind: 'multi' },
  {
    key: 'sentDate',
    labelKey: k('filter.sentDate'),
    kind: 'dateRange',
    rangeKeys: ['submittedFrom', 'submittedTo'],
  },
];

/**
 * Danh sách phiếu yêu cầu bán hàng — `Design/Screens/69-…`; khuôn C1: mã phiếu là liên kết mở HỘP XEM (tuyến con `:id`), nút chính
 * "Thêm phiếu yêu cầu bán hàng" mở HỘP THÊM (tuyến con `new`). Cột hành động `employee-approvals`, `employee-rejections` chỉ khi có
 * quyền Xác nhận và phiếu Chờ tiếp nhận. Tài khoản liên kết nông hộ: chip chỉ đọc "Chỉ dữ liệu của nông hộ tôi", không cột và ô lọc
 * Nông hộ, không cột hành động; hộ Ngừng hoạt động không có nút Thêm. Phiếu đã gửi không sửa, không xoá.
 */
@Component({
  selector: 'app-sale-request-list',
  imports: [
    ConfirmActionDialogComponent,
    ListFilterPanelComponent,
    ReasonDialogComponent,
    SaleRequestFormDialogComponent,
    SaleRequestViewDialogComponent,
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
    CoreTag,
    CoreTooltip,
  ],
  hostDirectives: [CoreFill],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [ListStateStore, ConfirmActionStore, ReasonDialogStore, SaleRequestFormStore],
  templateUrl: './sale-request-list.page.html',
  styleUrl: './sale-request-list.page.scss',
})
export class SaleRequestListPage implements AfterViewInit {
  private readonly service = inject(SaleRequestsService);
  private readonly store = inject<ListStateStore<SaleRequest>>(ListStateStore);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly translate = inject(TranslateService);
  private readonly lookups = inject(LookupOptionsService);
  private readonly scope = inject(HouseholdScopeStore);
  private readonly dialogs = inject(DialogService);
  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  protected readonly confirm = inject(ConfirmActionStore);
  protected readonly reason = inject(ReasonDialogStore);
  protected readonly form = inject(SaleRequestFormStore);

  protected readonly filterPanelId = 'sale-request-filter';
  protected readonly route = ROUTE;
  protected readonly tags = SALE_REQUEST_STATUS_TAGS;
  protected readonly defaultSort = 'submittedDate';

  protected readonly list = this.store.connect((q) => this.service.list(q), { rowKey: 'id' });
  protected readonly rowKey = (r: SaleRequest): string => r.id;
  protected readonly sortDescending = computed(() =>
    this.list.sortBy() ? this.list.sortDescending() : true,
  );

  // ---- phạm vi và quyền ----
  protected readonly scoped = this.scope.scoped;
  private readonly can = (action: 'create' | 'confirm'): boolean =>
    this.auth.coQuyen(nongNghiepPermission('sale-requests', action));
  /** Hộ Ngừng hoạt động không có nút Thêm (`NH-AC-05.10`). */
  protected readonly canCreate = computed(
    () => this.can('create') && (!this.scoped() || this.scope.householdActive()),
  );
  protected readonly canHandle = computed(() => this.can('confirm') && !this.scoped());

  protected readonly columns = computed<readonly DataGridColumn[]>(() => {
    const scoped = this.scoped();
    const col = (label: string, sortable = true, width = '14rem'): DataGridColumn => ({
      key: SORT_KEY[label] ?? label,
      labelKey: k(`column.${label}`),
      sortable,
      width,
    });
    return [
      { ...col('code', true, '15rem'), identifier: true },
      { ...col('name', true, '16rem'), grow: true },
      col('product'),
      ...(scoped ? [] : [col('group', true, '16rem')]),
      col('season'),
      ...(scoped ? [] : [col('household', true, '16rem')]),
      col('plot'),
      col('sentDate', true, '12rem'),
      col('status', true, '13rem'),
    ];
  });

  // ---- bộ lọc ----
  private readonly seasons = signal<readonly LookupItem[]>([]);
  private seasonsRequested = false;
  private readonly filterOptionsMap = computed<Record<string, readonly CoreComboboxOption[]>>(
    () => {
      const t = (key: string): string => this.translate.instant(key) as string;
      return {
        seasonId: lookupComboOptions({
          items: this.seasons(),
          activeOnly: false,
          withCode: false,
          inactiveText: t('nongNghiep.chung.trangThai.inactive'),
        }),
        status: Object.entries(STATUS_WIRE).map(([wire, status]) => ({
          key: wire,
          label: t(SALE_REQUEST_STATUS_TAGS[status].labelKey),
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
  protected readonly lockedChips = computed(() => scopeChips(this.scoped(), this.translate));
  protected readonly chipsTemplateOn = computed(
    () => this.filter.removableChips().length > 0 || this.lockedChips().length > 0,
  );

  private readonly tplRowActions =
    viewChild.required<TemplateRef<DataGridRowContext<SaleRequest>>>('tplRowActions');
  protected readonly rowActions = computed(() => (this.canHandle() ? this.tplRowActions() : null));

  protected readonly toolbarConfig = computed<ToolbarConfig>(() => ({
    search: { placeholderKey: k('search.label') },
    filter: true,
    primary: { id: ACTION_ADD, labelKey: k('action.add'), hidden: !this.canCreate() },
  }));

  protected readonly reload = (): void => this.list.reload();

  // ---- hộp theo tuyến con: `new` mở hộp Thêm, `:id` mở hộp xem ----
  private readonly routeSegment = toSignal(
    this.router.events.pipe(
      filter((e) => e instanceof NavigationEnd),
      map(() => this.currentSegment()),
      startWith(this.currentSegment()),
    ),
    { initialValue: '' },
  );
  protected readonly viewing = signal<SaleRequest | null>(null);
  private openedFor: string | null = null;

  constructor() {
    if (this.filter.filters.applied()['seasonId']) this.loadSeasons();
    effect(() => {
      const segment = this.routeSegment();
      untracked(() => this.syncDialogs(segment));
    });
    // Hộp Thêm đóng (Gửi xong, Huỷ, Esc) thì về tuyến danh sách giữ trạng thái lưới.
    effect(() => {
      if (!this.form.open() && this.openedFor === 'new') {
        untracked(() => {
          this.openedFor = null;
          if (this.routeSegment() === 'new') void this.router.navigate([ROUTE]);
        });
      }
    });
  }

  private currentSegment(): string {
    const tree = this.router.parseUrl(this.router.url);
    const segments = tree.root.children['primary']?.segments.map((s) => s.path) ?? [];
    return segments.slice(segments.indexOf('sale-requests') + 1)[0] ?? '';
  }

  private syncDialogs(segment: string): void {
    if (segment === 'new') {
      if (this.canCreate() && this.openedFor !== 'new') {
        this.openedFor = 'new';
        this.form.openCreate({ saved: () => this.reload() });
      }
      return;
    }
    if (segment !== '' && this.openedFor !== segment) {
      this.openedFor = segment;
      this.openView(segment);
      return;
    }
    if (segment === '') {
      this.openedFor = null;
      this.viewing.set(null);
    }
  }

  private openView(id: string): void {
    this.service.get(id).subscribe({
      next: (r) => this.viewing.set(r),
      error: (err: unknown) => {
        // Phiếu đã xoá hay của hộ khác: hộp không mở, hộp thông báo "không còn tồn tại" (C8).
        const notFound =
          err instanceof ApiFailureError && err.body?.error.code === SALE_REQUEST_ERROR.notFound;
        this.dialogs
          .notify({
            title: this.translate.instant('nongNghiep.chung.khongConTonTai.title') as string,
            message: notFound
              ? (this.translate.instant('nongNghiep.chung.khongConTonTai.description') as string)
              : (dichLoiBatKy(this.translate, err) ?? ''),
            tone: 'warning',
          })
          .subscribe(() => {
            this.openedFor = null;
            void this.router.navigate([ROUTE]);
          });
      },
    });
  }

  ngAfterViewInit(): void {
    focusKhiMoDanhSach(this.host, this.list.isDefaultQuery);
  }

  protected closeView(): void {
    this.viewing.set(null);
    this.openedFor = null;
    void this.router.navigate([ROUTE], { queryParamsHandling: 'preserve' });
  }

  protected openFilter(): void {
    this.filter.open();
    this.loadSeasons();
  }

  private loadSeasons(): void {
    if (this.seasonsRequested) return;
    this.seasonsRequested = true;
    this.lookups
      .items('seasons')
      .pipe(catchError(() => of([] as readonly LookupItem[])))
      .subscribe((items) => this.seasons.set(items));
  }

  protected setFilter(e: { key: string; value: string | null }): void {
    this.filter.set(e.key, e.value);
  }

  protected setRange(e: { key: string; from: string | null; to: string | null }): void {
    this.filter.setRange(e.from, e.to, e.key);
  }

  protected onToolbar(e: ToolbarActionEvent): void {
    if (e.id === ACTION_ADD) {
      void this.router.navigate([ROUTE, 'new'], { queryParamsHandling: 'preserve' });
    }
  }

  protected date(iso: string): string {
    return dateText(iso);
  }

  // ---- Xác nhận, Từ chối ----

  /** Xác nhận…: hộp `ask` nêu hậu quả (chỉ đổi trạng thái, không tự tạo phiếu thu mua — `YCBH-BR-03`). */
  protected confirmRequest(r: SaleRequest): void {
    const t = (key: string, p?: object): string => this.translate.instant(key, p) as string;
    this.confirm.ask({
      severity: 'ask',
      title: t(k('confirm.title'), { code: r.code, household: r.householdName }),
      message: t(k('confirm.message')),
      confirmLabel: t(k('confirm.confirm')),
      run: () =>
        this.service
          .get(r.id)
          .pipe(switchMap((fresh) => this.service.confirm(r.id, fresh.version))),
      success: t(k('toast.confirmed'), { code: r.code }),
      done: () => this.afterHandled(r.id),
      notFoundCode: SALE_REQUEST_ERROR.notFound,
      handleFailure: (err) => this.handledByOther(err, r),
    });
  }

  /** Từ chối…: hộp lý do bắt buộc (≤ 500), nút mang tên hành động; nông hộ thấy lý do. */
  protected rejectRequest(r: SaleRequest): void {
    const t = (key: string, p?: object): string => this.translate.instant(key, p) as string;
    this.reason.ask({
      title: t(k('reject.title'), { code: r.code }),
      message: t(k('reject.message')),
      label: t(k('reject.reason')),
      confirmLabel: t(k('reject.confirm')),
      closeLabel: t('chung.dong'),
      run: (text) =>
        this.service
          .get(r.id)
          .pipe(switchMap((fresh) => this.service.reject(r.id, text, fresh.version))),
      success: t(k('toast.rejected'), { code: r.code }),
      done: () => this.afterHandled(r.id),
      notFoundCode: SALE_REQUEST_ERROR.notFound,
      handleFailure: (err) => this.handledByOther(err, r),
    });
  }

  /** Người khác vừa xử lý (hay 409): hộp thông báo `warning` nêu trạng thái và người xử lý; hộp xem tải lại và mất hai nút (C9). */
  private handledBy(err: unknown): boolean {
    return (
      err instanceof ApiFailureError &&
      (err.body?.error.code === SALE_REQUEST_ERROR.alreadyHandled ||
        err.body?.error.code === SALE_REQUEST_ERROR.conflict)
    );
  }

  private handledByOther(err: unknown, r: SaleRequest): boolean {
    if (!this.handledBy(err) || !(err instanceof ApiFailureError)) return false;
    this.dialogs
      .notify({
        title: this.translate.instant(k('reject.title'), { code: r.code }) as string,
        message: dichLoi(this.translate, err.body, err.status),
        tone: 'warning',
      })
      .subscribe(() => this.afterHandled(r.id));
    return true;
  }

  /** Sau khi xử lý (hay bị người khác xử lý trước): lưới tải lại, hộp xem đang mở tải lại phiếu (mất hai nút xử lý). */
  private afterHandled(id: string): void {
    this.reload();
    if (this.viewing()?.id === id) {
      this.service
        .get(id)
        .subscribe({ next: (r) => this.viewing.set(r), error: () => this.closeView() });
    }
  }
}
