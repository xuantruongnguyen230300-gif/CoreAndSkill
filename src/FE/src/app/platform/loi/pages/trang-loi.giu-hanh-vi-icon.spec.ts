import { Type, provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import {
  TranslateLoader,
  TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, of } from 'rxjs';

import { CORE_ROUTES } from '../../../core/config/core-routes';
import { KhongCoQuyenPage } from './khong-co-quyen/khong-co-quyen.page';
import { KhongTimThayPage } from './khong-tim-thay/khong-tim-thay.page';

/**
 * GHIM HÀNH VI ICON — bước 2.0b lô gỡ PrimeNG (ADR-0131 quyết định 17), ở mức NƠI DÙNG: hai trang
 * lỗi điều hướng là nơi dùng EmptyState `no-permission` và `not-found` cỡ `page`. Thay phần
 * `no-permission`, `not-found` của `shared/components/empty-state/empty-state.giu-hanh-vi-icon.spec.ts`.
 * Khẳng định theo `aria-hidden` — KHÔNG theo tên icon và không ghim icon mặc định của biến thể.
 *
 * Phải sửa khi thay: không có chỗ nào ở spec này.
 */

class KhoaLoader extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    const man = (ma: string) => ({
      tieuDe: `${ma}-tieuDe`,
      moTa: `${ma}-moTa`,
      diTiep: `${ma}-diTiep`,
    });
    return of({ trangLoi: { khongCoQuyen: man('403'), khongTimThay: man('404') } });
  }
}

const CAC_MAN: readonly { readonly ten: string; readonly page: Type<unknown> }[] = [
  { ten: 'Không có quyền (no-permission)', page: KhongCoQuyenPage },
  { ten: 'Không tìm thấy (not-found)', page: KhongTimThayPage },
];

describe('Trang lỗi điều hướng — hành vi icon', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(KhoaLoader),
        }),
        {
          provide: CORE_ROUTES,
          useValue: {
            dangNhap: '/dang-nhap',
            doiMatKhauBatBuoc: '/d',
            khongCoQuyen: '/khong-co-quyen',
            sauDangNhap: '/trang-chu',
          },
        },
      ],
    });
  });

  for (const ca of CAC_MAN) {
    describe(ca.ten, () => {
      async function dung(): Promise<HTMLElement> {
        const fixture = TestBed.createComponent(ca.page);
        fixture.detectChanges();
        await fixture.whenStable();
        fixture.detectChanges();
        return (fixture.nativeElement as HTMLElement).querySelector<HTMLElement>(
          'core-empty-state',
        )!;
      }

      it('không còn vùng hình trang trí nào (EmptyState là khối chữ)', async () => {
        const khoi = await dung();

        // Vùng ngoài cùng: `core-icon` vẽ `<svg aria-hidden>` bên trong vùng, không đếm lớp lồng nhau.
        const vung = Array.from(khoi.querySelectorAll('[aria-hidden="true"]')).filter(
          (i) =>
            i.closest('a, button') === null &&
            i.parentElement?.closest('[aria-hidden="true"]') == null,
        );
        expect(vung.length).toBe(0);
      });

      it('tiêu đề nằm ngoài vùng ẩn; liên kết đi tiếp có chữ làm tên và không có icon', async () => {
        const khoi = await dung();

        const tieuDe = khoi.querySelector('h1')!;
        expect(tieuDe.closest('[aria-hidden="true"]')).toBeNull();
        expect(tieuDe.textContent?.trim()).toBeTruthy();
        const lienKet = khoi.querySelector<HTMLAnchorElement>('a[coreButton]')!;
        expect(lienKet.textContent?.trim()).toBeTruthy();
        expect(lienKet.querySelector('[aria-hidden="true"]')).toBeNull();
      });
    });
  }
});
