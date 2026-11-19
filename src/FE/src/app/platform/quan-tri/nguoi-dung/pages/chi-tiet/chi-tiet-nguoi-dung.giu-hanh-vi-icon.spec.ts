import { provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import {
  TranslateLoader,
  TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, Subject, of, throwError } from 'rxjs';
import type { Mocked } from 'vitest';

import { AuthService } from '../../../../../core/auth/auth.service';
import { ApiFailureError } from '../../../../../core/http/api-result.model';
import { VaiTroService } from '../../../vai-tro/services/vai-tro.service';
import { NguoiDung } from '../../models/nguoi-dung.model';
import { NguoiDungService } from '../../services/nguoi-dung.service';
import { ChiTietNguoiDungPage } from './chi-tiet-nguoi-dung.page';

/**
 * GHIM HÀNH VI ICON — bước 2.0b lô gỡ PrimeNG (ADR-0131 quyết định 17), ở mức NƠI DÙNG: màn Chi
 * tiết người dùng là nơi dùng PageHeader có liên kết quay lại chỉ icon, Button có icon thường (Sửa) và
 * mục menu ⋯ có icon (Đặt lại mật khẩu, Khoá, Mở khoá — nay gom vào menu ở đầu trang; trạng thái `loading`
 * của Mở khoá chuyển sang nút ⋯ mở menu), và EmptyState `record-not-found`.
 * Thay các ca cùng ý ở `shared/components/page-header/page-header.giu-hanh-vi-icon.spec.ts` và phần
 * "icon thường + loading" của `shared/components/button/button.giu-hanh-vi-icon.spec.ts`.
 *
 * Khẳng định theo `aria-hidden`, `aria-label`, `aria-busy`, `disabled`, `animation-name` đã tính —
 * KHÔNG theo tên lớp của bộ icon cũ.
 *
 * Đã sửa ở lượt chuyển nơi dùng `Button` (2026-11-10, Button.md hàng 6, 8, 11, 13): nút là `button[coreButton]`
 * (không còn `app-button button`); `disabled` đọc qua `aria-disabled`; vòng quay `loading` là phần tử
 * `.core-button__spinner` riêng, icon thường vẫn còn trong cây; liên kết dạng nút là `a[coreButton]`.
 */

class FakeTranslateLoader extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({});
  }
}

const NGUOI_DUNG: NguoiDung = {
  id: 'u1',
  userName: 'an.nguyen',
  email: 'an@b.vn',
  fullName: 'Nguyễn An',
  roles: [],
  isLocked: false,
  lockoutEnd: null,
  lockedByAdmin: false,
  mustChangePassword: false,
  hasPermissionBypass: false,
  createdAt: null,
  version: 'v-7',
};

function khongTimThay(): ApiFailureError {
  return new ApiFailureError(
    {
      success: false,
      data: null,
      error: {
        code: 'CORE.USER.NOT_FOUND',
        type: 'NotFound',
        message: 'x',
        messageParams: null,
        fieldErrors: null,
      },
      traceId: 't',
    },
    404,
  );
}

function dangQuay(goc: Element): boolean {
  return [goc, ...Array.from(goc.querySelectorAll('*'))].some((e) => {
    const ten = getComputedStyle(e).animationName;
    return ten !== 'none' && ten !== '';
  });
}

const GIAM_CHUYEN_DONG = matchMedia('(prefers-reduced-motion: reduce)').matches;

describe('ChiTietNguoiDungPage — hành vi icon', () => {
  let fixture: ComponentFixture<ChiTietNguoiDungPage>;
  let service: Mocked<Pick<NguoiDungService, 'chiTiet' | 'moKhoa'>>;
  let el: HTMLElement;

  async function ve(): Promise<void> {
    fixture.detectChanges();
    await fixture.whenStable();
    TestBed.tick();
    fixture.detectChanges();
  }

  async function dung(phanHoi: Observable<NguoiDung>): Promise<void> {
    service = { chiTiet: vi.fn<NguoiDungService['chiTiet']>(), moKhoa: vi.fn() };
    service.chiTiet.mockReturnValue(phanHoi);
    await TestBed.configureTestingModule({
      imports: [ChiTietNguoiDungPage],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        { provide: NguoiDungService, useValue: service },
        {
          provide: AuthService,
          useValue: { nguoiDung: signal({ id: 'nguoi-khac' }), coQuyen: () => true },
        },
        { provide: VaiTroService, useValue: { timKiem: vi.fn<VaiTroService['timKiem']>() } },
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { paramMap: convertToParamMap({ id: 'u1' }) } },
        },
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(FakeTranslateLoader),
        }),
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(ChiTietNguoiDungPage);
    el = fixture.nativeElement as HTMLElement;
    document.body.appendChild(el);
    await ve();
  }

  afterEach(() => {
    fixture?.destroy();
    el?.remove();
  });

  const icon = (goc: Element): Element[] =>
    Array.from(goc.querySelectorAll('[aria-hidden="true"]'));
  const dauTrang = (): HTMLElement => el.querySelector('core-page-header')!;
  const nutHeader = (): HTMLButtonElement[] =>
    Array.from(dauTrang().querySelectorAll<HTMLButtonElement>('button[coreButton]'));
  const nutMenu = (): HTMLButtonElement =>
    dauTrang().querySelector<HTMLButtonElement>('button[aria-haspopup="menu"]')!;
  const menuMo = (): HTMLElement | null => document.querySelector<HTMLElement>('[role="menu"]');

  /** Mở menu ⋯ ở đầu trang bằng nút thật; trả các mục của nó. */
  async function moMenu(): Promise<HTMLElement[]> {
    nutMenu().click();
    for (let i = 0; i < 100 && !menuMo(); i++) {
      await new Promise((xong) => setTimeout(xong, 20));
      fixture.detectChanges();
    }
    return Array.from(menuMo()!.querySelectorAll<HTMLElement>('[role="menuitem"]'));
  }

  describe('liên kết quay lại của PageHeader (chỉ icon)', () => {
    it('có aria-label không rỗng, không chữ, đúng một icon trang trí', async () => {
      await dung(of(NGUOI_DUNG));

      const lienKet = dauTrang().querySelector<HTMLAnchorElement>('a[aria-label]')!;
      expect(lienKet.getAttribute('aria-label')).toBeTruthy();
      expect(lienKet.textContent?.trim()).toBe('');
      expect(icon(lienKet).length).toBe(1);
    });

    it('tiêu đề trang nằm ngoài mọi vùng ẩn dù có icon quay lại', async () => {
      await dung(of(NGUOI_DUNG));

      const h1 = dauTrang().querySelector('h1')!;
      expect(h1.closest('[aria-hidden="true"]')).toBeNull();
      expect(h1.textContent?.trim()).toBe(NGUOI_DUNG.fullName);
    });
  });

  describe('Button có icon thường', () => {
    it('nút Sửa và bốn mục menu (Đặt lại mật khẩu, Khoá, Buộc đăng xuất, Xoá): tên truy cập là chữ, không aria-label, đúng một icon trang trí đứng TRƯỚC chữ', async () => {
      await dung(of(NGUOI_DUNG));

      expect(nutHeader().length).toBe(1);
      const muc = await moMenu();
      // Buộc đăng xuất cùng quyền Khoá, đứng sau Khoá (ADR-0160 quyết định 3).
      expect(muc.length).toBe(4);
      for (const n of [...nutHeader(), ...muc]) {
        expect(n.hasAttribute('aria-label')).toBe(false);
        expect(n.textContent?.trim()).toBeTruthy();
        expect(icon(n).length).toBe(1);
        // Icon đứng TRƯỚC chữ: nội dung nút nay nằm trong một `<span>` bọc, nên so thứ tự trong tài liệu
        // thay vì `firstElementChild`.
        const chu = document
          .createTreeWalker(n, NodeFilter.SHOW_TEXT, {
            acceptNode: (t) =>
              t.textContent?.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT,
          })
          .nextNode()!;
        expect(
          icon(n)[0].compareDocumentPosition(chu) & Node.DOCUMENT_POSITION_FOLLOWING,
        ).toBeTruthy();
      }
    });

    describe('nút Mở khoá đang xử lý (icon thường kèm loading)', () => {
      // Mục "Mở khoá" nằm trong menu: trạng thái bận hiện ở nút ⋯ mở menu (mục menu không có `loading`).
      const nutMoKhoa = (): HTMLButtonElement => nutMenu();

      async function chonMoKhoa(): Promise<void> {
        const muc = await moMenu();
        // Người dùng bị khoá vẫn có "Đặt lại mật khẩu", "Buộc đăng xuất" và "Xoá"; "Mở khoá" thay "Khoá tài khoản".
        expect(muc.length).toBe(4);
        muc.find((m) => m.textContent?.trim() === 'nguoiDung.hanhDong.moKhoa')!.click();
        await ve();
      }

      async function dangMoKhoa(): Promise<void> {
        await dung(of({ ...NGUOI_DUNG, isLocked: true }));
        service.moKhoa.mockReturnValue(new Subject<void>());
        await chonMoKhoa();
      }

      it('nút bận (aria-busy), bị khoá, có đúng một vòng quay trang trí và icon thường vẫn còn, chữ không đổi', async () => {
        await dung(of({ ...NGUOI_DUNG, isLocked: true }));
        const chu = nutMoKhoa().textContent?.trim();
        expect(nutMoKhoa().hasAttribute('aria-busy')).toBe(false);
        service.moKhoa.mockReturnValue(new Subject<void>());

        await chonMoKhoa();

        expect(nutMoKhoa().getAttribute('aria-busy')).toBe('true');
        expect(nutMoKhoa().getAttribute('aria-disabled')).toBe('true');
        // Vòng quay không còn là `Icon` (Button.md hàng 8): một `.core-button__spinner` trang trí cộng icon thường
        // còn trong cây, ẩn bằng `opacity`.
        expect(
          nutMoKhoa().querySelectorAll('.core-button__spinner[aria-hidden="true"]').length,
        ).toBe(1);
        expect(nutMoKhoa().querySelectorAll('core-icon').length).toBe(1);
        expect(nutMoKhoa().textContent?.trim()).toBe(chu);
      });

      it.skipIf(GIAM_CHUYEN_DONG)('đang xử lý: icon quay (có animation chạy)', async () => {
        await dangMoKhoa();

        expect(dangQuay(nutMoKhoa())).toBe(true);
      });

      it('không xử lý: nút Mở khoá không chạy animation', async () => {
        await dung(of({ ...NGUOI_DUNG, isLocked: true }));

        expect(dangQuay(nutMoKhoa())).toBe(false);
      });
    });
  });

  describe('không tìm thấy người dùng (EmptyState record-not-found)', () => {
    it('không còn vùng hình trang trí nào (EmptyState là khối chữ); tiêu đề nằm ngoài vùng ẩn', async () => {
      await dung(throwError(() => khongTimThay()));

      const khoi = el.querySelector('core-empty-state')!;
      // Vùng ngoài cùng: vùng hình (aria-hidden) chứa `<svg aria-hidden>`, không đếm lớp lồng nhau.
      const vung = icon(khoi).filter(
        (i) =>
          i.closest('button, a') === null &&
          i.parentElement?.closest('[aria-hidden="true"]') == null,
      );
      expect(vung.length).toBe(0);
      const tieuDe = khoi.querySelector('h2')!;
      expect(tieuDe.closest('[aria-hidden="true"]')).toBeNull();
      expect(tieuDe.textContent?.trim()).toBeTruthy();
    });

    it('nút hành động là liên kết dạng nút (<a coreButton>): tên là chữ nhãn, không icon', async () => {
      await dung(throwError(() => khongTimThay()));

      const lienKet = el.querySelector<HTMLAnchorElement>('core-empty-state a[coreButton]')!;
      expect(lienKet.textContent?.trim()).toBeTruthy();
      expect(icon(lienKet).length).toBe(0);
    });

    it('PageHeader của trạng thái này vẫn có liên kết quay lại chỉ icon với aria-label', async () => {
      await dung(throwError(() => khongTimThay()));

      const lienKet = dauTrang().querySelector<HTMLAnchorElement>('a[aria-label]')!;
      expect(lienKet.getAttribute('aria-label')).toBeTruthy();
      expect(icon(lienKet).length).toBe(1);
    });
  });
});
