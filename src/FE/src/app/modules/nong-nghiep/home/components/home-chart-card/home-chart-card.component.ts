import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

import { CoreCard, type CoreCardState } from '../../../../../shared/components/card/public-api';
import { CoreChart } from '../../../../../shared/components/chart/public-api';
import type { HomeChartBlock } from '../../models/home-chart.model';

/**
 * Một khối biểu đồ của dashboard (Screens/79): `core-card` có `title` chứa `core-chart`. Rỗng → `state="empty"` kèm câu "chưa
 * có dữ liệu" (không vẽ biểu đồ rỗng không giải thích). Hiệu ứng vẽ do `core-chart` quyết, đã theo `prefers-reduced-motion`.
 * Dumb: nhận khối đã dựng.
 */
@Component({
  selector: 'app-home-chart-card',
  imports: [CoreCard, CoreChart],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './home-chart-card.component.html',
})
export class HomeChartCardComponent {
  readonly block = input.required<HomeChartBlock>();

  protected readonly state = computed<CoreCardState>(() =>
    this.block().empty ? 'empty' : 'ready',
  );
}
