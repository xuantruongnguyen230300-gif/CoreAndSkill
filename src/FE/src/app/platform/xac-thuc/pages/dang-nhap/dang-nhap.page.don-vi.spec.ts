import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import {
  TranslateLoader,
  TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, Subject, of, throwError } from 'rxjs';
import type { Mocked } from 'vitest';

import { AuthService } from '../../../../core/auth/auth.service';
import { CORE_BRANDING } from '../../../../core/config/core-branding';
import { CORE_ROUTES } from '../../../../core/config/core-routes';
import { ApiFailureError } from '../../../../core/http/api-result.model';
import { KHOA_DON_VI_DA_NHO } from '../../state/don-vi-da-nho';
import { DangNhapPage } from './dang-nhap.page';
import { DonViGia, HAI_DON_VI, MOT_DON_VI } from './dang-nhap.testing';

class FakeTranslateLoader extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({});
  }
}

interface PageTest {
  form: {
    getRawValue(): { tenantCode: string; userName: string; password: string };
    setValue(v: { tenantCode: string; userName: string; password: string }): void;
    controls: { tenantCode: { value: string; disabled: boolean } };
    disabled: boolean;
  };
}

function loiApi(code: string, status: number): ApiFailureError {
  return new ApiFailureError(
    {
      success: false,
      data: null,
      error: {
        code,
        type: 'BusinessRule',
        message: `msg:${code}`,
        messageParams: null,
        fieldErrors: null,
      },
      traceId: 't',
    },
    status,
  );
}

/**
 * ADR-0162 quyết định 3, 5, 6; Design/Screens/01-dang-nhap.md mục *Trạng thái*: MỘT form cho mọi tài khoản, ô Đơn vị
 * dựng từ danh sách công khai, nhớ lựa chọn sau khi đăng nhập thành công, ẩn ô khi danh sách chỉ một mục.
 */
describe('DangNhapPage — danh sách đơn vị', () => {
  let harness: RouterTestingHarness;
  let fixture: ComponentFixture<unknown>;
  let el: HTMLElement;
  let auth: Mocked<Pick<AuthService, 'dangNhap' | 'phaiDoiMatKhau'>>;
  let gia: DonViGia;
  let page: PageTest;

  const khuLoi = (): string =>
    el.querySelector('core-alert .core-alert__message')?.textContent?.trim() ?? '';
  const nutGui = (): HTMLButtonElement | null =>
    el.querySelector<HTMLButtonElement>('form button[type="submit"]');
  /** Nút "Thử lại" ở chỗ của nút Đăng nhập: nút cuối form, kiểu `button`, mang chữ khoá `chung.thuLai`. */
  const nutThuLai = (): HTMLButtonElement | null =>
    Array.from(el.querySelectorAll<HTMLButtonElement>('form button[type="button"]')).find((b) =>
      b.textContent?.includes('chung.thuLai'),
    ) ?? null;
  const oDonVi = (): HTMLElement | null => el.querySelector('core-combobox');

  async function oen(): Promise<void> {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  }
  async function vao(url = '/dang-nhap'): Promise<void> {
    page = (await harness.navigateByUrl(url, DangNhapPage)) as unknown as PageTest;
    await oen();
  }

  beforeEach(async () => {
    localStorage.removeItem(KHOA_DON_VI_DA_NHO);
    auth = { dangNhap: vi.fn(), phaiDoiMatKhau: vi.fn() };
    gia = new DonViGia();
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
        { provide: CORE_BRANDING, useValue: { name: 'X', shortName: 'X' } },
        gia.provider(),
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(FakeTranslateLoader),
        }),
      ],
    }).compileComponents();
    harness = await RouterTestingHarness.create();
    fixture = harness.fixture;
    el = fixture.nativeElement as HTMLElement;
  });

  afterEach(() => localStorage.removeItem(KHOA_DON_VI_DA_NHO));

  describe('từ hai mục — mọi bản cài bình thường', () => {
    it('ô Đơn vị hiện, trống, dùng được; form có ba ô; nút Đăng nhập mở', async () => {
      await vao();

      expect(oDonVi()).not.toBeNull();
      expect(el.querySelectorAll('.core-form-field__control').length).toBe(3);
      expect(page.form.controls.tenantCode.value).toBe('');
      expect(page.form.disabled).toBe(false);
      expect(nutGui()?.getAttribute('aria-disabled')).not.toBe('true');
      expect(gia.soLanGoi).toBe(1);
    });

    it('chưa chọn đơn vị: focus vào ô Đơn vị', async () => {
      await vao();
      expect(oDonVi()?.contains(document.activeElement)).toBe(true);
    });

    it('không có liên kết sang chế độ khác, không có mô tả dưới tiêu đề', async () => {
      await vao();
      expect(el.querySelector('a[coreButton]')).toBeNull();
      expect(el.querySelector('.auth-card__mo-ta')).toBeNull();
    });

    it('URL cũ mang ?cheDo=van-hanh: tham số bị bỏ qua, vẫn là form chung', async () => {
      await vao('/dang-nhap?cheDo=van-hanh');
      expect(oDonVi()).not.toBeNull();
      expect(el.querySelector('a[coreButton]')).toBeNull();
      expect(el.querySelectorAll('.core-form-field__control').length).toBe(3);
    });

    it('chưa chọn đơn vị mà bấm gửi: không gọi API, lỗi bắt buộc hiện dưới ô Đơn vị', async () => {
      await vao();
      (el.querySelector('form') as HTMLFormElement).dispatchEvent(new Event('submit'));
      await oen();

      expect(auth.dangNhap).not.toHaveBeenCalled();
      const truong = el.querySelector('core-form-field') as HTMLElement;
      expect(truong.querySelector('core-combobox')).not.toBeNull();
      expect(truong.getAttribute('data-status')).toBe('error');
    });
  });

  describe('nhớ lựa chọn (ADR-0162 quyết định 5)', () => {
    it('mã đã nhớ còn trong danh sách → chọn sẵn; focus vào Tên đăng nhập', async () => {
      localStorage.setItem(KHOA_DON_VI_DA_NHO, 'HE-THONG');
      await vao();

      expect(page.form.controls.tenantCode.value).toBe('HE-THONG');
      expect(document.activeElement?.id).toBe('dang-nhap-ten-dang-nhap');
    });

    it('mã đã nhớ không còn trong danh sách (đơn vị đã ngưng) → ô trống và khoá nhớ bị xoá', async () => {
      localStorage.setItem(KHOA_DON_VI_DA_NHO, 'DA-NGUNG');
      await vao();

      expect(page.form.controls.tenantCode.value).toBe('');
      expect(localStorage.getItem(KHOA_DON_VI_DA_NHO)).toBeNull();
    });

    it('đăng nhập thành công → ghi mã của mục đang chọn, kể cả đơn vị hệ thống', async () => {
      auth.dangNhap.mockReturnValue(of(undefined));
      auth.phaiDoiMatKhau.mockReturnValue(false);
      localStorage.setItem(KHOA_DON_VI_DA_NHO, 'HE-THONG');
      await vao();
      // Sau `vao()`: `RouterTestingHarness.navigateByUrl` đi qua `Router.navigateByUrl` — giả nó trước thì harness không
      // bao giờ tới được trang đăng nhập và ca treo tới hết giờ.
      vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
      const ten = el.querySelector('#dang-nhap-ten-dang-nhap') as HTMLInputElement;
      const matKhau = el.querySelector('#dang-nhap-mat-khau') as HTMLInputElement;
      ten.value = 'sa';
      ten.dispatchEvent(new Event('input'));
      matKhau.value = 'x';
      matKhau.dispatchEvent(new Event('input'));

      (el.querySelector('form') as HTMLFormElement).dispatchEvent(new Event('submit'));
      await oen();

      expect(auth.dangNhap).toHaveBeenCalledExactlyOnceWith({
        tenantCode: 'HE-THONG',
        userName: 'sa',
        password: 'x',
      });
      expect(localStorage.getItem(KHOA_DON_VI_DA_NHO)).toBe('HE-THONG');
    });

    it('đăng nhập trượt → KHÔNG ghi: chọn nhầm rồi trượt thì không nhớ', async () => {
      auth.dangNhap.mockReturnValue(throwError(() => loiApi('CORE.AUTH.INVALID_CREDENTIALS', 401)));
      await vao();
      page.form.setValue({ tenantCode: 'DV', userName: 'an', password: 'x' });

      (el.querySelector('form') as HTMLFormElement).dispatchEvent(new Event('submit'));
      await oen();

      expect(auth.dangNhap).toHaveBeenCalledTimes(1);
      expect(localStorage.getItem(KHOA_DON_VI_DA_NHO)).toBeNull();
    });
  });

  describe('đúng một mục', () => {
    beforeEach(() => (gia.nguon = of(MOT_DON_VI)));

    it('ô Đơn vị không có trong DOM; form hai ô; tenantCode là mã của mục duy nhất', async () => {
      await vao();

      expect(oDonVi()).toBeNull();
      expect(el.querySelectorAll('.core-form-field__control').length).toBe(2);
      expect(page.form.getRawValue().tenantCode).toBe('DV');
      expect(page.form.controls.tenantCode.disabled).toBe(true);
    });

    it('focus vào Tên đăng nhập', async () => {
      await vao();
      expect(document.activeElement?.id).toBe('dang-nhap-ten-dang-nhap');
    });

    it('đơn vị duy nhất là đơn vị hệ thống cũng vậy: ẩn ô, dùng mã đó', async () => {
      gia.nguon = of([{ code: 'HE-THONG', name: 'Quản trị hệ thống', isSystem: true }]);
      await vao();

      expect(oDonVi()).toBeNull();
      expect(page.form.getRawValue().tenantCode).toBe('HE-THONG');
    });

    it('gửi mang mã của mục duy nhất', async () => {
      auth.dangNhap.mockReturnValue(new Subject());
      await vao();
      const ten = el.querySelector('#dang-nhap-ten-dang-nhap') as HTMLInputElement;
      const matKhau = el.querySelector('#dang-nhap-mat-khau') as HTMLInputElement;
      ten.value = 'an';
      ten.dispatchEvent(new Event('input'));
      matKhau.value = 'x';
      matKhau.dispatchEvent(new Event('input'));

      (el.querySelector('form') as HTMLFormElement).dispatchEvent(new Event('submit'));

      expect(auth.dangNhap).toHaveBeenCalledExactlyOnceWith({
        tenantCode: 'DV',
        userName: 'an',
        password: 'x',
      });
    });
  });

  describe('đang tải danh sách', () => {
    it('form khoá, aria-busy từ đầu, nút Đăng nhập khoá; ô Đơn vị giữ chỗ trong DOM; không focus ô nào', async () => {
      gia.nguon = new Subject();
      await vao();

      expect(page.form.disabled).toBe(true);
      expect(el.querySelector('form')?.getAttribute('aria-busy')).toBe('true');
      expect(nutGui()?.getAttribute('aria-disabled')).toBe('true');
      expect(oDonVi()).not.toBeNull();
      expect(el.contains(document.activeElement) && document.activeElement !== document.body).toBe(
        false,
      );
    });

    it('danh sách về: form mở, hết aria-busy', async () => {
      const cho = new Subject<typeof HAI_DON_VI>();
      gia.nguon = cho;
      await vao();

      cho.next(HAI_DON_VI);
      cho.complete();
      await oen();

      expect(page.form.disabled).toBe(false);
      expect(el.querySelector('form')?.hasAttribute('aria-busy')).toBe(false);
    });
  });

  describe('tải danh sách hỏng', () => {
    it('khu lỗi hiện câu chung của danh sách (5xx — lớp xuyên suốt, hộp thông báo do interceptor hiện riêng)', async () => {
      gia.nguon = throwError(() => loiApi('CORE.SYSTEM.UNEXPECTED', 500));
      await vao();

      expect(khuLoi()).toBe('xacThuc.dangNhap.loiTaiDonVi');
      expect(page.form.disabled).toBe(true);
    });

    it('mất kết nối: câu mất kết nối của lớp dịch, KHÔNG phải câu chung', async () => {
      gia.nguon = throwError(() => new ApiFailureError(null, 0));
      await vao();

      expect(khuLoi()).not.toBe('');
      expect(khuLoi()).not.toBe('xacThuc.dangNhap.loiTaiDonVi');
    });

    it('nút "Thử lại" đứng đúng chỗ nút Đăng nhập (không có nút Đăng nhập); focus vào nút Thử lại', async () => {
      gia.nguon = throwError(() => loiApi('CORE.SYSTEM.UNEXPECTED', 500));
      await vao();

      expect(nutGui()).toBeNull();
      expect(nutThuLai()).not.toBeNull();
      expect(document.activeElement).toBe(nutThuLai());
    });

    it('bấm "Thử lại": gọi lại danh sách; về được thì form dùng được, khu lỗi rời đi', async () => {
      gia.nguon = throwError(() => loiApi('CORE.SYSTEM.UNEXPECTED', 500));
      await vao();
      gia.nguon = of(HAI_DON_VI);

      nutThuLai()!.click();
      await oen();
      await oen();

      expect(gia.soLanGoi).toBe(2);
      expect(khuLoi()).toBe('');
      expect(nutThuLai()).toBeNull();
      expect(nutGui()).not.toBeNull();
      expect(page.form.disabled).toBe(false);
    });
  });

  describe('danh sách rỗng — database chưa chạy lệnh cài đặt', () => {
    it('khu lỗi báo chưa có đơn vị nào; form khoá; không nút Thử lại; nút Đăng nhập khoá', async () => {
      gia.nguon = of([]);
      await vao();

      expect(khuLoi()).toBe('xacThuc.dangNhap.khongCoDonVi');
      expect(page.form.disabled).toBe(true);
      expect(nutThuLai()).toBeNull();
      expect(nutGui()?.getAttribute('aria-disabled')).toBe('true');
      expect(oDonVi()).not.toBeNull();
    });
  });
});
