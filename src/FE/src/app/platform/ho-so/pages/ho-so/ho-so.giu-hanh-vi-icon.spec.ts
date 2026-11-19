import localeVi from '@angular/common/locales/vi';
import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  TranslateLoader,
  TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, of } from 'rxjs';

import { AuthService } from '../../../../core/auth/auth.service';
import { DoiMatKhauService } from '../../../../core/auth/doi-mat-khau.service';
import { CORE_I18N } from '../../../../core/config/core-i18n';
import { HoSo } from '../../models/ho-so.model';
import { HoSoService } from '../../services/ho-so.service';
import { HoSoPage } from './ho-so.page';

/**
 * GHIM HÀNH VI ICON — bước 2.0b lô gỡ PrimeNG (ADR-0131 quyết định 17), ở mức NƠI DÙNG: màn Hồ sơ
 * là nơi dùng `Input` kiểu mật khẩu (ba ô có nút hiện/ẩn) và `FormRow` (dòng lỗi có icon, dòng gợi ý
 * không có). Thay các ca cùng ý ở `shared/components/input/input.giu-hanh-vi-icon.spec.ts` và
 * `shared/components/form-row/form-row.giu-hanh-vi-icon.spec.ts` — hai tệp nằm dưới thư mục bị lô gỡ
 * PrimeNG xoá (phần form-row nằm ở thư mục `shared/components/` không bị xoá, nhưng ca lỗi/gợi ý
 * được ghim luôn ở đây vì màn này là nơi dùng thật).
 *
 * Khẳng định theo `aria-hidden`, `aria-label`, `aria-invalid`/`aria-describedby`, `type` của ô nhập — KHÔNG theo lớp
 * của bộ icon cũ.
 *
 * Đã sửa ở lượt chuyển nơi dùng 1 (FormField thay Input/FormRow): hàng của trường là `core-form-field`; ô
 * nhập là `<input coreInput>` mang `id` tĩnh; ca "lỗi thay gợi ý" đổi sang "gợi ý ở lại" theo spec mới
 * (FormField.md, hàng 11 của danh sách hành vi — *Chờ duyệt:*).
 */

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

const MAT_KHAU = ['ho-so-mat-khau-hien-tai', 'ho-so-mat-khau-moi', 'ho-so-mat-khau-nhap-lai'];

describe('HoSoPage — hành vi icon của form đổi mật khẩu', () => {
  let fixture: ComponentFixture<HoSoPage>;
  let el: HTMLElement;

  beforeEach(async () => {
    const service = { layHoSo: vi.fn(), capNhatHoSo: vi.fn() };
    service.layHoSo.mockReturnValue(of(HO_SO));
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
    el = fixture.nativeElement as HTMLElement;
    await ve();
  });

  async function ve(): Promise<void> {
    fixture.detectChanges();
    await fixture.whenStable();
    TestBed.tick();
    fixture.detectChanges();
  }

  /** `id` tĩnh đặt thẳng trên `<input coreInput>`. */
  const o = (id: string): HTMLInputElement =>
    el.querySelector<HTMLInputElement>(`input[id="${id}"], [id="${id}"] input`)!;
  const hang = (id: string): HTMLElement => o(id).closest<HTMLElement>('core-form-field')!;
  const nutHienAn = (id: string): HTMLButtonElement | null =>
    hang(id).querySelector<HTMLButtonElement>('button');
  const iconTrongNut = (n: HTMLButtonElement): Element[] =>
    Array.from(n.querySelectorAll('[aria-hidden="true"]'));
  const icon = (goc: Element): Element[] =>
    Array.from(goc.querySelectorAll('[aria-hidden="true"]'));

  function guiFormMatKhau(): void {
    el.querySelector<HTMLFormElement>('form.form-mat-khau')!.dispatchEvent(new Event('submit'));
  }
  function go(id: string, v: string): void {
    o(id).value = v;
    o(id).dispatchEvent(new Event('input'));
  }

  describe('nút hiện/ẩn mật khẩu của Input (nút chỉ có icon)', () => {
    for (const id of MAT_KHAU) {
      it(`ô ${id}: nút có aria-label không rỗng, không chữ, đúng một icon trang trí`, () => {
        const n = nutHienAn(id)!;

        expect(n.textContent?.trim()).toBe('');
        expect(n.getAttribute('aria-label')).toBeTruthy();
        expect(iconTrongNut(n).length).toBe(1);
      });
    }

    it('bấm: tên truy cập đổi sang trạng thái kia, vẫn không rỗng, ô đổi sang dạng chữ', async () => {
      const truoc = nutHienAn(MAT_KHAU[0])!.getAttribute('aria-label');
      expect(o(MAT_KHAU[0]).type).toBe('password');

      nutHienAn(MAT_KHAU[0])!.click();
      await ve();

      expect(nutHienAn(MAT_KHAU[0])!.getAttribute('aria-label')).not.toBe(truoc);
      expect(nutHienAn(MAT_KHAU[0])!.getAttribute('aria-label')).toBeTruthy();
      expect(o(MAT_KHAU[0]).type).toBe('text');
    });

    it('bấm một ô không đổi ô khác; bấm hai lần về đúng tên truy cập ban đầu', async () => {
      const truoc = nutHienAn(MAT_KHAU[0])!.getAttribute('aria-label');

      nutHienAn(MAT_KHAU[0])!.click();
      await ve();
      expect(o(MAT_KHAU[1]).type).toBe('password');
      nutHienAn(MAT_KHAU[0])!.click();
      await ve();

      expect(nutHienAn(MAT_KHAU[0])!.getAttribute('aria-label')).toBe(truoc);
    });

    it('ô văn bản thường (số điện thoại) không có nút hiện/ẩn, không có icon nào trong ô', () => {
      // Trước: ô chữ đầu tiên của form là ô chỉ-đọc tên đăng nhập. Nay thông tin chỉ-đọc là Descriptions và ô chữ đầu
      // là Họ tên (có dấu * bắt buộc, aria-hidden — không phải icon) nên chọn ô chữ không bắt buộc, đúng ý ca.
      const hoTen = el.querySelector<HTMLInputElement>('form input#ho-so-so-dien-thoai')!;
      const vung = hoTen.closest('core-form-field')!;

      expect(vung.querySelector('button')).toBeNull();
      expect(icon(vung).filter((i) => i.closest('p') === null).length).toBe(0);
    });
  });

  // FormField theo Fiori (FormField.md, ngoại lệ NL-343): thông điệp lỗi là thông điệp trạng thái của ô — ô mang
  // `aria-invalid="true"`, `aria-describedby` trỏ tới nó, nó mang `data-status="error"` và hiện ở lớp nổi khi ô có
  // focus; dòng lỗi mang `role="alert"` để lỗi vừa xuất hiện được đọc lên một lần (FormField.md, ngoại lệ so với Fiori
  // hàng 1 — NL-472). Ý của ca giữ: lỗi tới tay người dùng kèm một icon trang trí, gợi ý ở lại.
  const LOI = 'p[data-status="error"]';

  describe('thông điệp lỗi và dòng gợi ý của FormField', () => {
    it('chưa gửi: ô mật khẩu mới có dòng gợi ý không icon, không có thông điệp lỗi nào', () => {
      const vung = hang(MAT_KHAU[1]);
      const goiY = vung.querySelector<HTMLElement>('p:not([data-status])')!;

      expect(goiY.textContent?.trim()).toBeTruthy();
      expect(icon(goiY).length).toBe(0);
      expect(el.querySelector(`form.form-mat-khau ${LOI}`)).toBeNull();
      for (const id of MAT_KHAU) expect(o(id).getAttribute('aria-invalid')).toBeNull();
    });

    it('gửi khi còn ô trống: mỗi ô sai có thông điệp lỗi nối qua aria-describedby, mang một icon trang trí, chữ là câu lỗi', async () => {
      guiFormMatKhau();
      await ve();

      const loi = Array.from(el.querySelectorAll<HTMLElement>(`form.form-mat-khau ${LOI}`));
      expect(loi.length).toBe(3);
      for (const l of loi) {
        expect(icon(l).length).toBe(1);
        expect(l.textContent?.trim()).toBeTruthy();
        expect(l.getAttribute('role')).toBe('alert');
      }
      for (const id of MAT_KHAU) {
        const thongDiep = hang(id).querySelector<HTMLElement>(LOI)!;
        expect(o(id).getAttribute('aria-invalid'), id).toBe('true');
        expect(o(id).getAttribute('aria-describedby')?.split(/\s+/), id).toContain(thongDiep.id);
      }
    });

    it('có lỗi thì thông điệp lỗi thay dòng gợi ý trong cùng một dòng chân (FormField.md, Cần chốt 4)', async () => {
      guiFormMatKhau();
      await ve();

      const vung = hang(MAT_KHAU[1]);
      const dong = Array.from(vung.querySelectorAll('p'));
      expect(dong.length).toBe(1);
      expect(dong[0].getAttribute('data-status')).toBe('error');
    });

    it('sửa xong một ô: thông điệp lỗi và icon của ô đó biến mất, ô còn sai giữ thông điệp lỗi', async () => {
      guiFormMatKhau();
      await ve();

      go(MAT_KHAU[0], 'MatKhauCu@123');
      await ve();

      expect(hang(MAT_KHAU[0]).querySelector(LOI)).toBeNull();
      expect(o(MAT_KHAU[0]).getAttribute('aria-invalid')).toBeNull();
      expect(hang(MAT_KHAU[1]).querySelector(LOI)).not.toBeNull();
    });
  });
});
