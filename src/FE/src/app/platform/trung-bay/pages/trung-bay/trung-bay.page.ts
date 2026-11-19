import { DOCUMENT } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  afterNextRender,
  computed,
  effect,
  inject,
  Injector,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';

import { ThemePreference, ThemeService } from '../../../../core/theme/theme.service';
import { CoreSegmented } from '../../../../shared/components/segmented/public-api';
import { MauAlertComponent } from '../../components/mau-alert/mau-alert.component';
import { MauAvatarComponent } from '../../components/mau-avatar/mau-avatar.component';
import { MauButtonComponent } from '../../components/mau-button/mau-button.component';
import { MauCalendarComponent } from '../../components/mau-calendar/mau-calendar.component';
import { MauCheckboxComponent } from '../../components/mau-checkbox/mau-checkbox.component';
import { MauComboboxComponent } from '../../components/mau-combobox/mau-combobox.component';
import { MauDatePickerComponent } from '../../components/mau-date-picker/mau-date-picker.component';
import { MauFormFieldComponent } from '../../components/mau-form-field/mau-form-field.component';
import { MauIconComponent } from '../../components/mau-icon/mau-icon.component';
import { MauProgressComponent } from '../../components/mau-progress/mau-progress.component';
import { MauRadioGroupComponent } from '../../components/mau-radio-group/mau-radio-group.component';
import { MauSearchComponent } from '../../components/mau-search/mau-search.component';
import { MauSegmentedComponent } from '../../components/mau-segmented/mau-segmented.component';
import { MauSkeletonComponent } from '../../components/mau-skeleton/mau-skeleton.component';
import { MauSwitchComponent } from '../../components/mau-switch/mau-switch.component';
import { MauTagComponent } from '../../components/mau-tag/mau-tag.component';
import { MauTooltipComponent } from '../../components/mau-tooltip/mau-tooltip.component';
import { MauDialogComponent } from '../../components/mau-dialog/mau-dialog.component';
import { MauToastComponent } from '../../components/mau-toast/mau-toast.component';
import { MauMenuComponent } from '../../components/mau-menu/mau-menu.component';
import { MauPopoverComponent } from '../../components/mau-popover/mau-popover.component';
import { MauTableCauKienComponent } from '../../components/mau-table-cau-kien/mau-table-cau-kien.component';
import { MauDataGridComponent } from '../../components/mau-data-grid/mau-data-grid.component';
import { MauFilterComponent } from '../../components/mau-filter/mau-filter.component';
import { MauViewManagerComponent } from '../../components/mau-view-manager/mau-view-manager.component';
import { MauValueHelpComponent } from '../../components/mau-value-help/mau-value-help.component';
import { MauCardComponent } from '../../components/mau-card/mau-card.component';
import { MauEmptyStateComponent } from '../../components/mau-empty-state/mau-empty-state.component';
import { MauDescriptionsComponent } from '../../components/mau-descriptions/mau-descriptions.component';
import { MauTimelineComponent } from '../../components/mau-timeline/mau-timeline.component';
import { MauLayoutComponent } from '../../components/mau-layout/mau-layout.component';
import { MauPageHeaderComponent } from '../../components/mau-page-header/mau-page-header.component';
import { MauTabsComponent } from '../../components/mau-tabs/mau-tabs.component';
import { MauActionBarComponent } from '../../components/mau-action-bar/mau-action-bar.component';
import { MauObjectPageComponent } from '../../components/mau-object-page/mau-object-page.component';
import { NHOM_TRUNG_BAY } from '../../models/trung-bay.model';

/**
 * Trang trưng bày — ADR-0131 quyết định 15: hiện mỗi component dùng chung ở mọi trạng thái spec khai,
 * sáng và tối, để so cạnh bản gốc; cũng là đích quét axe cho component chưa màn nào dùng. KHÔNG phải
 * nguồn UI (`docs/Design/CLAUDE.md` §1): chỉ ghép component thật, không định nghĩa giá trị nào. Không
 * phải *màn* theo F56: không có spec màn. Chỉ có ở bản dev (luật F68).
 *
 * Mục lục neo theo nhóm đọc `NHOM_TRUNG_BAY`; công tắc sáng/tối dùng `ThemeService` của Core, nên
 * lựa chọn được nhớ cùng khoá với phần còn lại của app. Thêm component: xem `trung-bay.model.ts`.
 */
@Component({
  selector: 'app-trung-bay',
  imports: [
    TranslatePipe,
    RouterLink,
    CoreSegmented,
    MauAlertComponent,
    MauAvatarComponent,
    MauButtonComponent,
    MauCalendarComponent,
    MauCheckboxComponent,
    MauComboboxComponent,
    MauDatePickerComponent,
    MauFormFieldComponent,
    MauIconComponent,
    MauProgressComponent,
    MauRadioGroupComponent,
    MauSearchComponent,
    MauSegmentedComponent,
    MauSkeletonComponent,
    MauSwitchComponent,
    MauTagComponent,
    MauTooltipComponent,
    MauDialogComponent,
    MauToastComponent,
    MauMenuComponent,
    MauPopoverComponent,
    MauTableCauKienComponent,
    MauDataGridComponent,
    MauFilterComponent,
    MauViewManagerComponent,
    MauValueHelpComponent,
    MauCardComponent,
    MauEmptyStateComponent,
    MauDescriptionsComponent,
    MauTimelineComponent,
    MauLayoutComponent,
    MauPageHeaderComponent,
    MauTabsComponent,
    MauActionBarComponent,
    MauObjectPageComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './trung-bay.page.html',
  styleUrl: './trung-bay.page.scss',
})
export class TrungBayPage {
  private readonly theme = inject(ThemeService);
  private readonly doc = inject(DOCUMENT);
  private readonly injector = inject(Injector);

  protected readonly nhom = NHOM_TRUNG_BAY;
  /** `system` không có nút riêng trên trang: không nút nào được chọn cho tới khi người dùng chọn sáng hay tối. */
  protected readonly giaoDien = computed<ThemePreference | undefined>(() => {
    const p = this.theme.preference();
    return p === 'system' ? undefined : p;
  });
  /** Mục đang chọn của mục lục: id của `fragment` trên URL (`aria-current="location"`, tô nổi bằng token). */
  protected readonly manh = toSignal(inject(ActivatedRoute).fragment, { initialValue: null });

  constructor() {
    // Mục lục là liên kết `fragment` của Router; Router không tự cuộn tới neo, nên trang cuộn tới mục có
    // id trùng `fragment` — cả khi mở thẳng `/trung-bay#<id>`, sau lần vẽ đầu có section.
    effect(() => {
      const id = this.manh();
      if (!id) return;
      afterNextRender(() => this.doc.getElementById(id)?.scrollIntoView(), {
        injector: this.injector,
      });
    });
  }

  protected doiGiaoDien(giaTri: string | undefined): void {
    this.theme.setPreference(giaTri === 'dark' ? 'dark' : 'light');
  }
}
