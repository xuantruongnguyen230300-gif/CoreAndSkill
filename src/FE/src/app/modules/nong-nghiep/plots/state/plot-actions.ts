import { Injectable, inject } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

import type { UiMenuItem } from '../../../../shared/components/menu-list/ui-menu-item';
import type { ConfirmActionStore, ConfirmRequest } from '../../shared/state/confirm-action.store';
import { PLOT_ERROR, type Plot } from '../models/plot.model';
import { PlotsService } from '../services/plots.service';

/** Vườn cần hỏi: `id` để gọi lệnh, `name` để nêu trong câu. */
export interface PlotTarget {
  readonly id: string;
  readonly name: string;
}

/**
 * Các việc có hậu quả trên một vườn (spec màn 50, menu `…`): Xoá (hộp `danger`; vườn dùng ở mùa vụ, công việc… các pha khác
 * thì "đang được dùng", VAC-BR-06 — Pha 1 chưa có nơi dùng) và Ngừng hoạt động / Kích hoạt lại (hộp `warning`, VAC-AC-03.1).
 * Dựng `ConfirmRequest` cho `ConfirmActionStore`; danh sách vườn và chi tiết nông hộ dùng chung.
 */
@Injectable({ providedIn: 'root' })
export class PlotActions {
  private readonly service = inject(PlotsService);
  private readonly translate = inject(TranslateService);

  private t(key: string, params?: object): string {
    return this.translate.instant(`nongNghiep.plots.${key}`, params) as string;
  }

  remove(target: PlotTarget, done: () => void): ConfirmRequest {
    return {
      severity: 'danger',
      title: this.t('delete.confirmTitle', { name: target.name }),
      message: this.t('delete.confirmMessage'),
      confirmLabel: this.t('row.action.delete'),
      run: () => this.service.delete(target.id),
      success: this.t('toast.deleted', { name: target.name }),
      done,
      notFoundCode: PLOT_ERROR.notFound,
      inUse: {
        code: PLOT_ERROR.inUse,
        title: this.t('inUse.title'),
        message: (name) => this.t('inUse.message', { name: name ?? target.name }),
        places: [],
        hint: this.t('inUse.hint'),
      },
    };
  }

  setActive(target: PlotTarget, active: boolean, done: () => void): ConfirmRequest {
    return {
      severity: 'warning',
      title: this.t(active ? 'activate.title' : 'deactivate.title', { name: target.name }),
      message: this.t(active ? 'activate.message' : 'deactivate.message'),
      confirmLabel: this.t(active ? 'row.action.activate' : 'row.action.deactivate'),
      run: () => this.service.setActive(target.id, active),
      success: this.t(active ? 'toast.activated' : 'toast.deactivated', { name: target.name }),
      done,
      notFoundCode: PLOT_ERROR.notFound,
    };
  }

  /** Menu `…` của dòng: Ngừng hoạt động / Kích hoạt lại (quyền Sửa), Xoá (quyền Xoá); thiếu khoá thì không có mục. */
  menuItems(p: Plot, rights: { canUpdate: boolean; canDelete: boolean }): UiMenuItem[] {
    const t = (key: string): string => this.t(`row.action.${key}`);
    const items: UiMenuItem[] = [];
    if (rights.canUpdate) {
      items.push(
        p.status === 'active'
          ? { key: 'deactivate', label: t('deactivate') }
          : { key: 'activate', label: t('activate') },
      );
    }
    if (rights.canDelete) items.push({ key: 'delete', label: t('delete'), danger: true });
    return items;
  }

  select(key: string, p: Plot, confirm: ConfirmActionStore, reload: () => void): void {
    if (key === 'deactivate') confirm.ask(this.setActive(p, false, reload));
    else if (key === 'activate') confirm.ask(this.setActive(p, true, reload));
    else if (key === 'delete') confirm.ask(this.remove(p, reload));
  }
}
