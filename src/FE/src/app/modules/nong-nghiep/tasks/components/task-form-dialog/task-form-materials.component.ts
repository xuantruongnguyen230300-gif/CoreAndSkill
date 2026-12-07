import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';

import { CoreCombobox } from '../../../../../shared/components/combobox/public-api';
import { CoreFormField, CoreInput } from '../../../../../shared/components/form-field/public-api';
import {
  CoreGrid,
  CoreSpan,
  type CoreResponsiveSpan,
} from '../../../../../shared/components/layout/public-api';
import { RepeatRowsComponent } from '../../../shared/components/repeat-rows/repeat-rows.component';
import type { TaskFormStore } from '../../state/task-form.store';

/**
 * Tab *Danh sách nguyên vật liệu* của hộp công việc phát sinh (spec màn 57): khối dòng lặp K5 — mỗi dòng Nguyên vật liệu, Định
 * mức (trên đơn vị cơ sở), Đơn vị tính chỉ đọc, Đơn vị cơ sở chỉ đọc; 0 dòng "Chưa có dòng nào." (không bắt buộc, `CV-AC-04.8`).
 * Dumb: đọc `TaskFormStore` qua `input()`; `unit` là đơn vị cơ sở đã dịch.
 */
@Component({
  selector: 'app-task-form-materials',
  imports: [
    ReactiveFormsModule,
    TranslatePipe,
    RepeatRowsComponent,
    CoreCombobox,
    CoreFormField,
    CoreGrid,
    CoreInput,
    CoreSpan,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './task-form-materials.component.html',
})
export class TaskFormMaterialsComponent {
  readonly store = input.required<TaskFormStore>();
  readonly unit = input('');
  readonly half = input<CoreResponsiveSpan>({ base: 'full', sm: 6 });
}
