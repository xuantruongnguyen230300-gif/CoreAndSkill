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
import { SubjectFormDialogComponent } from '../../components/subject-form-dialog/subject-form-dialog.component';
import { SUBJECT_IMPORT_EXTENSIONS } from '../../models/subject-import';
import { SUBJECT_PERMISSION } from '../../models/subject-permissions';
import { SUBJECT_ERROR, type Subject } from '../../models/subject.model';
import { SubjectsService } from '../../services/subjects.service';
import { SubjectFormHooks, SubjectFormStore } from '../../state/subject-form.store';

/** `id` của nút chính ở Toolbar — `toolbarAction` phát lại đúng mã này. */
const ACTION_ADD = 'add';
const ACTION_IMPORT = 'import';

/** Một cột định danh, sắp xếp được (spec màn Môn học). Khoá cột = tên `sortBy`. */
const COLUMNS: readonly DataGridColumn[] = [
  {
    key: 'name',
    labelKey: 'trungTam.subjects.column.name',
    identifier: true,
    grow: true,
    sortable: true,
    width: '20rem',
  },
];

/** Thứ tự mặc định của máy chủ khi URL không có `sortBy` (spec, *Cần chốt* của màn) — lưới hiện mũi tên đúng cột. */
const DEFAULT_SORT = 'name';

/**
 * Danh sách môn học — `Design/Screens/40-trung-tam-danh-muc-goc.md` (K1–K8 và màn Môn học), khuôn
 * `Templates/ListScreen.md`. Gác theo `trung-tam.subjects.*`: thiếu khoá thì nút đó ẨN, không vô hiệu hoá (CH-BR-04);
 * nút `show` cần đúng quyền vào màn nên cột hành động luôn có (K2). Không bộ lọc, không chế độ xem, không cột chọn (K1).
 */
@Component({
  selector: 'app-subject-list',
  imports: [
    TranslatePipe,
    CoreButton,
    CoreDataGrid,
    CoreDataGridCell,
    CoreDialogConfirm,
    CoreEmptyState,
    CoreIcon,
    CorePageHeader,
    CoreTooltip,
    SubjectFormDialogComponent,
  ],
  // Trang lấp chiều cao còn lại của `main`, chỉ thân lưới cuộn (Templates/ListScreen.md §4).
  hostDirectives: [CoreFill],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [ListStateStore, SubjectFormStore, NhapTepService],
  templateUrl: './subject-list.page.html',
  styleUrl: './subject-list.page.scss',
})
export class SubjectListPage implements AfterViewInit {
  private readonly service = inject(SubjectsService);
  private readonly store = inject<ListStateStore<Subject>>(ListStateStore);
  private readonly auth = inject(AuthService);
  private readonly translate = inject(TranslateService);
  private readonly toast = inject(ToastService);
  private readonly dialogs = inject(DialogService);
  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  protected readonly form = inject(SubjectFormStore);
  private readonly nhap = inject(NhapTepService);

  protected readonly columns = COLUMNS;
  protected readonly defaultSort = DEFAULT_SORT;

  protected readonly list = this.store.connect((q) => this.service.list(q), { rowKey: 'id' });
  protected readonly rowKey = (s: Subject): string => s.id;

  protected readonly canCreate = computed(() => this.auth.coQuyen(SUBJECT_PERMISSION.create));
  protected readonly canUpdate = computed(() => this.auth.coQuyen(SUBJECT_PERMISSION.update));
  protected readonly canDelete = computed(() => this.auth.coQuyen(SUBJECT_PERMISSION.delete));
  /** Nhập chỉ khi có CẢ quyền Nhập và Thêm (`CH-BR-15`); thiếu một thì không vẽ nút, cả mục "Nhập…" ở menu gộp. */
  private readonly canImport = computed(
    () => this.auth.coQuyen(SUBJECT_PERMISSION.import) && this.canCreate(),
  );
  protected readonly toolbarBusy = this.nhap.busy;

  private readonly tplRowActions =
    viewChild.required<TemplateRef<DataGridRowContext<Subject>>>('tplRowActions');
  /** Cột hành động luôn có: nút `show` cần quyền Xem, mà người thấy màn thì có quyền Xem (K2, `CH-AC-02.2`). */
  protected readonly rowActions = computed(() => this.tplRowActions());

  protected readonly toolbarConfig = computed<ToolbarConfig>(() => ({
    search: { placeholderKey: 'trungTam.subjects.search.label' },
    import: { id: ACTION_IMPORT, labelKey: 'chung.thanhCongCu.nhap', hidden: !this.canImport() },
    primary: {
      id: ACTION_ADD,
      labelKey: 'trungTam.subjects.action.add',
      hidden: !this.canCreate(),
    },
  }));

  /** Việc sau khi hộp ghi xong: thêm về trang 1, sửa giữ trang, bản ghi cũ thì tải lại giữ trang (K3, K5). */
  private readonly hooks: SubjectFormHooks = {
    created: () => this.list.reload(),
    updated: () => this.list.reload({ keepPage: true }),
    stale: () => this.list.reload({ keepPage: true }),
  };

  constructor() {
    // Nhập từ tệp (K10): luồng chung của Core; xong thì lưới tải lại GIỮ trang (*Cần chốt chung* 11).
    this.nhap.connect({
      importId: ACTION_IMPORT,
      source: this.service.importSource(this.translate),
      extensions: SUBJECT_IMPORT_EXTENSIONS,
      reload: () => this.list.reload({ keepPage: true }),
      titleKey: 'trungTam.subjects.import.title',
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

  protected openEdit(subject: Subject): void {
    this.form.openEdit(subject, this.hooks);
  }

  // ---- Xem chi tiết (K9): đọc MỘT bản ghi rồi mới mở hộp; nút `show` của dòng `loading` trong lúc chờ ----
  /** `id` dòng đang đọc chi tiết; bấm lặp (kể cả dòng khác) trong lúc đó không gửi thêm. */
  protected readonly viewingId = signal<string | null>(null);

  protected openView(row: Subject): void {
    if (this.viewingId() !== null) return;
    this.viewingId.set(row.id);
    this.service
      .get(row.id)
      .pipe(finalize(() => this.viewingId.set(null)))
      .subscribe({
        next: (subject) => this.form.openView(subject, this.hooks),
        // Lỗi đi đường chung của interceptor (K7); không có bản ghi thì hộp không mở và danh sách tải lại (K5).
        error: (err: unknown) => {
          if (err instanceof ApiFailureError && err.body?.error.code === SUBJECT_ERROR.notFound) {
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
  protected readonly deleting = signal<Subject | null>(null);
  protected readonly deleteBusy = signal(false);
  protected readonly deleteError = signal<string | null>(null);
  /** 404 khi xoá: dòng đã biến mất dưới chân người dùng — đóng hộp thì danh sách tải lại (K5). */
  private deleteStale = false;

  protected askDelete(subject: Subject): void {
    this.deleteError.set(null);
    this.deleteStale = false;
    this.deleting.set(subject);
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
    const subject = this.deleting();
    if (!subject || this.deleteBusy()) return;
    this.deleteBusy.set(true);
    this.deleteError.set(null);
    this.service
      .delete(subject.id)
      .pipe(finalize(() => this.deleteBusy.set(false)))
      .subscribe({
        next: () => {
          this.deleting.set(null);
          this.toast.thanhCong(
            this.translate.instant('trungTam.subjects.toast.deleted', {
              name: subject.name,
            }) as string,
          );
          // Xoá một dòng đang có: giữ trang; store lùi về trang cuối có dữ liệu khi xoá dòng cuối (luật 9).
          this.list.reload({ keepPage: true });
        },
        error: (err: unknown) => this.onDeleteFailed(subject, err),
      });
  }

  private onDeleteFailed(subject: Subject, err: unknown): void {
    const code = err instanceof ApiFailureError ? err.body?.error.code : undefined;
    if (err instanceof ApiFailureError && code === SUBJECT_ERROR.inUse) {
      this.deleting.set(null);
      this.notifyInUse(subject, err);
      return;
    }
    if (code === SUBJECT_ERROR.notFound) this.deleteStale = true;
    this.deleteError.set(
      dichLoiBatKy(this.translate, err, (l) => fieldErrorsText(this.translate, l)),
    );
  }

  /**
   * Hộp thông báo `warning` (CH-TB-06, MH-BR-03): câu nêu tên, dòng nơi dùng (bỏ dòng có số 0), câu gợi ý. Tham số của câu
   * do `messageParams` của mã lỗi cấp (`Name`, `ClassCount`, `TeacherCount`).
   */
  private notifyInUse(subject: Subject, err: ApiFailureError): void {
    const params = err.body?.error.messageParams;
    const t = (key: string, p?: object): string => this.translate.instant(key, p) as string;
    const classCount = Number(params?.['ClassCount'] ?? 0);
    const teacherCount = Number(params?.['TeacherCount'] ?? 0);
    const lines = [
      t('trungTam.subjects.inUse.message', { name: params?.['Name'] ?? subject.name }),
    ];
    if (classCount > 0) lines.push(t('trungTam.subjects.inUse.byClasses', { count: classCount }));
    if (teacherCount > 0) {
      lines.push(t('trungTam.subjects.inUse.byTeachers', { count: teacherCount }));
    }
    lines.push(t('trungTam.subjects.inUse.hint'));
    this.dialogs
      .notify({
        title: t('trungTam.subjects.inUse.title'),
        message: lines.join('\n'),
        tone: 'warning',
      })
      .subscribe();
  }
}
