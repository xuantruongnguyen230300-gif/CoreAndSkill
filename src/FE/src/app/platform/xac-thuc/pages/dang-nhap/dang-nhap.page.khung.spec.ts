import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import {
  TranslateLoader,
  TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, of, throwError } from 'rxjs';
import type { Mocked } from 'vitest';

import { AuthService } from '../../../../core/auth/auth.service';
import { CORE_BRANDING } from '../../../../core/config/core-branding';
import { CORE_ROUTES } from '../../../../core/config/core-routes';
import { ApiFailureError } from '../../../../core/http/api-result.model';
import { DangNhapPage } from './dang-nhap.page';
import { DonViGia, MOT_DON_VI } from './dang-nhap.testing';

class FakeTranslateLoader extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({});
  }
}

function loiApi(code: string): ApiFailureError {
  return new ApiFailureError({
    success: false,
    data: null,
    error: {
      code,
      type: 'Validation',
      message: `msg:${code}`,
      messageParams: null,
      fieldErrors: null,
    },
    traceId: 't',
  });
}

/**
 * Screens/01-dang-nhap.md, *Sơ đồ bố cục*: khung xác thực dựng bằng `core-auth-page` + `core-auth-card`
 * (AuthCard.md). Ca ghim thứ tự và vị trí của khung — landmark, dòng thương hiệu, khu lỗi trong vùng
 * đọc-lên, `Footer` ở khe `[coreAuthFooter]`. Nghiệp vụ của màn có ở `dang-nhap.page.spec.ts`, `…che-do.spec.ts`.
 */
describe('DangNhapPage — khung xác thực', () => {
  let fixture: ComponentFixture<unknown>;
  let el: HTMLElement;
  let auth: Mocked<Pick<AuthService, 'dangNhap' | 'phaiDoiMatKhau'>>;

  async function oen(): Promise<void> {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  }

  beforeEach(async () => {
    auth = { dangNhap: vi.fn(), phaiDoiMatKhau: vi.fn() };
    await TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([{ path: 'dang-nhap', component: DangNhapPage }]),
        { provide: AuthService, useValue: auth },
        {
          provide: CORE_ROUTES,
          useValue: {
            dangNhap: '/dang-nhap',
            doiMatKhauBatBuoc: '/d',
            khongCoQuyen: '/k',
            sauDangNhap: '/',
          },
        },
        { provide: CORE_BRANDING, useValue: { name: 'Sản phẩm X', shortName: 'X' } },
        Object.assign(new DonViGia(), { nguon: of(MOT_DON_VI) }).provider(),
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(FakeTranslateLoader),
        }),
      ],
    }).compileComponents();
    const harness = await RouterTestingHarness.create();
    fixture = harness.fixture;
    el = fixture.nativeElement as HTMLElement;
    await harness.navigateByUrl('/dang-nhap', DangNhapPage);
    await oen();
  });

  it('đúng một <main> chứa đúng một <h1> và form; khối form không có <main> lồng', () => {
    expect(el.querySelectorAll('main').length).toBe(1);
    const main = el.querySelector('main') as HTMLElement;
    expect(main.querySelectorAll('h1').length).toBe(1);
    expect(main.querySelector('form')).not.toBeNull();
    expect(main.querySelector('core-auth-card')).not.toBeNull();
  });

  it('Footer chiếu vào khe [coreAuthFooter]: NGOÀI <main>, đứng sau <main> trong cột form', () => {
    const footer = el.querySelector('footer') as HTMLElement;
    const main = el.querySelector('main') as HTMLElement;
    expect(footer.closest('main')).toBeNull();
    expect(main.compareDocumentPosition(footer)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    expect(footer.classList.contains('footer--auth')).toBe(true);
    expect(el.querySelector('core-footer')?.parentElement?.classList.contains('auth-page')).toBe(
      true,
    );
  });

  it('tên sản phẩm từ CORE_BRANDING vào brandName của core-auth-page: hiện phía trên thẻ, TRƯỚC <h1>', () => {
    const dong = el.querySelector('main .auth-page__thuong-hieu .auth-page__ten') as HTMLElement;
    expect(dong.textContent).toBe('Sản phẩm X');
    expect(dong.compareDocumentPosition(el.querySelector('h1') as Node)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
  });

  it('chưa có lỗi: vùng role="alert" có sẵn và rỗng, đứng TRƯỚC form; không có core-alert', () => {
    const vung = el.querySelector('main [role="alert"]') as HTMLElement;
    expect(vung).not.toBeNull();
    expect(el.querySelector('core-alert')).toBeNull();
    expect(
      vung.compareDocumentPosition(el.querySelector('form') as Node) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it('lỗi máy chủ: core-alert tone danger hiện TRONG vùng role="alert" có sẵn, mang chữ của lỗi', async () => {
    auth.dangNhap.mockReturnValue(throwError(() => loiApi('CORE.AUTH.INVALID_CREDENTIALS')));
    const vungTruoc = el.querySelector('main [role="alert"]');
    for (const [id, v] of [
      ['dang-nhap-ten-dang-nhap', 'an'],
      ['dang-nhap-mat-khau', 'x'],
    ] as const) {
      const i = el.querySelector(`#${id}`) as HTMLInputElement;
      i.value = v;
      i.dispatchEvent(new Event('input'));
    }
    fixture.detectChanges();
    (el.querySelector('form') as HTMLFormElement).dispatchEvent(new Event('submit'));
    await oen();

    const khu = el.querySelector('core-alert') as HTMLElement;
    expect(khu.getAttribute('data-tone')).toBe('danger');
    expect(khu.closest('[role="alert"]')).toBe(vungTruoc);
    expect(khu.textContent).toContain('msg:CORE.AUTH.INVALID_CREDENTIALS');
    // Phép thử của AuthCard.md §Accessibility: sau một lỗi máy chủ, `main` có một phần tử role="alert" mang chữ lỗi.
    const dsAlert = el.querySelectorAll('main > * [role="alert"], main [role="alert"]');
    expect(
      Array.from(dsAlert).filter((n) =>
        n.textContent?.includes('msg:CORE.AUTH.INVALID_CREDENTIALS'),
      ).length,
    ).toBeGreaterThanOrEqual(1);
  });
});
