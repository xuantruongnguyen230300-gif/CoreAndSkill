import { Injectable, computed, inject, signal } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { type Observable, type Subscription, finalize } from 'rxjs';

import { ApiFailureError } from '../../../../core/http/api-result.model';
import { dichLoiBatKy } from '../../../../core/http/dich-loi';
import { ToastService } from '../../../../core/toast/toast.service';
import { fieldErrorsText } from '../../../../shared/forms/field-errors-text';
import {
  type LaunchBlocker,
  type LaunchBlockerCode,
  type LaunchPreview,
  type LaunchResult,
  SEASON_ERROR,
} from '../models/season.model';
import { SeasonsService } from '../services/seasons.service';

/** Mùa vụ đã khởi chạy: `id` để đi tới chi tiết, `result` để toast nêu bao nhiêu vườn có việc (`MV-TB-01`). */
export interface LaunchOutcome {
  readonly id: string;
  readonly result: LaunchResult;
}

/** Một lần mở hộp Khởi chạy. */
export interface LaunchRequest {
  readonly name: string;
  /** Mùa vụ đã lưu: đọc lời "xem trước khởi chạy" để nêu số. `null` — mùa vụ chưa lưu (form): hộp không số (card `seasons.md`, ghi chú cho FE). */
  readonly previewId: string | null;
  /** Điều kiện FE kiểm được ngay (form: chưa có vườn, quá hạn); khác rỗng thì hộp là "Chưa thể khởi chạy". */
  readonly localBlockers?: readonly LaunchBlocker[];
  /** Xác nhận: lưu (nếu cần) rồi khởi chạy — một lệnh máy chủ trọn hoặc không gì (`MV-AC-03.7`). */
  readonly run: () => Observable<LaunchOutcome>;
  /** Việc của nơi dùng sau khi khởi chạy xong (tải lại, đi tới chi tiết) hay khi trạng thái đã đổi do người khác (`undefined`). */
  readonly done: (outcome: LaunchOutcome | undefined) => void;
}

/** Hộp có bốn trạng thái: đang đọc xem trước, đủ điều kiện, chưa đủ điều kiện, đọc xem trước hỏng. */
export type LaunchPhase = 'loading' | 'ready' | 'blocked' | 'previewFailed';

/**
 * Hộp Khởi chạy mùa vụ (spec màn 55, mục *Hộp Khởi chạy, Hoàn thành, Huỷ*): nêu RÕ sẽ sinh gì — số việc, vườn, nông hộ, vật tư
 * thiếu đơn giá lấy từ lời đọc xem trước của máy chủ (FE không tự nhân số công việc mẫu với số vườn, `GĐ P2-Q11`); thiếu thì bỏ
 * số. Chưa đủ điều kiện thì hộp liệt kê từng điều còn thiếu (`MV-TB-02`) và chỉ có [Đã hiểu]. Hai người cùng bấm: toast cảnh báo,
 * hộp đóng, nơi dùng tải lại (spec màn 52, C9). Cấp ở `providers` của trang (ADR-0049).
 */
@Injectable()
export class SeasonLaunchStore {
  private readonly service = inject(SeasonsService);
  private readonly translate = inject(TranslateService);
  private readonly toast = inject(ToastService);

  private readonly _request = signal<LaunchRequest | null>(null);
  readonly request = this._request.asReadonly();
  readonly open = computed(() => this._request() !== null);
  private readonly _phase = signal<LaunchPhase>('loading');
  readonly phase = this._phase.asReadonly();
  private readonly _preview = signal<LaunchPreview | null>(null);
  /** `null` ở chế độ không số (form chưa lưu) hay khi chưa đọc xong. */
  readonly preview = this._preview.asReadonly();
  private readonly _blockers = signal<readonly LaunchBlocker[]>([]);
  readonly blockers = this._blockers.asReadonly();
  private readonly _busy = signal(false);
  readonly busy = this._busy.asReadonly();
  private readonly _error = signal<string | null>(null);
  readonly error = this._error.asReadonly();
  private previewSub: Subscription | null = null;

  /** [Khởi chạy] chỉ dùng được khi đủ điều kiện và không đang gửi. */
  readonly canConfirm = computed(() => this._phase() === 'ready' && !this._busy());

  ask(request: LaunchRequest): void {
    this._error.set(null);
    this._preview.set(null);
    this._blockers.set(request.localBlockers ?? []);
    this._request.set(request);
    if (this._blockers().length > 0) {
      this._phase.set('blocked');
    } else if (request.previewId === null) {
      this._phase.set('ready');
    } else {
      this.loadPreview(request.previewId);
    }
  }

  /** Nút "Thử lại" của khối lỗi xem trước. */
  retryPreview(): void {
    const id = this._request()?.previewId;
    if (id) this.loadPreview(id);
  }

  /** [Huỷ], [Đã hiểu], Esc: đang gửi thì không đóng. */
  close(): void {
    if (this._busy()) return;
    this.previewSub?.unsubscribe();
    this._request.set(null);
  }

  confirm(): void {
    const request = this._request();
    if (request === null || !this.canConfirm()) return;
    this._busy.set(true);
    this._error.set(null);
    request
      .run()
      .pipe(finalize(() => this._busy.set(false)))
      .subscribe({
        next: (outcome) => {
          this._request.set(null);
          this.toast.thanhCong(
            this.translate.instant('nongNghiep.seasons.toast.launched', {
              name: request.name,
              plots: outcome.result.plotCount,
            }) as string,
          );
          request.done(outcome);
        },
        error: (err: unknown) => this.failed(request, err),
      });
  }

  private loadPreview(id: string): void {
    this.previewSub?.unsubscribe();
    this._phase.set('loading');
    this.previewSub = this.service.launchPreview(id).subscribe({
      next: (preview) => {
        this._preview.set(preview);
        this._blockers.set(preview.blockers);
        this._phase.set(preview.canLaunch ? 'ready' : 'blocked');
      },
      error: () => this._phase.set('previewFailed'),
    });
  }

  private failed(request: LaunchRequest, err: unknown): void {
    const failure = err instanceof ApiFailureError ? err : null;
    const code = failure?.body?.error.code;
    // Trạng thái đã đổi hay hai người cùng bấm: toast cảnh báo, đóng hộp, tải lại.
    if (code === SEASON_ERROR.invalidStatus || code === SEASON_ERROR.conflict) {
      this._request.set(null);
      this.toast.canhBao(this.translate.instant('nongNghiep.chung.xungDot.thongBao') as string);
      request.done(undefined);
      return;
    }
    // Thiếu điều kiện khi xác nhận: máy chủ liệt kê mã ở `Reasons` — hộp chuyển sang "Chưa thể khởi chạy".
    if (code === SEASON_ERROR.launchNotReady) {
      const reasons = (failure?.body?.error.messageParams?.['Reasons'] ?? '').split(',');
      const blockers = reasons
        .map((r) => BLOCKER_OF_WIRE[r.trim()])
        .filter((b): b is LaunchBlockerCode => b !== undefined)
        .map((b): LaunchBlocker => ({ code: b, params: {} }));
      this._blockers.set(blockers);
      this._phase.set('blocked');
      return;
    }
    this._error.set(dichLoiBatKy(this.translate, err, (l) => fieldErrorsText(this.translate, l)));
  }
}

const BLOCKER_OF_WIRE: Readonly<Record<string, LaunchBlockerCode>> = {
  NO_PLOTS: 'noPlots',
  LAUNCH_DEADLINE_PASSED: 'deadlinePassed',
  PROCESS_VERSION_NOT_FOUND: 'processVersionNotFound',
  PLOT_INACTIVE: 'plotInactive',
  PLOT_HELD: 'plotHeld',
};
