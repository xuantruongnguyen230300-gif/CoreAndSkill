import { Routes } from '@angular/router';

import { permissionGuard } from '../../../core/guards/permission.guard';
import { unsavedChangesGuard } from '../../../core/guards/unsaved-changes.guard';
import { CATALOG_SCREEN } from '../shared/catalog/catalog-screen.token';
import { catalogPermissions } from '../shared/models/nong-nghiep-resources';
import { QUESTION_SETS_SCREEN } from './question-sets.screen';

const PERM = catalogPermissions('question-sets');

/**
 * Tuyến của feature `question-sets` (spec màn `Screens/75-nong-nghiep-bo-cau-hoi.md`). Danh sách dùng trang chung của khuôn
 * danh mục; `CATALOG_SCREEN` cấp cấu hình riêng. Ba tuyến: danh sách, Thêm, Sửa — Thêm và Sửa là TRANG riêng
 * (`QuestionSetFormPage`, cây nhóm → câu). Tuyến literal `new` khai TRƯỚC tuyến tham số `:id`. Mọi tuyến gác bằng `read`; tuyến
 * form gác thêm hành động của chính nó (Thêm: `create`; Sửa: `update`) để gõ địa chỉ thẳng không mở được trang mà nút đã ẩn
 * (CH-BR-08). Hai tuyến form có `canDeactivate: [unsavedChangesGuard]`. `title` là khoá dịch ở `public/i18n-app/vi.json`.
 */
export const QUESTION_SETS_ROUTES: Routes = [
  {
    path: '',
    providers: [{ provide: CATALOG_SCREEN, useValue: QUESTION_SETS_SCREEN }],
    children: [
      {
        path: '',
        title: 'nongNghiep.questionSets.title',
        canActivate: [permissionGuard(PERM.read)],
        loadComponent: () =>
          import('../shared/catalog/pages/catalog-list/catalog-list.page').then(
            (m) => m.CatalogListPage,
          ),
      },
      {
        path: 'new',
        title: 'nongNghiep.questionSets.form.titleNew',
        canActivate: [permissionGuard(PERM.read, PERM.create)],
        canDeactivate: [unsavedChangesGuard],
        loadComponent: () =>
          import('./pages/question-set-form/question-set-form.page').then(
            (m) => m.QuestionSetFormPage,
          ),
      },
      {
        path: ':id/edit',
        title: 'nongNghiep.questionSets.form.titleEdit',
        canActivate: [permissionGuard(PERM.read, PERM.update)],
        canDeactivate: [unsavedChangesGuard],
        loadComponent: () =>
          import('./pages/question-set-form/question-set-form.page').then(
            (m) => m.QuestionSetFormPage,
          ),
      },
    ],
  },
];
