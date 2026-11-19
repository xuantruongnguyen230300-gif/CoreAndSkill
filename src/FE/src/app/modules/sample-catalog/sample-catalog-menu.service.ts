import { Injectable, Injector, inject } from '@angular/core';
import { Observable, map } from 'rxjs';

import { AuthService } from '../../core/auth/auth.service';
import { MenuService } from '../../core/menu/menu.service';
import type { MenuNode } from '../../core/menu/menu.model';
import { STUDENT_PERMISSION } from './students/models/student-permissions';

/**
 * Nhóm *Danh mục* chứa mục *Học sinh*, nối sau mọi nhóm của Core (spec màn M-01; icon trong bảng icon Core — Icons.md
 * §5). Mã mục và khoá nhãn theo bảng tên của ADR-0155 quyết định 2.
 */
export const SAMPLE_CATALOG_MENU: MenuNode = {
  id: 'sample-catalog',
  code: 'sample-catalog',
  labelKey: 'menu.sample-catalog',
  icon: 'folder',
  route: null,
  children: [
    {
      id: 'sample-catalog-students',
      code: 'sample-catalog-students',
      labelKey: 'menu.sample-catalog-students',
      icon: 'education',
      route: '/sample-catalog/students',
      children: [],
    },
  ],
};

/** Khoá `read` của từng mục con — mục chỉ hiện khi có khoá đó (ADR-0159 quyết định 5, 7). */
const KHOA_XEM_MUC: Readonly<Record<string, string>> = {
  'sample-catalog-students': STUDENT_PERMISSION.read,
};

/**
 * Menu của bản dev có module ví dụ — lớp con của `MenuService` (ADR-0155 quyết định 9): lấy cây máy chủ trả rồi nối
 * nhóm *Danh mục*. Mục *Học sinh* chỉ nối khi người dùng có `sample-catalog.students.read`, và nút cha *Danh mục* chỉ nối
 * khi còn mục con (ADR-0159 quyết định 7). Tập quyền đổi thì menu nạp lại (`AuthService.lamMoiPhien`) và gọi lại hàm này.
 *
 * 🛑 Không phải đường của module thật: module thật đóng góp menu qua seed ở BE (`ITenantSeedSource`) và được lọc theo
 * quyền như mọi mục. Lớp này chỉ tồn tại vì module ví dụ không có BE; bản `production`, `e2e` không có nó.
 */
@Injectable()
export class SampleCatalogMenuService extends MenuService {
  /**
   * 🛑 Không `inject(AuthService)` lúc dựng: `AuthService` → `MenuStore` → `MenuService` (chính lớp này) là chuỗi dựng
   * sẵn, inject thẳng khép vòng DI và app không khởi động (NG0200 — menu.store.ts). Lấy `AuthService` lúc dựng menu:
   * `layMenu()` chỉ chạy khi `AuthService` đã có và gọi `MenuStore.lamMoi`.
   */
  private readonly injector = inject(Injector);

  override layMenu(): Observable<readonly MenuNode[]> {
    const auth = this.injector.get(AuthService);
    return super.layMenu().pipe(
      map((nodes) => {
        const con = SAMPLE_CATALOG_MENU.children.filter((c) =>
          auth.coQuyen(KHOA_XEM_MUC[c.code] ?? ''),
        );
        if (con.length === 0) return nodes;
        // Đủ mục con thì dùng đúng hằng — không dựng bản sao khi không có gì để lọc.
        const nhom =
          con.length === SAMPLE_CATALOG_MENU.children.length
            ? SAMPLE_CATALOG_MENU
            : { ...SAMPLE_CATALOG_MENU, children: con };
        return [...nodes, nhom];
      }),
    );
  }
}
