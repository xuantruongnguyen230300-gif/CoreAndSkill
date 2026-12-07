import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';

import { CoreButton } from '../../../../shared/components/button/public-api';
import { CoreIcon } from '../../../../shared/components/icon/public-api';
import { CoreMenuGroup } from '../../../../shared/components/menu/public-api';
import { CoreMenuItemRadio } from '../../../../shared/components/menu/public-api';
import { CoreMenuItem } from '../../../../shared/components/menu/public-api';
import { CoreMenuLabel } from '../../../../shared/components/menu/public-api';
import { CoreMenuList } from '../../../../shared/components/menu-list/menu-list.component';
import { CoreMenuSeparator } from '../../../../shared/components/menu/public-api';
import { CoreMenuTrigger } from '../../../../shared/components/menu/public-api';
import { CoreMenu } from '../../../../shared/components/menu/public-api';
import type { UiMenuItem } from '../../../../shared/components/menu-list/ui-menu-item';
import { CoreSkeleton } from '../../../../shared/components/skeleton/public-api';
import { TrungBayHangComponent } from '../trung-bay-hang/trung-bay-hang.component';
import { TrungBayMauComponent } from '../trung-bay-mau/trung-bay-mau.component';
import { TrungBayMucComponent } from '../trung-bay-muc/trung-bay-muc.component';

/**
 * Design/Components/Menu.md — `core-menu-list` (theo dữ liệu) và `[coreMenu]` cùng chỉ thị đi kèm (theo
 * template). Menu mở bằng nút thật; hover và focus-visible của mục: rê chuột hay dùng mũi tên để xem.
 */
@Component({
  selector: 'app-mau-menu',
  imports: [
    RouterLink,
    TranslatePipe,
    CoreButton,
    CoreIcon,
    CoreMenu,
    CoreMenuGroup,
    CoreMenuItem,
    CoreMenuItemRadio,
    CoreMenuLabel,
    CoreMenuList,
    CoreMenuSeparator,
    CoreMenuTrigger,
    CoreSkeleton,
    TrungBayHangComponent,
    TrungBayMauComponent,
    TrungBayMucComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './mau-menu.component.html',
})
export class MauMenuComponent {
  protected readonly chon = signal<string | null>(null);
  protected readonly giaoDien = signal('sang');
  protected readonly thuTu = signal<'ten' | 'ngay'>('ten');

  /** Mục thường, một mục khoá có lý do, một mục `danger` — component tự dồn mục `danger` xuống cuối. */
  protected readonly mucHang = computed<readonly UiMenuItem[]>(() => [
    { key: 'xoa', label: 'Xoá', icon: 'delete', danger: true },
    { key: 'doiTen', label: 'Đổi tên…', icon: 'edit' },
    { key: 'nhanBan', label: 'Nhân bản', icon: 'duplicate' },
    { key: 'xuat', label: 'Xuất tệp', icon: 'download' },
    {
      key: 'khoa',
      label: 'Khoá tài khoản',
      icon: 'locked',
      disabled: true,
      disabledReason: 'Tài khoản đã bị khoá',
    },
  ]);

  protected readonly mucGiaoDien = computed<readonly UiMenuItem[]>(() => [
    { key: 'sang', label: 'Sáng', icon: 'light-mode' },
    { key: 'toi', label: 'Tối', icon: 'dark-mode' },
    { key: 'heThong', label: 'Theo hệ thống', icon: 'sys-monitor' },
  ]);
}
