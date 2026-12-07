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
import { finalize } from 'rxjs';

import { AuthService } from '../../../../../core/auth/auth.service';
import { ApiFailureError } from '../../../../../core/http/api-result.model';
import { dichLoiBatKy } from '../../../../../core/http/dich-loi';
import { ListStateStore } from '../../../../../core/list/list-state.store';
import { ToastService } from '../../../../../core/toast/toast.service';
import { CoreAvatar } from '../../../../../shared/components/avatar/public-api';
import { CoreButton } from '../../../../../shared/components/button/public-api';
import {
  CoreDataGrid,
  CoreDataGridCell,
  type DataGridColumn,
  type DataGridRowContext,
} from '../../../../../shared/components/data-grid/public-api';
import { CoreDialogConfirm } from '../../../../../shared/components/dialog-host/dialog-confirm.component';
import { DialogService } from '../../../../../shared/components/dialog-host/dialog.service';
import { CoreEmptyState } from '../../../../../shared/components/empty-state/public-api';
import { CoreFilter, CoreFilterChips } from '../../../../../shared/components/filter/public-api';
import { CoreIcon } from '../../../../../shared/components/icon/public-api';
import { CoreFill } from '../../../../../shared/components/layout/public-api';
import { focusKhiMoDanhSach } from '../../../../../shared/components/list-view/list-view-focus';
import { CorePageHeader } from '../../../../../shared/components/page-header/public-api';
import type {
  ToolbarActionEvent,
  ToolbarConfig,
} from '../../../../../shared/components/toolbar/public-api';
import { CoreTooltip } from '../../../../../shared/components/tooltip/public-api';
import { fieldErrorsText } from '../../../../../shared/forms/field-errors-text';
import { NhapTepService } from '../../../../../shared/services/nhap-tep.service';
import { DisplayDatePipe, DisplayTextPipe } from '../../../../../shared/pipes/format/format-pipes';
import { EXPORT_PATH } from '../../../export/services/trung-tam-export.service';
import { ListExportStore } from '../../../export/state/list-export.store';
import { StudentFilterPanelComponent } from '../../components/student-filter-panel/student-filter-panel.component';
import { StudentFormDialogComponent } from '../../components/student-form-dialog/student-form-dialog.component';
import { StudentStatusTagComponent } from '../../components/student-status-tag/student-status-tag.component';
import { STUDENT_IMPORT_EXTENSIONS } from '../../models/student-import';
import { STUDENT_PERMISSION } from '../../models/student-permissions';
import { STUDENT_ERROR, type Student } from '../../models/student.model';
import { StudentsService } from '../../services/students.service';
import { StudentFilterStore } from '../../state/student-filter.store';
import { StudentFormHooks, StudentFormStore } from '../../state/student-form.store';

/** `id` của nút chính và nút Xuất ở Toolbar — `toolbarAction` phát lại đúng mã này. */
const ACTION_ADD = 'add';
const ACTION_IMPORT = 'import';
const ACTION_EXPORT = 'export';

/** Cột theo thứ tự của spec (màn Học sinh); sắp xếp được: Họ tên và Ngày sinh (*Cần chốt* 3). Khoá cột = tên `sortBy`. */
const COLUMNS: readonly DataGridColumn[] = [
  {
    key: 'fullName',
    labelKey: 'trungTam.students.column.fullName',
    identifier: true,
    grow: true,
    sortable: true,
    width: '16rem',
  },
  {
    key: 'birthDate',
    labelKey: 'trungTam.students.column.birthDate',
    sortable: true,
    width: '8rem',
  },
  { key: 'schoolClass', labelKey: 'trungTam.students.column.schoolClass', width: '8rem' },
  { key: 'parentName', labelKey: 'trungTam.students.column.parentName', width: '12rem' },
  { key: 'parentPhone', labelKey: 'trungTam.students.column.parentPhone', width: '9rem' },
  { key: 'status', labelKey: 'trungTam.students.column.status', width: '8rem' },
  { key: 'note', labelKey: 'trungTam.students.column.note', width: '14rem' },
];

/** Thứ tự mặc định của máy chủ khi URL không có `sortBy` (spec, *Cần chốt* 1) — lưới hiện mũi tên đúng cột. */
const DEFAULT_SORT = 'fullName';

/**
 * Danh sách học sinh — `Design/Screens/40-trung-tam-danh-muc-goc.md` (K1–K9 và màn Học sinh), khuôn
 * `Templates/ListScreen.md`. Gác theo `trung-tam.students.*`: thiếu khoá thì nút đó ẨN, không vô hiệu hoá (CH-BR-04);
 * nút `show` cần đúng quyền vào màn nên cột hành động luôn có (K2). Không chế độ xem, không Cài đặt bảng, không cột chọn (K1).
 * Nút Xuất (khoá `trung-tam.students.export`) tải tệp theo CÙNG từ khoá, bộ lọc, sắp xếp với danh sách đang xem.
 */
@Component({
  selector: 'app-student-list',
  imports: [
    TranslatePipe,
    DisplayDatePipe,
    DisplayTextPipe,
    CoreAvatar,
    CoreButton,
    CoreDataGrid,
    CoreDataGridCell,
    CoreDialogConfirm,
    CoreEmptyState,
    CoreFilter,
    CoreFilterChips,
    CoreIcon,
    CorePageHeader,
    CoreTooltip,
    StudentFilterPanelComponent,
    StudentFormDialogComponent,
    StudentStatusTagComponent,
  ],
  // Trang lấp chiều cao còn lại của `main`, chỉ thân lưới cuộn (Templates/ListScreen.md §4).
  hostDirectives: [CoreFill],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    ListStateStore,
    StudentFilterStore,
    StudentFormStore,
    ListExportStore,
    NhapTepService,
  ],
  templateUrl: './student-list.page.html',
  styleUrl: './student-list.page.scss',
})
export class StudentListPage implements AfterViewInit {
  private readonly service = inject(StudentsService);
  private readonly store = inject<ListStateStore<Student>>(ListStateStore);
  private readonly auth = inject(AuthService);
  private readonly translate = inject(TranslateService);
  private readonly toast = inject(ToastService);
  private readonly dialogs = inject(DialogService);
  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  protected readonly filter = inject(StudentFilterStore);
  protected readonly form = inject(StudentFormStore);
  private readonly exporter = inject(ListExportStore);
  private readonly nhap = inject(NhapTepService);

  protected readonly columns = COLUMNS;
  protected readonly filterPanelId = 'student-filter';
  protected readonly defaultSort = DEFAULT_SORT;

  protected readonly list = this.store.connect((q) => this.service.list(q), { rowKey: 'id' });
  protected readonly rowKey = (s: Student): string => s.id;

  protected readonly canCreate = computed(() => this.auth.coQuyen(STUDENT_PERMISSION.create));
  protected readonly canUpdate = computed(() => this.auth.coQuyen(STUDENT_PERMISSION.update));
  protected readonly canDelete = computed(() => this.auth.coQuyen(STUDENT_PERMISSION.delete));
  private readonly canExport = computed(() => this.auth.coQuyen(STUDENT_PERMISSION.export));
  /** Nhập chỉ khi có CẢ quyền Nhập và Thêm (`CH-BR-15`); thiếu một thì không vẽ nút, cả mục "Nhập…" ở menu gộp. */
  private readonly canImport = computed(
    () => this.auth.coQuyen(STUDENT_PERMISSION.import) && this.canCreate(),
  );
  protected readonly toolbarBusy = computed(() => ({
    [ACTION_EXPORT]: this.exporter.busy(),
    ...this.nhap.busy(),
  }));

  private readonly tplRowActions =
    viewChild.required<TemplateRef<DataGridRowContext<Student>>>('tplRowActions');
  /** Cột hành động luôn có: nút `show` cần quyền Xem, mà người thấy màn thì có quyền Xem (K2, `CH-AC-02.2`). */
  protected readonly rowActions = computed(() => this.tplRowActions());

  protected readonly toolbarConfig = computed<ToolbarConfig>(() => ({
    search: { placeholderKey: 'trungTam.students.search.label' },
    filter: true,
    import: { id: ACTION_IMPORT, labelKey: 'chung.thanhCongCu.nhap', hidden: !this.canImport() },
    export: { id: ACTION_EXPORT, labelKey: 'chung.thanhCongCu.xuat', hidden: !this.canExport() },
    primary: {
      id: ACTION_ADD,
      labelKey: 'trungTam.students.action.add',
      hidden: !this.canCreate(),
    },
  }));

  /** Việc sau khi hộp ghi xong: thêm về trang 1, sửa giữ trang, bản ghi cũ thì tải lại giữ trang (K3, K5). */
  private readonly hooks: StudentFormHooks = {
    created: () => this.list.reload(),
    updated: () => this.list.reload({ keepPage: true }),
    stale: () => this.list.reload({ keepPage: true }),
  };

  constructor() {
    // Nhập từ tệp (K10): luồng chung của Core; xong thì lưới tải lại GIỮ trang (*Cần chốt chung* 11).
    this.nhap.connect({
      importId: ACTION_IMPORT,
      source: this.service.importSource(this.translate),
      extensions: STUDENT_IMPORT_EXTENSIONS,
      reload: () => this.list.reload({ keepPage: true }),
      titleKey: 'trungTam.students.import.title',
    });
  }

  ngAfterViewInit(): void {
    focusKhiMoDanhSach(this.host, this.list.isDefaultQuery);
  }

  protected onToolbar(e: ToolbarActionEvent): void {
    // Đồng bộ: hộp chọn tệp chỉ mở được trong lượt sự kiện của cú bấm. Sự kiện không phải Nhập bị bỏ qua.
    this.nhap.xuLy(e);
    if (e.id === ACTION_ADD) this.openCreate();
    else if (e.id === ACTION_EXPORT) this.export();
  }

  /** Xuất theo truy vấn đang xem — từ khoá, bộ lọc, sắp xếp; mọi trang (card Học sinh, mục Xuất). */
  private export(): void {
    this.exporter.run(
      EXPORT_PATH.students,
      this.list.query(),
      'trungTam.students.export.success',
      this.list.totalCount(),
    );
  }

  protected openCreate(): void {
    this.form.openCreate(this.hooks);
  }

  protected openEdit(student: Student): void {
    this.form.openEdit(student, this.hooks);
  }

  // ---- Xem chi tiết (K9): đọc MỘT bản ghi rồi mới mở hộp; nút `show` của dòng `loading` trong lúc chờ ----
  /** `id` dòng đang đọc chi tiết; bấm lặp (kể cả dòng khác) trong lúc đó không gửi thêm. */
  protected readonly viewingId = signal<string | null>(null);

  protected openView(row: Student): void {
    if (this.viewingId() !== null) return;
    this.viewingId.set(row.id);
    this.service
      .get(row.id)
      .pipe(finalize(() => this.viewingId.set(null)))
      .subscribe({
        next: (student) => this.form.openView(student, this.hooks),
        // Lỗi đi đường chung của interceptor (K7); không có bản ghi thì hộp không mở và danh sách tải lại (K5).
        error: (err: unknown) => {
          if (err instanceof ApiFailureError && err.body?.error.code === STUDENT_ERROR.notFound) {
            this.list.reload({ keepPage: true });
          }
        },
      });
  }

  // ---- Xoá (K4): hộp xác nhận mức `danger`; bị từ chối vì đang được dùng thì hộp thông báo `warning` ----
  protected readonly deleting = signal<Student | null>(null);
  protected readonly deleteBusy = signal(false);
  protected readonly deleteError = signal<string | null>(null);
  /** 404 khi xoá: dòng đã biến mất dưới chân người dùng — đóng hộp thì danh sách tải lại (K5). */
  private deleteStale = false;

  protected askDelete(student: Student): void {
    this.deleteError.set(null);
    this.deleteStale = false;
    this.deleting.set(student);
  }

  protected cancelDelete(): void {
    if (this.deleteBusy()) return;
    this.deleting.set(null);
    if (this.deleteStale) {
      this.deleteStale = false;
      this.list.reload({ keepPage: true });
    }
  }

  protected confirmDelete(): void {
    const student = this.deleting();
    if (!student || this.deleteBusy()) return;
    this.deleteBusy.set(true);
    this.deleteError.set(null);
    this.service
      .delete(student.id)
      .pipe(finalize(() => this.deleteBusy.set(false)))
      .subscribe({
        next: () => {
          this.deleting.set(null);
          this.toast.thanhCong(
            this.translate.instant('trungTam.students.toast.deleted', {
              name: student.fullName,
            }) as string,
          );
          // Xoá một dòng đang có: giữ trang; store lùi về trang cuối có dữ liệu khi xoá dòng cuối (luật 9).
          this.list.reload({ keepPage: true });
        },
        error: (err: unknown) => this.onDeleteFailed(student, err),
      });
  }

  private onDeleteFailed(student: Student, err: unknown): void {
    const code = err instanceof ApiFailureError ? err.body?.error.code : undefined;
    if (err instanceof ApiFailureError && code === STUDENT_ERROR.inUse) {
      this.deleting.set(null);
      this.notifyInUse(student, err);
      return;
    }
    if (code === STUDENT_ERROR.notFound) this.deleteStale = true;
    this.deleteError.set(
      dichLoiBatKy(this.translate, err, (l) => fieldErrorsText(this.translate, l)),
    );
  }

  /**
   * Hộp thông báo `warning` (CH-TB-06, HS-BR-03): câu nêu tên, dòng nơi dùng (bỏ dòng có số 0), câu gợi ý. Tham số của câu
   * do `messageParams` của mã lỗi cấp (`Name`, `EnrollmentCount`).
   */
  private notifyInUse(student: Student, err: ApiFailureError): void {
    const params = err.body?.error.messageParams;
    const t = (key: string, p?: object): string => this.translate.instant(key, p) as string;
    const count = Number(params?.['EnrollmentCount'] ?? 0);
    const lines = [
      t('trungTam.students.inUse.message', { name: params?.['Name'] ?? student.fullName }),
    ];
    if (count > 0) lines.push(t('trungTam.students.inUse.byEnrollments', { count }));
    lines.push(t('trungTam.students.inUse.hint'));
    this.dialogs
      .notify({
        title: t('trungTam.students.inUse.title'),
        message: lines.join('\n'),
        tone: 'warning',
      })
      .subscribe();
  }
}
