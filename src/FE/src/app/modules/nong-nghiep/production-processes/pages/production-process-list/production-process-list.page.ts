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
import { ActivatedRoute, NavigationEnd, Router, RouterLink } from '@angular/router';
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
import type { UiMenuItem } from '../../../../../shared/components/menu-list/ui-menu-item';
import { CorePageHeader } from '../../../../../shared/components/page-header/public-api';
import { CoreTag } from '../../../../../shared/components/tag/public-api';
import type {
  ToolbarActionEvent,
  ToolbarConfig,
} from '../../../../../shared/components/toolbar/public-api';
import { CoreTooltip } from '../../../../../shared/components/tooltip/public-api';
import {
  DisplayDatePipe,
  DisplayNumberPipe,
  DisplayTextPipe,
} from '../../../../../shared/pipes/format/format-pipes';
import { ListFilterPanelComponent } from '../../../shared/components/list-filter-panel/list-filter-panel.component';
import type { LookupItem } from '../../../shared/models/lookup.model';
import {
  nongNghiepPermission,
  nongNghiepRoute,
} from '../../../shared/models/nong-nghiep-resources';
import {
  PRODUCTION_STANDARDS,
  standardLabelKey,
} from '../../../shared/models/production-standards';
import { LookupOptionsService } from '../../../shared/services/lookup-options.service';
import { AdministrativeUnitsStore } from '../../../shared/state/administrative-units.store';
import { ConfirmActionStore } from '../../../shared/state/confirm-action.store';
import { ListFilterState } from '../../../shared/state/list-filter.state';
import { lookupComboOptions } from '../../../shared/state/lookup-combo';
import { ProcessLibraryDialogComponent } from '../../components/process-library-dialog/process-library-dialog.component';
import type { ProcessStatus, ProductionProcess } from '../../models/production-process.model';
import { PROCESS_STATUS_TAGS } from '../../../shared/models/status-tags';
import { ProductionProcessesService } from '../../services/production-processes.service';
import { ProcessActions } from '../../state/process-actions';
import { ProcessLibraryStore } from '../../state/process-library.store';
import { RowMenuComponent } from '../../../shared/components/row-menu/row-menu.component';
import { ConfirmActionDialogComponent } from '../../../shared/components/confirm-action-dialog/confirm-action-dialog.component';

const ACTION_ADD = 'add';
const LINK_LIBRARY = 'library';
const ROUTE = nongNghiepRoute('production-processes');
const k = (path: string): string => `nongNghiep.productionProcesses.${path}`;
const STATUS_WIRE = ['DRAFT', 'ACTIVE', 'INACTIVE'] as const;
const STATUS_OF_WIRE: Readonly<Record<string, ProcessStatus>> = {
  DRAFT: 'draft',
  ACTIVE: 'active',
  INACTIVE: 'stopped',
};

const MENU_PUBLISH = 'publish';
const MENU_STOP = 'stop';
const MENU_DUPLICATE = 'duplicate';
const MENU_DELETE = 'delete';

/** Chín cột + hành động (spec màn 53, *Danh sách quy trình*); khoá cột sắp xếp được = tên `sortBy` của card §2. */
const COLUMNS: readonly DataGridColumn[] = [
  {
    key: 'name',
    labelKey: k('column.name'),
    identifier: true,
    sortable: true,
    grow: true,
    width: '18rem',
  },
  { key: 'field', labelKey: k('column.field'), width: '9rem' },
  { key: 'cropSpeciesName', labelKey: k('column.cropSpecies'), sortable: true, width: '12rem' },
  { key: 'standard', labelKey: k('column.standard'), sortable: true, width: '12rem' },
  { key: 'regions', labelKey: k('column.regions'), width: '14rem' },
  {
    key: 'publishedVersionNo',
    labelKey: k('column.version'),
    sortable: true,
    align: 'end',
    width: '9rem',
  },
  { key: 'updatedAt', labelKey: k('column.updatedAt'), sortable: true, width: '12rem' },
  { key: 'description', labelKey: k('column.description'), width: '16rem' },
  { key: 'status', labelKey: 'nongNghiep.chung.trangThai.nhan', sortable: true, width: '14rem' },
];

const FILTERS = [
  { key: 'cropSpeciesId', labelKey: k('filter.cropSpecies') },
  { key: 'standard', labelKey: k('filter.standard') },
  { key: 'provinceCode', labelKey: k('filter.region') },
  { key: 'status', labelKey: 'nongNghiep.chung.trangThai.nhan' },
] as const;

/**
 * Danh sách quy trình sản xuất — `Design/Screens/53-nong-nghiep-quy-trinh-san-xuat.md`, mục *Danh sách quy trình*; khuôn
 * `Templates/ListScreen.md` và khuôn Pha 2 (spec màn 52, C1): không cột Mã, không Nguồn dữ liệu; lối vào chi tiết là liên kết
 * ở ô tên; cột hành động có ngữ cảnh (`edit`, menu `…`: Xuất bản…, Dừng hoạt động…, Nhân bản, Xoá…) — mục không áp dụng cho
 * trạng thái hiện tại thì KHÔNG vẽ. Thư viện quy trình mẫu mở bằng tuyến con `library` (hộp trên danh sách). Quy trình là dữ
 * liệu chung của đơn vị nên không chip phạm vi nông hộ.
 */
@Component({
  selector: 'app-production-process-list',
  imports: [
    ConfirmActionDialogComponent,
    RowMenuComponent,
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
    DisplayDatePipe,
    DisplayNumberPipe,
    DisplayTextPipe,
    ListFilterPanelComponent,
    ProcessLibraryDialogComponent,
  ],
  hostDirectives: [CoreFill],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [ListStateStore, ConfirmActionStore, ProcessLibraryStore],
  templateUrl: './production-process-list.page.html',
  styleUrl: './production-process-list.page.scss',
})
export class ProductionProcessListPage implements AfterViewInit {
  private readonly service = inject(ProductionProcessesService);
  private readonly store = inject<ListStateStore<ProductionProcess>>(ListStateStore);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly translate = inject(TranslateService);
  private readonly lookups = inject(LookupOptionsService);
  private readonly units = inject(AdministrativeUnitsStore);
  private readonly actions = inject(ProcessActions);
  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  protected readonly confirm = inject(ConfirmActionStore);
  protected readonly library = inject(ProcessLibraryStore);

  protected readonly columns = COLUMNS;
  protected readonly defaultSort = 'name';
  protected readonly filterPanelId = 'production-process-filter';
  protected readonly route_ = ROUTE;
  protected readonly statusTags = PROCESS_STATUS_TAGS;

  protected readonly list = this.store.connect((q) => this.service.list(q), { rowKey: 'id' });
  protected readonly rowKey = (p: ProductionProcess): string => p.id;

  protected readonly canCreate = computed(() =>
    this.auth.coQuyen(nongNghiepPermission('production-processes', 'create')),
  );
  protected readonly canUpdate = computed(() =>
    this.auth.coQuyen(nongNghiepPermission('production-processes', 'update')),
  );
  private readonly canDelete = computed(() =>
    this.auth.coQuyen(nongNghiepPermission('production-processes', 'delete')),
  );
  protected readonly canLibrary = computed(() =>
    this.auth.coQuyen(nongNghiepPermission('production-processes', 'library')),
  );
  /** Liên kết tới danh mục Loài cây trồng ở lỗi sao chép thiếu loài — chỉ khi có quyền Xem của nó. */
  protected readonly speciesLink = computed(() =>
    this.auth.coQuyen(nongNghiepPermission('crop-species', 'read'))
      ? nongNghiepRoute('crop-species')
      : null,
  );
  protected readonly libraryRoute = `${ROUTE}/${LINK_LIBRARY}`;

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
        status: STATUS_WIRE.map((wire) => ({
          key: wire,
          label: t(PROCESS_STATUS_TAGS[STATUS_OF_WIRE[wire]].labelKey),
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

  private readonly tplRowActions =
    viewChild.required<TemplateRef<DataGridRowContext<ProductionProcess>>>('tplRowActions');
  /** Cột hành động luôn có: mọi người xem thấy quyền Sửa hay menu `…`; người chỉ có Xem thì không cột (màn chỉ đọc). */
  protected readonly rowActions = computed(() =>
    this.canUpdate() || this.canCreate() || this.canDelete() ? this.tplRowActions() : null,
  );

  protected readonly toolbarConfig = computed<ToolbarConfig>(() => ({
    search: { placeholderKey: k('search.label') },
    filter: true,
    primary: { id: ACTION_ADD, labelKey: k('action.add'), hidden: !this.canCreate() },
    links: [
      {
        id: LINK_LIBRARY,
        labelKey: k('library.link'),
        route: this.libraryRoute,
        hidden: !this.canLibrary(),
      },
    ],
  }));

  protected readonly reload = (): void => this.list.reload({ keepPage: true });

  // ---- Thư viện: hộp mở khi tuyến con `library` hoạt động ----
  private readonly onLibrary = toSignal(
    this.router.events.pipe(
      filter((e) => e instanceof NavigationEnd),
      map(() => this.isLibraryRoute()),
      startWith(this.isLibraryRoute()),
    ),
    { initialValue: false },
  );
  private libraryOpened = false;

  constructor() {
    const applied = this.filter.filters.applied();
    if (applied['cropSpeciesId']) this.loadSpecies();
    if (applied['provinceCode']) this.units.loadProvinces();
    // Tuyến `library` bật thì mở hộp; hộp đóng (Đóng, Esc, sao chép xong) thì về tuyến danh sách, giữ trạng thái lưới.
    effect(() => {
      if (this.onLibrary() && this.canLibrary()) untracked(() => this.openLibrary());
    });
    effect(() => {
      const open = this.library.open();
      if (this.libraryOpened && !open) {
        untracked(() => {
          this.libraryOpened = false;
          if (this.onLibrary()) {
            void this.router.navigate([ROUTE], { queryParamsHandling: 'preserve' });
          }
        });
      }
    });
  }

  ngAfterViewInit(): void {
    focusKhiMoDanhSach(this.host, this.list.isDefaultQuery);
  }

  private isLibraryRoute(): boolean {
    return this.route.firstChild?.snapshot.routeConfig?.path === LINK_LIBRARY;
  }

  private openLibrary(): void {
    if (this.library.open()) return;
    this.libraryOpened = true;
    this.library.openDialog({
      copied: (id) => void this.router.navigate([ROUTE, id, 'edit']),
    });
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

  protected regionsText(p: ProductionProcess): string {
    const first = p.provinces[0]?.name ?? '';
    return p.provinces.length > 1 ? `${first} +${p.provinces.length - 1}` : first;
  }

  protected regionsAll(p: ProductionProcess): string {
    return p.provinces.map((x) => x.name).join(', ');
  }

  // ---- Menu `…` của dòng ----
  protected menuItems(p: ProductionProcess): UiMenuItem[] {
    const t = (key: string): string => this.translate.instant(k(`row.${key}`)) as string;
    const items: UiMenuItem[] = [];
    if (this.canCreate() && (p.status !== 'active' || p.hasUnpublishedChanges)) {
      items.push({ key: MENU_PUBLISH, label: t('publish') });
    }
    if (this.canUpdate() && p.status === 'active') items.push({ key: MENU_STOP, label: t('stop') });
    if (this.canCreate()) items.push({ key: MENU_DUPLICATE, label: t('duplicate') });
    if (this.canDelete()) items.push({ key: MENU_DELETE, label: t('delete'), danger: true });
    return items;
  }

  protected onMenu(key: string, p: ProductionProcess): void {
    if (key === MENU_PUBLISH) this.confirm.ask(this.actions.publish(p, this.reload));
    else if (key === MENU_STOP) this.confirm.ask(this.actions.stop(p, this.reload));
    else if (key === MENU_DUPLICATE) {
      this.actions.duplicate(p, (id) => void this.router.navigate([ROUTE, id, 'edit']));
    } else if (key === MENU_DELETE) this.confirm.ask(this.actions.remove(p, this.reload));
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
