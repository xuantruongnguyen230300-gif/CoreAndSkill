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
import { filter, forkJoin, map, startWith } from 'rxjs';

import { AuthService } from '../../../../../../core/auth/auth.service';
import { ListStateStore } from '../../../../../../core/list/list-state.store';
import { ToastService } from '../../../../../../core/toast/toast.service';
import { CoreButton } from '../../../../../../shared/components/button/public-api';
import type { CoreComboboxOption } from '../../../../../../shared/components/combobox/public-api';
import {
  CoreDataGrid,
  CoreDataGridCell,
  type DataGridColumn,
  type DataGridRowContext,
} from '../../../../../../shared/components/data-grid/public-api';
import { CoreDialogConfirm } from '../../../../../../shared/components/dialog-host/dialog-confirm.component';
import { CoreEmptyState } from '../../../../../../shared/components/empty-state/public-api';
import { CoreFilter, CoreFilterChips } from '../../../../../../shared/components/filter/public-api';
import { CoreIcon } from '../../../../../../shared/components/icon/public-api';
import { CoreFill } from '../../../../../../shared/components/layout/public-api';
import type { UiMenuItem } from '../../../../../../shared/components/menu-list/ui-menu-item';
import { focusKhiMoDanhSach } from '../../../../../../shared/components/list-view/list-view-focus';
import { CorePageHeader } from '../../../../../../shared/components/page-header/public-api';
import { CoreTag, type CoreTone } from '../../../../../../shared/components/tag/public-api';
import type {
  ToolbarActionEvent,
  ToolbarConfig,
} from '../../../../../../shared/components/toolbar/public-api';
import { CoreTooltip } from '../../../../../../shared/components/tooltip/public-api';
import { DisplayTextPipe } from '../../../../../../shared/pipes/format/format-pipes';
import { NhapTepService } from '../../../../../../shared/services/nhap-tep.service';
import { LibraryDialogComponent } from '../../../components/library-dialog/library-dialog.component';
import {
  CATALOG_SOURCE_LABEL_KEY,
  CATALOG_SOURCE_TONE,
  CATALOG_STATUS_LABEL_KEY,
  CATALOG_STATUS_TONE,
  type CatalogRecord,
} from '../../../models/catalog.model';
import type {
  LibraryDialogColumn,
  LibraryDialogFilter,
} from '../../../models/library-dialog.model';
import { LIBRARY_PAGE_SIZE } from '../../../models/library.model';
import { catalogPermissions, nongNghiepRoute } from '../../../models/nong-nghiep-resources';
import { LibraryService } from '../../../services/library.service';
import { ConfirmActionStore } from '../../../state/confirm-action.store';
import { withDefaultFilters } from '../../../state/default-filters';
import { LibraryDialogStore } from '../../../state/library-dialog.store';
import { CATALOG_SCREEN } from '../../catalog-screen.token';
import { CatalogDetailComponent } from '../../components/catalog-detail/catalog-detail.component';
import { CatalogFilterPanelComponent } from '../../components/catalog-filter-panel/catalog-filter-panel.component';
import { CatalogFormDialogComponent } from '../../components/catalog-form-dialog/catalog-form-dialog.component';
import type { CatalogColumnDef } from '../../models/catalog-screen.model';
import type { CatalogRowView } from '../../models/catalog-view.model';
import { CatalogDeleteStore } from '../../state/catalog-delete.store';
import { CatalogExportStore } from '../../state/catalog-export.store';
import { CatalogFilterStore } from '../../state/catalog-filter.store';
import { type CatalogFormHooks, CatalogFormStore } from '../../state/catalog-form.store';
import { catalogKey } from '../../state/catalog-keys';
import { catalogReturnFocus } from '../../state/catalog-return-focus';
import { CatalogLookupStore } from '../../state/catalog-lookup.store';
import { CatalogRowMenu } from '../../state/catalog-row-menu';
import { CatalogViewStore } from '../../state/catalog-view.store';
import { buildCatalogDetail, toRowView } from '../../state/catalog-view-model';
import { RowMenuComponent } from '../../../components/row-menu/row-menu.component';
import { ConfirmActionDialogComponent } from '../../../components/confirm-action-dialog/confirm-action-dialog.component';

/** `id` của các nút Toolbar — `toolbarAction` phát lại đúng mã này. */
const ACTION_ADD = 'add';
const ACTION_IMPORT = 'import';
const ACTION_EXPORT = 'export';
const LINK_FROM_SYSTEM = 'from-system';

/** Đuôi tệp nhận của hộp nhập (K11). */
const IMPORT_EXTENSIONS: readonly string[] = ['.xlsx', '.csv'];

/**
 * Danh sách của MỘT màn danh mục (spec màn 44, K1–K12), khuôn `Templates/ListScreen.md` — dùng chung cho mọi danh mục: cột,
 * bộ lọc, ô form, khoá dịch đến từ `CATALOG_SCREEN` của tuyến. Gác theo `nong-nghiep.<tài-nguyên>.*`: thiếu khoá thì nút
 * đó ẨN, không vô hiệu hoá (`CH-BR-08`); nút `show` cần đúng quyền vào màn nên cột hành động luôn có (K2). Không chế độ xem,
 * không cột chọn (K1). Thêm / Sửa là hộp (K3) hay chuyển sang trang riêng (K4) tuỳ cấu hình. *Thêm từ hệ thống* mở hộp trên
 * danh sách khi tuyến con `from-system` hoạt động (K10).
 */
@Component({
  selector: 'app-catalog-list',
  imports: [
    ConfirmActionDialogComponent,
    RowMenuComponent,
    RouterLink,
    TranslatePipe,
    CoreButton,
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
    DisplayTextPipe,
    CatalogDetailComponent,
    CatalogFilterPanelComponent,
    CatalogFormDialogComponent,
    LibraryDialogComponent,
  ],
  // Trang lấp chiều cao còn lại của `main`, chỉ thân lưới cuộn (Templates/ListScreen.md §4).
  hostDirectives: [CoreFill],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    ListStateStore,
    CatalogLookupStore,
    CatalogFilterStore,
    CatalogFormStore,
    CatalogDeleteStore,
    CatalogViewStore,
    CatalogExportStore,
    LibraryDialogStore,
    ConfirmActionStore,
    CatalogRowMenu,
    NhapTepService,
  ],
  templateUrl: './catalog-list.page.html',
  styleUrl: './catalog-list.page.scss',
})
export class CatalogListPage implements AfterViewInit {
  protected readonly screen = inject(CATALOG_SCREEN);
  private readonly api = inject(this.screen.api);
  private readonly store = inject<ListStateStore<CatalogRecord>>(ListStateStore);
  private readonly auth = inject(AuthService);
  private readonly translate = inject(TranslateService);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly libraryApi = inject(LibraryService);
  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  protected readonly filter = inject(CatalogFilterStore);
  protected readonly form = inject(CatalogFormStore);
  protected readonly remove = inject(CatalogDeleteStore);
  protected readonly view = inject(CatalogViewStore);
  protected readonly library = inject(LibraryDialogStore);
  protected readonly confirm = inject(ConfirmActionStore);
  private readonly rowMenu = inject(CatalogRowMenu);
  /** Màn có lệnh đổi trạng thái riêng: dòng có menu `…` thay nút xoá chỉ-icon. */
  protected readonly hasRowMenu = this.rowMenu.enabled;
  private readonly exporter = inject(CatalogExportStore);
  private readonly nhap = inject(NhapTepService);

  protected readonly filterPanelId = 'catalog-filter';
  protected readonly sourceLabel = CATALOG_SOURCE_LABEL_KEY;
  protected readonly sourceTone = CATALOG_SOURCE_TONE;
  protected readonly statusLabel = CATALOG_STATUS_LABEL_KEY;
  protected readonly statusTone = CATALOG_STATUS_TONE;
  protected readonly columns: readonly DataGridColumn[] = this.screen.columns;
  /** Cột `tag` của màn (tình trạng kiểm soát…): mỗi cột một mẫu ô dưới. */
  protected readonly tagColumns = this.screen.columns.filter((c) => c.kind === 'tag');
  /** Cột chữ kèm thẻ cạnh chữ (tên vật tư + "Vật tư đã ngừng") khi cờ của bản ghi đúng. */
  protected readonly badgeColumns = this.screen.columns.filter((c) => c.badge !== undefined);
  protected readonly showSource = this.screen.hasSource !== false;
  protected readonly routeBase = nongNghiepRoute(this.screen.resource);
  protected readonly fromSystemRoute = `${this.routeBase}/${LINK_FROM_SYSTEM}`;

  protected readonly list = this.store.connect(
    (q) => this.api.list(withDefaultFilters(q, this.screen.defaultFilters)),
    { rowKey: 'id' },
  );
  protected readonly rowKey = (r: CatalogRowView): string => r.id;
  /** Về từ trang form (`formMode: 'page'`): focus dòng vừa lưu hay nút đã mở trang thay cho focus mặc định lúc mở. */
  private readonly returnFocus = catalogReturnFocus(this.host, this.list.gridState);
  /** Chữ của mọi ô đã dựng sẵn theo khoá cột; bản ghi gốc đi kèm cho nút hành động. */
  protected readonly viewRows = computed(() =>
    this.list.rows().map((r) => toRowView(this.screen, r, (k, p) => this.t(k, p))),
  );

  private readonly perm = catalogPermissions(this.screen.resource);
  protected readonly canCreate = computed(() => this.auth.coQuyen(this.perm.create));
  protected readonly canUpdate = computed(() => this.auth.coQuyen(this.perm.update));
  protected readonly canDelete = computed(() => this.auth.coQuyen(this.perm.delete));
  private readonly canExport = computed(() => this.auth.coQuyen(this.perm.export));
  private readonly exportable = this.screen.exportable !== false;
  /** Nhập chỉ khi có CẢ quyền Nhập và Thêm (`CH-BR-08`); thiếu một thì không vẽ nút, cả mục "Nhập…" ở menu gộp. */
  private readonly canImport = computed(
    () => this.auth.coQuyen(this.perm.import) && this.canCreate(),
  );
  /** *Thêm từ hệ thống* cần CẢ quyền của nó và Thêm (K10). */
  protected readonly canLibrary = computed(
    () =>
      this.screen.library !== undefined &&
      this.auth.coQuyen(this.perm.addFromSystem) &&
      this.canCreate(),
  );
  protected readonly toolbarBusy = computed(() => ({
    [ACTION_EXPORT]: this.exporter.busy(),
    ...this.nhap.busy(),
  }));

  private readonly tplRowActions =
    viewChild.required<TemplateRef<DataGridRowContext<CatalogRowView>>>('tplRowActions');
  /** Cột hành động luôn có: nút `show` cần quyền Xem, mà người thấy màn thì có quyền Xem (K2). */
  protected readonly rowActions = computed(() => this.tplRowActions());

  protected readonly toolbarConfig = computed<ToolbarConfig>(() => ({
    search: { placeholderKey: this.k('search.label') },
    filter: true,
    ...(this.screen.importFields
      ? {
          import: {
            id: ACTION_IMPORT,
            labelKey: 'chung.thanhCongCu.nhap',
            hidden: !this.canImport(),
          },
        }
      : {}),
    ...(this.exportable
      ? {
          export: {
            id: ACTION_EXPORT,
            labelKey: 'chung.thanhCongCu.xuat',
            hidden: !this.canExport(),
          },
        }
      : {}),
    primary: { id: ACTION_ADD, labelKey: this.k('action.add'), hidden: !this.canCreate() },
    ...(this.screen.library
      ? {
          links: [
            {
              id: LINK_FROM_SYSTEM,
              labelKey: 'nongNghiep.chung.tuHeThong.lienKet',
              route: this.fromSystemRoute,
              hidden: !this.canLibrary(),
            },
          ],
        }
      : {}),
  }));

  /** Việc sau khi form ghi xong: thêm về trang 1, sửa giữ trang, bản ghi cũ thì tải lại giữ trang (K3, K5). */
  private readonly hooks: CatalogFormHooks = {
    created: () => this.list.reload(),
    createdAndNew: () => this.list.reload(),
    updated: () => this.list.reload({ keepPage: true }),
    stale: () => this.list.reload({ keepPage: true }),
    closed: () => undefined,
  };
  protected readonly deleteHooks = {
    deleted: () => this.list.reload({ keepPage: true }),
    stale: () => this.list.reload({ keepPage: true }),
  };

  protected readonly detailView = computed(() => {
    const record = this.view.record();
    return record ? buildCatalogDetail(this.screen, record, (k, p) => this.t(k, p)) : null;
  });
  protected readonly filterOptions = computed(() =>
    Object.fromEntries(this.screen.filters.map((f) => [f.key, this.filter.optionsOf(f)])),
  );
  protected readonly dialogSections = computed(() => this.screen.sections);
  /** Tra câu lỗi dưới ô của form (hộp); store là chủ của form, nên câu lỗi lấy từ store. */
  protected readonly errorOf = (path: string): string | null => this.form.errorOf(path);

  // ---- Thêm từ hệ thống (K10): hộp mở trên danh sách khi tuyến con `from-system` hoạt động ----
  private readonly libraryGroups = signal<readonly CoreComboboxOption[]>([]);
  protected readonly libraryColumns = computed<readonly LibraryDialogColumn[]>(() =>
    (this.screen.library?.columns ?? []).map((c) => ({
      field: c.field,
      header: this.t(c.headerKey),
      i18nPrefix: c.i18nPrefix,
    })),
  );
  protected readonly libraryFilter = computed<LibraryDialogFilter | null>(() => {
    const f = this.screen.library?.filter;
    if (!f) return null;
    const options = f.options
      ? f.options.map((o) => ({ key: o.value, label: this.t(o.labelKey) }))
      : this.libraryGroups();
    return { param: f.param, label: this.t(f.labelKey), options };
  });
  private readonly onFromSystem = toSignal(
    this.router.events.pipe(
      filter((e) => e instanceof NavigationEnd),
      map(() => this.isFromSystemRoute()),
      startWith(this.isFromSystemRoute()),
    ),
    { initialValue: false },
  );
  private libraryOpened = false;

  constructor() {
    // Nhập từ tệp (K11): luồng chung của Core; xong thì lưới tải lại GIỮ trang (*Cần chốt chung* 11).
    const source = this.api.importSource(this.translate);
    if (source) {
      this.nhap.connect({
        importId: ACTION_IMPORT,
        source,
        extensions: IMPORT_EXTENSIONS,
        reload: () => this.list.reload({ keepPage: true }),
        titleKey: this.k('import.title'),
      });
    }
    // Tuyến con `from-system` bật thì mở hộp; hộp đóng (Huỷ, Esc, Thêm xong) thì quay về tuyến danh sách.
    effect(() => {
      if (this.onFromSystem() && this.canLibrary()) untracked(() => this.openLibrary());
    });
    effect(() => {
      const open = this.library.open();
      if (this.libraryOpened && !open) {
        untracked(() => {
          this.libraryOpened = false;
          if (this.onFromSystem()) void this.router.navigate([this.routeBase]);
        });
      }
    });
  }

  ngAfterViewInit(): void {
    if (this.returnFocus === null) focusKhiMoDanhSach(this.host, this.list.isDefaultQuery);
  }

  /** Khoá dịch riêng của màn: `nongNghiep.<tn>.<đường dẫn>`. */
  protected k(path: string): string {
    return catalogKey(this.screen, path);
  }

  private t(key: string, params?: object): string {
    return this.translate.instant(key, params) as string;
  }

  protected onToolbar(e: ToolbarActionEvent): void {
    // Đồng bộ: hộp chọn tệp chỉ mở được trong lượt sự kiện của cú bấm. Sự kiện không phải Nhập bị bỏ qua.
    this.nhap.xuLy(e);
    if (e.id === ACTION_ADD) this.openCreate();
    else if (e.id === ACTION_EXPORT)
      this.exporter.run(
        withDefaultFilters(this.list.query(), this.screen.defaultFilters),
        this.list.totalCount(),
      );
  }

  protected openCreate(): void {
    if (this.screen.formMode === 'page') void this.router.navigate([this.routeBase, 'new']);
    else this.form.openCreate(this.hooks);
  }

  protected openEdit(record: CatalogRecord): void {
    if (this.screen.formMode === 'page') {
      void this.router.navigate([this.routeBase, record.id, 'edit']);
    } else this.form.openEdit(record, this.hooks);
  }

  /** [Sửa…] ở hộp xem: đóng hộp xem rồi mở form Sửa của màn (hộp hay trang) — không đổi nội dung tại chỗ (K8). */
  protected editFromView(): void {
    const record = this.view.record();
    this.view.close();
    if (record) this.openEdit(record);
  }

  /** Mục của menu `…` và việc khi chọn mục (chỉ màn có lệnh đổi trạng thái riêng). */
  protected menuItems(record: CatalogRecord): UiMenuItem[] {
    return this.rowMenu.items(record);
  }

  protected onMenu(key: string, record: CatalogRecord): void {
    this.rowMenu.select(key, record, () => this.list.reload({ keepPage: true }));
  }

  protected openView(record: CatalogRecord): void {
    this.view.open(record.id, () => this.list.reload({ keepPage: true }));
  }

  // ---- Thêm từ hệ thống ----
  private isFromSystemRoute(): boolean {
    return this.route.firstChild?.snapshot.routeConfig?.path === LINK_FROM_SYSTEM;
  }

  private openLibrary(): void {
    const lib = this.screen.library;
    if (!lib || this.library.open()) return;
    this.libraryOpened = true;
    this.library.openFor(lib.resource, {
      added: (result) => {
        this.toast.thanhCong(this.t(this.k('fromSystem.toast'), { count: result.addedCount }));
        this.list.reload();
      },
    });
    if (lib.filter && !lib.filter.options) this.loadLibraryGroups();
  }

  /** Nhóm của thư viện mẫu cho ô lọc của hộp: cả nhóm đã thêm lẫn chưa thêm — khoá là `key` của bản mẫu (card `library.md`). */
  private loadLibraryGroups(): void {
    const base = { search: '', filters: {}, page: 1, pageSize: LIBRARY_PAGE_SIZE };
    forkJoin([
      this.libraryApi.list('crop-groups', { ...base, added: false }),
      this.libraryApi.list('crop-groups', { ...base, added: true }),
    ]).subscribe({
      next: ([pending, added]) =>
        this.libraryGroups.set(
          [...pending.items, ...added.items]
            .sort((a, b) => a.code.localeCompare(b.code, 'vi'))
            .map((i) => ({ key: i.key, label: i.name, description: i.code })),
        ),
      error: () => this.libraryGroups.set([]),
    });
  }

  /** Tông và nhãn của ô `tag` theo giá trị của bản ghi; `null` thì ô là "—". */
  protected tagOf(
    column: CatalogColumnDef,
    record: CatalogRecord,
  ): { readonly tone: CoreTone; readonly labelKey: string } | null {
    const raw = (record as unknown as Record<string, unknown>)[column.field ?? column.key];
    return typeof raw === 'string' ? (column.tags?.[raw] ?? null) : null;
  }

  protected badgeOn(column: CatalogColumnDef, record: CatalogRecord): boolean {
    const field = column.badge?.field;
    return field !== undefined && (record as unknown as Record<string, unknown>)[field] === true;
  }

  protected clearFilters(): void {
    this.filter.clearAll();
  }
}
