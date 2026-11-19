import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import {
  CoreCheckbox,
  CoreCheckboxGroup,
} from '../../../../../shared/components/checkbox/public-api';
import {
  CoreCombobox,
  type CoreComboboxOption,
} from '../../../../../shared/components/combobox/public-api';
import { CoreFormField } from '../../../../../shared/components/form-field/public-api';
import { CoreStack } from '../../../../../shared/components/layout/public-api';
import { CoreRadio, CoreRadioGroup } from '../../../../../shared/components/radio-group/public-api';
import {
  GENDER_LABEL_KEY,
  STATUS_LABEL_KEY,
  STUDENT_CLASSES,
  STUDENT_GRADES,
  STUDENT_STATUSES,
} from '../../models/student.model';

/** Giá trị đang sửa của bốn tiêu chí — cùng hình `StudentFilters` của store, nhận qua `input()` (F33). */
export interface StudentFilterDraft {
  readonly className: readonly string[];
  readonly grade: readonly string[];
  readonly status: readonly string[];
  readonly gender: string;
}

/**
 * Bốn trường của panel lọc học sinh (spec màn M-01, *Sơ đồ bố cục*; BR-17): Lớp — `Combobox` chọn nhiều, tìm cục bộ;
 * Khối, Trạng thái — nhóm ô tick; Giới tính — `RadioGroup` có "Tất cả". Mỗi trường có nhãn thật nhìn thấy. Thân của
 * `core-filter` do trang đặt — chân panel (Xoá hết, Huỷ, Áp dụng) là của `Filter`. Dumb: phát thay đổi của bản nháp.
 */
@Component({
  selector: 'app-student-filter-panel',
  imports: [
    TranslatePipe,
    CoreCheckbox,
    CoreCheckboxGroup,
    CoreCombobox,
    CoreFormField,
    CoreRadio,
    CoreRadioGroup,
    CoreStack,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './student-filter-panel.component.html',
})
export class StudentFilterPanelComponent {
  readonly draft = input.required<StudentFilterDraft>();
  /** Tiền tố `id` của các ô — duy nhất trong trang. */
  readonly idPrefix = input.required<string>();

  readonly classesChange = output<readonly string[]>();
  readonly gradeToggle = output<{ readonly value: string; readonly on: boolean }>();
  readonly statusToggle = output<{ readonly value: string; readonly on: boolean }>();
  readonly genderChange = output<string>();

  /** `values` của ô chọn nhiều nhận mảng thay được — một bản sao mỗi lần bản nháp đổi, không mỗi nhịp vẽ. */
  protected readonly classValues = computed(() => [...this.draft().className]);
  protected readonly classOptions: readonly CoreComboboxOption[] = STUDENT_CLASSES.map((c) => ({
    key: c.name,
    label: c.name,
  }));
  protected readonly grades = STUDENT_GRADES.map(String);
  protected readonly statuses = STUDENT_STATUSES.map((s) => ({
    value: s,
    labelKey: STATUS_LABEL_KEY[s],
  }));
  protected readonly genders = [
    { value: '', labelKey: 'sampleCatalog.students.filter.all' },
    { value: 'male', labelKey: GENDER_LABEL_KEY.male },
    { value: 'female', labelKey: GENDER_LABEL_KEY.female },
  ] as const;
}
