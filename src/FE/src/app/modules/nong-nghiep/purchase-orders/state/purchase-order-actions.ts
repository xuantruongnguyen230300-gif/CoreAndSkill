import { Injectable, inject } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { type Observable, switchMap } from 'rxjs';

import { ApiFailureError } from '../../../../core/http/api-result.model';
import { ToastService } from '../../../../core/toast/toast.service';
import { FORMAT_DEFAULTS } from '../../../../shared/pipes/format/format-pipes';
import type { ConfirmRequest } from '../../shared/state/confirm-action.store';
import { summaryNumber } from '../../shared/state/summary-text';
import { PURCHASE_ORDER_ERROR, type PurchaseOrder } from '../models/purchase-order.model';
import { PurchaseOrdersService } from '../services/purchase-orders.service';

/** Phiếu cần hỏi: số liệu để nêu HẬU QUẢ CỤ THỂ trong hộp Hoàn thành (`PTM-AC-01.8`). `code` rỗng khi phiếu chưa lưu. */
export interface PurchaseTarget {
  readonly id: string;
  readonly code: string;
  readonly householdName: string;
  readonly totalAmount: number;
  readonly debtAmount: number;
  readonly paidAmount: number;
}

export const toPurchaseTarget = (o: PurchaseOrder): PurchaseTarget => ({
  id: o.id,
  code: o.code,
  householdName: o.householdName,
  totalAmount: o.totalAmount,
  debtAmount: o.debtAmount,
  paidAmount: o.paidAmount,
});

/**
 * Hai việc cần xác nhận của phiếu thu mua (spec màn 68, C6): Hoàn thành (`warning`, nêu hậu quả cụ thể — tổng tiền, còn nợ, đã trả,
 * công nợ của nông hộ tăng, phiếu bị khoá) và Xoá nháp (`danger`). Dùng chung cho danh sách, trang xem và form nên câu và khoá dịch ở
 * một chỗ. Lệnh đọc lại bản mới nhất ngay trước khi gọi để lấy `version`. Phiếu đã hoàn thành bởi người khác hay xung đột (C9):
 * toast cảnh báo, hộp đóng, bản ghi tải lại.
 */
@Injectable({ providedIn: 'root' })
export class PurchaseOrderActions {
  private readonly service = inject(PurchaseOrdersService);
  private readonly translate = inject(TranslateService);
  private readonly toast = inject(ToastService);
  private readonly fmt = inject(FORMAT_DEFAULTS);

  private t(key: string, params?: object): string {
    return this.translate.instant(`nongNghiep.purchaseOrders.${key}`, params) as string;
  }

  private withLatest<T>(id: string, call: (version: string) => Observable<T>): Observable<T> {
    return this.service.get(id).pipe(switchMap((order) => call(order.version)));
  }

  /** Hộp Hoàn thành. `run` mặc định đọc lại `version` rồi `POST …/complete`; form đưa `run` riêng (lưu rồi hoàn thành). */
  complete(
    target: PurchaseTarget,
    done: () => void,
    run?: () => Observable<unknown>,
  ): ConfirmRequest {
    const money = (v: number): string => summaryNumber(this.fmt, v);
    return {
      severity: 'warning',
      title:
        target.code === ''
          ? this.t('form.complete.titleNew')
          : this.t('form.complete.title', { code: target.code }),
      message: this.t('form.complete.message', {
        total: money(target.totalAmount),
        debt: money(target.debtAmount),
        paid: money(target.paidAmount),
        household: target.householdName,
      }),
      confirmLabel: this.t('form.complete.confirm'),
      run:
        run ??
        (() => this.withLatest(target.id, (version) => this.service.complete(target.id, version))),
      success:
        target.code === ''
          ? this.t('toast.completedPlain')
          : this.t('toast.completed', { code: target.code }),
      done,
      notFoundCode: PURCHASE_ORDER_ERROR.notFound,
      handleFailure: (err) => this.handleFailure(err, done),
    };
  }

  remove(target: Pick<PurchaseTarget, 'id' | 'code'>, done: () => void): ConfirmRequest {
    return {
      severity: 'danger',
      title: this.t('delete.confirmTitle', { code: target.code }),
      message: this.t('delete.confirmMessage'),
      confirmLabel: this.translate.instant('nongNghiep.chung.hanhDong.xoa') as string,
      run: () => this.service.delete(target.id),
      success: this.t('toast.deleted', { code: target.code }),
      done,
      notFoundCode: PURCHASE_ORDER_ERROR.notFound,
      handleFailure: (err) => this.handleFailure(err, done),
    };
  }

  /** `true` khi đã xử lý — hộp xác nhận đóng; phiếu đã đổi trạng thái hay 409: toast cảnh báo rồi tải lại. */
  private handleFailure(err: unknown, done: () => void): boolean {
    if (!(err instanceof ApiFailureError)) return false;
    const code = err.body?.error.code;
    if (code === PURCHASE_ORDER_ERROR.invalidStatus || code === PURCHASE_ORDER_ERROR.conflict) {
      this.toast.canhBao(this.t('error.alreadyCompleted'));
      done();
      return true;
    }
    return false;
  }
}
