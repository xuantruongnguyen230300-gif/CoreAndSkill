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
import {
  CoreDescription,
  CoreDescriptions,
} from '../../../../../shared/components/descriptions/public-api';
import { CoreDialogConfirm } from '../../../../../shared/components/dialog-host/dialog-confirm.component';
import { CoreDialogHost } from '../../../../../shared/components/dialog-host/dialog.component';
import { CoreFormField } from '../../../../../shared/components/form-field/public-api';
import { CoreGrid } from '../../../../../shared/components/layout/public-api';
import { focusOSaiKhiGuiSai } from '../../../../../shared/forms/focus-o-sai-dau-tien';
import { TASK_DATES_FIELD_ID, type TaskDatesStore } from '../../state/task-dates.store';

/**
 * Hộp sửa ngày dự kiến của việc theo quy trình (spec màn 57, đoạn *Sửa*): `Dialog` `md` — `Descriptions` chỉ đọc (tên công việc,
 * nông hộ, vườn, mùa vụ) rồi hai ô ngày. Dumb: đọc `TaskDatesStore` qua `input()`.
 */
@Component({
  selector: 'app-task-dates-dialog',
  imports: [
    ReactiveFormsModule,
    TranslatePipe,
    CoreAlert,
    CoreButton,
    CoreDatePicker,
    CoreDescription,
    CoreDescriptions,
    CoreDialogConfirm,
    CoreDialogHost,
    CoreFormField,
    CoreGrid,
    CoreLiveRegion,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './task-dates-dialog.component.html',
})
export class TaskDatesDialogComponent {
  readonly store = input.required<TaskDatesStore>();
  /** Tài khoản liên kết nông hộ không thấy mục Nông hộ (đã cố định). */
  readonly scoped = input(false);
  protected readonly ids = TASK_DATES_FIELD_ID;
  private readonly formEl = viewChild<ElementRef<HTMLFormElement>>('formEl');

  constructor() {
    focusOSaiKhiGuiSai(
      computed(() => this.store().failedSubmits()),
      () => this.formEl()?.nativeElement,
    );
  }
}
