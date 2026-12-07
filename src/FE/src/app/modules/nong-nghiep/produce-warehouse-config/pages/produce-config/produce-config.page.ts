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
import { ProduceConfigBusinessTab } from '../../components/produce-config-business-tab/produce-config-business-tab.component';
import { ProduceConfigClassificationTab } from '../../components/produce-config-classification-tab/produce-config-classification-tab.component';
import { ProduceConfigNumberingTab } from '../../components/produce-config-numbering-tab/produce-config-numbering-tab.component';
import { ProduceConfigTypeTab } from '../../components/produce-config-type-tab/produce-config-type-tab.component';
import type { DraftNode } from '../../models/classification.model';
import type { ProduceConfigTab } from '../../models/produce-config.model';
import { ClassificationService } from '../../services/classification.service';
import { ProduceConfigService } from '../../services/produce-config.service';
import { ClassificationStore } from '../../state/classification.store';
import { ProduceConfigStore } from '../../state/produce-config.store';

/**
 * Cấu hình kho nông sản — `Design/Screens/70-…`: MỘT trang cài đặt, `ObjectPage` bốn tab (Kiểu kho, Sinh mã tự động, Nghiệp vụ, Phân
 * loại sản phẩm) và MỘT nút Lưu chung. Đơn vị chưa lưu cấu hình hiện mặc định kèm dải `info`. Công tắc khoá khi đã có dữ liệu. Bấm Lưu
 * không hợp lệ chuyển sang tab có lỗi đầu. Không quyền Sửa: mọi ô chỉ đọc, không thanh chân, tag "Chỉ xem". Cây phân loại lưu bằng lệnh
 * từng nút (card `produce-classifications.md`) cùng lượt Lưu. Cấp các service và store ở `providers` (ADR-0049).
 */
@Component({
  selector: 'app-produce-config-page',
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
    ProduceConfigBusinessTab,
    ProduceConfigClassificationTab,
    ProduceConfigNumberingTab,
    ProduceConfigTypeTab,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    ProduceConfigService,
    ClassificationService,
    ClassificationStore,
    ProduceConfigStore,
  ],
  templateUrl: './produce-config.page.html',
  styleUrl: '../../../material-warehouse-config/pages/warehouse-config/warehouse-config.page.scss',
})
export class ProduceConfigPage {
  private readonly translate = inject(TranslateService);
  private readonly unsavedChanges = inject(UnsavedChangesService);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly store = inject(ProduceConfigStore);

  protected readonly quaNguongTai = coreDeferredLoading(this.store.loading);
  protected readonly confirmDiscard = signal(false);
  /** Nút phân loại có con đang chờ xác nhận xoá (C6, mức `danger`). */
  protected readonly pendingRemove = signal<DraftNode | null>(null);
  protected readonly page = viewChild(CoreObjectPage);
  private readonly formEl = viewChild<ElementRef<HTMLFormElement>>('formEl');

  protected readonly invalidTabsText = computed(() =>
    this.store
      .invalidTabs()
      .map((t) => this.translate.instant(`nongNghiep.produceWarehouseConfig.tab.${t}`) as string)
      .join(', '),
  );

  constructor() {
    this.store.load();
    focusOSaiKhiGuiSai(this.store.failedSubmits, () => this.formEl()?.nativeElement);
    // Lưu hỏng: chuyển sang tab có ô lỗi đầu (spec màn 70).
    effect(() => {
      const tab = this.store.goToTab();
      if (tab !== null) this.page()?.goTo(`warehouse-config-${tab}`);
    });
    const hasUnsavedChanges = (): boolean => this.store.hasUnsavedChanges();
    this.unsavedChanges.dangKy(hasUnsavedChanges);
    this.destroyRef.onDestroy(() => this.unsavedChanges.huyDangKy(hasUnsavedChanges));
  }

  protected hasTabError(tab: ProduceConfigTab): boolean {
    return this.store.invalidTabs().includes(tab);
  }

  protected tabTitle(tab: ProduceConfigTab): string {
    const base = this.translate.instant(`nongNghiep.produceWarehouseConfig.tab.${tab}`) as string;
    return this.hasTabError(tab)
      ? `${base} · ${this.translate.instant('nongNghiep.materialWarehouseConfig.tab.hasError') as string}`
      : base;
  }

  /** [Huỷ]: chưa đổi gì thì không làm gì; đã đổi thì hỏi bỏ rồi đưa form và cây về giá trị đã lưu (`NSCH-AC-01.5`). */
  protected cancel(): void {
    if (this.store.saving() || !this.store.hasUnsavedChanges()) return;
    this.confirmDiscard.set(true);
  }

  protected discard(): void {
    this.confirmDiscard.set(false);
    this.store.revert();
  }

  /** Xoá nút phân loại có con: hộp xác nhận `danger` (C6). */
  protected askRemoveNode(node: DraftNode): void {
    this.pendingRemove.set(node);
  }

  protected confirmRemove(): void {
    const node = this.pendingRemove();
    this.pendingRemove.set(null);
    if (node !== null) this.store.classification.remove(node.key);
  }
}
