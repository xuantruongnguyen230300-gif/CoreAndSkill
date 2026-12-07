import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { type AbstractControl, NonNullableFormBuilder, Validators } from '@angular/forms';
import { Observable } from 'rxjs';

import { ruleErrorText } from '../../shared/state/form-rules';
import { RecordDialogStore, type DialogHooks } from '../../shared/state/record-dialog.store';
import { TASK_ERROR, type Task } from '../models/task.model';
import { toProcessTaskDatesPayload } from '../services/tasks.mapper';
import { TasksService } from '../services/tasks.service';

/** `id` của hai ô ngày — để focus ô lỗi. */
export const TASK_DATES_FIELD_ID = {
  plannedStartDate: 'task-dates-start',
  plannedEndDate: 'task-dates-end',
} as const;

const MSG = { endBeforeStart: 'nongNghiep.tasks.form.validation.endBeforeStart' } as const;

/**
 * Hộp sửa NGÀY DỰ KIẾN của việc THEO QUY TRÌNH (spec màn 57, mục *Hộp thêm / sửa công việc phát sinh*, đoạn *Sửa*; CV-AC-05.3):
 * `Dialog` `md` — các mục chỉ đọc (tên công việc, nông hộ, vườn, mùa vụ) rồi hai ô ngày. Cấp ở `providers` của nơi dùng.
 */
@Injectable()
export class TaskDatesStore extends RecordDialogStore<Task> {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly service = inject(TasksService);

  protected readonly notFoundCode = TASK_ERROR.notFound;
  protected readonly stateCodes = [TASK_ERROR.invalidStatus, TASK_ERROR.seasonNotInSeason] as const;

  readonly form = this.fb.group({
    plannedStartDate: this.fb.control<string | null>(null, [Validators.required]),
    plannedEndDate: this.fb.control<string | null>(null, [
      Validators.required,
      (c: AbstractControl) => {
        const start = c.parent?.get('plannedStartDate')?.value as string | null | undefined;
        const end = c.value as string | null;
        return start && end && end < start ? { nnRule: { messageKey: MSG.endBeforeStart } } : null;
      },
    ]),
  });

  readonly errors = computed(() => {
    this.version();
    const submitted = this.submitted();
    return {
      plannedStartDate: ruleErrorText(
        this.form.controls.plannedStartDate,
        submitted,
        this.translate,
      ),
      plannedEndDate: ruleErrorText(this.form.controls.plannedEndDate, submitted, this.translate),
    };
  });

  private readonly version = signal(0);
  /** Ngày bắt đầu đang nhập: cận dưới của ô ngày kết thúc. */
  readonly minEnd = computed(() => {
    this.version();
    return this.form.controls.plannedStartDate.value;
  });

  constructor() {
    super();
    const destroyRef = inject(DestroyRef);
    this.form.controls.plannedStartDate.valueChanges
      .pipe(takeUntilDestroyed(destroyRef))
      .subscribe(() => this.form.controls.plannedEndDate.updateValueAndValidity());
    this.form.events
      .pipe(takeUntilDestroyed(destroyRef))
      .subscribe(() => this.version.update((v) => v + 1));
  }

  /** `task` là bản mới nhất (đã đọc `version`); `hooks.saved` tải lại nơi dùng. */
  openFor(task: Task, hooks: DialogHooks): void {
    this.openDialog(task, hooks);
  }

  protected insert(): Observable<unknown> {
    throw new Error('Hộp ngày dự kiến chỉ Sửa.');
  }

  protected replace(record: Task): Observable<unknown> {
    const v = this.form.getRawValue();
    return this.service.update(
      record.id,
      toProcessTaskDatesPayload(record, {
        start: v.plannedStartDate ?? '',
        end: v.plannedEndDate ?? '',
      }),
    );
  }

  protected populate(t: Task | null): void {
    this.form.reset({
      plannedStartDate: t?.plannedStartDate ?? null,
      plannedEndDate: t?.plannedEndDate ?? null,
    });
  }

  protected savedMessage(): string {
    return this.translate.instant('nongNghiep.tasks.toast.updated', {
      name: this.editing()?.name ?? '',
    }) as string;
  }
}
