import { ChangeDetectionStrategy, Component } from '@angular/core';

import { CoreTimelineItem } from '../../../../shared/components/timeline/public-api';
import { CoreTimeline } from '../../../../shared/components/timeline/public-api';
import { TrungBayHangComponent } from '../trung-bay-hang/trung-bay-hang.component';
import { TrungBayMauComponent } from '../trung-bay-mau/trung-bay-mau.component';
import { TrungBayMucComponent } from '../trung-bay-muc/trung-bay-muc.component';

/**
 * Design/Components/Timeline.md — `core-timeline` và `core-timeline-item`. Danh sách chỉ đọc, không tương tác:
 * nhật ký thay đổi (tone `neutral`), luồng duyệt (`success`, `danger`, `brand`, `neutral`) và mốc `skipped`.
 */
@Component({
  selector: 'app-mau-timeline',
  imports: [
    CoreTimeline,
    CoreTimelineItem,
    TrungBayHangComponent,
    TrungBayMauComponent,
    TrungBayMucComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './mau-timeline.component.html',
})
export class MauTimelineComponent {}
