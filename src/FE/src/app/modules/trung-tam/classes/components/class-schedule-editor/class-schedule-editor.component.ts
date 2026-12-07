import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Injector,
  afterNextRender,
  inject,
  input,
  output,
} from '@angular/core';
import { FormArray, ReactiveFormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';

import { CoreButton } from '../../../../../shared/components/button/public-api';
import { CoreFormField, CoreInput } from '../../../../../shared/components/form-field/public-api';
import { CoreIcon } from '../../../../../shared/components/icon/public-api';
import {
  CoreGrid,
  CoreSpan,
  type CoreResponsiveSpan,
} from '../../../../../shared/components/layout/public-api';
import {
  CLASS_SCHEDULE_ID_PREFIX,
  type ScheduleRowErrors,
  type ScheduleRowForm,
} from '../../models/class-form.model';
import { CLASS_DAYS } from '../../models/class.model';

/**
 * Danh sách dòng lịch của form lớp (Screens/41, phần *Lịch học*): mỗi dòng là một nhóm `role="group"` có ba ô — Thứ, Giờ
 * bắt đầu, Giờ kết thúc — và nút xoá dòng. Component dumb (ADR-0049 điều 4): nhận mảng control và câu lỗi, phát `add` /
 * `remove` để store ghi; focus sau khi thêm, xoá do component lo vì nó biết DOM của dòng. Ô giờ là `<input type="time">`
 * bước một phút (*Cần chốt* 1: hình giờ 24 hay 12 phụ thuộc trình duyệt).
 */
@Component({
  selector: 'app-class-schedule-editor',
  imports: [
    ReactiveFormsModule,
    TranslatePipe,
    CoreButton,
    CoreFormField,
    CoreGrid,
    CoreIcon,
    CoreInput,
    CoreSpan,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './class-schedule-editor.component.html',
  styleUrl: './class-schedule-editor.component.scss',
})
export class ClassScheduleEditorComponent {
  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly injector = inject(Injector);

  /** Mảng dòng của form — cùng một tham chiếu suốt đời trang; thêm, xoá dòng là việc của store. */
  readonly rows = input.required<FormArray<ScheduleRowForm>>();
  /** Câu lỗi dưới ba ô của từng dòng, theo thứ tự dòng. */
  readonly errors = input.required<readonly ScheduleRowErrors[]>();

  readonly add = output<void>();
  readonly remove = output<number>();

  protected readonly days = CLASS_DAYS;
  protected readonly idPrefix = CLASS_SCHEDULE_ID_PREFIX;
  /** Ba cột (Thứ, hai ô giờ) và nút xoá: một hàng ở khổ rộng, Thứ trên hai ô giờ dưới ở khổ vừa, mỗi ô một hàng ở khổ hẹp. */
  protected readonly daySpan: CoreResponsiveSpan = { base: 'full', md: 4 };
  protected readonly timeSpan: CoreResponsiveSpan = { base: 'full', sm: 6, md: 3 };
  protected readonly removeSpan: CoreResponsiveSpan = { base: 'full', md: 2 };

  /** Thêm dòng: focus vào ô "Thứ" của dòng mới sau lần vẽ kế tiếp. */
  protected onAdd(): void {
    this.add.emit();
    afterNextRender(
      () =>
        this.host
          .querySelector<HTMLElement>(`#${this.idPrefix}-${this.rows().length - 1}-dayOfWeek`)
          ?.focus(),
      { injector: this.injector },
    );
  }

  /** Xoá dòng: focus về nút xoá của dòng liền trước, hay nút "Thêm dòng lịch" khi không còn dòng. */
  protected onRemove(index: number): void {
    this.remove.emit(index);
    afterNextRender(
      () => {
        const target =
          index > 0
            ? this.host.querySelector<HTMLElement>(`[data-remove-row="${index - 1}"]`)
            : this.host.querySelector<HTMLElement>('[data-add-row]');
        target?.focus();
      },
      { injector: this.injector },
    );
  }
}
