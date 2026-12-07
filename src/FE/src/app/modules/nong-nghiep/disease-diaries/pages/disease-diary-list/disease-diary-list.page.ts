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
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { catchError, of, switchMap } from 'rxjs';

import { AuthService } from '../../../../../core/auth/auth.service';
import { ApiFailureError } from '../../../../../core/http/api-result.model';
import { ListStateStore } from '../../../../../core/list/list-state.store';
import { ToastService } from '../../../../../core/toast/toast.service';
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
import { ConfirmActionDialogComponent } from '../../../shared/components/confirm-action-dialog/confirm-action-dialog.component';
import { ListFilterPanelComponent } from '../../../shared/components/list-filter-panel/list-filter-panel.component';
import { dateText } from '../../../shared/models/date-text';
import type { LookupItem } from '../../../shared/models/lookup.model';
import { nongNghiepPermission } from '../../../shared/models/nong-nghiep-resources';
import { REQUISITION_STATUS_TAGS } from '../../../shared/models/status-tags';
import { LookupOptionsService } from '../../../shared/services/lookup-options.service';
import { ConfirmActionStore } from '../../../shared/state/confirm-action.store';
import { HouseholdScopeStore } from '../../../shared/state/household-scope.store';
import { scopeChips } from '../../../shared/state/list-chrome';
import { ListFilterState } from '../../../shared/state/list-filter.state';
import { lookupComboOptions } from '../../../shared/state/lookup-combo';
import { SeasonsService } from '../../../seasons/services/seasons.service';
import {
  DiseaseDiaryDetailDialogComponent,
  type RegulationCase,
} from '../../components/disease-diary-detail-dialog/disease-diary-detail-dialog.component';
import { DiseaseDiaryFormDialogComponent } from '../../components/disease-diary-form-dialog/disease-diary-form-dialog.component';
import {
  DIARY_ERROR,
  type DiseaseDiary,
  type RequisitionStatus,
} from '../../models/disease-diary.model';
import { DiseaseDiariesService } from '../../services/disease-diaries.service';
import { DiseaseDiaryActions } from '../../state/disease-diary-actions';
import { DiseaseDiaryFormStore } from '../../state/disease-diary-form.store';

const ACTION_ADD = 'add';
const k = (path: string): string => `nongNghiep.diseaseDiaries.${path}`;
/** Mã dây của trạng thái yêu cầu cấp phát (card §2) → khoá hiển thị. */
const REQUISITION_WIRE: Readonly<Record<string, RequisitionStatus>> = {
  NONE: 'none',
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected',
};

/** Sáu cột + hành động (spec màn 58); khoá cột = tên `sortBy` của card §2; sắp xếp được: Thời gian ghi nhận. */
const COLUMNS: readonly DataGridColumn[] = [
  {
    key: 'recordedDate',
    labelKey: k('column.recordedAt'),
    identifier: true,
    sortable: true,
    width: '14rem',
  },
  { key: 'household', labelKey: k('column.household'), width: '14rem' },
  { key: 'disease', labelKey: k('column.disease'), grow: true, width: '16rem' },
  { key: 'plot', labelKey: k('column.plot'), width: '12rem' },
  { key: 'season', labelKey: k('column.season'), width: '14rem' },
  { key: 'requisitionStatus', labelKey: k('column.requisitionStatus'), width: '18rem' },
];

const FILTERS = [
  { key: 'householdId', labelKey: k('filter.household') },
  { key: 'diseaseId', labelKey: k('filter.disease') },
  { key: 'seasonId', labelKey: k('filter.season') },
  { key: 'plotId', labelKey: k('filter.plot') },
  {
    key: 'recorded',
    labelKey: k('filter.recordedAt'),
    kind: 'dateRange',
    rangeKeys: ['recordedFrom', 'recordedTo'],
  },
  { key: 'requisitionStatus', labelKey: k('filter.requisitionStatus'), kind: 'multi' },
] as const;

/**
 * Danh sách nhật ký dịch bệnh — `Design/Screens/58-nong-nghiep-nhat-ky-dich-benh.md`, mục *Danh sách nhật ký*; khuôn Pha 2 (spec
 * màn 52, C1), KHÔNG dải tổng. Lối vào hộp xem là nút ở ô *Thời gian ghi nhận* và nút `show` (hai đường một việc). Không Sửa, không
 * Xoá (`NKDB-BR-06`); hành động hàng: `show` và `paper-plane` (Yêu cầu cấp phát — chỉ khi Không yêu cầu hay Từ chối và có quyền).
 * Sắp xếp mặc định Thời gian ghi nhận giảm dần. Tài khoản liên kết nông hộ: chip chỉ đọc, không cột và ô lọc *Nông hộ*; hộ Ngừng
 * hoạt động không thấy "Ghi nhật ký…" (spec màn 60).
 */
@Component({
  selector: 'app-disease-diary-list',
  imports: [
    ConfirmActionDialogComponent,
    DiseaseDiaryDetailDialogComponent,
    DiseaseDiaryFormDialogComponent,
    ListFilterPanelComponent,
    TranslatePipe,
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
  ],
  hostDirectives: [CoreFill],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [ListStateStore, ConfirmActionStore, DiseaseDiaryFormStore],
  templateUrl: './disease-diary-list.page.html',
  styleUrl: './disease-diary-list.page.scss',
})
export class DiseaseDiaryListPage implements AfterViewInit {
  private readonly service = inject(DiseaseDiariesService);
  private readonly seasonsService = inject(SeasonsService);
  private readonly store = inject<ListStateStore<DiseaseDiary>>(ListStateStore);
  private readonly auth = inject(AuthService);
  private readonly translate = inject(TranslateService);
  private readonly lookups = inject(LookupOptionsService);
  private readonly scope = inject(HouseholdScopeStore);
  private readonly actions = inject(DiseaseDiaryActions);
  private readonly toast = inject(ToastService);
  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  protected readonly confirm = inject(ConfirmActionStore);
  protected readonly form = inject(DiseaseDiaryFormStore);

  protected readonly defaultSort = 'recordedDate';
  protected readonly filterPanelId = 'diary-filter';
  protected readonly statusTags = REQUISITION_STATUS_TAGS;

  protected readonly list = this.store.connect((q) => this.service.list(q), { rowKey: 'id' });
  protected readonly rowKey = (d: DiseaseDiary): string => d.id;
  /** Chưa chọn cột sắp xếp thì danh sách đi theo Thời gian ghi nhận GIẢM dần (nhật ký mới nhất trước) — lưới cũng hiện đúng chiều đó. */
  protected readonly sortDescending = computed(() =>
    this.list.sortBy() ? this.list.sortDescending() : true,
  );

  // ---- phạm vi và quyền ----
  protected readonly scoped = this.scope.scoped;
  /** Hồ sơ nông hộ Ngừng hoạt động: không ghi nhật ký mới (spec màn 60, `P2-Q42`). */
  protected readonly householdInactive = computed(
    () => this.scoped() && !this.scope.householdActive(),
  );
  /** Ghi nhật ký và yêu cầu cấp phát cùng khoá `create` (card; Pha 3 sẽ tách). */
  private readonly hasCreate = computed(() =>
    this.auth.coQuyen(nongNghiepPermission('disease-diaries', 'create')),
  );
  protected readonly canCreate = computed(() => this.hasCreate() && !this.householdInactive());
  private readonly canRequest = this.hasCreate;

  // ---- bộ lọc ----
  private readonly households = signal<readonly LookupItem[]>([]);
  private readonly diseases = signal<readonly LookupItem[]>([]);
  private readonly seasons = signal<readonly LookupItem[]>([]);
  private readonly plots = signal<readonly LookupItem[]>([]);
  private optionsRequested = false;
  private readonly filterOptionsMap = computed<Record<string, readonly CoreComboboxOption[]>>(
    () => {
      const t = (key: string): string => this.translate.instant(key) as string;
      const inactiveText = t('nongNghiep.chung.trangThai.inactive');
      const combo = (items: readonly LookupItem[], withCode = true): CoreComboboxOption[] =>
        lookupComboOptions({ items, activeOnly: false, withCode, inactiveText });
      return {
        householdId: combo(this.households()),
        diseaseId: combo(this.diseases()),
        seasonId: combo(this.seasons(), false),
        plotId: combo(this.plots(), false),
        requisitionStatus: Object.entries(REQUISITION_WIRE).map(([wire, status]) => ({
          key: wire,
          label: t(REQUISITION_STATUS_TAGS[status].labelKey),
        })),
      };
    },
  );
  protected readonly filterOptions = this.filterOptionsMap;
  /** Tài khoản liên kết không có ô lọc *Nông hộ* (đã cố định). */
  private readonly filterDefs = computed(() =>
    this.scoped() ? FILTERS.filter((f) => f.key !== 'householdId') : FILTERS,
  );
  protected readonly filter = new ListFilterState(
    this.store,
    FILTERS,
    this.translate,
    k('search.label'),
    (key) => this.filterOptionsMap()[key] ?? [],
  );
  protected readonly panelDefs = this.filterDefs;

  /** Chip chỉ đọc của tài khoản liên kết nông hộ — điều kiện hệ thống áp phải hiện (ListScreen.md §3 điều 2). */
  protected readonly lockedChips = computed(() => scopeChips(this.scoped(), this.translate));
  protected readonly chipsTemplateOn = computed(
    () => this.filter.removableChips().length > 0 || this.lockedChips().length > 0,
  );

  private readonly tplRowActions =
    viewChild.required<TemplateRef<DataGridRowContext<DiseaseDiary>>>('tplRowActions');
  protected readonly rowActions = computed(() => this.tplRowActions());
  protected readonly columns = computed(() =>
    this.scoped() ? COLUMNS.filter((c) => c.key !== 'household') : COLUMNS,
  );

  protected readonly toolbarConfig = computed<ToolbarConfig>(() => ({
    search: { placeholderKey: k('search.label') },
    filter: true,
    primary: { id: ACTION_ADD, labelKey: k('action.add'), hidden: !this.canCreate() },
  }));

  // ---- hộp xem ----
  protected readonly viewing = signal<DiseaseDiary | null>(null);
  protected readonly regulationCase = signal<RegulationCase>('none');
  protected readonly openingId = signal<string | null>(null);
  protected readonly viewingCanRequest = computed(() => {
    const d = this.viewing();
    return d !== null && this.canRequestFor(d);
  });

  /** Tải lại danh sách (giữ trang). */
  protected readonly reload = (): void => this.list.reload({ keepPage: true });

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

  protected openAdd(): void {
    // Ghi xong về trang 1: nhật ký mới nhất đứng đầu (spec màn 58).
    this.form.openCreate({ saved: () => this.list.reload() });
  }

  protected date(iso: string): string {
    return dateText(iso);
  }

  /** `paper-plane`: chỉ khi Không yêu cầu hay Từ chối và có quyền (`NKDB-AC-04.1`, `04.3`). */
  protected canRequestFor(d: DiseaseDiary): boolean {
    return (
      this.canRequest() && (d.requisitionStatus === 'none' || d.requisitionStatus === 'rejected')
    );
  }

  protected startRequest(d: DiseaseDiary): void {
    this.confirm.ask(this.actions.requestRequisition(d, this.reload));
  }

  // ---- hộp xem: đọc chi tiết (kèm quy định) rồi mới mở ----
  protected openDetail(d: DiseaseDiary): void {
    this.openingId.set(d.id);
    this.service
      .get(d.id)
      .pipe(
        switchMap((fresh) => {
          if (fresh.regulation !== null) {
            this.regulationCase.set('match');
            return of(fresh);
          }
          // Không có quy định khớp: mùa vụ chưa chọn quy định, hay có chọn nhưng khác bệnh (card §0 chỉ trả `regulation` hay `null`).
          return this.seasonsService.get(fresh.seasonId).pipe(
            switchMap((season) => {
              this.regulationCase.set(season.regulationId === null ? 'none' : 'noMatch');
              return of(fresh);
            }),
            catchError(() => {
              this.regulationCase.set('noMatch');
              return of(fresh);
            }),
          );
        }),
      )
      .subscribe({
        next: (fresh) => {
          this.openingId.set(null);
          this.viewing.set(fresh);
        },
        error: (err: unknown) => this.openFailed(err),
      });
  }

  protected closeDetail(): void {
    this.viewing.set(null);
  }

  /** [Yêu cầu cấp phát vật tư…] ở chân hộp xem: đóng hộp xem rồi hỏi xác nhận. */
  protected requestFromDetail(): void {
    const d = this.viewing();
    this.viewing.set(null);
    if (d !== null) this.startRequest(d);
  }

  /** Nhật ký không còn tồn tại hay ngoài phạm vi: hộp không mở, danh sách tải lại (K12, `CH-TB-11`). */
  private openFailed(err: unknown): void {
    this.openingId.set(null);
    if (err instanceof ApiFailureError && err.body?.error.code === DIARY_ERROR.notFound) {
      this.toast.canhBao(this.translate.instant(k('detail.notFound')) as string);
      this.reload();
    }
  }

  /** Nạp danh mục cho bốn ô chọn của panel lọc, một lần khi mở panel. */
  private loadOptions(): void {
    if (this.optionsRequested) return;
    this.optionsRequested = true;
    const load = (
      resource: 'households' | 'diseases' | 'seasons' | 'plots',
      target: (items: readonly LookupItem[]) => void,
    ): void => {
      this.lookups
        .items(resource)
        .pipe(catchError(() => of([] as readonly LookupItem[])))
        .subscribe(target);
    };
    if (!this.scoped()) load('households', (items) => this.households.set(items));
    load('diseases', (items) => this.diseases.set(items));
    load('seasons', (items) => this.seasons.set(items));
    load('plots', (items) => this.plots.set(items));
  }
}
