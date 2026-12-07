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

import { dichLoiBatKy } from '../../../../../core/http/dich-loi';
import { UnsavedChangesService } from '../../../../../core/unsaved-changes/unsaved-changes.service';
import { CoreActionBar } from '../../../../../shared/components/action-bar/public-api';
import { CoreAlert, CoreLiveRegion } from '../../../../../shared/components/alert/public-api';
import { CoreBusyIndicator } from '../../../../../shared/components/busy-indicator/public-api';
import { CoreButton } from '../../../../../shared/components/button/public-api';
import { CoreDialogConfirm } from '../../../../../shared/components/dialog-host/dialog-confirm.component';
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
import { focusOSaiKhiGuiSai } from '../../../../../shared/forms/focus-o-sai-dau-tien';
import { ConfirmActionDialogComponent } from '../../../shared/components/confirm-action-dialog/confirm-action-dialog.component';
import { nongNghiepRoute } from '../../../shared/models/nong-nghiep-resources';
import { PROCUREMENT_PLAN_STATUS_TAGS } from '../../../shared/models/status-tags';
import { ConfirmActionStore } from '../../../shared/state/confirm-action.store';
import { focusFieldOnOpen } from '../../../shared/state/focus-field';
import { ProcurementGeneralFieldsComponent } from '../../components/procurement-general-fields/procurement-general-fields.component';
import { ProcurementPeriodsFieldsComponent } from '../../components/procurement-periods-fields/procurement-periods-fields.component';
import { ProcurementPlanActions } from '../../state/procurement-plan-actions';
import { PLAN_FIELD_ID, ProcurementPlanFormStore } from '../../state/procurement-plan-form.store';

const ROUTE = nongNghiepRoute('procurement-plans');

/**
 * Trang Thêm / Sửa kế hoạch thu mua — `Design/Screens/66-…`, mục *Trang form*. Một trang cho cả hai (`new` và `:id/edit`):
 * `ObjectPage` thanh neo, hai phần (Thông tin chung, Các đợt thu mua); thanh chân dính đáy [Huỷ] · [Chốt kế hoạch…] · [Lưu]. Lưu xong
 * đi tới TRANG XEM (để Chốt tiếp). Kế hoạch Đang tiến hành: chỉ Ghi chú sửa được; Hoàn thành: chuyển về trang xem kèm lời "chỉ xem".
 * [Chốt kế hoạch…] kiểm form như [Lưu], rồi mở hộp; lưu và chốt thật chỉ khi người dùng xác nhận trong hộp.
 */
@Component({
  selector: 'app-procurement-plan-form',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    TranslatePipe,
    ConfirmActionDialogComponent,
    ProcurementGeneralFieldsComponent,
    ProcurementPeriodsFieldsComponent,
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
  providers: [ProcurementPlanFormStore, ConfirmActionStore],
  templateUrl: './procurement-plan-form.page.html',
  styleUrl: './procurement-plan-form.page.scss',
})
export class ProcurementPlanFormPage {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly translate = inject(TranslateService);
  private readonly dialogs = inject(DialogService);
  private readonly actions = inject(ProcurementPlanActions);
  private readonly unsavedChanges = inject(UnsavedChangesService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly injector = inject(Injector);
  protected readonly store = inject(ProcurementPlanFormStore);
  protected readonly confirm = inject(ConfirmActionStore);

  /** `null` khi Thêm (tuyến `new`); `:id` khi Sửa. */
  protected readonly id = this.route.snapshot.paramMap.get('id');
  protected readonly listRoute = ROUTE;
  protected readonly statusTags = PROCUREMENT_PLAN_STATUS_TAGS;

  /** Về chỗ đã mở form: trang xem (Sửa) hay danh sách (Thêm) — cả hai giữ truy vấn. */
  protected readonly backLink = computed(() => (this.id !== null ? [ROUTE, this.id] : [ROUTE]));

  protected readonly breadcrumb = computed<CoreBreadcrumbItem[]>(() => [
    {
      label: this.translate.instant('nongNghiep.procurementPlans.title') as string,
      link: ROUTE,
      queryParamsHandling: 'preserve',
    },
    {
      label:
        this.store.editing()?.name ?? (this.translate.instant(this.store.titleKey()) as string),
    },
  ]);

  protected readonly quaNguongTai = coreDeferredLoading(this.store.loading);
  protected readonly ready = computed(
    () => !this.store.loading() && !this.store.notFound() && this.store.loadError() === null,
  );
  protected readonly status = computed(() => this.store.editing()?.status ?? 'created');
  protected readonly confirmDiscard = signal(false);
  /**
   * Lý do [Chốt kế hoạch…] khoá: còn đợt chưa có đơn giá trên form (đếm cả đợt chưa lưu; giá `0` là chưa có giá) — spec màn 66, mục *Trang
   * form*. Chuỗi rỗng là không khoá: `Tooltip` không hiện.
   */
  protected readonly confirmBlockedReason = computed(() => {
    const count = this.store.missingPriceCount();
    return count > 0
      ? (this.translate.instant('nongNghiep.procurementPlans.confirm.blockedPriceMissing', {
          count,
        }) as string)
      : '';
  });
  private readonly formEl = viewChild<ElementRef<HTMLFormElement>>('formEl');

  constructor() {
    this.store.init(this.id);
    focusOSaiKhiGuiSai(this.store.failedSubmits, () => this.formEl()?.nativeElement);
    // Mở trang: focus vào ô đầu của form một lần, khi form đã sẵn sàng.
    let focused = false;
    effect(() => {
      if (!this.ready() || focused) return;
      focused = true;
      afterNextRender(
        () => {
          focusFieldOnOpen(
            this.id === null
              ? PLAN_FIELD_ID.productionGroupId
              : this.store.locked()
                ? PLAN_FIELD_ID.note
                : PLAN_FIELD_ID.startDate,
          );
        },
        { injector: this.injector },
      );
    });
    // Kế hoạch Hoàn thành: chuyển về trang xem kèm lời "chỉ xem" (spec màn 66).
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

  /**
   * [Chốt kế hoạch…]: còn đợt chưa có đơn giá thì nút khoá, bấm không làm gì; kiểm form như [Lưu]; chưa có đợt thì hộp thông báo (`KHTM-AC-02.2`); hợp lệ thì mở hộp xác nhận — chưa ghi gì,
   * lưu và chốt khi người dùng xác nhận.
   */
  protected openConfirm(): void {
    if (this.store.missingPriceCount() > 0) return;
    if (!this.store.validate()) return;
    if (!this.store.hasPeriods) {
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
    const name = this.store.editing()?.name ?? '';
    const base = this.actions.confirm({ id: this.id ?? '', name }, () => this.store.reload());
    let savedId: string | null = null;
    let createdId: string | null = null;
    this.confirm.ask({
      ...base,
      success:
        name === ''
          ? (this.translate.instant('nongNghiep.procurementPlans.toast.confirmedPlain') as string)
          : base.success,
      run: () =>
        this.store
          .saveAndConfirm((id) => {
            if (this.id === null) createdId = id;
          })
          .pipe(tap((id) => (savedId = id))),
      handleFailure: (err) => {
        // Thêm: kế hoạch đã được lưu mà Chốt bị từ chối, vì BẤT KỲ lý do nào (thiếu đơn giá, máy chủ 500, mất mạng khi đọc lại version)
        // — không đứng lại ở `new`: hộp xác nhận mở lại sẽ chạy `create` lần hai và sinh kế hoạch trùng. Sang tuyến sửa của bản vừa tạo
        // (`replaceUrl`), rồi mới hiện lỗi.
        if (createdId !== null) {
          const id = createdId;
          this.toEditAfterCreate(id, () => this.showConfirmFailure(id, name, err));
          return true;
        }
        return base.handleFailure?.(err) ?? false;
      },
      done: () => {
        if (savedId === null) {
          this.store.reload();
          return;
        }
        this.store.markSaved();
        this.toDetail(savedId);
      },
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

  /**
   * Lỗi Chốt sau khi trang Thêm đã rời `new`: đường xử lý của lệnh Chốt (thiếu đơn giá, chưa có đợt, trạng thái đã đổi) trước; lỗi còn
   * lại hiện bằng hộp thông báo — trừ lỗi máy chủ 5xx, mà `errorInterceptor` đã mở hộp kèm mã truy vết. Lệnh tải lại là việc không
   * làm: tuyến sửa vừa mở đã tự đọc bản mới nhất.
   */
  private showConfirmFailure(id: string, name: string, err: unknown): void {
    if (this.actions.confirm({ id, name }, () => undefined).handleFailure?.(err)) return;
    const message = dichLoiBatKy(this.translate, err);
    if (message === null) return;
    this.dialogs
      .notify({
        title: this.translate.instant('nongNghiep.procurementPlans.error.noBatchesTitle') as string,
        message,
        tone: 'warning',
      })
      .subscribe();
  }

  /** Rời `new` sang `:id/edit` của bản vừa tạo, thay mục lịch sử (Lùi không về form trống); form về `pristine` để guard không hỏi. */
  private toEditAfterCreate(id: string, then: () => void): void {
    this.store.markSaved();
    void this.router
      .navigate([ROUTE, id, 'edit'], { replaceUrl: true, queryParamsHandling: 'preserve' })
      .then(then);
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
