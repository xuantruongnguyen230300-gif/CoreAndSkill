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
import {
  DisplayNumberPipe,
} from '../../../../../shared/pipes/format/format-pipes';
import { ListFilterPanelComponent } from '../../../shared/components/list-filter-panel/list-filter-panel.component';
import { ReasonDialogComponent } from '../../../shared/components/reason-dialog/reason-dialog.component';
import { dateText } from '../../../shared/models/date-text';
import type { LookupItem } from '../../../shared/models/lookup.model';
import { nongNghiepPermission, nongNghiepRoute } from '../../../shared/models/nong-nghiep-resources';
import { MATERIAL_REQUISITION_STATUS_TAGS } from '../../../shared/models/status-tags';
import { LookupOptionsService } from '../../../shared/services/lookup-options.service';
import { HouseholdScopeStore } from '../../../shared/state/household-scope.store';
import { scopeChips } from '../../../shared/state/list-chrome';
import { type ListFilterDef, ListFilterState } from '../../../shared/state/list-filter.state';
import { lookupComboOptions } from '../../../shared/state/lookup-combo';
import { ReasonDialogStore } from '../../../shared/state/reason-dialog.store';
import { StockPostDialogComponent } from '../../../shared/stock/components/stock-post-dialog.component';
import { StockPostStore } from '../../../shared/stock/state/stock-post.store';
import { RequisitionFormDialogComponent } from '../../components/requisition-form-dialog/requisition-form-dialog.component';
import { RequisitionViewDialogComponent } from '../../components/requisition-view-dialog/requisition-view-dialog.component';
import { REQUISITION_ERROR, type Requisition } from '../../models/requisition.model';
import { RequisitionsService } from '../../services/requisitions.service';
import { RequisitionFormStore } from '../../state/requisition-form.store';

const ACTION_ADD = 'add';
const ROUTE = nongNghiepRoute('material-requisitions');
const k = (path: string): string => `nongNghiep.materialRequisitions.${path}`;

const FILTERS: readonly ListFilterDef[] = [
  {
    key: 'period',
    labelKey: k('filter.period'),
    kind: 'dateRange',
    rangeKeys: ['requestDateFrom', 'requestDateTo'],
  },
  { key: 'householdId', labelKey: k('filter.household') },
  { key: 'status', labelKey: k('filter.status'), kind: 'multi' },
];

/**
 * Danh sách phiếu yêu cầu cấp phát — `Design/Screens/65-…`; khuôn C1: số phiếu là liên kết mở HỘP XEM (tuyến con `:id`), nút chính
 * "Thêm phiếu yêu cầu" mở HỘP THÊM (tuyến con `new`, `?diary=` điền sẵn nông hộ). Cột hành động `employee-approvals`, `employee-rejections`
 * chỉ khi có quyền Phê duyệt và phiếu Chờ phê duyệt. Tài khoản liên kết nông hộ: chip chỉ đọc "Chỉ dữ liệu của nông hộ tôi", không cột
 * và ô lọc Nông hộ, không cột hành động; hộ Ngừng hoạt động không có nút Thêm (spec màn 60).
 */
@Component({
  selector: 'app-requisition-list',
  imports: [
    ListFilterPanelComponent,
    ReasonDialogComponent,
    RequisitionFormDialogComponent,
    RequisitionViewDialogComponent,
    StockPostDialogComponent,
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
    DisplayNumberPipe,
  ],
  hostDirectives: [CoreFill],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [ListStateStore, ReasonDialogStore, StockPostStore, RequisitionFormStore],
  templateUrl: './requisition-list.page.html',
})
export class RequisitionListPage implements AfterViewInit {
  private readonly service = inject(RequisitionsService);
  private readonly store = inject<ListStateStore<Requisition>>(ListStateStore);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly translate = inject(TranslateService);
  private readonly lookups = inject(LookupOptionsService);
  private readonly scope = inject(HouseholdScopeStore);
  private readonly dialogs = inject(DialogService);
  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  protected readonly reason = inject(ReasonDialogStore);
  protected readonly post = inject(StockPostStore);
  protected readonly form = inject(RequisitionFormStore);

  protected readonly filterPanelId = 'requisition-filter';
  protected readonly route = ROUTE;
  protected readonly tags = MATERIAL_REQUISITION_STATUS_TAGS;

  protected readonly list = this.store.connect((q) => this.service.list(q), { rowKey: 'id' });
  protected readonly rowKey = (r: Requisition): string => r.id;
  protected readonly sortDescending = computed(() =>
    this.list.sortBy() ? this.list.sortDescending() : true,
  );

  /** Tài khoản liên kết nông hộ (spec màn 65, *Chế độ tài khoản Nông hộ*). */
  protected readonly scoped = this.scope.scoped;
  private readonly can = (action: 'create' | 'approve'): boolean =>
    this.auth.coQuyen(nongNghiepPermission('material-requisitions', action));
  protected readonly canCreate = computed(
    () => this.can('create') && (!this.scoped() || this.scope.householdActive()),
  );
  protected readonly canApprove = computed(() => this.can('approve') && !this.scoped());
  protected readonly canViewIssue = computed(() =>
    this.auth.coQuyen(nongNghiepPermission('material-issues', 'read')),
  );
  protected readonly canViewDiary = computed(() =>
    this.auth.coQuyen(nongNghiepPermission('disease-diaries', 'read')),
  );

  protected readonly columns = computed<readonly DataGridColumn[]>(() => [
    { key: 'docNo', labelKey: k('column.docNo'), identifier: true, sortable: true, width: '14rem' },
    ...(this.scoped()
      ? []
      : [{ key: 'household', labelKey: k('column.household'), sortable: true, grow: true, width: '18rem' }]),
    { key: 'lineCount', labelKey: k('column.lineCount'), sortable: true, align: 'end' as const, width: '9rem' },
    { key: 'requestDate', labelKey: k('column.requestDate'), sortable: true, width: '12rem' },
    { key: 'status', labelKey: k('column.status'), sortable: true, width: '13rem' },
  ]);
  protected readonly defaultSort = 'requestDate';

  // ---- bộ lọc ----
  private readonly households = signal<readonly LookupItem[]>([]);
  private householdsRequested = false;
  private readonly filterOptionsMap = computed<Record<string, readonly CoreComboboxOption[]>>(
    () => {
      const t = (key: string): string => this.translate.instant(key) as string;
      return {
        householdId: lookupComboOptions({
          items: this.households(),
          activeOnly: false,
          withCode: false,
          inactiveText: t('nongNghiep.chung.trangThai.inactive'),
        }),
        status: [
          { key: 'PENDING', label: t(MATERIAL_REQUISITION_STATUS_TAGS.pending.labelKey) },
          { key: 'APPROVED', label: t(MATERIAL_REQUISITION_STATUS_TAGS.approved.labelKey) },
          { key: 'REJECTED', label: t(MATERIAL_REQUISITION_STATUS_TAGS.rejected.labelKey) },
        ],
      };
    },
  );
  protected readonly filterOptions = this.filterOptionsMap;
  protected readonly filter = new ListFilterState(
    this.store,
    // Tài khoản liên kết nông hộ: không ô lọc Nông hộ (C8). Phạm vi đã nạp bởi bộ phân giải của tuyến gốc.
    this.scope.scoped() ? FILTERS.filter((f) => f.key !== 'householdId') : FILTERS,
    this.translate,
    k('search.label'),
    (key) => this.filterOptionsMap()[key] ?? [],
  );
  protected readonly lockedChips = computed(() => scopeChips(this.scoped(), this.translate));
  protected readonly chipsTemplateOn = computed(
    () => this.filter.removableChips().length > 0 || this.lockedChips().length > 0,
  );

  private readonly tplRowActions =
    viewChild.required<TemplateRef<DataGridRowContext<Requisition>>>('tplRowActions');
  protected readonly rowActions = computed(() => (this.canApprove() ? this.tplRowActions() : null));

  protected readonly toolbarConfig = computed<ToolbarConfig>(() => ({
    search: { placeholderKey: k('search.label') },
    filter: true,
    primary: { id: ACTION_ADD, labelKey: k('action.add'), hidden: !this.canCreate() },
  }));

  protected readonly reload = (): void => this.list.reload();

  // ---- hộp theo tuyến con: `new` mở hộp Thêm, `:id` mở hộp xem ----
  private readonly routeState = toSignal(
    this.router.events.pipe(
      filter((e) => e instanceof NavigationEnd),
      map(() => this.currentRoute()),
      startWith(this.currentRoute()),
    ),
    { initialValue: { segment: '', diary: null } as RouteState },
  );
  protected readonly viewing = signal<Requisition | null>(null);
  private openedFor: string | null = null;

  constructor() {
    if (this.filter.filters.applied()['householdId']) this.loadHouseholds();
    effect(() => {
      const { segment, diary } = this.routeState();
      untracked(() => this.syncDialogs(segment, diary));
    });
    // Hộp Thêm đóng (Gửi xong, Huỷ, Esc) thì về tuyến danh sách giữ trạng thái lưới.
    effect(() => {
      if (!this.form.open() && this.openedFor === 'new') {
        untracked(() => {
          this.openedFor = null;
          if (this.routeState().segment === 'new') void this.router.navigate([ROUTE]);
        });
      }
    });
  }

  private currentRoute(): RouteState {
    const tree = this.router.parseUrl(this.router.url);
    const segments = tree.root.children['primary']?.segments.map((s) => s.path) ?? [];
    const tail = segments.slice(segments.indexOf('material-requisitions') + 1);
    return { segment: tail[0] ?? '', diary: tree.queryParams['diary'] ?? null };
  }

  private syncDialogs(segment: string, diary: string | null): void {
    if (segment === 'new') {
      if (this.canCreate() && this.openedFor !== 'new') {
        this.openedFor = 'new';
        this.form.openCreate({ saved: () => this.reload() }, diary);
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
          err instanceof ApiFailureError && err.body?.error.code === REQUISITION_ERROR.notFound;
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
    this.loadHouseholds();
  }

  private loadHouseholds(): void {
    if (this.householdsRequested || this.scoped()) return;
    this.householdsRequested = true;
    this.lookups
      .items('households')
      .pipe(catchError(() => of([] as readonly LookupItem[])))
      .subscribe((items) => this.households.set(items));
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

  // ---- Phê duyệt, Từ chối ----
  /** Phê duyệt…: hộp `ask` nêu hậu quả (chưa trừ kho); xong thì toast nêu số phiếu xuất vừa sinh (VTCP-AC-03.3). */
  protected approve(r: Requisition): void {
    const params = { docNo: r.docNo, household: r.householdName };
    const t = (key: string, p: object = params): string => this.translate.instant(key, p) as string;
    this.post.ask({
      severity: 'ask',
      title: t(k('approve.title')),
      message: t(k('approve.message')),
      confirmLabel: t(k('approve.confirm')),
      blockedTitle: t(k('approve.blocked'), params),
      blockedCodes: [REQUISITION_ERROR.alreadyProcessed],
      run: () => this.service.approve(r.id),
      success: (result) => t(k('toast.approved'), { docNo: result.issueDocNo ?? '' }),
      done: () => this.afterProcessed(r.id),
      afterBlocked: () => this.afterProcessed(r.id),
    });
  }

  /** Từ chối…: hộp lý do bắt buộc (≤ 500), nút mang tên hành động; không sinh phiếu xuất. */
  protected rejectRequest(r: Requisition): void {
    const t = (key: string, p?: object): string => this.translate.instant(key, p) as string;
    this.reason.ask({
      title: t(k('reject.title'), { docNo: r.docNo }),
      message: t(k('reject.message')),
      label: t(k('reject.label')),
      confirmLabel: t(k('reject.confirm')),
      closeLabel: t('chung.dong'),
      run: (text) => this.service.reject(r.id, text),
      success: t(k('toast.rejected'), { docNo: r.docNo }),
      done: () => this.afterProcessed(r.id),
      notFoundCode: REQUISITION_ERROR.notFound,
      handleFailure: (err) => {
        if (
          err instanceof ApiFailureError &&
          err.body?.error.code === REQUISITION_ERROR.alreadyProcessed
        ) {
          this.dialogs
            .notify({
              title: t(k('reject.title'), { docNo: r.docNo }),
              message: dichLoi(this.translate, err.body, err.status),
              tone: 'warning',
            })
            .subscribe();
          return true;
        }
        return false;
      },
    });
  }

  /** Sau khi xử lý (hay bị người khác xử lý trước): lưới tải lại, hộp xem đang mở tải lại phiếu (mất hai nút duyệt). */
  private afterProcessed(id: string): void {
    this.reload();
    if (this.viewing()?.id === id) {
      this.service.get(id).subscribe({ next: (r) => this.viewing.set(r), error: () => this.closeView() });
    }
  }
}

interface RouteState {
  readonly segment: string;
  readonly diary: string | null;
}
