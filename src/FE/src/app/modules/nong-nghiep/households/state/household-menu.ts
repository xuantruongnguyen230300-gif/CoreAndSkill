import { Injectable, inject } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

import type { UiMenuItem } from '../../../../shared/components/menu-list/ui-menu-item';
import type { BoardDialogStore } from '../../management-boards/state/board-dialog.store';
import type { ConfirmActionStore } from '../../shared/state/confirm-action.store';
import type { Household } from '../models/household.model';
import { HouseholdActions } from './household-actions';

const ASSIGN = 'assign-board';
const REMOVE_FROM_GROUP = 'remove-from-group';
const DEACTIVATE = 'deactivate';
const ACTIVATE = 'activate';
const DELETE = 'delete';

/** Khoá nào người xem có (đã trừ người liên kết nông hộ — chỉ đọc) — quyết các mục của menu `…`. */
export interface HouseholdMenuRights {
  readonly canAssign: boolean;
  readonly canUpdate: boolean;
  readonly canDelete: boolean;
}

/** Nơi dùng menu: hộp xác nhận, hộp gán ban quản lý, việc làm sau khi ghi xong và sau khi xoá. */
export interface HouseholdMenuContext {
  readonly confirm: ConfirmActionStore;
  readonly board: BoardDialogStore;
  readonly reload: () => void;
  /** Sau khi xoá xong: danh sách tải lại; trang chi tiết về danh sách. Vắng thì dùng `reload`. */
  readonly afterDelete?: () => void;
}

/**
 * Menu `…` của một nông hộ (spec màn 50, bảng *Menu `…` của dòng*), dùng chung cho dòng danh sách và trang chi tiết: Gán vai
 * trò ban quản lý… (quyền Thêm ban quản lý; hộ Hoạt động, có nhóm), Loại bỏ khỏi nhóm (quyền Sửa; hộ đang có nhóm), Ngừng
 * hoạt động / Kích hoạt lại (quyền Sửa), Xoá (quyền Xoá). Mục thiếu khoá KHÔNG có trong danh sách (CH-BR-08).
 */
@Injectable({ providedIn: 'root' })
export class HouseholdMenu {
  private readonly translate = inject(TranslateService);
  private readonly actions = inject(HouseholdActions);

  items(h: Household, rights: HouseholdMenuRights): UiMenuItem[] {
    const t = (key: string): string =>
      this.translate.instant(`nongNghiep.households.row.action.${key}`) as string;
    const items: UiMenuItem[] = [];
    if (rights.canAssign && h.status === 'active' && h.productionGroupId !== null) {
      items.push({ key: ASSIGN, label: t('assignBoard') });
    }
    if (rights.canUpdate && h.productionGroupId !== null) {
      items.push({ key: REMOVE_FROM_GROUP, label: t('removeFromGroup') });
    }
    if (rights.canUpdate) {
      items.push(
        h.status === 'active'
          ? { key: DEACTIVATE, label: t('deactivate') }
          : { key: ACTIVATE, label: t('activate') },
      );
    }
    if (rights.canDelete) items.push({ key: DELETE, label: t('delete'), danger: true });
    return items;
  }

  select(key: string, h: Household, ctx: HouseholdMenuContext): void {
    if (key === ASSIGN && h.productionGroupId !== null) {
      ctx.board.openCreate(h.productionGroupId, { saved: ctx.reload }, { id: h.id, name: h.name });
    } else if (key === REMOVE_FROM_GROUP) {
      ctx.confirm.ask(this.actions.removeFromGroup(h, ctx.reload));
    } else if (key === DEACTIVATE) ctx.confirm.ask(this.actions.setActive(h, false, ctx.reload));
    else if (key === ACTIVATE) ctx.confirm.ask(this.actions.setActive(h, true, ctx.reload));
    else if (key === DELETE) ctx.confirm.ask(this.actions.remove(h, ctx.afterDelete ?? ctx.reload));
  }
}
