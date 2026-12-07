import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';

import {
  CoreDescription,
  CoreDescriptions,
} from '../../../../../shared/components/descriptions/public-api';
import type { ProcessTaskDialogStore } from '../../state/process-task-dialog.store';

/**
 * Nội dung hộp công việc mẫu ở chế độ XEM (trang chi tiết quy trình): `Descriptions` và bảng nguyên vật liệu chỉ đọc
 * (spec màn 53, mục *Hộp công việc mẫu*). Component dumb: đọc giá trị đã điền của `ProcessTaskDialogStore`.
 */
@Component({
  selector: 'app-process-task-view',
  imports: [TranslatePipe, CoreDescription, CoreDescriptions],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './process-task-view.component.html',
  styleUrl: './process-task-view.component.scss',
})
export class ProcessTaskViewComponent {
  readonly store = input.required<ProcessTaskDialogStore>();
  private readonly translate = inject(TranslateService);

  /** Ba cờ đang bật, nối bằng dấu phẩy ("—" khi không cờ nào). */
  protected viewFlags(): string {
    const v = this.store().form.getRawValue();
    const label = (f: string): string =>
      this.translate.instant(`nongNghiep.productionProcesses.task.field.${f}`) as string;
    const on = [
      v.isRequired ? label('required') : null,
      v.needsTechnicalCheck ? label('techCheck') : null,
      v.needsApproval ? label('needApproval') : null,
    ].filter((x): x is string => x !== null);
    return on.length > 0 ? on.join(', ') : '—';
  }
}
