import { Injectable, inject } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

import { AuthService } from '../../../../../core/auth/auth.service';
import type { UiMenuItem } from '../../../../../shared/components/menu-list/ui-menu-item';
import { type CatalogRecord, catalogErrorCode } from '../../models/catalog.model';
import { catalogPermissions } from '../../models/nong-nghiep-resources';
import { ConfirmActionStore } from '../../state/confirm-action.store';
import { CATALOG_SCREEN } from '../catalog-screen.token';
import { CatalogDeleteStore } from './catalog-delete.store';
import { catalogKey } from './catalog-keys';

const DEACTIVATE = 'deactivate';
const ACTIVATE = 'activate';
const DELETE = 'delete';

/**
 * Menu `…` của một dòng ở màn danh mục có LỆNH ĐỔI TRẠNG THÁI RIÊNG (`CatalogScreenDef.statusCommand` — quy định xử lý dịch
 * bệnh, spec màn 54): *Ngừng hoạt động…* / *Kích hoạt lại* (quyền `update-status`) và *Xoá…* (quyền Xoá). Mục thiếu khoá KHÔNG
 * có trong danh sách (CH-BR-08). Hộp xác nhận đổi trạng thái mức `warning` (spec màn 52, C6) chạy qua `ConfirmActionStore`; xoá đi
 * lại đường `CatalogDeleteStore` của khuôn. Cấp ở `providers` của trang danh sách.
 */
@Injectable()
export class CatalogRowMenu {
  private readonly screen = inject(CATALOG_SCREEN);
  private readonly api = inject(this.screen.api);
  private readonly auth = inject(AuthService);
  private readonly translate = inject(TranslateService);
  private readonly confirm = inject(ConfirmActionStore);
  private readonly remove = inject(CatalogDeleteStore);

  /** Màn có menu `…` thay nút xoá chỉ-icon. */
  readonly enabled = this.screen.statusCommand !== undefined;

  private t(key: string, params?: object): string {
    return this.translate.instant(catalogKey(this.screen, key), params) as string;
  }

  private canStatus(): boolean {
    const cmd = this.screen.statusCommand;
    return cmd !== undefined && this.auth.coQuyen(cmd.permission);
  }

  items(record: CatalogRecord): UiMenuItem[] {
    const items: UiMenuItem[] = [];
    if (this.canStatus()) {
      items.push(
        record.status === 'active'
          ? { key: DEACTIVATE, label: this.t('row.deactivate') }
          : { key: ACTIVATE, label: this.t('row.activate') },
      );
    }
    if (this.auth.coQuyen(catalogPermissions(this.screen.resource).delete)) {
      items.push({ key: DELETE, label: this.t('row.delete'), danger: true });
    }
    return items;
  }

  select(key: string, record: CatalogRecord, reload: () => void): void {
    if (key === DEACTIVATE) this.askStatus(record, false, reload);
    else if (key === ACTIVATE) this.askStatus(record, true, reload);
    else if (key === DELETE) this.remove.ask(record);
  }

  private askStatus(record: CatalogRecord, active: boolean, reload: () => void): void {
    const setActive = this.api.setActive?.bind(this.api);
    if (!setActive) return;
    const base = active ? 'activate' : 'deactivate';
    this.confirm.ask({
      severity: 'warning',
      title: this.t(`${base}.confirmTitle`, { name: record.name }),
      message: this.t(`${base}.confirmMessage`),
      confirmLabel: this.t(`${base}.confirmAction`),
      run: () => setActive(record.id, active, record.version),
      success: this.t(active ? 'toast.activated' : 'toast.deactivated', { name: record.name }),
      done: reload,
      notFoundCode: catalogErrorCode(this.screen.resource, 'NOT_FOUND'),
    });
  }
}
