import { Injectable, inject } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

import type { ConfirmRequest } from '../../shared/state/confirm-action.store';
import { HOUSEHOLD_ERROR } from '../models/household.model';
import { HouseholdsService } from '../services/households.service';

/** Nông hộ cần hỏi: `id` để gọi lệnh, `name` để nêu trong câu, `groupName` cho câu *Loại bỏ khỏi nhóm*. */
export interface HouseholdTarget {
  readonly id: string;
  readonly name: string;
  readonly productionGroupName?: string | null;
}

/**
 * Các việc có hậu quả trên một nông hộ (spec màn 50, menu `…`): Xoá (hộp `danger`; hộ có vườn hay là thành viên ban quản
 * lý thì "đang được dùng", NH-BR-09), Loại bỏ khỏi nhóm (hộp `warning`; còn mùa vụ thì máy chủ từ chối, NH-AC-04.2),
 * Ngừng hoạt động / Kích hoạt lại (hộp `warning`). Dựng `ConfirmRequest` cho `ConfirmActionStore`; danh sách và trang chi
 * tiết dùng chung nên câu và khoá dịch ở một chỗ.
 */
@Injectable({ providedIn: 'root' })
export class HouseholdActions {
  private readonly service = inject(HouseholdsService);
  private readonly translate = inject(TranslateService);

  private t(key: string, params?: object): string {
    return this.translate.instant(`nongNghiep.households.${key}`, params) as string;
  }

  remove(target: HouseholdTarget, done: () => void): ConfirmRequest {
    return {
      severity: 'danger',
      title: this.t('delete.confirmTitle', { name: target.name }),
      message: this.t('delete.confirmMessage'),
      confirmLabel: this.t('row.action.delete'),
      run: () => this.service.delete(target.id),
      success: this.t('toast.deleted', { name: target.name }),
      done,
      notFoundCode: HOUSEHOLD_ERROR.notFound,
      inUse: {
        code: HOUSEHOLD_ERROR.inUse,
        title: this.t('inUse.title'),
        message: (name) => this.t('inUse.message', { name: name ?? target.name }),
        places: [
          { param: 'PlotCount', key: 'nongNghiep.households.inUse.byPlots' },
          { param: 'BoardMemberCount', key: 'nongNghiep.households.inUse.byBoard' },
        ],
        hint: this.t('inUse.hint'),
      },
    };
  }

  removeFromGroup(target: HouseholdTarget, done: () => void): ConfirmRequest {
    return {
      severity: 'warning',
      title: this.t('removeFromGroup.title', {
        name: target.name,
        group: target.productionGroupName ?? '',
      }),
      message: this.t('removeFromGroup.message'),
      confirmLabel: this.t('row.action.removeFromGroup'),
      run: () => this.service.removeFromGroup(target.id),
      success: this.t('toast.removedFromGroup', { name: target.name }),
      done,
      notFoundCode: HOUSEHOLD_ERROR.notFound,
      blocked: {
        code: HOUSEHOLD_ERROR.hasActiveSeason,
        message: this.t('removeFromGroup.blocked', { name: target.name }),
      },
    };
  }

  setActive(target: HouseholdTarget, active: boolean, done: () => void): ConfirmRequest {
    return {
      severity: 'warning',
      title: this.t(active ? 'activate.title' : 'deactivate.title', { name: target.name }),
      message: this.t(active ? 'activate.message' : 'deactivate.message'),
      confirmLabel: this.t(active ? 'row.action.activate' : 'row.action.deactivate'),
      run: () => this.service.setActive(target.id, active),
      success: this.t(active ? 'toast.activated' : 'toast.deactivated', { name: target.name }),
      done,
      notFoundCode: HOUSEHOLD_ERROR.notFound,
    };
  }
}
