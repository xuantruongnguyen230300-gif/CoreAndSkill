import { Injectable, inject } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

import { ApiFailureError } from '../../../../core/http/api-result.model';
import { DialogService } from '../../../../shared/components/dialog-host/dialog.service';
import type { ConfirmRequest } from '../../shared/state/confirm-action.store';
import { CONTROL_PLAN_ERROR, type ControlPlan } from '../models/control-plan.model';
import { ControlPlansService } from '../services/control-plans.service';

/**
 * Ba lệnh của một dòng kế hoạch — Chốt, Hủy, Xoá — dựng thành `ConfirmRequest` cho hộp xác nhận chung (spec màn 76, C6). Dùng ở
 * danh sách (menu `…`) và trang chi tiết (nút trên đầu trang). Mức hộp: Chốt `warning` (nói rõ sau chốt không sửa được nội dung và
 * hệ thống tạo phiếu), Hủy và Xoá `danger` (không hoàn tác). Chốt thiếu điều kiện và xoá kế hoạch đã chốt là hộp thông báo
 * `warning` nêu việc phải làm, KHÔNG toast. Việc `done` do nơi dùng quyết (tải lại lưới, hay về danh sách).
 */
@Injectable({ providedIn: 'root' })
export class ControlPlanActions {
  private readonly service = inject(ControlPlansService);
  private readonly translate = inject(TranslateService);
  private readonly dialogs = inject(DialogService);

  lock(plan: ControlPlan, done: () => void): ConfirmRequest {
    return {
      severity: 'warning',
      title: this.t('nongNghiep.controlPlans.lock.title', { name: plan.name }),
      message: this.t('nongNghiep.controlPlans.lock.message', { count: plan.householdCount }),
      confirmLabel: this.t('nongNghiep.controlPlans.lock.confirm'),
      run: () => this.service.lock(plan.id, plan.version),
      success: this.t('nongNghiep.controlPlans.toast.locked', { name: plan.name }),
      done,
      notFoundCode: CONTROL_PLAN_ERROR.notFound,
      handleFailure: (err) => {
        const code = err instanceof ApiFailureError ? err.body?.error.code : undefined;
        const inactive =
          err instanceof ApiFailureError &&
          (err.body?.error.fieldErrors?.['QuestionSetId'] ?? []).some(
            (c) => c.code === CONTROL_PLAN_ERROR.questionSetInactive,
          );
        if (code !== CONTROL_PLAN_ERROR.noHousehold && !inactive) return false;
        this.dialogs
          .notify({
            title: this.t('nongNghiep.controlPlans.lock.blocked'),
            message: this.t(
              code === CONTROL_PLAN_ERROR.noHousehold
                ? 'nongNghiep.controlPlans.lock.noHousehold'
                : 'nongNghiep.controlPlans.lock.setInactive',
            ),
            tone: 'warning',
          })
          .subscribe();
        return true;
      },
    };
  }

  cancel(plan: ControlPlan, done: () => void): ConfirmRequest {
    return {
      severity: 'danger',
      title: this.t('nongNghiep.controlPlans.cancelAction.title', { name: plan.name }),
      message: this.t('nongNghiep.controlPlans.cancelAction.message'),
      confirmLabel: this.t('nongNghiep.controlPlans.cancelAction.confirm'),
      run: () => this.service.cancel(plan.id, plan.version),
      success: this.t('nongNghiep.controlPlans.toast.cancelled', { name: plan.name }),
      done,
      notFoundCode: CONTROL_PLAN_ERROR.notFound,
    };
  }

  remove(plan: ControlPlan, done: () => void): ConfirmRequest {
    return {
      severity: 'danger',
      title: this.t('nongNghiep.controlPlans.delete.title', { name: plan.name }),
      message: this.t('nongNghiep.controlPlans.delete.message'),
      confirmLabel: this.t('nongNghiep.chung.hanhDong.xoa'),
      run: () => this.service.delete(plan.id),
      success: this.t('nongNghiep.controlPlans.toast.deleted', { name: plan.name }),
      done,
      notFoundCode: CONTROL_PLAN_ERROR.notFound,
      blocked: {
        code: CONTROL_PLAN_ERROR.inUse,
        message: this.t('nongNghiep.controlPlans.delete.locked'),
      },
    };
  }

  private t(key: string, params?: object): string {
    return this.translate.instant(key, params) as string;
  }
}
