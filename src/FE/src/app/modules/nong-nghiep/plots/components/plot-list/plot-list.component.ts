import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnInit,
  TemplateRef,
  computed,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { catchError, of } from 'rxjs';

import { AuthService } from '../../../../../core/auth/auth.service';
import { ListStateStore } from '../../../../../core/list/list-state.store';
import { CoreButton } from '../../../../../shared/components/button/public-api';
import type { CoreComboboxOption } from '../../../../../shared/components/combobox/public-api';
import {
  CoreDataGrid,
  CoreDataGridCell,
  type DataGridRowContext,
} from '../../../../../shared/components/data-grid/public-api';
import { CoreDialogConfirm } from '../../../../../shared/components/dialog-host/dialog-confirm.component';
import { CoreEmptyState } from '../../../../../shared/components/empty-state/public-api';
import { CoreFilter, CoreFilterChips } from '../../../../../shared/components/filter/public-api';
import { CoreIcon } from '../../../../../shared/components/icon/public-api';
import { CoreFill } from '../../../../../shared/components/layout/public-api';
import { CoreChipKhoa } from '../../../../../shared/components/list-view/chip-khoa.component';
import { focusKhiMoDanhSach } from '../../../../../shared/components/list-view/list-view-focus';
import { CoreMenuList } from '../../../../../shared/components/menu-list/menu-list.component';
import type { UiMenuItem } from '../../../../../shared/components/menu-list/ui-menu-item';
import { CoreMenuTrigger } from '../../../../../shared/components/menu/public-api';
import { CoreTag } from '../../../../../shared/components/tag/public-api';
import type {
  ToolbarActionEvent,
  ToolbarConfig,
} from '../../../../../shared/components/toolbar/public-api';
import { CoreTooltip } from '../../../../../shared/components/tooltip/public-api';
import { DisplayTextPipe, DisplayUnitPipe } from '../../../../../shared/pipes/format/format-pipes';
import { ListFilterPanelComponent } from '../../../shared/components/list-filter-panel/list-filter-panel.component';
import { addressText } from '../../../shared/models/address.model';
import {
  CATALOG_STATUS_LABEL_KEY,
  CATALOG_STATUS_TONE,
} from '../../../shared/models/catalog.model';
import type { LookupItem } from '../../../shared/models/lookup.model';
import { nongNghiepPermission } from '../../../shared/models/nong-nghiep-resources';
import { LookupOptionsService } from '../../../shared/services/lookup-options.service';
import { ConfirmActionStore } from '../../../shared/state/confirm-action.store';
import { HouseholdScopeStore } from '../../../shared/state/household-scope.store';
import { activeOptions, scopeChips } from '../../../shared/state/list-chrome';
import { ListFilterState } from '../../../shared/state/list-filter.state';
import { lookupComboOptions } from '../../../shared/state/lookup-combo';
import { plotColumns } from '../../models/plot-columns';
import type { Plot } from '../../models/plot.model';
import { PlotsService } from '../../services/plots.service';
import { PlotActions } from '../../state/plot-actions';
import { PlotDialogStore } from '../../state/plot-dialog.store';
import { PlotDialogComponent } from '../plot-dialog/plot-dialog.component';
import { PlotViewDialogComponent } from '../plot-view-dialog/plot-view-dialog.component';

const ACTION_ADD = 'add';
const k = (path: string): string => `nongNghiep.plots.${path}`;

const ALL_FILTERS = [
  { key: 'householdId', labelKey: k('filter.household') },
  { key: 'productionGroupId', labelKey: k('filter.group') },
  { key: 'isActive', labelKey: 'nongNghiep.chung.trangThai.nhan' },
] as const;

/**
 * Danh sách vườn — `Design/Screens/50-nong-nghiep-nong-ho-vuon.md`, mục *Danh sách vườn*. MỘT lưới, hai nơi dùng: màn riêng
 * ở menu *Vận hành sản xuất* (có cột và ô lọc *Nhóm sản xuất*) và tab *Vườn* của chi tiết nhóm (`groupId` cố định: bỏ cột và
 * ô lọc Nhóm, ô lọc Nông hộ chỉ hộ của nhóm, lưới không `fill`). Thêm / Sửa là hộp `md`, xem là hộp xem (K8); cột hành động
 * có ba nút `show`, `edit`, `overflow` (Ngừng hoạt động / Kích hoạt lại, Xoá). Người liên kết nông hộ chỉ thấy vườn của hộ
 * mình: ô lọc Nông hộ và Nhóm KHÔNG vẽ, có chip chỉ đọc, hộp Thêm điền sẵn và khoá ô Nông hộ (spec màn 51).
 * 🚧 Chưa nút Nhập (tệp nhập, VAC-US-04) — chờ card.
 */
@Component({
  selector: 'app-plot-list',
  imports: [
    TranslatePipe,
    CoreButton,
    CoreChipKhoa,
    CoreDataGrid,
    CoreDataGridCell,
    CoreDialogConfirm,
    CoreEmptyState,
    CoreFilter,
    CoreFilterChips,
    CoreIcon,
    CoreMenuList,
    CoreMenuTrigger,
    CoreTag,
    CoreTooltip,
    DisplayTextPipe,
    DisplayUnitPipe,
    ListFilterPanelComponent,
    PlotDialogComponent,
    PlotViewDialogComponent,
  ],
  hostDirectives: [CoreFill],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [ListStateStore, ConfirmActionStore, PlotDialogStore],
  templateUrl: './plot-list.component.html',
  styleUrl: './plot-list.component.scss',
})
export class PlotListComponent implements OnInit, AfterViewInit {
  /** Có: lưới trong tab của chi tiết nhóm (nhóm cố định). Không: màn riêng. */
  readonly groupId = input<string | null>(null);

  private readonly service = inject(PlotsService);
  private readonly store = inject<ListStateStore<Plot>>(ListStateStore);
  private readonly auth = inject(AuthService);
  private readonly translate = inject(TranslateService);
  private readonly lookups = inject(LookupOptionsService);
  private readonly scope = inject(HouseholdScopeStore);
  private readonly actions = inject(PlotActions);
  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  protected readonly confirm = inject(ConfirmActionStore);
  protected readonly dialog = inject(PlotDialogStore);

  protected readonly filterPanelId = 'plot-filter';
  protected readonly defaultSort = 'code';
  protected readonly statusLabel = CATALOG_STATUS_LABEL_KEY;
  protected readonly statusTone = CATALOG_STATUS_TONE;

  protected readonly scoped = this.scope.scoped;

  /** Màn riêng có cột Nhóm sản xuất; tab của nhóm thì bỏ (spec màn 50). */
  protected readonly columns = computed(() => plotColumns(this.groupId() === null));

  protected readonly list = this.store.connect(
    (q) => {
      const group = this.groupId();
      return this.service.list(
        group === null ? q : { ...q, filters: { ...q.filters, productionGroupId: group } },
      );
    },
    { rowKey: 'id' },
  );
  protected readonly rowKey = (p: Plot): string => p.id;

  private readonly can = (action: 'create' | 'update' | 'delete'): boolean =>
    this.auth.coQuyen(nongNghiepPermission('plots', action));
  protected readonly canCreate = computed(() => this.can('create'));
  protected readonly canUpdate = computed(() => this.can('update'));
  protected readonly canDelete = computed(() => this.can('delete'));

  private readonly households = signal<readonly LookupItem[]>([]);
  private readonly groups = signal<readonly LookupItem[]>([]);
  private optionsRequested = false;
  protected readonly filterOptions = computed<Record<string, readonly CoreComboboxOption[]>>(() => {
    const t = (key: string): string => this.translate.instant(key) as string;
    const inactiveText = t('nongNghiep.chung.trangThai.inactive');
    return {
      householdId: lookupComboOptions({
        items: this.households(),
        activeOnly: false,
        inactiveText,
      }),
      productionGroupId: lookupComboOptions({
        items: this.groups(),
        activeOnly: false,
        withCode: false,
        inactiveText,
      }),
      isActive: activeOptions(this.translate),
    };
  });
  protected readonly filter = new ListFilterState(
    this.store,
    ALL_FILTERS,
    this.translate,
    k('search.label'),
    (key) => this.filterOptions()[key] ?? [],
  );
  /** Ô lọc Nông hộ, Nhóm không vẽ với người liên kết (đã cố định); tab của nhóm bỏ ô Nhóm (spec màn 50, 51). */
  protected readonly panelDefs = computed(() => {
    if (this.scoped()) return ALL_FILTERS.filter((d) => d.key === 'isActive');
    return this.groupId() === null
      ? ALL_FILTERS
      : ALL_FILTERS.filter((d) => d.key !== 'productionGroupId');
  });

  protected readonly lockedChips = computed(() => scopeChips(this.scoped(), this.translate));
  protected readonly chipsTemplateOn = computed(
    () => this.filter.removableChips().length > 0 || this.lockedChips().length > 0,
  );

  /** Xem (hộp xem) — vườn đang mở. */
  protected readonly viewing = signal<Plot | null>(null);

  private readonly tplRowActions =
    viewChild.required<TemplateRef<DataGridRowContext<Plot>>>('tplRowActions');
  /** Cột hành động luôn có: nút `show` cần quyền Xem, mà người thấy màn thì có quyền Xem (K2). */
  protected readonly rowActions = computed(() => this.tplRowActions());

  protected readonly toolbarConfig = computed<ToolbarConfig>(() => ({
    search: { placeholderKey: k('search.label') },
    filter: true,
    primary: { id: ACTION_ADD, labelKey: k('action.add'), hidden: !this.canCreate() },
  }));

  protected readonly reload = (): void => this.list.reload({ keepPage: true });
  private readonly hooks = { saved: () => this.list.reload({ keepPage: true }) };

  ngOnInit(): void {
    // Màn riêng có cột Nhóm sản xuất: nạp danh sách nhóm để ghép tên; bộ lọc đã mang nông hộ thì nạp luôn nông hộ.
    // Đọc groupId ở đây (không ở constructor): đầu vào chỉ có giá trị sau khi cha gán.
    if (this.groupId() === null || this.filter.filters.applied()['householdId']) this.loadOptions();
  }

  ngAfterViewInit(): void {
    // Tab của chi tiết nhóm: focus ở lại trên dải tab, không nhảy xuống lưới (spec màn 49).
    if (this.groupId() === null) focusKhiMoDanhSach(this.host, this.list.isDefaultQuery);
  }

  /** Card không trả tên nhóm: ghép từ danh sách nhóm theo `productionGroupId` (cột Nhóm sản xuất, hộp xem). */
  protected groupName(p: Plot): string | null {
    return this.groups().find((g) => g.id === p.productionGroupId)?.name ?? null;
  }

  protected addressText(p: Plot): string {
    return addressText(p.address);
  }

  protected openFilter(): void {
    this.filter.open();
    this.loadOptions();
  }

  protected setFilter(e: { key: string; value: string | null }): void {
    this.filter.set(e.key, e.value);
  }

  protected onToolbar(e: ToolbarActionEvent): void {
    if (e.id === ACTION_ADD) this.openAdd();
  }

  /** Thêm: người liên kết điền sẵn và khoá nông hộ của mình; ở tab nhóm danh sách nông hộ chỉ hộ của nhóm. */
  protected openAdd(): void {
    const mine = this.scope.scope();
    this.dialog.openCreate(
      mine ? { householdId: mine.householdId, lockHousehold: true } : { groupId: this.groupId() },
      this.hooks,
    );
  }

  protected openEdit(p: Plot): void {
    this.dialog.openEdit(p, this.hooks);
  }

  /** [Sửa…] ở hộp xem: đóng hộp xem rồi mở hộp Sửa — không đổi nội dung tại chỗ (K8). */
  protected editFromView(): void {
    const p = this.viewing();
    this.viewing.set(null);
    if (p) this.openEdit(p);
  }

  protected menuItems(p: Plot): UiMenuItem[] {
    return this.actions.menuItems(p, { canUpdate: this.canUpdate(), canDelete: this.canDelete() });
  }

  protected onMenu(key: string, p: Plot): void {
    this.actions.select(key, p, this.confirm, this.reload);
  }

  private loadOptions(): void {
    if (this.optionsRequested) return;
    this.optionsRequested = true;
    const group = this.groupId();
    this.lookups
      .items('households', group === null ? {} : { productionGroupId: group })
      .pipe(catchError(() => of([] as readonly LookupItem[])))
      .subscribe((items) => this.households.set(items));
    if (group === null) {
      this.lookups
        .items('production-groups')
        .pipe(catchError(() => of([] as readonly LookupItem[])))
        .subscribe((items) => this.groups.set(items));
    }
  }
}
