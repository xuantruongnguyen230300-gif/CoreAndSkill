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
import { catchError, of } from 'rxjs';

import { ApiFailureError } from '../../../../../core/http/api-result.model';
import { dichLoiBatKy } from '../../../../../core/http/dich-loi';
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
import {
  CoreSegmented,
  type CoreSegmentedOption,
} from '../../../../../shared/components/segmented/public-api';
import { CoreTag } from '../../../../../shared/components/tag/public-api';
import type { ToolbarConfig } from '../../../../../shared/components/toolbar/public-api';
import { CoreTooltip } from '../../../../../shared/components/tooltip/public-api';
import {
  DisplayNumberPipe,
  DisplayTextPipe,
} from '../../../../../shared/pipes/format/format-pipes';
import { ListFilterPanelComponent } from '../../../shared/components/list-filter-panel/list-filter-panel.component';
import { dateText } from '../../../shared/models/date-text';
import type { LookupItem } from '../../../shared/models/lookup.model';
import { HARVEST_STATUS_TAGS } from '../../../shared/models/status-tags';
import { LookupOptionsService } from '../../../shared/services/lookup-options.service';
import { HouseholdScopeStore } from '../../../shared/state/household-scope.store';
import { groupScopeChips } from '../../../shared/state/list-chrome';
import { type ListFilterDef, ListFilterState } from '../../../shared/state/list-filter.state';
import { lookupComboOptions } from '../../../shared/state/lookup-combo';
import { unitLabel } from '../../../shared/state/summary-text';
import { HarvestViewDialogComponent } from '../../components/harvest-view-dialog/harvest-view-dialog.component';
import {
  HARVEST_MODES,
  type Harvest,
  type HarvestDetail,
  HARVEST_ERROR,
  type HarvestMode,
  type HarvestStatus,
  DEFAULT_HARVEST_MODE,
  harvestModeOf,
} from '../../models/harvest.model';
import { HarvestsService } from '../../services/harvests.service';

const k = (path: string): string => `nongNghiep.harvests.${path}`;
const STATUS_WIRE: Readonly<Record<string, HarvestStatus>> = {
  UPCOMING: 'upcoming',
  RUNNING: 'running',
  COMPLETED: 'completed',
};

const FILTERS: readonly ListFilterDef[] = [
  { key: 'period', labelKey: 'nongNghiep.chung.khoangNgay.nhan', kind: 'dateRange' },
  { key: 'seasonId', labelKey: k('filter.season') },
  { key: 'productionGroupId', labelKey: k('filter.group') },
  { key: 'status', labelKey: k('filter.status'), kind: 'multi' },
];

/**
 * Danh sách thu hoạch — `Design/Screens/67-nong-nghiep-thu-hoach.md`; khuôn C1 cộng dải chế độ xem `Segmented` (ngoại lệ 1 của spec
 * màn 66): *Thu hoạch theo kế hoạch* (mỗi dòng một lần thu hoạch = một kỳ dự báo) và *Thu hoạch khác* (mỗi dòng một mùa vụ), hai bộ
 * cột; chế độ nằm trên URL `mode=plan|other`, đổi chế độ về trang 1 và giữ từ khoá, bộ lọc chung. Bản đầu CHỈ XEM (`TH-AC-02.1`):
 * không Thêm, Sửa, Xoá; nút `show` mở hộp xem. Tài khoản liên kết nông hộ (cấp NHÓM, P3): chip chỉ đọc, không cột và ô lọc Nhóm.
 */
@Component({
  selector: 'app-harvest-list',
  imports: [
    HarvestViewDialogComponent,
    ListFilterPanelComponent,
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
  providers: [ListStateStore],
  templateUrl: './harvest-list.page.html',
  styleUrl: './harvest-list.page.scss',
})
export class HarvestListPage implements AfterViewInit {
  private readonly service = inject(HarvestsService);
  private readonly store = inject<ListStateStore<Harvest>>(ListStateStore);
  private readonly translate = inject(TranslateService);
  private readonly lookups = inject(LookupOptionsService);
  private readonly scope = inject(HouseholdScopeStore);
  private readonly dialogs = inject(DialogService);
  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  protected readonly filterPanelId = 'harvest-filter';
  protected readonly tags = HARVEST_STATUS_TAGS;
  protected readonly defaultSort = 'startDate';

  protected readonly list = this.store.connect((q) => this.service.list(q), { rowKey: 'id' });
  /** Khoá dòng gồm chế độ: hai chế độ có thể trùng `id` (kỳ dự báo và mùa vụ là hai thực thể). */
  protected readonly rowKey = (h: Harvest): string => `${h.mode}:${h.id}`;
  protected readonly sortDescending = computed(() =>
    this.list.sortBy() ? this.list.sortDescending() : true,
  );

  protected readonly scoped = this.scope.scoped;
  protected readonly mode = computed<HarvestMode>(() =>
    harvestModeOf(this.list.query().filters['mode']),
  );
  protected readonly modeOptions = computed<CoreSegmentedOption<HarvestMode>[]>(() =>
    HARVEST_MODES.map((m) => ({
      value: m,
      label: this.translate.instant(k(`mode.${m}`)) as string,
    })),
  );

  /** Hai bộ cột (spec màn 67): theo kế hoạch có Lần thu hoạch; khác có Nhóm sản xuất (không vẽ với Nông hộ). */
  protected readonly columns = computed<readonly DataGridColumn[]>(() => {
    const plan = this.mode() === 'plan';
    const lead: DataGridColumn = plan
      ? {
          key: 'roundNo',
          labelKey: k('column.round'),
          identifier: true,
          sortable: true,
          grow: true,
          width: '16rem',
        }
      : this.scoped()
        ? {
            key: 'seasonName',
            labelKey: k('column.season'),
            identifier: true,
            sortable: true,
            grow: true,
            width: '18rem',
          }
        : {
            key: 'productionGroupName',
            labelKey: k('column.group'),
            identifier: true,
            sortable: true,
            grow: true,
            width: '18rem',
          };
    return [
      lead,
      ...(plan || !this.scoped()
        ? [{ key: 'seasonName', labelKey: k('column.season'), sortable: true, width: '16rem' }]
        : []),
      { key: 'startDate', labelKey: k('column.startDate'), sortable: true, width: '11rem' },
      { key: 'endDate', labelKey: k('column.endDate'), sortable: true, width: '11rem' },
      {
        key: 'householdCount',
        labelKey: k('column.householdCount'),
        sortable: true,
        align: 'end',
        width: '10rem',
      },
      { key: 'roundCount', labelKey: k('column.roundCount'), align: 'end', width: '10rem' },
      {
        key: 'forecastQuantity',
        labelKey: k('column.forecast'),
        sortable: true,
        align: 'end',
        width: '13rem',
      },
      {
        key: 'purchasedQuantity',
        labelKey: k('column.purchased'),
        sortable: true,
        align: 'end',
        width: '13rem',
      },
      { key: 'status', labelKey: k('column.status'), sortable: true, width: '12rem' },
    ];
  });

  // ---- bộ lọc ----
  private readonly groups = signal<readonly LookupItem[]>([]);
  private readonly seasons = signal<readonly LookupItem[]>([]);
  private optionsRequested = false;
  private readonly filterOptionsMap = computed<Record<string, readonly CoreComboboxOption[]>>(
    () => {
      const t = (key: string): string => this.translate.instant(key) as string;
      const inactiveText = t('nongNghiep.chung.trangThai.inactive');
      return {
        productionGroupId: lookupComboOptions({
          items: this.groups(),
          activeOnly: false,
          withCode: false,
          inactiveText,
        }),
        seasonId: lookupComboOptions({
          items: this.seasons(),
          activeOnly: false,
          withCode: false,
          inactiveText,
        }),
        status: Object.entries(STATUS_WIRE).map(([wire, status]) => ({
          key: wire,
          label: t(HARVEST_STATUS_TAGS[status].labelKey),
        })),
      };
    },
  );
  protected readonly filterOptions = this.filterOptionsMap;
  protected readonly filter = new ListFilterState(
    this.store,
    this.scope.scoped() ? FILTERS.filter((f) => f.key !== 'productionGroupId') : FILTERS,
    this.translate,
    k('search.label'),
    (key) => this.filterOptionsMap()[key] ?? [],
  );
  protected readonly lockedChips = computed(() => groupScopeChips(this.scoped(), this.translate));
  protected readonly chipsTemplateOn = computed(
    () => this.filter.removableChips().length > 0 || this.lockedChips().length > 0,
  );

  private readonly tplRowActions =
    viewChild.required<TemplateRef<DataGridRowContext<Harvest>>>('tplRowActions');
  /** Cột hành động luôn có: MỘT nút `show` mở hộp xem (bản đầu chỉ xem). */
  protected readonly rowActions = computed(() => this.tplRowActions());
  protected readonly toolbarConfig = computed<ToolbarConfig>(() => ({
    search: { placeholderKey: k('search.label') },
    filter: true,
  }));

  protected readonly viewing = signal<HarvestDetail | null>(null);
  /** Dòng đang đọc chi tiết: nút `show` của dòng đó `loading` trước khi hộp mở (K8). */
  protected readonly loadingKey = signal<string | null>(null);
  protected readonly reload = (): void => this.list.reload({ keepPage: true });

  constructor() {
    const applied = this.filter.filters.applied();
    if (applied['productionGroupId'] || applied['seasonId']) this.loadOptions();
  }

  ngAfterViewInit(): void {
    focusKhiMoDanhSach(this.host, this.list.isDefaultQuery);
  }

  /** Đổi chế độ: về trang 1, giữ từ khoá và bộ lọc chung, bỏ cột sắp xếp (hai chế độ có bộ cột khác nhau). */
  protected setMode(mode: HarvestMode): void {
    if (mode === this.mode()) return;
    const q = this.list.query();
    this.store.applyQuery({
      filters: { ...q.filters, mode: mode === DEFAULT_HARVEST_MODE ? '' : mode },
      sort: { sortBy: null, sortDescending: false },
    });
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

  /** "Xoá tìm kiếm và bộ lọc": giữ chế độ xem (không phải điều kiện lọc). */
  protected clearAll(): void {
    const mode = this.list.query().filters['mode'];
    this.store.applyQuery({ searchText: '', filters: mode ? { mode } : {} });
  }

  protected date(iso: string): string {
    return dateText(iso);
  }

  /**
   * Nút `show`: đọc chi tiết (kèm sản lượng theo nông hộ) rồi mở hộp; `mode` đi kèm vì id kỳ dự báo và id mùa vụ cùng dạng uuid.
   * Dòng đã mất hay ngoài phạm vi (404): hộp không mở, hộp thông báo rồi danh sách tải lại (CH-TB-11).
   */
  protected openView(h: Harvest): void {
    if (this.loadingKey() !== null) return;
    this.loadingKey.set(this.rowKey(h));
    this.service.get(h.id, h.mode).subscribe({
      next: (detail) => {
        this.loadingKey.set(null);
        this.viewing.set(detail);
      },
      error: (err: unknown) => {
        this.loadingKey.set(null);
        const notFound =
          err instanceof ApiFailureError && err.body?.error.code === HARVEST_ERROR.notFound;
        if (!notFound) return;
        this.dialogs
          .notify({
            title: this.translate.instant('nongNghiep.chung.khongConTonTai.title') as string,
            message: dichLoiBatKy(this.translate, err) ?? '',
            tone: 'warning',
          })
          .subscribe(() => this.reload());
      },
    });
  }

  protected unit(code: string | null): string {
    return code ? unitLabel(this.translate, code) : '';
  }

  private loadOptions(): void {
    if (this.optionsRequested) return;
    this.optionsRequested = true;
    const load = (
      resource: 'production-groups' | 'seasons',
      target: (items: readonly LookupItem[]) => void,
    ): void => {
      this.lookups
        .items(resource)
        .pipe(catchError(() => of([] as readonly LookupItem[])))
        .subscribe(target);
    };
    if (!this.scoped()) load('production-groups', (items) => this.groups.set(items));
    load('seasons', (items) => this.seasons.set(items));
  }
}
