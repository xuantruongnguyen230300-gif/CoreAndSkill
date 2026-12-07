import { Routes } from '@angular/router';

/**
 * Bản của `trung-bay.routes.ts` trong build `production` (`fileReplacements` ở `angular.json`, luật
 * F68): trang trưng bày không có trong bản sản xuất. Không import gì từ thư mục của trang.
 */
export const TRUNG_BAY_ROUTES: Routes = [];

/** Bản production của mảng tuyến trang đo kính mờ (ADR-0171 quyết định 4): rỗng, cùng lý do. */
export const TRUNG_BAY_DO_ROUTES: Routes = [];
