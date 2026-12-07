import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import {
  CoreDescription,
  CoreDescriptions,
} from '../../../../../shared/components/descriptions/public-api';
import { DisplayDatePipe, DisplayTextPipe } from '../../../../../shared/pipes/format/format-pipes';
import type { Student } from '../../models/student.model';
import { StudentStatusTagComponent } from '../student-status-tag/student-status-tag.component';

/**
 * Thân hộp chi tiết học sinh (Screens/40, K9 và màn Học sinh): `Descriptions` hai cột, thứ tự và nhãn của hộp Sửa, rồi
 * nhóm "Thông tin hệ thống" chỉ có Ngày tạo. Chỉ đọc; giá trị trống là "—" (`coreText`, `coreDate`). Component dumb.
 */
@Component({
  selector: 'app-student-detail',
  imports: [
    TranslatePipe,
    CoreDescription,
    CoreDescriptions,
    DisplayDatePipe,
    DisplayTextPipe,
    StudentStatusTagComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './student-detail.component.html',
  styleUrl: './student-detail.component.scss',
})
export class StudentDetailComponent {
  readonly student = input.required<Student | null>();
}
