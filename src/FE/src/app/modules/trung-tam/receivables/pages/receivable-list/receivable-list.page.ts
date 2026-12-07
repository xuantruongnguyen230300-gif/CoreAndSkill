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
import { RouterLink } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';

import { AuthService } from '../../../../../core/auth/auth.service';
import { ListStateStore } from '../../../../../core/list/list-state.store';
import { CoreAvatar } from '../../../../../shared/components/avatar/public-api';
import { CoreButton } from '../../../../../shared/components/button/public-api';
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
import { CoreMenuList } from '../../../../../shared/components/menu-list/menu-list.component';
import type { UiMenuItem } from '../../../../../shared/components/menu-list/ui-menu-item';
import { CoreMenuTrigger } from '../../../../../shared/components/menu/public-api';
import { CorePageHeader } from '../../../../../shared/components/page-header/public-api';
import type {
  ToolbarActionEvent,
  ToolbarConfig,
} from '../../../../../shared/components/toolbar/public-api';
import { CoreTooltip } from '../../../../../shared/components/tooltip/public-api';
import { DisplayMoneyPipe } from '../../../../../shared/pipes/format/format-label-pipes';
import { monthLabel } from '../../../classes/state/class-fee-lookup';
import { EXPORT_PATH } from '../../../export/services/trung-tam-export.service';
import { ListExportStore } from '../../../export/state/list-export.store';
import { ReceivableFilterPanelComponent } from '../../components/receivable-filter-panel/receivable-filter-panel.component';
import { ReceivableStatusTagComponent } from '../../components/receivable-status-tag/receivable-status-tag.component';
import { ReceivableTotalsComponent } from '../../components/receivable-totals/receivable-totals.component';
import { RECEIVABLE_PERMISSION } from '../../models/receivable-permissions';
import type { Receivable } from '../../models/receivable.model';
import { ReceivablesService } from '../../services/receivables.service';
import { ReceivableClassOptionsStore } from '../../state/receivable-class-options.store';
import { ReceivableCreateStore } from '../../state/receivable-create.store';
import { ReceivableDeleteStore } from '../../state/receivable-delete.store';
import { ReceivableEditStore } from '../../state/receivable-edit.store';
import { ReceivableFilterStore } from '../../state/receivable-filter.store';
import { ReceivablePaymentStore } from '../../state/receivable-payment.store';
import { ReceivableReasonStore } from '../../state/receivable-reason.store';
import { ReceivableTotalsStore } from '../../state/receivable-totals.store';
import { ReceivableDialogsComponent } from '../receivable-dialogs/receivable-dialogs.component';

/** `id` của nút chính ở Toolbar — `toolbarAction` phát lại đúng mã này. */
const ACTION_CREATE = 'create';
/** `id` của nút Xuất ở Toolbar. */
const ACTION_EXPORT = 'export';

/** Khoá các mục của menu tràn ở cuối mỗi dòng. */
const MENU_EDIT = 'edit';
const MENU_MARK_PAID = 'markPaid';
const MENU_DELETE = 'delete';

/**
 * Tám cột theo thứ tự của spec màn Học phí; sắp xếp được: Học sinh, Tháng, Phải thu, Còn nợ. Khoá cột = tên `sortBy` trên
 * dây. Ba cột tiền căn phải; cột Học sinh ghim trái (định danh), cột hành động ghim phải — lưới tự lo.
 */
const COLUMNS: readonly DataGridColumn[] = [
  {
    key: 'student',
    labelKey: 'trungTam.receivables.column.student',
    identifier: true,
    sortable: true,
    width: '16rem',
  },
  { key: 'class', labelKey: 'trungTam.receivables.column.class', grow: true, width: '12rem' },
  {
    key: 'billingMonth',
    labelKey: 'trungTam.receivables.column.billingMonth',
    sortable: true,
    width: '7rem',
  },
  {
    key: 'amount',
    labelKey: 'trungTam.receivables.column.amount',
    sortable: true,
    align: 'end',
    width: '9rem',
  },
  { key: 'paid', labelKey: 'trungTam.receivables.column.paid', align: 'end', width: '9rem' },
  {
    key: 'remaining',
    labelKey: 'trungTam.receivables.column.remaining',
    sortable: true,
    align: 'end',
    width: '9rem',
  },
  { key: 'status', labelKey: 'trungTam.receivables.column.status', width: '9rem' },
  {
    key: 'referenceCode',
    labelKey: 'trungTam.receivables.column.referenceCode',
    width: '9rem',
  },
];

/** Thứ tự mặc định khi URL không có `sortBy` (spec): tháng giảm dần — `ReceivablesService.list` gửi đúng thứ tự đó. */
const DEFAULT_SORT = 'billingMonth';

/**
 * Danh sách khoản phải thu — `Design/Screens/42-trung-tam-diem-danh-hoc-phi-bao-cao.md` (mục *Học phí — danh sách khoản
 * phải thu*), khuôn `Templates/ListScreen.md` thêm một dải tổng `core-stat` phía trên khối danh sách (Ngoại lệ 2). Gác theo
 * `trung-tam.receivables.*` và `trung-tam.payments.*`: thiếu khoá thì nút đó ẨN, không vô hiệu hoá (CH-BR-04); khoá đủ mà
 * khoản sai trạng thái thì nút vô hiệu kèm lý do đọc được. Thiếu cả bốn hành động thì không cột hành động. Nút Xuất (khoá
 * `trung-tam.receivables.export`) tải danh sách theo CÙNG từ khoá, bộ lọc, sắp xếp với danh sách đang xem. Sáu hộp thoại ở `ReceivableDialogsComponent`; ba tổng của dải tổng tải cùng mỗi lượt tải danh sách.
 */
@Component({
  selector: 'app-receivable-list',
  imports: [
    RouterLink,
    TranslatePipe,
    DisplayMoneyPipe,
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
    ReceivableDialogsComponent,
    ReceivableFilterPanelComponent,
    ReceivableStatusTagComponent,
    ReceivableTotalsComponent,
  ],
  // Trang lấp chiều cao còn lại của `main`, chỉ thân lưới cuộn (Templates/ListScreen.md §4).
  hostDirectives: [CoreFill],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    ListStateStore,
    ReceivableClassOptionsStore,
    ReceivableFilterStore,
    ReceivableTotalsStore,
    ReceivableCreateStore,
    ReceivablePaymentStore,
    ReceivableEditStore,
    ReceivableReasonStore,
    ReceivableDeleteStore,
    ListExportStore,
  ],
  templateUrl: './receivable-list.page.html',
  styleUrl: './receivable-list.page.scss',
})
export class ReceivableListPage implements AfterViewInit {
  private readonly service = inject(ReceivablesService);
  private readonly store = inject<ListStateStore<Receivable>>(ListStateStore);
  private readonly auth = inject(AuthService);
  private readonly translate = inject(TranslateService);
  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  protected readonly filter = inject(ReceivableFilterStore);
  protected readonly totals = inject(ReceivableTotalsStore);
  private readonly create = inject(ReceivableCreateStore);
  private readonly payment = inject(ReceivablePaymentStore);
  private readonly edit = inject(ReceivableEditStore);
  private readonly reason = inject(ReceivableReasonStore);
  private readonly del = inject(ReceivableDeleteStore);
  private readonly exporter = inject(ListExportStore);

  protected readonly columns = COLUMNS;
  protected readonly filterPanelId = 'receivable-filter';
  protected readonly defaultSort = DEFAULT_SORT;

  /** Mỗi lượt tải danh sách (đổi truy vấn, tải lại sau thao tác, Thử lại) kéo theo một lượt tải ba tổng cùng bộ lọc. */
  protected readonly list = this.store.connect(
    (q) => {
      this.totals.load(q);
      return this.service.list(q);
    },
    { rowKey: 'id' },
  );
  protected readonly rowKey = (r: Receivable): string => r.id;

  protected readonly canCreate = computed(() => this.auth.coQuyen(RECEIVABLE_PERMISSION.create));
  protected readonly canRecord = computed(() =>
    this.auth.coQuyen(RECEIVABLE_PERMISSION.paymentsCreate),
  );
  private readonly canEdit = computed(() => this.auth.coQuyen(RECEIVABLE_PERMISSION.update));
  private readonly canMarkPaid = computed(() => this.auth.coQuyen(RECEIVABLE_PERMISSION.markPaid));
  private readonly canDelete = computed(() => this.auth.coQuyen(RECEIVABLE_PERMISSION.delete));
  private readonly canExport = computed(() => this.auth.coQuyen(RECEIVABLE_PERMISSION.export));
  protected readonly toolbarBusy = computed(() => ({ [ACTION_EXPORT]: this.exporter.busy() }));

  private readonly tplRowActions =
    viewChild.required<TemplateRef<DataGridRowContext<Receivable>>>('tplRowActions');
  /** Không có khoá nào của bốn hành động dòng thì `null` — cả cột không vẽ, kể cả tiêu đề (K2). */
  protected readonly rowActions = computed(() =>
    this.canRecord() || this.canEdit() || this.canMarkPaid() || this.canDelete()
      ? this.tplRowActions()
      : null,
  );

  protected readonly toolbarConfig = computed<ToolbarConfig>(() => ({
    search: { placeholderKey: 'trungTam.receivables.search.label' },
    filter: true,
    export: { id: ACTION_EXPORT, labelKey: 'chung.thanhCongCu.xuat', hidden: !this.canExport() },
    primary: {
      id: ACTION_CREATE,
      labelKey: 'trungTam.receivables.action.createMonthly',
      icon: 'receipt',
      hidden: !this.canCreate(),
    },
  }));

  /** Việc sau khi một hộp ghi xong hay đóng sau khoản đã cũ: danh sách (và dải tổng) tải lại, GIỮ trang đang xem. */
  private readonly changed = { changed: (): void => this.list.reload({ keepPage: true }) };

  constructor() {
    // Liên kết mang sẵn `classId`: nạp danh mục lớp để chip điều kiện có tên.
    this.filter.init();
  }

  ngAfterViewInit(): void {
    focusKhiMoDanhSach(this.host, this.list.isDefaultQuery);
  }

  protected onToolbar(e: ToolbarActionEvent): void {
    if (e.id === ACTION_CREATE) this.openCreate();
    else if (e.id === ACTION_EXPORT) this.export();
  }

  /** Xuất danh sách nợ theo truy vấn đang xem — từ khoá, bộ lọc, sắp xếp; mọi trang (HP-AC-04.7). */
  private export(): void {
    this.exporter.run(
      EXPORT_PATH.receivables,
      this.list.query(),
      'trungTam.receivables.export.success',
      this.list.totalCount(),
    );
  }

  /** H1 xong thì danh sách về trang 1 để thấy khoản mới (K3). */
  protected openCreate(): void {
    this.create.open({
      created: () => this.list.reload(),
      stale: () => this.list.reload({ keepPage: true }),
    });
  }

  protected openPayment(r: Receivable): void {
    if (r.remaining > 0) this.payment.open(r, this.changed);
  }

  protected month(r: Receivable): string {
    return monthLabel(r.billingMonth);
  }

  /**
   * Mục của menu tràn ở cuối dòng, theo quyền (không vẽ nếu thiếu) và theo trạng thái (khoá kèm lý do đọc được): Sửa số phải
   * thu không bao giờ khoá; Đánh dấu khoá khi khoản đã đóng đủ (HP-TB-06); Xoá khoản khoá khi đã có giao dịch (HP-TB-07).
   */
  protected menuItems(r: Receivable): UiMenuItem[] {
    const t = (key: string): string => this.translate.instant(key) as string;
    const items: UiMenuItem[] = [];
    if (this.canEdit()) {
      items.push({
        key: MENU_EDIT,
        label: t('trungTam.receivables.action.editAmount'),
        icon: 'edit',
      });
    }
    if (this.canMarkPaid()) {
      const paid = r.remaining <= 0;
      items.push({
        key: MENU_MARK_PAID,
        label: t('trungTam.receivables.action.markPaid'),
        icon: 'sys-enter-2',
        disabled: paid,
        ...(paid ? { disabledReason: t('trungTam.receivables.action.markPaidDisabled') } : {}),
      });
    }
    if (this.canDelete()) {
      const used = r.paymentCount > 0;
      items.push({
        key: MENU_DELETE,
        label: t('trungTam.receivables.action.delete'),
        icon: 'delete',
        danger: true,
        disabled: used,
        ...(used ? { disabledReason: t('trungTam.receivables.action.deleteDisabled') } : {}),
      });
    }
    return items;
  }

  protected onMenu(key: string, r: Receivable): void {
    if (key === MENU_EDIT) this.edit.open(r, this.changed);
    else if (key === MENU_MARK_PAID) this.reason.openMarkPaid(r, this.changed);
    else if (key === MENU_DELETE) {
      this.del.ask(r, {
        deleted: () => this.list.reload({ keepPage: true }),
        changed: () => this.list.reload({ keepPage: true }),
      });
    }
  }
}
