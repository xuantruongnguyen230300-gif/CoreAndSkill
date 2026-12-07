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

import { UnsavedChangesService } from '../../../../../../core/unsaved-changes/unsaved-changes.service';
import { CoreActionBar } from '../../../../../../shared/components/action-bar/public-api';
import { CoreAlert, CoreLiveRegion } from '../../../../../../shared/components/alert/public-api';
import { CoreBusyIndicator } from '../../../../../../shared/components/busy-indicator/public-api';
import { CoreButton } from '../../../../../../shared/components/button/public-api';
import { CoreDialogConfirm } from '../../../../../../shared/components/dialog-host/dialog-confirm.component';
import { CoreEmptyState } from '../../../../../../shared/components/empty-state/public-api';
import { CoreIcon } from '../../../../../../shared/components/icon/public-api';
import {
  CoreObjectPage,
  CoreObjectPageSection,
} from '../../../../../../shared/components/object-page/public-api';
import {
  type CoreBreadcrumbItem,
  CorePageHeader,
} from '../../../../../../shared/components/page-header/public-api';
import { coreDeferredLoading } from '../../../../../../shared/components/skeleton/public-api';
import { CoreTooltip } from '../../../../../../shared/components/tooltip/public-api';
import { datFocusLucMo } from '../../../../../../shared/forms/focus-luc-mo';
import { focusOSaiKhiGuiSai } from '../../../../../../shared/forms/focus-o-sai-dau-tien';
import { nongNghiepRoute } from '../../../models/nong-nghiep-resources';
import { CATALOG_SCREEN } from '../../catalog-screen.token';
import { CatalogFormFieldsComponent } from '../../components/catalog-form-fields/catalog-form-fields.component';
import { type CatalogFormHooks, CatalogFormStore } from '../../state/catalog-form.store';
import { catalogKey } from '../../state/catalog-keys';
import { CatalogLookupStore } from '../../state/catalog-lookup.store';

/** `id` tiền tố của ô nhập — để focus lúc mở trang. */
const ID_PREFIX = 'catalog-form';

/**
 * Trang Thêm / Sửa của màn danh mục có form dài (spec màn 44, K4): `ObjectPage` thanh neo, mỗi phần một
 * `core-object-page-section`; thanh chân dính đáy giữ [Huỷ] [Lưu và tạo mới] (chỉ Thêm) [Lưu]. Một trang cho cả hai
 * (`new` và `:id/edit`). Rời trang khi còn thay đổi chưa lưu: `unsavedChangesGuard` hỏi, riêng [Huỷ] hỏi bằng hộp
 * `chung.roiBieuMau.*` (CH-TB-08). Lưu xong về danh sách giữ trạng thái lưới; [Lưu và tạo mới] ở lại, làm trắng form.
 */
@Component({
  selector: 'app-catalog-form',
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
    CoreIcon,
    CoreLiveRegion,
    CoreObjectPage,
    CoreObjectPageSection,
    CorePageHeader,
    CoreTooltip,
    CatalogFormFieldsComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [CatalogLookupStore, CatalogFormStore],
  templateUrl: './catalog-form.page.html',
  styleUrl: './catalog-form.page.scss',
})
export class CatalogFormPage {
  protected readonly screen = inject(CATALOG_SCREEN);
  protected readonly store = inject(CatalogFormStore);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly translate = inject(TranslateService);
  private readonly unsavedChanges = inject(UnsavedChangesService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly injector = inject(Injector);

  /** `null` khi Thêm (tuyến `new`); `:id` khi Sửa. */
  protected readonly id = this.route.snapshot.paramMap.get('id');
  protected readonly listRoute = nongNghiepRoute(this.screen.resource);
  protected readonly idPrefix = ID_PREFIX;

  protected readonly breadcrumb = computed<CoreBreadcrumbItem[]>(() => [
    { label: this.translate.instant(this.screen.menuGroupKey) as string },
    {
      label: this.translate.instant(this.k('title')) as string,
      link: this.listRoute,
      queryParamsHandling: 'preserve',
    },
    { label: this.translate.instant(this.store.titleKey()) as string },
  ]);

  /** Lần tải bản ghi đầu (chỉ Sửa): lớp phủ bận tự chờ 1000 ms. */
  protected readonly quaNguongTai = coreDeferredLoading(this.store.loading);
  protected readonly ready = computed(
    () => !this.store.loading() && !this.store.notFound() && !this.store.loadError(),
  );
  protected readonly confirmDiscard = signal(false);
  protected readonly errorOf = (path: string): string | null => this.store.errorOf(path);
  private readonly formEl = viewChild<ElementRef<HTMLFormElement>>('formEl');

  /** Lưu xong về danh sách; sửa mà không đổi gì, hay [Huỷ] sau khi đã hỏi, cũng về danh sách. */
  private readonly hooks: CatalogFormHooks = {
    created: () => this.leave(),
    createdAndNew: () => undefined,
    updated: () => this.leave(),
    stale: () => undefined,
    closed: () => this.leave(),
  };

  constructor() {
    this.store.initPage(this.id, this.hooks);
    // Bấm Lưu không hợp lệ: không gửi, focus về ô sai đầu tiên.
    focusOSaiKhiGuiSai(this.store.failedSubmits, () => this.formEl()?.nativeElement);
    // Mở trang: focus vào ô nhập đầu một lần, khi form đã sẵn sàng (Sửa: sau khi bản ghi về).
    let focused = false;
    effect(() => {
      if (!this.ready() || focused) return;
      focused = true;
      afterNextRender(
        () => {
          const first = this.formEl()?.nativeElement.querySelector<HTMLElement>(
            'input:not([disabled]):not([type="file"]), textarea:not([disabled]), select:not([disabled])',
          );
          if (first) datFocusLucMo(first);
        },
        { injector: this.injector },
      );
    });
    // Rời trang khi còn ô chưa lưu → `unsavedChangesGuard` hỏi (câu `chung.roiTrang.*`).
    const hasUnsavedChanges = (): boolean => this.store.hasUnsavedChanges();
    this.unsavedChanges.dangKy(hasUnsavedChanges);
    this.destroyRef.onDestroy(() => this.unsavedChanges.huyDangKy(hasUnsavedChanges));
  }

  protected k(path: string): string {
    return catalogKey(this.screen, path);
  }

  /** [Huỷ]: chưa đổi gì thì về ngay; đã đổi thì hỏi bằng hộp `chung.roiBieuMau.*` (CH-TB-08). */
  protected cancel(): void {
    if (this.store.saving()) return;
    if (this.store.hasUnsavedChanges()) this.confirmDiscard.set(true);
    else this.leave();
  }

  protected discard(): void {
    this.confirmDiscard.set(false);
    this.store.discard();
  }

  private leave(): void {
    void this.router.navigate([this.listRoute], { queryParamsHandling: 'preserve' });
  }
}
