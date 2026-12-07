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
import { DisplayTextPipe } from '../../../../../shared/pipes/format/format-pipes';
import { TeacherFormDialogComponent } from '../../components/teacher-form-dialog/teacher-form-dialog.component';
import { TeacherStatusTagComponent } from '../../components/teacher-status-tag/teacher-status-tag.component';
import { TEACHER_IMPORT_EXTENSIONS } from '../../models/teacher-import';
import { TEACHER_PERMISSION } from '../../models/teacher-permissions';
import { TEACHER_ERROR, teacherSubjectsText, type Teacher } from '../../models/teacher.model';
import { TeachersService } from '../../services/teachers.service';
import { TeacherFormHooks, TeacherFormStore } from '../../state/teacher-form.store';

/** `id` của nút chính ở Toolbar — `toolbarAction` phát lại đúng mã này. */
const ACTION_ADD = 'add';
const ACTION_IMPORT = 'import';

/** Cột theo thứ tự của spec (màn Giáo viên); sắp xếp được: Họ tên (*Cần chốt* 3). Khoá cột = tên `sortBy`. */
const COLUMNS: readonly DataGridColumn[] = [
  {
    key: 'fullName',
    labelKey: 'trungTam.teachers.column.fullName',
    identifier: true,
    grow: true,
    sortable: true,
    width: '16rem',
  },
  { key: 'phone', labelKey: 'trungTam.teachers.column.phone', width: '9rem' },
  { key: 'subjects', labelKey: 'trungTam.teachers.column.subjects', width: '18rem' },
  { key: 'status', labelKey: 'trungTam.teachers.column.status', width: '8rem' },
  { key: 'note', labelKey: 'trungTam.teachers.column.note', width: '14rem' },
];

/** Thứ tự mặc định của máy chủ khi URL không có `sortBy` (spec, *Cần chốt* 3) — lưới hiện mũi tên đúng cột. */
const DEFAULT_SORT = 'fullName';

/**
 * Danh sách giáo viên — `Design/Screens/40-trung-tam-danh-muc-goc.md` (K1–K9 và màn Giáo viên), khuôn
 * `Templates/ListScreen.md`. Gác theo `trung-tam.teachers.*`: thiếu khoá thì nút đó ẨN, không vô hiệu hoá (CH-BR-04);
 * nút `show` cần đúng quyền vào màn nên cột hành động luôn có (K2). Không bộ lọc (*Cần chốt* 1), không Xuất, không chế độ xem,
 * không cột chọn (K1).
 */
@Component({
  selector: 'app-teacher-list',
  imports: [
    TranslatePipe,
    DisplayTextPipe,
    CoreAvatar,
    CoreButton,
    CoreDataGrid,
    CoreDataGridCell,
    CoreDialogConfirm,
    CoreEmptyState,
    CoreIcon,
    CorePageHeader,
    CoreTooltip,
    TeacherFormDialogComponent,
    TeacherStatusTagComponent,
  ],
  // Trang lấp chiều cao còn lại của `main`, chỉ thân lưới cuộn (Templates/ListScreen.md §4).
  hostDirectives: [CoreFill],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [ListStateStore, TeacherFormStore, NhapTepService],
  templateUrl: './teacher-list.page.html',
  styleUrl: './teacher-list.page.scss',
})
export class TeacherListPage implements AfterViewInit {
  private readonly service = inject(TeachersService);
  private readonly store = inject<ListStateStore<Teacher>>(ListStateStore);
  private readonly auth = inject(AuthService);
  private readonly translate = inject(TranslateService);
  private readonly toast = inject(ToastService);
  private readonly dialogs = inject(DialogService);
  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  protected readonly form = inject(TeacherFormStore);
  private readonly nhap = inject(NhapTepService);

  protected readonly columns = COLUMNS;
  protected readonly defaultSort = DEFAULT_SORT;
  protected readonly subjectsText = teacherSubjectsText;

  protected readonly list = this.store.connect((q) => this.service.list(q), { rowKey: 'id' });
  protected readonly rowKey = (t: Teacher): string => t.id;

  protected readonly canCreate = computed(() => this.auth.coQuyen(TEACHER_PERMISSION.create));
  protected readonly canUpdate = computed(() => this.auth.coQuyen(TEACHER_PERMISSION.update));
  protected readonly canDelete = computed(() => this.auth.coQuyen(TEACHER_PERMISSION.delete));
  /** Nhập chỉ khi có CẢ quyền Nhập và Thêm (`CH-BR-15`); thiếu một thì không vẽ nút, cả mục "Nhập…" ở menu gộp. */
  private readonly canImport = computed(
    () => this.auth.coQuyen(TEACHER_PERMISSION.import) && this.canCreate(),
  );
  protected readonly toolbarBusy = this.nhap.busy;

  private readonly tplRowActions =
    viewChild.required<TemplateRef<DataGridRowContext<Teacher>>>('tplRowActions');
  /** Cột hành động luôn có: nút `show` cần quyền Xem, mà người thấy màn thì có quyền Xem (K2, `CH-AC-02.2`). */
  protected readonly rowActions = computed(() => this.tplRowActions());

  protected readonly toolbarConfig = computed<ToolbarConfig>(() => ({
    search: { placeholderKey: 'trungTam.teachers.search.label' },
    import: { id: ACTION_IMPORT, labelKey: 'chung.thanhCongCu.nhap', hidden: !this.canImport() },
    primary: {
      id: ACTION_ADD,
      labelKey: 'trungTam.teachers.action.add',
      hidden: !this.canCreate(),
    },
  }));

  /** Việc sau khi hộp ghi xong: thêm về trang 1, sửa giữ trang, bản ghi cũ thì tải lại giữ trang (K3, K5). */
  private readonly hooks: TeacherFormHooks = {
    created: () => this.list.reload(),
    updated: () => this.list.reload({ keepPage: true }),
    stale: () => this.list.reload({ keepPage: true }),
  };

  constructor() {
    // Nhập từ tệp (K10): luồng chung của Core; xong thì lưới tải lại GIỮ trang (*Cần chốt chung* 11).
    this.nhap.connect({
      importId: ACTION_IMPORT,
      source: this.service.importSource(this.translate),
      extensions: TEACHER_IMPORT_EXTENSIONS,
      reload: () => this.list.reload({ keepPage: true }),
      titleKey: 'trungTam.teachers.import.title',
    });
  }

  ngAfterViewInit(): void {
    focusKhiMoDanhSach(this.host, this.list.isDefaultQuery);
  }

  protected onToolbar(e: ToolbarActionEvent): void {
    // Đồng bộ: hộp chọn tệp chỉ mở được trong lượt sự kiện của cú bấm. Sự kiện không phải Nhập bị bỏ qua.
    this.nhap.xuLy(e);
    if (e.id === ACTION_ADD) this.openCreate();
  }

  protected openCreate(): void {
    this.form.openCreate(this.hooks);
  }

  protected openEdit(teacher: Teacher): void {
    this.form.openEdit(teacher, this.hooks);
  }

  // ---- Xem chi tiết (K9): đọc MỘT bản ghi rồi mới mở hộp; nút `show` của dòng `loading` trong lúc chờ ----
  /** `id` dòng đang đọc chi tiết; bấm lặp (kể cả dòng khác) trong lúc đó không gửi thêm. */
  protected readonly viewingId = signal<string | null>(null);

  protected openView(row: Teacher): void {
    if (this.viewingId() !== null) return;
    this.viewingId.set(row.id);
    this.service
      .get(row.id)
      .pipe(finalize(() => this.viewingId.set(null)))
      .subscribe({
        next: (teacher) => this.form.openView(teacher, this.hooks),
        // Lỗi đi đường chung của interceptor (K7); không có bản ghi thì hộp không mở và danh sách tải lại (K5).
        error: (err: unknown) => {
          if (err instanceof ApiFailureError && err.body?.error.code === TEACHER_ERROR.notFound) {
            this.list.reload({ keepPage: true });
          }
        },
      });
  }

  /** "Xoá tìm kiếm" (CH-TB-10): màn không có bộ lọc, nên chỉ bỏ từ khoá. */
  protected clearSearch(): void {
    this.list.applyQuery({ searchText: '' });
  }

  // ---- Xoá (K4): hộp xác nhận mức `danger`; bị từ chối vì đang được dùng thì hộp thông báo `warning` ----
  protected readonly deleting = signal<Teacher | null>(null);
  protected readonly deleteBusy = signal(false);
  protected readonly deleteError = signal<string | null>(null);
  /** 404 khi xoá: dòng đã biến mất dưới chân người dùng — đóng hộp thì danh sách tải lại (K5). */
  private deleteStale = false;

  protected askDelete(teacher: Teacher): void {
    this.deleteError.set(null);
    this.deleteStale = false;
    this.deleting.set(teacher);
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
    const teacher = this.deleting();
    if (!teacher || this.deleteBusy()) return;
    this.deleteBusy.set(true);
    this.deleteError.set(null);
    this.service
      .delete(teacher.id)
      .pipe(finalize(() => this.deleteBusy.set(false)))
      .subscribe({
        next: () => {
          this.deleting.set(null);
          this.toast.thanhCong(
            this.translate.instant('trungTam.teachers.toast.deleted', {
              name: teacher.fullName,
            }) as string,
          );
          // Xoá một dòng đang có: giữ trang; store lùi về trang cuối có dữ liệu khi xoá dòng cuối (luật 9).
          this.list.reload({ keepPage: true });
        },
        error: (err: unknown) => this.onDeleteFailed(teacher, err),
      });
  }

  private onDeleteFailed(teacher: Teacher, err: unknown): void {
    const code = err instanceof ApiFailureError ? err.body?.error.code : undefined;
    if (err instanceof ApiFailureError && code === TEACHER_ERROR.inUse) {
      this.deleting.set(null);
      this.notifyInUse(teacher, err);
      return;
    }
    if (code === TEACHER_ERROR.notFound) this.deleteStale = true;
    this.deleteError.set(
      dichLoiBatKy(this.translate, err, (l) => fieldErrorsText(this.translate, l)),
    );
  }

  /**
   * Hộp thông báo `warning` (CH-TB-06, GV-BR-04, GV-AC-01.4): câu nêu tên, dòng nêu các lớp đang dạy (bỏ khi không có
   * lớp), câu gợi ý. Tham số do `messageParams` của mã lỗi cấp: `Name`, `ClassCount`, `ClassNames` (tối đa 5 tên đầu nối
   * bằng ", "); còn lớp ngoài danh sách đó thì nối thêm số lớp còn lại.
   */
  private notifyInUse(teacher: Teacher, err: ApiFailureError): void {
    const params = err.body?.error.messageParams;
    const t = (key: string, p?: object): string => this.translate.instant(key, p) as string;
    const classCount = Number(params?.['ClassCount'] ?? 0);
    const classNames = String(params?.['ClassNames'] ?? '').trim();
    const lines = [
      t('trungTam.teachers.inUse.message', { name: params?.['Name'] ?? teacher.fullName }),
    ];
    if (classNames !== '') {
      const shown = classNames.split(',').length;
      const more =
        classCount > shown ? t('trungTam.teachers.inUse.more', { count: classCount - shown }) : '';
      lines.push(t('trungTam.teachers.inUse.byClasses', { classNames }) + more);
    }
    lines.push(t('trungTam.teachers.inUse.hint'));
    this.dialogs
      .notify({
        title: t('trungTam.teachers.inUse.title'),
        message: lines.join('\n'),
        tone: 'warning',
      })
      .subscribe();
  }
}
