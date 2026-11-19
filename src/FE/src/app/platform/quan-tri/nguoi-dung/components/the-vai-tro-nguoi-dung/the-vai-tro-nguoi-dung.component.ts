import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import { CoreEmptyState } from '../../../../../shared/components/empty-state/public-api';
import { CoreInline } from '../../../../../shared/components/layout/public-api';
import { CoreTag } from '../../../../../shared/components/tag/public-api';
import { VaiTroRutGon } from '../../models/nguoi-dung.model';

/**
 * Thân phần "Vai trò" của màn chi tiết người dùng (Design/Screens/10-nguoi-dung.md §Chi tiết). Component
 * dumb: nhận danh sách vai trò bằng `input()` — `null` lúc đang tải lần đầu: thân trống, lớp phủ bận của trang
 * phủ lên (Screens/10 §Trạng thái màn chi tiết — không khung giữ chỗ). Vai trò sửa trong hộp "Sửa" của trang, nên phần này không có hành động riêng.
 */
@Component({
  selector: 'app-the-vai-tro-nguoi-dung',
  standalone: true,
  imports: [TranslatePipe, CoreTag, CoreInline, CoreEmptyState],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './the-vai-tro-nguoi-dung.component.html',
  styleUrl: './the-vai-tro-nguoi-dung.component.scss',
})
export class TheVaiTroNguoiDungComponent {
  readonly roles = input.required<readonly VaiTroRutGon[] | null>();
  /** Tài khoản mang cờ quản trị đơn vị: một dòng "Toàn quyền" thay danh sách. */
  readonly toanQuyen = input(false);
}
