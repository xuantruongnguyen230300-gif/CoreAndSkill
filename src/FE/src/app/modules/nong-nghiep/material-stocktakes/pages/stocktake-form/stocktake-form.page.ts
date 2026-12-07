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

import { AuthService } from '../../../../../core/auth/auth.service';
import { UnsavedChangesService } from '../../../../../core/unsaved-changes/unsaved-changes.service';
import { CoreActionBar } from '../../../../../shared/components/action-bar/public-api';
import { CoreAlert, CoreLiveRegion } from '../../../../../shared/components/alert/public-api';
import { CoreBusyIndicator } from '../../../../../shared/components/busy-indicator/public-api';
import { CoreButton } from '../../../../../shared/components/button/public-api';
import { CoreCombobox } from '../../../../../shared/components/combobox/public-api';
import { CoreDatePicker } from '../../../../../shared/components/date-picker/public-api';
import { CoreDialogConfirm } from '../../../../../shared/components/dialog-host/dialog-confirm.component';
import { CoreEmptyState } from '../../../../../shared/components/empty-state/public-api';
import { CoreFormField, CoreInput } from '../../../../../shared/components/form-field/public-api';
import { CoreIcon } from '../../../../../shared/components/icon/public-api';
import {
  CoreGrid,
  CoreSpan,
  type CoreResponsiveSpan,
} from '../../../../../shared/components/layout/public-api';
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
import { FileAttachmentsComponent } from '../../../shared/components/file-attachments/file-attachments.component';
import { nongNghiepPermission, nongNghiepRoute } from '../../../shared/models/nong-nghiep-resources';
import { STOCKTAKE_STATUS_TAGS } from '../../../shared/models/status-tags';
import { STOCKTAKE_SCREEN } from '../../models/stocktake-screen.model';
import { StockPostDialogComponent } from '../../../shared/stock/components/stock-post-dialog.component';
import { StockPostStore } from '../../../shared/stock/state/stock-post.store';
import { StocktakeLinesComponent } from '../../components/stocktake-lines/stocktake-lines.component';
import { STOCKTAKE_ERROR } from '../../models/stocktake.model';
import { StocktakesService } from '../../services/stocktakes.service';
import { STOCKTAKE_FIELD_ID, StocktakeFormStore } from '../../state/stocktake-form.store';


/**
 * Trang Lập / Sửa đợt kiểm kê — `Design/Screens/64-…` mục 4, khuôn chứng từ kho CT2, CT5, CT6. `ObjectPage` thanh neo: Thông tin
 * chung, Tệp đính kèm (chưa có hợp đồng tệp — bỏ), Danh sách nguyên vật liệu là BẢNG NHẬP (không khối K5): hàng công cụ [Lấy dữ liệu
 * sổ sách], ô tìm cục bộ; cột chỉ đọc Tên, Lô, Hạn, ĐVT, Tồn sổ sách; cột nhập Tồn thực tế, Lý do; cột tính Chênh lệch (có dấu và
 * chữ Thừa, Thiếu); chân bảng đếm dòng chênh. Thanh chân [Huỷ] · [Cân bằng…] (quyền Ghi sổ) · [Lưu] (primary). Từ 100 dòng phân trang
 * cục bộ. Ngoại lệ có tên `nghiep-vu` của spec 64 (bảng nhập thay khối K5).
 */
@Component({
  selector: 'app-stocktake-form',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    TranslatePipe,
    FileAttachmentsComponent,
    StockPostDialogComponent,
    StocktakeLinesComponent,
    CoreActionBar,
    CoreAlert,
    CoreBusyIndicator,
    CoreButton,
    CoreCombobox,
    CoreDatePicker,
    CoreDialogConfirm,
    CoreEmptyState,
    CoreFormField,
    CoreGrid,
    CoreIcon,
    CoreInput,
    CoreLiveRegion,
    CoreObjectPage,
    CoreObjectPageSection,
    CorePageHeader,
    CoreSpan,
    CoreTag,
    CoreTooltip,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [StocktakeFormStore, StockPostStore],
  templateUrl: './stocktake-form.page.html',
  styleUrl: './stocktake-form.page.scss',
})
export class StocktakeFormPage {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly translate = inject(TranslateService);
  private readonly auth = inject(AuthService);
  private readonly service = inject(StocktakesService);
  protected readonly screen = inject(STOCKTAKE_SCREEN);
  protected readonly k = (path: string): string => `nongNghiep.${this.screen.i18n}.${path}`;
  private readonly unsavedChanges = inject(UnsavedChangesService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly injector = inject(Injector);
  protected readonly store = inject(StocktakeFormStore);
  protected readonly post = inject(StockPostStore);

  protected readonly id = this.route.snapshot.paramMap.get('id');
  protected readonly listRoute = nongNghiepRoute(this.screen.resource);
  protected readonly ids = STOCKTAKE_FIELD_ID;
  protected readonly half: CoreResponsiveSpan = { base: 'full', sm: 6 };
  protected readonly tag = {
    tone: STOCKTAKE_STATUS_TAGS.counting.tone,
    labelKey: this.k('status.counting'),
  };
  protected readonly canBalance = computed(() =>
    this.auth.coQuyen(nongNghiepPermission(this.screen.resource, 'post')),
  );
  protected readonly backLink = computed(() =>
    this.id !== null ? [this.listRoute, this.id] : [this.listRoute],
  );
  protected readonly quaNguongTai = coreDeferredLoading(this.store.loading);
  protected readonly ready = computed(
    () => !this.store.loading() && !this.store.notFound() && this.store.loadError() === null,
  );
  protected readonly confirmDiscard = signal(false);
  protected readonly confirmReload = signal(false);
  private readonly formEl = viewChild<ElementRef<HTMLFormElement>>('formEl');

  protected readonly breadcrumb = computed<CoreBreadcrumbItem[]>(() => {
    const own = this.store.editing();
    return [
      {
        label: this.translate.instant(this.k('title')) as string,
        link: this.listRoute,
        queryParamsHandling: 'preserve',
      },
      {
        label: own ? own.docNo : (this.translate.instant('nongNghiep.chung.chungTu.themMoi') as string),
      },
    ];
  });

  constructor() {
    this.store.init(this.id);
    focusOSaiKhiGuiSai(this.store.failedSubmits, () => this.formEl()?.nativeElement);
    let focused = false;
    effect(() => {
      if (!this.ready() || focused) return;
      focused = true;
      afterNextRender(() => document.getElementById(this.ids.name)?.focus(), {
        injector: this.injector,
      });
    });
    // Đợt đã cân bằng: về trang xem (không còn sửa được).
    effect(() => {
      if (this.store.notEditable() && this.id !== null) {
        void this.router.navigate([this.listRoute, this.id], { replaceUrl: true, queryParamsHandling: 'preserve' });
      }
    });
    const hasUnsavedChanges = (): boolean => this.store.hasUnsavedChanges();
    this.unsavedChanges.dangKy(hasUnsavedChanges);
    this.destroyRef.onDestroy(() => this.unsavedChanges.huyDangKy(hasUnsavedChanges));
  }

  /** [Lấy dữ liệu sổ sách]: đã nhập số thực tế thì hỏi trước — lấy lại xoá số đã nhập (`VTKK-AC-01.9`, `P3-Q26`). */
  protected loadBook(): void {
    if (this.store.hasEnteredActuals()) this.confirmReload.set(true);
    else this.store.loadBook();
  }

  protected confirmLoadBook(): void {
    this.confirmReload.set(false);
    this.store.loadBook();
  }

  protected save(): void {
    this.store.save((saved) => this.toDetail(saved.id !== '' ? saved.id : this.id));
  }

  /** [Cân bằng…]: kiểm đủ như Lưu; hợp lệ thì hỏi rồi Lưu và Cân bằng tuần tự (VTKK-AC-02.1). */
  protected openBalance(): void {
    if (!this.store.validate()) return;
    const warehouse = this.store.warehouseOptions().find(
      (o) => o.key === this.store.form.controls.warehouseId.value,
    );
    const params = {
      kho: warehouse?.label ?? '',
      under: this.store.underCount(),
      over: this.store.overCount(),
      docNo: this.store.editing()?.docNo ?? '',
    };
    const t = (key: string, p: object = params): string => this.translate.instant(key, p) as string;
    this.post.ask({
      title: t(this.k('balance.title')),
      message: t(this.k('balance.message')),
      confirmLabel: t(this.k('balance.confirm')),
      blockedTitle: t(this.k('balance.blocked')),
      blockedCodes: [
        STOCKTAKE_ERROR.staleBook,
        STOCKTAKE_ERROR.activeExists,
        STOCKTAKE_ERROR.alreadyBalanced,
        STOCKTAKE_ERROR.reasonRequired,
      ],
      run: () => this.store.saveAndBalance(),
      success: (r) => t(this.k('toast.balanced'), { docNo: r.docNo }),
      done: (r) => this.toDetail(r.id),
      handleFailure: (err) => this.store.handleSaveFailure(err),
      afterBlocked: () => {
        // Tồn sổ đã đổi từ lúc lấy: sau khi đóng hộp, focus về nút *Lấy dữ liệu sổ sách* (`VTKK-AC-02.3`).
        document.getElementById(this.ids.loadBook)?.focus();
      },
    });
  }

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
    void this.router.navigate(id === null ? [this.listRoute] : [this.listRoute, id], {
      queryParamsHandling: 'preserve',
    });
  }

  private leave(): void {
    void this.router.navigate(this.backLink(), { queryParamsHandling: 'preserve' });
  }
}
