import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import { CoreButton } from '../../../../../shared/components/button/public-api';
import {
  CoreCard,
  type CoreCardState,
  CoreStat,
} from '../../../../../shared/components/card/public-api';
import { CoreIcon, type CoreIconName } from '../../../../../shared/components/icon/public-api';
import { CoreGrid } from '../../../../../shared/components/layout/public-api';

/** Một thẻ số của dải tổng: `value` đã định dạng (số do máy chủ tính, FE chỉ hiện). */
export interface SummaryItem {
  readonly key: string;
  readonly label: string;
  readonly value: string;
  readonly unit?: string;
  /** Chữ phụ dưới số — "Nhiều đơn vị tính". */
  readonly caption?: string;
  readonly icon: CoreIconName;
}

/**
 * Dải tổng ở đầu màn danh sách (spec màn 52, C2): một `core-card` `role="group"` chứa lưới `core-stat` tự xếp cột. Đặt NGOÀI,
 * phía trên khối danh sách (ngoại lệ 1 của tệp 52). Component dumb: nhận mục đã định dạng và trạng thái tải; lần đầu `loading`
 * (thanh giữ chỗ), lỗi riêng kèm nút thử lại — nút phát `retry`, nơi dùng tải lại cả danh sách lẫn dải. Không `aria-live`
 * (vùng báo kết quả của lưới đã đọc việc đổi kết quả).
 */
@Component({
  selector: 'app-summary-strip',
  imports: [TranslatePipe, CoreButton, CoreCard, CoreGrid, CoreIcon, CoreStat],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <core-card role="group" [attr.aria-label]="label()" [state]="state()">
      <core-grid columns="auto" minItem="md" gap="md">
        @for (item of items(); track item.key) {
          <core-stat
            [label]="item.label"
            [value]="item.value"
            [unit]="item.unit"
            [caption]="item.caption"
            [icon]="item.icon"
            iconTone="brand"
          />
        }
      </core-grid>
      <button
        coreCardStateAction
        coreButton
        variant="secondary"
        type="button"
        (click)="retry.emit()"
      >
        <core-icon name="refresh" />{{ 'chung.thuLai' | translate }}
      </button>
    </core-card>
  `,
})
export class SummaryStripComponent {
  /** Tên nhóm đã dịch — "Tổng theo bộ lọc đang xem". */
  readonly label = input.required<string>();
  readonly items = input.required<readonly SummaryItem[]>();
  readonly state = input<CoreCardState>('ready');
  readonly retry = output<void>();
}
