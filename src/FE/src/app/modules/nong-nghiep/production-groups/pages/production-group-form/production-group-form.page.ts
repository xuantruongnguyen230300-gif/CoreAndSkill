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

import { UnsavedChangesService } from '../../../../../core/unsaved-changes/unsaved-changes.service';
import { CoreActionBar } from '../../../../../shared/components/action-bar/public-api';
import { CoreAlert, CoreLiveRegion } from '../../../../../shared/components/alert/public-api';
import { CoreBusyIndicator } from '../../../../../shared/components/busy-indicator/public-api';
import { CoreButton } from '../../../../../shared/components/button/public-api';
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
import { CoreTooltip } from '../../../../../shared/components/tooltip/public-api';
import { focusOSaiKhiGuiSai } from '../../../../../shared/forms/focus-o-sai-dau-tien';
import { AddressFieldComponent } from '../../../shared/components/address-field/address-field.component';
import { ProductionGroupBasicFieldsComponent } from '../../components/production-group-basic-fields/production-group-basic-fields.component';
import { nongNghiepRoute } from '../../../shared/models/nong-nghiep-resources';
import { PRODUCTION_MAX } from '../../../shared/models/production-numbers';
import { focusFieldOnOpen } from '../../../shared/state/focus-field';
import { GROUP_FIELD_ID, ProductionGroupFormStore } from '../../state/production-group-form.store';

const ROUTE = nongNghiepRoute('production-groups');

/**
 * Trang Thêm / Sửa nhóm sản xuất — `Design/Screens/49-nong-nghiep-nhom-san-xuat.md`, mục *Form Thêm / Sửa nhóm sản xuất*. Một
 * trang cho cả hai (`new` và `:id/edit`): khác ở tiêu đề, ô Mã (khoá khi Sửa) và nút [Lưu và tạo mới] (chỉ Thêm). `ObjectPage`
 * thanh neo, hai phần (Thông tin cơ bản, Địa chỉ); thanh chân dính đáy. KHÔNG có khối chọn thành viên ban quản lý (gán ở tab
 * *Ban quản lý* sau khi có nông hộ — spec *Cần chốt* 1). 🚧 Chưa khối Hình ảnh (tải tệp chưa có card). Rời trang khi còn thay
 * đổi chưa lưu: `unsavedChangesGuard` hỏi; riêng [Huỷ] hỏi bằng hộp `chung.roiBieuMau.*` (CH-TB-08).
 */
@Component({
  selector: 'app-production-group-form',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    TranslatePipe,
    CoreActionBar,
    CoreAlert,
    CoreBusyIndicator,
    CoreButton,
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
    CoreTooltip,
    AddressFieldComponent,
    ProductionGroupBasicFieldsComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [ProductionGroupFormStore],
  templateUrl: './production-group-form.page.html',
  styleUrl: './production-group-form.page.scss',
})
export class ProductionGroupFormPage {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly translate = inject(TranslateService);
  private readonly unsavedChanges = inject(UnsavedChangesService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly injector = inject(Injector);
  protected readonly store = inject(ProductionGroupFormStore);

  /** `null` khi Thêm (tuyến `new`); `:id` khi Sửa. */
  protected readonly id = this.route.snapshot.paramMap.get('id');
  /** Nơi đã mở form Sửa — đọc từ `state` của điều hướng, còn sau khi tải lại trang (`history.state`). */
  private readonly fromDetail =
    (
      (this.router.getCurrentNavigation()?.extras.state ?? history.state) as {
        from?: string;
      } | null
    )?.from === 'detail';

  protected readonly listRoute = ROUTE;
  protected readonly ids = GROUP_FIELD_ID;
  protected readonly max = PRODUCTION_MAX;
  protected readonly half: CoreResponsiveSpan = { base: 'full', sm: 6 };

  /** Về chỗ đã mở form: chi tiết nhóm (Sửa từ chi tiết), còn lại là danh sách — cả hai giữ truy vấn. */
  protected readonly backLink = computed(() =>
    this.id !== null && this.fromDetail ? [ROUTE, this.id] : [ROUTE],
  );

  protected readonly breadcrumb = computed<CoreBreadcrumbItem[]>(() => [
    {
      label: this.translate.instant('nongNghiep.productionGroups.title') as string,
      link: ROUTE,
      queryParamsHandling: 'preserve',
    },
    { label: this.translate.instant(this.store.titleKey()) as string },
  ]);

  protected readonly quaNguongTai = coreDeferredLoading(this.store.loading);
  protected readonly ready = computed(
    () => !this.store.loading() && !this.store.notFound() && this.store.loadError() === null,
  );
  protected readonly confirmDiscard = signal(false);
  private readonly formEl = viewChild<ElementRef<HTMLFormElement>>('formEl');

  constructor() {
    this.store.init(this.id);
    focusOSaiKhiGuiSai(this.store.failedSubmits, () => this.formEl()?.nativeElement);
    // Mở trang: focus vào ô Mã (Thêm) hay Tên (Sửa, vì Mã khoá) một lần, khi form đã sẵn sàng.
    let focused = false;
    effect(() => {
      if (!this.ready() || focused) return;
      focused = true;
      this.focusFirst();
    });
    const hasUnsavedChanges = (): boolean => this.store.hasUnsavedChanges();
    this.unsavedChanges.dangKy(hasUnsavedChanges);
    this.destroyRef.onDestroy(() => this.unsavedChanges.huyDangKy(hasUnsavedChanges));
  }

  private focusFirst(): void {
    afterNextRender(
      () => {
        focusFieldOnOpen(this.id === null ? GROUP_FIELD_ID.code : GROUP_FIELD_ID.name);
      },
      { injector: this.injector },
    );
  }

  protected save(): void {
    this.store.save(() => this.leave());
  }

  /** [Lưu và tạo mới] (chỉ Thêm): lưu xong ở lại trang với form trống (K4). */
  protected saveAndNew(): void {
    this.store.save(() => {
      this.store.init(null);
      this.focusFirst();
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

  private leave(): void {
    void this.router.navigate(this.backLink(), { queryParamsHandling: 'preserve' });
  }
}
