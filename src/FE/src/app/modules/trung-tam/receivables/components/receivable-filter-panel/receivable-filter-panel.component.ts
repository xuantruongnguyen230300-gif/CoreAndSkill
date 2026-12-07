import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';

import { CoreButton } from '../../../../../shared/components/button/public-api';
import {
  CoreCheckbox,
  CoreCheckboxGroup,
} from '../../../../../shared/components/checkbox/public-api';
import { CoreCombobox } from '../../../../../shared/components/combobox/public-api';
import { CoreFormField, CoreInput } from '../../../../../shared/components/form-field/public-api';
import { CoreIcon } from '../../../../../shared/components/icon/public-api';
import type { MonthOption, ReceivableOption } from '../../models/receivable-form.model';
import { RECEIVABLE_STATUSES, STATUS_LABEL_KEY } from '../../models/receivable.model';

/**
 * Bốn trường của panel lọc khoản phải thu (Screens/42, màn Học phí): "Tháng" — `select` với "Tất cả tháng" và dải tháng,
 * tháng kế tiếp ở đầu —, "Lớp" — lọc tại chỗ trên danh mục lớp đã nạp —, "Học sinh" — tìm trên máy chủ, mọi trạng thái
 * học sinh — và "Trạng thái" — nhóm ô tick ba giá trị, trong cùng tiêu chí là HOẶC. Mỗi trường là `FormField` có nhãn thật.
 * Thân của `core-filter` do trang đặt — chân panel (Xoá hết, Huỷ, Áp dụng) là của `Filter`. Dumb: nhận bản nháp và lựa
 * chọn, phát từng lần chọn.
 */
@Component({
  selector: 'app-receivable-filter-panel',
  imports: [
    FormsModule,
    TranslatePipe,
    CoreButton,
    CoreCheckbox,
    CoreCheckboxGroup,
    CoreCombobox,
    CoreFormField,
    CoreIcon,
    CoreInput,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './receivable-filter-panel.component.html',
  styleUrl: './receivable-filter-panel.component.scss',
})
export class ReceivableFilterPanelComponent {
  /** Ngày đầu tháng đang chọn ở bản nháp; `''` là mọi tháng. */
  readonly month = input.required<string>();
  readonly months = input.required<readonly MonthOption[]>();
  /** Mã lớp đang chọn ở bản nháp; `''` là không lọc. */
  readonly classId = input.required<string>();
  readonly classOptions = input.required<readonly ReceivableOption[]>();
  readonly classesLoading = input.required<boolean>();
  /** Mã học sinh đang chọn ở bản nháp; `''` là không lọc. */
  readonly studentId = input.required<string>();
  readonly studentOptions = input.required<readonly ReceivableOption[]>();
  readonly studentLoading = input.required<boolean>();
  /** Câu lỗi của lần tìm học sinh gần nhất, `null` khi tìm được. */
  readonly studentError = input.required<string | null>();
  /** Các trạng thái đang tick ở bản nháp. */
  readonly status = input.required<readonly string[]>();

  readonly monthChange = output<string>();
  readonly classChange = output<string | null>();
  readonly studentChange = output<string | null>();
  /** Chữ gõ ở ô học sinh, sau khi ngừng gõ. */
  readonly studentQuery = output<string>();
  readonly studentRetry = output<void>();
  readonly statusToggle = output<{ readonly value: string; readonly on: boolean }>();

  protected readonly statuses = RECEIVABLE_STATUSES.map((s) => ({
    value: s,
    labelKey: STATUS_LABEL_KEY[s],
  }));
}
