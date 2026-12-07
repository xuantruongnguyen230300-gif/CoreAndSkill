import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';

import {
  CoreValueHelp,
  type CoreValueHelpColumn,
  type CoreValueHelpTexts,
} from '../../../../../shared/components/value-help/public-api';
import { libraryValueHelpTexts } from '../../../shared/components/library-dialog/library-value-help-texts';
import { addressText } from '../../../shared/models/address.model';
import type { PlotChoice } from '../../../shared/models/plot-choice.model';
import type { TaskFormStore } from '../../state/task-form.store';

/**
 * Tab *Danh sách nông hộ* của hộp công việc phát sinh (spec màn 57, cách C7): `ValueHelp` nhiều giá trị, tìm cục bộ, nguồn là vườn
 * của mùa vụ đã chọn ở tab đầu; phải chọn từ một vườn (`CV-AC-04.7`). Sửa: chỉ đọc, nêu vườn và nông hộ của việc. Dumb: đọc
 * `TaskFormStore` qua `input()`.
 */
@Component({
  selector: 'app-task-form-households',
  imports: [TranslatePipe, CoreValueHelp],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './task-form-households.component.html',
  styleUrl: './task-form-households.component.scss',
})
export class TaskFormHouseholdsComponent {
  readonly store = input.required<TaskFormStore>();
  private readonly translate = inject(TranslateService);

  private t(key: string, params?: object): string {
    return this.translate.instant(`nongNghiep.tasks.form.households.${key}`, params) as string;
  }

  protected readonly columns = computed<readonly CoreValueHelpColumn<PlotChoice>[]>(() => [
    { id: 'plot', header: this.t('column.plot'), value: (p) => p.plotName, rowHeader: true },
    { id: 'household', header: this.t('column.household'), value: (p) => p.householdName },
    { id: 'address', header: this.t('column.address'), value: (p) => addressText(p.address) },
    { id: 'area', header: this.t('column.area'), value: (p) => p.areaHa, numeric: true },
  ]);

  protected readonly valueHelpTexts = computed<Partial<CoreValueHelpTexts>>(() => ({
    ...libraryValueHelpTexts(this.translate),
    search: this.t('search'),
  }));

  protected readonly itemKey = (p: PlotChoice): string => p.plotId;
  protected readonly itemLabel = (p: PlotChoice): string => p.plotName;
}
