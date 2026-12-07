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
import { CoreTooltip } from '../../../../../shared/components/tooltip/public-api';
import { focusOSaiKhiGuiSai } from '../../../../../shared/forms/focus-o-sai-dau-tien';
import { WarehouseBasicFieldsComponent } from '../../components/warehouse-basic-fields/warehouse-basic-fields.component';
import { AddressFieldComponent } from '../../../shared/components/address-field/address-field.component';
import { nongNghiepRoute } from '../../../shared/models/nong-nghiep-resources';
import { AdministrativeUnitsStore } from '../../../shared/state/administrative-units.store';
import { WAREHOUSE_FIELD_ID, WarehouseFormStore } from '../../state/warehouse-form.store';
import { WarehousesService } from '../../services/warehouses.service';


/**
 * Trang Thêm / Sửa kho — `Design/Screens/62-…`, mục *Form Thêm / Sửa kho*. Mười ô nên TRANG riêng (K4, từ chín ô trở lên): `ObjectPage`
 * thanh neo hai phần (Thông tin cơ bản, Địa chỉ), thanh chân [Huỷ] · [Lưu và tạo mới] (chỉ form Thêm) · [Lưu]. Mã kho tự sinh khi
 * cấu hình `AUTO`; kho ảo không bắt buộc địa chỉ, diện tích, sức chứa. Lưu xong về danh sách.
 */
@Component({
  selector: 'app-warehouse-form',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    TranslatePipe,
    AddressFieldComponent,
    WarehouseBasicFieldsComponent,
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
    CoreTooltip,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [WarehousesService, WarehouseFormStore, AdministrativeUnitsStore],
  templateUrl: './warehouse-form.page.html',
})
export class WarehouseFormPage {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly translate = inject(TranslateService);
  private readonly unsavedChanges = inject(UnsavedChangesService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly injector = inject(Injector);
  protected readonly store = inject(WarehouseFormStore);

  protected readonly id = this.route.snapshot.paramMap.get('id');
  protected readonly listRoute = nongNghiepRoute(this.store.screen.resource);
  protected readonly ids = WAREHOUSE_FIELD_ID;
  protected readonly quaNguongTai = coreDeferredLoading(this.store.loading);
  protected readonly ready = computed(
    () => !this.store.loading() && !this.store.notFound() && this.store.loadError() === null,
  );
  protected readonly confirmDiscard = signal(false);
  private readonly formEl = viewChild<ElementRef<HTMLFormElement>>('formEl');

  protected readonly breadcrumb = computed<CoreBreadcrumbItem[]>(() => {
    const own = this.store.editing();
    return [
      {
        label: this.translate.instant(this.store.k('title')) as string,
        link: this.listRoute,
        queryParamsHandling: 'preserve',
      },
      {
        label: own
          ? own.name
          : (this.translate.instant('nongNghiep.chung.chungTu.themMoi') as string),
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
      afterNextRender(() => this.focusFirst(), { injector: this.injector });
    });
    const hasUnsavedChanges = (): boolean => this.store.hasUnsavedChanges();
    this.unsavedChanges.dangKy(hasUnsavedChanges);
    this.destroyRef.onDestroy(() => this.unsavedChanges.huyDangKy(hasUnsavedChanges));
  }

  private focusFirst(): void {
    document.getElementById(this.ids.name)?.focus();
  }

  protected save(): void {
    this.store.save(() => this.leave());
  }

  /** [Lưu và tạo mới]: giữ form TRỐNG, không giữ ô nào (VTKH-AC-01.3). */
  protected saveAndNew(): void {
    this.store.save(() => {
      this.store.init(null);
      this.focusFirst();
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

  private leave(): void {
    void this.router.navigate([this.listRoute], { queryParamsHandling: 'preserve' });
  }
}
