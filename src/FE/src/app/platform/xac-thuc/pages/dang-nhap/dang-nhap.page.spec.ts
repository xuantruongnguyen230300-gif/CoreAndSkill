import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import {
  TranslateLoader,
  TranslateService,
  TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, firstValueFrom, from, of, throwError } from 'rxjs';
import type { Mocked } from 'vitest';

import { AuthService } from '../../../../core/auth/auth.service';
import { CORE_BRANDING } from '../../../../core/config/core-branding';
import { CORE_ROUTES } from '../../../../core/config/core-routes';
import { ApiFailure, ApiFailureError } from '../../../../core/http/api-result.model';
import { DangNhapPage } from './dang-nhap.page';
import { DonViGia, MOT_DON_VI } from './dang-nhap.testing';

class FakeTranslateLoader extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({});
  }
}

function loiApi(code: string, fieldErrors: ApiFailure['error']['fieldErrors']): ApiFailureError {
  return new ApiFailureError({
    success: false,
    data: null,
    error: { code, type: 'Validation', message: `msg:${code}`, messageParams: null, fieldErrors },
    traceId: 't',
  });
}

interface PageTest {
  form: {
    setValue(v: { tenantCode: string; userName: string; password: string }): void;
    controls: Record<string, { touched: boolean; errors: unknown }>;
  };
  gui(): void;
  loiChung(): string | null;
}

/**
 * `AuthService.dangNhap` tắt toast (MAN_TU_HIEN_LOI) nên màn là nơi DUY NHẤT hiện lỗi: 422 mà
 * không có `fieldErrors` dùng được mà màn im lặng thì người dùng chỉ thấy nút quay xong rồi thôi.
 */
describe('DangNhapPage — lỗi 422 không gắn được vào ô nào vẫn phải HIỆN', () => {
  let fixture: ComponentFixture<DangNhapPage>;
  let auth: Mocked<Pick<AuthService, 'dangNhap' | 'phaiDoiMatKhau'>>;
  let page: PageTest;

  beforeEach(async () => {
    auth = { dangNhap: vi.fn(), phaiDoiMatKhau: vi.fn() };
    await TestBed.configureTestingModule({
      imports: [DangNhapPage],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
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
        { provide: CORE_BRANDING, useValue: { name: 'X', shortName: 'X' } },
        new DonViGia().provider(),
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(FakeTranslateLoader),
        }),
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(DangNhapPage);
    page = fixture.componentInstance as unknown as PageTest;
    fixture.detectChanges();
    page.form.setValue({ tenantCode: 'DV', userName: 'an', password: 'x' });
  });

  for (const fieldErrors of [null, {}]) {
    it(`VALIDATION.FAILED với fieldErrors = ${JSON.stringify(fieldErrors)} → khu lỗi chung mang câu của mã`, async () => {
      auth.dangNhap.mockReturnValue(
        throwError(() => loiApi('CORE.VALIDATION.FAILED', fieldErrors)),
      );

      page.gui();
      fixture.detectChanges();
      await fixture.whenStable();

      expect(page.loiChung()).toBe('msg:CORE.VALIDATION.FAILED');
      expect(fixture.nativeElement.textContent).toContain('msg:CORE.VALIDATION.FAILED');
    });
  }

  // Lớp lỗi xuyên suốt: interceptor đã toast kèm traceId (kể cả khi request mang MAN_TU_HIEN_LOI) —
  // khu lỗi của AuthCard KHÔNG hiện lần hai.
  for (const [status, code] of [
    [500, 'CORE.SYSTEM.UNEXPECTED'],
    [403, 'CORE.AUTH.ORIGIN_REJECTED'],
  ] as const) {
    it(`${status} ${code} → khu lỗi của AuthCard trống`, async () => {
      const loi = loiApi(code, null);
      auth.dangNhap.mockReturnValue(throwError(() => new ApiFailureError(loi.body, status)));

      page.gui();
      fixture.detectChanges();
      await fixture.whenStable();

      expect(page.loiChung()).toBeNull();
      expect(fixture.nativeElement.textContent).not.toContain(`msg:${code}`);
    });
  }

  // Bất biến "che thông tin" (contracts/auth.md §3): bốn ca sai (mã đơn vị, đơn vị ngưng, tên đăng nhập,
  // mật khẩu) là MỘT mã và MỘT câu gộp — không ô nào được tô đỏ riêng, vì ô nào đỏ là lộ ra thứ tồn
  // tại. Bất biến này hôm nay đúng nhờ luồng điều khiển ở `xuLyLoi`; ai cho mọi mã 422 đi qua
  // `applyFormFailure` sẽ làm lộ mà không thứ gì khác đỏ — nên khoá nó ở đây, kể cả khi BE (giả
  // định xấu nhất) gửi kèm `fieldErrors` trỏ vào TenantCode.
  describe('bất biến che thông tin: lỗi thông tin đăng nhập chỉ vào khu lỗi CHUNG, không ô nào bị tô', () => {
    function khongOnaoBiTo(): void {
      for (const [ten, c] of Object.entries(page.form.controls)) {
        expect(c.touched, `${ten}.touched`).toBe(false);
        expect(c.errors, `${ten}.errors`).toBeNull();
      }
      const ariaInvalid = (fixture.nativeElement as HTMLElement).querySelectorAll(
        '[aria-invalid="true"]',
      );
      expect(ariaInvalid.length, 'ô có aria-invalid').toBe(0);
    }

    const trongCuaBE = {
      TenantCode: [{ code: 'CORE.AUTH.INVALID_CREDENTIALS', messageParams: null }],
    };

    for (const fieldErrors of [null, trongCuaBE]) {
      it(`INVALID_CREDENTIALS (fieldErrors = ${fieldErrors === null ? 'null' : 'trỏ vào TenantCode'}) → câu gộp ở khu chung, không control nào có lỗi server hay bị chạm`, async () => {
        auth.dangNhap.mockReturnValue(
          throwError(() => loiApi('CORE.AUTH.INVALID_CREDENTIALS', fieldErrors)),
        );

        page.gui();
        fixture.detectChanges();
        await fixture.whenStable();

        expect(page.loiChung()).toBe('msg:CORE.AUTH.INVALID_CREDENTIALS');
        expect(fixture.nativeElement.textContent).toContain('msg:CORE.AUTH.INVALID_CREDENTIALS');
        khongOnaoBiTo();
      });
    }

    for (const ma of ['CORE.AUTH.LOCKED_OUT', 'CORE.RATE_LIMIT.EXCEEDED']) {
      for (const fieldErrors of [null, trongCuaBE]) {
        it(`${ma} (fieldErrors = ${fieldErrors === null ? 'null' : 'trỏ vào TenantCode'}) → câu ở khu chung, không ô nào bị tô`, async () => {
          auth.dangNhap.mockReturnValue(throwError(() => loiApi(ma, fieldErrors)));

          page.gui();
          fixture.detectChanges();
          await fixture.whenStable();

          expect(page.loiChung()).toBe('msg:' + ma);
          khongOnaoBiTo();
        });
      }
    }
  });
});

/** Nạp ĐÚNG `public/i18n/vi.json` — khoá hay tham số lệch thì câu dưới ô là khoá thô hoặc thiếu số. */
class ViJsonThatLoader extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return from(fetch('/i18n/vi.json').then((r) => r.json() as Promise<TranslationObject>));
  }
}

/**
 * BE thêm trần độ dài cho `TenantCode` ở `POST /core/auth/login`: vượt trần thì trả
 * `CORE.VALIDATION.FAILED` kèm `fieldErrors.TenantCode = CORE.VALIDATION.MAX_LENGTH`, trần đi trong
 * `messageParams.MaxLength` (contracts/auth.md §3, khuôn của `UserName`). Câu phải hiện DƯỚI ô mã
 * đơn vị, có con số, không rơi vào khu lỗi chung.
 */
describe('DangNhapPage (danh sách từ hai mục) — TenantCode vượt trần độ dài (CORE.VALIDATION.MAX_LENGTH)', () => {
  let fixture: ComponentFixture<DangNhapPage>;
  let auth: Mocked<Pick<AuthService, 'dangNhap' | 'phaiDoiMatKhau'>>;
  let page: PageTest;

  beforeEach(async () => {
    auth = { dangNhap: vi.fn(), phaiDoiMatKhau: vi.fn() };
    await TestBed.configureTestingModule({
      imports: [DangNhapPage],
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
        { provide: CORE_BRANDING, useValue: { name: 'X', shortName: 'X' } },
        new DonViGia().provider(),
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(ViJsonThatLoader),
        }),
      ],
    }).compileComponents();
    await firstValueFrom(TestBed.inject(TranslateService).use('vi'));
    // Ô Đơn vị có khi danh sách từ hai mục.
    const harness = await RouterTestingHarness.create();
    page = (await harness.navigateByUrl('/dang-nhap', DangNhapPage)) as unknown as PageTest;
    fixture = harness.fixture as unknown as ComponentFixture<DangNhapPage>;
    page.form.setValue({ tenantCode: 'X'.repeat(51), userName: 'an', password: 'x' });
  });

  it('câu "Vượt quá 50 ký tự." hiện dưới ô mã đơn vị, ô mang aria-invalid, khu lỗi chung trống', async () => {
    auth.dangNhap.mockReturnValue(
      throwError(
        () =>
          new ApiFailureError({
            success: false,
            data: null,
            error: {
              code: 'CORE.VALIDATION.FAILED',
              type: 'Validation',
              message: 'msg',
              messageParams: null,
              fieldErrors: {
                TenantCode: [
                  { code: 'CORE.VALIDATION.MAX_LENGTH', messageParams: { MaxLength: '50' } },
                ],
              },
            },
            traceId: 't',
          }),
      ),
    );

    page.gui();
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    // Ô Đơn vị là field đầu tiên của form; câu lỗi đứng DƯỚI đúng field đó.
    const truongDonVi = el.querySelector('core-form-field') as HTMLElement;
    expect(truongDonVi.querySelector('core-combobox'), 'field đầu là ô Đơn vị').not.toBeNull();
    expect(truongDonVi.getAttribute('data-status'), 'field Đơn vị ở trạng thái lỗi').toBe('error');
    expect(truongDonVi.textContent, 'câu lỗi dưới ô Đơn vị').toContain('Vượt quá 50 ký tự.');
    expect(page.loiChung()).toBeNull();
    expect(el.textContent).not.toContain('loi.CORE.VALIDATION.MAX_LENGTH');
  });
});

/**
 * AuthCard.md §Accessibility, dòng *Focus sau khi gửi hỏng*: khoá form làm phần tử đang focus mất
 * focus; sau khi mở khoá vì lỗi máy chủ, trang trả focus về đúng phần tử đó; không được thì ô đầu
 * tiên đang báo lỗi; không ô nào lỗi thì ô đầu tiên của form. Ba nhánh của `traFocus` (còn nhận được /
 * không còn / không có gì giữ focus) cũng được khoá riêng ở `tra-focus-sau-khi-mo-form.spec.ts`.
 */
describe('DangNhapPage — focus sau khi gửi hỏng', () => {
  let fixture: ComponentFixture<DangNhapPage>;
  let auth: Mocked<Pick<AuthService, 'dangNhap' | 'phaiDoiMatKhau'>>;
  let page: PageTest;
  const o = (id: string) => (fixture.nativeElement as HTMLElement).querySelector<HTMLElement>(id)!;

  beforeEach(async () => {
    auth = { dangNhap: vi.fn(), phaiDoiMatKhau: vi.fn() };
    await TestBed.configureTestingModule({
      imports: [DangNhapPage],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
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
        { provide: CORE_BRANDING, useValue: { name: 'X', shortName: 'X' } },
        Object.assign(new DonViGia(), { nguon: of(MOT_DON_VI) }).provider(),
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(FakeTranslateLoader),
        }),
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(DangNhapPage);
    page = fixture.componentInstance as unknown as PageTest;
    fixture.detectChanges();
    await fixture.whenStable();
    page.form.setValue({ tenantCode: 'DV', userName: 'an', password: 'x' });
  });

  async function guiRoiLoi(code: string, fieldErrors: ApiFailure['error']['fieldErrors']) {
    auth.dangNhap.mockReturnValue(throwError(() => loiApi(code, fieldErrors)));
    page.gui();
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    await fixture.whenStable();
  }

  it('Enter ở ô mật khẩu rồi lỗi máy chủ → focus về đúng ô mật khẩu', async () => {
    o('#dang-nhap-mat-khau').focus();
    await guiRoiLoi('CORE.AUTH.INVALID_CREDENTIALS', null);
    expect(document.activeElement).toBe(o('#dang-nhap-mat-khau'));
  });

  it('không phần tử nào giữ focus lúc khoá, có ô báo lỗi → focus về ô lỗi đầu tiên', async () => {
    (document.activeElement as HTMLElement | null)?.blur();
    await guiRoiLoi('CORE.VALIDATION.FAILED', {
      Password: [{ code: 'CORE.VALIDATION.REQUIRED', messageParams: null }],
    });
    expect(document.activeElement).toBe(o('#dang-nhap-mat-khau'));
  });

  it('không phần tử nào giữ focus lúc khoá, không ô nào lỗi → focus về ô đầu tiên của form', async () => {
    (document.activeElement as HTMLElement | null)?.blur();
    await guiRoiLoi('CORE.AUTH.INVALID_CREDENTIALS', null);
    expect(document.activeElement).toBe(o('#dang-nhap-ten-dang-nhap'));
  });
});
