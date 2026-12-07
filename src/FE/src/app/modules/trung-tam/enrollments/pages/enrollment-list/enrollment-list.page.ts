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
import { DisplayDatePipe, DisplayTextPipe } from '../../../../../shared/pipes/format/format-pipes';
import { EnrollmentFilterPanelComponent } from '../../components/enrollment-filter-panel/enrollment-filter-panel.component';
import { EnrollmentFormDialogComponent } from '../../components/enrollment-form-dialog/enrollment-form-dialog.component';
import { EnrollmentStatusTagComponent } from '../../components/enrollment-status-tag/enrollment-status-tag.component';
import { ENROLLMENT_PERMISSION } from '../../models/enrollment-permissions';
import { ENROLLMENT_ERROR, type Enrollment } from '../../models/enrollment.model';
import { EnrollmentsService } from '../../services/enrollments.service';
import { EnrollmentClassOptionsStore } from '../../state/enrollment-class-options.store';
import { EnrollmentFilterStore } from '../../state/enrollment-filter.store';
import { EnrollmentFormHooks, EnrollmentFormStore } from '../../state/enrollment-form.store';

/** `id` của nút chính ở Toolbar — `toolbarAction` phát lại đúng mã này. */
const ACTION_ADD = 'add';

/** Cột theo thứ tự của spec (màn Ghi danh); sắp xếp được: Học sinh, Lớp, Ngày vào (*Cần chốt* 2). Khoá cột = tên `sortBy`. */
const COLUMNS: readonly DataGridColumn[] = [
  {
    key: 'studentName',
    labelKey: 'trungTam.enrollments.column.student',
    identifier: true,
    grow: true,
    sortable: true,
    width: '16rem',
  },
  {
    key: 'className',
    labelKey: 'trungTam.enrollments.column.class',
    sortable: true,
    width: '14rem',
  },
  {
    key: 'startDate',
    labelKey: 'trungTam.enrollments.column.startDate',
    sortable: true,
    width: '8rem',
  },
  { key: 'endDate', labelKey: 'trungTam.enrollments.column.endDate', width: '8rem' },
  { key: 'status', labelKey: 'trungTam.enrollments.column.status', width: '8rem' },
  { key: 'note', labelKey: 'trungTam.enrollments.column.note', width: '14rem' },
];

/** Thứ tự mặc định khi URL không có `sortBy` (spec): ngày vào giảm dần — `EnrollmentsService.list` gửi đúng thứ tự đó. */
const DEFAULT_SORT = 'startDate';

/**
 * Danh sách ghi danh — `Design/Screens/41-trung-tam-lop-hoc-ghi-danh.md` (màn Ghi danh), khuôn
 * `Templates/ListScreen.md`. Gác theo `trung-tam.enrollments.*`: thiếu khoá thì nút đó ẨN, không vô hiệu hoá (CH-BR-04);
 * thiếu cả `update` lẫn `delete` thì không cột hành động. Không chế độ xem, không Cài đặt bảng, không cột chọn (K1).
 * Bộ lọc `classId` nhận liên kết từ chi tiết lớp: mở màn với điều kiện trên URL thì focus vùng cuộn của lưới.
 */
@Component({
  selector: 'app-enrollment-list',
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
    EnrollmentFilterPanelComponent,
    EnrollmentFormDialogComponent,
    EnrollmentStatusTagComponent,
  ],
  // Trang lấp chiều cao còn lại của `main`, chỉ thân lưới cuộn (Templates/ListScreen.md §4).
  hostDirectives: [CoreFill],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    ListStateStore,
    EnrollmentClassOptionsStore,
    EnrollmentFilterStore,
    EnrollmentFormStore,
  ],
  templateUrl: './enrollment-list.page.html',
  styleUrl: './enrollment-list.page.scss',
})
export class EnrollmentListPage implements AfterViewInit {
  private readonly service = inject(EnrollmentsService);
  private readonly store = inject<ListStateStore<Enrollment>>(ListStateStore);
  private readonly auth = inject(AuthService);
  private readonly translate = inject(TranslateService);
  private readonly toast = inject(ToastService);
  private readonly dialogs = inject(DialogService);
  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  protected readonly filter = inject(EnrollmentFilterStore);
  protected readonly form = inject(EnrollmentFormStore);

  protected readonly columns = COLUMNS;
  protected readonly filterPanelId = 'enrollment-filter';
  protected readonly defaultSort = DEFAULT_SORT;

  protected readonly list = this.store.connect((q) => this.service.list(q), { rowKey: 'id' });
  protected readonly rowKey = (e: Enrollment): string => e.id;

  protected readonly canCreate = computed(() => this.auth.coQuyen(ENROLLMENT_PERMISSION.create));
  protected readonly canUpdate = computed(() => this.auth.coQuyen(ENROLLMENT_PERMISSION.update));
  protected readonly canDelete = computed(() => this.auth.coQuyen(ENROLLMENT_PERMISSION.delete));

  private readonly tplRowActions =
    viewChild.required<TemplateRef<DataGridRowContext<Enrollment>>>('tplRowActions');
  /** Không có khoá nào của hai hành động dòng thì `null` — cả cột không vẽ, kể cả tiêu đề (K2). */
  protected readonly rowActions = computed(() =>
    this.canUpdate() || this.canDelete() ? this.tplRowActions() : null,
  );

  protected readonly toolbarConfig = computed<ToolbarConfig>(() => ({
    search: { placeholderKey: 'trungTam.enrollments.search.label' },
    filter: true,
    primary: {
      id: ACTION_ADD,
      labelKey: 'trungTam.enrollments.action.add',
      hidden: !this.canCreate(),
    },
  }));

  /** Việc sau khi hộp ghi xong: ghi danh mới về trang 1, sửa giữ trang, bản ghi cũ thì tải lại giữ trang (K3, K5). */
  private readonly hooks: EnrollmentFormHooks = {
    created: () => this.list.reload(),
    updated: () => this.list.reload({ keepPage: true }),
    stale: () => this.list.reload({ keepPage: true }),
  };

  constructor() {
    // Liên kết từ chi tiết lớp mang sẵn `classId`: nạp danh mục lớp để chip điều kiện có tên.
    this.filter.init();
  }

  ngAfterViewInit(): void {
    focusKhiMoDanhSach(this.host, this.list.isDefaultQuery);
  }

  protected onToolbar(e: ToolbarActionEvent): void {
    if (e.id === ACTION_ADD) this.openCreate();
  }

  protected openCreate(): void {
    this.form.openCreate(this.hooks);
  }

  protected openEdit(enrollment: Enrollment): void {
    this.form.openEdit(enrollment, this.hooks);
  }

  // ---- Huỷ ghi danh (K4): hộp xác nhận mức `danger`; bị từ chối vì đang được dùng thì hộp thông báo `warning` ----
  protected readonly deleting = signal<Enrollment | null>(null);
  protected readonly deleteBusy = signal(false);
  protected readonly deleteError = signal<string | null>(null);
  /** 404 khi huỷ: dòng đã biến mất dưới chân người dùng — đóng hộp thì danh sách tải lại (K5). */
  private deleteStale = false;

  protected askDelete(enrollment: Enrollment): void {
    this.deleteError.set(null);
    this.deleteStale = false;
    this.deleting.set(enrollment);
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
    const enrollment = this.deleting();
    if (!enrollment || this.deleteBusy()) return;
    this.deleteBusy.set(true);
    this.deleteError.set(null);
    this.service
      .delete(enrollment.id)
      .pipe(finalize(() => this.deleteBusy.set(false)))
      .subscribe({
        next: () => {
          this.deleting.set(null);
          this.toast.thanhCong(
            this.translate.instant('trungTam.enrollments.toast.deleted', {
              student: enrollment.studentName,
              class: enrollment.className,
            }) as string,
          );
          // Huỷ một dòng đang có: giữ trang; store lùi về trang cuối có dữ liệu khi huỷ dòng cuối (luật 9).
          this.list.reload({ keepPage: true });
        },
        error: (err: unknown) => this.onDeleteFailed(enrollment, err),
      });
  }

  private onDeleteFailed(enrollment: Enrollment, err: unknown): void {
    const code = err instanceof ApiFailureError ? err.body?.error.code : undefined;
    if (err instanceof ApiFailureError && code === ENROLLMENT_ERROR.inUse) {
      this.deleting.set(null);
      this.notifyInUse(enrollment, err);
      return;
    }
    if (code === ENROLLMENT_ERROR.notFound) this.deleteStale = true;
    this.deleteError.set(
      dichLoiBatKy(this.translate, err, (l) => fieldErrorsText(this.translate, l)),
    );
  }

  /**
   * Hộp thông báo `warning` (CH-TB-06, GD-BR-06): câu nêu tên, dòng nơi dùng (bỏ dòng có số 0), câu gợi ý. Tham số của
   * câu do `messageParams` của mã lỗi cấp (`StudentName`, `ClassName`, `AttendanceCount`, `ReceivableCount`).
   */
  private notifyInUse(enrollment: Enrollment, err: ApiFailureError): void {
    const params = err.body?.error.messageParams;
    const t = (key: string, p?: object): string => this.translate.instant(key, p) as string;
    const attendance = Number(params?.['AttendanceCount'] ?? 0);
    const receivables = Number(params?.['ReceivableCount'] ?? 0);
    const lines = [
      t('trungTam.enrollments.inUse.message', {
        student: params?.['StudentName'] ?? enrollment.studentName,
        class: params?.['ClassName'] ?? enrollment.className,
      }),
    ];
    if (attendance > 0) {
      lines.push(t('trungTam.enrollments.inUse.byAttendance', { count: attendance }));
    }
    if (receivables > 0) {
      lines.push(t('trungTam.enrollments.inUse.byReceivables', { count: receivables }));
    }
    lines.push(t('trungTam.enrollments.inUse.hint'));
    this.dialogs
      .notify({
        title: t('trungTam.enrollments.inUse.title'),
        message: lines.join('\n'),
        tone: 'warning',
      })
      .subscribe();
  }
}
