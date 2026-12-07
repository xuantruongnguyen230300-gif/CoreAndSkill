import { Injectable, inject } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { type Observable, finalize, switchMap } from 'rxjs';

import { ApiFailureError } from '../../../../core/http/api-result.model';
import { dichLoiBatKy } from '../../../../core/http/dich-loi';
import { ToastService } from '../../../../core/toast/toast.service';
import { DialogService } from '../../../../shared/components/dialog-host/dialog.service';
import type { ConfirmRequest } from '../../shared/state/confirm-action.store';
import { seasonUsageLines } from '../../shared/state/season-usage-lines';
import { PROCESS_ERROR, type ProcessStatus } from '../models/production-process.model';
import { ProductionProcessesService } from '../services/production-processes.service';
import { treeIssues } from './process-tree';

/** Quy trình cần hỏi: `id` để gọi lệnh, `name` để nêu trong câu, `status` quyết câu mô tả của Xuất bản. */
export interface ProcessTarget {
  readonly id: string;
  readonly name: string;
  readonly status: ProcessStatus;
}

/**
 * Các việc có hậu quả trên một quy trình (spec màn 53, mục *Danh sách*, *Chi tiết*): Xuất bản (hộp `ask`), Dừng hoạt động (hộp
 * `warning`), Xoá (hộp `danger`; mùa vụ đang dùng thì hộp "đang được dùng" kèm tên mùa vụ). Dựng `ConfirmRequest` cho
 * `ConfirmActionStore`; danh sách và trang chi tiết dùng chung nên câu và khoá dịch ở một chỗ. `publish` và `deactivate` đọc lại
 * bản mới nhất ngay trước khi gọi để lấy `version` (lệch thì 409 — card §6, §7).
 */
@Injectable({ providedIn: 'root' })
export class ProcessActions {
  private readonly service = inject(ProductionProcessesService);
  private readonly translate = inject(TranslateService);
  private readonly dialogs = inject(DialogService);
  private readonly toast = inject(ToastService);
  private duplicating = false;

  private t(key: string, params?: object): string {
    return this.translate.instant(`nongNghiep.productionProcesses.${key}`, params) as string;
  }

  /** Đọc bản mới nhất rồi chạy `call` với `version` của nó. */
  private withLatest<T>(id: string, call: (version: string) => Observable<T>): Observable<T> {
    return this.service.get(id).pipe(switchMap((p) => call(p.version)));
  }

  publish(target: ProcessTarget, done: () => void): ConfirmRequest {
    return {
      severity: 'ask',
      title: this.t('publish.confirmTitle', { name: target.name }),
      message: this.t(
        target.status === 'stopped' ? 'publish.confirmMessageReactivate' : 'publish.confirmMessage',
      ),
      confirmLabel: this.t('publish.confirmAction'),
      run: () => this.withLatest(target.id, (version) => this.service.publish(target.id, version)),
      success: this.t('toast.published', { name: target.name }),
      done,
      notFoundCode: PROCESS_ERROR.notFound,
      handleFailure: (err) => this.notifyPublishBlocked(target, err),
    };
  }

  /** Xuất bản thiếu nội dung: hộp thông báo `warning` đếm chỗ thiếu theo bốn mã (card §6) và dặn mở quy trình để bổ sung. */
  private notifyPublishBlocked(target: ProcessTarget, err: unknown): boolean {
    if (!(err instanceof ApiFailureError)) return false;
    const issues = treeIssues(err.body?.error.fieldErrors);
    if (issues.length === 0) return false;
    const count = (code: string): number => issues.filter((i) => i.code === code).length;
    const lines: string[] = [];
    if (count(PROCESS_ERROR.noTasks) > 0) lines.push(this.t('publishBlocked.noTask'));
    const names = count(PROCESS_ERROR.nodeNameRequired);
    if (names > 0) lines.push(this.t('publishBlocked.names', { count: names }));
    const branches = count(PROCESS_ERROR.emptyBranch);
    if (branches > 0) lines.push(this.t('publishBlocked.branches', { count: branches }));
    const days = count(PROCESS_ERROR.taskDaysRequired);
    if (days > 0) lines.push(this.t('publishBlocked.days', { count: days }));
    lines.push(this.t('publishBlocked.hint'));
    this.dialogs
      .notify({
        title: this.t('publishBlocked.title', { name: target.name }),
        message: lines.join('\n'),
        tone: 'warning',
      })
      .subscribe();
    return true;
  }

  /**
   * Nhân bản (card §11): không hỏi; xong thì toast và `done(id)` của bản nháp mới. Hậu tố "(2)", "(3)" do máy chủ đặt (chỉ là
   * số) nên toast nêu tên quy trình NGUỒN. Lỗi hiện bằng hộp thông báo `warning`.
   */
  duplicate(target: ProcessTarget, done: (id: string) => void): void {
    if (this.duplicating) return;
    this.duplicating = true;
    this.service
      .duplicate(target.id)
      .pipe(finalize(() => (this.duplicating = false)))
      .subscribe({
        next: ({ id }) => {
          this.toast.thanhCong(this.t('toast.duplicated', { name: target.name }));
          done(id);
        },
        error: (err: unknown) => {
          this.dialogs
            .notify({
              title: this.t('row.duplicate'),
              message: dichLoiBatKy(this.translate, err) ?? '',
              tone: 'warning',
            })
            .subscribe();
        },
      });
  }

  stop(target: ProcessTarget, done: () => void): ConfirmRequest {
    return {
      severity: 'warning',
      title: this.t('stop.confirmTitle', { name: target.name }),
      message: this.t('stop.confirmMessage'),
      confirmLabel: this.t('stop.confirmAction'),
      run: () =>
        this.withLatest(target.id, (version) => this.service.deactivate(target.id, version)),
      success: this.t('toast.stopped', { name: target.name }),
      done,
      notFoundCode: PROCESS_ERROR.notFound,
      blocked: { code: PROCESS_ERROR.notActive, message: this.t('stop.notActive') },
    };
  }

  remove(target: ProcessTarget, done: () => void): ConfirmRequest {
    return {
      severity: 'danger',
      title: this.t('delete.confirmTitle', { name: target.name }),
      message: this.t('delete.confirmMessage'),
      confirmLabel: this.t('row.delete'),
      run: () => this.service.delete(target.id),
      success: this.t('toast.deleted', { name: target.name }),
      done,
      notFoundCode: PROCESS_ERROR.notFound,
      inUse: {
        code: PROCESS_ERROR.inUse,
        title: this.t('inUse.title'),
        message: (name) => this.t('inUse.message', { name: name ?? target.name }),
        places: [],
        extraLines: (params) => this.inUseSeasonLines(params),
        hint: this.t('inUse.hint'),
      },
    };
  }

  /** Mỗi mùa vụ một dòng, rồi "Còn n mùa vụ khác" khi `SeasonCount` lớn hơn số tên (dùng chung với quy định). */
  private inUseSeasonLines(
    params: Readonly<Record<string, string>> | null | undefined,
  ): readonly string[] {
    return seasonUsageLines(
      params,
      (name) => this.t('inUse.bySeason', { name }),
      (count) => this.t('inUse.byMore', { count }),
    );
  }
}
