import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  inject,
  input,
  viewChild,
} from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';

import { CoreAlert, CoreLiveRegion } from '../../../../../shared/components/alert/public-api';
import { CoreButton } from '../../../../../shared/components/button/public-api';
import {
  CoreCheckbox,
  CoreCheckboxGroup,
} from '../../../../../shared/components/checkbox/public-api';
import { CoreCombobox } from '../../../../../shared/components/combobox/public-api';
import { CoreDatePicker } from '../../../../../shared/components/date-picker/public-api';
import { CoreDialogConfirm } from '../../../../../shared/components/dialog-host/dialog-confirm.component';
import { CoreDialogHost } from '../../../../../shared/components/dialog-host/dialog.component';
import { CoreFormField, CoreInput } from '../../../../../shared/components/form-field/public-api';
import {
  CoreGrid,
  CoreSpan,
  type CoreResponsiveSpan,
} from '../../../../../shared/components/layout/public-api';
import { CoreTab, CoreTabs } from '../../../../../shared/components/tabs/public-api';
import { focusOSaiKhiGuiSai } from '../../../../../shared/forms/focus-o-sai-dau-tien';
import { unitLabel } from '../../../shared/state/summary-text';
import { TASK_MAX } from '../../models/task.model';
import { TaskFormHouseholdsComponent } from './task-form-households.component';
import { TaskFormMaterialsComponent } from './task-form-materials.component';
import { TASK_FIELD_ID, type TaskFormStore } from '../../state/task-form.store';

/**
 * Hộp Thêm / Sửa công việc phát sinh (spec màn 57): `Dialog` `lg` bọc `<form>`, `Tabs` ba tab — Thông tin công việc, Danh sách
 * nguyên vật liệu, Danh sách nông hộ (`ValueHelp` nhiều giá trị, tìm cục bộ, nguồn là vườn của mùa vụ đã chọn). Tab có lỗi mang
 * số lỗi ở `count`. Dumb: đọc `TaskFormStore` qua `input()`; không gọi máy chủ.
 */
@Component({
  selector: 'app-task-form-dialog',
  imports: [
    ReactiveFormsModule,
    TranslatePipe,
    CoreAlert,
    CoreButton,
    CoreCheckbox,
    CoreCheckboxGroup,
    CoreCombobox,
    CoreDatePicker,
    CoreDialogConfirm,
    CoreDialogHost,
    CoreFormField,
    CoreGrid,
    CoreInput,
    CoreLiveRegion,
    CoreSpan,
    CoreTab,
    CoreTabs,
    TaskFormHouseholdsComponent,
    TaskFormMaterialsComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './task-form-dialog.component.html',
  styleUrl: './task-form-dialog.component.scss',
})
export class TaskFormDialogComponent {
  readonly store = input.required<TaskFormStore>();
  private readonly translate = inject(TranslateService);
  protected readonly ids = TASK_FIELD_ID;
  protected readonly max = TASK_MAX;
  /** Hai cột theo bề rộng vùng chứa của chính lưới, một cột khi hẹp (Layout.md). */
  protected readonly half: CoreResponsiveSpan = { base: 'full', sm: 6 };
  private readonly formEl = viewChild<ElementRef<HTMLFormElement>>('formEl');

  protected readonly count = (n: number): number | undefined => (n > 0 ? n : undefined);

  /** Đơn vị cơ sở đã dịch ("" khi chưa chọn mùa vụ). */
  protected readonly unit = computed(() => {
    const code = this.store().baseUnit();
    return code === '' ? '' : unitLabel(this.translate, code);
  });

  protected readonly reasons = computed(() =>
    this.store().reasonOptions.map(([wire, key]) => ({
      wire,
      label: this.translate.instant(`nongNghiep.tasks.reason.${key}`) as string,
    })),
  );

  constructor() {
    // Bấm [Lưu] có lỗi: store mở tab có lỗi đầu, rồi focus về ô lỗi đầu tiên đã vẽ.
    focusOSaiKhiGuiSai(
      computed(() => this.store().failedSubmits()),
      () => this.formEl()?.nativeElement,
    );
  }
}
