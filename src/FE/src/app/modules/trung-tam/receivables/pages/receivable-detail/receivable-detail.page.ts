import {
  ChangeDetectionStrategy,
  Component,
  afterNextRender,
  computed,
  inject,
  viewChild,
} from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';

import { AuthService } from '../../../../../core/auth/auth.service';
import { CoreButton } from '../../../../../shared/components/button/public-api';
import { CoreCard, type CoreCardState } from '../../../../../shared/components/card/public-api';
import {
  CoreDescription,
  CoreDescriptions,
} from '../../../../../shared/components/descriptions/public-api';
import { CoreEmptyState } from '../../../../../shared/components/empty-state/public-api';
import { CoreIcon } from '../../../../../shared/components/icon/public-api';
import { CoreGrid } from '../../../../../shared/components/layout/public-api';
import { CoreMenuList } from '../../../../../shared/components/menu-list/menu-list.component';
import type { UiMenuItem } from '../../../../../shared/components/menu-list/ui-menu-item';
import { CoreMenuTrigger } from '../../../../../shared/components/menu/public-api';
import {
  type CoreBreadcrumbItem,
  CorePageHeader,
} from '../../../../../shared/components/page-header/public-api';
import {
  CoreTimeline,
  CoreTimelineItem,
} from '../../../../../shared/components/timeline/public-api';
import { CoreTooltip } from '../../../../../shared/components/tooltip/public-api';
import { DisplayMoneyPipe } from '../../../../../shared/pipes/format/format-label-pipes';
import { DisplayDatePipe, DisplayTextPipe } from '../../../../../shared/pipes/format/format-pipes';
import { monthLabel } from '../../../classes/state/class-fee-lookup';
import { ReceivableStatusTagComponent } from '../../components/receivable-status-tag/receivable-status-tag.component';
import { RECEIVABLE_PERMISSION } from '../../models/receivable-permissions';
import { RECEIVABLE_ROUTE } from '../../models/receivable-routes';
import { SOURCE_LABEL_KEY, type Payment, type Receivable } from '../../models/receivable.model';
import { ReceivableCreateStore } from '../../state/receivable-create.store';
import { ReceivableDeleteStore } from '../../state/receivable-delete.store';
import { ReceivableDetailStore } from '../../state/receivable-detail.store';
import { ReceivableEditStore } from '../../state/receivable-edit.store';
import { ReceivablePaymentStore } from '../../state/receivable-payment.store';
import { ReceivablePaymentsStore } from '../../state/receivable-payments.store';
import { ReceivableReasonStore } from '../../state/receivable-reason.store';
import { ReceivableClassOptionsStore } from '../../state/receivable-class-options.store';
import { ReceivableDialogsComponent } from '../receivable-dialogs/receivable-dialogs.component';

const MENU_EDIT = 'edit';
const MENU_DELETE = 'delete';

/**
 * Chi tiết một khoản phải thu — `Design/Screens/42-trung-tam-diem-danh-hoc-phi-bao-cao.md` (mục *Học phí — chi tiết khoản
 * phải thu*). Hai thẻ: Thông tin khoản và Giao dịch thu (`Timeline`, mới nhất trước, chỉ khi có quyền Xem giao dịch thu;
 * giao dịch đã huỷ không hiện). Năm hành động dùng lại hộp H2…H6 của danh sách: Ghi nhận thu tiền, Đánh dấu đã thanh toán,
 * Sửa số phải thu, Xoá khoản và — chỉ ở đây — Huỷ giao dịch. Quyền quyết có vẽ nút; trạng thái khoản quyết khoá kèm lý do.
 * Gác theo `trung-tam.receivables.read`. Xoá xong thì về danh sách kèm toast; các hành động khác tải lại khoản và giao dịch.
 */
@Component({
  selector: 'app-receivable-detail',
  imports: [
    RouterLink,
    TranslatePipe,
    DisplayDatePipe,
    DisplayMoneyPipe,
    DisplayTextPipe,
    CoreButton,
    CoreCard,
    CoreDescription,
    CoreDescriptions,
    CoreEmptyState,
    CoreGrid,
    CoreIcon,
    CoreMenuList,
    CoreMenuTrigger,
    CorePageHeader,
    CoreTimeline,
    CoreTimelineItem,
    CoreTooltip,
    ReceivableDialogsComponent,
    ReceivableStatusTagComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    ReceivableDetailStore,
    ReceivablePaymentsStore,
    ReceivableClassOptionsStore,
    ReceivableCreateStore,
    ReceivablePaymentStore,
    ReceivableEditStore,
    ReceivableReasonStore,
    ReceivableDeleteStore,
  ],
  templateUrl: './receivable-detail.page.html',
  styleUrl: './receivable-detail.page.scss',
})
export class ReceivableDetailPage {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly auth = inject(AuthService);
  private readonly translate = inject(TranslateService);
  protected readonly detail = inject(ReceivableDetailStore);
  protected readonly payments = inject(ReceivablePaymentsStore);
  private readonly payment = inject(ReceivablePaymentStore);
  private readonly edit = inject(ReceivableEditStore);
  private readonly reason = inject(ReceivableReasonStore);
  private readonly del = inject(ReceivableDeleteStore);

  protected readonly id = this.route.snapshot.paramMap.get('id') ?? '';
  protected readonly listRoute = RECEIVABLE_ROUTE;
  protected readonly sourceKey = SOURCE_LABEL_KEY;

  protected readonly canRecord = computed(() =>
    this.auth.coQuyen(RECEIVABLE_PERMISSION.paymentsCreate),
  );
  protected readonly canMarkPaid = computed(() =>
    this.auth.coQuyen(RECEIVABLE_PERMISSION.markPaid),
  );
  private readonly canEdit = computed(() => this.auth.coQuyen(RECEIVABLE_PERMISSION.update));
  private readonly canDelete = computed(() => this.auth.coQuyen(RECEIVABLE_PERMISSION.delete));
  private readonly canCancel = computed(() =>
    this.auth.coQuyen(RECEIVABLE_PERMISSION.paymentsDelete),
  );
  /** Thẻ Giao dịch thu chỉ vẽ khi có quyền Xem giao dịch thu — Giáo vụ có thể không có khoá này. */
  protected readonly canSeePayments = computed(() =>
    this.auth.coQuyen(RECEIVABLE_PERMISSION.paymentsRead),
  );

  /** Trạng thái của thẻ Thông tin: lần tải đầu thì thanh giữ chỗ; tải lại sau thao tác giữ nội dung cũ. */
  protected readonly infoState = computed<CoreCardState>(() =>
    this.detail.firstLoad() ? 'loading' : 'ready',
  );
  /** Trạng thái của thẻ Giao dịch thu: đang tải lần đầu, lỗi riêng, chưa có giao dịch nào, hay có. */
  protected readonly paymentsState = computed<CoreCardState>(() => {
    const view = this.payments.view();
    if (view === 'loading') return 'loading';
    if (view === 'error') return 'error';
    return this.payments.payments().length === 0 ? 'empty' : 'ready';
  });

  /** "Học phí" (về danh sách, giữ truy vấn) › "Khoản phải thu". */
  protected readonly breadcrumb = computed<CoreBreadcrumbItem[]>(() => [
    {
      label: this.translate.instant('menu.trung-tam-receivables') as string,
      link: RECEIVABLE_ROUTE,
      queryParamsHandling: 'preserve',
    },
    { label: this.translate.instant('trungTam.receivables.detail.title') as string },
  ]);

  private readonly header = viewChild.required(CorePageHeader);

  /** Việc sau khi một hộp ghi xong hay đóng sau bản ghi đã cũ: khoản và giao dịch tải lại, giữ nội dung cũ tới khi bản mới về. */
  private readonly changed = {
    changed: (): void => {
      this.detail.reload();
      this.payments.reload();
    },
  };

  constructor() {
    this.detail.load(this.id);
    this.payments.load(this.id);
    // Mở trang: focus vào tiêu đề trang. `focusTitle` giữ yêu cầu tới khi tiêu đề thật render.
    afterNextRender(() => this.header().focusTitle());
  }

  /** "Học sinh · Lớp · tháng MM/yyyy" dưới tiêu đề, chỉ khi đã tải xong. */
  protected description(r: Receivable): string {
    return this.translate.instant('trungTam.receivables.detail.description', {
      student: r.studentName,
      class: r.className,
      month: monthLabel(r.billingMonth),
    }) as string;
  }

  protected month(r: Receivable): string {
    return monthLabel(r.billingMonth);
  }

  protected openPayment(r: Receivable): void {
    if (r.remaining > 0) this.payment.open(r, this.changed);
  }

  protected openMarkPaid(r: Receivable): void {
    if (r.remaining > 0) this.reason.openMarkPaid(r, this.changed);
  }

  /** Chỉ giao dịch không mang mã ngoài huỷ được (HP-BR-09), và chỉ người có quyền Huỷ giao dịch thu. */
  protected canCancelPayment(p: Payment): boolean {
    return this.canCancel() && p.externalTxnId === null;
  }

  protected openCancel(r: Receivable, p: Payment): void {
    this.reason.openCancel(r, p, this.changed);
  }

  /** Mục của menu tràn: Sửa số phải thu (không khoá), Xoá khoản (khoá khi đã có giao dịch, HP-TB-07), theo quyền. */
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
    else if (key === MENU_DELETE) {
      // Xoá xong khoản không còn để xem: về danh sách đúng truy vấn cũ (kèm toast của hộp).
      this.del.ask(r, {
        ...this.changed,
        deleted: () => {
          void this.router.navigate([RECEIVABLE_ROUTE], { queryParamsHandling: 'preserve' });
        },
      });
    }
  }
}
