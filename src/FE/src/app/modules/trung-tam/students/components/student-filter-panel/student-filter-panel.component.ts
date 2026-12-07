import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import {
  CoreCheckbox,
  CoreCheckboxGroup,
} from '../../../../../shared/components/checkbox/public-api';
import { STATUS_LABEL_KEY, STUDENT_STATUSES } from '../../models/student.model';

/**
 * Một trường của panel lọc học sinh (Screens/40, màn Học sinh): "Trạng thái" — nhóm ô tick ba giá trị, chọn nhiều, trong
 * cùng tiêu chí là HOẶC (HS-AC-01.5). Thân của `core-filter` do trang đặt — chân panel (Xoá hết, Huỷ, Áp dụng) là của
 * `Filter`. Dumb: nhận bản nháp, phát từng lần bật tắt.
 */
@Component({
  selector: 'app-student-filter-panel',
  imports: [TranslatePipe, CoreCheckbox, CoreCheckboxGroup],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './student-filter-panel.component.html',
})
export class StudentFilterPanelComponent {
  /** Các trạng thái đang tick ở bản nháp. */
  readonly status = input.required<readonly string[]>();

  readonly statusToggle = output<{ readonly value: string; readonly on: boolean }>();

  protected readonly statuses = STUDENT_STATUSES.map((s) => ({
    value: s,
    labelKey: STATUS_LABEL_KEY[s],
  }));
}
