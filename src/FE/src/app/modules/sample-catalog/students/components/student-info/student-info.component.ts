import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import {
  CoreDescription,
  CoreDescriptions,
} from '../../../../../shared/components/descriptions/public-api';
import { DisplayDatePipe, DisplayTextPipe } from '../../../../../shared/pipes/format/format-pipes';
import { FIELD_LABEL_KEY } from '../../models/student-fields';
import { COLUMN_LABEL_KEY, GENDER_LABEL_KEY, type Student } from '../../models/student.model';
import { StudentStatusTagComponent } from '../student-status-tag/student-status-tag.component';

/**
 * Tab *Thông tin* của chi tiết học sinh (spec màn M-03): `Descriptions` chỉ đọc, mười ba mục theo thứ tự của spec;
 * giá trị trống hiện "—" bằng `coreText` (AC-11.3); Ghi chú giữ xuống dòng (`multiline`, AC-11.6). Dumb.
 */
@Component({
  selector: 'app-student-info',
  imports: [
    TranslatePipe,
    CoreDescriptions,
    CoreDescription,
    DisplayDatePipe,
    DisplayTextPipe,
    StudentStatusTagComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './student-info.component.html',
})
export class StudentInfoComponent {
  readonly student = input.required<Student>();

  /** Nhãn mục = tiêu đề cột của danh sách; hai mục không có cột lấy nhãn của form (spec màn, *Câu chữ* của M-03). */
  protected readonly label = {
    ...COLUMN_LABEL_KEY,
    consent: FIELD_LABEL_KEY.consent,
    note: FIELD_LABEL_KEY.note,
  };
  protected readonly genderLabel = GENDER_LABEL_KEY;
}
