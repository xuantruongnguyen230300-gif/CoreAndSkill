import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  input,
  viewChild,
} from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { inject } from '@angular/core';

import { CoreButton } from '../../../../../shared/components/button/public-api';
import {
  CoreCheckbox,
  CoreCheckboxGroup,
} from '../../../../../shared/components/checkbox/public-api';
import { CoreCombobox } from '../../../../../shared/components/combobox/public-api';
import { CoreDialogConfirm } from '../../../../../shared/components/dialog-host/dialog-confirm.component';
import { CoreDialogHost } from '../../../../../shared/components/dialog-host/dialog.component';
import { CoreFormField, CoreInput } from '../../../../../shared/components/form-field/public-api';
import { CoreGrid, CoreSpan } from '../../../../../shared/components/layout/public-api';
import { CoreTab, CoreTabs } from '../../../../../shared/components/tabs/public-api';
import { focusOSaiKhiGuiSai } from '../../../../../shared/forms/focus-o-sai-dau-tien';
import { RepeatRowsComponent } from '../../../shared/components/repeat-rows/repeat-rows.component';
import { PROCESS_MAX } from '../../models/production-process.model';
import { ProcessTaskDialogStore } from '../../state/process-task-dialog.store';
import { ProcessTaskViewComponent } from '../process-task-view/process-task-view.component';

/**
 * Hộp công việc mẫu — `Design/Screens/53-nong-nghiep-quy-trinh-san-xuat.md`, mục *Hộp công việc mẫu*: `Dialog` `lg` với hai tab
 * (Thông tin công việc, Danh sách nguyên vật liệu); chế độ xem (từ trang chi tiết, xem trước thư viện) là `Descriptions` và bảng
 * chỉ đọc, chân chỉ [Đóng]. Component dumb: đọc `ProcessTaskDialogStore` do trang cấp ở `providers`; [Xong] không gọi máy chủ.
 */
@Component({
  selector: 'app-process-task-dialog',
  imports: [
    ReactiveFormsModule,
    TranslatePipe,
    CoreButton,
    CoreCheckbox,
    CoreCheckboxGroup,
    CoreCombobox,
    CoreDialogConfirm,
    CoreDialogHost,
    CoreFormField,
    CoreGrid,
    CoreInput,
    CoreSpan,
    CoreTab,
    CoreTabs,
    RepeatRowsComponent,
    ProcessTaskViewComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './process-task-dialog.component.html',
  styleUrl: './process-task-dialog.component.scss',
})
export class ProcessTaskDialogComponent {
  readonly store = input.required<ProcessTaskDialogStore>();
  private readonly translate = inject(TranslateService);
  protected readonly max = PROCESS_MAX;
  private readonly formEl = viewChild<ElementRef<HTMLFormElement>>('formEl');

  protected readonly title = computed(() => {
    const s = this.store();
    const key = s.isView()
      ? 'nongNghiep.productionProcesses.task.titleView'
      : s.isEdit()
        ? 'nongNghiep.productionProcesses.task.titleEdit'
        : 'nongNghiep.productionProcesses.task.titleCreate';
    return this.translate.instant(key, { number: s.number() }) as string;
  });

  protected readonly count = (n: number): number | undefined => (n > 0 ? n : undefined);

  constructor() {
    // Bấm [Xong] không hợp lệ: không đóng, focus về ô sai đầu tiên.
    focusOSaiKhiGuiSai(
      computed(() => this.store().failedSubmits()),
      () => this.formEl()?.nativeElement,
    );
  }
}
