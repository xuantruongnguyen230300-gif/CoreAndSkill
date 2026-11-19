import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';

import { CoreButton } from '../button/public-api';
import { CoreIcon } from '../icon/public-api';
import { CoreTooltip } from '../tooltip/public-api';
import { taoDichKhung } from './dich';
import { CoreShellState } from './shell-state';

/**
 * Thanh đầu của khung (Design/Components/AppShell.md): phủ toàn bề rộng, cao
 * `--core-topbar-height`. Thứ tự (hành vi 10): nút ☰ → `[coreTopbarStart]` (thương hiệu) → `[coreTopbarCenter]` →
 * khoảng giãn → `[coreTopbarEnd]` (theme, tài khoản do nơi dựng khung đổ vào). Không mang tiêu đề trang.
 *
 * Nút ☰ là đường duy nhất tới điều hướng, ở mọi khổ (hành vi 11): từ 600px đảo dải icon (tạm khi đang tự thu hẹp), dưới 600px mở, đóng dải
 * phủ. Đứng ngoài khung (không có `CoreShellState`) thì không vẽ nút — không có dải nào để điều khiển.
 */
@Component({
  selector: 'core-topbar',
  imports: [CoreButton, CoreIcon, CoreTooltip],
  templateUrl: './topbar.component.html',
  styleUrl: './topbar.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'core-topbar' },
})
export class CoreTopbar {
  protected readonly state = inject(CoreShellState, { optional: true });
  private readonly dich = taoDichKhung();

  /** `aria-expanded` của nút ☰: dải đang đầy đủ (từ 600px) hay dải phủ đang mở (dưới 600px). */
  protected readonly moRong = computed(() => {
    const s = this.state;
    if (!s) return false;
    return s.mobile() ? s.mobileOpen() : !s.rail();
  });

  /** Nhãn nút ☰ — đổi theo chế độ và theo trạng thái (AppShell.md §Accessibility, nút ☰). */
  protected readonly nhan = computed(() => {
    const s = this.state;
    if (s?.mobile())
      return this.dich(s.mobileOpen() ? 'khung.dieuHuong.dongDrawer' : 'khung.dieuHuong.moDrawer');
    return this.dich(s?.rail() ? 'khung.dieuHuong.moRong' : 'khung.dieuHuong.thuGon');
  });

  protected dao(event: Event): void {
    this.state?.toggle(event.currentTarget as HTMLElement);
  }
}
