import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  Injector,
  afterNextRender,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { finalize } from 'rxjs';

import { AuthService } from '../../../../../core/auth/auth.service';
import { luuTepXuat } from '../../../../../core/http/tai-tep';
import { ListStateStore } from '../../../../../core/list/list-state.store';
import { ListViewsService } from '../../../../../core/list/list-views.service';
import { ToastService } from '../../../../../core/toast/toast.service';
import { CoreAvatar } from '../../../../../shared/components/avatar/public-api';
import { coreTodayIso } from '../../../../../shared/components/calendar/public-api';
import { CoreButton } from '../../../../../shared/components/button/public-api';
import {
  CoreDataGrid,
  CoreDataGridCell,
  type DataGridColumn,
} from '../../../../../shared/components/data-grid/public-api';
import { CoreEmptyState } from '../../../../../shared/components/empty-state/public-api';
import { CoreFilter, CoreFilterChips } from '../../../../../shared/components/filter/public-api';
import { CoreIcon } from '../../../../../shared/components/icon/public-api';
import { CoreFill } from '../../../../../shared/components/layout/public-api';
import {
  columnsValueToLayout,
  layoutToColumnsValue,
  type ListViewColumns,
} from '../../../../../shared/components/list-view/list-view-columns';
import {
  focusKhiMoDanhSach,
  focusVungCuonLuoi,
} from '../../../../../shared/components/list-view/list-view-focus';
import { listViewStore } from '../../../../../shared/components/list-view/list-view-store';
import {
  listViewTargets,
  taoCheDoXem,
} from '../../../../../shared/components/list-view/list-view-targets';
import { CoreMenuList } from '../../../../../shared/components/menu-list/menu-list.component';
import type { UiMenuItem } from '../../../../../shared/components/menu-list/ui-menu-item';
import { CoreMenuTrigger } from '../../../../../shared/components/menu/public-api';
import { CorePageHeader } from '../../../../../shared/components/page-header/public-api';
import {
  type ToolbarActionEvent,
  type ToolbarColumnState,
  type ToolbarConfig,
  type ToolbarScope,
  resolveColumnLayout,
} from '../../../../../shared/components/toolbar/public-api';
import { CoreTooltip } from '../../../../../shared/components/tooltip/public-api';
import { CoreViewManager } from '../../../../../shared/components/view-manager/public-api';
import { NhapTepService } from '../../../../../shared/services/nhap-tep.service';
import { DisplayDatePipe, DisplayTextPipe } from '../../../../../shared/pipes/format/format-pipes';
import { StudentActionDialogComponent } from '../../components/student-action-dialog/student-action-dialog.component';
import { StudentFilterPanelComponent } from '../../components/student-filter-panel/student-filter-panel.component';
import { StudentStatusTagComponent } from '../../components/student-status-tag/student-status-tag.component';
import { STUDENT_PERMISSION } from '../../models/student-permissions';
import {
  COLUMN_LABEL_KEY,
  GENDER_LABEL_KEY,
  type Student,
  type StudentColumnKey,
} from '../../models/student.model';
import { createStudentImportSource } from '../../in-memory/student-import-source';
import type { FileFormat } from '../../in-memory/student-spreadsheet';
import { StudentsService } from '../../services/students.service';
import { StudentActionsStore } from '../../state/student-actions.store';
import { StudentFilterStore } from '../../state/student-filter.store';

const column = (
  key: StudentColumnKey,
  extra: Omit<DataGridColumn, 'key' | 'labelKey'>,
): DataGridColumn => ({ key, labelKey: COLUMN_LABEL_KEY[key], ...extra });

/**
 * Mười một cột theo thứ tự của spec màn M-01. Sắp xếp được: Mã, Họ tên, Ngày sinh, Giới tính, Lớp, Trạng thái, Email
 * (*Cần chốt* 8). Khoá cột là tên trường của `Student` — cũng là tên `sortBy` trên dây.
 */
const COLUMNS: readonly DataGridColumn[] = [
  column('code', { identifier: true, sortable: true, width: '8rem' }),
  column('name', { grow: true, sortable: true, width: '14rem' }),
  column('birthDate', { sortable: true, align: 'end', width: '8rem' }),
  column('gender', { sortable: true, width: '6rem' }),
  column('className', { sortable: true, width: '6rem' }),
  column('grade', { align: 'end', width: '5rem' }),
  column('status', { sortable: true, width: '8rem' }),
  column('enrollmentDate', { align: 'end', width: '9rem' }),
  column('phone', { width: '8rem' }),
  column('email', { sortable: true, width: '16rem' }),
  column('address', { width: '18rem' }),
];

/** Cột của hộp Cài đặt bảng, cùng luật với lưới: cột định danh khoá, luôn hiện (`cotChoToolbar` của `DataGrid`). */
const SETTINGS_COLUMNS = COLUMNS.map((c) => ({ key: c.key, locked: !!c.identifier }));

/** Ba cột ẩn mặc định — chế độ xem *Tiêu chuẩn* khai chúng ẩn (ui-spec §2.4, Q-7). */
const HIDDEN_BY_DEFAULT: readonly string[] = ['phone', 'email', 'address'];

/** Khoá danh sách của chế độ xem đã lưu (ADR-0155 quyết định 2). */
const LIST_KEY = 'sample-catalog.students';

/** Trần chọn của hành động hàng loạt và *Xuất N* (BR-20) — hành vi của Core: vượt thì nút vô hiệu kèm lý do. */
const BULK_LIMIT = 100;

/** `id` trung tính của các hành động của `Toolbar`. */
const ACTION = { add: 'add', import: 'nhap', export: 'export', delete: 'delete' } as const;

/** Đuôi tệp nhập nhận (ADR-0158 quyết định 26): nhiều hơn nguồn HTTP vì module đọc tệp trong trình duyệt. */
const IMPORT_EXTENSIONS = ['.csv', '.xlsx', '.xls'] as const;

/** Ba định dạng của Xuất, theo thứ tự của spec màn (ADR-0158 quyết định 34). */
const EXPORT_FORMATS: readonly { id: FileFormat; labelKey: string }[] = [
  { id: 'csv', labelKey: 'sampleCatalog.students.export.format.csv' },
  { id: 'xlsx', labelKey: 'sampleCatalog.students.export.format.xlsx' },
  { id: 'xls', labelKey: 'sampleCatalog.students.export.format.xls' },
];
const isFileFormat = (id: string | undefined): id is FileFormat =>
  EXPORT_FORMATS.some((f) => f.id === id);

/**
 * Danh sách học sinh — `Design/Screens/30-sample-catalog-students.md` M-01, khuôn `Templates/ListScreen.md`. Gác theo sáu khoá
 * `sample-catalog.students.*` (ADR-0159 quyết định 7, BR-36): thiếu khoá thì nút/mục của hành động đó ẨN (không vô hiệu hoá);
 * thiếu cả `delete` lẫn `export` thì không cột chọn (`DataGrid` tự bỏ khi không còn mục hàng loạt hay Xuất theo dòng).
 */
@Component({
  selector: 'app-student-list',
  imports: [
    RouterLink,
    TranslatePipe,
    DisplayDatePipe,
    DisplayTextPipe,
    CoreAvatar,
    CoreButton,
    CoreDataGrid,
    CoreDataGridCell,
    CoreEmptyState,
    CoreFilter,
    CoreFilterChips,
    CoreIcon,
    CoreMenuList,
    CoreMenuTrigger,
    CorePageHeader,
    CoreTooltip,
    CoreViewManager,
    StudentActionDialogComponent,
    StudentFilterPanelComponent,
    StudentStatusTagComponent,
  ],
  // Trang lấp chiều cao còn lại của `main`, chỉ thân lưới cuộn (Templates/ListScreen.md §4).
  hostDirectives: [CoreFill],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [ListStateStore, StudentFilterStore, StudentActionsStore, NhapTepService],
  templateUrl: './student-list.page.html',
  styleUrl: './student-list.page.scss',
})
export class StudentListPage implements AfterViewInit {
  private readonly service = inject(StudentsService);
  private readonly store = inject<ListStateStore<Student>>(ListStateStore);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly toast = inject(ToastService);
  private readonly translate = inject(TranslateService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly injector = inject(Injector);
  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly nhap = inject(NhapTepService);
  private readonly auth = inject(AuthService);
  protected readonly filter = inject(StudentFilterStore);
  protected readonly actions = inject(StudentActionsStore);

  protected readonly columns = COLUMNS;
  protected readonly bulkLimit = BULK_LIMIT;
  protected readonly genderLabel = GENDER_LABEL_KEY;
  protected readonly filterPanelId = 'student-filter';

  /** Bố cục cột của lưới — ba cột ẩn mặc định; chế độ xem đọc và áp nó qua `layoutSource`. Không nằm trên URL. */
  private readonly defaultLayout: readonly ToolbarColumnState[] = resolveColumnLayout(
    SETTINGS_COLUMNS,
    [],
  ).map((l) => ({ ...l, visible: !HIDDEN_BY_DEFAULT.includes(l.key) }));
  protected readonly columnLayout = signal<readonly ToolbarColumnState[]>(this.defaultLayout);

  /**
   * `ListViewColumns` của lưới với mặc định có ba cột ẩn — cùng phép chuẩn hoá của `columnLayoutSource` (cột lạ bỏ,
   * cột mới đứng chỗ mặc định, cột định danh luôn hiện), khác ở bố cục mặc định.
   */
  private readonly layoutSource: ListViewColumns = {
    defaults: layoutToColumnsValue(this.defaultLayout),
    value: () => layoutToColumnsValue(resolveColumnLayout(SETTINGS_COLUMNS, this.columnLayout())),
    set: (v) =>
      this.columnLayout.set(
        v ? resolveColumnLayout(SETTINGS_COLUMNS, columnsValueToLayout(v)) : this.defaultLayout,
      ),
  };

  /** Chế độ xem đã lưu — nối vào `ListStateStore`, URL vẫn là nguồn sự thật (fe-architecture.md §2.8 luật 12). */
  protected readonly views = taoCheDoXem({
    ...listViewTargets(this.store, this.layoutSource),
    store: listViewStore(inject(ListViewsService), LIST_KEY),
  });

  /** Lần tải đầu chờ chế độ xem mặc định áp xong — một lần ghi URL, một lần tải. */
  protected readonly list = this.store.connect((q) => this.service.list(q), {
    waitFor: this.views.ready,
  });

  protected readonly rowKey = (s: Student): string => s.id;
  /** Lựa chọn theo mã học sinh, giữ qua trang và sắp xếp; `DataGrid` bỏ khi phạm vi (tìm, lọc) đổi (BR-20). */
  protected readonly selection = signal<ReadonlyMap<string, unknown>>(new Map());
  protected readonly allResults = signal(false);
  private readonly exporting = signal(false);

  /** Quyền của từng hành động — thiếu khoá thì ẩn, không vô hiệu hoá (BR-36). */
  protected readonly coCreate = computed(() => this.auth.coQuyen(STUDENT_PERMISSION.create));
  private readonly coUpdate = computed(() => this.auth.coQuyen(STUDENT_PERMISSION.update));
  private readonly coDelete = computed(() => this.auth.coQuyen(STUDENT_PERMISSION.delete));

  protected readonly toolbarConfig = computed<ToolbarConfig>(() => ({
    search: { placeholderKey: 'sampleCatalog.students.search.label' },
    filter: true,
    views: true,
    columns: true,
    // Nhập: nút kéo xuống hai mục (Nhập từ tệp…, Tải tệp mẫu) — luồng chung của `NhapTepService`, không hộp (ADR-0158 quyết định 21).
    import: {
      id: ACTION.import,
      labelKey: 'chung.thanhCongCu.nhap',
      hidden: !this.auth.coQuyen(STUDENT_PERMISSION.import),
    },
    // Xuất theo dòng chọn: service giả nhận phạm vi theo khoá (BR-24, ADR-0148); ba định dạng chọn ở menu của nút.
    export: {
      id: ACTION.export,
      labelKey: 'chung.thanhCongCu.xuat',
      bySelection: true,
      formats: EXPORT_FORMATS,
      hidden: !this.auth.coQuyen(STUDENT_PERMISSION.export),
    },
    bulk: [
      {
        id: ACTION.delete,
        labelKey: 'sampleCatalog.students.action.delete',
        icon: 'delete',
        variant: 'danger',
        confirmKey: 'sampleCatalog.students.delete.confirmMany',
        hidden: !this.auth.coQuyen(STUDENT_PERMISSION.delete),
      },
    ],
    primary: {
      id: ACTION.add,
      labelKey: 'sampleCatalog.students.action.add',
      hidden: !this.coCreate(),
    },
  }));

  protected readonly toolbarBusy = computed(() => ({
    ...this.nhap.busy(),
    [ACTION.export]: this.exporting(),
    [ACTION.delete]: this.actions.busy(),
  }));

  /**
   * Sau một lượt ghi, chờ lần tải lại xong: dòng vừa thao tác rời kết quả (hay chế độ chọn vừa đóng) thì nút đã giữ
   * focus biến mất — trả focus về vùng cuộn của lưới (spec màn, *Accessibility* M-01). Không phải signal: chỉ `effect`
   * dưới đọc nó.
   */
  private pendingFocus: { sawLoading: boolean } | null = null;

  constructor() {
    // Nguồn nhập trong bộ nhớ; xong thì lưới tải lại, giữ trang, tìm, lọc, sắp xếp (AC-14.24, 14.28, 14.50).
    this.nhap.connect({
      importId: ACTION.import,
      source: createStudentImportSource({
        service: this.service,
        translate: this.translate,
        today: coreTodayIso,
      }),
      extensions: IMPORT_EXTENSIONS,
      reload: () => this.list.reload({ keepPage: true }),
    });
    effect(() => {
      const state = this.list.state();
      const pending = this.pendingFocus;
      if (!pending) return;
      if (state === 'loading') {
        pending.sawLoading = true;
        return;
      }
      if (!pending.sawLoading) return;
      this.pendingFocus = null;
      afterNextRender(
        () => {
          const active = document.activeElement;
          if (!active || active === document.body || !active.isConnected) {
            focusVungCuonLuoi(this.host);
          }
        },
        { injector: this.injector },
      );
    });
  }

  ngAfterViewInit(): void {
    focusKhiMoDanhSach(this.host, this.list.isDefaultQuery);
  }

  protected onToolbar(e: ToolbarActionEvent): void {
    // Đồng bộ: hộp chọn tệp của hệ điều hành chỉ mở được trong lượt sự kiện của cú bấm. Bỏ qua sự kiện không phải Nhập.
    this.nhap.xuLy(e);
    if (e.id === ACTION.add) this.openForm(['new']);
    else if (e.id === ACTION.export) this.export(e.scope, e.format);
    else if (e.id === ACTION.delete && e.scope.kind === 'keys') {
      this.actions.deleteMany(e.scope.keys.map(String), () => this.afterWrite(true));
    }
  }

  /** Lưới bỏ chọn vì tìm hay lọc đổi — báo số dòng bị bỏ (DataGrid.md, `selectionReset`). */
  protected onSelectionReset(n: number): void {
    this.toast.thongTin(this.translate.instant('chung.luoi.daBoChon', { n }) as string);
  }

  /**
   * Menu tràn của một dòng: Xem chi tiết · Sửa… · Xoá dồn cuối (AC-10.1). "Xem chi tiết" luôn có (vào được màn là có `read`),
   * nên menu không bao giờ rỗng; Sửa…, Xoá chỉ vẽ khi có khoá của nó (AC-15.2, 15.4, 15.5).
   */
  protected rowMenu(): UiMenuItem[] {
    const t = (key: string): string => this.translate.instant(key) as string;
    const items: UiMenuItem[] = [{ key: 'view', label: t('sampleCatalog.students.action.view') }];
    if (this.coUpdate()) {
      items.push({ key: 'edit', label: t('sampleCatalog.students.action.edit'), icon: 'edit' });
    }
    if (this.coDelete()) {
      items.push({
        key: 'delete',
        label: t('sampleCatalog.students.action.delete'),
        icon: 'delete',
        danger: true,
      });
    }
    return items;
  }

  protected onRowMenu(key: string, s: Student): void {
    if (key === 'view') this.openForm([s.id]);
    else if (key === 'edit') this.openForm([s.id, 'edit']);
    else if (key === 'delete') this.actions.ask(s);
  }

  /** Đồng ý ở hộp một dòng: tải lại giữ trang (§2.8 luật 3); dòng rời kết quả thì focus về vùng cuộn. */
  protected confirmRowAction(): void {
    this.actions.confirm(() => this.afterWrite(false));
  }

  /** Thêm mới, chi tiết, Sửa — giữ truy vấn của danh sách để quay lại đúng chỗ (AC-11.10). */
  protected openForm(commands: readonly string[]): void {
    void this.router.navigate(commands, {
      relativeTo: this.route,
      queryParamsHandling: 'preserve',
    });
  }

  /** Sau một lượt ghi: tải lại giữ trang; lượt hàng loạt xong thì chế độ chọn kết thúc (BR-20). */
  private afterWrite(bulk: boolean): void {
    if (bulk) {
      this.selection.set(new Map());
      this.allResults.set(false);
    }
    this.pendingFocus = { sawLoading: false };
    this.list.reload({ keepPage: true });
  }

  /**
   * Xuất (BR-24): phạm vi theo khoá — đúng các dòng đã chọn; còn lại theo tìm + lọc — và định dạng người dùng chọn.
   * Lựa chọn giữ nguyên.
   */
  private export(scope: ToolbarScope, format: string | undefined): void {
    const ids = scope.kind === 'keys' ? scope.keys.map(String) : undefined;
    const n = ids?.length ?? this.list.totalCount();
    if (this.exporting() || n === 0) return;
    this.exporting.set(true);
    this.service
      .export(this.list.query(), ids, isFileFormat(format) ? format : 'csv')
      .pipe(
        finalize(() => this.exporting.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((res) => {
        luuTepXuat(res);
        this.toast.thanhCong(
          this.translate.instant('sampleCatalog.students.export.success', { n }) as string,
        );
      });
  }
}
