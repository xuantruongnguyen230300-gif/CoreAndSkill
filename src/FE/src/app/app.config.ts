import { provideHttpClient, withInterceptors } from '@angular/common/http';
import localeVi from '@angular/common/locales/vi';
import {
  ApplicationConfig,
  EnvironmentProviders,
  provideAppInitializer,
  provideZonelessChangeDetection,
  inject,
} from '@angular/core';
import { provideRouter, TitleStrategy } from '@angular/router';
import { provideTranslateLoader, provideTranslateService } from '@ngx-translate/core';
import { catchError, forkJoin, of } from 'rxjs';

import { routes } from './app.routes';
import { AuthService } from './core/auth/auth.service';
import { XsrfTokenStore } from './core/auth/xsrf-token.store';
import { provideCoreBranding } from './core/config/core-branding';
import { type CoreHomeLoader, provideCoreHome } from './core/config/core-home';
import { CoreI18n, provideCoreI18n } from './core/config/core-i18n';
import { provideCoreRoutes } from './core/config/core-routes';
import { API_BASE_URL } from './core/http/api-base-url';
import { BEN_HIEN_LOI } from './core/hien-loi/ben-hien-loi';
import { CoreTitleStrategy } from './core/i18n/core-title.strategy';
import { provideDongBoNgonNgu } from './core/i18n/dong-bo-ngon-ngu';
import { MultiSourceTranslateLoader } from './core/i18n/multi-source-translate-loader';
import { authInterceptor } from './core/interceptors/auth.interceptor';
import { errorInterceptor } from './core/interceptors/error.interceptor';
import { loadingInterceptor } from './core/interceptors/loading.interceptor';
import { provideChuyenTrang } from './core/navigation/chuyen-trang';
import { LoiTaiPhanMaService } from './core/navigation/loi-tai-phan-ma';
import { provideClientErrorOutput } from './core/observability/client-error-output';
import { HttpClientErrorOutput } from './core/observability/http-client-error-output';
import { provideCoreObservability } from './core/observability/provide-core-observability';
import { HienLoiBangHopService } from './platform/shell/hien-loi/hien-loi-bang-hop.service';
import { environment } from '../environments/environment';

/**
 * Cấu hình ngôn ngữ của app — tách khỏi `appConfig` để test dựng lại đúng bộ giá trị này mà không
 * phải nạp cả `appConfig`. `dateTimeFormat` của `vi` do người dùng chốt 2026-11-06
 * (fe-ui-conventions.md §5.5).
 */
export const APP_I18N: CoreI18n = {
  languages: [
    {
      code: 'vi',
      nativeName: 'Tiếng Việt',
      dateTimeFormat: 'HH:mm dd/MM/y',
      localeData: localeVi,
    },
  ],
  defaultLanguage: 'vi',
  // Tầng Core, rồi tầng dự án (khoá `trungTam.*` — ADR-0167 quyết định 7; `nongNghiep.*` — ADR-0176).
  sources: ['/i18n/', '/i18n-app/'],
};

/**
 * Hàm nạp LƯỜI trang chủ của dự án (seam CORE_HOME, ADR-0057) — không import tĩnh component, để thư viện biểu đồ và bảng
 * tổng hợp không vào bundle khởi động (ngân sách F14, luật F20). Component trả về chọn trang Nông hộ, dashboard của đơn vị hay
 * trang chào của Core theo phiên (Screens/79; ADR-0175 quyết định 3), nên hàm nạp không xét phiên. Tách ra để test nạp thật.
 */
export const TRANG_CHU_DU_AN: CoreHomeLoader = () =>
  import('./modules/nong-nghiep/home/pages/home/home.page').then((m) => m.NongNghiepHomePage);

/**
 * Đầu ra của bộ thu lỗi runtime theo môi trường (10-observability.md §4): bản production gửi báo cáo
 * về BE; dev giữ đầu ra mặc định là console. Tách thành hàm nhận cờ để test được cả hai nhánh mà
 * không phải chạy `appConfig` — `environment.production` của `ng test` luôn là `true`.
 */
export function provideDauRaLoiTheoMoiTruong(production: boolean): EnvironmentProviders[] {
  return production ? [provideClientErrorOutput(HttpClientErrorOutput)] : [];
}

export const appConfig: ApplicationConfig = {
  providers: [
    // Bộ thu lỗi runtime: ErrorHandler tuỳ biến, hai sự kiện lỗi của cửa sổ (qua
    // provideBrowserGlobalErrorListeners() bên trong), và tài nguyên tải hỏng. Đầu ra mặc định là
    // console; bản production cắm HttpClientErrorOutput ở dòng ngay dưới, đích khác cắm bằng
    // provideClientErrorOutput(…) (wiki-core/fe/10-observability.md §3, §4).
    provideCoreObservability(),
    ...provideDauRaLoiTheoMoiTruong(environment.production),
    provideZonelessChangeDetection(),
    provideRouter(routes),
    // Chuyển trang, chỉ chiều vào (ADR-0173 phương án F): logic ở core/navigation/chuyen-trang.ts, một lời gọi ở đây.
    provideChuyenTrang(),
    // Nghe Router.events từ lúc khởi động để bắt lần điều hướng hỏng vì không tải được phần mã
    // (quy-uoc/fe-routing-guard.md §8.1). Phải sống TRƯỚC lần điều hướng đầu tiên.
    provideAppInitializer(() => {
      inject(LoiTaiPhanMaService);
    }),

    // Chuỗi interceptor FE — định nghĩa gốc: fe-api-client.md §2. Đúng thứ tự này, không thêm cái thứ tư.
    provideHttpClient(withInterceptors([authInterceptor, loadingInterceptor, errorInterceptor])),
    // Lỗi do tầng core/ tự hiện (interceptor, tải phần mã hỏng) → hộp thông báo lỗi (ADR-0142 quyết định 3).
    { provide: BEN_HIEN_LOI, useExisting: HienLoiBangHopService },
    { provide: API_BASE_URL, useValue: environment.apiBaseUrl },

    // Seam — đường dẫn thật của dự án này (guard thật từ F2, quy-uoc/fe-routing-guard.md §6).
    provideCoreRoutes({
      dangNhap: '/dang-nhap',
      doiMatKhauBatBuoc: '/doi-mat-khau-bat-buoc',
      khongCoQuyen: '/khong-co-quyen',
      sauDangNhap: '/trang-chu',
    }),

    // Tên sản phẩm — hậu tố <title> (CoreTitleStrategy) và vùng thương hiệu của AuthCard
    // (fe-architecture.md §2.5, Design/Screens/01-dang-nhap.md).
    provideCoreBranding({ name: 'Manager Green', shortName: 'MG' }),
    { provide: TitleStrategy, useClass: CoreTitleStrategy },

    // Trang chủ của dự án (seam CORE_HOME, ADR-0057): trang chủ nông nghiệp của module `nong-nghiep` (dashboard đơn vị, trang
    // Nông hộ) thay trang chào của Core. Trang chủ doanh thu của `trung-tam` vẫn nằm trong module đó, chỉ không còn được khai ở đây.
    provideCoreHome(TRANG_CHU_DU_AN),

    // i18n — F0 chỉ có tầng Core (public/i18n/); tầng dự án và đổi ngôn ngữ lúc chạy thuộc F2+.
    // Mục ngôn ngữ mang theo dữ liệu locale của nó: seam vừa cấp mã locale của app vừa đăng ký
    // dữ liệu locale cho pipe, nên tệp này KHÔNG làm lại hai việc đó (luật F36, ADR-0063 — cổng
    // F36 của scripts/fe-gate.sh đỏ nếu hai tên đó xuất hiện ngoài core/config/core-i18n.ts).
    provideCoreI18n(APP_I18N),
    // Không khai `lang`/`fallbackLang` ở đây: ngôn ngữ ban đầu và dự phòng đến từ
    // `CORE_I18N.defaultLanguage` ngay trên, do `provideDongBoNgonNgu` đặt — cùng chỗ gán `<html lang>`
    // (wiki-core/fe/08-i18n.md §7, §8).
    provideTranslateService({ loader: provideTranslateLoader(MultiSourceTranslateLoader) }),
    provideDongBoNgonNgu(),

    // Khởi động phiên — quy-uoc/fe-routing-guard.md §3.6: hai GET song song, app render sau khi
    // CẢ HAI về. Lỗi trong TỪNG nhánh không được chặn app render — catchError ở ĐÂY, không
    // trong AuthService/XsrfTokenStore (mẫu gốc).
    provideAppInitializer(() => {
      const xsrf = inject(XsrfTokenStore);
      const auth = inject(AuthService);
      return forkJoin([
        xsrf.lamMoi().pipe(catchError(() => of(null))),
        auth.napPhienKhoiDong().pipe(catchError(() => of(null))),
      ]);
    }),
  ],
};
