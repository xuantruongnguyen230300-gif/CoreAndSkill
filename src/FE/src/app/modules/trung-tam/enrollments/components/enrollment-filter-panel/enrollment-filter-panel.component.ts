import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import { CoreButton } from '../../../../../shared/components/button/public-api';
import { CoreCombobox } from '../../../../../shared/components/combobox/public-api';
import { CoreFormField } from '../../../../../shared/components/form-field/public-api';
import { CoreIcon } from '../../../../../shared/components/icon/public-api';
import type { EnrollmentOption } from '../../models/enrollment-form.model';

/**
 * Hai trường của panel lọc ghi danh (Screens/41, màn Ghi danh): "Lớp" — lọc tại chỗ trên danh mục lớp đã nạp —, và
 * "Học sinh" — tìm trên máy chủ theo chữ gõ, không giới hạn trạng thái học sinh. Mỗi trường là `FormField` có nhãn
 * thật, xoá được. Thân của `core-filter` do trang đặt — chân panel (Xoá hết, Huỷ, Áp dụng) là của `Filter`. Dumb: nhận
 * bản nháp và lựa chọn, phát từng lần chọn.
 */
@Component({
  selector: 'app-enrollment-filter-panel',
  imports: [TranslatePipe, CoreButton, CoreCombobox, CoreFormField, CoreIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './enrollment-filter-panel.component.html',
  styleUrl: './enrollment-filter-panel.component.scss',
})
export class EnrollmentFilterPanelComponent {
  /** Mã lớp đang chọn ở bản nháp; `''` là không lọc. */
  readonly classId = input.required<string>();
  readonly classOptions = input.required<readonly EnrollmentOption[]>();
  readonly classesLoading = input.required<boolean>();
  /** Mã học sinh đang chọn ở bản nháp; `''` là không lọc. */
  readonly studentId = input.required<string>();
  readonly studentOptions = input.required<readonly EnrollmentOption[]>();
  readonly studentLoading = input.required<boolean>();
  /** Câu lỗi của lần tìm học sinh gần nhất, `null` khi tìm được. */
  readonly studentError = input.required<string | null>();
  /** Thiếu khoá đọc danh sách học sinh thì không vẽ ô "Học sinh". */
  readonly canSearchStudents = input.required<boolean>();

  readonly classChange = output<string | null>();
  readonly studentChange = output<string | null>();
  /** Chữ gõ ở ô học sinh, sau khi ngừng gõ. */
  readonly studentQuery = output<string>();
  readonly studentRetry = output<void>();
}
