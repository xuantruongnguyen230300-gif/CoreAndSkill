import { provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { Router, provideRouter } from '@angular/router';
import {
  TranslateLoader,
  TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, Subject, of } from 'rxjs';
import type { Mocked } from 'vitest';

import { AuthService } from '../../../../../core/auth/auth.service';
import { PagedList } from '../../../../../core/http/paged.model';
import { VaiTroService } from '../../../vai-tro/services/vai-tro.service';
import { NguoiDung } from '../../models/nguoi-dung.model';
import { NguoiDungService } from '../../services/nguoi-dung.service';
import { DanhSachNguoiDungPage } from './danh-sach-nguoi-dung.page';
import { LIST_VIEWS_GIA } from './danh-sach-nguoi-dung.testing';
import { HanhDongDongNguoiDungComponent } from './hanh-dong-dong-nguoi-dung.component';

/**
 * GHIM HÀNH VI ICON ở mức NƠI DÙNG: màn Người dùng là nơi dùng ô tìm, nút lọc, chip trong `Toolbar` của
 * `core-data-grid` (icon tìm, nút lọc, nút gỡ chip, nút "bỏ hết"), IconButton của cột hành động (nút Sửa chỉ icon, nút ⋯),
 * Menu hàng có icon, ConfirmDialog mức `warning` (khoá) và `ask` (rời hộp sửa còn dở).
 *
 * Khẳng định theo `aria-hidden`, tên truy cập, `aria-busy`, `aria-disabled` — KHÔNG theo tên lớp của bộ icon.
 * Nút là `button[coreButton]`/`button[coreIconButton]`, khoá đọc qua `aria-disabled` (Button.md hàng 6); `iconMuc` đọc
 * `core-icon` trong mục, `tenMuc` đọc chữ của mục (Menu.md hàng 6: tên của mục là chữ của nó). Ô hành động là
 * `td.o-hanh-dong` của `DataGrid` (ADR-0152).
 */

class FakeTranslateLoader extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({});
  }
}

const DONG: NguoiDung = {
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
const DONG_BI_KHOA: NguoiDung = { ...DONG, id: 'u2', userName: 'bi.khoa', isLocked: true };

const QUYEN = [
  'core.user.create',
  'core.user.update',
  'core.user.read',
  'core.user.lock',
  'core.user.reset-password',
  'core.user.assign-role',
  'core.role.read',
];

function trang(...dong: NguoiDung[]): PagedList<NguoiDung> {
  return { items: dong, page: 1, pageSize: 20, totalCount: dong.length };
}

interface HanhDongTest {
  onChonMenu(khoa: string, nd: NguoiDung): void;
  moSua(nd: NguoiDung): void;
  hop: { onDismissAttempted(): void };
}

const cho = (ms: number): Promise<void> => new Promise((xong) => setTimeout(xong, ms));

describe('DanhSachNguoiDungPage — hành vi icon', () => {
  let service: Mocked<Pick<NguoiDungService, 'danhSach' | 'khoa'>>;
  let fixture: ComponentFixture<DanhSachNguoiDungPage>;
  let el: HTMLElement;

  async function ve(): Promise<void> {
    for (let i = 0; i < 2; i++) {
      await cho(0);
      fixture.detectChanges();
      await fixture.whenStable();
      TestBed.tick();
      fixture.detectChanges();
    }
  }

  async function choDen<T>(
    layGiaTri: () => T | null | undefined | false,
    moTa: string,
    hanMs = 3000,
  ): Promise<T> {
    const han = Date.now() + hanMs;
    for (;;) {
      fixture.detectChanges();
      const v = layGiaTri();
      if (v) return v;
      if (Date.now() > han) throw new Error(`Hết ${hanMs}ms chờ: ${moTa}`);
      await cho(20);
    }
  }

  async function dung(url = '/', ...dong: NguoiDung[]): Promise<void> {
    service = { danhSach: vi.fn<NguoiDungService['danhSach']>(), khoa: vi.fn() };
    service.danhSach.mockReturnValue(of(trang(...(dong.length ? dong : [DONG]))));
    TestBed.configureTestingModule({
      imports: [DanhSachNguoiDungPage],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        LIST_VIEWS_GIA,
        { provide: NguoiDungService, useValue: service },
        {
          provide: AuthService,
          useValue: {
            nguoiDung: signal({ id: 'nguoi-khac', tenantName: 'Cty A' }),
            coQuyen: (ma: string) => QUYEN.includes(ma),
          },
        },
        {
          provide: VaiTroService,
          useValue: {
            timKiem: vi
              .fn<VaiTroService['timKiem']>()
              .mockReturnValue(of({ items: [], page: 1, pageSize: 20, totalCount: 0 })),
            chiTiet: vi.fn<VaiTroService['chiTiet']>(),
          },
        },
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(FakeTranslateLoader),
        }),
      ],
    });
    await TestBed.inject(Router).navigateByUrl(url);
    fixture = TestBed.createComponent(DanhSachNguoiDungPage);
    el = fixture.nativeElement as HTMLElement;
    document.body.appendChild(el);
    await ve();
  }

  afterEach(() => {
    fixture?.destroy();
    el?.remove();
    document.body.style.overflow = '';
  });

  const icon = (goc: Element): Element[] =>
    Array.from(goc.querySelectorAll('[aria-hidden="true"]'));
  const hanhDong = (): HanhDongTest =>
    fixture.debugElement.query(By.directive(HanhDongDongNguoiDungComponent))
      .componentInstance as HanhDongTest;
  const nutTrongDong = (i = 0): HTMLButtonElement[] => {
    const hang = el.querySelectorAll<HTMLElement>('tbody tr[data-row]')[i];
    return Array.from(hang.querySelectorAll<HTMLButtonElement>('td.o-hanh-dong button'));
  };
  const nutTheoChu = (goc: ParentNode, chu: string): HTMLButtonElement | undefined =>
    Array.from(goc.querySelectorAll<HTMLButtonElement>('button')).find(
      (b) => (b.textContent ?? '').trim() === chu,
    );

  describe('thanh công cụ của lưới (Search, Filter, chip)', () => {
    const vungTim = (): HTMLElement => el.querySelector('core-data-grid core-toolbar core-search')!;
    const nutLoc = (): HTMLButtonElement => el.querySelector('core-filter .core-filter__trigger')!;

    // Kính lúp là icon trang trí đứng ĐẦU ô, trước ô nhập, không là nút (Search.md); Enter phát tìm.
    it('ô tìm: đúng một icon trang trí, đứng TRƯỚC ô nhập, không là nút; ô có tên truy cập là nhãn không rỗng', async () => {
      await dung();

      expect(icon(vungTim()).length).toBe(1);
      // Thứ tự trong tài liệu, không phải chỉ số trong con trực tiếp: icon hay ô nhập lồng sâu hơn thì `indexOf` trả -1 và ca xanh giả.
      expect(vungTim().querySelector('input')!.compareDocumentPosition(icon(vungTim())[0])).toBe(
        Node.DOCUMENT_POSITION_PRECEDING,
      );
      expect(icon(vungTim())[0].closest('button')).toBeNull();
      const o = vungTim().querySelector('input')!;
      expect(o.labels?.[0].textContent?.trim()).toBeTruthy();
    });

    it('nút lọc (chưa có điều kiện): nút chỉ có icon, tên truy cập là aria-label không rỗng, icon trong nút là trang trí', async () => {
      await dung();

      expect(nutLoc().getAttribute('aria-label')).toBeTruthy();
      expect(nutLoc().textContent?.trim()).toBe('');
      expect(icon(nutLoc()).length).toBe(1);
      expect(icon(nutLoc())[0].textContent?.trim()).toBe('');
    });

    it('chip gỡ được: nút gỡ chỉ có icon nhưng có aria-label không rỗng; icon trong nút là trang trí', async () => {
      await dung('/?searchText=an');

      const nut = el.querySelector<HTMLButtonElement>('core-filter-chips button.core-filter-chip')!;
      expect(nut, 'cần nút gỡ chip').not.toBeNull();
      // Chip mới là nút mang cả chữ của điều kiện lẫn icon gỡ (Filter.md hàng 34): chữ là nhãn nhìn thấy,
      // tên truy cập đọc ở aria-label nói cả tên điều kiện lẫn giá trị.
      expect(nut.textContent?.trim()).toContain('an');
      expect(nut.getAttribute('aria-label')).toBeTruthy();
      expect(icon(nut).length).toBe(1);
    });

    it('từ hai chip gỡ được trở lên: nút "Bỏ hết" có chữ làm tên truy cập, icon trong nút là trang trí', async () => {
      await dung('/?searchText=an&status=active');

      const nut = Array.from(
        el.querySelectorAll<HTMLButtonElement>('core-filter-chips button.core-filter-chips__clear'),
      );
      expect(nut.length).toBe(1);
      expect(nut[0].textContent?.trim()).toBeTruthy();
      // Filter.md hàng 12: nút là liên kết chữ như NXT, không còn icon trang trí.
      expect(icon(nut[0]).length).toBe(0);
    });
  });

  describe('cột hành động (IconButton)', () => {
    it('nút Sửa chỉ có icon: tên truy cập ở aria-label không rỗng, không chữ, đúng một icon trang trí', async () => {
      await dung();

      const sua = nutTrongDong()[0];
      expect(sua.textContent?.trim()).toBe('');
      expect(sua.getAttribute('aria-label')).toBeTruthy();
      expect(sua.hasAttribute('aria-haspopup')).toBe(false);
      expect(icon(sua).length).toBe(1);
      expect(sua.children.length).toBe(1);
    });

    it('nút ⋯ chỉ có icon: aria-label không rỗng, aria-haspopup=menu, đúng một icon trang trí', async () => {
      await dung();

      const menu = nutTrongDong()[1];
      expect(menu.getAttribute('aria-haspopup')).toBe('menu');
      expect(menu.textContent?.trim()).toBe('');
      expect(menu.getAttribute('aria-label')).toBeTruthy();
      expect(icon(menu).length).toBe(1);
    });
  });

  describe('menu hàng (icon của mục)', () => {
    const iconMuc = (muc: Element): Element[] => Array.from(muc.querySelectorAll('core-icon'));
    /** Tên truy cập của mục menu là chữ của nó (`menuitem` native của CDK), không còn `aria-label` trên `li`. */
    const tenMuc = (muc: Element): string | null => muc.textContent?.trim() || null;

    async function moMenu(): Promise<HTMLElement[]> {
      nutTrongDong()[1].click();
      const menu = await choDen(
        () => document.querySelector<HTMLElement>('[role="menu"]'),
        'menu hàng hiện',
      );
      return Array.from(menu.querySelectorAll<HTMLElement>('[role="menuitem"]'));
    }

    it('người dùng đang hoạt động: mọi mục (Khoá, Đặt lại mật khẩu, Gán vai trò) có đúng một phần tử icon, không chữ', async () => {
      await dung();

      const ds = await moMenu();

      expect(ds.length).toBe(3);
      expect(ds.map((m) => iconMuc(m).length)).toStrictEqual([1, 1, 1]);
      expect(ds.every((m) => iconMuc(m)[0].textContent?.trim() === '')).toBe(true);
      expect(ds.every((m) => !!tenMuc(m))).toBe(true);
    });

    it('người dùng đang bị khoá: mục Mở khoá thay mục Khoá và cũng có icon', async () => {
      await dung('/', DONG_BI_KHOA);

      const ds = await moMenu();

      expect(ds.length).toBe(3);
      expect(ds.map((m) => iconMuc(m).length)).toStrictEqual([1, 1, 1]);
    });
  });

  describe('ConfirmDialog', () => {
    const hop = (): HTMLElement | null =>
      document.querySelector<HTMLElement>('[role="alertdialog"]');
    const vungIcon = (h: HTMLElement): Element[] =>
      icon(h).filter((i) => i.closest('button') === null);

    async function moHopKhoa(): Promise<HTMLElement> {
      hanhDong().onChonMenu('khoa', DONG);
      return choDen(hop, 'hộp xác nhận khoá hiện');
    }

    it('hộp Khoá (warning): đúng một vùng icon trang trí có phần tử bên trong, không chữ', async () => {
      await dung();

      const h = await moHopKhoa();

      expect(vungIcon(h).length).toBe(1);
      expect(vungIcon(h)[0].children.length).toBeGreaterThan(0);
      expect(vungIcon(h)[0].textContent?.trim()).toBe('');
    });

    it('tên của hộp là tiêu đề (aria-labelledby), tiêu đề nằm ngoài vùng ẩn', async () => {
      await dung();

      const h = await moHopKhoa();

      const tieuDe = document.getElementById(h.getAttribute('aria-labelledby')!)!;
      expect(tieuDe.textContent?.trim()).toBeTruthy();
      expect(tieuDe.closest('[aria-hidden="true"]')).toBeNull();
    });

    it('đang khoá: hộp bận, nút xác nhận bận kèm một icon trang trí (spinner), nút huỷ bị khoá không icon', async () => {
      await dung();
      service.khoa.mockReturnValue(new Subject<void>());
      const h = await moHopKhoa();

      nutTheoChu(h, 'nguoiDung.khoa.xacNhan')!.click();
      await ve();

      expect(h.getAttribute('aria-busy')).toBe('true');
      expect(nutTheoChu(h, 'nguoiDung.khoa.xacNhan')!.getAttribute('aria-busy')).toBe('true');
      expect(icon(nutTheoChu(h, 'nguoiDung.khoa.xacNhan')!).length).toBe(1);
      // Nút khoá bằng `aria-disabled` (Button.md hàng 6), không còn `disabled` native.
      expect(nutTheoChu(h, 'chung.huy')!.getAttribute('aria-disabled')).toBe('true');
      expect(icon(nutTheoChu(h, 'chung.huy')!).length).toBe(0);
    });

    it('đang khoá: vùng icon của hộp vẫn còn, đứng đầu hộp, trước tiêu đề', async () => {
      await dung();
      service.khoa.mockReturnValue(new Subject<void>());
      const h = await moHopKhoa();

      nutTheoChu(h, 'nguoiDung.khoa.xacNhan')!.click();
      await ve();

      const dau = vungIcon(h)[0];
      expect(dau.children.length).toBeGreaterThan(0);
      expect(
        dau.compareDocumentPosition(h.querySelector('h2')!) & Node.DOCUMENT_POSITION_FOLLOWING,
      ).toBeTruthy();
    });

    it('hộp "rời trang?" (ask, mở khi đóng hộp sửa còn dở): cũng đúng một vùng icon trang trí không chữ', async () => {
      await dung();
      hanhDong().moSua(DONG);
      await choDen(() => document.querySelector('[role="dialog"]'), 'hộp sửa hiện');

      hanhDong().hop.onDismissAttempted();
      const h = await choDen(hop, 'hộp rời trang hiện');

      expect(vungIcon(h).length).toBe(1);
      expect(vungIcon(h)[0].textContent?.trim()).toBe('');
    });
  });
});
