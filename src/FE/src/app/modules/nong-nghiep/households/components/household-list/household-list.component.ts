import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  TemplateRef,
  computed,
  inject,
  input,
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
import {
  DisplayNumberPipe,
  DisplayTextPipe,
  DisplayUnitPipe,
} from '../../../../../shared/pipes/format/format-pipes';
import { BoardDialogComponent } from '../../../management-boards/components/board-dialog/board-dialog.component';
import { BoardDialogStore } from '../../../management-boards/state/board-dialog.store';
import { ListFilterPanelComponent } from '../../../shared/components/list-filter-panel/list-filter-panel.component';
import { addressText } from '../../../shared/models/address.model';
import {
  CATALOG_STATUS_LABEL_KEY,
  CATALOG_STATUS_TONE,
} from '../../../shared/models/catalog.model';
import type { LookupItem } from '../../../shared/models/lookup.model';
import {
  nongNghiepPermission,
  nongNghiepRoute,
} from '../../../shared/models/nong-nghiep-resources';
import { LookupOptionsService } from '../../../shared/services/lookup-options.service';
import { ConfirmActionStore } from '../../../shared/state/confirm-action.store';
import { ExportStore } from '../../../shared/state/export.store';
import { HouseholdScopeStore } from '../../../shared/state/household-scope.store';
import { activeOptions, scopeChips } from '../../../shared/state/list-chrome';
import { ListFilterState } from '../../../shared/state/list-filter.state';
import { lookupComboOptions } from '../../../shared/state/lookup-combo';
import type { Household } from '../../models/household.model';
import { HouseholdsService } from '../../services/households.service';
import { householdColumns } from '../../models/household-columns';
import { HouseholdMenu } from '../../state/household-menu';

const ACTION_ADD = 'add';
const ACTION_EXPORT = 'export';
const ROUTE = nongNghiepRoute('households');
const k = (path: string): string => `nongNghiep.households.${path}`;

const ALL_FILTERS = [
  { key: 'productionGroupId', labelKey: k('filter.group') },
  { key: 'isActive', labelKey: 'nongNghiep.chung.trangThai.nhan' },
] as const;

/**
 * Danh sách nông hộ — `Design/Screens/50-nong-nghiep-nong-ho-vuon.md`, mục *Danh sách nông hộ*. MỘT lưới, hai nơi dùng: màn
 * riêng ở menu *Vận hành sản xuất* (có cột và ô lọc *Nhóm sản xuất*) và tab *Nông hộ* của chi tiết nhóm (`groupId` cố định:
 * bỏ cột và ô lọc Nhóm, Thêm điền sẵn nhóm, Xuất chỉ hộ của nhóm, lưới không `fill`). Lối vào chi tiết là liên kết ở ô Tên
 * (chi tiết là trang). Menu `…` của dòng: Gán vai trò ban quản lý…, Loại bỏ khỏi nhóm, Ngừng hoạt động / Kích hoạt lại, Xoá
 * — mỗi mục một khoá. Người liên kết nông hộ chỉ đọc (spec màn 51): không Thêm, Sửa, menu `…`, có chip chỉ đọc.
 */
@Component({
  selector: 'app-household-list',
  imports: [
    RouterLink,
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
    DisplayNumberPipe,
    DisplayTextPipe,
    DisplayUnitPipe,
    BoardDialogComponent,
    ListFilterPanelComponent,
  ],
  hostDirectives: [CoreFill],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [ListStateStore, ConfirmActionStore, BoardDialogStore, ExportStore],
  templateUrl: './household-list.component.html',
  styleUrl: './household-list.component.scss',
})
export class HouseholdListComponent implements AfterViewInit {
  /** Có: lưới trong tab của chi tiết nhóm (nhóm cố định). Không: màn riêng. */
  readonly groupId = input<string | null>(null);

  private readonly service = inject(HouseholdsService);
  private readonly store = inject<ListStateStore<Household>>(ListStateStore);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly translate = inject(TranslateService);
  private readonly lookups = inject(LookupOptionsService);
  private readonly scope = inject(HouseholdScopeStore);
  private readonly menu = inject(HouseholdMenu);
  private readonly exporter = inject(ExportStore);
  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  protected readonly confirm = inject(ConfirmActionStore);
  protected readonly board = inject(BoardDialogStore);

  protected readonly route = ROUTE;
  protected readonly filterPanelId = 'household-filter';
  protected readonly statusLabel = CATALOG_STATUS_LABEL_KEY;
  protected readonly statusTone = CATALOG_STATUS_TONE;
  protected readonly defaultSort = 'code';

  /** Màn riêng có cột Nhóm sản xuất; tab của nhóm thì bỏ (spec màn 50). */
  protected readonly columns = computed(() => householdColumns(this.groupId() === null));

  protected readonly list = this.store.connect(
    (q) => {
      const group = this.groupId();
      return this.service.list(
        group === null ? q : { ...q, filters: { ...q.filters, productionGroupId: group } },
      );
    },
    { rowKey: 'id' },
  );
  protected readonly rowKey = (h: Household): string => h.id;

  /** Người dùng liên kết nông hộ: chỉ đọc (spec màn 51, bảng phạm vi). */
  protected readonly scoped = this.scope.scoped;
  private readonly can = (action: 'create' | 'update' | 'delete' | 'export'): boolean =>
    this.auth.coQuyen(nongNghiepPermission('households', action));
  protected readonly canCreate = computed(() => this.can('create') && !this.scoped());
  protected readonly canUpdate = computed(() => this.can('update') && !this.scoped());
  protected readonly canDelete = computed(() => this.can('delete') && !this.scoped());
  private readonly canExport = computed(() => this.can('export'));
  private readonly canAssign = computed(
    () => this.auth.coQuyen(nongNghiepPermission('management-boards', 'create')) && !this.scoped(),
  );

  private readonly groups = signal<readonly LookupItem[]>([]);
  private groupsRequested = false;
  protected readonly filterOptions = computed<Record<string, readonly CoreComboboxOption[]>>(
    () => ({
      productionGroupId: lookupComboOptions({
        items: this.groups(),
        activeOnly: false,
        inactiveText: this.translate.instant('nongNghiep.chung.trangThai.inactive') as string,
      }),
      isActive: activeOptions(this.translate),
    }),
  );
  protected readonly filter = new ListFilterState(
    this.store,
    ALL_FILTERS,
    this.translate,
    k('search.label'),
    (key) => this.filterOptions()[key] ?? [],
  );
  /** Tab của nhóm bỏ ô lọc Nhóm sản xuất. */
  protected readonly panelDefs = computed(() =>
    this.groupId() === null ? ALL_FILTERS : ALL_FILTERS.filter((d) => d.key === 'isActive'),
  );

  protected readonly lockedChips = computed(() => scopeChips(this.scoped(), this.translate));
  protected readonly chipsTemplateOn = computed(
    () => this.filter.removableChips().length > 0 || this.lockedChips().length > 0,
  );

  private readonly tplRowActions =
    viewChild.required<TemplateRef<DataGridRowContext<Household>>>('tplRowActions');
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

  protected readonly reload = (): void => this.list.reload({ keepPage: true });

  constructor() {
    // Liên kết đã mang bộ lọc nhóm thì nạp danh mục để chip có tên.
    if (this.filter.filters.applied()['productionGroupId']) this.loadGroups();
  }

  ngAfterViewInit(): void {
    // Tab của chi tiết nhóm: focus ở lại trên dải tab, không nhảy xuống lưới (spec màn 49).
    if (this.groupId() === null) focusKhiMoDanhSach(this.host, this.list.isDefaultQuery);
  }

  protected addressText(h: Household): string {
    return addressText(h.address);
  }

  protected openFilter(): void {
    this.filter.open();
    this.loadGroups();
  }

  protected setFilter(e: { key: string; value: string | null }): void {
    this.filter.set(e.key, e.value);
  }

  protected onToolbar(e: ToolbarActionEvent): void {
    if (e.id === ACTION_ADD) this.openAdd();
    else if (e.id === ACTION_EXPORT) {
      const q = this.list.query();
      const group = this.groupId();
      this.exporter.run(
        'households',
        {
          searchText: q.searchText,
          sortBy: q.sortBy,
          sortDescending: q.sortDescending,
          filters: group === null ? q.filters : { ...q.filters, productionGroupId: group },
        },
        this.list.totalCount(),
        k('export.success'),
      );
    }
  }

  /** Thêm: ở tab của nhóm điền sẵn nhóm bằng `?group=<id>` (vẫn sửa được). */
  protected openAdd(): void {
    const group = this.groupId();
    void this.router.navigate([ROUTE, 'new'], group === null ? {} : { queryParams: { group } });
  }

  protected menuItems(h: Household): UiMenuItem[] {
    return this.menu.items(h, {
      canAssign: this.canAssign(),
      canUpdate: this.canUpdate(),
      canDelete: this.canDelete(),
    });
  }

  protected onMenu(key: string, h: Household): void {
    this.menu.select(key, h, { confirm: this.confirm, board: this.board, reload: this.reload });
  }

  private loadGroups(): void {
    if (this.groupsRequested) return;
    this.groupsRequested = true;
    this.lookups
      .items('production-groups')
      .pipe(catchError(() => of([] as readonly LookupItem[])))
      .subscribe((items) => this.groups.set(items));
  }
}
