import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  Injector,
  afterNextRender,
  computed,
  effect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { tap } from 'rxjs';

import { AuthService } from '../../../../../core/auth/auth.service';
import { UnsavedChangesService } from '../../../../../core/unsaved-changes/unsaved-changes.service';
import { CoreActionBar } from '../../../../../shared/components/action-bar/public-api';
import { CoreAlert, CoreLiveRegion } from '../../../../../shared/components/alert/public-api';
import { CoreBusyIndicator } from '../../../../../shared/components/busy-indicator/public-api';
import { CoreButton } from '../../../../../shared/components/button/public-api';
import { CoreDialogConfirm } from '../../../../../shared/components/dialog-host/dialog-confirm.component';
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
import { focusOSaiKhiGuiSai } from '../../../../../shared/forms/focus-o-sai-dau-tien';
import { ConfirmActionDialogComponent } from '../../../shared/components/confirm-action-dialog/confirm-action-dialog.component';
import { FileAttachmentsComponent } from '../../../shared/components/file-attachments/file-attachments.component';
import {
  nongNghiepPermission,
  nongNghiepRoute,
} from '../../../shared/models/nong-nghiep-resources';
import { PURCHASE_ORDER_STATUS_TAGS } from '../../../shared/models/status-tags';
import { ConfirmActionStore } from '../../../shared/state/confirm-action.store';
import { AttachmentUploadError } from '../../../shared/state/document-attachments.store';
import { focusFieldOnOpen } from '../../../shared/state/focus-field';
import { PurchaseGeneralFieldsComponent } from '../../components/purchase-general-fields/purchase-general-fields.component';
import { PurchasePartiesComponent } from '../../components/purchase-order-info/purchase-parties.component';
import { PurchaseProductFieldsComponent } from '../../components/purchase-product-fields/purchase-product-fields.component';
import { PurchaseQualityDialogComponent } from '../../components/purchase-quality-dialog/purchase-quality-dialog.component';
import { purchaseKindOf } from '../../models/purchase-order.model';
import { PurchaseOrderActions } from '../../state/purchase-order-actions';
import { PO_FIELD_ID, PurchaseOrderFormStore } from '../../state/purchase-order-form.store';

const ROUTE = nongNghiepRoute('purchase-orders');

/**
 * Trang Thêm / Sửa phiếu thu mua — `Design/Screens/68-…`, mục *Trang form*. Một trang cho cả hai (`new` và `:id/edit`) và cho cả hai
 * hình thức (chọn sẵn theo `?mode=` của danh sách): `ObjectPage` thanh neo, ba phần (Thông tin chung, Thông tin sản phẩm, Bên mua và
 * bên bán); thanh chân dính đáy [Huỷ] · [Hoàn thành…] · [Lưu nháp]. Lưu nháp xong đi tới TRANG XEM. Phiếu Hoàn thành mở `:id/edit`
 * thì chuyển về trang xem kèm lời "chỉ xem". [Hoàn thành…] kiểm form như [Lưu nháp] rồi mở hộp nêu hậu quả cụ thể; lưu và hoàn thành
 * thật (HAI lệnh) chỉ khi người dùng xác nhận trong hộp. Chưa có khối Tệp đính kèm: card chưa có tệp.
 */
@Component({
  selector: 'app-purchase-order-form',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    TranslatePipe,
    ConfirmActionDialogComponent,
    FileAttachmentsComponent,
    PurchaseGeneralFieldsComponent,
    PurchasePartiesComponent,
    PurchaseProductFieldsComponent,
    PurchaseQualityDialogComponent,
    CoreActionBar,
    CoreAlert,
    CoreBusyIndicator,
    CoreButton,
    CoreDialogConfirm,
    CoreEmptyState,
    CoreIcon,
    CoreLiveRegion,
    CoreObjectPage,
    CoreObjectPageSection,
    CorePageHeader,
    CoreTag,
    CoreTooltip,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [PurchaseOrderFormStore, ConfirmActionStore],
  templateUrl: './purchase-order-form.page.html',
  styleUrl: './purchase-order-form.page.scss',
})
export class PurchaseOrderFormPage {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly auth = inject(AuthService);
  private readonly translate = inject(TranslateService);
  private readonly actions = inject(PurchaseOrderActions);
  private readonly unsavedChanges = inject(UnsavedChangesService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly injector = inject(Injector);
  protected readonly store = inject(PurchaseOrderFormStore);
  protected readonly confirm = inject(ConfirmActionStore);

  /** `null` khi Thêm (tuyến `new`); `:id` khi Sửa. */
  protected readonly id = this.route.snapshot.paramMap.get('id');
  protected readonly listRoute = ROUTE;
  protected readonly statusTags = PURCHASE_ORDER_STATUS_TAGS;

  /** Về chỗ đã mở form: trang xem (Sửa) hay danh sách (Thêm, về đúng chế độ đang xem) — cả hai giữ truy vấn. */
  protected readonly backLink = computed(() => (this.id !== null ? [ROUTE, this.id] : [ROUTE]));

  protected readonly breadcrumb = computed<CoreBreadcrumbItem[]>(() => [
    {
      label: this.translate.instant('nongNghiep.purchaseOrders.title') as string,
      link: ROUTE,
      queryParamsHandling: 'preserve',
    },
    {
      label:
        this.store.editing()?.code ?? (this.translate.instant(this.store.titleKey()) as string),
    },
  ]);

  protected readonly quaNguongTai = coreDeferredLoading(this.store.loading);
  protected readonly ready = computed(
    () => !this.store.loading() && !this.store.notFound() && this.store.loadError() === null,
  );
  protected readonly status = computed(() => this.store.editing()?.status ?? 'draft');
  protected readonly canComplete = computed(
    () =>
      this.auth.coQuyen(nongNghiepPermission('purchase-orders', 'complete')) &&
      !this.store.closed(),
  );
  protected readonly confirmDiscard = signal(false);
  private readonly formEl = viewChild<ElementRef<HTMLFormElement>>('formEl');

  constructor() {
    this.store.presetKind(purchaseKindOf(this.route.snapshot.queryParamMap.get('mode')));
    this.store.init(this.id);
    focusOSaiKhiGuiSai(this.store.failedSubmits, () => this.formEl()?.nativeElement);
    // Mở trang: focus vào ô đầu của form một lần, khi form đã sẵn sàng.
    let focused = false;
    effect(() => {
      if (!this.ready() || focused || this.store.closed()) return;
      focused = true;
      afterNextRender(
        () => {
          focusFieldOnOpen(this.id === null ? PO_FIELD_ID.productionGroupId : PO_FIELD_ID.name);
        },
        { injector: this.injector },
      );
    });
    // Phiếu đã Hoàn thành: chuyển về trang xem kèm lời "chỉ xem" (spec màn 68).
    effect(() => {
      if (this.store.closed() && this.id !== null) {
        void this.router.navigate([ROUTE, this.id], {
          replaceUrl: true,
          queryParamsHandling: 'preserve',
          state: { doneNotice: true },
        });
      }
    });
    const hasUnsavedChanges = (): boolean => this.store.hasUnsavedChanges();
    this.unsavedChanges.dangKy(hasUnsavedChanges);
    this.destroyRef.onDestroy(() => this.unsavedChanges.huyDangKy(hasUnsavedChanges));
  }

  protected save(): void {
    this.store.save((saved) => this.toDetail(saved.id !== '' ? saved.id : this.id));
  }

  /** [Hoàn thành…]: kiểm form như [Lưu nháp]; hợp lệ thì mở hộp nêu hậu quả cụ thể — chưa ghi gì, lưu và hoàn thành khi xác nhận. */
  protected openComplete(): void {
    if (!this.store.validate()) return;
    const own = this.store.editing();
    const total = this.store.total();
    const paid = this.store.paid() ?? 0;
    const target = {
      id: own?.id ?? '',
      code: own?.code ?? '',
      householdName: this.store.sellerInfo()?.name ?? '',
      totalAmount: total,
      debtAmount: total - paid,
      paidAmount: paid,
    };
    let savedId: string | null = null;
    const request = this.actions.complete(
      target,
      () => {
        if (savedId === null) {
          this.store.reload();
          return;
        }
        this.store.markSaved();
        this.toDetail(savedId);
      },
      () => this.store.saveAndComplete().pipe(tap((id) => (savedId = id))),
    );
    this.confirm.ask({
      ...request,
      // Một tệp hỏng lúc tải lên: câu đã ở dưới khối tệp, hộp xác nhận đóng.
      handleFailure: (err) =>
        err instanceof AttachmentUploadError || (request.handleFailure?.(err) ?? false),
    });
  }

  /** [Huỷ]: chưa đổi gì thì về ngay; đã đổi thì hỏi bằng hộp `chung.roiBieuMau.*` (CH-TB-08). */
  protected cancel(): void {
    if (this.store.saving()) return;
    if (this.store.hasUnsavedChanges()) this.confirmDiscard.set(true);
    else this.leave();
  }

  protected discard(): void {
    this.confirmDiscard.set(false);
    this.store.form.markAsPristine();
    this.leave();
  }

  private toDetail(id: string | null): void {
    void this.router.navigate(id === null ? [ROUTE] : [ROUTE, id], {
      queryParamsHandling: 'preserve',
    });
  }

  private leave(): void {
    void this.router.navigate(this.backLink(), { queryParamsHandling: 'preserve' });
  }
}
