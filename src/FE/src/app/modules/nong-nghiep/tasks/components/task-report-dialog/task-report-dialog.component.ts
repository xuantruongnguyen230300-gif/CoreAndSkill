import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  input,
  viewChild,
} from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';

import { CoreAlert, CoreLiveRegion } from '../../../../../shared/components/alert/public-api';
import { CoreButton } from '../../../../../shared/components/button/public-api';
import { CoreDatePicker } from '../../../../../shared/components/date-picker/public-api';
import { CoreDialogConfirm } from '../../../../../shared/components/dialog-host/dialog-confirm.component';
import { CoreDialogHost } from '../../../../../shared/components/dialog-host/dialog.component';
import { CoreFormField, CoreInput } from '../../../../../shared/components/form-field/public-api';
import { CoreGrid, CoreSpan } from '../../../../../shared/components/layout/public-api';
import { focusOSaiKhiGuiSai } from '../../../../../shared/forms/focus-o-sai-dau-tien';
import { TASK_REPORT_FIELD_ID, type TaskReportStore } from '../../state/task-report.store';

/**
 * Hộp Báo hoàn thành (spec màn 57, mục *Hộp Báo hoàn thành*): `Dialog` `md`, thân là `<form>` — ngày thực hiện (không sau hôm
 * nay) và ghi chú; dòng "Báo thay nông hộ …" khi người của nhóm báo thay. Dumb: đọc `TaskReportStore` qua `input()`.
 */
@Component({
  selector: 'app-task-report-dialog',
  imports: [
    ReactiveFormsModule,
    TranslatePipe,
    CoreAlert,
    CoreButton,
    CoreDatePicker,
    CoreDialogConfirm,
    CoreDialogHost,
    CoreFormField,
    CoreGrid,
    CoreInput,
    CoreLiveRegion,
    CoreSpan,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './task-report-dialog.component.html',
  styleUrl: './task-report-dialog.component.scss',
})
export class TaskReportDialogComponent {
  readonly store = input.required<TaskReportStore>();
  protected readonly ids = TASK_REPORT_FIELD_ID;
  private readonly formEl = viewChild<ElementRef<HTMLFormElement>>('formEl');

  constructor() {
    focusOSaiKhiGuiSai(
      computed(() => this.store().failedSubmits()),
      () => this.formEl()?.nativeElement,
    );
  }
}
