import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { type Observable, switchMap } from 'rxjs';

import { ApiFailureError } from '../../../../core/http/api-result.model';
import { dichLoiBatKy } from '../../../../core/http/dich-loi';
import { ToastService } from '../../../../core/toast/toast.service';
import { DialogService } from '../../../../shared/components/dialog-host/dialog.service';
import { fieldErrorsText } from '../../../../shared/forms/field-errors-text';
import type { PlotChoice } from '../../shared/models/plot-choice.model';
import type { ConfirmRequest } from '../../shared/state/confirm-action.store';
import type { ReasonRequest } from '../../shared/state/reason-dialog.store';
import { nongNghiepRoute } from '../../shared/models/nong-nghiep-resources';
import { SEASON_ERROR } from '../models/season.model';
import { SeasonsService } from '../services/seasons.service';
import { normalizeSeasonFailure } from './season-failure';

/** Mã nút hành động "Xem công việc" của hộp chặn Hoàn thành. */
const TASKS_ACTION = 'tasks';

/** Mùa vụ cần hỏi: `id` để gọi lệnh, `name` để nêu trong câu. */
export interface SeasonTarget {
  readonly id: string;
  readonly name: string;
}

/**
 * Các việc có hậu quả trên một mùa vụ (spec màn 55, mục *Hộp Khởi chạy, Hoàn thành, Huỷ*): Hoàn thành (hộp `warning`, chặn khi
 * còn việc bắt buộc) và Huỷ (hộp nhập lý do, `danger`). Khởi chạy có hộp riêng (`SeasonLaunchStore`). Dựng yêu cầu cho
 * `ConfirmActionStore` / `ReasonDialogStore`; danh sách và trang chi tiết dùng chung nên câu và khoá dịch ở một chỗ. Mỗi lệnh đọc
 * lại bản mới nhất ngay trước khi gọi để lấy `version` (lệch thì 409). Trạng thái đã đổi do người khác (`P2-TB-04`, `P2-TB-05`):
 * toast cảnh báo, hộp đóng, bản ghi tải lại (spec màn 52, C9).
 */
@Injectable({ providedIn: 'root' })
export class SeasonActions {
  private readonly service = inject(SeasonsService);
  private readonly translate = inject(TranslateService);
  private readonly dialogs = inject(DialogService);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);

  private t(key: string, params?: object): string {
    return this.translate.instant(`nongNghiep.seasons.${key}`, params) as string;
  }

  private withLatest<T>(id: string, call: (version: string) => Observable<T>): Observable<T> {
    return this.service.get(id).pipe(switchMap((s) => call(s.version)));
  }

  /** Hoàn thành mùa vụ — chặn TRƯỚC khi hỏi nếu chi tiết đã biết còn việc bắt buộc (`MV-AC-04.4`). */
  complete(target: SeasonTarget, done: () => void): ConfirmRequest {
    return {
      severity: 'warning',
      title: this.t('complete.confirmTitle', { name: target.name }),
      message: this.t('complete.confirmMessage'),
      confirmLabel: this.t('complete.confirmAction'),
      run: () => this.withLatest(target.id, (version) => this.service.complete(target.id, version)),
      success: this.t('toast.completed', { name: target.name }),
      done,
      notFoundCode: SEASON_ERROR.notFound,
      handleFailure: (err) => this.handleStateFailure(err, target.id, done),
    };
  }

  /**
   * Hộp thông báo `warning`: còn việc bắt buộc nên chưa hoàn thành được (`MV-TB-05`), kèm nút "Xem công việc" tới danh sách
   * công việc đã lọc theo mùa vụ này (`/nong-nghiep/tasks?season=<id>`, spec màn 55 và 57).
   */
  notifyRequiredOpen(count: number, seasonId: string): void {
    this.dialogs
      .notify({
        title: this.t('complete.blockedTitle'),
        message: this.t('complete.blockedMessage', { count }),
        tone: 'warning',
        closeLabel: this.translate.instant('nongNghiep.chung.daHieu') as string,
        actions: [{ id: TASKS_ACTION, label: this.t('complete.blockedLink') }],
      })
      .subscribe((result) => {
        if (result === TASKS_ACTION) {
          void this.router.navigate([nongNghiepRoute('tasks')], {
            queryParams: { season: seasonId },
          });
        }
      });
  }

  /** Huỷ mùa vụ — hộp nhập lý do (spec màn 52, C6); nút đóng hộp là "Đóng" để không lẫn với "Huỷ mùa vụ". */
  cancel(target: SeasonTarget, done: () => void): ReasonRequest {
    return {
      title: this.t('cancel.title', { name: target.name }),
      message: this.t('cancel.message'),
      label: this.translate.instant('nongNghiep.chung.lyDo.nhan') as string,
      confirmLabel: this.t('cancel.confirmAction'),
      closeLabel: this.translate.instant('chung.dong') as string,
      run: (reason) =>
        this.withLatest(target.id, (version) => this.service.cancel(target.id, reason, version)),
      success: this.t('toast.cancelled', { name: target.name }),
      done,
      notFoundCode: SEASON_ERROR.notFound,
      // Hộp nhập lý do tự gọi `done` khi `handleFailure` xử lý xong, nên không tải lại lần hai ở đây.
      handleFailure: (err) => this.handleStateFailure(err, target.id, () => undefined),
    };
  }

  /**
   * Gán nông hộ và vườn cho mùa vụ Khởi tạo (card §7, thay TOÀN BỘ tập vườn) từ tab *Nông hộ và vườn*. Không hộp xác nhận —
   * hộp chọn vườn đã là bước xác nhận. Lỗi (vườn đang bị mùa vụ khác giữ…) hiện bằng hộp thông báo `warning`.
   */
  assignPlots(target: SeasonTarget, plots: readonly PlotChoice[], done: () => void): void {
    this.withLatest(target.id, (version) =>
      this.service.assignPlots(
        target.id,
        plots.map((p) => p.plotId),
        version,
      ),
    ).subscribe({
      next: () => {
        this.toast.thanhCong(this.t('toast.plotsAssigned', { name: target.name }));
        done();
      },
      error: (raw: unknown) => {
        const err = normalizeSeasonFailure(raw);
        if (err instanceof ApiFailureError) {
          const code = err.body?.error.code;
          if (code === SEASON_ERROR.invalidStatus || code === SEASON_ERROR.conflict) {
            this.toast.canhBao(
              this.translate.instant('nongNghiep.chung.xungDot.thongBao') as string,
            );
            done();
            return;
          }
        }
        this.dialogs
          .notify({
            title: this.t('detail.action.choosePlots'),
            message:
              (err instanceof ApiFailureError
                ? fieldErrorsText(this.translate, err)
                : dichLoiBatKy(this.translate, err)) ?? '',
            tone: 'warning',
          })
          .subscribe();
      },
    });
  }

  /**
   * Lỗi mà hộp không hiện trong chính nó: trạng thái đã đổi hay hai người cùng thao tác (toast cảnh báo, tải lại — C9) và còn
   * việc bắt buộc (hộp thông báo). `true` khi đã xử lý — hộp đóng.
   */
  private handleStateFailure(err: unknown, seasonId: string, done: () => void): boolean {
    if (!(err instanceof ApiFailureError)) return false;
    const code = err.body?.error.code;
    if (code === SEASON_ERROR.requiredTasksOpen) {
      this.notifyRequiredOpen(Number(err.body?.error.messageParams?.['Count'] ?? 0), seasonId);
      return true;
    }
    if (code === SEASON_ERROR.invalidStatus || code === SEASON_ERROR.conflict) {
      this.toast.canhBao(this.translate.instant('nongNghiep.chung.xungDot.thongBao') as string);
      done();
      return true;
    }
    return false;
  }
}
