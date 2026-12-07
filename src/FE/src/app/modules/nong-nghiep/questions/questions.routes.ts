import { Routes } from '@angular/router';

import { permissionGuard } from '../../../core/guards/permission.guard';
import { unsavedChangesGuard } from '../../../core/guards/unsaved-changes.guard';
import { CATALOG_SCREEN } from '../shared/catalog/catalog-screen.token';
import { catalogPermissions } from '../shared/models/nong-nghiep-resources';
import { QUESTIONS_SCREEN } from './questions.screen';

const PERM = catalogPermissions('questions');

/**
 * Tuyến của feature `questions` (spec màn `Screens/74-nong-nghiep-nhom-cau-hoi-cau-hoi.md`, mục Câu hỏi). Danh sách dùng trang
 * chung của khuôn danh mục; `CATALOG_SCREEN` cấp cấu hình riêng. Ba tuyến: danh sách, Thêm, Sửa — Thêm và Sửa là TRANG riêng
 * (`QuestionFormPage`, khối đáp án nhiều dòng kèm xem trước). Tuyến literal `new` khai TRƯỚC tuyến tham số `:id`. Mọi tuyến gác
 * bằng `read`; tuyến form gác thêm hành động của chính nó (Thêm: `create`; Sửa: `update`) để gõ địa chỉ thẳng không mở được
 * trang mà nút đã ẩn (CH-BR-08). Hai tuyến form có `canDeactivate: [unsavedChangesGuard]`. `title` là khoá dịch ở
 * `public/i18n-app/vi.json`.
 */
export const QUESTIONS_ROUTES: Routes = [
  {
    path: '',
    providers: [{ provide: CATALOG_SCREEN, useValue: QUESTIONS_SCREEN }],
    children: [
      {
        path: '',
        title: 'nongNghiep.questions.title',
        canActivate: [permissionGuard(PERM.read)],
        loadComponent: () =>
          import('../shared/catalog/pages/catalog-list/catalog-list.page').then(
            (m) => m.CatalogListPage,
          ),
      },
      {
        path: 'new',
        title: 'nongNghiep.questions.form.titleCreate',
        canActivate: [permissionGuard(PERM.read, PERM.create)],
        canDeactivate: [unsavedChangesGuard],
        loadComponent: () =>
          import('./pages/question-form/question-form.page').then((m) => m.QuestionFormPage),
      },
      {
        path: ':id/edit',
        title: 'nongNghiep.questions.form.titleEdit',
        canActivate: [permissionGuard(PERM.read, PERM.update)],
        canDeactivate: [unsavedChangesGuard],
        loadComponent: () =>
          import('./pages/question-form/question-form.page').then((m) => m.QuestionFormPage),
      },
    ],
  },
];
