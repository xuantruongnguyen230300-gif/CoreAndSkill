import type { Provider } from '@angular/core';
import type { Routes } from '@angular/router';

/**
 * Bản rỗng của tệp lắp ráp module ví dụ — cấu hình `production` và `e2e` của `angular.json` thay tệp lắp ráp bằng tệp
 * này (ADR-0155 quyết định 7, luật F68): không tuyến, không provider, không nguồn dịch. Không import gì của module.
 */
export const SAMPLE_CATALOG_ROUTES: Routes = [];
export const SAMPLE_CATALOG_PROVIDERS: Provider[] = [];
export const SAMPLE_CATALOG_I18N_SOURCES: readonly string[] = [];
