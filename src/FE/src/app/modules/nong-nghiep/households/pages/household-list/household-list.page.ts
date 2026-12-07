import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';

import { CoreFill } from '../../../../../shared/components/layout/public-api';
import { CorePageHeader } from '../../../../../shared/components/page-header/public-api';
import { CoreSkeleton } from '../../../../../shared/components/skeleton/public-api';
import { nongNghiepRoute } from '../../../shared/models/nong-nghiep-resources';
import { HouseholdScopeStore } from '../../../shared/state/household-scope.store';
import { HouseholdListComponent } from '../../components/household-list/household-list.component';

const ROUTE = nongNghiepRoute('households');

/**
 * Màn Nông hộ ở menu *Vận hành sản xuất* — `Design/Screens/50-nong-nghiep-nong-ho-vuon.md`, mục *Danh sách nông hộ*; chế độ
 * hồ sơ của tôi ở `Screens/51-nong-nghiep-ho-so-nong-ho-cua-toi.md`. Tài khoản liên kết nông hộ vào tuyến danh sách thì
 * CHUYỂN HƯỚNG (`replaceUrl`, nút Back không quay lại) sang chi tiết của hộ mình: danh sách một dòng không có ích gì; lúc
 * chờ vùng nội dung giữ chỗ bằng `Skeleton`, không nháy danh sách rồi mới nhảy. Phạm vi nông hộ của phiên đã nạp ở bộ phân
 * giải của tuyến gốc (`householdScopeResolver`) nên quyết định chuyển hướng là đồng bộ. Người không liên kết thấy lưới.
 */
@Component({
  selector: 'app-household-list-page',
  imports: [TranslatePipe, CorePageHeader, CoreSkeleton, HouseholdListComponent],
  hostDirectives: [CoreFill],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './household-list.page.html',
  styleUrl: './household-list.page.scss',
})
export class HouseholdListPage {
  private readonly router = inject(Router);
  private readonly scope = inject(HouseholdScopeStore);

  /** Phiên liên kết nông hộ: hộ của mình, hay `null` khi không giới hạn (hoặc chưa biết). */
  private readonly mine = computed(() => this.scope.scope()?.householdId ?? null);
  protected readonly redirecting = computed(() => this.mine() !== null);

  constructor() {
    const id = this.mine();
    if (id !== null) {
      void this.router.navigate([ROUTE, id], { replaceUrl: true });
    }
  }
}
