import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  computed,
  effect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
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
import { CorePageHeader } from '../../../../../shared/components/page-header/public-api';
import { coreDeferredLoading } from '../../../../../shared/components/skeleton/public-api';
import { CoreTag } from '../../../../../shared/components/tag/public-api';
import { focusOSaiKhiGuiSai } from '../../../../../shared/forms/focus-o-sai-dau-tien';
import { WarehouseConfigService } from '../../services/warehouse-config.service';
import { WarehouseConfigBusinessTab } from '../../components/warehouse-config-business-tab/warehouse-config-business-tab.component';
import { WarehouseConfigNumberingTab } from '../../components/warehouse-config-numbering-tab/warehouse-config-numbering-tab.component';
import { WarehouseConfigTypeTab } from '../../components/warehouse-config-type-tab/warehouse-config-type-tab.component';
import { type ConfigTab, WarehouseConfigStore } from '../../state/warehouse-config.store';

/**
 * Cấu hình kho nguyên vật liệu — `Design/Screens/62-…`: MỘT trang cài đặt, `ObjectPage` ba tab (Kiểu kho, Sinh mã tự động, Nghiệp
 * vụ) và MỘT nút Lưu (thay "Tiếp theo" từng bước của nguồn). Đơn vị chưa lưu cấu hình hiện mặc định kèm dải `info`. Công tắc khoá
 * khi đã có dữ liệu; ô con của công tắc tắt khoá kèm hướng dẫn. Bấm Lưu không hợp lệ chuyển sang tab có lỗi đầu. Không quyền Sửa:
 * mọi ô chỉ đọc, không thanh chân, tag "Chỉ xem". Cấp `WarehouseConfigService`, `WarehouseConfigStore` ở `providers` (ADR-0049).
 */
@Component({
  selector: 'app-warehouse-config-page',
  imports: [
    ReactiveFormsModule,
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
    CoreTag,
    WarehouseConfigBusinessTab,
    WarehouseConfigNumberingTab,
    WarehouseConfigTypeTab,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [WarehouseConfigService, WarehouseConfigStore],
  templateUrl: './warehouse-config.page.html',
  styleUrl: './warehouse-config.page.scss',
})
export class WarehouseConfigPage {
  private readonly translate = inject(TranslateService);
  private readonly unsavedChanges = inject(UnsavedChangesService);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly store = inject(WarehouseConfigStore);

  protected readonly quaNguongTai = coreDeferredLoading(this.store.loading);
  protected readonly confirmDiscard = signal(false);
  protected readonly page = viewChild(CoreObjectPage);
  private readonly formEl = viewChild<ElementRef<HTMLFormElement>>('formEl');

  protected readonly invalidTabsText = computed(() =>
    this.store
      .invalidTabs()
      .map((t) => this.translate.instant(`nongNghiep.materialWarehouseConfig.tab.${t}`) as string)
      .join(', '),
  );

  constructor() {
    this.store.load();
    focusOSaiKhiGuiSai(this.store.failedSubmits, () => this.formEl()?.nativeElement);
    // Lưu hỏng: chuyển sang tab có ô lỗi đầu (spec màn 62).
    effect(() => {
      const tab = this.store.goToTab();
      if (tab !== null) this.page()?.goTo(`warehouse-config-${tab}`);
    });
    const hasUnsavedChanges = (): boolean => this.store.hasUnsavedChanges();
    this.unsavedChanges.dangKy(hasUnsavedChanges);
    this.destroyRef.onDestroy(() => this.unsavedChanges.huyDangKy(hasUnsavedChanges));
  }

  protected hasTabError(tab: ConfigTab): boolean {
    return this.store.invalidTabs().includes(tab);
  }

  /** [Huỷ]: chưa đổi gì thì không làm gì; đã đổi thì hỏi bỏ rồi đưa form về giá trị đã lưu (VTCH-AC-01.5). */
  protected cancel(): void {
    if (this.store.saving() || !this.store.hasUnsavedChanges()) return;
    this.confirmDiscard.set(true);
  }

  protected discard(): void {
    this.confirmDiscard.set(false);
    this.store.revert();
  }

}
