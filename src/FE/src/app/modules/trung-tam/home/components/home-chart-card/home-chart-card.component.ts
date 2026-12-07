import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import { CoreButton } from '../../../../../shared/components/button/public-api';
import { CoreCard, type CoreCardState } from '../../../../../shared/components/card/public-api';
import { CoreChart } from '../../../../../shared/components/chart/public-api';
import { CoreIcon } from '../../../../../shared/components/icon/public-api';
import type { HomeChartBlock } from '../../models/home-chart.model';
import type { HomeBlockView } from '../../models/home.model';
import { HomeSubjectLegendComponent } from '../home-subject-legend/home-subject-legend.component';

/**
 * Một khối biểu đồ của trang chủ doanh thu (Screens/43): `core-card` có `title` chứa `core-chart`. Đầu thẻ (tiêu đề, phụ
 * đề) hiện ngay cả khi chưa có số. Mỗi khối có trạng thái riêng của thẻ: giữ chỗ lần đầu, lỗi kèm "Thử lại", rỗng kèm câu
 * "chưa có dữ liệu" (không biểu đồ rỗng không giải thích). Đổi tháng: giữ biểu đồ cũ, mờ, `aria-busy`, tới khi số mới về.
 * Dumb: nhận khối đã dựng, phát `retry`.
 */
@Component({
  selector: 'app-home-chart-card',
  imports: [TranslatePipe, CoreButton, CoreCard, CoreChart, CoreIcon, HomeSubjectLegendComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './home-chart-card.component.html',
  styleUrl: './home-chart-card.component.scss',
  host: { '[attr.aria-busy]': 'busy() || null', '[attr.data-busy]': 'busy() || null' },
})
export class HomeChartCardComponent {
  readonly title = input.required<string>();
  readonly subtitle = input.required<string>();
  /** `null` khi chưa có số (lần đầu, hay tải hỏng). */
  readonly block = input.required<HomeChartBlock | null>();
  readonly view = input.required<HomeBlockView>();
  /** Đang tải tháng khác trong khi vẫn hiện biểu đồ cũ. */
  readonly busy = input(false);

  readonly retry = output<void>();

  protected readonly state = computed<CoreCardState>(() => {
    const block = this.block();
    if (this.view() === 'error') return 'error';
    if (this.view() === 'loading' || block === null) return 'loading';
    return block.empty ? 'empty' : 'ready';
  });
}
