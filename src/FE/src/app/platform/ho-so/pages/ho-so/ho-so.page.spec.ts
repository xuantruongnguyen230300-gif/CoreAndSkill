import localeVi from '@angular/common/locales/vi';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, FormGroup } from '@angular/forms';
import { provideRouter } from '@angular/router';
import {
  TranslateLoader,
  TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, Subject, of, throwError } from 'rxjs';
import type { Mocked } from 'vitest';

import { AuthService } from '../../../../core/auth/auth.service';
import { DoiMatKhauService } from '../../../../core/auth/doi-mat-khau.service';
import { SessionExpiryHandler } from '../../../../core/auth/session-expiry.handler';
import { XsrfTokenStore } from '../../../../core/auth/xsrf-token.store';
import { CORE_I18N } from '../../../../core/config/core-i18n';
import { ApiFailure, ApiFailureError } from '../../../../core/http/api-result.model';
import { errorInterceptor } from '../../../../core/interceptors/error.interceptor';
import { BenHienLoiGhiLai, provideBenHienLoiGhiLai } from '../../../../core/hien-loi/ben-hien-loi.testing';
import { UnsavedChangesService } from '../../../../core/unsaved-changes/unsaved-changes.service';
import { choChuyenDongXong } from '../../../../shared/components/chuyen-dong.testing';
import { HoSo } from '../../models/ho-so.model';
import { HoSoService } from '../../services/ho-so.service';
import { HoSoPage } from './ho-so.page';

class FakeTranslateLoader extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({});
  }
}

const HO_SO: HoSo = {
  userName: 'an',
  email: 'an@b.vn',
  hoTen: 'Nguyễn An',
  soDienThoai: null,
  ngonNguUaThich: null,
  coDacQuyen: false,
  version: 'v-1',
};

function loiApi(code: string, fieldErrors: ApiFailure['error']['fieldErrors']): ApiFailureError {
  return new ApiFailureError({
    success: false,
    data: null,
    error: { code, type: 'Validation', message: `msg:${code}`, messageParams: null, fieldErrors },
    traceId: 't',
  });
}

/**
 * Thông điệp lỗi của ô — `FormField` theo Fiori: ô mang `aria-invalid="true"` và `aria-describedby` trỏ tới thông điệp
 * trạng thái lỗi (`data-status="error"`), hiện ở lớp nổi khi ô có focus (FormField.md). `null` khi ô không báo lỗi.
 */
function dongLoiCua(goc: ParentNode, idO: string): Element | null {
  const o = goc.querySelector(`#${idO}`);
  if (o?.getAttribute('aria-invalid') !== 'true') return null;
  const ids = (o.getAttribute('aria-describedby') ?? '').split(/\s+/).filter(Boolean);
  return (
    ids
      .map((id) => goc.querySelector(`#${CSS.escape(id)}`))
      .find((e) => e?.getAttribute('data-status') === 'error') ?? null
  );
}

interface PageTest {
  luuThongTin(): void;
  doiMatKhau(): void;
  thuLaiTaiHoSo(): void;
  formMatKhau: FormGroup<{
    currentPassword: FormControl<string>;
    newPassword: FormControl<string>;
    confirmNewPassword: FormControl<string>;
  }>;
  loiLuuThongTin(): string | null;
  loiDoiMatKhau(): string | null;
  xungDotDongThoi(): boolean;
}

/**
 * `HoSoService` và `DoiMatKhauService` đều tắt toast (MAN_TU_HIEN_LOI) nên màn là nơi DUY NHẤT
 * hiện lỗi hai form: 422 mà không có `fieldErrors` dùng được mà màn im lặng thì người dùng chỉ thấy
 * nút quay xong rồi thôi.
 */
describe('HoSoPage — lỗi 422 không gắn được vào ô nào vẫn phải HIỆN', () => {
  let fixture: ComponentFixture<HoSoPage>;
  let service: Mocked<Pick<HoSoService, 'layHoSo' | 'capNhatHoSo'>>;
  let doiMatKhau: Mocked<Pick<DoiMatKhauService, 'doiTuNguyen'>>;
  let page: PageTest;

  beforeEach(async () => {
    service = { layHoSo: vi.fn(), capNhatHoSo: vi.fn() };
    service.layHoSo.mockReturnValue(of(HO_SO));
    doiMatKhau = { doiTuNguyen: vi.fn() };
    await TestBed.configureTestingModule({
      imports: [HoSoPage],
      providers: [
        provideZonelessChangeDetection(),
        { provide: HoSoService, useValue: service },
        { provide: DoiMatKhauService, useValue: doiMatKhau },
        { provide: AuthService, useValue: { lamMoiPhien: () => Promise.resolve() } },
        {
          provide: CORE_I18N,
          useValue: {
            languages: [
              {
                code: 'vi',
                nativeName: 'Tiếng Việt',
                dateTimeFormat: 'HH:mm dd/MM/y',
                localeData: localeVi,
              },
            ],
            defaultLanguage: 'vi',
            sources: [],
          },
        },
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(FakeTranslateLoader),
        }),
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(HoSoPage);
    page = fixture.componentInstance as unknown as PageTest;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  async function veLai(): Promise<void> {
    fixture.detectChanges();
    await fixture.whenStable();
    TestBed.tick();
    fixture.detectChanges();
  }

  describe('form thông tin cá nhân', () => {
    for (const fieldErrors of [null, {}]) {
      it(`VALIDATION.FAILED với fieldErrors = ${JSON.stringify(fieldErrors)} → banner mang câu của mã`, async () => {
        service.capNhatHoSo.mockReturnValue(
          throwError(() => loiApi('CORE.VALIDATION.FAILED', fieldErrors)),
        );

        page.luuThongTin();
        await veLai();

        expect(page.loiLuuThongTin()).toBe('msg:CORE.VALIDATION.FAILED');
        expect(fixture.nativeElement.textContent).toContain('msg:CORE.VALIDATION.FAILED');
      });
    }

    // fe-ui-conventions.md §6.1/§6.2: mọi mã đi qua `applyFormFailure`, không lọc theo danh sách mã.
    it('mã NGOÀI danh sách cũ kèm fieldErrors khoá lạ → banner mang câu của MÃ CON, không phải mã gốc', async () => {
      service.capNhatHoSo.mockReturnValue(
        throwError(() =>
          loiApi('CORE.PROFILE.MA_NGOAI_DANH_SACH', {
            KhoaLa: [{ code: 'CORE.VALIDATION.REQUIRED', messageParams: null }],
          }),
        ),
      );

      page.luuThongTin();
      await veLai();

      expect(page.loiLuuThongTin()).toBe('loi.CORE.VALIDATION.REQUIRED');
    });

    // fe-ui-conventions.md §6.1: tên control trùng tên field của request, nên khoá `fieldErrors` của
    // profile.md §2 xuống đúng ô (Design/Screens/03 §Trạng thái, "kiểm tra dữ liệu"). Kiểm trên dòng
    // dòng lỗi đã vẽ (`role="alert"` trong field chứa ô, FormField.md) — thứ người dùng thật sự thấy.
    for (const [khoaBE, controlId] of [
      ['FullName', 'ho-so-ho-ten'],
      ['PhoneNumber', 'ho-so-so-dien-thoai'],
      ['PreferredLanguage', 'ho-so-ngon-ngu'],
    ] as const) {
      it(`VALIDATION.FAILED kèm fieldErrors.${khoaBE} → dòng lỗi dưới ô #${controlId}, không banner`, async () => {
        service.capNhatHoSo.mockReturnValue(
          throwError(() =>
            loiApi('CORE.VALIDATION.FAILED', {
              [khoaBE]: [{ code: 'CORE.VALIDATION.MAX_LENGTH', messageParams: null }],
            }),
          ),
        );

        page.luuThongTin();
        await veLai();

        const dongLoi = dongLoiCua(fixture.nativeElement as HTMLElement, controlId);
        expect(dongLoi?.textContent).toContain('loi.CORE.VALIDATION.MAX_LENGTH');
        expect(page.loiLuuThongTin()).toBeNull();
      });
    }

    // Đổi tên control không được đổi hình dạng request: khoá và cách đổi giá trị vẫn theo profile.md §2.
    it('payload giữ đúng hợp đồng: fullName · phoneNumber · preferredLanguage · version', async () => {
      service.layHoSo.mockReturnValue(
        of({
          ...HO_SO,
          hoTen: 'Trần Bình',
          soDienThoai: '0901 234 567',
          ngonNguUaThich: 'vi',
          version: 'v-2',
        }),
      );
      page.thuLaiTaiHoSo();
      await veLai();
      service.capNhatHoSo.mockReturnValue(of(HO_SO));

      page.luuThongTin();

      expect(service.capNhatHoSo).toHaveBeenCalledExactlyOnceWith({
        fullName: 'Trần Bình',
        phoneNumber: '0901 234 567',
        preferredLanguage: 'vi',
        version: 'v-2',
      });
    });

    it('payload: số điện thoại trống → null; ngôn ngữ "mặc định hệ thống" → null', async () => {
      service.capNhatHoSo.mockReturnValue(of(HO_SO));

      page.luuThongTin();

      expect(service.capNhatHoSo).toHaveBeenCalledExactlyOnceWith({
        fullName: 'Nguyễn An',
        phoneNumber: null,
        preferredLanguage: null,
        version: 'v-1',
      });
    });

    describe('số điện thoại — kiểm ở client theo khuôn của profile.md §2', () => {
      /** Gõ vào ô thật (`<input coreInput>` mang `id` tĩnh) — không phụ thuộc tên control. */
      function goSoDienThoai(giaTri: string): void {
        const o = (fixture.nativeElement as HTMLElement).querySelector<HTMLInputElement>(
          'input#ho-so-so-dien-thoai',
        );
        if (!o) throw new Error('Không thấy ô số điện thoại');
        o.value = giaTri;
        o.dispatchEvent(new Event('input'));
      }

      function dongLoiSoDienThoai(): string | undefined {
        return dongLoiCua(fixture.nativeElement as HTMLElement, 'ho-so-so-dien-thoai')?.textContent;
      }

      for (const [giaTri, ma] of [
        ['0912 abc 678', 'CORE.CLIENT.VALIDATION_PATTERN'],
        ['012345678901234567890', 'CORE.CLIENT.VALIDATION_MAXLENGTH'],
      ] as const) {
        it(`"${giaTri}" sai khuôn → KHÔNG gửi, dòng lỗi dưới ô mang câu của ${ma}`, async () => {
          service.capNhatHoSo.mockReturnValue(of(HO_SO));
          goSoDienThoai(giaTri);

          page.luuThongTin();
          await veLai();

          expect(service.capNhatHoSo).not.toHaveBeenCalled();
          expect(dongLoiSoDienThoai()).toContain(`loi.${ma}`);
        });
      }

      // Chữ số, khoảng trắng, + - ( ); đúng 20 ký tự vẫn hợp lệ (trần tính cả khoảng trắng).
      for (const giaTri of ['+84 (028) 3822-1234', '01234567890123456789']) {
        it(`"${giaTri}" đúng khuôn → gửi, payload mang nguyên giá trị`, async () => {
          service.capNhatHoSo.mockReturnValue(of(HO_SO));
          goSoDienThoai(giaTri);

          page.luuThongTin();
          await veLai();

          expect(service.capNhatHoSo).toHaveBeenCalledExactlyOnceWith(
            expect.objectContaining({ phoneNumber: giaTri }),
          );
          expect(dongLoiSoDienThoai()).toBeUndefined();
        });
      }

      // Rỗng là "không đặt": payload gửi `null` (profile.md §2), nên ô rỗng phải hợp lệ.
      it('xoá trắng số đang có → hợp lệ, payload gửi null', async () => {
        service.layHoSo.mockReturnValue(of({ ...HO_SO, soDienThoai: '0901 234 567' }));
        page.thuLaiTaiHoSo();
        await veLai();
        service.capNhatHoSo.mockReturnValue(of(HO_SO));
        goSoDienThoai('');

        page.luuThongTin();
        await veLai();

        expect(service.capNhatHoSo).toHaveBeenCalledExactlyOnceWith(
          expect.objectContaining({ phoneNumber: null }),
        );
        expect(dongLoiSoDienThoai()).toBeUndefined();
      });
    });

    it('CONCURRENCY.CONFLICT → banner xung đột (Tải lại), KHÔNG banner lỗi', async () => {
      service.capNhatHoSo.mockReturnValue(
        throwError(() => loiApi('CORE.CONCURRENCY.CONFLICT', null)),
      );

      page.luuThongTin();
      await veLai();

      expect(page.xungDotDongThoi()).toBe(true);
      expect(page.loiLuuThongTin()).toBeNull();
    });

    // Design/Screens/03-ho-so-ca-nhan.md §Trạng thái, nhánh `PUT` 409: banner xung đột không còn lý do đứng sau lần "Tải lại" thành công.
    it('CONFLICT → "Tải lại" mà GET thành công → banner xung đột mất', async () => {
      service.capNhatHoSo.mockReturnValue(
        throwError(() => loiApi('CORE.CONCURRENCY.CONFLICT', null)),
      );
      page.luuThongTin();
      await veLai();
      expect(page.xungDotDongThoi()).toBe(true);

      service.layHoSo.mockReturnValue(of({ ...HO_SO, version: 'v-2' }));
      page.thuLaiTaiHoSo();
      await veLai();

      expect(page.xungDotDongThoi()).toBe(false);
    });

    it('CONFLICT → "Tải lại" mà GET hỏng → banner xung đột còn', async () => {
      service.capNhatHoSo.mockReturnValue(
        throwError(() => loiApi('CORE.CONCURRENCY.CONFLICT', null)),
      );
      page.luuThongTin();
      await veLai();

      service.layHoSo.mockReturnValue(throwError(() => loiApi('CORE.SOMETHING', null)));
      page.thuLaiTaiHoSo();
      await veLai();

      expect(page.xungDotDongThoi()).toBe(true);
    });
  });

  describe('form đổi mật khẩu', () => {
    beforeEach(() => {
      page.formMatKhau.setValue({
        currentPassword: 'cu',
        newPassword: 'moi',
        confirmNewPassword: 'moi',
      });
    });

    for (const fieldErrors of [null, {}]) {
      it(`CHANGE_PASSWORD_FAILED với fieldErrors = ${JSON.stringify(fieldErrors)} → banner mang câu của mã`, async () => {
        doiMatKhau.doiTuNguyen.mockReturnValue(
          throwError(() => loiApi('CORE.AUTH.CHANGE_PASSWORD_FAILED', fieldErrors)),
        );

        page.doiMatKhau();
        await veLai();

        expect(page.loiDoiMatKhau()).toBe('msg:CORE.AUTH.CHANGE_PASSWORD_FAILED');
        expect(fixture.nativeElement.textContent).toContain('msg:CORE.AUTH.CHANGE_PASSWORD_FAILED');
      });
    }

    // fe-ui-conventions.md §6.2: mã gốc không nói thay mã con.
    it('CHANGE_PASSWORD_FAILED chỉ có khoá lạ → banner mang câu của MÃ CON, không phải của mã gốc', async () => {
      doiMatKhau.doiTuNguyen.mockReturnValue(
        throwError(() =>
          loiApi('CORE.AUTH.CHANGE_PASSWORD_FAILED', {
            KhoaLa: [{ code: 'CORE.VALIDATION.REQUIRED', messageParams: null }],
          }),
        ),
      );

      page.doiMatKhau();
      await veLai();

      expect(page.loiDoiMatKhau()).toBe('loi.CORE.VALIDATION.REQUIRED');
      expect(fixture.nativeElement.textContent).toContain('loi.CORE.VALIDATION.REQUIRED');
    });

    // fe-ui-conventions.md §6.1/§6.2: mọi mã đi qua `applyFormFailure`, không lọc theo danh sách mã.
    it('mã NGOÀI danh sách cũ kèm fieldErrors khoá khớp (NewPassword) → lỗi vào ô, KHÔNG banner', async () => {
      doiMatKhau.doiTuNguyen.mockReturnValue(
        throwError(() =>
          loiApi('CORE.AUTH.MA_NGOAI_DANH_SACH', {
            NewPassword: [{ code: 'CORE.AUTH.PASSWORD_TOO_SHORT', messageParams: null }],
          }),
        ),
      );

      page.doiMatKhau();
      await veLai();

      expect(page.formMatKhau.controls.newPassword.errors?.['server']).toStrictEqual([
        'loi.CORE.AUTH.PASSWORD_TOO_SHORT',
      ]);
      expect(page.loiDoiMatKhau()).toBeNull();
    });

    // Cùng phép thử §6.1 như form thông tin, với phản hồi mẫu của auth.md §6: PASSWORD_MISMATCH ở
    // khoá CurrentPassword, hai mã chính sách ở NewPassword — mỗi ô hiện mã đầu của nó.
    it('CHANGE_PASSWORD_FAILED theo mẫu auth.md §6 → dòng lỗi dưới ô mật khẩu hiện tại và ô mật khẩu mới, không banner', async () => {
      doiMatKhau.doiTuNguyen.mockReturnValue(
        throwError(() =>
          loiApi('CORE.AUTH.CHANGE_PASSWORD_FAILED', {
            CurrentPassword: [{ code: 'CORE.AUTH.PASSWORD_MISMATCH', messageParams: null }],
            NewPassword: [
              { code: 'CORE.AUTH.PASSWORD_TOO_SHORT', messageParams: { MinLength: '8' } },
              { code: 'CORE.AUTH.PASSWORD_REQUIRES_DIGIT', messageParams: null },
            ],
          }),
        ),
      );

      page.doiMatKhau();
      await veLai();

      const goc = fixture.nativeElement as HTMLElement;
      expect(dongLoiCua(goc, 'ho-so-mat-khau-hien-tai')?.textContent).toContain(
        'loi.CORE.AUTH.PASSWORD_MISMATCH',
      );
      expect(dongLoiCua(goc, 'ho-so-mat-khau-moi')?.textContent).toContain(
        'loi.CORE.AUTH.PASSWORD_TOO_SHORT',
      );
      expect(page.loiDoiMatKhau()).toBeNull();
    });

    it('payload giữ đúng hợp đồng auth.md §6: currentPassword · newPassword, không gửi ô nhập lại', () => {
      doiMatKhau.doiTuNguyen.mockReturnValue(of(undefined));

      page.doiMatKhau();

      expect(doiMatKhau.doiTuNguyen).toHaveBeenCalledExactlyOnceWith({
        currentPassword: 'cu',
        newPassword: 'moi',
      });
    });
  });

  // fe-ui-conventions.md §6.3 + Design/Screens/01 "kiểm tra dữ liệu" (03 dùng chung): ô nhập lại phải
  // khớp ô mật khẩu mới, kiểm ở FE. Lỗi `mismatch` nằm trên CHÍNH ô nhập lại — dòng lỗi dưới ô đó
  // mang câu `VALIDATION_MISMATCH`, viền lỗi của ô đó bật. Gõ qua DOM rồi RỜI ô (blur): `Input` chỉ đánh dấu touched khi rời ô (FormRow.md, *Lỗi hiện khi nào* dòng 1).
  describe('ô nhập lại mật khẩu mới — kiểm khớp ở FE', () => {
    function o(id: string): HTMLInputElement {
      const input = (fixture.nativeElement as HTMLElement).querySelector<HTMLInputElement>(
        `input#${id}`,
      );
      if (!input) throw new Error(`Không thấy ô #${id}`);
      return input;
    }

    function go(id: string, giaTri: string): void {
      o(id).value = giaTri;
      o(id).dispatchEvent(new Event('input'));
    }

    function roi(id: string): void {
      o(id).dispatchEvent(new Event('blur'));
    }

    function loiNhapLai(): string | undefined {
      return dongLoiCua(
        fixture.nativeElement as HTMLElement,
        'ho-so-mat-khau-nhap-lai',
      )?.textContent?.trim();
    }

    it('nhập lại khác mật khẩu mới → lỗi không khớp dưới ô nhập lại, viền lỗi ở ô đó; bấm Đổi không gửi', async () => {
      go('ho-so-mat-khau-hien-tai', 'cu');
      go('ho-so-mat-khau-moi', 'Moi-12345');
      go('ho-so-mat-khau-nhap-lai', 'Moi-54321');
      roi('ho-so-mat-khau-nhap-lai');
      await veLai();

      expect(loiNhapLai()).toBe('loi.CORE.CLIENT.VALIDATION_MISMATCH');
      expect(o('ho-so-mat-khau-nhap-lai').getAttribute('aria-invalid')).toBe('true');
      expect(o('ho-so-mat-khau-moi').getAttribute('aria-invalid')).toBeNull();

      page.doiMatKhau();
      await veLai();

      expect(doiMatKhau.doiTuNguyen).not.toHaveBeenCalled();
      expect(loiNhapLai()).toBe('loi.CORE.CLIENT.VALIDATION_MISMATCH');
    });

    it('sửa ô mật khẩu mới cho khớp → lỗi không khớp biến mất; bấm Đổi thì gửi', async () => {
      doiMatKhau.doiTuNguyen.mockReturnValue(of(undefined));
      go('ho-so-mat-khau-hien-tai', 'cu');
      go('ho-so-mat-khau-moi', 'Moi-12345');
      go('ho-so-mat-khau-nhap-lai', 'Moi-54321');
      roi('ho-so-mat-khau-nhap-lai');
      await veLai();
      expect(loiNhapLai()).toBe('loi.CORE.CLIENT.VALIDATION_MISMATCH');

      go('ho-so-mat-khau-moi', 'Moi-54321');
      await veLai();
      expect(loiNhapLai()).toBeUndefined();

      page.doiMatKhau();
      expect(doiMatKhau.doiTuNguyen).toHaveBeenCalledExactlyOnceWith({
        currentPassword: 'cu',
        newPassword: 'Moi-54321',
      });
    });

    it('ô nhập lại trống → lỗi bắt buộc, không phải lỗi không khớp', async () => {
      go('ho-so-mat-khau-hien-tai', 'cu');
      go('ho-so-mat-khau-moi', 'Moi-12345');

      page.doiMatKhau();
      await veLai();

      expect(loiNhapLai()).toBe('loi.CORE.CLIENT.VALIDATION_REQUIRED');
    });

    // Luật ba nhánh (Screens/01 "kiểm tra dữ liệu"): ô đã chạm mang giá trị không khớp thì hiện lỗi,
    // bất kể người dùng gõ ô nào trước.
    it('gõ ô nhập lại khi ô mật khẩu mới CHƯA từng gõ → lỗi không khớp hiện ngay dưới ô nhập lại', async () => {
      go('ho-so-mat-khau-nhap-lai', 'Moi-54321');
      roi('ho-so-mat-khau-nhap-lai');
      await veLai();

      expect(loiNhapLai()).toBe('loi.CORE.CLIENT.VALIDATION_MISMATCH');
    });
  });

  // fe-api-client.md §6.1: lượt ĐỌC của màn chết cùng màn — rời màn thì request đang chạy bị huỷ.
  it('rời màn khi GET hồ sơ đang chạy → request bị huỷ, không sống quá màn', () => {
    const nguon = new Subject<HoSo>();
    service.layHoSo.mockReturnValue(nguon);
    page.thuLaiTaiHoSo();
    expect(nguon.observed).toBe(true);

    fixture.destroy();

    expect(nguon.observed).toBe(false);
  });

  // Design/Screens/03 §Trạng thái, "kiểm tra dữ liệu": bấm gửi khi còn lỗi → focus về ô lỗi đầu tiên
  // CỦA FORM ĐÓ (fe-ui-conventions.md §6.2, `focusOSaiKhiGuiSai`). Màn có hai form: gốc tìm ô sai
  // của mỗi form là chính form đó, nên ô sai của form kia không được giành focus.
  describe('bấm gửi khi còn lỗi → focus về ô sai đầu tiên của chính form đó', () => {
    function o(id: string): HTMLInputElement | null {
      return (fixture.nativeElement as HTMLElement).querySelector<HTMLInputElement>(`input#${id}`);
    }

    function go(id: string, giaTri: string): void {
      const input = o(id);
      if (!input) throw new Error(`Không thấy ô #${id}`);
      input.value = giaTri;
      input.dispatchEvent(new Event('input'));
    }

    function boFocus(): void {
      (document.activeElement as HTMLElement | null)?.blur();
    }

    it('Lưu khi số điện thoại sai khuôn → focus về ô số điện thoại, không gửi', async () => {
      service.capNhatHoSo.mockReturnValue(of(HO_SO));
      go('ho-so-so-dien-thoai', '0912 abc 678');
      boFocus();

      page.luuThongTin();
      await veLai();

      expect(service.capNhatHoSo).not.toHaveBeenCalled();
      expect(document.activeElement).toBe(o('ho-so-so-dien-thoai'));
    });

    it('Đổi mật khẩu khi thiếu ô → focus về ô thiếu đầu tiên CỦA FORM MẬT KHẨU, dù form thông tin đang có ô sai phía trên', async () => {
      // Form thông tin để lại một ô sai ĐÃ vẽ `aria-invalid` — đứng trước form mật khẩu trên trang.
      service.capNhatHoSo.mockReturnValue(of(HO_SO));
      go('ho-so-so-dien-thoai', '0912 abc 678');
      page.luuThongTin();
      await veLai();
      expect(o('ho-so-so-dien-thoai')?.getAttribute('aria-invalid')).toBe('true');

      doiMatKhau.doiTuNguyen.mockReturnValue(of(undefined));
      page.formMatKhau.setValue({ currentPassword: 'cu', newPassword: '', confirmNewPassword: '' });
      boFocus();

      page.doiMatKhau();
      await veLai();

      expect(doiMatKhau.doiTuNguyen).not.toHaveBeenCalled();
      expect(document.activeElement).toBe(o('ho-so-mat-khau-moi'));
    });
  });
});

/**
 * fe-ui-conventions.md §6.2 — hộp xác nhận từ bỏ cờ đặc quyền không có form: banner `danger` trong
 * hộp xác nhận `core-dialog-confirm` (Design/Screens/03 §Trạng thái, "Từ bỏ cờ hỏng") lấy câu từ `fieldErrorsText`, page
 * không tự chọn câu của mã gốc. profile.md §3 không khai `fieldErrors` cho lệnh này, nên ca mã con ở
 * đây ghim LUẬT của khu lỗi chung, không phải một ca hợp đồng; ca không `fieldErrors` là đường đi thật.
 */
describe('HoSoPage — câu của banner lỗi trong hộp từ bỏ cờ đặc quyền (fe-ui-conventions.md §6.2)', () => {
  const CAU_GOC_VALIDATION = 'Kiểm tra lại các trường được đánh dấu.';
  const CAU_REQUIRED = 'Trường này là bắt buộc.';
  const CAU_NO_OTHER_ADMIN = 'Chưa từ bỏ được: đơn vị cần ít nhất một tài khoản khác.';

  class CauLoiLoader extends TranslateLoader {
    getTranslation(): Observable<TranslationObject> {
      return of({
        loi: {
          CORE: {
            VALIDATION: { FAILED: CAU_GOC_VALIDATION, REQUIRED: CAU_REQUIRED },
            PROFILE: { NO_OTHER_PERMISSION_ADMIN: CAU_NO_OTHER_ADMIN },
          },
        },
      });
    }
  }

  interface TuBoTest {
    moHopXacNhanTuBo(): void;
    xacNhanTuBoCoDacQuyen(): void;
  }
  let service: Mocked<Pick<HoSoService, 'layHoSo' | 'tuBoCoDacQuyen'>>;
  let fixture: ComponentFixture<HoSoPage>;

  beforeEach(async () => {
    service = { layHoSo: vi.fn(), tuBoCoDacQuyen: vi.fn() };
    service.layHoSo.mockReturnValue(of({ ...HO_SO, coDacQuyen: true }));
    await TestBed.configureTestingModule({
      imports: [HoSoPage],
      providers: [
        provideZonelessChangeDetection(),
        { provide: HoSoService, useValue: service },
        {
          provide: DoiMatKhauService,
          useValue: { doiTuNguyen: vi.fn() },
        },
        { provide: AuthService, useValue: { lamMoiPhien: () => Promise.resolve() } },
        {
          provide: CORE_I18N,
          useValue: {
            languages: [
              {
                code: 'vi',
                nativeName: 'Tiếng Việt',
                dateTimeFormat: 'HH:mm dd/MM/y',
                localeData: localeVi,
              },
            ],
            defaultLanguage: 'vi',
            sources: [],
          },
        },
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(CauLoiLoader),
        }),
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(HoSoPage);
    fixture.detectChanges();
    await fixture.whenStable();
  });

  /** Xác nhận từ bỏ với lỗi cho trước, rồi đọc thân banner trong hộp xác nhận — thứ người dùng thấy. */
  async function tuBoHong(loi: ApiFailureError): Promise<string | undefined> {
    service.tuBoCoDacQuyen.mockReturnValue(throwError(() => loi));
    const page = fixture.componentInstance as unknown as TuBoTest;
    page.moHopXacNhanTuBo();
    page.xacNhanTuBoCoDacQuyen();
    fixture.detectChanges();
    await fixture.whenStable();
    // Hộp xác nhận dựng ở lớp phủ, ngoài cây của màn.
    const tim = (): Element | null =>
      document.querySelector('[role="alertdialog"] .core-dialog__error-text');
    for (let i = 0; i < 100 && !tim(); i++) {
      await new Promise((xong) => setTimeout(xong, 20));
      fixture.detectChanges();
    }
    return tim()?.textContent?.trim();
  }

  it('fieldErrors mang mã con → banner trong hộp hiện câu của MÃ CON, không phải câu mã gốc', async () => {
    const cau = await tuBoHong(
      loiApi('CORE.VALIDATION.FAILED', {
        KhoaLa: [{ code: 'CORE.VALIDATION.REQUIRED', messageParams: null }],
      }),
    );

    expect(cau).toBe(CAU_REQUIRED);
    expect(cau).not.toContain(CAU_GOC_VALIDATION);
  });

  it('không kèm fieldErrors (NO_OTHER_PERMISSION_ADMIN) → câu của mã gốc như cũ', async () => {
    expect(await tuBoHong(loiApi('CORE.PROFILE.NO_OTHER_PERMISSION_ADMIN', null))).toBe(
      CAU_NO_OTHER_ADMIN,
    );
  });
});

/**
 * Design/Screens/03 §Trạng thái, "Từ bỏ cờ hỏng": hộp giữ mở; "Riêng `PERMISSION_BYPASS_NOT_HELD`: đóng
 * hộp xong gọi lại `GET` hồ sơ để banner nhắc và khối cờ phản ánh đúng dữ liệu". Cách hiểu hẹp theo
 * chữ: chỉ tải lại khi hộp được đóng lúc lần từ bỏ GẦN NHẤT hỏng với đúng mã đó — đóng hộp không lỗi,
 * hay sau mã khác, thì không tải lại. Đóng bằng nút Huỷ thật của hộp (Escape và backdrop cùng đi qua
 * `cancelled`).
 */
describe('HoSoPage — từ bỏ cờ hỏng với PERMISSION_BYPASS_NOT_HELD: đóng hộp xong gọi lại GET hồ sơ', () => {
  const NOT_HELD = 'CORE.PROFILE.PERMISSION_BYPASS_NOT_HELD';

  let service: Mocked<Pick<HoSoService, 'layHoSo' | 'tuBoCoDacQuyen'>>;
  let fixture: ComponentFixture<HoSoPage>;

  interface TuBoTest {
    moHopXacNhanTuBo(): void;
    xacNhanTuBoCoDacQuyen(): void;
  }

  beforeEach(async () => {
    service = { layHoSo: vi.fn(), tuBoCoDacQuyen: vi.fn() };
    // Lần GET đầu: còn cờ. Mọi lần GET sau: máy chủ nói đã hết cờ.
    service.layHoSo
      .mockReturnValueOnce(of({ ...HO_SO, coDacQuyen: true }))
      .mockReturnValueOnce(of(HO_SO));
    await TestBed.configureTestingModule({
      imports: [HoSoPage],
      providers: [
        provideZonelessChangeDetection(),
        { provide: HoSoService, useValue: service },
        {
          provide: DoiMatKhauService,
          useValue: { doiTuNguyen: vi.fn() },
        },
        { provide: AuthService, useValue: { lamMoiPhien: () => Promise.resolve() } },
        {
          provide: CORE_I18N,
          useValue: {
            languages: [
              {
                code: 'vi',
                nativeName: 'Tiếng Việt',
                dateTimeFormat: 'HH:mm dd/MM/y',
                localeData: localeVi,
              },
            ],
            defaultLanguage: 'vi',
            sources: [],
          },
        },
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(FakeTranslateLoader),
        }),
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(HoSoPage);
    fixture.detectChanges();
    await fixture.whenStable();
  });

  async function veLai(): Promise<void> {
    fixture.detectChanges();
    await fixture.whenStable();
  }

  function trang(): HTMLElement {
    return fixture.nativeElement as HTMLElement;
  }

  /** Mở hộp, bấm xác nhận; mỗi phần tử của `loi` là kết quả của một lần bấm xác nhận. */
  async function tuBoHong(...loi: ApiFailureError[]): Promise<void> {
    const page = fixture.componentInstance as unknown as TuBoTest;
    page.moHopXacNhanTuBo();
    await veLai();
    for (const l of loi) {
      service.tuBoCoDacQuyen.mockReturnValue(throwError(() => l));
      page.xacNhanTuBoCoDacQuyen();
      await veLai();
    }
  }

  async function bamHuyTrongHop(): Promise<void> {
    const nutHuy = document.querySelector<HTMLButtonElement>(
      '[role="alertdialog"] button[data-autofocus]',
    );
    if (!nutHuy) throw new Error('Không thấy nút Huỷ của hộp xác nhận');
    nutHuy.click();
    await veLai();
    // `closed` (nên gọi lại GET hồ sơ) phát SAU chiều ra của hộp: chờ hoạt cảnh xong rồi vẽ lại.
    await choChuyenDongXong();
    await veLai();
  }

  it('NOT_HELD → hộp giữ mở, CHƯA tải lại; đóng hộp → gọi lại GET, banner nhắc và Card cờ biến mất', async () => {
    expect(trang().textContent).toContain('hoSo.coDacQuyen.nhac.tieuDe');

    await tuBoHong(loiApi(NOT_HELD, null));

    expect(
      document.querySelector('[role="alertdialog"] .core-dialog__error-text')?.textContent,
    ).toContain(`msg:${NOT_HELD}`);
    expect(service.layHoSo, 'hộp còn mở thì chưa tải lại').toHaveBeenCalledTimes(1);

    await bamHuyTrongHop();

    expect(document.querySelector('[role="alertdialog"]'), 'hộp đã đóng').toBeNull();
    expect(service.layHoSo).toHaveBeenCalledTimes(2);
    expect(trang().textContent).not.toContain('hoSo.coDacQuyen.nhac.tieuDe');
    expect(trang().textContent).not.toContain('hoSo.coDacQuyen.tieuDe');
  });

  it('mở hộp rồi Huỷ, không có lỗi → KHÔNG tải lại', async () => {
    await tuBoHong();
    await bamHuyTrongHop();

    expect(service.layHoSo).toHaveBeenCalledTimes(1);
  });

  it('hỏng với mã khác (NO_OTHER_PERMISSION_ADMIN) → đóng hộp → KHÔNG tải lại', async () => {
    await tuBoHong(loiApi('CORE.PROFILE.NO_OTHER_PERMISSION_ADMIN', null));
    await bamHuyTrongHop();

    expect(service.layHoSo).toHaveBeenCalledTimes(1);
  });

  it('NOT_HELD rồi bấm lại gặp mất kết nối → đóng hộp → KHÔNG tải lại (lần thử gần nhất quyết)', async () => {
    await tuBoHong(loiApi(NOT_HELD, null), new ApiFailureError(null));
    await bamHuyTrongHop();

    expect(service.layHoSo).toHaveBeenCalledTimes(1);
  });

  it('đóng sau NOT_HELD đã tải lại một lần; mở lại rồi Huỷ không lỗi → KHÔNG tải lại lần nữa', async () => {
    await tuBoHong(loiApi(NOT_HELD, null));
    await bamHuyTrongHop();
    expect(service.layHoSo).toHaveBeenCalledTimes(2);

    await tuBoHong();
    await bamHuyTrongHop();

    expect(service.layHoSo).toHaveBeenCalledTimes(2);
  });
});

/**
 * Lớp lỗi xuyên suốt (5xx, 403 `CORE.AUTH.*` trừ `PASSWORD_CHANGE_REQUIRED`) qua ĐƯỜNG THẬT:
 * `HoSoService` thật (request mang MAN_TU_HIEN_LOI) → `errorInterceptor` thật → page. Interceptor
 * toast kèm `traceId`; banner của form KHÔNG hiện gì — không hiện hai lần.
 */
describe('HoSoPage — 500 khi lưu thông tin: toast kèm traceId, banner của form không hiện gì', () => {
  let fixture: ComponentFixture<HoSoPage>;
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HoSoPage],
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient(withInterceptors([errorInterceptor])),
        // Lỗi tầng core/ đi cổng BEN_HIEN_LOI (ADR-0142) — spec ghi lại, không mở hộp.
        provideBenHienLoiGhiLai(),
        provideHttpClientTesting(),
        { provide: SessionExpiryHandler, useValue: { handle: () => undefined } },
        { provide: XsrfTokenStore, useValue: { token: () => null, lamMoi: () => of('t') } },
        {
          provide: AuthService,
          useValue: { lamMoiPhien: () => Promise.resolve(), lamMoiQuyen: () => undefined },
        },
        {
          provide: DoiMatKhauService,
          useValue: { doiTuNguyen: vi.fn() },
        },
        {
          provide: CORE_I18N,
          useValue: {
            languages: [
              {
                code: 'vi',
                nativeName: 'Tiếng Việt',
                dateTimeFormat: 'HH:mm dd/MM/y',
                localeData: localeVi,
              },
            ],
            defaultLanguage: 'vi',
            sources: [],
          },
        },
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(FakeTranslateLoader),
        }),
      ],
    }).compileComponents();
    httpMock = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(HoSoPage);
    fixture.detectChanges();
    httpMock.expectOne({ method: 'GET', url: '/core/profile' }).flush({
      success: true,
      data: {
        userName: 'an',
        email: 'an@b.vn',
        fullName: 'Nguyễn An',
        phoneNumber: null,
        preferredLanguage: null,
        hasPermissionBypass: false,
        version: 'v-1',
      },
      error: null,
      traceId: 't-get',
    });
    fixture.detectChanges();
    await fixture.whenStable();
  });

  afterEach(() => httpMock.verify());

  it('PUT hồ sơ trả 500 CORE.SYSTEM.UNEXPECTED → toast mang traceId; banner lỗi lưu trống', async () => {
    const page = fixture.componentInstance as unknown as PageTest;

    page.luuThongTin();
    httpMock.expectOne({ method: 'PUT', url: '/core/profile' }).flush(
      {
        success: false,
        data: null,
        error: {
          code: 'CORE.SYSTEM.UNEXPECTED',
          type: 'Unexpected',
          message: 'msg:CORE.SYSTEM.UNEXPECTED',
          messageParams: null,
          fieldErrors: null,
        },
        traceId: 'trace-500',
      },
      { status: 500, statusText: 'Internal Server Error' },
    );
    fixture.detectChanges();
    await fixture.whenStable();

    // Hộp lỗi (tone danger) của lớp xuyên suốt — bản hiện thực thật: hien-loi-bang-hop.service.spec.ts.
    const loi = TestBed.inject(BenHienLoiGhiLai).daHien.at(-1);
    expect(loi?.ma).toBe('CORE.SYSTEM.UNEXPECTED');
    expect(loi?.traceId).toBe('trace-500');
    expect(page.loiLuuThongTin()).toBeNull();
    expect((fixture.nativeElement as HTMLElement).textContent).not.toContain(
      'msg:CORE.SYSTEM.UNEXPECTED',
    );
  });
});

/**
 * Design/Screens/03 — từ bỏ cờ đổi TẬP QUYỀN, nên phiên (`me`) và menu phải cùng làm mới:
 * - thành công → gọi lại `me` và nạp lại menu (bảng "Thao tác xong");
 * - `PERMISSION_BYPASS_NOT_HELD` → làm mới phiên (`me` + menu) NGAY khi nhận mã, hộp còn mở; `GET`
 *   hồ sơ vẫn chờ đóng hộp (§Trạng thái).
 * Đi đường thật: `AuthService`, `MenuStore`, `HoSoService`, `errorInterceptor` thật; đếm request.
 */
describe('HoSoPage — từ bỏ cờ: làm mới phiên (me) VÀ nạp lại menu', () => {
  const URL_ME = '/core/auth/me';
  const URL_MENU = '/core/meta/menu';
  const URL_TU_BO = '/core/profile/renounce-permission-bypass';
  const PHIEN = {
    id: 'u-1',
    userName: 'an',
    email: 'an@b.vn',
    fullName: 'Nguyễn An',
    roles: [],
    permissions: ['core.role.grant'],
    mustChangePassword: false,
    isSystemOperator: false,
    sessionMinutes: 30,
    preferredLanguage: null,
    tenantCode: 'DV',
    tenantName: 'Đơn vị',
  };
  const HO_SO_DTO = {
    userName: 'an',
    email: 'an@b.vn',
    fullName: 'Nguyễn An',
    phoneNumber: null,
    preferredLanguage: null,
    hasPermissionBypass: true,
    version: 'v-1',
  };

  let fixture: ComponentFixture<HoSoPage>;
  let httpMock: HttpTestingController;

  interface TuBoTest {
    moHopXacNhanTuBo(): void;
    xacNhanTuBoCoDacQuyen(): void;
  }

  function ok(data: unknown): object {
    return { success: true, data, error: null, traceId: 't' };
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HoSoPage],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        provideHttpClient(withInterceptors([errorInterceptor])),
        // Lỗi tầng core/ đi cổng BEN_HIEN_LOI (ADR-0142) — spec ghi lại, không mở hộp.
        provideBenHienLoiGhiLai(),
        provideHttpClientTesting(),
        { provide: SessionExpiryHandler, useValue: { handle: () => undefined } },
        {
          provide: DoiMatKhauService,
          useValue: { doiTuNguyen: vi.fn() },
        },
        {
          provide: CORE_I18N,
          useValue: {
            languages: [
              {
                code: 'vi',
                nativeName: 'Tiếng Việt',
                dateTimeFormat: 'HH:mm dd/MM/y',
                localeData: localeVi,
              },
            ],
            defaultLanguage: 'vi',
            sources: [],
          },
        },
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(FakeTranslateLoader),
        }),
      ],
    }).compileComponents();
    httpMock = TestBed.inject(HttpTestingController);
    // Phiên đã đăng nhập — `lamMoiPhien` không gọi `me` khi chưa có phiên.
    TestBed.inject(AuthService).napPhienKhoiDong().subscribe();
    httpMock.expectOne(URL_ME).flush(ok(PHIEN));

    fixture = TestBed.createComponent(HoSoPage);
    fixture.detectChanges();
    httpMock.expectOne({ method: 'GET', url: '/core/profile' }).flush(ok(HO_SO_DTO));
    await veLai();
  });

  afterEach(() => httpMock.verify());

  async function veLai(): Promise<void> {
    fixture.detectChanges();
    await fixture.whenStable();
  }

  async function moHopVaXacNhan(): Promise<void> {
    const page = fixture.componentInstance as unknown as TuBoTest;
    page.moHopXacNhanTuBo();
    await veLai();
    page.xacNhanTuBoCoDacQuyen();
  }

  /** Số request menu đang chờ — trả lời hết để `verify()` không còn request treo. */
  function soLanNapMenu(): number {
    const ds = httpMock.match(URL_MENU);
    ds.forEach((r) => r.flush(ok([])));
    return ds.length;
  }

  async function bamHuyTrongHop(): Promise<void> {
    const nutHuy = document.querySelector<HTMLButtonElement>(
      '[role="alertdialog"] button[data-autofocus]',
    );
    if (!nutHuy) throw new Error('Không thấy nút Huỷ của hộp xác nhận');
    nutHuy.click();
    await veLai();
    // `closed` (nên gọi lại GET hồ sơ) phát SAU chiều ra của hộp: chờ hoạt cảnh xong rồi vẽ lại.
    await choChuyenDongXong();
    await veLai();
  }

  it('thành công → `me` gọi SAU khi POST xong; `me` về thì menu nạp lại đúng một lần', async () => {
    await moHopVaXacNhan();
    httpMock.expectNone(URL_ME);

    httpMock.expectOne({ method: 'POST', url: URL_TU_BO }).flush(ok(null));
    httpMock.expectOne(URL_ME).flush(ok({ ...PHIEN, permissions: [] }));

    expect(soLanNapMenu()).toBe(1);
    httpMock
      .expectOne({ method: 'GET', url: '/core/profile' })
      .flush(ok({ ...HO_SO_DTO, hasPermissionBypass: false }));
  });

  it('PERMISSION_BYPASS_NOT_HELD → `me` gọi NGAY (hộp còn mở), menu nạp lại một lần; GET hồ sơ chỉ sau khi đóng hộp', async () => {
    await moHopVaXacNhan();
    httpMock.expectOne({ method: 'POST', url: URL_TU_BO }).flush(
      {
        success: false,
        data: null,
        error: {
          code: 'CORE.PROFILE.PERMISSION_BYPASS_NOT_HELD',
          type: 'BusinessRule',
          message: 'msg',
          messageParams: null,
          fieldErrors: null,
        },
        traceId: 't-422',
      },
      { status: 422, statusText: 'Unprocessable Entity' },
    );
    await veLai();

    expect(document.querySelector('[role="alertdialog"]'), 'hộp còn mở').not.toBeNull();
    httpMock.expectOne(URL_ME).flush(ok({ ...PHIEN, permissions: [] }));
    expect(soLanNapMenu()).toBe(1);
    httpMock.expectNone({ method: 'GET', url: '/core/profile' });

    await bamHuyTrongHop();

    httpMock
      .expectOne({ method: 'GET', url: '/core/profile' })
      .flush(ok({ ...HO_SO_DTO, hasPermissionBypass: false }));
    httpMock.expectNone(URL_ME);
    expect(soLanNapMenu()).toBe(0);
  });

  it('mở hộp rồi Huỷ, không có lỗi → không `me`, không nạp menu', async () => {
    const page = fixture.componentInstance as unknown as TuBoTest;
    page.moHopXacNhanTuBo();
    await veLai();

    await bamHuyTrongHop();

    httpMock.expectNone(URL_ME);
    expect(soLanNapMenu()).toBe(0);
  });
});

/** Dựng `HoSoPage` với service giả; `layHoSo` trả `nguon`. Dùng cho hai khối dưới. */
async function dungHoSo(nguon: Observable<HoSo>): Promise<{
  fixture: ComponentFixture<HoSoPage>;
  service: Mocked<Pick<HoSoService, 'layHoSo' | 'capNhatHoSo' | 'tuBoCoDacQuyen'>>;
  veLai: () => Promise<void>;
}> {
  const service: Mocked<Pick<HoSoService, 'layHoSo' | 'capNhatHoSo' | 'tuBoCoDacQuyen'>> = {
    layHoSo: vi.fn(),
    capNhatHoSo: vi.fn(),
    tuBoCoDacQuyen: vi.fn(),
  };
  service.layHoSo.mockReturnValue(nguon);
  await TestBed.configureTestingModule({
    imports: [HoSoPage],
    providers: [
      provideZonelessChangeDetection(),
      { provide: HoSoService, useValue: service },
      {
        provide: DoiMatKhauService,
        useValue: { doiTuNguyen: vi.fn() },
      },
      { provide: AuthService, useValue: { lamMoiPhien: () => Promise.resolve() } },
      {
        provide: CORE_I18N,
        useValue: {
          languages: [
            {
              code: 'vi',
              nativeName: 'Tiếng Việt',
              dateTimeFormat: 'HH:mm dd/MM/y',
              localeData: localeVi,
            },
          ],
          defaultLanguage: 'vi',
          sources: [],
        },
      },
      provideTranslateService({
        lang: 'vi',
        fallbackLang: 'vi',
        loader: provideTranslateLoader(FakeTranslateLoader),
      }),
    ],
  }).compileComponents();
  const fixture = TestBed.createComponent(HoSoPage);
  const veLai = async (): Promise<void> => {
    fixture.detectChanges();
    await fixture.whenStable();
    TestBed.tick();
    fixture.detectChanges();
  };
  await veLai();
  return { fixture, service, veLai };
}

/**
 * Design/Screens/03-ho-so-ca-nhan.md §Trạng thái "lỗi": `GET` hỏng → `Card` `state="error"` + Thử
 * lại; tiêu đề `hoSo.loi.taiThatBai` luôn có; thân là câu `dichLoiChoMan` — lớp lỗi xuyên suốt thì
 * không thân (chi tiết và `traceId` ở toast; không viết "xem thông báo").
 */
describe('HoSoPage — tải hồ sơ hỏng: khung lỗi giữ nguyên, thân theo dichLoiChoMan', () => {
  function loiTai(code: string, status: number): ApiFailureError {
    return new ApiFailureError(
      {
        success: false,
        data: null,
        error: { code, type: 'X', message: `msg:${code}`, messageParams: null, fieldErrors: null },
        traceId: 't',
      },
      status,
    );
  }

  function theLoiTai(fixture: ComponentFixture<HoSoPage>): HTMLElement | null {
    return (fixture.nativeElement as HTMLElement).querySelector('core-card[data-state="error"]');
  }

  function cauLoi(fixture: ComponentFixture<HoSoPage>): string {
    return (
      theLoiTai(fixture)?.querySelector('.core-card__message')?.textContent?.trim() ?? '<không thẻ lỗi>'
    );
  }

  it('lớp xuyên suốt (500) → tiêu đề có, KHÔNG thân, nút Thử lại còn', async () => {
    const { fixture } = await dungHoSo(throwError(() => loiTai('CORE.SYSTEM.UNEXPECTED', 500)));

    expect(cauLoi(fixture)).toBe('hoSo.loi.taiThatBai');
    expect(cauLoi(fixture)).not.toContain('msg:');
    expect(cauLoi(fixture)).not.toContain('loi.CORE');
    expect(theLoiTai(fixture)?.querySelector('button[coreButton]')?.textContent?.trim()).toBe(
      'chung.thuLai',
    );
  });

  it('5xx không envelope (503) → cũng không thân — không phải câu mất kết nối', async () => {
    const { fixture } = await dungHoSo(throwError(() => new ApiFailureError(null, 503)));

    expect(cauLoi(fixture)).not.toContain('loi.CORE.CLIENT.NO_CONNECTION');
    expect(cauLoi(fixture)).toContain('hoSo.loi.taiThatBai');
  });

  it('lỗi ngoài lớp (mất kết nối, status 0) → thân là câu mất kết nối', async () => {
    const { fixture } = await dungHoSo(throwError(() => new ApiFailureError(null, 0)));

    expect(cauLoi(fixture)).toContain('loi.CORE.CLIENT.NO_CONNECTION');
  });
});

/**
 * fe-routing-guard.md §4.1 "Chỉ hỏi khi giá trị THẬT SỰ đổi": gõ rồi sửa về đúng giá trị đã nạp
 * không còn là thay đổi — hỏi "Rời trang?" lúc đó là hỏi thừa. Form mật khẩu: "đổi" khi còn ô không
 * rỗng. Đọc qua `UnsavedChangesService` thật — đúng thứ guard và khung ứng dụng đọc.
 */
describe('HoSoPage — "còn thay đổi chưa lưu" so giá trị, không so cờ dirty', () => {
  let fixture: ComponentFixture<HoSoPage>;
  let veLai: () => Promise<void>;
  let thayDoi: UnsavedChangesService;

  beforeEach(async () => {
    ({ fixture, veLai } = await dungHoSo(of({ ...HO_SO, soDienThoai: '0912' })));
    thayDoi = TestBed.inject(UnsavedChangesService);
  });

  function go(id: string, giaTri: string): void {
    // `id` tĩnh nằm thẳng trên phần tử nhập (`<input coreInput>`, `<select coreInput>`).
    const el = (fixture.nativeElement as HTMLElement).querySelector<
      HTMLInputElement | HTMLSelectElement
    >(`input#${id}, select#${id}`);
    if (!el) throw new Error(`Không thấy ô #${id}`);
    el.value = giaTri;
    el.dispatchEvent(new Event(el instanceof HTMLSelectElement ? 'change' : 'input'));
  }

  it('điểm xuất phát: vừa nạp xong → không có thay đổi', () => {
    expect(thayDoi.coThayDoiChuaLuu()).toBe(false);
  });

  it('gõ họ tên khác → có thay đổi; gõ trả về đúng tên đã nạp → KHÔNG còn thay đổi', async () => {
    go('ho-so-ho-ten', 'Tên khác');
    await veLai();
    expect(thayDoi.coThayDoiChuaLuu()).toBe(true);

    go('ho-so-ho-ten', HO_SO.hoTen);
    await veLai();
    expect(thayDoi.coThayDoiChuaLuu()).toBe(false);
  });

  it('số điện thoại và ngôn ngữ đổi rồi trả về → KHÔNG còn thay đổi', async () => {
    go('ho-so-so-dien-thoai', '0999');
    go('ho-so-ngon-ngu', 'vi');
    await veLai();
    expect(thayDoi.coThayDoiChuaLuu()).toBe(true);

    go('ho-so-so-dien-thoai', '0912');
    go('ho-so-ngon-ngu', '__mac-dinh__');
    await veLai();
    expect(thayDoi.coThayDoiChuaLuu()).toBe(false);
  });

  it('form mật khẩu: gõ một ô → có thay đổi; xoá trắng lại → KHÔNG còn thay đổi', async () => {
    go('ho-so-mat-khau-hien-tai', 'abc');
    await veLai();
    expect(thayDoi.coThayDoiChuaLuu()).toBe(true);

    go('ho-so-mat-khau-hien-tai', '');
    await veLai();
    expect(thayDoi.coThayDoiChuaLuu()).toBe(false);
  });
});

/**
 * Design/Screens/03 bảng "Thao tác xong", dòng "Từ bỏ cờ": không có việc nạp lại form thông tin. GET
 * hồ sơ sau khi từ bỏ vẫn chạy — POST trả `data: null` mà ghi vào chính bản ghi tài khoản, nên
 * `version` đang giữ hết hiệu lực (wiki-core/be/06-concurrency-control.md §6.3 luật 4) — nhưng lượt
 * GET đó KHÔNG được đè giá trị đang gõ dở của form thông tin, cũng không dời mốc so sánh của guard.
 */
describe('HoSoPage — từ bỏ cờ khi form thông tin đang gõ dở', () => {
  interface TuBoTest {
    moHopXacNhanTuBo(): void;
    xacNhanTuBoCoDacQuyen(): void;
    dongHopXacNhanTuBo(): void;
    luuThongTin(): void;
    thuLaiTaiHoSo(): void;
  }

  const SO_GO_DO = '0912 345 678';

  let fixture: ComponentFixture<HoSoPage>;
  let service: Mocked<Pick<HoSoService, 'layHoSo' | 'capNhatHoSo' | 'tuBoCoDacQuyen'>>;
  let veLai: () => Promise<void>;
  let thayDoi: UnsavedChangesService;
  let page: TuBoTest;

  beforeEach(async () => {
    ({ fixture, service, veLai } = await dungHoSo(of({ ...HO_SO, coDacQuyen: true })));
    thayDoi = TestBed.inject(UnsavedChangesService);
    page = fixture.componentInstance as unknown as TuBoTest;
  });

  function oSoDienThoai(): HTMLInputElement {
    const o = (fixture.nativeElement as HTMLElement).querySelector<HTMLInputElement>(
      'input#ho-so-so-dien-thoai',
    );
    if (!o) throw new Error('Không thấy ô số điện thoại');
    return o;
  }

  async function goSoDienThoai(giaTri: string): Promise<void> {
    const o = oSoDienThoai();
    o.value = giaTri;
    o.dispatchEvent(new Event('input'));
    await veLai();
  }

  async function tuBoThanhCong(hoSoSauTuBo: HoSo): Promise<void> {
    service.tuBoCoDacQuyen.mockReturnValue(of(undefined));
    service.layHoSo.mockReturnValue(of(hoSoSauTuBo));
    page.moHopXacNhanTuBo();
    await veLai();
    page.xacNhanTuBoCoDacQuyen();
    await veLai();
  }

  it('từ bỏ thành công → số gõ dở còn nguyên trên ô, guard vẫn thấy thay đổi; Lưu gửi version MỚI', async () => {
    await goSoDienThoai(SO_GO_DO);
    expect(thayDoi.coThayDoiChuaLuu()).toBe(true);

    await tuBoThanhCong({ ...HO_SO, coDacQuyen: false, version: 'v-2' });

    expect(service.layHoSo, 'GET lại để lấy version mới').toHaveBeenCalledTimes(2);
    expect(oSoDienThoai().value, 'giá trị gõ dở còn nguyên').toBe(SO_GO_DO);
    expect(thayDoi.coThayDoiChuaLuu(), 'guard vẫn thấy thay đổi').toBe(true);
    expect(
      (fixture.nativeElement as HTMLElement).textContent,
      'cờ vẫn nạp theo GET: banner nhắc biến mất',
    ).not.toContain('hoSo.coDacQuyen.nhac.tieuDe');

    service.capNhatHoSo.mockReturnValue(of(HO_SO));
    page.luuThongTin();
    expect(service.capNhatHoSo).toHaveBeenCalledExactlyOnceWith({
      fullName: HO_SO.hoTen,
      phoneNumber: SO_GO_DO,
      preferredLanguage: null,
      version: 'v-2',
    });
  });

  it('NOT_HELD → đóng hộp → GET lại: số gõ dở còn nguyên, guard vẫn thấy thay đổi', async () => {
    await goSoDienThoai(SO_GO_DO);
    service.tuBoCoDacQuyen.mockReturnValue(
      throwError(() => loiApi('CORE.PROFILE.PERMISSION_BYPASS_NOT_HELD', null)),
    );
    service.layHoSo.mockReturnValue(of({ ...HO_SO, coDacQuyen: false, version: 'v-2' }));
    page.moHopXacNhanTuBo();
    await veLai();
    page.xacNhanTuBoCoDacQuyen();
    await veLai();
    page.dongHopXacNhanTuBo();
    await veLai();

    expect(service.layHoSo).toHaveBeenCalledTimes(2);
    expect(oSoDienThoai().value).toBe(SO_GO_DO);
    expect(thayDoi.coThayDoiChuaLuu()).toBe(true);
  });

  // Design/Screens/03 "Thao tác xong", dòng "Từ bỏ cờ": gỡ banner nhắc và Card cờ NGAY khi POST 200 —
  // không đợi GET kế tiếp, vì GET đó có thể hỏng.
  it('POST từ bỏ 200 rồi GET hồ sơ hỏng → banner nhắc và Card cờ đã gỡ', async () => {
    const goc = fixture.nativeElement as HTMLElement;
    expect(goc.textContent).toContain('hoSo.coDacQuyen.nhac.tieuDe');
    service.tuBoCoDacQuyen.mockReturnValue(of(undefined));
    service.layHoSo.mockReturnValue(throwError(() => new ApiFailureError(null, 0)));

    page.moHopXacNhanTuBo();
    await veLai();
    page.xacNhanTuBoCoDacQuyen();
    await veLai();

    expect(goc.querySelector('core-card[data-state="error"]'), 'GET hỏng thật').not.toBeNull();
    expect(goc.textContent).not.toContain('hoSo.coDacQuyen.nhac.tieuDe');
    expect(goc.textContent).not.toContain('hoSo.coDacQuyen.tieuDe');
  });

  it('form KHÔNG dở → GET sau từ bỏ nạp giá trị máy chủ vào form như trước', async () => {
    await tuBoThanhCong({ ...HO_SO, soDienThoai: '0909', coDacQuyen: false, version: 'v-2' });

    expect(oSoDienThoai().value).toBe('0909');
    expect(thayDoi.coThayDoiChuaLuu()).toBe(false);
  });

  it('đang dở mà máy chủ đã đổi một trường sửa được (thao tác khác) → giữ gõ dở, KHÔNG nhận version mới: Lưu để máy chủ trả 409 thay vì ghi đè im lặng', async () => {
    await goSoDienThoai(SO_GO_DO);

    await tuBoThanhCong({
      ...HO_SO,
      hoTen: 'Tên do người khác sửa',
      coDacQuyen: false,
      version: 'v-2',
    });

    expect(oSoDienThoai().value).toBe(SO_GO_DO);
    expect(thayDoi.coThayDoiChuaLuu()).toBe(true);
    service.capNhatHoSo.mockReturnValue(of(HO_SO));
    page.luuThongTin();
    expect(service.capNhatHoSo).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ fullName: HO_SO.hoTen, version: 'v-1' }),
    );
  });

  it('PUT 409 rồi "Tải lại" → form nạp giá trị mới dù đang dở (Screens/03 §Trạng thái, PUT 409)', async () => {
    await goSoDienThoai(SO_GO_DO);
    service.capNhatHoSo.mockReturnValue(
      throwError(() => loiApi('CORE.CONCURRENCY.CONFLICT', null)),
    );
    page.luuThongTin();
    await veLai();

    service.layHoSo.mockReturnValue(
      of({ ...HO_SO, hoTen: 'Tên mới', coDacQuyen: true, version: 'v-2' }),
    );
    page.thuLaiTaiHoSo();
    await veLai();

    expect(oSoDienThoai().value).toBe('');
    expect(thayDoi.coThayDoiChuaLuu()).toBe(false);
  });
});
