import { Injectable, inject } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

import type { ConfirmRequest } from '../../shared/state/confirm-action.store';
import { PRODUCTION_GROUP_ERROR } from '../models/production-group.model';
import { ProductionGroupsService } from '../services/production-groups.service';

/** Nhóm cần hỏi: chỉ cần `id` để gọi lệnh và `name` để nêu trong câu. */
export interface GroupTarget {
  readonly id: string;
  readonly name: string;
}

/**
 * Các việc có hậu quả trên một nhóm sản xuất — Xoá (K9, hộp `danger`; nhóm còn nông hộ thì "đang được dùng", NSX-BR-09) và
 * Ngừng hoạt động / Kích hoạt lại (hộp `warning`, NSX-AC-04.1). Dựng `ConfirmRequest` cho `ConfirmActionStore`; danh sách và
 * trang chi tiết dùng chung nên câu và khoá dịch ở một chỗ.
 */
@Injectable({ providedIn: 'root' })
export class ProductionGroupActions {
  private readonly service = inject(ProductionGroupsService);
  private readonly translate = inject(TranslateService);

  private t(key: string, params?: object): string {
    return this.translate.instant(`nongNghiep.productionGroups.${key}`, params) as string;
  }

  remove(target: GroupTarget, done: () => void): ConfirmRequest {
    return {
      severity: 'danger',
      title: this.t('delete.confirmTitle', { name: target.name }),
      message: this.t('delete.confirmMessage'),
      confirmLabel: this.t('detail.action.delete'),
      run: () => this.service.delete(target.id),
      success: this.t('toast.deleted', { name: target.name }),
      done,
      notFoundCode: PRODUCTION_GROUP_ERROR.notFound,
      inUse: {
        code: PRODUCTION_GROUP_ERROR.inUse,
        title: this.t('inUse.title'),
        message: (name) => this.t('inUse.message', { name: name ?? target.name }),
        places: [
          { param: 'HouseholdCount', key: 'nongNghiep.productionGroups.inUse.byHouseholds' },
        ],
        hint: this.t('inUse.hint'),
      },
    };
  }

  setActive(target: GroupTarget, active: boolean, done: () => void): ConfirmRequest {
    return {
      severity: 'warning',
      title: this.t(active ? 'detail.activateTitle' : 'detail.deactivateTitle', {
        name: target.name,
      }),
      message: this.t(active ? 'detail.activateMessage' : 'detail.deactivateMessage'),
      confirmLabel: this.t(active ? 'detail.action.activate' : 'detail.action.deactivate'),
      run: () => this.service.setActive(target.id, active),
      success: this.t(active ? 'toast.activated' : 'toast.deactivated', { name: target.name }),
      done,
      notFoundCode: PRODUCTION_GROUP_ERROR.notFound,
    };
  }
}
