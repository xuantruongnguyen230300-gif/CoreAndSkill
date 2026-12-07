import { Injectable, computed, inject, signal } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { Subscription, finalize } from 'rxjs';

import { ApiFailureError } from '../../../../core/http/api-result.model';
import { cauLoiKhongPhaiApi, dichLoi, dichLoiBatKy } from '../../../../core/http/dich-loi';
import { ToastService } from '../../../../core/toast/toast.service';
import { DialogService } from '../../../../shared/components/dialog-host/dialog.service';
import {
  type CarryForwardPreview,
  type CarryForwardResult,
  OPENING_ERROR,
} from '../models/opening-stock.model';
import { STOCK_DOC_SCREEN } from '../../shared/stock/models/stock-doc-screen.model';
import { OpeningStocksService } from '../services/opening-stocks.service';

/** `input` — chọn Từ năm và xem số kho; `result` — kết quả theo từng kho (spec màn 63, hộp Kết chuyển kho). */
export type CarryStage = 'closed' | 'input' | 'result';

/**
 * Hộp Kết chuyển kho (spec màn 63; card `material-opening-stocks.md` §7, §8): hai trạng thái nội dung — nhập rồi kết quả. Số kho đủ,
 * chưa đủ điều kiện do MÁY CHỦ đếm theo Từ năm (không cộng ở trình duyệt); Đến năm tự điền = Từ năm + 1. Mỗi kho một giao dịch: kho
 * lỗi không làm hỏng kho khác. Mất kết nối khi chạy: hộp ở lại, không tự gửi lại, không báo thành công (C9). Cấp ở `providers` của
 * trang danh sách (ADR-0049); store là chủ ghi duy nhất của các tín hiệu.
 */
@Injectable()
export class CarryForwardStore {
  private readonly service = inject(OpeningStocksService);
  private readonly translate = inject(TranslateService);
  private readonly toast = inject(ToastService);
  private readonly dialogs = inject(DialogService);
  /** Đoạn khoá dịch của tài nguyên (vật tư `materialOpeningStocks`; nông sản `produceOpeningStocks`). */
  readonly i18n = inject(STOCK_DOC_SCREEN, { optional: true })?.i18n ?? 'materialOpeningStocks';

  private readonly _stage = signal<CarryStage>('closed');
  readonly stage = this._stage.asReadonly();
  readonly open = computed(() => this._stage() !== 'closed');
  private readonly _fromYear = signal<string>('');
  readonly fromYear = this._fromYear.asReadonly();
  readonly toYear = computed(() => (this._fromYear() === '' ? '' : String(Number(this._fromYear()) + 1)));
  private readonly _preview = signal<CarryForwardPreview | null>(null);
  readonly preview = this._preview.asReadonly();
  private readonly _counting = signal(false);
  readonly counting = this._counting.asReadonly();
  private readonly _countError = signal<string | null>(null);
  readonly countError = this._countError.asReadonly();
  private readonly _busy = signal(false);
  readonly busy = this._busy.asReadonly();
  private readonly _error = signal<string | null>(null);
  readonly error = this._error.asReadonly();
  private readonly _result = signal<CarryForwardResult | null>(null);
  readonly result = this._result.asReadonly();
  readonly yearError = signal<string | null>(null);
  private previewSub: Subscription | null = null;
  private onDone: () => void = () => undefined;

  /** Năm của ô Từ năm: ba năm trước tới năm hiện tại (chưa có luật riêng — spec màn 63 *Cần chốt* 3). */
  readonly years = Array.from({ length: 5 }, (_, i) => String(new Date().getFullYear() - 3 + i));

  /** [Xác nhận] chỉ bấm được khi có Từ năm và ít nhất một kho đủ điều kiện (`VTTK-AC-02.8`). */
  readonly canConfirm = computed(
    () =>
      this._fromYear() !== '' &&
      !this._counting() &&
      !this._busy() &&
      this._countError() === null &&
      (this._preview()?.eligibleCount ?? 0) > 0,
  );

  /** Mở hộp: Từ năm chọn sẵn là năm trước năm hiện tại (spec màn 63). */
  show(onDone: () => void): void {
    this.onDone = onDone;
    this._result.set(null);
    this._error.set(null);
    this.yearError.set(null);
    this._stage.set('input');
    this.setFromYear(String(new Date().getFullYear() - 1));
  }

  setFromYear(year: string): void {
    this._fromYear.set(year);
    this._preview.set(null);
    this._countError.set(null);
    this.yearError.set(year === '' ? this.translate.instant(`nongNghiep.${this.i18n}.carry.validation.fromYear`) as string : null);
    this.previewSub?.unsubscribe();
    if (year === '') {
      this._counting.set(false);
      return;
    }
    this._counting.set(true);
    this.previewSub = this.service
      .carryPreview(Number(year))
      .pipe(finalize(() => this._counting.set(false)))
      .subscribe({
        next: (p) => this._preview.set(p),
        error: (err: unknown) => this._countError.set(dichLoiBatKy(this.translate, err)),
      });
  }

  retryCount(): void {
    this.setFromYear(this._fromYear());
  }

  /** [Huỷ], Esc, [Đóng]: đang gửi thì không đóng. Đóng ở kết quả hay có kho đã xong thì danh sách tải lại. */
  close(): void {
    if (this._busy()) return;
    const hadResult = this._result() !== null;
    this.previewSub?.unsubscribe();
    this._stage.set('closed');
    if (hadResult) this.onDone();
  }

  confirm(): void {
    if (!this.canConfirm()) return;
    this._busy.set(true);
    this._error.set(null);
    this.service
      .carryForward(Number(this._fromYear()))
      .pipe(finalize(() => this._busy.set(false)))
      .subscribe({
        next: (result) => {
          this._result.set(result);
          this._stage.set('result');
          if (result.failedCount > 0) {
            this.toast.canhBao(
              this.translate.instant(`nongNghiep.${this.i18n}.carry.toast.partial`, {
                done: result.doneCount + result.alreadyDoneCount,
                failed: result.failedCount,
              }) as string,
            );
          } else {
            this.toast.thanhCong(
              this.translate.instant(`nongNghiep.${this.i18n}.carry.toast.done`, {
                count: result.doneCount,
              }) as string,
            );
          }
          this.onDone();
        },
        error: (err: unknown) => this.fail(err),
      });
  }

  private fail(err: unknown): void {
    if (!(err instanceof ApiFailureError)) {
      this._error.set(cauLoiKhongPhaiApi(this.translate));
      return;
    }
    const code = err.body?.error.code;
    // Người khác vừa kết chuyển, hay sai khoảng năm khi gọi thẳng: hộp thông báo `warning` (VTTK-TB-06, 07, 08).
    if (code === OPENING_ERROR.yearRange || code === OPENING_ERROR.noEligible) {
      this.dialogs
        .notify({
          title: this.translate.instant(`nongNghiep.${this.i18n}.carry.title`) as string,
          message: dichLoi(this.translate, err.body, err.status),
          tone: 'warning',
        })
        .subscribe(() => this.retryCount());
      return;
    }
    this._error.set(dichLoiBatKy(this.translate, err));
  }

  /** Câu của lý do một kho không kết chuyển được (`errorCode` + `messageParams`). */
  failureText(code: string | null, params: Readonly<Record<string, string>> | null): string {
    if (code === null) return '';
    return this.translate.instant(`loi.${code}`, params ?? {}) as string;
  }
}
