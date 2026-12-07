import { provideBoQuaThongBao } from '../notifications/notifications.testing';
import localeVi from '@angular/common/locales/vi';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { CdkScrollable } from '@angular/cdk/scrolling';
import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { Router, provideRouter } from '@angular/router';
import {
  TranslateLoader,
  TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, Subject, of, throwError } from 'rxjs';

import { provideCoreI18n } from '../../core/config/core-i18n';
import { AuthService } from '../../core/auth/auth.service';
import { CORE_BRANDING } from '../../core/config/core-branding';
import { CORE_ROUTES } from '../../core/config/core-routes';
import { ApiFailureError } from '../../core/http/api-result.model';
import { errorInterceptor } from '../../core/interceptors/error.interceptor';
import { MenuStore } from '../../core/menu/menu.store';
import { ThemeService } from '../../core/theme/theme.service';
import {
  BenHienLoiGhiLai,
  provideBenHienLoiGhiLai,
} from '../../core/hien-loi/ben-hien-loi.testing';
import { UnsavedChangesService } from '../../core/unsaved-changes/unsaved-changes.service';
import { CoreSidenav } from '../../shared/components/app-shell/public-api';
import { choChuyenDongXong, laDangRa } from '../../shared/components/chuyen-dong.testing';
import { ThanhTaiKhoanComponent } from './thanh-tai-khoan/thanh-tai-khoan.component';
import { toIconName } from '../../shared/components/icon/public-api';
import { ShellComponent } from './shell.component';
import { datKhungRong } from './khung-rong.testing';

datKhungRong();

class FakeTranslateLoader extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({});
  }
}

const LOI_500 = {
  success: false,
  data: null,
  error: {
    code: 'CORE.INTERNAL',
    type: 'internal',
    message: 'x',
    messageParams: null,
    fieldErrors: null,
  },
  traceId: 't-loi',
};

/** Chỉ phần `ShellComponent` đọc — phiên đã có người dùng (authGuard đã qua). */
const authGia = {
  nguoiDung: signal({ id: 'u-1', fullName: 'A', userName: 'a', email: 'a@x', tenantName: 'T' }),
  dangXuat: () => of(undefined),
};

/** Tệp dịch về MUỘN — khung đã dựng xong trước khi bảng dịch có mặt (V-01). */
const tepDichCham = new Subject<TranslationObject>();

class LoaderCham extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return tepDichCham;
  }
}

@Component({ selector: 'app-trong', template: '' })
class TrongComponent {}

describe('ShellComponent — bảng dịch về muộn (V-01)', () => {
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [ShellComponent],
      providers: [
        provideBoQuaThongBao(),
        provideZonelessChangeDetection(),
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([{ path: 'a', title: 'trang.a', component: TrongComponent }]),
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
          loader: provideTranslateLoader(LoaderCham),
        }),
        { provide: AuthService, useValue: authGia },
        { provide: CORE_BRANDING, useValue: { name: 'X', shortName: 'X' } },
        {
          provide: CORE_ROUTES,
          useValue: {
            dangNhap: '/dang-nhap',
            doiMatKhauBatBuoc: '/doi',
            khongCoQuyen: '/403',
            sauDangNhap: '/',
          },
        },
      ],
    });
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('nút tài khoản và nhãn menu đổi sang câu đã dịch khi bảng dịch về', async () => {
    await TestBed.inject(Router).navigateByUrl('/a');
    const fixture = TestBed.createComponent(ShellComponent);
    httpMock.expectOne('/core/meta/menu').flush({
      success: true,
      data: [
        {
          id: '1',
          parentId: null,
          code: 'trang-chu',
          labelKey: 'menu.trangChu',
          icon: null,
          route: '/trang-chu',
          displayOrder: 10,
        },
      ],
      error: null,
      traceId: 't-1',
    });
    fixture.detectChanges();
    await fixture.whenStable();

    tepDichCham.next({
      hoSo: { tieuDe: 'Hồ sơ' },
      xacThuc: { dangXuat: 'Đăng xuất' },
      trang: { a: 'Trang A' },
      menu: { trangChu: 'Trang chủ' },
    });
    tepDichCham.complete();
    fixture.detectChanges();
    await fixture.whenStable();

    // Menu tài khoản nay ở vùng cuối thanh đầu của khung sản phẩm (core-topbar sinh từ NXT chỉ có khe).
    const topbar = fixture.debugElement.query(By.directive(ThanhTaiKhoanComponent))
      .componentInstance as ThanhTaiKhoanComponent;
    const sidenav = fixture.debugElement.query(By.directive(CoreSidenav))
      .componentInstance as CoreSidenav;
    expect(topbar.accountItems().map((m) => m.label)).toStrictEqual(['Hồ sơ', 'Đăng xuất']);
    // Design/Icons.md §5.5: input `icon` nhận TÊN TRẦN trong bộ SAP-icons của Core — Hồ sơ `account`, Đăng xuất `log`.
    expect(topbar.accountItems().map((m) => m.icon)).toStrictEqual(['account', 'log']);
    // Khu tài khoản của thanh trên không tự dựng tiêu đề trang: tiêu đề do `core-page-header` cấp 1 vào thẻ (ADR-0172).
    expect('title' in topbar).toBe(false);
    expect((fixture.nativeElement as HTMLElement).querySelector('.topbar__tieu-de')).toBeNull();
    expect(sidenav.items().map((m) => m.label)).toStrictEqual(['Trang chủ']);
  });

  it('icon menu từ máy chủ: tên trần trong bộ icon ra đúng một icon ở dải; tiền tố `pi-` thì không icon', async () => {
    await TestBed.inject(Router).navigateByUrl('/a');
    const fixture = TestBed.createComponent(ShellComponent);
    const muc = (id: string, icon: string): unknown => ({
      id,
      parentId: null,
      code: id,
      labelKey: `menu.${id}`,
      icon,
      route: `/${id}`,
      displayOrder: 10,
    });
    httpMock.expectOne('/core/meta/menu').flush({
      success: true,
      data: [muc('a1', 'group'), muc('a2', 'home'), muc('a3', 'pi-group')],
      error: null,
      traceId: 't-icon',
    });
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const icons = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll('core-sidenav a .core-sidenav__icon'),
    );
    expect(icons.length).toBe(2);
    expect(icons.map((i) => i.getAttribute('data-icon'))).toStrictEqual(['group', 'home']);
    for (const i of icons) {
      expect(i.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
    }
  });

  it('toIconName (shell gọi cho icon của máy chủ): giữ tên trần có trong bộ, bỏ tên lạ và rỗng', () => {
    // Hợp đồng meta-menu.md §1.3: tên SAP-icons vẽ thẳng; tên Tabler cũ (`users`) là tên lạ — không ánh xạ.
    expect(toIconName('group')).toBe('group');
    expect(toIconName('users')).toBeNull();
    expect(toIconName('pi-group')).toBeNull();
    expect(toIconName('icon icon-group')).toBeNull();
    expect(toIconName('')).toBeNull();
    expect(toIconName(null)).toBeNull();
  });
});

describe('ShellComponent — khung', () => {
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [ShellComponent],
      providers: [
        provideBoQuaThongBao(),
        provideZonelessChangeDetection(),
        provideHttpClient(),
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
        { provide: AuthService, useValue: authGia },
        { provide: CORE_BRANDING, useValue: { name: 'X', shortName: 'X' } },
        {
          provide: CORE_ROUTES,
          useValue: {
            dangNhap: '/dang-nhap',
            doiMatKhauBatBuoc: '/doi',
            khongCoQuyen: '/403',
            sauDangNhap: '/',
          },
        },
      ],
    });
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  async function dung(): Promise<ComponentFixture<ShellComponent>> {
    const fixture = TestBed.createComponent(ShellComponent);
    httpMock
      .expectOne('/core/meta/menu')
      .flush({ success: true, data: [], error: null, traceId: 't' });
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    return fixture;
  }

  it('Footer ở đáy dải điều hướng (biến thể sidebar, ngoài <nav>); không còn Footer sau main', async () => {
    const fixture = await dung();

    const goc = fixture.nativeElement as HTMLElement;
    const footer = goc.querySelector('core-sidenav core-footer footer');
    expect(footer).not.toBeNull();
    expect(footer?.classList.contains('footer--sidebar')).toBe(true);
    expect(footer?.closest('nav')).toBeNull();
    expect(goc.querySelectorAll('footer').length).toBe(1);
    expect(goc.querySelector('main ~ core-footer')).toBeNull();
  });

  it('thu gọn dải được ghi nhớ theo máy: đọc lúc dựng khung, ghi khi người dùng đổi', async () => {
    localStorage.setItem('sidenav.collapsed', 'true');
    try {
      const fixture = await dung();
      const dai = fixture.debugElement.query(By.directive(CoreSidenav))
        .componentInstance as CoreSidenav;
      expect(dai.collapsed()).toBe(true);

      fixture.debugElement
        .query(By.directive(CoreSidenav))
        .triggerEventHandler('collapsedChange', false);

      expect(localStorage.getItem('sidenav.collapsed')).toBe('false');
    } finally {
      localStorage.removeItem('sidenav.collapsed');
    }
  });

  // Thay ca `scrolled` của bản cũ (AppShell.md hành vi 17: thanh trên thôi có bóng, vùng cuộn thôi phát cuộn cho
  // khung) bằng ca của hành vi 15: `main` là vùng cuộn dọc duy nhất của khung và đăng ký `cdkScrollable`.
  it('main là vùng cuộn dọc của khung và đăng ký cdkScrollable để lớp nổi đóng khi cuộn', async () => {
    const fixture = await dung();

    const goc = fixture.nativeElement as HTMLElement;
    const main = goc.querySelector<HTMLElement>('main')!;
    const cuon = fixture.debugElement.query(By.directive(CdkScrollable));
    expect(cuon?.nativeElement).toBe(main);
    expect(getComputedStyle(main).overflowY).toBe('auto');
    expect(goc.querySelectorAll('main').length).toBe(1);
  });
});

describe('ShellComponent — menu', () => {
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      animationsEnabled: true, // `animate.leave` tắt sẵn trong TestBed (ADR-0173 qđ 10)
      imports: [ShellComponent],
      providers: [
        provideBoQuaThongBao(),
        provideZonelessChangeDetection(),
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
        { provide: AuthService, useValue: authGia },
        { provide: CORE_BRANDING, useValue: { name: 'X', shortName: 'X' } },
        {
          provide: CORE_ROUTES,
          useValue: {
            dangNhap: '/dang-nhap',
            doiMatKhauBatBuoc: '/doi',
            khongCoQuyen: '/403',
            sauDangNhap: '/',
          },
        },
      ],
    });
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  // 500 thuộc lớp lỗi xuyên suốt: hộp lỗi kèm traceId dù request menu mang MAN_TU_HIEN_LOI;
  // `core-sidenav` vẫn tự hiện trạng thái `error` + Thử lại.
  it('menu lỗi 500 → dải điều hướng ở trạng thái error, bấm Thử lại thì tải lại menu; hộp lỗi kèm traceId', async () => {
    const fixture = TestBed.createComponent(ShellComponent);
    const menu = TestBed.inject(MenuStore);
    const hopLoi = TestBed.inject(BenHienLoiGhiLai);

    httpMock
      .expectOne('/core/meta/menu')
      .flush(LOI_500, { status: 500, statusText: 'Server Error' });
    fixture.detectChanges();
    await fixture.whenStable();

    expect(menu.state()).toBe('error');
    expect(hopLoi.daHien.at(-1)?.traceId).toBe('t-loi');

    const nutThuLai = (fixture.nativeElement as HTMLElement).querySelector<HTMLButtonElement>(
      'core-sidenav .trang-thai-menu button',
    );
    expect(nutThuLai, 'Dải điều hướng phải hiện nút Thử lại ở trạng thái error').not.toBeNull();
    nutThuLai?.click();

    const req = httpMock.expectOne('/core/meta/menu');
    req.flush({
      success: true,
      data: [
        {
          id: '1',
          parentId: null,
          code: 'trang-chu',
          labelKey: 'menu.trang-chu',
          icon: null,
          route: '/trang-chu',
          displayOrder: 10,
        },
      ],
      error: null,
      traceId: 't-2',
    });

    expect(menu.state()).toBe('idle');
    expect(menu.items().length).toBe(1);
  });

  describe('mờ chéo khung giữ chỗ của menu với nội dung thay nó (ADR-0173, vai skeleton-crossfade)', () => {
    const goc = (f: ComponentFixture<ShellComponent>) => f.nativeElement as HTMLElement;
    const THANH_CONG = (data: unknown[]) => ({ success: true, data, error: null, traceId: 't' });
    const MUC = {
      id: '1',
      parentId: null,
      code: 'trang-chu',
      labelKey: 'menu.trang-chu',
      icon: null,
      route: '/trang-chu',
      displayOrder: 10,
    };

    async function dungDangTai() {
      const fixture = TestBed.createComponent(ShellComponent);
      document.body.appendChild(fixture.nativeElement);
      fixture.detectChanges();
      await fixture.whenStable();
      const dangTai = goc(fixture).querySelector<HTMLElement>('core-sidenav .trang-thai-menu')!;
      expect(dangTai, 'menu đang tải có khối trạng thái aria-busy').not.toBeNull();
      expect(dangTai.getAttribute('aria-busy')).toBe('true');
      return { fixture, dangTai };
    }

    it('menu về có mục: khối đang tải ra (inert, data-ra, rời luồng) rồi gỡ khỏi DOM', async () => {
      const { fixture, dangTai } = await dungDangTai();

      httpMock.expectOne('/core/meta/menu').flush(THANH_CONG([MUC]));
      fixture.detectChanges();
      await fixture.whenStable();

      expect(dangTai.isConnected, 'còn tới hết mờ ra').toBe(true);
      expect(laDangRa(dangTai)).toBe(true);
      expect(dangTai.style.position).toBe('absolute');
      expect(dangTai.hasAttribute('data-core-skeleton-ra')).toBe(true);
      await choChuyenDongXong();
      expect(dangTai.isConnected).toBe(false);
      expect(goc(fixture).querySelector('core-sidenav .trang-thai-menu')).toBeNull();
      fixture.nativeElement.remove();
    });

    it('menu lỗi: khối lỗi vào mờ (data-core-mo-vao + nhánh mờ thiết kế sẵn) và vẫn nhận tương tác; hết hoạt cảnh gỡ cả hai dấu; khối tải ra', async () => {
      const { fixture, dangTai } = await dungDangTai();

      httpMock
        .expectOne('/core/meta/menu')
        .flush(LOI_500, { status: 500, statusText: 'Server Error' });
      fixture.detectChanges();
      await fixture.whenStable();

      const loi = goc(fixture)
        .querySelector<HTMLElement>('core-sidenav .trang-thai-menu button')!
        .closest<HTMLElement>('.trang-thai-menu')!;
      expect(loi).not.toBe(dangTai);
      expect(loi.hasAttribute('data-core-mo-vao')).toBe(true);
      expect(loi.hasAttribute('data-core-fade')).toBe(true);
      expect(laDangRa(dangTai)).toBe(true);
      expect(loi.hasAttribute('inert'), 'nội dung đang vào nhận tương tác ngay (nút Thử lại)').toBe(
        false,
      );
      await choChuyenDongXong();
      expect(loi.hasAttribute('data-core-mo-vao')).toBe(false);
      expect(loi.hasAttribute('data-core-fade')).toBe(false);
      expect(dangTai.isConnected).toBe(false);
      fixture.nativeElement.remove();
    });

    it('menu rỗng: khối "trống" cũng vào mờ như khối lỗi', async () => {
      const { fixture } = await dungDangTai();

      httpMock.expectOne('/core/meta/menu').flush(THANH_CONG([]));
      fixture.detectChanges();
      await fixture.whenStable();

      const khoiTrong = [
        ...goc(fixture).querySelectorAll<HTMLElement>('core-sidenav .trang-thai-menu'),
      ].find((e) => !e.hasAttribute('aria-busy'));
      expect(khoiTrong, 'có khối trống').toBeDefined();
      expect(khoiTrong!.hasAttribute('data-core-mo-vao')).toBe(true);
      await choChuyenDongXong();
      fixture.nativeElement.remove();
    });

    it('đối chứng: menu về có mục thì không có khối nào mang dấu mờ vào (chỉ trạng thái lỗi, trống mới có)', async () => {
      const { fixture } = await dungDangTai();
      httpMock.expectOne('/core/meta/menu').flush(THANH_CONG([MUC]));
      fixture.detectChanges();
      await fixture.whenStable();
      expect(goc(fixture).querySelector('core-sidenav [data-core-mo-vao]')).toBeNull();
      await choChuyenDongXong();
      fixture.nativeElement.remove();
    });
  });
});

/**
 * Design/Screens/00-khung-ung-dung.md, bảng "Người dùng chọn → Khung làm gì" và §Trạng thái: đăng
 * xuất hỏng → ở lại màn, thử lại được, KHÔNG dọn trạng thái — kể cả lớp bảo vệ thay đổi chưa lưu mà
 * người dùng vừa đồng ý bỏ cho một lần rời trang RỒI KHÔNG XẢY RA (fe-routing-guard.md §4.1).
 */
describe('ShellComponent — đăng xuất hỏng sau khi đã chọn "Rời đi"', () => {
  let httpMock: HttpTestingController;
  const dangXuat = vi.fn();

  beforeEach(() => {
    dangXuat.mockClear();
    dangXuat.mockReturnValue(throwError(() => new ApiFailureError(null, 0)));
    TestBed.configureTestingModule({
      imports: [ShellComponent],
      providers: [
        provideBoQuaThongBao(),
        provideZonelessChangeDetection(),
        provideHttpClient(),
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
        { provide: AuthService, useValue: { nguoiDung: authGia.nguoiDung, dangXuat } },
        { provide: CORE_BRANDING, useValue: { name: 'X', shortName: 'X' } },
        {
          provide: CORE_ROUTES,
          useValue: {
            dangNhap: '/dang-nhap',
            doiMatKhauBatBuoc: '/doi',
            khongCoQuyen: '/403',
            sauDangNhap: '/',
          },
        },
      ],
    });
    httpMock = TestBed.inject(HttpTestingController);
  });

  it('đăng ký thay đổi chưa lưu còn sống, không điều hướng; bấm đăng xuất lại thì HỎI lại', async () => {
    const thayDoi = TestBed.inject(UnsavedChangesService);
    thayDoi.dangKy(() => true);
    const fixture = TestBed.createComponent(ShellComponent);
    httpMock
      .expectOne('/core/meta/menu')
      .flush({ success: true, data: [], error: null, traceId: 't' });
    const navigateSpy = vi
      .spyOn(TestBed.inject(Router), 'navigate')
      .mockReturnValue(undefined as never);
    const shell = fixture.componentInstance as unknown as { khiChonMucTaiKhoan(k: string): void };

    shell.khiChonMucTaiKhoan('dang-xuat');
    expect(thayDoi.dangHoi()).toBe(true);
    thayDoi.xacNhanRoiDi();
    await fixture.whenStable();

    expect(dangXuat).toHaveBeenCalledTimes(1);
    expect(navigateSpy).not.toHaveBeenCalled();
    expect(thayDoi.coThayDoiChuaLuu()).toBe(true);

    shell.khiChonMucTaiKhoan('dang-xuat');
    expect(thayDoi.dangHoi(), 'lần thử lại vẫn phải hỏi').toBe(true);
    thayDoi.huy();
  });
});

/** Bản dịch thật của ba câu thông báo — kiểm câu đọc lên, không kiểm khoá thô. */
class LoaderTheme extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({
      khung: {
        theme: {
          daChuyenSang: 'Đã chuyển sang giao diện sáng',
          daChuyenToi: 'Đã chuyển sang giao diện tối',
          daChuyenTheoHeThong: 'Đã chuyển sang giao diện theo hệ điều hành',
        },
      },
    });
  }
}

/** AppShell.md §Accessibility, menu theme: đổi theme → gọi `ThemeService` đúng giá trị + đọc câu qua `aria-live`. */
describe('ShellComponent — đổi giao diện (khiDoiTheme)', () => {
  const cacCa = [
    ['light', 'Đã chuyển sang giao diện sáng'],
    ['dark', 'Đã chuyển sang giao diện tối'],
    ['system', 'Đã chuyển sang giao diện theo hệ điều hành'],
  ] as const;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [ShellComponent],
      providers: [
        provideBoQuaThongBao(),
        provideZonelessChangeDetection(),
        provideHttpClient(),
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
          loader: provideTranslateLoader(LoaderTheme),
        }),
        { provide: AuthService, useValue: authGia },
        { provide: CORE_BRANDING, useValue: { name: 'X', shortName: 'X' } },
        {
          provide: CORE_ROUTES,
          useValue: {
            dangNhap: '/dang-nhap',
            doiMatKhauBatBuoc: '/doi',
            khongCoQuyen: '/403',
            sauDangNhap: '/',
          },
        },
      ],
    });
  });

  for (const [theme, cau] of cacCa) {
    it(`"${theme}" → ThemeService.setPreference("${theme}") và vùng status đọc đúng câu`, async () => {
      const setPreference = vi
        .spyOn(TestBed.inject(ThemeService), 'setPreference')
        .mockReturnValue(undefined as never);
      const fixture = TestBed.createComponent(ShellComponent);
      TestBed.inject(HttpTestingController)
        .expectOne('/core/meta/menu')
        .flush({ success: true, data: [], error: null, traceId: 't' });
      fixture.detectChanges();
      await fixture.whenStable();

      const vung = (fixture.nativeElement as HTMLElement).querySelector<HTMLElement>(
        'div[role="status"]',
      )!;
      expect(vung.getAttribute('aria-live')).toBe('polite');
      expect(vung.textContent?.trim()).toBe('');

      fixture.debugElement
        .query(By.directive(ThanhTaiKhoanComponent))
        .triggerEventHandler('themeChangeRequested', theme);
      fixture.detectChanges();

      expect(setPreference).toHaveBeenCalledExactlyOnceWith(theme);
      expect(vung.textContent?.trim()).toBe(cau);
    });
  }
});
