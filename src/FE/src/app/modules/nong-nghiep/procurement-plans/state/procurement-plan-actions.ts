import { Injectable, inject } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { type Observable, switchMap } from 'rxjs';

import { ApiFailureError } from '../../../../core/http/api-result.model';
import { dichLoi } from '../../../../core/http/dich-loi';
import { ToastService } from '../../../../core/toast/toast.service';
import { DialogService } from '../../../../shared/components/dialog-host/dialog.service';
import type { ConfirmRequest } from '../../shared/state/confirm-action.store';
import { PROCUREMENT_PLAN_ERROR, type ProcurementPlan } from '../models/procurement-plan.model';
import { ProcurementPlansService } from '../services/procurement-plans.service';

/** Kế hoạch cần hỏi: `id` để gọi lệnh, `name` để nêu trong câu. */
export type PlanTarget = Pick<ProcurementPlan, 'id' | 'name'>;

/**
 * Ba việc cần xác nhận của kế hoạch thu mua (spec màn 66, mục *Trang xem*; C6): Chốt (`warning`), Hoàn thành (`warning`) và Xoá
 * (`danger`, kèm hộp "đang được dùng" khi đã có phiếu thu mua). Dùng chung cho danh sách, trang xem và form nên câu và khoá dịch ở
 * một chỗ. Lệnh đọc lại bản mới nhất ngay trước khi gọi để lấy `version`. Trạng thái đã đổi hay hai người cùng chốt (C9): hộp
 * thông báo `warning`, bản ghi tải lại.
 */
@Injectable({ providedIn: 'root' })
export class ProcurementPlanActions {
  private readonly service = inject(ProcurementPlansService);
  private readonly translate = inject(TranslateService);
  private readonly toast = inject(ToastService);
  private readonly dialogs = inject(DialogService);

  private t(key: string, params?: object): string {
    return this.translate.instant(`nongNghiep.procurementPlans.${key}`, params) as string;
  }

  private withLatest<T>(id: string, call: (version: string) => Observable<T>): Observable<T> {
    return this.service.get(id).pipe(switchMap((plan) => call(plan.version)));
  }

  confirm(target: PlanTarget, done: () => void): ConfirmRequest {
    return {
      severity: 'warning',
      title: this.t('form.confirm.title', { name: target.name }),
      message: this.t('form.confirm.message'),
      confirmLabel: this.t('form.confirm.confirm'),
      run: () => this.withLatest(target.id, (version) => this.service.confirm(target.id, version)),
      success: this.t('toast.confirmed', { name: target.name }),
      done,
      notFoundCode: PROCUREMENT_PLAN_ERROR.notFound,
      handleFailure: (err) => this.handleFailure(err, done),
    };
  }

  complete(target: PlanTarget, done: () => void): ConfirmRequest {
    return {
      severity: 'warning',
      title: this.t('complete.title', { name: target.name }),
      message: this.t('complete.message'),
      confirmLabel: this.t('complete.confirm'),
      run: () => this.withLatest(target.id, (version) => this.service.complete(target.id, version)),
      success: this.t('toast.completed', { name: target.name }),
      done,
      notFoundCode: PROCUREMENT_PLAN_ERROR.notFound,
      handleFailure: (err) => this.handleFailure(err, done),
    };
  }

  remove(target: PlanTarget, done: () => void): ConfirmRequest {
    return {
      severity: 'danger',
      title: this.t('delete.confirmTitle', { name: target.name }),
      message: this.t('delete.confirmMessage'),
      confirmLabel: this.translate.instant('nongNghiep.chung.hanhDong.xoa') as string,
      run: () => this.service.delete(target.id),
      success: this.t('toast.deleted', { name: target.name }),
      done,
      notFoundCode: PROCUREMENT_PLAN_ERROR.notFound,
      inUse: {
        code: PROCUREMENT_PLAN_ERROR.inUse,
        title: this.t('delete.confirmTitle', { name: target.name }),
        message: () => this.t('inUse.message', { name: target.name }),
        places: [{ param: 'Count', key: 'nongNghiep.procurementPlans.inUse.byPurchaseOrders' }],
        hint: this.t('inUse.hint'),
      },
      handleFailure: (err) => this.handleFailure(err, done),
    };
  }

  /**
   * `true` khi đã xử lý — hộp xác nhận đóng. Chưa có đợt, còn đợt chưa có đơn giá (lớp cuối của máy chủ — spec màn 66, mục *Mã lỗi
   * → chỗ hiện*): hộp thông báo, trang giữ nguyên; trạng thái đã đổi / xung đột: hộp thông báo, tải lại.
   */
  private handleFailure(err: unknown, done: () => void): boolean {
    if (!(err instanceof ApiFailureError)) return false;
    const code = err.body?.error.code;
    if (code === PROCUREMENT_PLAN_ERROR.periodPriceMissing) {
      this.dialogs
        .notify({
          title: this.t('error.noBatchesTitle'),
          message: dichLoi(this.translate, err.body, err.status),
          tone: 'warning',
        })
        .subscribe();
      return true;
    }
    if (code === PROCUREMENT_PLAN_ERROR.noPeriods) {
      this.dialogs
        .notify({
          title: this.t('error.noBatchesTitle'),
          message: this.t('error.noBatches'),
          tone: 'warning',
        })
        .subscribe();
      return true;
    }
    if (code === PROCUREMENT_PLAN_ERROR.invalidStatus || code === PROCUREMENT_PLAN_ERROR.conflict) {
      this.toast.canhBao(this.translate.instant('nongNghiep.chung.xungDot.thongBao') as string);
      done();
      return true;
    }
    return false;
  }
}
