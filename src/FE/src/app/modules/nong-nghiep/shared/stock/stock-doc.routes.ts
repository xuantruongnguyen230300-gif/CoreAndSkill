import type { Routes } from '@angular/router';

import { permissionGuard } from '../../../../core/guards/permission.guard';
import { unsavedChangesGuard } from '../../../../core/guards/unsaved-changes.guard';
import { catalogPermissions } from '../models/nong-nghiep-resources';
import { STOCK_DOC_SCREEN, type StockDocScreen } from './models/stock-doc-screen.model';
import { StockDocumentService } from './services/stock-document.service';

/**
 * Tuyến của một loại chứng từ kho (khuôn `Design/Screens/61-…`): bốn tuyến — danh sách, Thêm, xem, Sửa. Tuyến literal `new` khai
 * TRƯỚC tuyến tham số `:id`, kẻo `new` bị đọc thành một `id`. Mọi tuyến gác bằng `read`; tuyến form gác thêm hành động của chính nó
 * (Thêm: `create`; Sửa: `update`) để gõ địa chỉ thẳng không mở được trang mà nút đã ẩn (CH-BR-08). Hai tuyến form có
 * `canDeactivate: [unsavedChangesGuard]`. Ghi sổ là hộp ở trang phiếu nên không có tuyến. `title` là khoá dịch ở
 * `public/i18n-app/vi.json`. Mỗi tuyến gốc cấp `StockDocumentService` và `STOCK_DOC_SCREEN` riêng của loại phiếu.
 */
export function stockDocRoutes(screen: StockDocScreen): Routes {
  const perm = catalogPermissions(screen.resource);
  const k = (path: string): string => `nongNghiep.${screen.i18n}.${path}`;
  return [
    {
      path: '',
      providers: [StockDocumentService, { provide: STOCK_DOC_SCREEN, useValue: screen }],
      children: [
        {
          path: '',
          title: k('title'),
          canActivate: [permissionGuard(perm.read)],
          loadComponent: () =>
            import('./pages/stock-doc-list/stock-doc-list.page').then((m) => m.StockDocListPage),
        },
        {
          path: 'new',
          title: k('form.titleCreate'),
          canActivate: [permissionGuard(perm.read, perm.create)],
          canDeactivate: [unsavedChangesGuard],
          loadComponent: () =>
            import('./pages/stock-doc-form/stock-doc-form.page').then((m) => m.StockDocFormPage),
        },
        {
          path: ':id',
          title: k('title'),
          canActivate: [permissionGuard(perm.read)],
          loadComponent: () =>
            import('./pages/stock-doc-detail/stock-doc-detail.page').then(
              (m) => m.StockDocDetailPage,
            ),
        },
        {
          path: ':id/edit',
          title: k('form.titleEdit'),
          canActivate: [permissionGuard(perm.read, perm.update)],
          canDeactivate: [unsavedChangesGuard],
          loadComponent: () =>
            import('./pages/stock-doc-form/stock-doc-form.page').then((m) => m.StockDocFormPage),
        },
      ],
    },
  ];
}
