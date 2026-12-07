import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { type AbstractControl, NonNullableFormBuilder, Validators } from '@angular/forms';
import { Observable, catchError, map, of, switchMap, tap } from 'rxjs';

import { todayIso } from '../../shared/models/date-text';
import { ruleErrorText } from '../../shared/state/form-rules';
import { HouseholdScopeStore } from '../../shared/state/household-scope.store';
import { RecordDialogStore, type DialogHooks } from '../../shared/state/record-dialog.store';
import { TASK_ERROR, TASK_MAX, type Task, type TaskStatus } from '../models/task.model';
import { TasksService } from '../services/tasks.service';

/** `id` của các ô — để focus ô lỗi và nối nhãn. */
export const TASK_REPORT_FIELD_ID = {
  doneDate: 'task-report-done-date',
  note: 'task-report-note',
} as const;

const MSG = { future: 'nongNghiep.tasks.report.validation.doneDateFuture' } as const;

/**
 * Hộp Báo hoàn thành (spec màn 57, mục *Hộp Báo hoàn thành*; CV-AC-03.1…03, 03.8): `Dialog` `md`, ngày thực hiện (mặc định hôm
 * nay, không sau hôm nay) và ghi chú. Tệp đính kèm CHƯA có: card `tasks.md` chưa có hợp đồng tệp (lệch spec, ghi ở báo cáo).
 * Câu toast chọn theo TRẠNG THÁI máy chủ trả về sau khi báo (đọc lại việc), không tự suy từ cờ *Cần phê duyệt*. Lệnh đọc lại
 * bản mới nhất ngay trước khi gọi để lấy `version`. Cấp ở `providers` của nơi dùng (ADR-0049).
 */
@Injectable()
export class TaskReportStore extends RecordDialogStore {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly service = inject(TasksService);
  private readonly scope = inject(HouseholdScopeStore);

  protected readonly notFoundCode = TASK_ERROR.notFound;
  protected readonly stateCodes = [TASK_ERROR.invalidStatus, TASK_ERROR.seasonNotInSeason] as const;

  readonly form = this.fb.group({
    doneDate: this.fb.control<string | null>(todayIso(), [
      Validators.required,
      (c: AbstractControl) =>
        typeof c.value === 'string' && c.value > todayIso()
          ? { nnRule: { messageKey: MSG.future } }
          : null,
    ]),
    note: this.fb.control('', [Validators.maxLength(TASK_MAX.note)]),
  });
  readonly max = TASK_MAX;
  /** Ngày lớn nhất chọn được: hôm nay. */
  readonly today = todayIso();

  private readonly _task = signal<Task | null>(null);
  readonly task = this._task.asReadonly();
  /** Dòng "Báo thay nông hộ …": người không bị giới hạn theo hộ báo thay (spec màn 57 và 60). */
  readonly onBehalf = computed(() => {
    const t = this._task();
    return t !== null && !this.scope.scoped() ? t.householdName : null;
  });
  private resultStatus: TaskStatus | null = null;

  private readonly version = signal(0);

  constructor() {
    super();
    this.form.events
      .pipe(takeUntilDestroyed(inject(DestroyRef)))
      .subscribe(() => this.version.update((v) => v + 1));
  }

  readonly errors = computed(() => {
    this.version();
    const submitted = this.submitted();
    return {
      doneDate: ruleErrorText(this.form.controls.doneDate, submitted, this.translate),
      note: ruleErrorText(this.form.controls.note, submitted, this.translate),
    };
  });

  /** Mở hộp cho `task`; `hooks.saved` tải lại nơi dùng sau khi báo xong. */
  openFor(task: Task, hooks: DialogHooks): void {
    this._task.set(task);
    this.resultStatus = null;
    this.openDialog(null, hooks);
  }

  protected insert(): Observable<unknown> {
    const task = this._task();
    if (task === null) return of(null);
    const v = this.form.getRawValue();
    return this.service.get(task.id).pipe(
      switchMap((fresh) =>
        this.service.report(task.id, {
          doneDate: v.doneDate ?? '',
          note: v.note.trim() === '' ? null : v.note.trim(),
          version: fresh.version,
        }),
      ),
      // Đọc lại để biết việc đã sang Chờ duyệt hay Hoàn thành (chọn câu toast); không đọc được thì bỏ qua, không coi là lỗi.
      switchMap(() => this.service.get(task.id).pipe(catchError(() => of(null)))),
      tap((after) => (this.resultStatus = after?.status ?? null)),
      map(() => ({ id: task.id })),
    );
  }

  protected replace(): Observable<unknown> {
    return of(null);
  }

  protected populate(): void {
    this.form.reset({ doneDate: todayIso(), note: '' });
  }

  protected savedMessage(): string {
    const name = this._task()?.name ?? '';
    const key =
      this.resultStatus === 'pending'
        ? 'nongNghiep.tasks.toast.reportedPending'
        : 'nongNghiep.tasks.toast.reportedDone';
    return this.translate.instant(key, { name }) as string;
  }
}
