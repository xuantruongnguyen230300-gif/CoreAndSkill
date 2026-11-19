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
import { Observable, Subject, of } from 'rxjs';
import type { Mocked } from 'vitest';

import { AuthService } from '../../../../core/auth/auth.service';
import { CORE_BRANDING } from '../../../../core/config/core-branding';
import { CORE_ROUTES } from '../../../../core/config/core-routes';
import { DangNhapPage } from './dang-nhap.page';
import { DonViGia, HAI_DON_VI, MOT_DON_VI } from './dang-nhap.testing';

/**
 * GHIM HÀNH VI ICON — bước 2.0b lô gỡ PrimeNG (ADR-0131 quyết định 17), ở mức NƠI DÙNG: màn đăng
 * nhập là nơi dùng `FormField` (icon dẫn do màn đặt qua `corePrefix`, nút hiện/ẩn mật khẩu, dòng lỗi)
 * và `Button` submit có `loading` mà không có icon thường. Spec này thay các ca cùng ý ở
 * `shared/components/auth-field/auth-field.giu-hanh-vi-icon.spec.ts` và phần "đang tải" của
 * `shared/components/button/button.giu-hanh-vi-icon.spec.ts` — hai tệp đó nằm dưới thư mục bị lô gỡ
 * PrimeNG xoá.
 *
 * Khẳng định theo `aria-hidden`, nhãn, `aria-label`, `aria-busy`, `aria-disabled`, `role="alert"` và
 * `animation-name` đã tính — KHÔNG theo tên lớp của bộ icon cũ.
 *
 * Đã sửa khi chuyển sang `FormField`/`Button` (lượt chuyển nơi dùng 1): bộ chọn khung ô và dòng lỗi
 * theo DOM của field (`.core-form-field__control`, `core-form-field`); icon dẫn là phần tử `core-icon`
 * mang `corePrefix`; nút gửi khoá bằng `aria-disabled` (Button.md — không `disabled` native).
 */

class FakeTranslateLoader extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({});
  }
}

const KHUNG = '.core-form-field__control';

/** Có phần tử nào trong cây (gồm chính nó) đang chạy animation CSS không. */
function dangQuay(goc: Element): boolean {
  return [goc, ...Array.from(goc.querySelectorAll('*'))].some((e) => {
    const ten = getComputedStyle(e).animationName;
    return ten !== 'none' && ten !== '';
  });
}

const GIAM_CHUYEN_DONG = matchMedia('(prefers-reduced-motion: reduce)').matches;

describe('DangNhapPage — hành vi icon', () => {
  let harness: RouterTestingHarness;
  let fixture: ComponentFixture<unknown>;
  let el: HTMLElement;
  let auth: Mocked<Pick<AuthService, 'dangNhap' | 'phaiDoiMatKhau'>>;
  /** Mặc định đúng một đơn vị (form hai ô); ca cần ba ô đặt `nguon` thành `of(HAI_DON_VI)` trước khi vào màn. */
  let donViGia: DonViGia;

  async function ve(): Promise<void> {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  }
  async function vao(url: string): Promise<void> {
    await harness.navigateByUrl(url, DangNhapPage);
    await ve();
  }
  function go(id: string, v: string): void {
    const i = el.querySelector<HTMLInputElement>(`#${id}`)!;
    i.value = v;
    i.dispatchEvent(new Event('input'));
    fixture.detectChanges();
  }
  function gui(): void {
    el.querySelector<HTMLFormElement>('form')!.dispatchEvent(new Event('submit'));
  }

  const khung = (id: string): HTMLElement =>
    el.querySelector<HTMLInputElement>(`#${id}`)!.closest(KHUNG)!;
  /** Icon trang trí NẰM NGOÀI mọi nút (icon của nút hiện/ẩn không tính là icon dẫn). */
  const iconDan = (goc: HTMLElement): Element[] =>
    Array.from(goc.querySelectorAll('[aria-hidden="true"]')).filter(
      (i) => i.closest('button') === null,
    );
  const nutHienAn = (): HTMLButtonElement =>
    khung('dang-nhap-mat-khau').querySelector<HTMLButtonElement>('button')!;
  const nutGui = (): HTMLButtonElement =>
    el.querySelector<HTMLButtonElement>('form button[type="submit"]')!;

  beforeEach(async () => {
    auth = { dangNhap: vi.fn(), phaiDoiMatKhau: vi.fn() };
    donViGia = Object.assign(new DonViGia(), { nguon: of(MOT_DON_VI) });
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
        donViGia.provider(),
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

  describe('icon dẫn của ô nhập', () => {
    it('danh sách từ hai mục (ba ô): mỗi ô có đúng một icon dẫn trang trí, đứng TRƯỚC ô nhập, không chữ', async () => {
      donViGia.nguon = of(HAI_DON_VI);
      await vao('/dang-nhap');

      const khungDonVi = el.querySelector('core-combobox')!.closest<HTMLElement>(KHUNG)!;
      expect(el.querySelectorAll(KHUNG).length).toBe(3);
      // Icon dẫn là `core-icon` mang `corePrefix`, đứng đầu khung; `aria-hidden` nằm trên `<svg>` của nó.
      for (const k of [khungDonVi, khung('dang-nhap-ten-dang-nhap'), khung('dang-nhap-mat-khau')]) {
        expect(k.firstElementChild?.tagName.toLowerCase()).toBe('core-icon');
        expect(k.firstElementChild?.hasAttribute('corePrefix')).toBe(true);
        expect(k.firstElementChild?.textContent?.trim()).toBe('');
      }
      // Hai ô nhập chỉ có đúng một icon trang trí ngoài nút; ô Đơn vị còn mũi tên mở danh sách của chính `Combobox`.
      expect(iconDan(khung('dang-nhap-ten-dang-nhap')).length).toBe(1);
      expect(iconDan(khung('dang-nhap-mat-khau')).length).toBe(1);
    });

    it('danh sách đúng một mục (hai ô): không có ô Đơn vị, hai ô còn lại mỗi ô một icon dẫn', async () => {
      await vao('/dang-nhap');

      expect(el.querySelector('core-combobox')).toBeNull();
      expect(el.querySelectorAll(KHUNG).length).toBe(2);
      expect(iconDan(khung('dang-nhap-ten-dang-nhap')).length).toBe(1);
      expect(iconDan(khung('dang-nhap-mat-khau')).length).toBe(1);
    });

    it('mỗi ô có tên truy cập là nhãn (label gắn với input) không rỗng; icon dẫn không đổi điều đó', async () => {
      await vao('/dang-nhap');

      for (const id of ['dang-nhap-ten-dang-nhap', 'dang-nhap-mat-khau']) {
        const o = el.querySelector<HTMLInputElement>(`#${id}`)!;
        expect(o.labels?.length, id).toBe(1);
        expect(o.labels?.[0].textContent?.trim(), id).toBeTruthy();
      }
    });
  });

  describe('nút hiện/ẩn mật khẩu (nút chỉ có icon)', () => {
    it('có aria-label không rỗng, không chữ, đúng một icon trang trí', async () => {
      await vao('/dang-nhap');

      expect(nutHienAn().textContent?.trim()).toBe('');
      expect(nutHienAn().getAttribute('aria-label')).toBeTruthy();
      expect(nutHienAn().querySelectorAll('[aria-hidden="true"]').length).toBe(1);
    });

    it('bấm: tên truy cập đổi theo trạng thái, vẫn đúng một icon trang trí, ô đổi sang dạng chữ', async () => {
      await vao('/dang-nhap');
      const truoc = nutHienAn().getAttribute('aria-label');
      const o = el.querySelector<HTMLInputElement>('#dang-nhap-mat-khau')!;
      expect(o.type).toBe('password');

      nutHienAn().click();
      await ve();

      expect(nutHienAn().getAttribute('aria-label')).not.toBe(truoc);
      expect(nutHienAn().getAttribute('aria-label')).toBeTruthy();
      expect(nutHienAn().querySelectorAll('[aria-hidden="true"]').length).toBe(1);
      expect(o.type).toBe('text');
    });

    it('bấm hai lần: về đúng tên truy cập ban đầu', async () => {
      await vao('/dang-nhap');
      const truoc = nutHienAn().getAttribute('aria-label');

      nutHienAn().click();
      await ve();
      nutHienAn().click();
      await ve();

      expect(nutHienAn().getAttribute('aria-label')).toBe(truoc);
    });

    it('chỉ ô mật khẩu có nút hiện/ẩn: ô tên đăng nhập không có nút nào', async () => {
      await vao('/dang-nhap');

      expect(khung('dang-nhap-ten-dang-nhap').querySelector('button')).toBeNull();
    });
  });

  // FormField theo Fiori (FormField.md, ngoại lệ NL-343): lỗi của ô là thông điệp trạng thái — ô mang
  // `aria-invalid="true"`, `aria-describedby` trỏ tới thông điệp `data-status="error"`, hiện ở lớp nổi khi ô có focus;
  // dòng lỗi mang `role="alert"` để lỗi vừa xuất hiện được đọc lên một lần (FormField.md, ngoại lệ so với Fiori hàng 1 —
  // NL-472). Ý của ca giữ: mỗi ô sai có câu lỗi kèm một icon trang trí.
  describe('thông điệp lỗi của ô nhập', () => {
    const LOI = 'p[data-status="error"]';

    it('gửi khi còn ô trống: mỗi ô sai có thông điệp lỗi nối qua aria-describedby, mang một icon trang trí, chữ là câu lỗi', async () => {
      await vao('/dang-nhap');

      gui();
      await ve();

      const loi = Array.from(el.querySelectorAll<HTMLElement>(`core-form-field ${LOI}`));
      expect(loi.length).toBe(2);
      for (const l of loi) {
        expect(l.querySelectorAll('[aria-hidden="true"]').length).toBe(1);
        expect(l.textContent?.trim()).toBeTruthy();
        expect(l.getAttribute('role')).toBe('alert');
      }
      for (const id of ['dang-nhap-ten-dang-nhap', 'dang-nhap-mat-khau']) {
        const o = el.querySelector<HTMLInputElement>(`#${id}`)!;
        const thongDiep = o.closest('core-form-field')!.querySelector<HTMLElement>(LOI)!;
        expect(o.getAttribute('aria-invalid'), id).toBe('true');
        expect(o.getAttribute('aria-describedby')?.split(/\s+/), id).toContain(thongDiep.id);
      }
    });

    it('sửa xong một ô: thông điệp lỗi và icon của ô đó biến mất, ô còn sai giữ thông điệp lỗi', async () => {
      await vao('/dang-nhap');
      gui();
      await ve();

      go('dang-nhap-ten-dang-nhap', 'an');
      await ve();

      expect(khung('dang-nhap-ten-dang-nhap').parentElement!.querySelector(LOI)).toBeNull();
      expect(khung('dang-nhap-mat-khau').parentElement!.querySelector(LOI)).not.toBeNull();
    });
  });

  describe('nút gửi đang tải (Button có loading, không có icon thường)', () => {
    async function dangGui(): Promise<Subject<void>> {
      const chua = new Subject<void>();
      auth.dangNhap.mockReturnValue(chua);
      await vao('/dang-nhap');
      go('dang-nhap-ten-dang-nhap', 'an');
      go('dang-nhap-mat-khau', 'x');
      gui();
      await ve();
      return chua;
    }

    it('đang gửi: nút bận (aria-busy), bị khoá, đúng một phần tử icon trang trí (spinner), chữ không đổi', async () => {
      const chuoTruoc = (await vao('/dang-nhap'), nutGui().textContent?.trim());
      expect(nutGui().querySelector('[aria-hidden="true"]')).toBeNull();

      await dangGui();

      expect(nutGui().getAttribute('aria-busy')).toBe('true');
      expect(nutGui().getAttribute('aria-disabled')).toBe('true');
      expect(nutGui().querySelectorAll('[aria-hidden="true"]').length).toBe(1);
      expect(nutGui().textContent?.trim()).toBe(chuoTruoc);
    });

    it.skipIf(GIAM_CHUYEN_DONG)('đang gửi: icon quay (có animation chạy)', async () => {
      await dangGui();

      expect(dangQuay(nutGui())).toBe(true);
    });

    it('không gửi: không phần tử nào của nút chạy animation, không aria-busy', async () => {
      await vao('/dang-nhap');

      expect(dangQuay(nutGui())).toBe(false);
      expect(nutGui().hasAttribute('aria-busy')).toBe(false);
    });

    it('gửi xong (lỗi): nút hết bận, hết khoá, spinner biến mất, không còn animation', async () => {
      const chua = await dangGui();

      chua.error(new Error('mạng hỏng'));
      await ve();

      expect(nutGui().hasAttribute('aria-busy')).toBe(false);
      expect(nutGui().hasAttribute('aria-disabled')).toBe(false);
      expect(nutGui().querySelector('[aria-hidden="true"]')).toBeNull();
      expect(dangQuay(nutGui())).toBe(false);
    });
  });

  describe('bộ dò dangQuay — tự kiểm', () => {
    it('cây có một con cháu mang animation CSS → quay; cây không có animation nào → đứng yên', () => {
      const coQuay = document.createElement('div');
      coQuay.innerHTML =
        '<span><i style="animation: khong-can-keyframes 1s linear infinite"></i></span>';
      const khongQuay = document.createElement('div');
      khongQuay.innerHTML = '<span><i></i></span>';
      document.body.append(coQuay, khongQuay);

      expect(dangQuay(coQuay)).toBe(true);
      expect(dangQuay(khongQuay)).toBe(false);

      coQuay.remove();
      khongQuay.remove();
    });
  });
});
