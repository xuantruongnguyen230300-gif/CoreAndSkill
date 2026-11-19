import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';

import { CORE_ROUTES } from '../../../../core/config/core-routes';
import { CoreButton } from '../../../../shared/components/button/public-api';
import { CoreEmptyState } from '../../../../shared/components/empty-state/public-api';

/**
 * Design/Screens/02-trang-loi.md — màn "Không có quyền". Hiện khi `permissionGuard` từ chối một
 * tuyến; nằm TRONG khung app (fe-routing-guard.md §1) nên người dùng còn Sidebar để đi tiếp.
 * Không PageHeader: thân là EmptyState biến thể `no-permission`, `headingLevel` 1 — tiêu đề của nó là <h1>
 * duy nhất; đường đi tiếp là liên kết tới `sauDangNhap` của seam CORE_ROUTES.
 */
@Component({
  selector: 'app-khong-co-quyen',
  standalone: true,
  imports: [TranslatePipe, RouterLink, CoreEmptyState, CoreButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './khong-co-quyen.page.html',
  styleUrl: './khong-co-quyen.page.scss',
})
export class KhongCoQuyenPage {
  protected readonly routes = inject(CORE_ROUTES);
}
