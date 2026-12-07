import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import type { HomeLegendSubject } from '../../models/home-chart.model';

/**
 * Chú giải môn của khối *Doanh thu theo lớp* (Screens/43): chấm màu cộng tên môn, mỗi tên một lần. Chú giải của
 * `core-chart` liệt kê chuỗi, không liệt kê môn, nên khối tự vẽ danh sách này; màu là tông `series-<n>` cùng ánh xạ với
 * cột của lớp, và không đứng một mình — mỗi chấm kèm tên bằng chữ (WCAG 1.4.1). Dumb.
 */
@Component({
  selector: 'app-home-subject-legend',
  imports: [TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './home-subject-legend.component.html',
  styleUrl: './home-subject-legend.component.scss',
})
export class HomeSubjectLegendComponent {
  readonly subjects = input.required<readonly HomeLegendSubject[]>();
}
