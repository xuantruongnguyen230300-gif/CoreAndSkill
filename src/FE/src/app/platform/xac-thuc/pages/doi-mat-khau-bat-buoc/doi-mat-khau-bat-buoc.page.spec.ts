import { provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, FormGroup } from '@angular/forms';
import { Router, provideRouter } from '@angular/router';
import {
  TranslateLoader,
  TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, Subject, of, throwError } from 'rxjs';
import type { Mocked, Mock } from 'vitest';

import { AuthService } from '../../../../core/auth/auth.service';
import { DoiMatKhauService } from '../../../../core/auth/doi-mat-khau.service';
import { CORE_BRANDING } from '../../../../core/config/core-branding';
import { CORE_ROUTES } from '../../../../core/config/core-routes';
import { ApiFailure, ApiFailureError } from '../../../../core/http/api-result.model';
import { DoiMatKhauBatBuocPage } from './doi-mat-khau-bat-buoc.page';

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
  form: FormGroup<{
    currentPassword: FormControl<string>;
    newPassword: FormControl<string>;
    confirmNewPassword: FormControl<string>;
  }>;
  gui(): void;
  loiChung(): string | null;
}

/** `DoiMatKhauService` tắt toast (MAN_TU_HIEN_LOI) nên màn là nơi DUY NHẤT hiện lỗi. */
describe('DoiMatKhauBatBuocPage — lỗi 422 không gắn được vào ô nào vẫn phải HIỆN', () => {
  let fixture: ComponentFixture<DoiMatKhauBatBuocPage>;
  let doiMatKhau: Mocked<Pick<DoiMatKhauService, 'doiBatBuoc'>>;
  let lamMoiPhien: Mock<() => Promise<void>>;
  let page: PageTest;

  beforeEach(async () => {
    doiMatKhau = { doiBatBuoc: vi.fn() };
    lamMoiPhien = vi.fn<() => Promise<void>>().mockResolvedValue(undefined);
    await TestBed.configureTestingModule({
      imports: [DoiMatKhauBatBuocPage],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        {
          provide: AuthService,
          useValue: { nguoiDung: signal({ userName: 'an' }), lamMoiPhien },
        },
        { provide: DoiMatKhauService, useValue: doiMatKhau },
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
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(FakeTranslateLoader),
        }),
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(DoiMatKhauBatBuocPage);
    page = fixture.componentInstance as unknown as PageTest;
    fixture.detectChanges();
    page.form.setValue({ currentPassword: 'cu', newPassword: 'moi', confirmNewPassword: 'moi' });
  });

  for (const fieldErrors of [null, {}]) {
    it(`CHANGE_PASSWORD_FAILED với fieldErrors = ${JSON.stringify(fieldErrors)} → khu lỗi chung mang câu của mã`, async () => {
      doiMatKhau.doiBatBuoc.mockReturnValue(
        throwError(() => loiApi('CORE.AUTH.CHANGE_PASSWORD_FAILED', fieldErrors)),
      );

      page.gui();
      fixture.detectChanges();
      await fixture.whenStable();

      expect(page.loiChung()).toBe('msg:CORE.AUTH.CHANGE_PASSWORD_FAILED');
      expect(fixture.nativeElement.textContent).toContain('msg:CORE.AUTH.CHANGE_PASSWORD_FAILED');
    });
  }

  // fe-ui-conventions.md §6.2: mã gốc không nói thay mã con; mã chưa hiện ở ô nào lên khu lỗi của
  // AuthCard, mỗi mã một dòng — khu lỗi giữ ngắt dòng.
  it('CHANGE_PASSWORD_FAILED chỉ có khoá lạ → khu lỗi mang câu của từng MÃ CON, mỗi mã một dòng', async () => {
    doiMatKhau.doiBatBuoc.mockReturnValue(
      throwError(() =>
        loiApi('CORE.AUTH.CHANGE_PASSWORD_FAILED', {
          KhoaLa: [
            { code: 'CORE.VALIDATION.REQUIRED', messageParams: null },
            { code: 'CORE.USER.PASSWORD_TOO_SHORT', messageParams: null },
          ],
        }),
      ),
    );

    page.gui();
    fixture.detectChanges();
    await fixture.whenStable();

    const haiDong = 'loi.CORE.VALIDATION.REQUIRED\nloi.CORE.USER.PASSWORD_TOO_SHORT';
    expect(page.loiChung()).toBe(haiDong);
    const khuLoi = (fixture.nativeElement as HTMLElement).querySelector(
      'core-alert .core-alert__message',
    );
    expect(khuLoi?.textContent).toContain(haiDong);
    // Phần tử trực tiếp mang chữ của khu lỗi giữ ngắt dòng (AuthCard bọc câu — Alert sinh không giữ).
    const nutChu = document
      .createTreeWalker(khuLoi as Node, NodeFilter.SHOW_TEXT)
      .nextNode() as Text;
    expect(getComputedStyle(nutChu.parentElement as Element).whiteSpace).toBe('pre-line');
  });

  // fe-ui-conventions.md §6.1/§6.2: mọi mã đi qua `applyFormFailure`, không lọc theo danh sách mã.
  it('mã NGOÀI danh sách cũ kèm fieldErrors khoá khớp (NewPassword) → lỗi vào ô, khu lỗi chung trống', async () => {
    doiMatKhau.doiBatBuoc.mockReturnValue(
      throwError(() =>
        loiApi('CORE.AUTH.MA_NGOAI_DANH_SACH', {
          NewPassword: [{ code: 'CORE.AUTH.PASSWORD_TOO_SHORT', messageParams: null }],
        }),
      ),
    );

    page.gui();
    fixture.detectChanges();
    await fixture.whenStable();

    expect(page.form.controls.newPassword.errors?.['server']).toStrictEqual([
      'loi.CORE.AUTH.PASSWORD_TOO_SHORT',
    ]);
    expect(page.loiChung()).toBeNull();
  });

  // Nhánh luồng, không phải nhánh hiển thị: cờ đã hạ ở chỗ khác — rời màn như thành công, kể cả
  // khi phản hồi mang `fieldErrors` (không ô nào bị tô, không khu lỗi).
  it('PASSWORD_CHANGE_NOT_REQUIRED → gọi lại me rồi rời màn, không hiện lỗi', async () => {
    const router = TestBed.inject(Router);
    const dieuHuong = vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);
    doiMatKhau.doiBatBuoc.mockReturnValue(
      throwError(() =>
        loiApi('CORE.AUTH.PASSWORD_CHANGE_NOT_REQUIRED', {
          NewPassword: [{ code: 'CORE.AUTH.PASSWORD_TOO_SHORT', messageParams: null }],
        }),
      ),
    );

    page.gui();
    expect(lamMoiPhien).toHaveBeenCalledTimes(1);
    // Page nối `.then` vào CHÍNH promise này trước — chờ nó xong là phần điều hướng đã chạy.
    await lamMoiPhien.mock.results.at(-1)?.value;

    expect(lamMoiPhien).toHaveBeenCalledTimes(1);
    expect(dieuHuong).toHaveBeenCalledExactlyOnceWith('/');
    expect(page.loiChung()).toBeNull();
    expect(page.form.controls.newPassword.errors).toBeNull();
  });
});

/**
 * fe-ui-conventions.md §6.3 + Design/Screens/01 "kiểm tra dữ liệu": ô nhập lại phải khớp ô mật khẩu
 * mới, kiểm ở FE; lỗi `mismatch` nằm trên CHÍNH ô nhập lại, câu `VALIDATION_MISMATCH` dưới ô đó.
 * Gõ qua DOM; `coreInput` đánh dấu touched khi rời ô. Không `setValue` sẵn ở `beforeEach`: một ca cần
 * ô mật khẩu mới CHƯA từng đổi giá trị.
 */
describe('DoiMatKhauBatBuocPage — ô nhập lại mật khẩu mới, kiểm khớp ở FE', () => {
  let fixture: ComponentFixture<DoiMatKhauBatBuocPage>;
  let doiMatKhau: Mocked<Pick<DoiMatKhauService, 'doiBatBuoc'>>;
  let page: PageTest;

  beforeEach(async () => {
    doiMatKhau = { doiBatBuoc: vi.fn() };
    await TestBed.configureTestingModule({
      imports: [DoiMatKhauBatBuocPage],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        {
          provide: AuthService,
          useValue: { nguoiDung: signal({ userName: 'an' }), lamMoiPhien: () => Promise.resolve() },
        },
        { provide: DoiMatKhauService, useValue: doiMatKhau },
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
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(FakeTranslateLoader),
        }),
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(DoiMatKhauBatBuocPage);
    page = fixture.componentInstance as unknown as PageTest;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  async function veLai(): Promise<void> {
    fixture.detectChanges();
    await fixture.whenStable();
  }

  function o(id: string): HTMLInputElement {
    const input = (fixture.nativeElement as HTMLElement).querySelector<HTMLInputElement>(
      `input#${id}`,
    );
    if (!input) throw new Error(`Không thấy ô #${id}`);
    return input;
  }

  /** Gõ rồi rời ô — như người dùng thật. */
  function go(id: string, giaTri: string): void {
    o(id).value = giaTri;
    o(id).dispatchEvent(new Event('input'));
    o(id).dispatchEvent(new Event('blur'));
  }

  /**
   * Thông điệp lỗi của ô nhập lại — FormField theo Fiori: ô `aria-invalid="true"`, `aria-describedby` trỏ tới thông
   * điệp trạng thái `data-status="error"` (FormField.md §Accessibility). `undefined` khi ô không báo lỗi.
   */
  function loiNhapLai(): string | undefined {
    const oNhapLai = o('doi-mat-khau-bat-buoc-nhap-lai');
    if (oNhapLai.getAttribute('aria-invalid') !== 'true') return undefined;
    return (oNhapLai.getAttribute('aria-describedby') ?? '')
      .split(/\s+/)
      .map((id) => (id ? document.getElementById(id) : null))
      .find((e) => e?.getAttribute('data-status') === 'error')
      ?.textContent?.trim();
  }

  it('nhập lại khác mật khẩu mới → lỗi không khớp dưới ô nhập lại, viền lỗi ở ô đó; gửi không gọi API', async () => {
    go('doi-mat-khau-bat-buoc-hien-tai', 'cu');
    go('doi-mat-khau-bat-buoc-moi', 'Moi-12345');
    go('doi-mat-khau-bat-buoc-nhap-lai', 'Moi-54321');
    await veLai();

    expect(loiNhapLai()).toBe('loi.CORE.CLIENT.VALIDATION_MISMATCH');
    expect(o('doi-mat-khau-bat-buoc-nhap-lai').getAttribute('aria-invalid')).toBe('true');
    expect(o('doi-mat-khau-bat-buoc-moi').getAttribute('aria-invalid')).toBeNull();

    page.gui();
    await veLai();

    expect(doiMatKhau.doiBatBuoc).not.toHaveBeenCalled();
    expect(loiNhapLai()).toBe('loi.CORE.CLIENT.VALIDATION_MISMATCH');
  });

  it('sửa ô mật khẩu mới cho khớp → lỗi không khớp biến mất; gửi thì gọi API', async () => {
    doiMatKhau.doiBatBuoc.mockReturnValue(new Observable<void>());
    go('doi-mat-khau-bat-buoc-hien-tai', 'cu');
    go('doi-mat-khau-bat-buoc-moi', 'Moi-12345');
    go('doi-mat-khau-bat-buoc-nhap-lai', 'Moi-54321');
    await veLai();
    expect(loiNhapLai()).toBe('loi.CORE.CLIENT.VALIDATION_MISMATCH');

    go('doi-mat-khau-bat-buoc-moi', 'Moi-54321');
    await veLai();
    expect(loiNhapLai()).toBeUndefined();

    page.gui();
    expect(doiMatKhau.doiBatBuoc).toHaveBeenCalledExactlyOnceWith({
      currentPassword: 'cu',
      newPassword: 'Moi-54321',
    });
  });

  // Luật ba nhánh (Screens/01 "kiểm tra dữ liệu"): ô đã rời mang giá trị không khớp thì hiện lỗi,
  // bất kể người dùng gõ ô nào trước.
  it('gõ ô nhập lại khi ô mật khẩu mới CHƯA từng gõ → rời ô → lỗi không khớp hiện dưới ô nhập lại', async () => {
    go('doi-mat-khau-bat-buoc-nhap-lai', 'Moi-54321');
    await veLai();

    expect(loiNhapLai()).toBe('loi.CORE.CLIENT.VALIDATION_MISMATCH');
  });

  // FormRow.md §Khi gửi sai · 09-forms-validation.md §5: gửi form không hợp lệ → focus về ô sai đầu.
  it('gửi khi ô mật khẩu mới trống → focus về ô sai ĐẦU TIÊN (mật khẩu mới), không gọi API', async () => {
    document.body.appendChild(fixture.nativeElement as HTMLElement);
    go('doi-mat-khau-bat-buoc-hien-tai', 'cu');
    await veLai();
    (document.activeElement as HTMLElement | null)?.blur();

    page.gui();
    await veLai();
    await fixture.whenStable();

    expect(document.activeElement).toBe(o('doi-mat-khau-bat-buoc-moi'));
    expect(doiMatKhau.doiBatBuoc).not.toHaveBeenCalled();
    (fixture.nativeElement as HTMLElement).remove();
  });

  it('gửi rỗng cả ba ô → focus về ô mật khẩu hiện tại', async () => {
    document.body.appendChild(fixture.nativeElement as HTMLElement);
    page.gui();
    await veLai();
    await fixture.whenStable();

    expect(document.activeElement).toBe(o('doi-mat-khau-bat-buoc-hien-tai'));
    (fixture.nativeElement as HTMLElement).remove();
  });

  // AuthCard.md §Trạng thái `loading`: `aria-busy` trên <form>, không trên khung.
  it('đang gửi → aria-busy="true" nằm trên <form>, không trên div.auth-card', async () => {
    doiMatKhau.doiBatBuoc.mockReturnValue(new Observable<void>());
    go('doi-mat-khau-bat-buoc-hien-tai', 'cu');
    go('doi-mat-khau-bat-buoc-moi', 'Moi-12345');
    go('doi-mat-khau-bat-buoc-nhap-lai', 'Moi-12345');
    page.gui();
    await veLai();

    const goc = fixture.nativeElement as HTMLElement;
    expect(goc.querySelector('form')?.getAttribute('aria-busy')).toBe('true');
    expect(goc.querySelector('.auth-card')?.hasAttribute('aria-busy')).toBe(false);
  });

  // Screens/01-dang-nhap.md "Đổi mật khẩu — đang gửi": mọi ô disabled như màn Đăng nhập, giữ giá trị,
  // nút hiện/ẩn khoá kèm; lỗi → mở lại.
  it('đang gửi → ba ô và nút hiện/ẩn disabled, giữ giá trị; API lỗi → mở lại', async () => {
    const mau = new Subject<void>();
    doiMatKhau.doiBatBuoc.mockReturnValue(mau);
    go('doi-mat-khau-bat-buoc-hien-tai', 'cu');
    go('doi-mat-khau-bat-buoc-moi', 'Moi-12345');
    go('doi-mat-khau-bat-buoc-nhap-lai', 'Moi-12345');
    page.gui();
    await veLai();
    // Nút hiện/ẩn theo dõi thuộc tính `disabled` của ô (MutationObserver) — khoá ở lần vẽ kế tiếp sau khi form khoá ô.
    await veLai();

    const goc = fixture.nativeElement as HTMLElement;
    for (const id of ['hien-tai', 'moi', 'nhap-lai']) {
      expect(o(`doi-mat-khau-bat-buoc-${id}`).disabled, id).toBe(true);
    }
    expect(o('doi-mat-khau-bat-buoc-moi').value).toBe('Moi-12345');
    const nut = goc.querySelectorAll<HTMLButtonElement>('core-password-reveal button');
    expect(nut.length).toBeGreaterThan(0);
    // Nút khoá: `disabled` gốc, hoặc `aria-disabled` của `Button` (khoá mà vẫn giữ focus — Button.md).
    nut.forEach((n) =>
      expect(n.disabled || n.getAttribute('aria-disabled') === 'true', 'nút hiện/ẩn khoá').toBe(
        true,
      ),
    );

    mau.error(new Error('mạng'));
    await veLai();
    for (const id of ['hien-tai', 'moi', 'nhap-lai']) {
      expect(o(`doi-mat-khau-bat-buoc-${id}`).disabled, id).toBe(false);
    }
  });

  // AuthCard.md §Accessibility, dòng *Focus sau khi gửi hỏng*.
  describe('focus sau khi gửi hỏng', () => {
    function dien(): void {
      go('doi-mat-khau-bat-buoc-hien-tai', 'cu');
      go('doi-mat-khau-bat-buoc-moi', 'Moi-12345');
      go('doi-mat-khau-bat-buoc-nhap-lai', 'Moi-12345');
    }

    it('lỗi máy chủ → focus về đúng ô đang giữ focus lúc gửi', async () => {
      doiMatKhau.doiBatBuoc.mockReturnValue(
        throwError(() => loiApi('CORE.AUTH.CHANGE_PASSWORD_FAILED', null)),
      );
      dien();
      o('doi-mat-khau-bat-buoc-moi').focus();
      page.gui();
      await veLai();
      await veLai();
      expect(document.activeElement).toBe(o('doi-mat-khau-bat-buoc-moi'));
    });

    it('không phần tử nào giữ focus, không ô nào lỗi → ô đầu tiên của form', async () => {
      doiMatKhau.doiBatBuoc.mockReturnValue(
        throwError(() => loiApi('CORE.AUTH.CHANGE_PASSWORD_FAILED', null)),
      );
      dien();
      (document.activeElement as HTMLElement | null)?.blur();
      page.gui();
      await veLai();
      await veLai();
      expect(document.activeElement).toBe(o('doi-mat-khau-bat-buoc-hien-tai'));
    });

    it('không phần tử nào giữ focus, có ô báo lỗi → ô lỗi đầu tiên', async () => {
      doiMatKhau.doiBatBuoc.mockReturnValue(
        throwError(() =>
          loiApi('CORE.VALIDATION.FAILED', {
            NewPassword: [{ code: 'CORE.VALIDATION.REQUIRED', messageParams: null }],
          }),
        ),
      );
      dien();
      (document.activeElement as HTMLElement | null)?.blur();
      page.gui();
      await veLai();
      await veLai();
      expect(document.activeElement).toBe(o('doi-mat-khau-bat-buoc-moi'));
    });
  });
});

/**
 * Screens/01-dang-nhap.md, mục Đổi mật khẩu bắt buộc › *Sơ đồ bố cục*: cùng khung xác thực với màn Đăng
 * nhập (`core-auth-page` + `core-auth-card`, AuthCard.md); Đăng xuất là nút `ghost` căn giữa dưới nút chính.
 */
describe('DoiMatKhauBatBuocPage — khung xác thực', () => {
  let fixture: ComponentFixture<DoiMatKhauBatBuocPage>;
  let el: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DoiMatKhauBatBuocPage],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        {
          provide: AuthService,
          useValue: { nguoiDung: signal({ userName: 'an' }), lamMoiPhien: vi.fn() },
        },
        { provide: DoiMatKhauService, useValue: { doiBatBuoc: vi.fn() } },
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
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(FakeTranslateLoader),
        }),
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(DoiMatKhauBatBuocPage);
    fixture.detectChanges();
    el = fixture.nativeElement as HTMLElement;
  });

  it('một <main> chứa một <h1>, form, nút Đăng xuất; Footer chiếu vào [coreAuthFooter] NGOÀI <main>', () => {
    expect(el.querySelectorAll('main').length).toBe(1);
    const main = el.querySelector('main') as HTMLElement;
    expect(main.querySelectorAll('h1').length).toBe(1);
    expect(main.querySelector('form')).not.toBeNull();
    const footer = el.querySelector('footer') as HTMLElement;
    expect(footer.closest('main')).toBeNull();
    expect(main.compareDocumentPosition(footer)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    expect(footer.classList.contains('footer--auth')).toBe(true);
  });

  it('tên sản phẩm vào brandName của core-auth-page: phía trên thẻ, trước <h1>', () => {
    const dong = el.querySelector('main .auth-page__ten') as HTMLElement;
    expect(dong.textContent).toBe('Sản phẩm X');
    expect(dong.compareDocumentPosition(el.querySelector('h1') as Node)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
  });

  it('nút Đăng xuất đứng sau form, ngoài form, căn giữa dưới nút chính', () => {
    const form = el.querySelector('form') as HTMLFormElement;
    const dangXuat = el.querySelector('.doi-mat-khau__dang-xuat') as HTMLElement;
    expect(form.contains(dangXuat)).toBe(false);
    expect(form.compareDocumentPosition(dangXuat)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    expect(getComputedStyle(dangXuat).alignSelf).toBe('center');
  });

  it('chưa có lỗi: vùng role="alert" có sẵn, rỗng, đứng trước form; không có core-alert', () => {
    const vung = el.querySelector('main [role="alert"]') as HTMLElement;
    expect(vung).not.toBeNull();
    expect(vung.children.length).toBe(0);
    expect(el.querySelector('core-alert')).toBeNull();
    expect(
      vung.compareDocumentPosition(el.querySelector('form') as Node) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });
});
