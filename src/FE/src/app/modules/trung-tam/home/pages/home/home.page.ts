import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';

import { AuthService } from '../../../../../core/auth/auth.service';
import { TrangChuPage } from '../../../../../platform/trang-chu/pages/trang-chu/trang-chu.page';
import { HomeDashboardPage } from '../home-dashboard/home-dashboard.page';

/**
 * Trang chủ của dự án `trung-tam-day-them`, nối vào seam `CORE_HOME` bằng `provideCoreHome` ở `app.config.ts` (ADR-0057,
 * ADR-0175 quyết định 3). Trang chủ doanh thu hiện với mọi người dùng của đơn vị; **trang chào của Core chỉ cho tài khoản
 * vận hành chưa làm việc trong đơn vị nào** (`isSystemOperator` bật, `workingTenant` tắt) — phiên đó ở đơn vị hệ thống,
 * không có dữ liệu trung tâm, nên trang doanh thu chỉ là một trang toàn số 0 (Q-73, TC-AC-07.10). Chọn Ở COMPONENT (đọc phiên
 * lúc dựng và khi phiên đổi), không trong hàm nạp: router giữ component đã nạp, còn tài khoản vận hành vào, ra đơn vị
 * trong cùng một phiên trình duyệt. Chọn trước khi vẽ nên trang doanh thu không bao giờ được dựng (không gọi API) cho tài khoản chưa vào đơn vị — không
 * nháy, không số tiền.
 */
@Component({
  selector: 'app-trung-tam-home',
  imports: [HomeDashboardPage, TrangChuPage],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './home.page.scss',
  template: `
    @if (coreWelcome()) {
      <app-trang-chu />
    } @else {
      <app-home-dashboard />
    }
  `,
})
export class TrungTamHomePage {
  private readonly auth = inject(AuthService);

  protected readonly coreWelcome = computed(
    () => this.auth.laVanHanhHeThong() && this.auth.nguoiDung()?.workingTenant !== true,
  );
}
