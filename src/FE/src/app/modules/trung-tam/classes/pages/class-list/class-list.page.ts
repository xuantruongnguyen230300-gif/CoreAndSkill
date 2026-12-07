import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  TemplateRef,
  computed,
  inject,
  viewChild,
} from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';

import { AuthService } from '../../../../../core/auth/auth.service';
import { injectCoreLocale } from '../../../../../core/config/core-i18n';
import { ListStateStore } from '../../../../../core/list/list-state.store';
import { CoreAvatar } from '../../../../../shared/components/avatar/public-api';
import { CoreButton } from '../../../../../shared/components/button/public-api';
import {
  CoreDataGrid,
  CoreDataGridCell,
  type DataGridColumn,
  type DataGridRowContext,
} from '../../../../../shared/components/data-grid/public-api';
import { CoreDialogConfirm } from '../../../../../shared/components/dialog-host/dialog-confirm.component';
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
import { DisplayDatePipe, DisplayTextPipe } from '../../../../../shared/pipes/format/format-pipes';
import { EXPORT_PATH } from '../../../export/services/trung-tam-export.service';
import { ListExportStore } from '../../../export/state/list-export.store';
import { CLASS_PERMISSION } from '../../models/class-permissions';
import { CLASS_ROUTE } from '../../models/class-routes';
import type { StudyClass } from '../../models/class.model';
import { ClassesService } from '../../services/classes.service';
import { ClassDeleteHooks, ClassDeleteStore } from '../../state/class-delete.store';
import { scheduleSummary } from '../../state/class-schedule-text';

/** `id` của nút chính và nút Xuất ở Toolbar — `toolbarAction` phát lại đúng mã này. */
const ACTION_ADD = 'add';
const ACTION_EXPORT = 'export';
/** Cột theo thứ tự của spec (màn Lớp học); sắp xếp được: Tên lớp và Ngày bắt đầu (*Cần chốt* 2). Khoá cột = tên `sortBy`. */
const COLUMNS: readonly DataGridColumn[] = [
  {
    key: 'name',
    labelKey: 'trungTam.classes.column.name',
    identifier: true,
    grow: true,
    sortable: true,
    width: '16rem',
  },
  { key: 'subjectName', labelKey: 'trungTam.classes.column.subject', width: '10rem' },
  { key: 'teacherName', labelKey: 'trungTam.classes.column.teacher', width: '12rem' },
  { key: 'schedule', labelKey: 'trungTam.classes.column.schedule', width: '20rem' },
  {
    key: 'startDate',
    labelKey: 'trungTam.classes.column.startDate',
    sortable: true,
    width: '8rem',
  },
  { key: 'endDate', labelKey: 'trungTam.classes.column.endDate', width: '8rem' },
];

/** Thứ tự mặc định của máy chủ khi URL không có `sortBy` (*Cần chốt* 2) — lưới hiện mũi tên đúng cột. */
const DEFAULT_SORT = 'name';

/**
 * Danh sách lớp học — `Design/Screens/41-trung-tam-lop-hoc-ghi-danh.md` (mục *Danh sách lớp học*), khuôn
 * `Templates/ListScreen.md`. Gác theo `trung-tam.classes.*`: thiếu khoá thì nút đó ẨN, không vô hiệu hoá (CH-BR-04);
 * thiếu cả `update` lẫn `delete` thì không cột hành động. Thêm và Sửa mở TRANG riêng (form có lịch học nhiều dòng); tên lớp
 * là liên kết sang chi tiết. Không bộ lọc (*Cần chốt* 1), không chế độ xem, không Cài đặt bảng, không cột chọn. Nút Xuất (khoá `trung-tam.classes.export`) tải tệp theo CÙNG từ khoá và sắp xếp với danh sách đang xem.
 */
@Component({
  selector: 'app-class-list',
  imports: [
    RouterLink,
    TranslatePipe,
    DisplayDatePipe,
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
  ],
  // Trang lấp chiều cao còn lại của `main`, chỉ thân lưới cuộn (Templates/ListScreen.md §4).
  hostDirectives: [CoreFill],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [ListStateStore, ClassDeleteStore, ListExportStore],
  templateUrl: './class-list.page.html',
  styleUrl: './class-list.page.scss',
})
export class ClassListPage implements AfterViewInit {
  private readonly service = inject(ClassesService);
  private readonly store = inject<ListStateStore<StudyClass>>(ListStateStore);
  private readonly auth = inject(AuthService);
  private readonly translate = inject(TranslateService);
  private readonly router = inject(Router);
  private readonly locale = injectCoreLocale();
  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  protected readonly del = inject(ClassDeleteStore);
  private readonly exporter = inject(ListExportStore);

  protected readonly columns = COLUMNS;
  protected readonly defaultSort = DEFAULT_SORT;
  protected readonly addRoute = [CLASS_ROUTE, 'new'];

  protected readonly list = this.store.connect((q) => this.service.list(q), { rowKey: 'id' });
  protected readonly rowKey = (c: StudyClass): string => c.id;

  protected readonly canCreate = computed(() => this.auth.coQuyen(CLASS_PERMISSION.create));
  protected readonly canUpdate = computed(() => this.auth.coQuyen(CLASS_PERMISSION.update));
  protected readonly canDelete = computed(() => this.auth.coQuyen(CLASS_PERMISSION.delete));
  private readonly canExport = computed(() => this.auth.coQuyen(CLASS_PERMISSION.export));
  protected readonly toolbarBusy = computed(() => ({ [ACTION_EXPORT]: this.exporter.busy() }));

  private readonly tplRowActions =
    viewChild.required<TemplateRef<DataGridRowContext<StudyClass>>>('tplRowActions');
  /** Không có khoá nào của hai hành động dòng thì `null` — cả cột không vẽ, kể cả tiêu đề (K2). */
  protected readonly rowActions = computed(() =>
    this.canUpdate() || this.canDelete() ? this.tplRowActions() : null,
  );

  protected readonly toolbarConfig = computed<ToolbarConfig>(() => ({
    search: { placeholderKey: 'trungTam.classes.search.label' },
    export: { id: ACTION_EXPORT, labelKey: 'chung.thanhCongCu.xuat', hidden: !this.canExport() },
    primary: {
      id: ACTION_ADD,
      labelKey: 'trungTam.classes.action.add',
      hidden: !this.canCreate(),
    },
  }));

  /** Việc sau khi hộp xoá xong: danh sách tải lại giữ trang; bản ghi đã mất thì cũng tải lại giữ trang (K4, K5). */
  protected readonly deleteHooks: ClassDeleteHooks = {
    deleted: () => this.list.reload({ keepPage: true }),
    stale: () => this.list.reload({ keepPage: true }),
  };

  ngAfterViewInit(): void {
    focusKhiMoDanhSach(this.host, this.list.isDefaultQuery);
  }

  /** Tên thứ đã dịch cho `scheduleSummary`. */
  private readonly dayName = (day: number): string =>
    this.translate.instant(`trungTam.classes.day.${day}`) as string;

  /** Ô "Lịch học": các dòng nối bằng dấu chấm phẩy; chưa xếp lịch thì rỗng (ô hiện "—" qua `coreText`). */
  protected scheduleText(c: StudyClass): string {
    return scheduleSummary(c.schedules, this.dayName, this.locale);
  }

  protected onToolbar(e: ToolbarActionEvent): void {
    if (e.id === ACTION_ADD) {
      // Thêm mới mở TRANG form; giữ truy vấn của danh sách trên URL để Huỷ, Lưu về đúng chỗ (Screens/41).
      void this.router.navigate(this.addRoute, { queryParamsHandling: 'preserve' });
    } else if (e.id === ACTION_EXPORT) {
      // Xuất theo từ khoá và sắp xếp đang xem, mọi trang (card Lớp học, mục Xuất).
      this.exporter.run(
        EXPORT_PATH.classes,
        this.list.query(),
        'trungTam.classes.export.success',
        this.list.totalCount(),
      );
    }
  }
}
