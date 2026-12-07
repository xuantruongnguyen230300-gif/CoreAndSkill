import { Injectable, inject } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { type Observable, switchMap } from 'rxjs';

import { ApiFailureError } from '../../../../core/http/api-result.model';
import { ToastService } from '../../../../core/toast/toast.service';
import { DialogService } from '../../../../shared/components/dialog-host/dialog.service';
import type { ConfirmRequest } from '../../shared/state/confirm-action.store';
import type { ReasonRequest } from '../../shared/state/reason-dialog.store';
import { TASK_ERROR, type Task } from '../models/task.model';
import { TasksService } from '../services/tasks.service';

/** Công việc cần hỏi: `id` để gọi lệnh, `name` để nêu trong câu, `pendingExtra` để chọn câu Duyệt. */
export type TaskTarget = Pick<Task, 'id' | 'name' | 'status'>;

/**
 * Hai việc chuyển trạng thái của người duyệt trên một công việc (spec màn 57, mục *Hộp Duyệt và hộp Yêu cầu làm lại*; C6): Duyệt
 * (hộp xác nhận mức `ask`, câu riêng cho việc *Chờ duyệt phát sinh*) và Yêu cầu làm lại (hộp nhập lý do). Dựng yêu cầu cho
 * `ConfirmActionStore` / `ReasonDialogStore`; danh sách và hộp xem dùng chung nên câu và khoá dịch ở một chỗ. Mỗi lệnh đọc lại
 * bản mới nhất ngay trước khi gọi để lấy `version`. Trạng thái đã đổi hay hai người cùng duyệt (`CV-AC-03.13`): toast cảnh báo,
 * hộp đóng, bản ghi tải lại (C9). Duyệt việc của chính mình (`SELF_APPROVAL`): hộp thông báo `warning`.
 */
@Injectable({ providedIn: 'root' })
export class TaskActions {
  private readonly service = inject(TasksService);
  private readonly translate = inject(TranslateService);
  private readonly dialogs = inject(DialogService);
  private readonly toast = inject(ToastService);

  private t(key: string, params?: object): string {
    return this.translate.instant(`nongNghiep.tasks.${key}`, params) as string;
  }

  private withLatest<T>(id: string, call: (version: string) => Observable<T>): Observable<T> {
    return this.service.get(id).pipe(switchMap((task) => call(task.version)));
  }

  approve(target: TaskTarget, done: () => void): ConfirmRequest {
    const extra = target.status === 'pendingExtra';
    return {
      severity: 'ask',
      title: extra
        ? this.t('approve.extraTitle', { name: target.name })
        : this.t('approve.confirmTitle', { name: target.name }),
      message: extra ? this.t('approve.extraMessage') : this.t('approve.confirmMessage'),
      confirmLabel: this.t('approve.confirmAction'),
      run: () => this.withLatest(target.id, (version) => this.service.approve(target.id, version)),
      success: this.t('toast.approved', { name: target.name }),
      done,
      notFoundCode: TASK_ERROR.notFound,
      handleFailure: (err) => this.handleFailure(err, done),
    };
  }

  rework(target: TaskTarget, done: () => void): ReasonRequest {
    return {
      title: this.t('rework.title', { name: target.name }),
      message: this.t('rework.message'),
      label: this.translate.instant('nongNghiep.chung.lyDo.nhan') as string,
      confirmLabel: this.t('rework.confirmAction'),
      closeLabel: this.translate.instant('chung.dong') as string,
      run: (reason) =>
        this.withLatest(target.id, (version) => this.service.rework(target.id, reason, version)),
      success: this.t('toast.reworkRequested', { name: target.name }),
      done,
      notFoundCode: TASK_ERROR.notFound,
      // Hộp nhập lý do tự gọi `done` khi `handleFailure` xử lý xong, nên không tải lại lần hai ở đây.
      handleFailure: (err) => this.handleFailure(err, () => undefined),
    };
  }

  /** `true` khi đã xử lý — hộp đóng. */
  private handleFailure(err: unknown, done: () => void): boolean {
    if (!(err instanceof ApiFailureError)) return false;
    const code = err.body?.error.code;
    if (code === TASK_ERROR.selfApproval) {
      this.dialogs
        .notify({
          title: this.t('approve.selfTitle'),
          message: this.t('approve.selfMessage'),
          tone: 'warning',
          closeLabel: this.translate.instant('nongNghiep.chung.daHieu') as string,
        })
        .subscribe();
      return true;
    }
    if (
      code === TASK_ERROR.invalidStatus ||
      code === TASK_ERROR.conflict ||
      code === TASK_ERROR.seasonNotInSeason
    ) {
      this.toast.canhBao(this.translate.instant('nongNghiep.chung.xungDot.thongBao') as string);
      done();
      return true;
    }
    return false;
  }
}
