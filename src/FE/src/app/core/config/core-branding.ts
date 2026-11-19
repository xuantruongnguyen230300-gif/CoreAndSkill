import { EnvironmentProviders, InjectionToken, makeEnvironmentProviders } from '@angular/core';

/**
 * Seam — `core/` không được biết tên sản phẩm của dự án (fe-architecture.md §2.5).
 * `name` dùng làm hậu tố `<title>` (CoreTitleStrategy) và làm panel thương hiệu của `AuthPage`
 * (Design/Screens/01-dang-nhap.md — "Thương hiệu — dữ liệu seam CORE_BRANDING; mặc định của
 * Core là tên sản phẩm dạng chữ, không có ảnh logo"). `shortName` dành cho ô vuông thương hiệu
 * thu gọn ở thanh đầu (`core-brand`, Design/Components/AppShell.md mục *Thương hiệu*). `logoUrl` (tuỳ chọn) là ảnh logo
 * SVG hay PNG của dự án, thay ô chữ ở thanh đầu; không khai thì ô mang `shortName`. Core không kèm logo mặc định.
 */
export interface CoreBranding {
  readonly name: string;
  readonly shortName: string;
  readonly logoUrl?: string;
}

export const CORE_BRANDING = new InjectionToken<CoreBranding>('CORE_BRANDING');

export function provideCoreBranding(branding: CoreBranding): EnvironmentProviders {
  return makeEnvironmentProviders([{ provide: CORE_BRANDING, useValue: branding }]);
}
