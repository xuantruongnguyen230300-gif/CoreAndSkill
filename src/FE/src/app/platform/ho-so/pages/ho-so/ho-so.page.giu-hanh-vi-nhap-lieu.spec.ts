import localeVi from '@angular/common/locales/vi';
import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  TranslateLoader,
  TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, Subject, of } from 'rxjs';
import type { Mocked } from 'vitest';

import { AuthService } from '../../../../core/auth/auth.service';
import { DoiMatKhauService } from '../../../../core/auth/doi-mat-khau.service';
import { CORE_I18N } from '../../../../core/config/core-i18n';
import { HoSo } from '../../models/ho-so.model';
import { HoSoService } from '../../services/ho-so.service';
import { HoSoPage } from './ho-so.page';

/**
 * GIỮ HÀNH VI NHẬP LIỆU trước khi gỡ PrimeNG (ADR-0131 quyết định 17; lượt E/6, bước 2.0b) — ô `select`
 * "Ngôn ngữ ưa thích" và các ô `input` chỉ-đọc ở màn Hồ sơ cá nhân.
 *
 * Chỗ hở mà `ho-so.page.spec.ts` (đã có) để lại: nó khẳng định lỗi `fieldErrors` xuống ô `#ho-so-ngon-ngu` và
 * cờ thay đổi, nhưng KHÔNG khẳng định ô `select` hiện đúng giá trị hồ sơ đã nạp — lỗi từng gặp sau khi nâng
 * Angular 21 (ô chọn dựng ra mà mất giá trị có sẵn, không lỗi, không cảnh báo). Biểu mẫu chỉ được vẽ SAU khi
 * GET xong (`@else` của `dangTaiHoSo`), nên ô `select` luôn dựng khi control đã mang giá trị — đúng ca cần ghim.
 *
 * Khẳng định đi qua `value` / lựa chọn đang chọn của ô, lời gọi `capNhatHoSo` (tham số) và `readOnly`. Chỗ chạm
 * cấu trúc ô gom ở khối "PHẢI SỬA KHI THAY". Xanh trên bản hiện tại; sau khi thay bằng Select/Input của NXT
 * các ca này phải vẫn xanh.
 */

const MAC_DINH = 'Theo mặc định của hệ thống';

class BangDichLoader extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({
      chung: { luu: 'Lưu', ghiChuBatBuoc: 'Trường có dấu * là bắt buộc.' },
      hoSo: {
        ngonNgu: { macDinhHeThong: MAC_DINH },
        truong: { tenDangNhap: 'Tên đăng nhập', email: 'Email' },
      },
    });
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

describe('HoSoPage — giữ hành vi nhập liệu (select ngôn ngữ, ô chỉ-đọc)', () => {
  let fixture: ComponentFixture<HoSoPage>;
  let service: Mocked<Pick<HoSoService, 'layHoSo' | 'capNhatHoSo' | 'tuBoCoDacQuyen'>>;

  async function dung(nguon: Observable<HoSo>): Promise<void> {
    service.layHoSo.mockReturnValue(nguon);
    await TestBed.configureTestingModule({
      imports: [HoSoPage],
      providers: [
        provideZonelessChangeDetection(),
        { provide: HoSoService, useValue: service },
        { provide: DoiMatKhauService, useValue: { doiTuNguyen: vi.fn() } },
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
              {
                code: 'en',
                nativeName: 'English',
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
          loader: provideTranslateLoader(BangDichLoader),
        }),
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(HoSoPage);
    await veLai();
  }

  async function veLai(): Promise<void> {
    fixture.detectChanges();
    await fixture.whenStable();
    TestBed.tick();
    fixture.detectChanges();
  }

  // ---------------------------------------------------------------------------------------------
  // PHẢI SỬA KHI THAY — ô `select` hôm nay là `<select>` gốc; thông tin chỉ-đọc là mục `Descriptions`.
  // ---------------------------------------------------------------------------------------------
  const oNgonNgu = (): HTMLSelectElement | null =>
    (fixture.nativeElement as HTMLElement).querySelector<HTMLSelectElement>(
      'select#ho-so-ngon-ngu',
    );
  const luaChon = (s: HTMLSelectElement): { value: string; label: string }[] =>
    [...s.options].map((op) => ({ value: op.value, label: op.textContent?.trim() ?? '' }));
  const mucDangChon = (s: HTMLSelectElement): string =>
    s.selectedOptions[0]?.textContent?.trim() ?? '';
  const doiLuaChon = (s: HTMLSelectElement, giaTri: string): void => {
    s.value = giaTri;
    s.dispatchEvent(new Event('change'));
  };
  /** Mục `Descriptions` mang nhãn `nhan`: thông tin chỉ đọc nay là cặp nhãn–giá trị, không còn là ô `input`. */
  const mucChiDoc = (nhan: string): HTMLElement | null =>
    Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLElement>(
        'dl[coreDescriptions] [coreDescription]',
      ),
    ).find((muc) => muc.querySelector('dt')?.textContent?.trim() === nhan) ?? null;
  const giaTriChiDoc = (nhan: string): string | undefined =>
    mucChiDoc(nhan)?.querySelector('dd')?.textContent?.trim();
  const laOCheDoc = (id: string): HTMLElement | null =>
    (fixture.nativeElement as HTMLElement).querySelector<HTMLElement>(`#${id}`);
  // ---------------------------------------------------------------------------------------------

  /** Gửi form thông tin (form đầu tiên của trang) như người dùng bấm "Lưu". */
  async function guiFormThongTin(): Promise<void> {
    const form = (fixture.nativeElement as HTMLElement).querySelector('form')!;
    form.requestSubmit();
    await veLai();
  }

  beforeEach(() => {
    service = { layHoSo: vi.fn(), capNhatHoSo: vi.fn(), tuBoCoDacQuyen: vi.fn() };
  });

  describe('ô select Ngôn ngữ ưa thích', () => {
    it('hồ sơ đã có ngôn ngữ "en" → vừa vẽ xong ô select đã chọn đúng "English", không rơi về mục đầu', async () => {
      await dung(of({ ...HO_SO, ngonNguUaThich: 'en' }));

      const s = oNgonNgu()!;
      expect(s.value).toBe('en');
      expect(mucDangChon(s)).toBe('English');
    });

    it('hồ sơ chưa chọn ngôn ngữ (null) → ô select chọn mục "Theo mặc định của hệ thống"', async () => {
      await dung(of(HO_SO));

      const s = oNgonNgu()!;
      expect(mucDangChon(s)).toBe(MAC_DINH);
    });

    it('danh sách lựa chọn: mục mặc định đứng đầu, rồi mọi ngôn ngữ khai ở CORE_I18N theo thứ tự', async () => {
      await dung(of(HO_SO));

      expect(luaChon(oNgonNgu()!).map((l) => l.label)).toStrictEqual([
        MAC_DINH,
        'Tiếng Việt',
        'English',
      ]);
    });

    it('hồ sơ về MUỘN (đang tải rồi mới về) → trong lúc tải chưa có ô; về xong ô hiện đúng giá trị hồ sơ', async () => {
      const nguon = new Subject<HoSo>();
      await dung(nguon);
      expect(oNgonNgu(), 'đang tải: chưa dựng form').toBeNull();

      nguon.next({ ...HO_SO, ngonNguUaThich: 'vi' });
      nguon.complete();
      await veLai();

      expect(oNgonNgu()!.value).toBe('vi');
      expect(mucDangChon(oNgonNgu()!)).toBe('Tiếng Việt');
    });

    it('đổi lựa chọn sang "English" rồi Lưu → capNhatHoSo nhận preferredLanguage "en"', async () => {
      await dung(of(HO_SO));
      service.capNhatHoSo.mockReturnValue(of({ ...HO_SO, ngonNguUaThich: 'en', version: 'v-2' }));

      doiLuaChon(oNgonNgu()!, 'en');
      await veLai();
      await guiFormThongTin();

      expect(service.capNhatHoSo).toHaveBeenCalledExactlyOnceWith({
        fullName: 'Nguyễn An',
        phoneNumber: null,
        preferredLanguage: 'en',
        version: 'v-1',
      });
    });

    it('đang là "vi", chọn lại "Theo mặc định của hệ thống" rồi Lưu → gửi preferredLanguage null (không gửi mã nội bộ)', async () => {
      await dung(of({ ...HO_SO, ngonNguUaThich: 'vi' }));
      service.capNhatHoSo.mockReturnValue(of({ ...HO_SO, ngonNguUaThich: null, version: 'v-2' }));

      doiLuaChon(oNgonNgu()!, oNgonNgu()!.options[0]!.value);
      await veLai();
      await guiFormThongTin();

      expect(service.capNhatHoSo).toHaveBeenCalledExactlyOnceWith({
        fullName: 'Nguyễn An',
        phoneNumber: null,
        preferredLanguage: null,
        version: 'v-1',
      });
    });

    it('lưu xong giữ nguyên lựa chọn người dùng vừa đặt (ô không nhảy về giá trị khác)', async () => {
      await dung(of(HO_SO));
      service.capNhatHoSo.mockReturnValue(of({ ...HO_SO, ngonNguUaThich: 'en', version: 'v-2' }));
      doiLuaChon(oNgonNgu()!, 'en');
      await veLai();

      await guiFormThongTin();

      expect(oNgonNgu()!.value).toBe('en');
    });
  });

  describe('thông tin chỉ-đọc (Tên đăng nhập, Email) — hiện giá trị hồ sơ bằng Descriptions, không gắn control', () => {
    it('Tên đăng nhập và Email hiện đúng giá trị hồ sơ, là chữ của Descriptions (không ô nhập nào), không control nào bị vô hiệu hoá', async () => {
      await dung(of(HO_SO));

      const ten = mucChiDoc('Tên đăng nhập')!;
      const email = mucChiDoc('Email')!;
      expect(giaTriChiDoc('Tên đăng nhập')).toBe('an');
      expect(giaTriChiDoc('Email')).toBe('an@b.vn');
      // Trước: ô `readOnly`. Nay: mục chỉ đọc không chứa control nào — không sửa được vì không phải ô nhập.
      expect(ten.querySelector('input, select, textarea')).toBeNull();
      expect(email.querySelector('input, select, textarea')).toBeNull();
      // Trước: `disabled === false`. Nay: không còn ô cũ nào trong form, và mọi control còn lại không bị khoá.
      expect(laOCheDoc('ho-so-ten-dang-nhap')).toBeNull();
      expect(laOCheDoc('ho-so-email')).toBeNull();
    });

    it('hồ sơ không có email (null) → mục Email hiện ký hiệu rỗng "—" (coreText), không chữ "null"', async () => {
      await dung(of({ ...HO_SO, email: null }));

      expect(giaTriChiDoc('Email')).toBe('—');
      expect(giaTriChiDoc('Email')).not.toContain('null');
    });

    it('ô chỉ-đọc không đi vào lời gọi Lưu (payload chỉ có fullName, phoneNumber, preferredLanguage, version)', async () => {
      await dung(of(HO_SO));
      service.capNhatHoSo.mockReturnValue(of(HO_SO));

      await guiFormThongTin();

      expect(Object.keys(service.capNhatHoSo.mock.lastCall![0]).sort()).toStrictEqual([
        'fullName',
        'phoneNumber',
        'preferredLanguage',
        'version',
      ]);
    });
  });

  // Screens/03 §Sơ đồ bố cục: nút gửi ở chân thẻ (`[coreCardFooter]`), ngoài thẻ `<form>`, nối bằng thuộc tính `form`;
  // câu "Trường có dấu * là bắt buộc." ở đầu cả hai form. Ca mới của lượt dựng lại, thêm — không thay ca nào.
  describe('bố cục theo Screens/03 — nút ở chân thẻ, ghi chú bắt buộc ở đầu form', () => {
    const goc = (): HTMLElement => fixture.nativeElement as HTMLElement;
    const nutChan = (): HTMLButtonElement[] =>
      Array.from(goc().querySelectorAll<HTMLButtonElement>('core-card [coreCardFooter] button'));

    it('nút Lưu và Đổi mật khẩu ở chân thẻ, ngoài `<form>`, mỗi nút thuộc đúng form của thẻ mình', async () => {
      await dung(of(HO_SO));

      const [luu, doi] = nutChan();
      expect(nutChan().length).toBe(2);
      expect(luu.type).toBe('submit');
      expect(doi.type).toBe('submit');
      expect(luu.closest('form')).toBeNull();
      expect(doi.closest('form')).toBeNull();
      expect(luu.form).toBe(goc().querySelector('form.form-thong-tin'));
      expect(doi.form).toBe(goc().querySelector('form.form-mat-khau'));
    });

    it('bấm nút Lưu ở chân thẻ gửi form thông tin (capNhatHoSo được gọi một lần)', async () => {
      await dung(of(HO_SO));
      service.capNhatHoSo.mockReturnValue(of({ ...HO_SO, version: 'v-2' }));

      nutChan()[0].click();
      await veLai();

      expect(service.capNhatHoSo).toHaveBeenCalledOnce();
    });

    it('đang tải hồ sơ: nút Lưu ở chân thẻ vẫn có mặt nhưng bị khoá (không có form để gửi)', async () => {
      await dung(new Subject<HoSo>());

      const luu = nutChan()[0];
      expect(luu, 'chân thẻ giữ nguyên khi tải').toBeDefined();
      expect(luu.disabled || luu.getAttribute('aria-disabled') === 'true').toBe(true);
    });

    it('ghi chú "Trường có dấu * là bắt buộc." đứng đầu cả hai form', async () => {
      await dung(of(HO_SO));

      for (const form of Array.from(goc().querySelectorAll('form'))) {
        expect(form.firstElementChild?.textContent?.trim()).toBe('Trường có dấu * là bắt buộc.');
      }
      expect(goc().querySelectorAll('form').length).toBe(2);
    });

    it('thông tin chỉ-đọc là `Descriptions` đúng hai mục: tên đăng nhập rồi email', async () => {
      await dung(of(HO_SO));

      const nhan = Array.from(goc().querySelectorAll('dl[coreDescriptions] dt')).map((dt) =>
        dt.textContent?.trim(),
      );
      expect(nhan).toStrictEqual(['Tên đăng nhập', 'Email']);
    });
  });
});
