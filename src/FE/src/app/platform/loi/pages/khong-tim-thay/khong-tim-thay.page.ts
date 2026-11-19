import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';

import { CORE_ROUTES } from '../../../../core/config/core-routes';
import { CoreButton } from '../../../../shared/components/button/public-api';
import { CoreEmptyState } from '../../../../shared/components/empty-state/public-api';

/**
 * Design/Screens/02-trang-loi.md — màn "Không tìm thấy", tuyến cuối `/**` của nhánh khung app
 * (fe-routing-guard.md §1). Cùng khuôn với màn "Không có quyền": không PageHeader, thân là
 * EmptyState biến thể `not-found` mang <h1> duy nhất, đường đi tiếp là liên kết tới `sauDangNhap`.
 */
@Component({
  selector: 'app-khong-tim-thay',
  standalone: true,
  imports: [TranslatePipe, RouterLink, CoreEmptyState, CoreButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './khong-tim-thay.page.html',
  styleUrl: './khong-tim-thay.page.scss',
})
export class KhongTimThayPage {
  protected readonly routes = inject(CORE_ROUTES);
}
