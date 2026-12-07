import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import {
  CoreDescription,
  CoreDescriptions,
} from '../../../../../shared/components/descriptions/public-api';
import { DisplayDatePipe } from '../../../../../shared/pipes/format/format-pipes';
import type { Subject } from '../../models/subject.model';

/**
 * Thân hộp chi tiết môn học (Screens/40, K9 và màn Môn học): `Descriptions` một cột — Tên môn — rồi nhóm "Thông tin hệ
 * thống". Chưa có ô Màu (màu hoãn, *Cần chốt chung* 8). Component dumb.
 */
@Component({
  selector: 'app-subject-detail',
  imports: [TranslatePipe, CoreDescription, CoreDescriptions, DisplayDatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './subject-detail.component.html',
  styleUrl: './subject-detail.component.scss',
})
export class SubjectDetailComponent {
  readonly subject = input.required<Subject | null>();
}
