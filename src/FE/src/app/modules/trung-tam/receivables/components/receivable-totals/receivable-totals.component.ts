import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import { CoreButton } from '../../../../../shared/components/button/public-api';
import {
  CoreCard,
  CoreStat,
  type CoreCardState,
} from '../../../../../shared/components/card/public-api';
import { CoreIcon } from '../../../../../shared/components/icon/public-api';
import { CoreGrid } from '../../../../../shared/components/layout/public-api';
import { DisplayMoneyPipe } from '../../../../../shared/pipes/format/format-label-pipes';
import type { ReceivableTotals } from '../../models/receivable.model';

/**
 * Dải tổng của màn Học phí (Screens/42, mục *Dải tổng*): ba `core-stat` trong một `core-card` không đầu, `role="group"`
 * có tên nêu phạm vi "theo bộ lọc". Ba số là tổng của TOÀN BỘ khoản khớp bộ lọc, mọi trang, do máy chủ tính (HP-AC-04.5);
 * ô "Còn nợ" mang tông `danger` vì chỉ số ấy là việc cần xử lý. Lần đầu chưa có số thì `Card` ở `state="loading"`; các lần
 * sau trang giữ số cũ tới khi số mới về. Không `aria-live`: vùng báo kết quả của lưới đã đọc việc đổi kết quả. Dumb: nhận
 * giá trị và phát `retry`.
 */
@Component({
  selector: 'app-receivable-totals',
  imports: [TranslatePipe, DisplayMoneyPipe, CoreButton, CoreCard, CoreGrid, CoreIcon, CoreStat],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './receivable-totals.component.html',
})
export class ReceivableTotalsComponent {
  readonly totals = input.required<ReceivableTotals | null>();
  /** `loading` (lần đầu), `ready` hay `error`. */
  readonly view = input.required<'loading' | 'ready' | 'error'>();

  readonly retry = output<void>();

  protected readonly state = computed<CoreCardState>(() => this.view());
}
