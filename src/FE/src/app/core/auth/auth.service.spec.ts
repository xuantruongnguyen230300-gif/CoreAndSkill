import localeVi from '@angular/common/locales/vi';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import {
  TranslateLoader,
  TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, firstValueFrom, of } from 'rxjs';

import { provideCoreI18n } from '../config/core-i18n';
import { AuthService } from './auth.service';
import { XsrfTokenStore } from './xsrf-token.store';
import { MenuStore } from '../menu/menu.store';
import { BenHienLoiGhiLai, provideBenHienLoiGhiLai } from '../hien-loi/ben-hien-loi.testing';
import { ToastService } from '../toast/toast.service';
import { errorInterceptor } from '../interceptors/error.interceptor';
import { CORE_ROUTES } from '../config/core-routes';
import { PhienDto } from './phien.dto';
import { NguoiDungHienTai } from './nguoi-dung-hien-tai.model';
import { sangNguoiDungHienTai } from './phien.mapper';
import { KHOA_BAO_TAB_PHIEN_KET_THUC } from './tab-session-broadcast.service';

class FakeTranslateLoader extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({});
  }
}

const PHIEN_DTO: PhienDto = {
  id: 'u-1',
  userName: 'an.nv',
  email: 'an.nv@vd.vn',
  fullName: 'Nguyễn Văn An',
  roles: ['Quản trị hệ thống'],
  permissions: ['core.user.read', 'core.user.update'],
  mustChangePassword: false,
  isSystemOperator: false,
  sessionMinutes: 30,
  preferredLanguage: 'vi',
  tenantCode: 'SO-GD',
  tenantName: 'Sở Giáo dục và Đào tạo',
  workingTenant: false,
};

describe('AuthService', () => {
  let service: AuthService;
  let httpMock: HttpTestingController;
  let xsrf: XsrfTokenStore;
  let menu: MenuStore;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        // Chuỗi thật (không chỉ HttpClient trần) để 401 của napPhienKhoiDong/dangXuat đi đúng
        // nhánh BO_QUA_HET_PHIEN của errorInterceptor — đúng hệ đang chạy thật, không mô phỏng tay.
        provideHttpClient(withInterceptors([errorInterceptor])),
        // Lỗi tầng core/ đi cổng BEN_HIEN_LOI (ADR-0142) — spec ghi lại, không mở hộp.
        provideBenHienLoiGhiLai(),
        provideHttpClientTesting(),
        provideRouter([]),
        provideCoreI18n({
          languages: [
            {
              code: 'vi',
              nativeName: 'Tiếng Việt',
              dateTimeFormat: 'HH:mm dd/MM/y',
              localeData: localeVi,
            },
          ],
          defaultLanguage: 'vi',
          sources: ['/i18n/'],
        }),
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(FakeTranslateLoader),
        }),
        {
          provide: CORE_ROUTES,
          useValue: {
            dangNhap: '/dang-nhap',
            doiMatKhauBatBuoc: '/doi-mat-khau-bat-buoc',
            khongCoQuyen: '/khong-co-quyen',
            sauDangNhap: '/',
          },
        },
      ],
    });
    service = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);
    xsrf = TestBed.inject(XsrfTokenStore);
    menu = TestBed.inject(MenuStore);
  });

  afterEach(() => httpMock.verify());

  it('daDangNhap() và coQuyen() mặc định false/không có quyền nào', () => {
    expect(service.daDangNhap()).toBe(false);
    expect(service.coQuyen('core.user.read')).toBe(false);
  });

  describe('napPhienKhoiDong() — lời gọi me DUY NHẤT lúc daDangNhap() còn false', () => {
    it('me trả 200 → nạp người dùng, quyền đọc được từ tập permissions', async () => {
      const xong = firstValueFrom(service.napPhienKhoiDong());

      httpMock
        .expectOne('/core/auth/me')
        .flush({ success: true, data: PHIEN_DTO, error: null, traceId: 't-me' });
      await xong;

      expect(service.daDangNhap()).toBe(true);
      expect(service.nguoiDung()?.fullName).toBe('Nguyễn Văn An');
      expect(service.coQuyen('core.user.update')).toBe(true);
      expect(service.coQuyen('core.user.delete')).toBe(false);
    });

    it('me trả 401 → giữ null, KHÔNG lỗi ra ngoài (401 là trạng thái bình thường lúc khởi động)', async () => {
      const xong = firstValueFrom(service.napPhienKhoiDong());

      httpMock.expectOne('/core/auth/me').flush(
        {
          success: false,
          data: null,
          error: {
            code: 'CORE.AUTH.NOT_AUTHENTICATED',
            type: 'Unauthorized',
            message: 'x',
            messageParams: null,
            fieldErrors: null,
          },
          traceId: 't-401',
        },
        { status: 401, statusText: 'Unauthorized' },
      );

      // Phải resolve, không reject: 401 lúc khởi động không được lỗi ra ngoài.
      await expect(xong).resolves.toBeUndefined();
      expect(service.daDangNhap()).toBe(false);
    });

    it('me trả lỗi khác 401 → ném tiếp cho nơi gọi (app.config.ts tự bọc catchError)', async () => {
      const ketQua = firstValueFrom(service.napPhienKhoiDong());

      httpMock.expectOne('/core/auth/me').flush(null, { status: 500, statusText: 'Server Error' });

      // Phải reject, không resolve: lỗi khác 401 được ném tiếp cho nơi gọi.
      const err: unknown = await ketQua.then(
        () => undefined,
        (e: unknown) => e,
      );
      expect(err).toBeTruthy();
      expect(service.daDangNhap()).toBe(false);
    });
  });

  describe('dangNhap()', () => {
    it('login 200 → nạp người dùng TỪ RESPONSE (không gọi lại me), rồi lấy lại token XSRF', () => {
      let xong = false;
      service
        .dangNhap({ tenantCode: 'SO-GD', userName: 'an.nv', password: '***' })
        .subscribe(() => {
          xong = true;
        });

      // Cả pipeline chạy đồng bộ trên HttpClientTesting — không cần done()/fakeAsync.
      httpMock
        .expectOne('/core/auth/login')
        .flush({ success: true, data: PHIEN_DTO, error: null, traceId: 't-login' });
      httpMock.expectNone('/core/auth/me');

      httpMock
        .expectOne('/core/antiforgery/token')
        .flush({ success: true, data: { token: 'token-moi' }, error: null, traceId: 't-xsrf' });

      expect(xong).toBe(true);
      expect(service.daDangNhap()).toBe(true);
      expect(xsrf.token()).toBe('token-moi');
    });

    // F43 — màn đăng nhập tự hiện lỗi ở khu lỗi của mình: request nối tiếp trong cùng luồng cũng tắt toast.
    it('lời gọi lấy token XSRF trong dangNhap() mang cờ MAN_TU_HIEN_LOI', () => {
      const lamMoi = vi.spyOn(xsrf, 'lamMoi');
      service.dangNhap({ tenantCode: 'SO-GD', userName: 'an.nv', password: '***' }).subscribe();
      httpMock
        .expectOne('/core/auth/login')
        .flush({ success: true, data: PHIEN_DTO, error: null, traceId: 't-login' });

      expect(lamMoi).toHaveBeenCalledExactlyOnceWith({ manTuHienLoi: true });
      httpMock.expectOne('/core/antiforgery/token').flush({
        success: true,
        data: { token: 'token-moi' },
        error: null,
        traceId: 't-xsrf',
      });
    });

    it('mất mạng ở bước lấy token → lỗi về màn, KHÔNG mở hộp lỗi', () => {
      const hopLoi = TestBed.inject(BenHienLoiGhiLai);
      let loi: unknown = null;
      service
        .dangNhap({ tenantCode: 'SO-GD', userName: 'an.nv', password: '***' })
        .subscribe({ error: (e: unknown) => (loi = e) });
      httpMock
        .expectOne('/core/auth/login')
        .flush({ success: true, data: PHIEN_DTO, error: null, traceId: 't-login' });

      httpMock.expectOne('/core/antiforgery/token').error(new ProgressEvent('error'));

      expect(loi).not.toBeNull();
      expect(hopLoi.daHien).toHaveLength(0);
    });
  });

  describe('dangXuat()', () => {
    beforeEach(() => localStorage.removeItem(KHOA_BAO_TAB_PHIEN_KET_THUC));
    afterEach(() => localStorage.removeItem(KHOA_BAO_TAB_PHIEN_KET_THUC));

    it('logout 200 → dọn phiên, lấy lại token XSRF, VÀ báo các tab khác qua localStorage', () => {
      xacLapPhienGia(service);
      let xong = false;
      service.dangXuat().subscribe(() => (xong = true));

      httpMock
        .expectOne('/core/auth/logout')
        .flush({ success: true, data: null, error: null, traceId: 't-out' });
      expect(service.daDangNhap()).toBe(false);
      expect(localStorage.getItem(KHOA_BAO_TAB_PHIEN_KET_THUC)).not.toBeNull();
      // Token mới phải về TRƯỚC khi nơi gọi được báo xong (rồi mới điều hướng) — fe-api-client.md §2.1.
      expect(xong, 'chưa có token mới thì chưa được báo xong').toBe(false);

      httpMock
        .expectOne('/core/antiforgery/token')
        .flush({ success: true, data: { token: 't2' }, error: null, traceId: 't-xsrf2' });
      expect(xong).toBe(true);
      expect(xsrf.token()).toBe('t2');
    });

    it('logout 200 nhưng lấy token XSRF lỗi → VẪN đăng xuất xong, không ném lỗi ra nơi gọi', () => {
      xacLapPhienGia(service);
      let xong = false;
      let loi = false;
      service.dangXuat().subscribe({ next: () => (xong = true), error: () => (loi = true) });

      httpMock
        .expectOne('/core/auth/logout')
        .flush({ success: true, data: null, error: null, traceId: 't-out' });
      httpMock
        .expectOne('/core/antiforgery/token')
        .flush(null, { status: 500, statusText: 'Server Error' });

      expect(loi).toBe(false);
      expect(xong).toBe(true);
      expect(service.daDangNhap()).toBe(false);
    });

    it('logout 401 → VẪN coi là đã đăng xuất (phiên có thể đã hết trước khi bấm)', () => {
      xacLapPhienGia(service);
      let loi = false;
      let xong = false;
      service.dangXuat().subscribe({ next: () => (xong = true), error: () => (loi = true) });

      httpMock.expectOne('/core/auth/logout').flush(
        {
          success: false,
          data: null,
          error: {
            code: 'CORE.AUTH.NOT_AUTHENTICATED',
            type: 'Unauthorized',
            message: 'x',
            messageParams: null,
            fieldErrors: null,
          },
          traceId: 't-401',
        },
        { status: 401, statusText: 'Unauthorized' },
      );

      expect(loi).toBe(false);
      expect(service.daDangNhap()).toBe(false);
      expect(xong).toBe(false);
      httpMock
        .expectOne('/core/antiforgery/token')
        .flush({ success: true, data: { token: 't3' }, error: null, traceId: 't-xsrf3' });
      expect(xong).toBe(true);
    });

    it('logout hỏng kiểu khác (500) → KHÔNG dọn trạng thái, lỗi ném ra để màn giữ nguyên', () => {
      xacLapPhienGia(service);
      let loi = false;
      let xong = false;
      service.dangXuat().subscribe({ next: () => (xong = true), error: () => (loi = true) });

      httpMock
        .expectOne('/core/auth/logout')
        .flush(null, { status: 500, statusText: 'Server Error' });

      expect(xong).toBe(false);
      expect(loi).toBe(true);
      expect(service.daDangNhap()).toBe(true);
    });
  });

  describe('lamMoiQuyen() — 403 CORE.AUTH.FORBIDDEN', () => {
    it('gọi lại me, thay tập quyền, VÀ nạp lại menu BỎ QUA CACHE trong cùng bước', () => {
      xacLapPhienGia(service);
      // userId không đổi giữa hai lần — phải qua thuLai() (xoá cache rồi mới nạp), KHÔNG
      // phải lamMoi() thẳng, nếu không menu cũ trong cache sẽ được trả lại nguyên (07-auth-identity.md §5.4).
      const thuLaiMenuSpy = vi.spyOn(menu, 'thuLai').mockReturnValue(undefined as never);
      service.lamMoiQuyen();

      const req = httpMock.expectOne('/core/auth/me');
      req.flush({
        success: true,
        data: { ...PHIEN_DTO, permissions: ['core.user.read'] },
        error: null,
        traceId: 't-refresh',
      });

      expect(service.coQuyen('core.user.read')).toBe(true);
      expect(service.coQuyen('core.user.update')).toBe(false);
      expect(thuLaiMenuSpy).toHaveBeenCalledWith('u-1');
    });
  });

  describe('tab lấy lại focus', () => {
    function hienTab(): void {
      vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('visible');
      document.dispatchEvent(new Event('visibilitychange'));
    }

    it('đã đăng nhập → làm mới quyền + menu; lần hiện lại trong khoảng ngắn không gọi lại', () => {
      vi.useFakeTimers({
        toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'Date'],
      });
      vi.setSystemTime(new Date(2026, 9, 6, 8, 0, 0));
      try {
        xacLapPhienGia(service);
        const thuLaiMenuSpy = vi.spyOn(menu, 'thuLai').mockReturnValue(undefined as never);
        hienTab();
        httpMock
          .expectOne('/core/auth/me')
          .flush({ success: true, data: PHIEN_DTO, error: null, traceId: 't1' });
        expect(thuLaiMenuSpy).toHaveBeenCalledWith('u-1');

        vi.advanceTimersByTime(5_000);
        document.dispatchEvent(new Event('visibilitychange'));
        httpMock.expectNone('/core/auth/me');

        vi.advanceTimersByTime(31_000);
        document.dispatchEvent(new Event('visibilitychange'));
        httpMock
          .expectOne('/core/auth/me')
          .flush({ success: true, data: PHIEN_DTO, error: null, traceId: 't2' });
      } finally {
        vi.useRealTimers();
      }
    });

    it('chưa đăng nhập → không gọi me', () => {
      hienTab();
      httpMock.expectNone('/core/auth/me');
    });
  });

  describe('lamMoiPhien()', () => {
    it('gọi lại me và KHÔNG nạp lại menu (không phải nhánh lamMoiQuyen)', async () => {
      xacLapPhienGia(service);
      const lamMoiMenuSpy = vi.spyOn(menu, 'lamMoi').mockReturnValue(undefined as never);

      const promise = service.lamMoiPhien();
      httpMock
        .expectOne('/core/auth/me')
        .flush({ success: true, data: PHIEN_DTO, error: null, traceId: 't' });
      await promise;

      expect(lamMoiMenuSpy).not.toHaveBeenCalled();
    });

    it('napLaiMenu: true → gọi lại me, rồi nạp lại menu BỎ QUA CACHE', async () => {
      xacLapPhienGia(service);
      const thuLaiMenuSpy = vi.spyOn(menu, 'thuLai').mockReturnValue(undefined as never);

      const promise = service.lamMoiPhien({ napLaiMenu: true });
      httpMock
        .expectOne('/core/auth/me')
        .flush({ success: true, data: PHIEN_DTO, error: null, traceId: 't' });
      await promise;

      expect(thuLaiMenuSpy).toHaveBeenCalledExactlyOnceWith('u-1');
    });

    it('napLaiMenu: true khi đang có lời gọi me cũ → HUỶ lời gọi cũ, gửi lại, menu nạp theo lời gọi mới', async () => {
      xacLapPhienGia(service);
      const thuLaiMenuSpy = vi.spyOn(menu, 'thuLai').mockReturnValue(undefined as never);
      void service.lamMoiPhien();
      const cu = httpMock.expectOne('/core/auth/me');

      const promise = service.lamMoiPhien({ napLaiMenu: true });

      expect(cu.cancelled).toBe(true);
      httpMock
        .expectOne('/core/auth/me')
        .flush({ success: true, data: PHIEN_DTO, error: null, traceId: 't' });
      await promise;
      expect(thuLaiMenuSpy).toHaveBeenCalledExactlyOnceWith('u-1');
    });

    it('mustChangePassword = true → điều hướng lại URL hiện tại để guard chạy lại', async () => {
      xacLapPhienGia(service);
      const router = TestBed.inject(Router);
      const navSpy = vi.spyOn(router, 'navigateByUrl').mockReturnValue(undefined as never);

      const promise = service.lamMoiPhien();
      httpMock.expectOne('/core/auth/me').flush({
        success: true,
        data: { ...PHIEN_DTO, mustChangePassword: true },
        error: null,
        traceId: 't',
      });
      await promise;

      expect(navSpy).toHaveBeenCalledWith(router.url, { onSameUrlNavigation: 'reload' });
    });
  });

  describe('vaoDonVi() / thoatDonVi() — chế độ làm việc trong một đơn vị (tenants.md §7)', () => {
    const PHIEN_LAM_VIEC: PhienDto = {
      ...PHIEN_DTO,
      isSystemOperator: true,
      tenantCode: 'sgd',
      tenantName: 'Sở Giáo dục',
      workingTenant: true,
    };

    it('vaoDonVi: POST …/{id}/enter không thân → nạp lại me và menu bỏ qua cache; phiên mang workingTenant', async () => {
      xacLapPhienGia(service);
      const thuLaiMenuSpy = vi.spyOn(menu, 'thuLai').mockReturnValue(undefined as never);

      const xong = firstValueFrom(service.vaoDonVi('d-1'), { defaultValue: undefined });
      const enter = httpMock.expectOne('/core/system/tenants/d-1/enter');
      expect(enter.request.method).toBe('POST');
      expect(enter.request.body).toBeNull();
      enter.flush({ success: true, data: null, error: null, traceId: 't-e' });
      httpMock
        .expectOne('/core/auth/me')
        .flush({ success: true, data: PHIEN_LAM_VIEC, error: null, traceId: 't-me' });
      await xong;

      expect(service.nguoiDung()?.workingTenant).toBe(true);
      expect(service.nguoiDung()?.tenantName).toBe('Sở Giáo dục');
      expect(thuLaiMenuSpy).toHaveBeenCalledExactlyOnceWith('u-1');
    });

    it('thoatDonVi: POST …/leave → nạp lại me và menu; phiên hết workingTenant', async () => {
      (service as unknown as { _nguoiDung: { set: (v: NguoiDungHienTai) => void } })[
        '_nguoiDung'
      ].set(sangNguoiDungHienTai(PHIEN_LAM_VIEC));
      const thuLaiMenuSpy = vi.spyOn(menu, 'thuLai').mockReturnValue(undefined as never);

      const xong = firstValueFrom(service.thoatDonVi(), { defaultValue: undefined });
      httpMock
        .expectOne('/core/system/tenants/leave')
        .flush({ success: true, data: null, error: null, traceId: 't-l' });
      httpMock
        .expectOne('/core/auth/me')
        .flush({ success: true, data: PHIEN_DTO, error: null, traceId: 't-me' });
      await xong;

      expect(service.nguoiDung()?.workingTenant).toBe(false);
      expect(thuLaiMenuSpy).toHaveBeenCalledExactlyOnceWith('u-1');
    });

    it('vaoDonVi lỗi 422 CORE.TENANT.INACTIVE → toast lỗi chuẩn, KHÔNG nạp lại me/menu, phiên giữ nguyên', async () => {
      xacLapPhienGia(service);
      const hopLoi = TestBed.inject(BenHienLoiGhiLai);
      const toast = TestBed.inject(ToastService);
      const thuLaiMenuSpy = vi.spyOn(menu, 'thuLai').mockReturnValue(undefined as never);

      const ketQua = firstValueFrom(service.vaoDonVi('d-1')).then(
        () => 'xong',
        () => 'loi',
      );
      httpMock.expectOne('/core/system/tenants/d-1/enter').flush(
        {
          success: false,
          data: null,
          error: {
            code: 'CORE.TENANT.INACTIVE',
            type: 'BusinessRule',
            message: 'x',
            messageParams: null,
            fieldErrors: null,
          },
          traceId: 't-in',
        },
        { status: 422, statusText: 'Unprocessable Entity' },
      );

      expect(await ketQua).toBe('loi');
      expect(toast.danhSach().at(-1)?.tone).toBe('loi');
      expect(hopLoi.daHien).toHaveLength(0);
      expect(service.nguoiDung()?.workingTenant).toBe(false);
      expect(thuLaiMenuSpy).not.toHaveBeenCalled();
      httpMock.expectNone('/core/auth/me');
    });
  });

  it('donPhien() xoá người dùng VÀ dọn menu', () => {
    xacLapPhienGia(service);
    const donMenuSpy = vi.spyOn(menu, 'donPhien').mockReturnValue(undefined as never);

    service.donPhien();

    expect(service.daDangNhap()).toBe(false);
    expect(donMenuSpy).toHaveBeenCalled();
  });
});

function xacLapPhienGia(service: AuthService): void {
  (service as unknown as { _nguoiDung: { set: (v: NguoiDungHienTai) => void } })['_nguoiDung'].set(
    sangNguoiDungHienTai(PHIEN_DTO),
  );
}
