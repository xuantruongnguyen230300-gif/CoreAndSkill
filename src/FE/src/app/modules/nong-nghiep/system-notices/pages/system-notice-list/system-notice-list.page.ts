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
import { DialogService } from '../../../../../shared/components/dialog-host/dialog.service';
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
import { DisplayDatePipe, DisplayTextPipe } from '../../../../../shared/pipes/format/format-pipes';
import { ConfirmActionDialogComponent } from '../../../shared/components/confirm-action-dialog/confirm-action-dialog.component';
import { ListFilterPanelComponent } from '../../../shared/components/list-filter-panel/list-filter-panel.component';
import { RowMenuComponent } from '../../../shared/components/row-menu/row-menu.component';
import { nongNghiepPermission } from '../../../shared/models/nong-nghiep-resources';
import { SYSTEM_NOTICE_STATUS_TAGS } from '../../../shared/models/status-tags';
import {
  ConfirmActionStore,
  type ConfirmRequest,
} from '../../../shared/state/confirm-action.store';
import { withDefaultFilters } from '../../../shared/state/default-filters';
import { ListFilterState } from '../../../shared/state/list-filter.state';
import { SystemNoticeDetailDialogComponent } from '../../components/system-notice-detail-dialog/system-notice-detail-dialog.component';
import { SystemNoticeFormDialogComponent } from '../../components/system-notice-form-dialog/system-notice-form-dialog.component';
import { SYSTEM_NOTICE_ERROR, type SystemNotice } from '../../models/system-notice.model';
import { SystemNoticesService } from '../../services/system-notices.service';
import { SystemNoticeFormStore } from '../../state/system-notice-form.store';

const ACTION_ADD = 'add';
const MENU_SEND = 'send';
const MENU_DELETE = 'delete';
const RESOURCE = 'system-notices';
const k = (path: string): string => `nongNghiep.systemNotices.${path}`;

const COLUMNS: readonly DataGridColumn[] = [
  { key: 'code', labelKey: k('col.code'), identifier: true, sortable: true, width: '10rem' },
  { key: 'title', labelKey: k('col.title'), sortable: true, grow: true, width: '22rem' },
  { key: 'recipients', labelKey: k('col.recipients'), width: '18rem' },
  { key: 'status', labelKey: k('col.status'), sortable: true, width: '16rem' },
  { key: 'sentAt', labelKey: k('col.sentAt'), sortable: true, width: '12rem' },
];

/** Chip bật sẵn (spec màn 77): Hoạt động. */
const DEFAULT_FILTERS = { isActive: 'true' } as const;

const FILTERS = [
  { key: 'status', labelKey: k('filter.status') },
  { key: 'isActive', labelKey: k('filter.active') },
] as const;

/**
 * Danh sách thông báo hệ thống — `Design/Screens/77-…`, mục *Danh sách thông báo hệ thống* (khuôn K1, C1): lưới lấp chiều cao;
 * không Nhập, Xuất, Thêm từ hệ thống, không lọc Kênh. Cột hành động theo trạng thái: `show`; `edit` (nháp, hay đã gửi để đổi
 * Hoạt động); menu `…` — "Gửi…" (nháp, có quyền Gửi) và "Xoá…" (nháp, có quyền Xoá); mục không áp dụng thì KHÔNG vẽ. Thêm, Sửa
 * là hộp soạn (`SystemNoticeFormStore`); Gửi từ dòng là hộp xác nhận `warning`. Chip *Hoạt động* bật sẵn (`THT-AC-04.1`):
 * `DEFAULT_FILTERS`, gỡ được, mặc định không lên URL.
 */
@Component({
  selector: 'app-system-notice-list',
  imports: [
    ConfirmActionDialogComponent,
    ListFilterPanelComponent,
    RowMenuComponent,
    SystemNoticeDetailDialogComponent,
    SystemNoticeFormDialogComponent,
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
    DisplayTextPipe,
  ],
  hostDirectives: [CoreFill],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [ListStateStore, ConfirmActionStore, SystemNoticeFormStore],
  templateUrl: './system-notice-list.page.html',
})
export class SystemNoticeListPage implements AfterViewInit {
  private readonly service = inject(SystemNoticesService);
  private readonly store = inject<ListStateStore<SystemNotice>>(ListStateStore);
  private readonly auth = inject(AuthService);
  private readonly translate = inject(TranslateService);
  private readonly dialogs = inject(DialogService);
  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  protected readonly confirm = inject(ConfirmActionStore);
  protected readonly form = inject(SystemNoticeFormStore);

  protected readonly columns = COLUMNS;
  protected readonly defaultSort = 'code';
  protected readonly filterPanelId = 'system-notice-filter';
  protected readonly statusTags = SYSTEM_NOTICE_STATUS_TAGS;

  protected readonly list = this.store.connect(
    (q) => this.service.list(withDefaultFilters(q, DEFAULT_FILTERS)),
    { rowKey: 'id' },
  );
  protected readonly rowKey = (n: SystemNotice): string => n.id;

  private readonly can = (a: 'create' | 'update' | 'delete' | 'send'): boolean =>
    this.auth.coQuyen(nongNghiepPermission(RESOURCE, a));
  protected readonly canCreate = computed(() => this.can('create'));
  protected readonly canUpdate = computed(() => this.can('update'));
  protected readonly canSend = computed(() => this.can('send'));
  private readonly canDelete = computed(() => this.can('delete'));

  /** Thông báo đang xem ở hộp xem; `null` thì hộp đóng. */
  protected readonly viewing = signal<SystemNotice | null>(null);
  protected readonly viewLoadingId = signal<string | null>(null);

  private readonly filterOptionsMap = computed<Record<string, readonly CoreComboboxOption[]>>(
    () => {
      const t = (key: string): string => this.translate.instant(key) as string;
      return {
        status: [
          { key: 'DRAFT', label: t(k('status.draft')) },
          { key: 'SENT', label: t(k('status.sent')) },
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
    k('search'),
    (key) => this.filterOptionsMap()[key] ?? [],
    DEFAULT_FILTERS,
  );

  private readonly tplRowActions =
    viewChild.required<TemplateRef<DataGridRowContext<SystemNotice>>>('tplRowActions');
  /** Cột hành động luôn có: nút `show` cần quyền Xem, mà người thấy màn thì có quyền Xem (K2). */
  protected readonly rowActions = computed(() => this.tplRowActions());

  protected readonly toolbarConfig = computed<ToolbarConfig>(() => ({
    search: { placeholderKey: k('search') },
    filter: true,
    primary: { id: ACTION_ADD, labelKey: k('action.add'), hidden: !this.canCreate() },
  }));

  protected readonly reload = (): void => this.list.reload({ keepPage: true });
  private readonly formHooks = { saved: (): void => this.list.reload({ keepPage: true }) };

  ngAfterViewInit(): void {
    focusKhiMoDanhSach(this.host, this.list.isDefaultQuery);
  }

  protected setFilter(e: { key: string; value: string | null }): void {
    this.filter.set(e.key, e.value);
  }

  protected onToolbar(e: ToolbarActionEvent): void {
    if (e.id === ACTION_ADD) this.openAdd();
  }

  protected openAdd(): void {
    this.form.openCreate({ saved: () => this.list.reload() });
  }

  protected openEdit(n: SystemNotice): void {
    this.form.openEdit(n, this.formHooks);
  }

  /** Nút `show`: đọc chi tiết (người nhận đủ) rồi mở hộp xem; bản ghi không còn thì tải lại danh sách. */
  protected openView(n: SystemNotice): void {
    if (this.viewLoadingId() !== null) return;
    this.viewLoadingId.set(n.id);
    this.service.get(n.id).subscribe({
      next: (record) => {
        this.viewLoadingId.set(null);
        this.viewing.set(record);
      },
      error: () => {
        this.viewLoadingId.set(null);
        this.reload();
      },
    });
  }

  protected closeView(): void {
    this.viewing.set(null);
  }

  /** [Sửa…] ở hộp xem: đóng hộp xem rồi mở hộp soạn với bản ghi đã đọc. */
  protected editFromView(): void {
    const n = this.viewing();
    this.viewing.set(null);
    if (n) this.openEdit(n);
  }

  /** `edit`: nháp sửa mọi ô; đã gửi chỉ đổi Hoạt động (`THT-AC-03.6`). */
  protected canEditRow(): boolean {
    return this.canUpdate();
  }

  // ---- menu `…`: mục không áp dụng cho trạng thái của dòng hay thiếu khoá thì KHÔNG vẽ ----
  protected menuItems(n: SystemNotice): UiMenuItem[] {
    const t = (key: string): string => this.translate.instant(k(`action.${key}`)) as string;
    const items: UiMenuItem[] = [];
    if (n.status === 'draft' && this.canSend()) items.push({ key: MENU_SEND, label: t('send') });
    if (n.status === 'draft' && this.canDelete()) {
      items.push({ key: MENU_DELETE, label: t('delete'), danger: true });
    }
    return items;
  }

  protected onMenu(key: string, n: SystemNotice): void {
    if (key === MENU_SEND) this.confirm.ask(this.sendRequest(n));
    else if (key === MENU_DELETE) this.confirm.ask(this.deleteRequest(n));
  }

  private t(key: string, params?: object): string {
    return this.translate.instant(key, params) as string;
  }

  /** Gửi từ dòng: hộp xác nhận `warning`; không người nhận → hộp thông báo; đã gửi rồi → hộp thông báo rồi tải lại. */
  private sendRequest(n: SystemNotice): ConfirmRequest {
    return {
      severity: 'warning',
      title: this.t(k('send.title'), { title: n.title }),
      message: this.t(k('send.message')),
      confirmLabel: this.t(k('send.confirm')),
      run: () => this.service.send(n.id),
      success: this.t(k('toast.sent'), { title: n.title }),
      done: this.reload,
      notFoundCode: SYSTEM_NOTICE_ERROR.notFound,
      handleFailure: (err) => {
        const code = (err as { body?: { error?: { code?: string } } }).body?.error?.code;
        if (code === SYSTEM_NOTICE_ERROR.noRecipient) {
          this.notifyWarning(n.title, this.t(k('error.noRecipient')), () => undefined);
          return true;
        }
        if (code === SYSTEM_NOTICE_ERROR.alreadySent) {
          this.notifyWarning(n.title, this.t(k('error.alreadySentShort')), this.reload);
          return true;
        }
        return false;
      },
    };
  }

  /** Xoá: chỉ nháp; đã gửi thì máy chủ từ chối (`ALREADY_SENT`) kèm gợi ý ngừng hoạt động. */
  private deleteRequest(n: SystemNotice): ConfirmRequest {
    return {
      severity: 'danger',
      title: this.t(k('delete.title'), { title: n.title }),
      message: this.t(k('delete.message')),
      confirmLabel: this.t('nongNghiep.chung.hanhDong.xoa'),
      run: () => this.service.delete(n.id),
      success: this.t(k('toast.deleted'), { title: n.title }),
      done: this.reload,
      notFoundCode: SYSTEM_NOTICE_ERROR.notFound,
      blocked: { code: SYSTEM_NOTICE_ERROR.alreadySent, message: this.t(k('delete.sent')) },
    };
  }

  private notifyWarning(title: string, message: string, then: () => void): void {
    this.dialogs
      .notify({ title: this.t(k('send.title'), { title }), message, tone: 'warning' })
      .subscribe(() => then());
  }
}
