import { provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import {
  TranslateLoader,
  TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, of, throwError } from 'rxjs';
import type { Mocked } from 'vitest';

import { AuthService } from '../../../../../core/auth/auth.service';
import { CORE_ROUTES } from '../../../../../core/config/core-routes';
import { ApiFailureError } from '../../../../../core/http/api-result.model';
import { PagedList } from '../../../../../core/http/paged.model';
import { DonVi } from '../../models/don-vi.model';
import { DonViService } from '../../services/don-vi.service';
import { DanhSachDonViPage } from './danh-sach-don-vi.page';
import { LIST_VIEWS_GIA } from './danh-sach-don-vi.testing';

/**
 * Design/Screens/20-don-vi.md, mục "Làm việc trong đơn vị này" (ADR-0159 quyết định 19): chỉ tài khoản vận hành thấy;
 * đứng đầu menu hàng; khoá kèm lý do khi đơn vị ngưng hoặc khi chính nó là đơn vị đang làm việc; chọn thì gửi `enter`
 * ngay, xong về trang đầu sau đăng nhập; lỗi thì tải lại danh sách giữ trang. Khẳng định theo chữ thử của loader dưới
 * đây (cùng khoá thật của màn), không theo bản dịch tiếng Việt thật (06-testing-strategy.md §2.4).
 */

const CHU: TranslationObject = {
  donVi: {
    menu: {
      moMenu: 'Mo menu {{ten}}',
      lamViec: 'Lam viec',
      lyDoNgungLamViec: 'Ngung nen khong vao duoc',
      lyDoDangLamViec: 'Dang lam viec o day',
      ngung: 'Ngung',
      batLai: 'Bat lai',
      khoiPhuc: 'Khoi phuc',
      taoQuanTri: 'Tao quan tri',
    },
  },
};

class LoaderThu extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of(CHU);
  }
}

const HOAT_DONG: DonVi = {
  id: 'dv-1',
  code: 'HD',
  name: 'Don vi 1',
  isActive: true,
  createdAt: null,
};
const HOAT_DONG_KHAC: DonVi = {
  id: 'dv-2',
  code: 'KH',
  name: 'Don vi 2',
  isActive: true,
  createdAt: null,
};
const DA_NGUNG: DonVi = {
  id: 'dv-3',
  code: 'DN',
  name: 'Don vi 3',
  isActive: false,
  createdAt: null,
};

const cho = (ms: number): Promise<void> => new Promise((xong) => setTimeout(xong, ms));

describe('DanhSachDonViPage — làm việc trong đơn vị này', () => {
  let fixture: ComponentFixture<DanhSachDonViPage>;
  let el: HTMLElement;
  let service: Mocked<Pick<DonViService, 'danhSach' | 'datTrangThai'>>;
  const vaoDonVi = vi.fn();
  const phien = {
    vanHanh: true,
    nguoiDung: signal<{ workingTenant: boolean; tenantCode: string } | null>(null),
  };

  async function dung(): Promise<void> {
    service = { danhSach: vi.fn(), datTrangThai: vi.fn() };
    service.danhSach.mockReturnValue(
      of({
        items: [HOAT_DONG, HOAT_DONG_KHAC, DA_NGUNG],
        page: 1,
        pageSize: 20,
        totalCount: 3,
      } as PagedList<DonVi>),
    );
    await TestBed.configureTestingModule({
      imports: [DanhSachDonViPage],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        { provide: DonViService, useValue: service },
        LIST_VIEWS_GIA,
        {
          provide: AuthService,
          useValue: { laVanHanhHeThong: () => phien.vanHanh, nguoiDung: phien.nguoiDung, vaoDonVi },
        },
        {
          provide: CORE_ROUTES,
          useValue: {
            dangNhap: '/dang-nhap',
            doiMatKhauBatBuoc: '/doi',
            khongCoQuyen: '/403',
            sauDangNhap: '/',
          },
        },
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(LoaderThu),
        }),
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(DanhSachDonViPage);
    el = fixture.nativeElement as HTMLElement;
    document.body.appendChild(el);
    fixture.detectChanges();
    await new Promise((r) => setTimeout(r));
    await fixture.whenStable();
    TestBed.tick();
    fixture.detectChanges();
  }

  beforeEach(() => {
    vaoDonVi.mockReset();
    vaoDonVi.mockReturnValue(of(undefined));
    phien.vanHanh = true;
    phien.nguoiDung.set({ workingTenant: false, tenantCode: 'system' });
  });

  afterEach(() => {
    fixture?.destroy();
    el?.remove();
  });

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

  const dsMenu = (): HTMLElement[] =>
    Array.from(document.querySelectorAll<HTMLElement>('[role="menu"]'));
  const tenTruyCap = (e: Element): string =>
    e.getAttribute('aria-label') ?? (e.textContent ?? '').trim();

  async function moMenu(tenDonVi: string): Promise<HTMLElement> {
    el.querySelector<HTMLButtonElement>(
      `button[aria-haspopup="menu"][aria-label="Mo menu ${tenDonVi}"]`,
    )!.click();
    return choDen(
      () => dsMenu().find((m) => m.getAttribute('aria-label') === `Mo menu ${tenDonVi}`),
      `menu của hàng "${tenDonVi}" hiện`,
    );
  }

  const muc = (menu: HTMLElement, ten: string): HTMLElement | undefined =>
    Array.from(menu.querySelectorAll<HTMLElement>('[role="menuitem"]')).find(
      (e) => tenTruyCap(e) === ten,
    );

  const thuTu = (menu: HTMLElement): string[] =>
    Array.from(menu.querySelectorAll<HTMLElement>('[role="menuitem"], [role="separator"]')).map(
      (e) => (e.getAttribute('role') === 'separator' ? '—' : tenTruyCap(e)),
    );

  it('không phải tài khoản vận hành → không có mục', async () => {
    phien.vanHanh = false;
    await dung();

    const menu = await moMenu(HOAT_DONG.name);

    expect(muc(menu, 'Lam viec')).toBeUndefined();
  });

  it('tài khoản vận hành: mục đứng ĐẦU menu hàng, icon building, bật với đơn vị đang hoạt động', async () => {
    await dung();

    const menu = await moMenu(HOAT_DONG.name);

    expect(thuTu(menu)).toStrictEqual(['Lam viec', 'Khoi phuc', 'Tao quan tri', '—', 'Ngung']);
    const mucLamViec = muc(menu, 'Lam viec')!;
    expect(mucLamViec.querySelector('core-icon')?.getAttribute('data-icon')).toBe('building');
    expect(mucLamViec.getAttribute('aria-disabled')).not.toBe('true');
  });

  it('đơn vị đang ngưng → mục khoá', async () => {
    await dung();

    const menu = await moMenu(DA_NGUNG.name);

    expect(muc(menu, 'Lam viec')?.getAttribute('aria-disabled')).toBe('true');
  });

  it('đang làm việc trong chính đơn vị này (khớp theo mã) → mục khoá', async () => {
    phien.nguoiDung.set({ workingTenant: true, tenantCode: HOAT_DONG.code });
    await dung();

    const menu = await moMenu(HOAT_DONG.name);

    expect(muc(menu, 'Lam viec')?.getAttribute('aria-disabled')).toBe('true');
  });

  it('đang làm việc trong đơn vị A → mục của đơn vị B vẫn bật (chuyển thẳng sang B)', async () => {
    phien.nguoiDung.set({ workingTenant: true, tenantCode: HOAT_DONG.code });
    await dung();

    const menu = await moMenu(HOAT_DONG_KHAC.name);

    expect(muc(menu, 'Lam viec')?.getAttribute('aria-disabled')).not.toBe('true');
  });

  it('mã đơn vị trùng nhưng không ở chế độ làm việc (workingTenant = false) → mục không khoá', async () => {
    phien.nguoiDung.set({ workingTenant: false, tenantCode: HOAT_DONG.code });
    await dung();

    const menu = await moMenu(HOAT_DONG.name);

    expect(muc(menu, 'Lam viec')?.getAttribute('aria-disabled')).not.toBe('true');
  });

  it('chọn mục: gửi enter với id đơn vị rồi về trang đầu sau đăng nhập, không hộp xác nhận', async () => {
    await dung();
    // Sau `dung()`: `TestBed.inject` trước `configureTestingModule` khoá module và `dung` không cấu hình được nữa.
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    const menu = await moMenu(HOAT_DONG.name);

    muc(menu, 'Lam viec')!.click();

    await choDen(() => vaoDonVi.mock.calls.length > 0, 'enter được gửi');
    expect(vaoDonVi).toHaveBeenCalledExactlyOnceWith(HOAT_DONG.id);
    await choDen(() => navigate.mock.calls.length > 0, 'điều hướng về trang đầu');
    expect(navigate).toHaveBeenCalledWith('/', { onSameUrlNavigation: 'reload' });
    expect(document.querySelector('[role="dialog"], [role="alertdialog"]')).toBeNull();
  });

  it('enter lỗi (ví dụ NOT_FOUND): không điều hướng, danh sách tải lại', async () => {
    vaoDonVi.mockReturnValue(throwError(() => new ApiFailureError(null, 404)));
    await dung();
    // Sau `dung()`: `TestBed.inject` trước `configureTestingModule` khoá module và `dung` không cấu hình được nữa.
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    const menu = await moMenu(HOAT_DONG.name);
    const soLanTai = service.danhSach.mock.calls.length;

    muc(menu, 'Lam viec')!.click();

    await choDen(() => service.danhSach.mock.calls.length > soLanTai, 'danh sách tải lại');
    expect(navigate).not.toHaveBeenCalled();
  });
});
