import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  afterRenderEffect,
  input,
  output,
  viewChild,
} from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import { CoreButton } from '../../../../../shared/components/button/public-api';
import { CoreIcon } from '../../../../../shared/components/icon/public-api';
import { CoreTooltip } from '../../../../../shared/components/tooltip/public-api';

/**
 * Chọn tháng của trang chủ doanh thu (Screens/43, `[corePageActions]`): hai nút `coreIconButton` quanh một nhãn chữ
 * "Tháng MM/yyyy" — lùi, tiến từng tháng (TC-US-02), không ô chọn. Hai nút vô hiệu bằng input `disabled` của `coreIconButton` (nó đặt `aria-disabled`, không
 * thuộc tính `disabled` thật — Cần chốt 8a): nút `disabled` rời thứ tự Tab, nên khi nút đang giữ focus thành không bấm được thì focus chuyển
 * sang nút còn lại. Dumb: nhận `canPrev`, `canNext` và phát `prev`, `next`.
 */
@Component({
  selector: 'app-home-month-picker',
  imports: [TranslatePipe, CoreButton, CoreIcon, CoreTooltip],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './home-month-picker.component.html',
  styleUrl: './home-month-picker.component.scss',
})
export class HomeMonthPickerComponent {
  /** `MM/yyyy` của tháng đang chọn. */
  readonly monthText = input.required<string>();
  readonly canPrev = input.required<boolean>();
  readonly canNext = input.required<boolean>();

  readonly prev = output<void>();
  readonly next = output<void>();

  private readonly prevButton = viewChild.required('prevButton', {
    read: ElementRef<HTMLButtonElement>,
  });
  private readonly nextButton = viewChild.required('nextButton', {
    read: ElementRef<HTMLButtonElement>,
  });

  constructor() {
    // Nút vừa bấm tới biên thì không còn bấm được: giữ focus ở nút còn lại, khỏi rơi ra `body`.
    afterRenderEffect(() => {
      const prev = this.prevButton().nativeElement;
      const next = this.nextButton().nativeElement;
      if (!this.canPrev() && document.activeElement === prev && this.canNext()) next.focus();
      if (!this.canNext() && document.activeElement === next && this.canPrev()) prev.focus();
    });
  }

  protected onPrev(): void {
    if (this.canPrev()) this.prev.emit();
  }

  protected onNext(): void {
    if (this.canNext()) this.next.emit();
  }
}
