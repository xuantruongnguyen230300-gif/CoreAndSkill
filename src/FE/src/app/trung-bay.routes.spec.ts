import { provideZonelessChangeDetection, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';

import { routes } from './app.routes';
import { AuthService } from './core/auth/auth.service';
import { CORE_ROUTES } from './core/config/core-routes';
import { TRUNG_BAY_ROUTES } from './trung-bay.routes';
import { TRUNG_BAY_ROUTES as TUYEN_BAN_SAN_XUAT } from './trung-bay.routes.production';

/**
 * Tuyến của trang trưng bày (ADR-0131 quyết định 15, luật F68). Kiểm hành vi: tuyến nằm NGOÀI
 * `authGuard` — người chưa đăng nhập vào được —, `loadComponent` chạy thật, và bản thay thế của build
 * production là mảng rỗng. Việc `production` thật sự thay tệp do hai lệnh kiểm của quyết định 15 canh,
 * không phải spec.
 */
describe('trung-bay.routes — tuyến /trung-bay', () => {
  let router: Router;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideRouter(routes),
        {
          provide: AuthService,
          useValue: {
            daDangNhap: signal(false),
            phaiDoiMatKhau: signal(false),
            laVanHanhHeThong: signal(false),
            coQuyen: () => false,
          },
        },
        {
          provide: CORE_ROUTES,
          useValue: {
            dangNhap: '/dang-nhap',
            doiMatKhauBatBuoc: '/doi-mat-khau-bat-buoc',
            khongCoQuyen: '/khong-co-quyen',
            sauDangNhap: '/trang-chu',
          },
        },
      ],
    });
    router = TestBed.inject(Router);
  });

  it('chưa đăng nhập, mở /trung-bay → ở lại /trung-bay, không bị đẩy về trang đăng nhập', async () => {
    await router.navigateByUrl('/trung-bay');

    expect(router.url).toBe('/trung-bay');
  });

  it('tuyến nằm ngoài khung ứng dụng: không có tuyến cha mang guard', async () => {
    await router.navigateByUrl('/trung-bay');

    const cacTuyen = router.routerState.snapshot.root.firstChild?.pathFromRoot ?? [];
    const coGuard = cacTuyen.some((s) => (s.routeConfig?.canActivate?.length ?? 0) > 0);
    expect(coGuard).toBe(false);
  });

  it('khai đúng một tuyến, tên path là trung-bay, và loadComponent tải ra một lớp component', async () => {
    expect(TRUNG_BAY_ROUTES).toHaveLength(1);
    const [tuyen] = TRUNG_BAY_ROUTES;
    expect(tuyen.path).toBe('trung-bay');
    const thanhPhan = await (tuyen.loadComponent as () => Promise<unknown>)();
    expect(typeof thanhPhan).toBe('function');
  });

  it('bản thay thế của build production xuất mảng rỗng', () => {
    expect(TUYEN_BAN_SAN_XUAT).toEqual([]);
  });
});
