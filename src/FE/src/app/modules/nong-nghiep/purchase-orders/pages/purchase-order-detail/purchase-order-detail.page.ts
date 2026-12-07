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
import {
  DisplayDatePipe,
  DisplayNumberPipe,
  DisplayTextPipe,
} from '../../../../../shared/pipes/format/format-pipes';
import { AttachmentLinksComponent } from '../../../shared/components/attachment-links/attachment-links.component';
import { ConfirmActionDialogComponent } from '../../../shared/components/confirm-action-dialog/confirm-action-dialog.component';
import {
  nongNghiepPermission,
  nongNghiepRoute,
} from '../../../shared/models/nong-nghiep-resources';
import { PURCHASE_ORDER_STATUS_TAGS } from '../../../shared/models/status-tags';
import { DocumentFilesService } from '../../../shared/services/document-files.service';
import { ConfirmActionStore } from '../../../shared/state/confirm-action.store';
import { HouseholdScopeStore } from '../../../shared/state/household-scope.store';
import { PurchasePartiesComponent } from '../../components/purchase-order-info/purchase-parties.component';
import { PurchaseSubproductsTableComponent } from '../../components/purchase-order-info/purchase-subproducts-table.component';
import type { PurchaseOrder } from '../../models/purchase-order.model';
import { PurchaseOrderActions, toPurchaseTarget } from '../../state/purchase-order-actions';
import { PurchaseOrderDetailStore } from '../../state/purchase-order-detail.store';

const ROUTE = nongNghiepRoute('purchase-orders');

/**
 * Trang xem phiếu thu mua — `Design/Screens/68-…`, mục *Trang xem*. Chỉ đọc: `ObjectPage` thanh neo với Thông tin chung, Thông tin sản
 * phẩm (kèm bảng Sản phẩm phụ và "Đã trả" = tổng − còn nợ), Bên mua và bên bán, Thông tin hệ thống. Thanh chân CHỈ phiếu Lưu nháp và
 * tài khoản KHÔNG liên kết nông hộ: [Xoá] · [Sửa…] · [Hoàn thành…]; phiếu Hoàn thành hay nông hộ — không thanh chân (`PTM-BR-06`,
 * `PTM-AC-04.2`). Phiếu nháp hay của hộ khác với nông hộ: "không còn tồn tại" (`PTM-AC-04.4`).
 */
@Component({
  selector: 'app-purchase-order-detail',
  imports: [
    RouterLink,
    TranslatePipe,
    AttachmentLinksComponent,
    ConfirmActionDialogComponent,
    PurchasePartiesComponent,
    PurchaseSubproductsTableComponent,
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
    DisplayDatePipe,
    DisplayNumberPipe,
    DisplayTextPipe,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [PurchaseOrderDetailStore, ConfirmActionStore],
  templateUrl: './purchase-order-detail.page.html',
  styleUrl: './purchase-order-detail.page.scss',
})
export class PurchaseOrderDetailPage {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly auth = inject(AuthService);
  private readonly translate = inject(TranslateService);
  private readonly scope = inject(HouseholdScopeStore);
  private readonly actions = inject(PurchaseOrderActions);
  private readonly files = inject(DocumentFilesService);
  protected readonly detail = inject(PurchaseOrderDetailStore);
  protected readonly confirm = inject(ConfirmActionStore);

  protected readonly id = this.route.snapshot.paramMap.get('id') ?? '';
  protected readonly listRoute = ROUTE;
  protected readonly statusTags = PURCHASE_ORDER_STATUS_TAGS;
  protected readonly scoped = this.scope.scoped;
  protected readonly quaNguongTai = coreDeferredLoading(this.detail.firstLoad);
  /** Form Sửa chuyển về đây khi phiếu Hoàn thành: nêu "Phiếu đã hoàn thành, chỉ xem." (spec màn 68). */
  protected readonly doneNotice =
    (
      (this.router.getCurrentNavigation()?.extras.state ?? history.state) as {
        doneNotice?: boolean;
      } | null
    )?.doneNotice === true;

  private readonly can = (action: 'update' | 'delete' | 'complete'): boolean =>
    this.auth.coQuyen(nongNghiepPermission('purchase-orders', action)) && !this.scoped();
  private readonly isDraft = computed(() => this.detail.item()?.status === 'draft');
  protected readonly showDelete = computed(() => this.can('delete') && this.isDraft());
  protected readonly showEdit = computed(() => this.can('update') && this.isDraft());
  protected readonly showComplete = computed(() => this.can('complete') && this.isDraft());
  protected readonly hasFooter = computed(
    () => this.showDelete() || this.showEdit() || this.showComplete(),
  );

  protected readonly breadcrumb = computed<CoreBreadcrumbItem[]>(() => {
    const o = this.detail.item();
    return o
      ? [
          {
            label: this.translate.instant('nongNghiep.purchaseOrders.title') as string,
            link: ROUTE,
            queryParamsHandling: 'preserve',
          },
          { label: o.code },
        ]
      : [];
  });

  /** Bấm tên tệp: tải về máy qua `HttpClient` (thẻ `document-attachments.md` §6), không mở thẳng URL API. */
  protected download(id: string): void {
    this.files.download(id);
  }

  /** Bên bán đọc ghép từ phiếu (không chụp lại hồ sơ nông hộ). */
  protected readonly seller = computed(() => {
    const o = this.detail.item();
    return o
      ? {
          code: o.householdCode,
          name: o.householdName,
          phone: o.householdPhone ?? '',
          email: o.householdEmail ?? '',
          address: o.householdAddress ?? '',
        }
      : null;
  });

  private readonly header = viewChild.required(CorePageHeader);
  protected readonly reload = (): void => this.detail.retry();

  constructor() {
    this.detail.load(this.id);
    afterNextRender(() => this.header().focusTitle());
  }

  protected startComplete(o: PurchaseOrder): void {
    this.confirm.ask(this.actions.complete(toPurchaseTarget(o), this.reload));
  }

  /** Xoá xong về danh sách (bản ghi không còn để xem). */
  protected startDelete(o: PurchaseOrder): void {
    this.confirm.ask(
      this.actions.remove(o, () => {
        void this.router.navigate([ROUTE], { queryParamsHandling: 'preserve' });
      }),
    );
  }
}
