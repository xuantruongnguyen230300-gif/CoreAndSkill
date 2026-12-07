import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import { CoreTable } from '../../../../../shared/components/table/public-api';
import type { AssessmentGroupScore } from '../../models/control-assessment.model';

/**
 * Bảng *Điểm theo nhóm* của khối Kết quả (spec màn 76): Nhóm · Trọng số · Tỷ lệ đạt; giá trị `null` hiện "—". Dumb: trang
 * quyết có vẽ bảng hay không (chỉ khi bộ tính theo nhóm), component chỉ nhận các dòng.
 */
@Component({
  selector: 'app-assessment-group-scores',
  imports: [TranslatePipe, CoreTable],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './assessment-group-scores.component.html',
})
export class AssessmentGroupScoresComponent {
  readonly scores = input.required<readonly AssessmentGroupScore[]>();
}
