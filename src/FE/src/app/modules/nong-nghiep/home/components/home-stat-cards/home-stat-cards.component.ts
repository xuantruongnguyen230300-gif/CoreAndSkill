import { ChangeDetectionStrategy, Component, input } from '@angular/core';

import { CoreCard, CoreStat } from '../../../../../shared/components/card/public-api';
import {
  CoreGrid,
  CoreSpan,
  type CoreResponsiveSpan,
} from '../../../../../shared/components/layout/public-api';
import type { HomeStatItem } from '../../state/home-stats';

/**
 * Dải thẻ số của trang chủ (Screens/79): mỗi thẻ là `core-card` có `title` (nhãn chỉ số) chứa một `core-stat` ở khe
 * `[coreCardKpi]`; có đích thì cả thẻ là một liên kết (`clickable` — thẻ không chứa phần tử tương tác nào khác). Thẻ thiếu quyền
 * Xem nguồn đã bị bỏ khỏi `items` (không vẽ, lưới xếp lại). Số đã định dạng ở `state/home-stats.ts`; dumb, không tự tính.
 * Chỉ vẽ khi đã có số: trạng thái chờ và lỗi là của trang (một lời đọc cho cả trang).
 */
@Component({
  selector: 'app-home-stat-cards',
  imports: [CoreCard, CoreGrid, CoreSpan, CoreStat],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './home-stat-cards.component.html',
})
export class HomeStatCardsComponent {
  readonly items = input.required<readonly HomeStatItem[]>();
  /** Bề rộng một thẻ theo bề rộng của chính lưới: dashboard 3 cột, trang Nông hộ 4 cột từ `lg`. */
  readonly span = input<CoreResponsiveSpan>({ base: 12, sm: 6, lg: 4 });
}
