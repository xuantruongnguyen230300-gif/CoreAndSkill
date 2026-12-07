import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import {
  CoreDescription,
  CoreDescriptions,
} from '../../../../../shared/components/descriptions/public-api';
import { DisplayDatePipe, DisplayTextPipe } from '../../../../../shared/pipes/format/format-pipes';
import { teacherSubjectsText, type Teacher } from '../../models/teacher.model';
import { TeacherStatusTagComponent } from '../teacher-status-tag/teacher-status-tag.component';

/**
 * Thân hộp chi tiết giáo viên (Screens/40, K9 và màn Giáo viên): `Descriptions` hai cột, thứ tự và nhãn của hộp Sửa, rồi
 * nhóm "Thông tin hệ thống". "Môn dạy" nối tên các môn như cột của lưới, không cắt; tên môn đến cùng bản ghi giáo viên
 * nên không đòi quyền đọc môn học (`GV-AC-02.4`). Component dumb.
 */
@Component({
  selector: 'app-teacher-detail',
  imports: [
    TranslatePipe,
    CoreDescription,
    CoreDescriptions,
    DisplayDatePipe,
    DisplayTextPipe,
    TeacherStatusTagComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './teacher-detail.component.html',
  styleUrl: './teacher-detail.component.scss',
})
export class TeacherDetailComponent {
  readonly teacher = input.required<Teacher | null>();

  protected readonly subjectsText = computed(() => {
    const t = this.teacher();
    return t ? teacherSubjectsText(t) : '';
  });
}
