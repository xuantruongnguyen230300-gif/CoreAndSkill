import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import { CoreButton } from '../../../../shared/components/button/public-api';
import { CoreCard } from '../../../../shared/components/card/public-api';
import { CoreStat } from '../../../../shared/components/card/public-api';
import { CoreTag } from '../../../../shared/components/tag/public-api';
import { TrungBayHangComponent } from '../trung-bay-hang/trung-bay-hang.component';
import { TrungBayMauComponent } from '../trung-bay-mau/trung-bay-mau.component';
import { TrungBayMucComponent } from '../trung-bay-muc/trung-bay-muc.component';

/** Một chỉ số mẫu: tổ hợp `trend` × `deltaTone` — "tăng" không phải lúc nào cũng tốt. */
interface StatMau {
  readonly nhan: string;
  readonly nhanChu: string;
  readonly giaTri: string;
  readonly delta: string;
  readonly trend: 'up' | 'down' | 'flat';
  readonly tone: 'positive' | 'negative' | 'neutral';
}

/**
 * Design/Components/Card.md — `core-card` và `core-stat`. Hover và focus-visible chỉ có ở thẻ `clickable`:
 * rê chuột hay Tab vào thẻ để xem, trang không giả lập. Thẻ có `link` dẫn về chính trang này.
 */
@Component({
  selector: 'app-mau-card',
  imports: [
    TranslatePipe,
    CoreButton,
    CoreCard,
    CoreStat,
    CoreTag,
    TrungBayHangComponent,
    TrungBayMauComponent,
    TrungBayMucComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './mau-card.component.html',
  styleUrl: './mau-card.component.scss',
})
export class MauCardComponent {
  protected readonly vungDem = ['md', 'lg', 'none'] as const;

  protected readonly stat: readonly StatMau[] = [
    {
      nhan: 'up · neutral',
      nhanChu: 'Tổng nhân viên',
      giaTri: '1.284',
      delta: '+3,2%',
      trend: 'up',
      tone: 'neutral',
    },
    {
      nhan: 'up · negative',
      nhanChu: 'Tỉ lệ nghỉ việc',
      giaTri: '4,8%',
      delta: '+0,6%',
      trend: 'up',
      tone: 'negative',
    },
    {
      nhan: 'down · positive',
      nhanChu: 'Ngày nghỉ không phép',
      giaTri: '37',
      delta: '-12',
      trend: 'down',
      tone: 'positive',
    },
    {
      nhan: 'flat · neutral',
      nhanChu: 'Số phòng ban',
      giaTri: '14',
      delta: '0',
      trend: 'flat',
      tone: 'neutral',
    },
  ];
  /** Tông ô biểu tượng `iconTone` (Card.md bảng *Tông ô biểu tượng*, ADR-0165); `brand` là mặc định. */
  protected readonly tongIcon = [
    'brand',
    'accent',
    'cat-1',
    'cat-2',
    'cat-3',
    'cat-4',
    'cat-5',
    'cat-6',
    'danger',
  ] as const;
}
