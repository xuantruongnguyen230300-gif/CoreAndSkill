import { Injectable, inject } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { type Observable, switchMap } from 'rxjs';

import { ApiFailureError } from '../../../../core/http/api-result.model';
import { ToastService } from '../../../../core/toast/toast.service';
import type { ConfirmRequest } from '../../shared/state/confirm-action.store';
import { YIELD_ERROR, type YieldPeriod } from '../models/yield-forecast.model';
import { YieldForecastsService } from '../services/yield-forecasts.service';

/** Kỳ cần hỏi: `id` để gọi lệnh, `name` để nêu trong câu. */
export type YieldTarget = Pick<YieldPeriod, 'id' | 'name'>;

/**
 * Đóng kỳ dự báo (spec màn 59, mục *Chi tiết kỳ dự báo*; C6): hộp xác nhận mức `warning` — kỳ đã đóng KHÔNG mở lại và không sửa
 * được dự báo (`DBSL-BR-06`). Dùng chung cho danh sách và trang chi tiết nên câu và khoá dịch ở một chỗ. Lệnh đọc lại bản mới nhất
 * ngay trước khi gọi để lấy `version` (lệch thì 409). Trạng thái đã đổi hay hai người cùng đóng (C9): toast cảnh báo, hộp đóng,
 * bản ghi tải lại.
 */
@Injectable({ providedIn: 'root' })
export class YieldForecastActions {
  private readonly service = inject(YieldForecastsService);
  private readonly translate = inject(TranslateService);
  private readonly toast = inject(ToastService);

  private t(key: string, params?: object): string {
    return this.translate.instant(`nongNghiep.yieldForecasts.${key}`, params) as string;
  }

  private withLatest<T>(id: string, call: (version: string) => Observable<T>): Observable<T> {
    return this.service.get(id).pipe(switchMap((period) => call(period.version)));
  }

  close(target: YieldTarget, done: () => void): ConfirmRequest {
    return {
      severity: 'warning',
      title: this.t('close.confirmTitle', { name: target.name }),
      message: this.t('close.confirmMessage'),
      confirmLabel: this.t('close.confirmAction'),
      run: () => this.withLatest(target.id, (version) => this.service.close(target.id, version)),
      success: this.t('toast.closed', { name: target.name }),
      done,
      notFoundCode: YIELD_ERROR.notFound,
      handleFailure: (err) => this.handleFailure(err, done),
    };
  }

  /** `true` khi đã xử lý — hộp đóng. */
  private handleFailure(err: unknown, done: () => void): boolean {
    if (!(err instanceof ApiFailureError)) return false;
    const code = err.body?.error.code;
    if (code === YIELD_ERROR.invalidStatus || code === YIELD_ERROR.conflict) {
      this.toast.canhBao(this.translate.instant('nongNghiep.chung.xungDot.thongBao') as string);
      done();
      return true;
    }
    return false;
  }
}
