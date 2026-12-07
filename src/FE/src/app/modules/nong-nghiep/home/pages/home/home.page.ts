import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  signal,
  untracked,
} from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import { AuthService } from '../../../../../core/auth/auth.service';
import { TrangChuPage } from '../../../../../platform/trang-chu/pages/trang-chu/trang-chu.page';
import { CoreButton } from '../../../../../shared/components/button/public-api';
import { CoreCard } from '../../../../../shared/components/card/public-api';
import { CoreEmptyState } from '../../../../../shared/components/empty-state/public-api';
import { CoreIcon } from '../../../../../shared/components/icon/public-api';
import { CorePageHeader } from '../../../../../shared/components/page-header/public-api';
import { HouseholdScopeStore } from '../../../shared/state/household-scope.store';
import { HomeDashboardPage } from '../home-dashboard/home-dashboard.page';
import { HomeFarmerPage } from '../home-farmer/home-farmer.page';

/**
 * Trang chủ của dự án Manager Green, nối vào seam `CORE_HOME` bằng `provideCoreHome` ở `app.config.ts` (ADR-0057) — Design
 * `Screens/79-nong-nghiep-trang-chu-nong-nghiep.md`. Chọn Ở COMPONENT giữa **ba hình** (TC-BR-06): trang chào của Core cho tài
 * khoản vận hành chưa làm việc trong đơn vị nào (ADR-0175 quyết định 3); trang của tài khoản Nông hộ khi phiên liên kết một
 * nông hộ (`me/household` qua `HouseholdScopeStore`, card `home.md` *Ghi chú cho FE*); còn lại là dashboard của đơn vị. Hình
 * thứ ba (không khối nào vẽ được) do chính hai trang con tự rơi về trang chào. Trang này nằm NGOÀI tuyến `/nong-nghiep` nên
 * `householdScopeResolver` không chạy ở đây: tự nạp phạm vi (một lần mỗi người dùng). Chưa biết phạm vi thì chưa vẽ gì ngoài
 * một khung chờ — tránh dựng dashboard rồi đổi sang trang Nông hộ; không đọc được phạm vi thì `EmptyState` lỗi kèm "Thử lại".
 */
@Component({
  selector: 'app-nong-nghiep-home',
  imports: [
    TranslatePipe,
    CoreButton,
    CoreCard,
    CoreEmptyState,
    CoreIcon,
    CorePageHeader,
    HomeDashboardPage,
    HomeFarmerPage,
    TrangChuPage,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './home.page.html',
  styleUrl: './home.page.scss',
})
export class NongNghiepHomePage {
  private readonly auth = inject(AuthService);
  protected readonly scope = inject(HouseholdScopeStore);

  protected readonly coreWelcome = computed(
    () => this.auth.laVanHanhHeThong() && this.auth.nguoiDung()?.workingTenant !== true,
  );

  /** Liên kết đã bị gỡ giữa phiên: coi như tài khoản thường (CH-BR-13). */
  private readonly unlinked = signal(false);
  protected readonly farmer = computed(() => this.scope.scope() !== null && !this.unlinked());

  constructor() {
    // Phiên đổi (đăng nhập người khác, vào đơn vị) thì nạp lại phạm vi cho người đó; chưa vào đơn vị thì không cần.
    effect(() => {
      this.auth.nguoiDung();
      if (this.coreWelcome()) return;
      untracked(() => {
        this.unlinked.set(false);
        void this.scope.ensureLoaded();
      });
    });
  }

  protected retry(): void {
    this.scope.reset();
    void this.scope.ensureLoaded();
  }

  protected onUnlinked(): void {
    this.unlinked.set(true);
  }
}
