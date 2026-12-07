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
import { CoreActionBar } from '../../../../../shared/components/action-bar/public-api';
import { CoreAlert } from '../../../../../shared/components/alert/public-api';
import { CoreButton } from '../../../../../shared/components/button/public-api';
import {
  CoreDescription,
  CoreDescriptions,
} from '../../../../../shared/components/descriptions/public-api';
import { DialogService } from '../../../../../shared/components/dialog-host/dialog.service';
import { CoreEmptyState } from '../../../../../shared/components/empty-state/public-api';
import { CoreIcon } from '../../../../../shared/components/icon/public-api';
import {
  CoreObjectPage,
  CoreObjectPageSection,
} from '../../../../../shared/components/object-page/public-api';
import {
  type CoreBreadcrumbItem,
  CorePageHeader,
} from '../../../../../shared/components/page-header/public-api';
import { coreDeferredLoading } from '../../../../../shared/components/skeleton/public-api';
import { CoreTag } from '../../../../../shared/components/tag/public-api';
import { CoreTooltip } from '../../../../../shared/components/tooltip/public-api';
import {
  DisplayDatePipe,
  DisplayNumberPipe,
  DisplayTextPipe,
} from '../../../../../shared/pipes/format/format-pipes';
import { ConfirmActionDialogComponent } from '../../../shared/components/confirm-action-dialog/confirm-action-dialog.component';
import {
  nongNghiepPermission,
  nongNghiepRoute,
} from '../../../shared/models/nong-nghiep-resources';
import { PROCUREMENT_PLAN_STATUS_TAGS } from '../../../shared/models/status-tags';
import { ConfirmActionStore } from '../../../shared/state/confirm-action.store';
import { HouseholdScopeStore } from '../../../shared/state/household-scope.store';
import { ProcurementPeriodsTableComponent } from '../../components/procurement-periods-table/procurement-periods-table.component';
import { type ProcurementPlan, periodsWithoutPrice } from '../../models/procurement-plan.model';
import { ProcurementPlanActions } from '../../state/procurement-plan-actions';
import { ProcurementPlanDetailStore } from '../../state/procurement-plan-detail.store';

const ROUTE = nongNghiepRoute('procurement-plans');

/**
 * Trang xem kế hoạch thu mua — `Design/Screens/66-…`, mục *Trang xem*. Chỉ đọc: `ObjectPage` thanh neo với Thông tin chung, bảng Các
 * đợt thu mua, Thông tin hệ thống. Thanh chân theo trạng thái (kèm quyền, phạm vi): Khởi tạo — [Xoá] · [Sửa…] · [Chốt kế hoạch…];
 * Đang tiến hành — [Xoá] · [Sửa ghi chú…] · [Hoàn thành kế hoạch…]; Hoàn thành hay tài khoản liên kết nông hộ — không thanh chân
 * (`KHTM-AC-01.14`). Kế kế hoạch của nhóm khác: "không còn tồn tại" (`KHTM-AC-01.15`).
 */
@Component({
  selector: 'app-procurement-plan-detail',
  imports: [
    RouterLink,
    TranslatePipe,
    ConfirmActionDialogComponent,
    ProcurementPeriodsTableComponent,
    CoreActionBar,
    CoreAlert,
    CoreButton,
    CoreDescription,
    CoreDescriptions,
    CoreEmptyState,
    CoreIcon,
    CoreObjectPage,
    CoreObjectPageSection,
    CorePageHeader,
    CoreTag,
    CoreTooltip,
    DisplayDatePipe,
    DisplayNumberPipe,
    DisplayTextPipe,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [ProcurementPlanDetailStore, ConfirmActionStore],
  templateUrl: './procurement-plan-detail.page.html',
  styleUrl: './procurement-plan-detail.page.scss',
})
export class ProcurementPlanDetailPage {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly auth = inject(AuthService);
  private readonly translate = inject(TranslateService);
  private readonly scope = inject(HouseholdScopeStore);
  private readonly dialogs = inject(DialogService);
  private readonly actions = inject(ProcurementPlanActions);
  protected readonly detail = inject(ProcurementPlanDetailStore);
  protected readonly confirm = inject(ConfirmActionStore);

  protected readonly id = this.route.snapshot.paramMap.get('id') ?? '';
  protected readonly listRoute = ROUTE;
  protected readonly statusTags = PROCUREMENT_PLAN_STATUS_TAGS;
  protected readonly scoped = this.scope.scoped;
  protected readonly quaNguongTai = coreDeferredLoading(this.detail.firstLoad);
  /** Form Sửa chuyển về đây khi kế hoạch Hoàn thành: nêu "Kế hoạch đã hoàn thành, chỉ xem." (spec màn 66). */
  protected readonly doneNotice =
    (
      (this.router.getCurrentNavigation()?.extras.state ?? history.state) as {
        doneNotice?: boolean;
      } | null
    )?.doneNotice === true;

  private readonly can = (action: 'update' | 'delete' | 'confirm'): boolean =>
    this.auth.coQuyen(nongNghiepPermission('procurement-plans', action)) && !this.scoped();
  private readonly status = computed(() => this.detail.item()?.status);
  protected readonly showDelete = computed(
    () => this.can('delete') && this.status() !== undefined && this.status() !== 'completed',
  );
  protected readonly showEdit = computed(
    () => this.can('update') && this.status() !== undefined && this.status() !== 'completed',
  );
  protected readonly showConfirm = computed(
    () => this.can('confirm') && this.status() === 'created',
  );
  protected readonly showComplete = computed(
    () => this.can('confirm') && this.status() === 'inProgress',
  );
  /** Số đợt chưa có đơn giá trong chi tiết (`unitPrice` trống hay `0`) — card `procurement-plans.md` §7, spec màn 66. */
  protected readonly missingPriceCount = computed(() =>
    periodsWithoutPrice(this.detail.item()?.periods ?? []),
  );
  /**
   * Lý do [Chốt kế hoạch…] khoá khi còn đợt chưa có đơn giá. Chuỗi rỗng là không khoá: `Tooltip` không hiện. Tooltip không mở được
   * trên màn cảm ứng nên lý do còn hiện ở dải báo đầu phần *Các đợt thu mua* (cùng dải của trang form) khi nút Chốt có mặt.
   */
  protected readonly confirmBlockedReason = computed(() => {
    const count = this.missingPriceCount();
    return count > 0
      ? (this.translate.instant('nongNghiep.procurementPlans.confirm.blockedPriceMissing', {
          count,
        }) as string)
      : '';
  });
  protected readonly hasFooter = computed(
    () => this.showDelete() || this.showEdit() || this.showConfirm() || this.showComplete(),
  );
  /** Kế hoạch Đang tiến hành: nút Sửa chỉ mở Ghi chú — nhãn "Sửa ghi chú…". */
  protected readonly editNoteOnly = computed(() => this.status() === 'inProgress');

  protected readonly breadcrumb = computed<CoreBreadcrumbItem[]>(() => {
    const p = this.detail.item();
    return p
      ? [
          {
            label: this.translate.instant('nongNghiep.procurementPlans.title') as string,
            link: ROUTE,
            queryParamsHandling: 'preserve',
          },
          { label: p.name },
        ]
      : [];
  });

  private readonly header = viewChild.required(CorePageHeader);
  protected readonly reload = (): void => this.detail.retry();

  constructor() {
    this.detail.load(this.id);
    afterNextRender(() => this.header().focusTitle());
  }

  protected startConfirm(p: ProcurementPlan): void {
    // Nút khoá khi còn đợt chưa có đơn giá: bấm không làm gì.
    if (this.confirmBlockedReason() !== '') return;
    // Chặn TRƯỚC khi hỏi khi chi tiết đã biết chưa có đợt (`KHTM-AC-02.2`, `KHTM-TB-03`).
    if (p.periodCount === 0) {
      this.dialogs
        .notify({
          title: this.translate.instant(
            'nongNghiep.procurementPlans.error.noBatchesTitle',
          ) as string,
          message: this.translate.instant('nongNghiep.procurementPlans.error.noBatches') as string,
          tone: 'warning',
        })
        .subscribe();
      return;
    }
    this.confirm.ask(this.actions.confirm(p, this.reload));
  }

  protected startComplete(p: ProcurementPlan): void {
    this.confirm.ask(this.actions.complete(p, this.reload));
  }

  /** Xoá xong về danh sách (bản ghi không còn để xem). */
  protected startDelete(p: ProcurementPlan): void {
    this.confirm.ask(
      this.actions.remove(p, () => {
        void this.router.navigate([ROUTE], { queryParamsHandling: 'preserve' });
      }),
    );
  }
}
