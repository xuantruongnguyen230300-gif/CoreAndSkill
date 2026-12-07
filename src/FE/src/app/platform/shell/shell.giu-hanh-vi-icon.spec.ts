import { provideBoQuaThongBao } from '../notifications/notifications.testing';
import localeVi from '@angular/common/locales/vi';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import {
  TranslateLoader,
  TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, of } from 'rxjs';

import { AuthService } from '../../core/auth/auth.service';
import { CORE_BRANDING } from '../../core/config/core-branding';
import { provideCoreI18n } from '../../core/config/core-i18n';
import { CORE_ROUTES } from '../../core/config/core-routes';
import { ThemeService } from '../../core/theme/theme.service';
import { ShellComponent } from './shell.component';
import { datKhungRong } from './khung-rong.testing';

datKhungRong();

/**
 * Ghim hành vi icon của MENU TRÁI do máy chủ trả (bước 2.0b của lô gỡ PrimeNG, ADR-0131 quyết định
 * 17; hợp đồng tên icon: meta-menu.md §1.3). Ghim ở mức "mục có icon thì có đúng một phần tử icon trang trí,
 * mục `icon: null` hay rỗng cũng có đúng một (icon mặc định `record`, người dùng chốt 2026-11-11, Icons.md §5.3),
 * tên lạ không vẽ icon và không làm vỡ menu" — KHÔNG ghim chuỗi lớp icon nào, nên spec sống qua lượt đổi bộ icon.
 *
 * Dữ liệu giả mang tên SAP-icons TRẦN như máy chủ trả theo hợp đồng (`group`, `home`, `building`); shell vẽ THẲNG
 * tên đó qua `toMenuIconName` (AppShell.md hàng 4) — không ánh xạ tên Tabler: `null`/rỗng → `record`, tên lạ (kể cả
 * tên Tabler cũ như `users`) thì không vẽ icon.
 *
 * Ca "tên lạ" khẳng định phần chung — menu vẫn đủ mục, đủ nhãn, đủ đích đến, không chèn phần tử lạ — và số icon
 * của mục lạ (0, trừ chuỗi rỗng là ca `null`/rỗng nên ra `record`).
 *
 * Icon của một mục là `core-icon.core-sidenav__icon` bên trong mục: mục nhóm còn có icon mở/đóng của chính dải (không phải
 * icon của mục), nên không đếm theo `aria-hidden` chung.
 */

class FakeTranslateLoader extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({});
  }
}

@Component({ selector: 'app-trong', template: '' })
class TrongComponent {}

/** ThemeService giả: không chạm localStorage hay thuộc tính trên `<html>`, để spec không để lại dấu cho ca khác. */
const themeGia = {
  preference: signal<'light' | 'dark' | 'system'>('light'),
  setPreference: () => undefined,
};

const authGia = {
  nguoiDung: signal({ id: 'u-1', fullName: 'A', userName: 'a', email: 'a@x', tenantName: 'T' }),
  dangXuat: () => of(undefined),
};

interface MucDto {
  id: string;
  parentId: string | null;
  code: string;
  labelKey: string;
  icon: string | null;
  route: string | null;
  displayOrder: number;
}

function muc(
  id: string,
  icon: string | null,
  route: string | null,
  parentId: string | null = null,
) {
  return {
    id,
    parentId,
    code: id,
    labelKey: `menu.${id}`,
    icon,
    route,
    displayOrder: 10,
  } satisfies MucDto;
}

describe('ShellComponent — icon của menu trái theo tên máy chủ trả', () => {
  let httpMock: HttpTestingController;
  let fixture: ComponentFixture<ShellComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [ShellComponent],
      providers: [
        provideBoQuaThongBao(),
        provideZonelessChangeDetection(),
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([{ path: 'a', title: 'trang.a', component: TrongComponent }]),
        provideCoreI18n({
          languages: [
            {
              code: 'vi',
              nativeName: 'Tiếng Việt',
              dateTimeFormat: 'HH:mm dd/MM/y',
              localeData: localeVi,
            },
          ],
          defaultLanguage: 'vi',
          sources: ['/i18n/'],
        }),
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(FakeTranslateLoader),
        }),
        { provide: AuthService, useValue: authGia },
        { provide: ThemeService, useValue: themeGia },
        { provide: CORE_BRANDING, useValue: { name: 'X', shortName: 'X' } },
        {
          provide: CORE_ROUTES,
          useValue: {
            dangNhap: '/dang-nhap',
            doiMatKhauBatBuoc: '/doi',
            khongCoQuyen: '/403',
            sauDangNhap: '/',
          },
        },
      ],
    });
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  async function dung(data: readonly MucDto[]): Promise<HTMLElement> {
    await TestBed.inject(Router).navigateByUrl('/a');
    fixture = TestBed.createComponent(ShellComponent);
    httpMock
      .expectOne('/core/meta/menu')
      .flush({ success: true, data, error: null, traceId: 't-icon' });
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  /** Phần tử icon trang trí bên trong một mục: `core-icon` của mục, mang `svg aria-hidden="true"`. */
  const iconTrangTri = (muc: Element): Element[] =>
    Array.from(muc.querySelectorAll('.core-sidenav__icon svg[aria-hidden="true"]'));

  const mucSidebar = (goc: HTMLElement): Element[] =>
    Array.from(goc.querySelectorAll('core-sidenav .core-sidenav__item'));

  /** Tên icon của mục (`data-icon` của `core-icon` trong mục), `null` khi mục không vẽ icon. */
  const tenIconCuaMuc = (m: Element): string | null =>
    m.querySelector('.core-sidenav__icon')?.getAttribute('data-icon') ?? null;

  it('mục gốc có tên icon → đúng một phần tử icon trang trí; mục icon null → cũng đúng một, là icon mặc định `record`', async () => {
    const goc = await dung([muc('a1', 'group', '/a1'), muc('a2', null, '/a2')]);

    const [a1, a2] = mucSidebar(goc);
    expect(iconTrangTri(a1).length).toBe(1);
    expect(tenIconCuaMuc(a1)).toBe('group');
    expect(iconTrangTri(a2).length).toBe(1);
    expect(tenIconCuaMuc(a2)).toBe('record');
  });

  it('mục `icon` null vẽ `record` kể cả khi có tên icon hợp lệ bên cạnh; tên lạ KHÔNG bị đổi thành `record`', async () => {
    const goc = await dung([
      muc('a1', null, '/a1'),
      muc('a2', 'ten-khong-ton-tai-trong-bo-icon', '/a2'),
      muc('a3', 'home', '/a3'),
    ]);

    const [a1, a2, a3] = mucSidebar(goc);
    expect(tenIconCuaMuc(a1)).toBe('record');
    expect(iconTrangTri(a2).length).toBe(0);
    expect(tenIconCuaMuc(a2)).toBeNull();
    expect(tenIconCuaMuc(a3)).toBe('home');
  });

  it('mục nhóm không route và mục con đều hiện icon theo tên máy chủ trả; con không icon thì hiện `record`', async () => {
    const goc = await dung([
      muc('g1', 'home', null),
      muc('c1', 'building', '/c1', 'g1'),
      muc('c2', null, '/c2', 'g1'),
    ]);

    const [nhom, con1, con2] = mucSidebar(goc);
    // Mục nhóm là treeitem mở/đóng của cây Fiori (AppShell.md §Accessibility) — phép đo hình thức đổi theo DOM mới.
    expect(nhom.getAttribute('role')).toBe('treeitem');
    expect(nhom.hasAttribute('aria-expanded')).toBe(true);
    expect(iconTrangTri(nhom).length).toBe(1);
    expect(iconTrangTri(con1).length).toBe(1);
    expect(iconTrangTri(con2).length).toBe(1);
    expect(tenIconCuaMuc(con2)).toBe('record');
  });

  it('icon chỉ là trang trí: tên truy cập của mục menu là nhãn, icon không thêm chữ nào', async () => {
    const goc = await dung([muc('a1', 'group', '/a1')]);

    const [a1] = mucSidebar(goc);
    expect(a1.textContent?.trim()).toBe('menu.a1');
    for (const i of iconTrangTri(a1)) {
      expect(i.textContent?.trim()).toBe('');
    }
  });

  it('số mục có phần tử icon bằng số mục máy chủ trả tên hợp lệ hoặc null (ba mục có tên, một mục null → `record`)', async () => {
    const goc = await dung([
      muc('a1', 'group', '/a1'),
      muc('a2', 'home', '/a2'),
      muc('a3', null, '/a3'),
      muc('a4', 'building', '/a4'),
    ]);

    const coIcon = mucSidebar(goc).filter((m) => iconTrangTri(m).length > 0);
    expect(coIcon.map((m) => m.textContent?.trim())).toStrictEqual([
      'menu.a1',
      'menu.a2',
      'menu.a3',
      'menu.a4',
    ]);
    expect(mucSidebar(goc).map(tenIconCuaMuc)).toStrictEqual([
      'group',
      'home',
      'record',
      'building',
    ]);
  });

  /** Cột thứ ba: số icon của mục đang thử — tên lạ không vẽ (0); chuỗi rỗng là ca `null`/rỗng nên ra `record` (1). */
  const TEN_LA: readonly [string, string | null, number][] = [
    ['tên không có trong bộ icon nào', 'ten-khong-ton-tai-trong-bo-icon', 0],
    ['tên lạ mang tiền tố pi-', 'pi-ten-khong-ton-tai-trong-bo-icon', 0],
    ['chuỗi chỉ toàn khoảng trắng', '   ', 0],
    ['chuỗi rỗng', '', 1],
    ['tên chứa khoảng trắng giữa chừng', 'ten la co khoang trang', 0],
    ['chuỗi giống thẻ HTML', '<img src=x onerror=alert(1)>', 0],
  ];

  for (const [tenCa, icon, soIconMucLa] of TEN_LA) {
    it(`${tenCa} → menu vẫn dựng đủ mục, đủ nhãn, đủ đích đến, không chèn phần tử lạ`, async () => {
      const goc = await dung([
        muc('a1', 'group', '/a1'),
        muc('a2', icon, '/a2'),
        muc('a3', 'home', '/a3'),
      ]);

      const lienKet = Array.from(
        goc.querySelectorAll<HTMLAnchorElement>('core-sidenav a.core-sidenav__item'),
      );
      expect(lienKet.map((a) => a.textContent?.trim())).toStrictEqual([
        'menu.a1',
        'menu.a2',
        'menu.a3',
      ]);
      expect(lienKet.map((a) => a.getAttribute('href'))).toStrictEqual(['/a1', '/a2', '/a3']);
      expect(goc.querySelector('core-sidenav img')).toBeNull();
      // Hai mục bên cạnh mục lạ không bị ảnh hưởng: mỗi mục vẫn đúng một icon trang trí.
      expect(iconTrangTri(lienKet[0]).length).toBe(1);
      expect(iconTrangTri(lienKet[2]).length).toBe(1);
      expect(iconTrangTri(lienKet[1]).length).toBe(soIconMucLa);
    });
  }
  describe('nút giao diện của Topbar (IconButton chỉ có icon)', () => {
    const nutGiaoDien = (goc: HTMLElement): HTMLButtonElement =>
      goc.querySelector<HTMLButtonElement>('core-topbar button.thanh-tai-khoan__theme')!;

    /** Icon trang trí của nút chỉ có icon: mọi `svg` mang `aria-hidden="true"`. */
    const iconNut = (nut: Element): Element[] =>
      Array.from(nut.querySelectorAll('svg[aria-hidden="true"]'));

    it('nút chỉ có icon: tên truy cập ở aria-label không rỗng, không chữ, đúng một icon trang trí', async () => {
      const goc = await dung([muc('a1', 'group', '/a1')]);

      expect(nutGiaoDien(goc).textContent?.trim()).toBe('');
      expect(nutGiaoDien(goc).getAttribute('aria-label')).toBeTruthy();
      expect(iconNut(nutGiaoDien(goc)).length).toBe(1);
    });

    it('ba giá trị theme cho ba icon khác nhau, tên truy cập của nút không đổi theo icon', async () => {
      const goc = await dung([muc('a1', 'group', '/a1')]);
      const ten = nutGiaoDien(goc).getAttribute('aria-label');
      const icon = async (theme: 'light' | 'dark' | 'system'): Promise<string> => {
        themeGia.preference.set(theme);
        fixture.detectChanges();
        await fixture.whenStable();
        fixture.detectChanges();
        return iconNut(nutGiaoDien(goc))[0].outerHTML;
      };

      const ds = [await icon('light'), await icon('dark'), await icon('system')];

      expect(new Set(ds).size).toBe(3);
      expect(nutGiaoDien(goc).getAttribute('aria-label')).toBe(ten);
    });
  });
});
