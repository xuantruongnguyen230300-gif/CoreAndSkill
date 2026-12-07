import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';

import { CoreButton } from '../../../../../shared/components/button/public-api';
import { CoreCombobox } from '../../../../../shared/components/combobox/public-api';
import { CoreFormField, CoreInput } from '../../../../../shared/components/form-field/public-api';
import {
  CoreGrid,
  CoreSpan,
  type CoreResponsiveSpan,
} from '../../../../../shared/components/layout/public-api';
import { ADDRESS_DETAIL_MAX } from '../../models/address.model';
import type { AddressFieldState } from '../../state/address-field.state';

/**
 * Khối địa chỉ Tỉnh → Xã (spec màn 49, *Khối địa chỉ Tỉnh → Xã*; ô chọn phụ thuộc theo K7 của màn 44). Hai `Combobox` nối
 * tiếp và một ô chữ trong `core-grid` hai cột (một cột khi hẹp): ô xã khoá cho tới khi chọn tỉnh, kèm hướng dẫn; đổi tỉnh
 * thì xoá xã và đọc lên qua `aria-live`. Component dumb (ADR-0049 điều 4): nhận cả lớp `AddressFieldState` qua `input()`,
 * không inject service. Đặt trong một `core-grid` hay một section của form; tự dựng lưới riêng nên trải `full` ở lưới cha.
 */
@Component({
  selector: 'app-address-field',
  imports: [
    ReactiveFormsModule,
    TranslatePipe,
    CoreButton,
    CoreCombobox,
    CoreFormField,
    CoreGrid,
    CoreInput,
    CoreSpan,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './address-field.component.html',
  styleUrl: './address-field.component.scss',
})
export class AddressFieldComponent {
  readonly state = input.required<AddressFieldState>();
  /** Tiền tố `id` của ô chữ — hai khối trên một trang thì khác nhau. */
  readonly idPrefix = input('address');

  protected readonly max = ADDRESS_DETAIL_MAX;
  /** Hai cột theo bề rộng vùng chứa của chính lưới, một cột khi hẹp (Layout.md). */
  protected readonly half: CoreResponsiveSpan = { base: 'full', sm: 6 };
}
