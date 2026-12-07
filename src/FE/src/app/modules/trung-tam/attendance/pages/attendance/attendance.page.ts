import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  computed,
  effect,
  inject,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';

import { UnsavedChangesService } from '../../../../../core/unsaved-changes/unsaved-changes.service';
import { CoreAlert, CoreLiveRegion } from '../../../../../shared/components/alert/public-api';
import { CoreButton } from '../../../../../shared/components/button/public-api';
import { CoreCombobox } from '../../../../../shared/components/combobox/public-api';
import {
  CoreDataGrid,
  CoreDataGridCell,
  type DataGridColumn,
} from '../../../../../shared/components/data-grid/public-api';
import { CoreDatePicker } from '../../../../../shared/components/date-picker/public-api';
import { CoreDialogConfirm } from '../../../../../shared/components/dialog-host/dialog-confirm.component';
import { CoreEmptyState } from '../../../../../shared/components/empty-state/public-api';
import { CoreFormField } from '../../../../../shared/components/form-field/public-api';
import { CoreIcon } from '../../../../../shared/components/icon/public-api';
import { CoreAvatar } from '../../../../../shared/components/avatar/public-api';
import { CoreFill, CoreGrid } from '../../../../../shared/components/layout/public-api';
import { focusVungCuonLuoi } from '../../../../../shared/components/list-view/list-view-focus';
import { CorePageHeader } from '../../../../../shared/components/page-header/public-api';
import { CoreSegmented } from '../../../../../shared/components/segmented/public-api';
import type {
  ToolbarActionEvent,
  ToolbarConfig,
} from '../../../../../shared/components/toolbar/public-api';
import { DisplayDatePipe } from '../../../../../shared/pipes/format/format-pipes';
import { AttendanceStatusTagComponent } from '../../components/attendance-status-tag/attendance-status-tag.component';
import { AttendanceSummaryComponent } from '../../components/attendance-summary/attendance-summary.component';
import {
  ATTENDANCE_STATUSES,
  ATTENDANCE_STATUS_LABEL_KEY,
  type AttendanceStatus,
} from '../../models/attendance.model';
import { AttendanceClassOptionsStore } from '../../state/attendance-class-options.store';
import { AttendanceSheetStore } from '../../state/attendance-sheet.store';

/** `id` của nút chính ở Toolbar — `toolbarAction` phát lại đúng mã này. */
const ACTION_SAVE = 'save';

/** Ba cột của spec màn; chỉ Học sinh sắp xếp được, mặc định tăng. Khoá cột Học sinh = tên `sortBy`. */
const COLUMNS: readonly DataGridColumn[] = [
  {
    key: 'student',
    labelKey: 'trungTam.attendance.column.student',
    identifier: true,
    sortable: true,
    width: '18rem',
  },
  { key: 'birthDate', labelKey: 'trungTam.attendance.column.birthDate', width: '9rem' },
  {
    key: 'attendance',
    labelKey: 'trungTam.attendance.column.attendance',
    grow: true,
    width: '24rem',
  },
];

/**
 * Màn Điểm danh — `Design/Screens/42-trung-tam-diem-danh-hoc-phi-bao-cao.md` (mục *Điểm danh*), khuôn
 * `Templates/ListScreen.md` thêm một hàng chọn buổi (Ngoại lệ 1). Trạng thái ở `AttendanceSheetStore`; trang chỉ nối ô,
 * lưới và hộp. Gác bằng `trung-tam.attendance.read`; ba chế độ của ô Điểm danh theo quyền Thêm, Sửa và việc buổi đã có
 * chưa (CH-BR-04). Đăng ký "còn thay đổi chưa lưu" với `UnsavedChangesService` — tuyến có `unsavedChangesGuard` — còn
 * đổi Lớp, Ngày thì store hỏi bằng `core-dialog-confirm`. Lớp và ngày đang hiện nằm trên URL (`classId`, `sessionDate`).
 */
@Component({
  selector: 'app-attendance',
  imports: [
    ReactiveFormsModule,
    TranslatePipe,
    DisplayDatePipe,
    CoreAlert,
    CoreAvatar,
    CoreButton,
    CoreCombobox,
    CoreDataGrid,
    CoreDataGridCell,
    CoreDatePicker,
    CoreDialogConfirm,
    CoreEmptyState,
    CoreFormField,
    CoreGrid,
    CoreIcon,
    CoreLiveRegion,
    CorePageHeader,
    CoreSegmented,
    AttendanceStatusTagComponent,
    AttendanceSummaryComponent,
  ],
  // Trang lấp chiều cao còn lại của `main`, chỉ thân lưới cuộn (Templates/ListScreen.md §4).
  hostDirectives: [CoreFill],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [AttendanceClassOptionsStore, AttendanceSheetStore],
  templateUrl: './attendance.page.html',
  styleUrl: './attendance.page.scss',
})
export class AttendancePage implements AfterViewInit {
  private readonly translate = inject(TranslateService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly unsavedChanges = inject(UnsavedChangesService);
  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  protected readonly store = inject(AttendanceSheetStore);

  protected readonly columns = COLUMNS;
  protected readonly rowKey = (r: { enrollmentId: string }): string => r.enrollmentId;
  /** Đổi khi bản dịch về — nhãn ba lựa chọn tính lại; dùng chung cho mọi hàng (không dịch trong từng hàng). */
  private readonly translationTick = toSignal(
    this.translate.stream(ATTENDANCE_STATUS_LABEL_KEY.present),
  );
  protected readonly statusOptions = computed(() => {
    this.translationTick();
    return ATTENDANCE_STATUSES.map((value) => ({
      value,
      label: this.translate.instant(ATTENDANCE_STATUS_LABEL_KEY[value]) as string,
    }));
  });

  protected readonly toolbarConfig = computed<ToolbarConfig>(() => {
    const reason = this.store.saveDisabledReason();
    return {
      search: { placeholderKey: 'trungTam.attendance.search.label' },
      primary: {
        id: ACTION_SAVE,
        labelKey: 'trungTam.attendance.action.save',
        icon: 'save',
        hidden: !this.store.editable(),
        disabled: reason !== null,
        ...(reason === null ? {} : { disabledReasonKey: reason }),
      },
    };
  });
  protected readonly toolbarBusy = computed(() => ({ [ACTION_SAVE]: this.store.saving() }));
  /** Lưới không sửa được khi đang lưu hay đang tải lại: các `Segmented` `disabled` (spec màn, *đang lưu*). */
  protected readonly busy = computed(() => this.store.saving() || this.store.loading());

  constructor() {
    const query = this.route.snapshot.queryParamMap;
    this.store.init(query.get('classId'), query.get('sessionDate'));

    // Lớp và ngày đang hiện lên URL, thay chỗ — để liên kết chia sẻ, Back và tải lại trang mở đúng buổi.
    effect(() => {
      const selection = this.store.applied();
      void this.router.navigate([], {
        relativeTo: this.route,
        queryParams: { classId: selection?.classId ?? null, sessionDate: selection?.date ?? null },
        queryParamsHandling: 'merge',
        replaceUrl: true,
      });
    });

    const hasUnsavedChanges = (): boolean => this.store.dirty();
    this.unsavedChanges.dangKy(hasUnsavedChanges);
    inject(DestroyRef).onDestroy(() => this.unsavedChanges.huyDangKy(hasUnsavedChanges));
  }

  ngAfterViewInit(): void {
    // Mở màn chưa chọn lớp: focus ô Lớp (ô tìm chưa có gì để tìm). Mở từ liên kết đã mang lớp và ngày: vùng cuộn của lưới.
    if (this.store.applied() === null) {
      this.host.querySelector<HTMLElement>('#attendance-class input')?.focus();
    } else {
      focusVungCuonLuoi(this.host);
    }
  }

  protected onToolbar(e: ToolbarActionEvent): void {
    if (e.id === ACTION_SAVE) this.store.save();
  }

  protected onStatus(enrollmentId: string, status: AttendanceStatus): void {
    this.store.setStatus(enrollmentId, status);
  }
}
