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
import { CoreDialogConfirm } from '../../../../../shared/components/dialog-host/dialog-confirm.component';
import { CoreEmptyState } from '../../../../../shared/components/empty-state/public-api';
import { CoreFilter, CoreFilterChips } from '../../../../../shared/components/filter/public-api';
import { CoreIcon } from '../../../../../shared/components/icon/public-api';
import { CoreFill } from '../../../../../shared/components/layout/public-api';
import { CoreChipKhoa } from '../../../../../shared/components/list-view/chip-khoa.component';
import type { ChipLoc } from '../../../../../shared/components/list-view/chip-loc';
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
  DisplayUnitPipe,
} from '../../../../../shared/pipes/format/format-pipes';
import { ListFilterPanelComponent } from '../../../shared/components/list-filter-panel/list-filter-panel.component';
import {
  CATALOG_STATUS_LABEL_KEY,
  CATALOG_STATUS_TONE,
} from '../../../shared/models/catalog.model';
import type { LookupItem } from '../../../shared/models/lookup.model';
import {
  nongNghiepPermission,
  nongNghiepRoute,
} from '../../../shared/models/nong-nghiep-resources';
import {
  PRODUCTION_STANDARDS,
  standardLabelKey,
} from '../../../shared/models/production-standards';
import { addressText } from '../../../shared/models/address.model';
import { LookupOptionsService } from '../../../shared/services/lookup-options.service';
import { AdministrativeUnitsStore } from '../../../shared/state/administrative-units.store';
import { ConfirmActionStore } from '../../../shared/state/confirm-action.store';
import { ListFilterState } from '../../../shared/state/list-filter.state';
import { lookupComboOptions } from '../../../shared/state/lookup-combo';
import { HouseholdScopeStore } from '../../../shared/state/household-scope.store';
import type { ProductionGroup } from '../../models/production-group.model';
import { ProductionGroupsService } from '../../services/production-groups.service';
import { ProductionGroupActions } from '../../state/production-group-actions';

const ACTION_ADD = 'add';
const ROUTE = nongNghiepRoute('production-groups');
const k = (path: string): string => `nongNghiep.productionGroups.${path}`;

/** Mười hai cột của spec màn 49 (mục *Danh sách nhóm sản xuất*); sắp xếp được: Mã, Tên. Khoá cột = tên `sortBy`. */
const COLUMNS: readonly DataGridColumn[] = [
  {
    key: 'code',
    labelKey: k('column.code'),
    identifier: true,
    sortable: true,
    width: '11rem',
  },
  { key: 'name', labelKey: k('column.name'), grow: true, sortable: true, width: '16rem' },
  { key: 'field', labelKey: k('column.field'), width: '8rem' },
  { key: 'cropSpecies', labelKey: k('column.cropSpecies'), width: '11rem' },
  { key: 'standard', labelKey: k('column.standard'), width: '10rem' },
  { key: 'address', labelKey: k('column.address'), width: '18rem' },
  { key: 'plantingAreaCode', labelKey: k('column.plantingAreaCode'), width: '10rem' },
  { key: 'householdCount', labelKey: k('column.householdCount'), align: 'end', width: '9rem' },
  {
    key: 'productionCapacity',
    labelKey: k('column.productionCapacity'),
    align: 'end',
    width: '11rem',
  },
  { key: 'visibility', labelKey: k('column.visibility'), width: '10rem' },
  { key: 'status', labelKey: 'nongNghiep.chung.trangThai.nhan', width: '10rem' },
];

const FILTERS = [
  { key: 'cropSpeciesId', labelKey: k('filter.cropSpecies') },
  { key: 'standard', labelKey: k('filter.standard') },
  { key: 'provinceCode', labelKey: k('filter.province') },
  { key: 'isPublic', labelKey: k('filter.visibility') },
  { key: 'isActive', labelKey: 'nongNghiep.chung.trangThai.nhan' },
] as const;

/**
 * Danh sách nhóm sản xuất — `Design/Screens/49-nong-nghiep-nhom-san-xuat.md`, mục *Danh sách nhóm sản xuất*; khuôn
 * `Templates/ListScreen.md`. Khác khuôn danh mục: không *Nguồn dữ liệu*, không Nhập/Xuất, chi tiết là TRANG — lối vào là
 * liên kết ở ô Mã. Thiếu khoá thì nút ẨN (CH-BR-08); người dùng liên kết nông hộ thì chỉ đọc (không Thêm, Sửa, Xoá) và có
 * chip chỉ đọc "Chỉ dữ liệu của nông hộ tôi" (spec màn 51). Số nông hộ, năng lực do máy chủ tính.
 */
@Component({
  selector: 'app-production-group-list',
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
    CorePageHeader,
    CoreTag,
    CoreTooltip,
    DisplayNumberPipe,
    DisplayTextPipe,
    DisplayUnitPipe,
    ListFilterPanelComponent,
  ],
  hostDirectives: [CoreFill],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [ListStateStore, ConfirmActionStore],
  templateUrl: './production-group-list.page.html',
  styleUrl: './production-group-list.page.scss',
})
export class ProductionGroupListPage implements AfterViewInit {
  private readonly service = inject(ProductionGroupsService);
  private readonly store = inject<ListStateStore<ProductionGroup>>(ListStateStore);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly translate = inject(TranslateService);
  private readonly lookups = inject(LookupOptionsService);
  private readonly units = inject(AdministrativeUnitsStore);
  private readonly scope = inject(HouseholdScopeStore);
  private readonly actions = inject(ProductionGroupActions);
  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  protected readonly confirm = inject(ConfirmActionStore);

  protected readonly columns = COLUMNS;
  protected readonly defaultSort = 'code';
  protected readonly filterPanelId = 'production-group-filter';
  protected readonly route = ROUTE;
  protected readonly statusLabel = CATALOG_STATUS_LABEL_KEY;
  protected readonly statusTone = CATALOG_STATUS_TONE;

  protected readonly list = this.store.connect((q) => this.service.list(q), { rowKey: 'id' });
  protected readonly rowKey = (g: ProductionGroup): string => g.id;

  /** Người dùng liên kết nông hộ chỉ đọc (spec màn 51, bảng phạm vi). */
  protected readonly scoped = this.scope.scoped;
  protected readonly canCreate = computed(
    () => this.auth.coQuyen(nongNghiepPermission('production-groups', 'create')) && !this.scoped(),
  );
  protected readonly canUpdate = computed(
    () => this.auth.coQuyen(nongNghiepPermission('production-groups', 'update')) && !this.scoped(),
  );
  protected readonly canDelete = computed(
    () => this.auth.coQuyen(nongNghiepPermission('production-groups', 'delete')) && !this.scoped(),
  );

  private readonly species = signal<readonly LookupItem[]>([]);
  private speciesRequested = false;
  private readonly filterOptionsMap = computed<Record<string, readonly CoreComboboxOption[]>>(
    () => {
      const t = (key: string): string => this.translate.instant(key) as string;
      return {
        cropSpeciesId: lookupComboOptions({
          items: this.species(),
          activeOnly: false,
          withCode: false,
          inactiveText: t('nongNghiep.chung.trangThai.inactive'),
        }),
        standard: PRODUCTION_STANDARDS.map((code) => ({
          key: code,
          label: t(standardLabelKey(code)),
        })),
        provinceCode: this.units.provinces().map((p) => ({ key: p.code, label: p.name })),
        isPublic: [
          { key: 'true', label: t(k('visibility.public')) },
          { key: 'false', label: t(k('visibility.private')) },
        ],
        isActive: [
          { key: 'true', label: t('nongNghiep.chung.trangThai.active') },
          { key: 'false', label: t('nongNghiep.chung.trangThai.inactive') },
        ],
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

  /** Chip chỉ đọc của người dùng liên kết nông hộ — điều kiện hệ thống áp phải hiện (ListScreen.md §3 điều 2). */
  protected readonly lockedChips = computed<ChipLoc[]>(() =>
    this.scoped()
      ? [
          {
            key: 'scope',
            label: this.translate.instant('nongNghiep.chung.phamVi.nongHoCuaToi') as string,
            removable: false,
            lockReason: this.translate.instant('nongNghiep.chung.phamVi.lyDo') as string,
          },
        ]
      : [],
  );
  protected readonly chipsTemplateOn = computed(
    () => this.filter.removableChips().length > 0 || this.lockedChips().length > 0,
  );

  private readonly tplRowActions =
    viewChild.required<TemplateRef<DataGridRowContext<ProductionGroup>>>('tplRowActions');
  protected readonly rowActions = computed(() =>
    this.canUpdate() || this.canDelete() ? this.tplRowActions() : null,
  );

  protected readonly toolbarConfig = computed<ToolbarConfig>(() => ({
    search: { placeholderKey: k('search.label') },
    filter: true,
    primary: { id: ACTION_ADD, labelKey: k('action.add'), hidden: !this.canCreate() },
  }));

  protected readonly reload = (): void => this.list.reload({ keepPage: true });

  constructor() {
    // Địa chỉ liên kết đã mang bộ lọc thì nạp danh mục để chip có tên.
    const applied = this.filter.filters.applied();
    if (applied['cropSpeciesId']) this.loadSpecies();
    if (applied['provinceCode']) this.units.loadProvinces();
  }

  ngAfterViewInit(): void {
    focusKhiMoDanhSach(this.host, this.list.isDefaultQuery);
  }

  protected addressText(g: ProductionGroup): string {
    return addressText(g.address);
  }

  protected openFilter(): void {
    this.filter.open();
    this.units.loadProvinces();
    this.loadSpecies();
  }

  protected setFilter(e: { key: string; value: string | null }): void {
    this.filter.set(e.key, e.value);
  }

  protected onToolbar(e: ToolbarActionEvent): void {
    if (e.id === ACTION_ADD) {
      void this.router.navigate([ROUTE, 'new'], { queryParamsHandling: 'preserve' });
    }
  }

  protected askDelete(g: ProductionGroup): void {
    this.confirm.ask(this.actions.remove(g, this.reload));
  }

  private loadSpecies(): void {
    if (this.speciesRequested) return;
    this.speciesRequested = true;
    this.lookups
      .items('crop-species')
      .pipe(catchError(() => of([] as readonly LookupItem[])))
      .subscribe((items) => this.species.set(items));
  }
}
