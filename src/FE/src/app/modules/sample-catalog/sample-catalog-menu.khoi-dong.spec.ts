import localeVi from '@angular/common/locales/vi';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import {
  TranslateLoader,
  TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, firstValueFrom, of } from 'rxjs';

import { SAMPLE_CATALOG_PROVIDERS } from '../../sample-catalog.assembly';
import { AuthService } from '../../core/auth/auth.service';
import type { PhienDto } from '../../core/auth/phien.dto';
import { CORE_ROUTES } from '../../core/config/core-routes';
import { provideCoreI18n } from '../../core/config/core-i18n';
import { MenuService } from '../../core/menu/menu.service';
import { MenuStore } from '../../core/menu/menu.store';
import { SampleCatalogMenuService } from './sample-catalog-menu.service';
import { STUDENT_PERMISSION } from './students/models/student-permissions';

class FakeTranslateLoader extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({});
  }
}

const CAY_MAY_CHU = {
  success: true,
  data: [
    {
      id: 'a',
      code: 'trang-chu',
      labelKey: 'menu.trang-chu',
      icon: 'home',
      route: '/trang-chu',
      parentId: null,
      displayOrder: 1,
    },
  ],
  error: null,
  traceId: 't',
};

function phien(permissions: readonly string[]): PhienDto {
  return {
    id: 'u-1',
    userName: 'an.nv',
    email: 'an.nv@vd.vn',
    fullName: 'Nguyễn Văn An',
    roles: [],
    permissions,
    mustChangePassword: false,
    isSystemOperator: false,
    sessionMinutes: 30,
    preferredLanguage: 'vi',
    tenantCode: 'SO-GD',
    tenantName: 'Sở Giáo dục và Đào tạo',
    workingTenant: false,
  };
}

/**
 * Khởi động app của bản dev: `AuthService` → `MenuStore` → `MenuService` (= `SampleCatalogMenuService`) là một chuỗi
 * dựng sẵn. Spec cạnh nó cấp `AuthService` GIẢ nên không thấy vòng; ở đây dựng injector với provider THẬT — `AuthService`,
 * `MenuStore` thật và đúng mảng `SAMPLE_CATALOG_PROVIDERS` mà `app.config.ts` trải vào — để một lần `inject(AuthService)` lúc
 * dựng `SampleCatalogMenuService` (NG0200, trang trắng) làm ca đỏ.
 */
describe('SampleCatalogMenuService — khởi động với provider thật của bản dev (không vòng DI)', () => {
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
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
        {
          provide: CORE_ROUTES,
          useValue: {
            dangNhap: '/dang-nhap',
            doiMatKhauBatBuoc: '/doi-mat-khau-bat-buoc',
            khongCoQuyen: '/khong-co-quyen',
            sauDangNhap: '/',
          },
        },
        ...SAMPLE_CATALOG_PROVIDERS,
      ],
    });
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  /** Đăng nhập kiểu khởi động: `me` trả phiên mang đúng tập quyền cho trước — qua `AuthService` thật. */
  async function napPhien(permissions: readonly string[]): Promise<AuthService> {
    const auth = TestBed.inject(AuthService);
    const xong = firstValueFrom(auth.napPhienKhoiDong());
    http
      .expectOne('/core/auth/me')
      .flush({ success: true, data: phien(permissions), error: null, traceId: 't-me' });
    await xong;
    return auth;
  }

  function layMenu(store: MenuStore): void {
    store.lamMoi('u-1');
    http.expectOne('/core/meta/menu').flush(CAY_MAY_CHU);
  }

  describe('dựng injector không ném NG0200, bất kể ai được dựng trước', () => {
    it('inject(AuthService) đầu tiên → không ném', () => {
      expect(() => TestBed.inject(AuthService)).not.toThrow();
    });

    it('inject(MenuStore) đầu tiên → không ném', () => {
      expect(() => TestBed.inject(MenuStore)).not.toThrow();
    });

    it('inject(MenuService) đầu tiên → không ném, và là SampleCatalogMenuService (bản dev thay lớp gốc)', () => {
      expect(TestBed.inject(MenuService)).toBeInstanceOf(SampleCatalogMenuService);
    });
  });

  describe('MenuStore.lamMoi với AuthService thật', () => {
    it('có sample-catalog.students.read → cây menu có nhóm Danh mục nối sau cây máy chủ, mang mục Học sinh', async () => {
      await napPhien([STUDENT_PERMISSION.read]);
      const store = TestBed.inject(MenuStore);

      layMenu(store);

      expect(store.state()).toBe('idle');
      expect(store.items().map((n) => n.code)).toEqual(['trang-chu', 'sample-catalog']);
      expect(store.items()[1]!.labelKey).toBe('menu.sample-catalog');
      expect(store.items()[1]!.children.map((c) => c.code)).toEqual(['sample-catalog-students']);
    });

    it('thiếu sample-catalog.students.read → chỉ có cây máy chủ, không có nhóm Danh mục', async () => {
      await napPhien(['core.user.read']);
      const store = TestBed.inject(MenuStore);

      layMenu(store);

      expect(store.items().map((n) => n.code)).toEqual(['trang-chu']);
    });

    it('quyền đổi sau khi đã dựng (me nạp lại) → lần lamMoi sau đọc quyền MỚI, không bản chụp lúc dựng', async () => {
      const auth = await napPhien(['core.user.read']);
      const store = TestBed.inject(MenuStore);
      layMenu(store);
      expect(store.items().map((n) => n.code)).toEqual(['trang-chu']);

      const xong = firstValueFrom(auth.napPhienKhoiDong());
      http.expectOne('/core/auth/me').flush({
        success: true,
        data: phien(['core.user.read', STUDENT_PERMISSION.read]),
        error: null,
        traceId: 't-me2',
      });
      await xong;
      store.thuLai('u-1');
      http.expectOne('/core/meta/menu').flush(CAY_MAY_CHU);

      expect(store.items().map((n) => n.code)).toEqual(['trang-chu', 'sample-catalog']);
    });
  });
});
