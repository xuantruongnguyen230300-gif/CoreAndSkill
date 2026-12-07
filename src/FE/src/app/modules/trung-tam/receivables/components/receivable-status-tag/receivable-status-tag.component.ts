import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import { CoreTag } from '../../../../../shared/components/tag/public-api';
import {
  STATUS_LABEL_KEY,
  STATUS_TONE,
  type ReceivableStatus,
} from '../../models/receivable.model';

/**
 * Nhãn trạng thái khoản — `core-tag` với tông theo bảng của spec màn Học phí (Chưa đóng `warning`, Đóng một phần `info`,
 * Đã đóng đủ `success`); một trạng thái một tông, cùng tông ở danh sách, bộ lọc và trang chi tiết. Chữ luôn đi cùng tông,
 * không chỉ bằng màu.
 */
@Component({
  selector: 'app-receivable-status-tag',
  imports: [TranslatePipe, CoreTag],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<core-tag [tone]="tone()">{{ labelKey() | translate }}</core-tag>`,
})
export class ReceivableStatusTagComponent {
  readonly status = input.required<ReceivableStatus>();

  protected readonly tone = computed(() => STATUS_TONE[this.status()]);
  protected readonly labelKey = computed(() => STATUS_LABEL_KEY[this.status()]);
}
