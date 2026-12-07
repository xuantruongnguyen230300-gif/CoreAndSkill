import { Routes } from '@angular/router';

import { permissionGuard } from '../../../core/guards/permission.guard';
import { unsavedChangesGuard } from '../../../core/guards/unsaved-changes.guard';
import { catalogPermissions } from '../shared/models/nong-nghiep-resources';

const PERM = catalogPermissions('purchase-orders');

/**
 * Tuyến của feature `purchase-orders` (spec màn `Screens/68-nong-nghiep-phieu-thu-mua.md`). Bốn tuyến: danh sách (hai chế độ
 * `?mode=plan|other`), Thêm, trang xem, Sửa — Thêm và Sửa là TRANG riêng (ba khối, khối sản phẩm phụ, K4). Tuyến literal `new` khai
 * TRƯỚC tuyến tham số `:id`, kẻo `new` bị đọc thành một `id`. Mọi tuyến gác bằng `read`; tuyến form gác thêm hành động của chính nó
 * (Thêm: `create`; Sửa: `update`) để gõ địa chỉ thẳng không mở được trang mà nút đã ẩn (CH-BR-08). Hoàn thành, Xoá là hộp nên không
 * có tuyến. Hai tuyến form có `canDeactivate: [unsavedChangesGuard]`. `title` là khoá dịch ở `public/i18n-app/vi.json`.
 */
export const PURCHASE_ORDERS_ROUTES: Routes = [
  {
    path: '',
    title: 'nongNghiep.purchaseOrders.title',
    canActivate: [permissionGuard(PERM.read)],
    loadComponent: () =>
      import('./pages/purchase-order-list/purchase-order-list.page').then(
        (m) => m.PurchaseOrderListPage,
      ),
  },
  {
    path: 'new',
    title: 'nongNghiep.purchaseOrders.form.titleCreate',
    canActivate: [permissionGuard(PERM.read, PERM.create)],
    canDeactivate: [unsavedChangesGuard],
    loadComponent: () =>
      import('./pages/purchase-order-form/purchase-order-form.page').then(
        (m) => m.PurchaseOrderFormPage,
      ),
  },
  {
    path: ':id',
    title: 'nongNghiep.purchaseOrders.title',
    canActivate: [permissionGuard(PERM.read)],
    loadComponent: () =>
      import('./pages/purchase-order-detail/purchase-order-detail.page').then(
        (m) => m.PurchaseOrderDetailPage,
      ),
  },
  {
    path: ':id/edit',
    title: 'nongNghiep.purchaseOrders.form.titleEdit',
    canActivate: [permissionGuard(PERM.read, PERM.update)],
    canDeactivate: [unsavedChangesGuard],
    loadComponent: () =>
      import('./pages/purchase-order-form/purchase-order-form.page').then(
        (m) => m.PurchaseOrderFormPage,
      ),
  },
];
