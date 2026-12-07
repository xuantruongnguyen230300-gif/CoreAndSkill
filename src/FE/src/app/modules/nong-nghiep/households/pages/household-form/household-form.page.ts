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
import { CoreCombobox } from '../../../../../shared/components/combobox/public-api';
import { CoreDialogConfirm } from '../../../../../shared/components/dialog-host/dialog-confirm.component';
import { CoreEmptyState } from '../../../../../shared/components/empty-state/public-api';
import { CoreFormField } from '../../../../../shared/components/form-field/public-api';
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
import { HouseholdBasicFieldsComponent } from '../../components/household-basic-fields/household-basic-fields.component';
import { nongNghiepRoute } from '../../../shared/models/nong-nghiep-resources';
import { PRODUCTION_MAX } from '../../../shared/models/production-numbers';
import { HouseholdScopeStore } from '../../../shared/state/household-scope.store';
import { focusFieldOnOpen } from '../../../shared/state/focus-field';
import { HOUSEHOLD_FIELD_ID, HouseholdFormStore } from '../../state/household-form.store';

const ROUTE = nongNghiepRoute('households');

/**
 * Trang Thêm / Sửa nông hộ — `Design/Screens/50-nong-nghiep-nong-ho-vuon.md`, mục *Form Thêm / Sửa nông hộ*, và Sửa hồ sơ của
 * tôi của `Screens/51-nong-nghiep-ho-so-nong-ho-cua-toi.md`. Một trang cho cả hai tuyến (`new`, `:id/edit`): `ObjectPage` thanh
 * neo, bốn phần (Thông tin cơ bản, Nhóm sản xuất, Địa chỉ liên hệ, Tài khoản đăng nhập). Nông hộ ở tab của nhóm mở form với
 * `?group=<id>` điền sẵn ô Nhóm. Chế độ hồ sơ của tôi (hộ đang sửa là hộ mà phiên liên kết) BỎ Mã, Nhóm, Tài khoản, Hoạt động —
 * không vẽ — và lưu xong về trang hồ sơ. Rời trang khi còn thay đổi chưa lưu: `unsavedChangesGuard` hỏi; riêng [Huỷ] hỏi
 * bằng hộp `chung.roiBieuMau.*` (CH-TB-08).
 */
@Component({
  selector: 'app-household-form',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    TranslatePipe,
    CoreActionBar,
    CoreAlert,
    CoreBusyIndicator,
    CoreButton,
    CoreCombobox,
    CoreDialogConfirm,
    CoreEmptyState,
    CoreFormField,
    CoreGrid,
    CoreIcon,
    CoreLiveRegion,
    CoreObjectPage,
    CoreObjectPageSection,
    CorePageHeader,
    CoreSpan,
    CoreTooltip,
    AddressFieldComponent,
    HouseholdBasicFieldsComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [HouseholdFormStore],
  templateUrl: './household-form.page.html',
  styleUrl: './household-form.page.scss',
})
export class HouseholdFormPage {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly translate = inject(TranslateService);
  private readonly unsavedChanges = inject(UnsavedChangesService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly injector = inject(Injector);
  private readonly scope = inject(HouseholdScopeStore);
  protected readonly store = inject(HouseholdFormStore);

  /** `null` khi Thêm (tuyến `new`); `:id` khi Sửa. */
  protected readonly id = this.route.snapshot.paramMap.get('id');
  private readonly mine = this.id !== null && this.scope.scope()?.householdId === this.id;
  /** Nơi đã mở form Sửa — đọc từ `state` của điều hướng, còn sau khi tải lại trang (`history.state`). */
  private readonly fromDetail =
    (
      (this.router.getCurrentNavigation()?.extras.state ?? history.state) as {
        from?: string;
      } | null
    )?.from === 'detail';

  protected readonly listRoute = ROUTE;
  protected readonly ids = HOUSEHOLD_FIELD_ID;
  protected readonly max = PRODUCTION_MAX;
  protected readonly half: CoreResponsiveSpan = { base: 'full', sm: 6 };
  protected readonly third: CoreResponsiveSpan = { base: 'full', sm: 6, lg: 4 };

  /** Về chỗ đã mở form: chi tiết (Sửa từ chi tiết, hay hồ sơ của tôi), còn lại là danh sách — cả hai giữ truy vấn. */
  protected readonly backLink = computed(() =>
    this.id !== null && (this.fromDetail || this.mine) ? [ROUTE, this.id] : [ROUTE],
  );

  protected readonly breadcrumb = computed<CoreBreadcrumbItem[]>(() => {
    const own = this.translate.instant(this.store.titleKey()) as string;
    return this.mine
      ? [{ label: own }]
      : [
          {
            label: this.translate.instant('nongNghiep.households.title') as string,
            link: ROUTE,
            queryParamsHandling: 'preserve',
          },
          { label: own },
        ];
  });

  protected readonly quaNguongTai = coreDeferredLoading(this.store.loading);
  protected readonly ready = computed(
    () => !this.store.loading() && !this.store.notFound() && this.store.loadError() === null,
  );
  protected readonly confirmDiscard = signal(false);
  private readonly formEl = viewChild<ElementRef<HTMLFormElement>>('formEl');

  constructor() {
    this.store.initFor(this.id, this.mine, this.route.snapshot.queryParamMap.get('group'));
    focusOSaiKhiGuiSai(this.store.failedSubmits, () => this.formEl()?.nativeElement);
    // Mở trang: focus vào ô Mã (Thêm) hay Tên một lần, khi form đã sẵn sàng.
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
        const first =
          this.id === null && !this.mine ? HOUSEHOLD_FIELD_ID.code : HOUSEHOLD_FIELD_ID.name;
        focusFieldOnOpen(first);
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
      this.store.initFor(null, false, this.route.snapshot.queryParamMap.get('group'));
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
