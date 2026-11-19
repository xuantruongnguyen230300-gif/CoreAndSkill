import { provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import {
  TranslateLoader,
  TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, Subject, of, throwError } from 'rxjs';
import type { Mocked } from 'vitest';

import { AuthService } from '../../../../../core/auth/auth.service';
import { PagedList } from '../../../../../core/http/paged.model';
import { VaiTro } from '../../../vai-tro/models/vai-tro.model';
import { VaiTroService } from '../../../vai-tro/services/vai-tro.service';
import { NguoiDung } from '../../models/nguoi-dung.model';
import { NguoiDungService } from '../../services/nguoi-dung.service';
import { DanhSachNguoiDungPage } from './danh-sach-nguoi-dung.page';
import { LIST_VIEWS_GIA } from './danh-sach-nguoi-dung.testing';

/**
 * GHIM HÀNH VI NHẬP LIỆU của bảng lọc ở mức NƠI DÙNG (ADR-0131 quyết định 17). Nhận phần "nơi dùng tự lo" của
 * các ca ghim của `FilterPanel` (hàng 19, 26, 28, 29, 30 của danh sách hành vi ở Filter.md) khi `filter-panel/` bị
 * xoá: panel mới chiếu trường vào, nên ô vai trò (`Combobox` chọn một, tìm ở máy chủ) và ô trạng thái (`select`)
 * do MÀN dựng — chỉ chạm vào được qua màn. Người dùng GÕ vào ô và BẤM vào gợi ý; khẳng định đi qua lời gọi
 * `VaiTroService.timKiem`, URL (nguồn sự thật của bộ lọc — luật 1 của §2.8) và vai trò ARIA.
 *
 * Bản đồ ca cũ → ca ở đây: «khi nào phát lời tìm» (FP2, sáu ca) → khối «khi nào gọi tìm vai trò»; «chọn từ danh
 * sách gợi ý» (FP2, bốn ca) → khối cùng tên; «khe lỗi của lần tìm + Thử lại» (FP2, hai ca; FP1 một ca) → khối
 * cùng tên; «ô select Trạng thái» (FP2, ba ca) → khối cùng tên; FP1 «value có khoá mà CHƯA có nhãn», «value đổi
 * khi panel đang mở» → khối «nháp theo URL»; FP1 «phát cleared» + hàng 19 → khối «Xoá hết».
 */

const CHO_QUA_DEBOUNCE_MS = 700;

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
const TRANG: PagedList<NguoiDung> = { items: [DONG], page: 1, pageSize: 20, totalCount: 1 };

function vaiTro(id: string, name: string, isSystem = false): VaiTro {
  return { id, name, description: null, isSystem, userCount: 1, createdAt: null, version: 'v-1' };
}

const KE_TOAN = vaiTro('r-kt', 'Kế toán');
const NHAN_SU = vaiTro('r-ns', 'Nhân sự');
const HE_THONG = vaiTro('r-ht', 'Quản trị hệ thống', true);

function trangVaiTro(...ds: VaiTro[]): PagedList<VaiTro> {
  return { items: ds, page: 1, pageSize: 20, totalCount: ds.length };
}

const choMs = (ms: number): Promise<void> => new Promise((xong) => setTimeout(xong, ms));

/** Nút khoá = `aria-disabled="true"` (Button.md): nút vẫn nhận focus, bấm bị chặn. */
const biKhoa = (nut: HTMLElement): boolean => nut.getAttribute('aria-disabled') === 'true';

describe('DanhSachNguoiDungPage — giữ hành vi nhập liệu của bảng lọc (ô vai trò, ô trạng thái)', () => {
  let fixture: ComponentFixture<DanhSachNguoiDungPage>;
  let router: Router;
  let vaiTroService: Mocked<Pick<VaiTroService, 'timKiem' | 'chiTiet'>>;

  async function dung(url = '/'): Promise<void> {
    const service = { danhSach: vi.fn<NguoiDungService['danhSach']>() };
    service.danhSach.mockReturnValue(of(TRANG));
    vaiTroService = {
      timKiem: vi.fn<VaiTroService['timKiem']>().mockReturnValue(of(trangVaiTro(KE_TOAN, NHAN_SU))),
      chiTiet: vi.fn<VaiTroService['chiTiet']>().mockReturnValue(of(KE_TOAN)),
    };
    TestBed.configureTestingModule({
      imports: [DanhSachNguoiDungPage],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        LIST_VIEWS_GIA,
        { provide: NguoiDungService, useValue: service },
        {
          provide: AuthService,
          useValue: { nguoiDung: signal({ id: 'x', tenantName: 'Cty A' }), coQuyen: () => true },
        },
        { provide: VaiTroService, useValue: vaiTroService },
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(FakeTranslateLoader),
        }),
      ],
    });
    router = TestBed.inject(Router);
    await router.navigateByUrl(url);
    fixture = TestBed.createComponent(DanhSachNguoiDungPage);
    document.body.appendChild(fixture.nativeElement as HTMLElement);
    await onDinh();
  }

  async function onDinh(): Promise<void> {
    for (let i = 0; i < 2; i++) {
      await choMs(0);
      fixture.detectChanges();
      await fixture.whenStable();
      TestBed.tick();
      fixture.detectChanges();
    }
  }

  async function choDen(dieuKien: () => boolean, toiDaMs = 3000): Promise<void> {
    const batDau = Date.now();
    while (!dieuKien() && Date.now() - batDau < toiDaMs) {
      await choMs(20);
      fixture.detectChanges();
    }
  }

  afterEach(() => {
    fixture?.destroy();
    (fixture?.nativeElement as HTMLElement | undefined)?.remove();
  });

  // ---- Truy vấn DOM ----
  const nutLoc = (): HTMLButtonElement =>
    (fixture.nativeElement as HTMLElement).querySelector('core-filter .core-filter__trigger')!;
  const panel = (): HTMLElement | null =>
    document.querySelector<HTMLElement>('.core-filter__panel');
  const oCombobox = (): HTMLInputElement =>
    document.querySelector<HTMLInputElement>(`.core-filter__panel [role="combobox"]`)!;
  const danhSachGoiY = (): HTMLElement | null => {
    const id = oCombobox().getAttribute('aria-controls');
    return id ? document.getElementById(id) : null;
  };
  const luaChonGoiY = (): HTMLElement[] => [
    ...(danhSachGoiY()?.querySelectorAll<HTMLElement>('[role="option"]') ?? []),
  ];
  const tenLuaChon = (e: HTMLElement): string =>
    e.querySelector('.core-combobox__option-label')?.textContent?.trim() ??
    e.textContent?.trim() ??
    '';
  const oTrangThai = (): HTMLSelectElement =>
    document.querySelector<HTMLSelectElement>(`.core-filter__panel select`)!;
  const nutTheoTen = (ten: string): HTMLButtonElement | undefined =>
    [...document.querySelectorAll<HTMLButtonElement>(`.core-filter__panel button`)].find(
      (b) => b.textContent?.trim() === ten,
    );
  // Chữ các nút chân panel đi qua bộ dịch; bộ dịch của ca không có khoá `chung.loc.*` nên nút hiện chính khoá.
  const nutAp = (): HTMLButtonElement => nutTheoTen('chung.loc.apDung')!;
  const thamSoUrl = (ten: string): string | null =>
    new URL(router.url, 'http://x').searchParams.get(ten);

  function go(chu: string): void {
    const o = oCombobox();
    o.focus();
    o.value = chu;
    o.dispatchEvent(new Event('input', { bubbles: true }));
  }

  async function mo(): Promise<void> {
    nutLoc().focus();
    nutLoc().click();
    await onDinh();
    await choDen(() => document.querySelector(`.core-filter__panel [role="combobox"]`) !== null);
  }

  /** Mở panel, gõ "ke", RỒI máy chủ trả kết quả — gợi ý chỉ hiện sau lời tìm. */
  async function moVaTimRa(): Promise<void> {
    await mo();
    go('ke');
    await choDen(() => vaiTroService.timKiem.mock.calls.length > 0);
    await choDen(() => luaChonGoiY().length === 2);
  }

  describe('khi nào gọi tìm vai trò', () => {
    it('gõ 1 ký tự (ngưỡng 0) → gọi đúng MỘT lần với đúng ký tự đó', async () => {
      await dung();
      await mo();

      go('k');
      await choDen(() => vaiTroService.timKiem.mock.calls.length > 0);
      await choMs(CHO_QUA_DEBOUNCE_MS);

      expect(vaiTroService.timKiem).toHaveBeenCalledExactlyOnceWith('k');
    });

    it('gõ đủ 2 ký tự → gọi đúng MỘT lần với chuỗi nguyên văn', async () => {
      await dung();
      await mo();

      go('ke');
      await choDen(() => vaiTroService.timKiem.mock.calls.length > 0);
      await choMs(CHO_QUA_DEBOUNCE_MS);

      expect(vaiTroService.timKiem).toHaveBeenCalledExactlyOnceWith('ke');
    });

    it('mở ô bằng nhấp khi chuỗi rỗng → gọi đúng MỘT lần với chuỗi rỗng', async () => {
      await dung();
      await mo();
      const o = oCombobox();

      o.focus();
      o.click();
      await choDen(() => vaiTroService.timKiem.mock.calls.length > 0);
      await choMs(CHO_QUA_DEBOUNCE_MS);

      expect(vaiTroService.timKiem).toHaveBeenCalledExactlyOnceWith('');
    });

    it('mở ô bằng mũi tên xuống khi chuỗi rỗng → gọi đúng MỘT lần với chuỗi rỗng', async () => {
      await dung();
      await mo();
      const o = oCombobox();

      o.focus();
      o.dispatchEvent(
        new KeyboardEvent('keydown', { code: 'ArrowDown', key: 'ArrowDown', bubbles: true }),
      );
      await choDen(() => vaiTroService.timKiem.mock.calls.length > 0);
      await choMs(CHO_QUA_DEBOUNCE_MS);

      expect(vaiTroService.timKiem).toHaveBeenCalledExactlyOnceWith('');
    });

    it('mở ô (lời tìm rỗng đang bay) rồi gõ tiếp "k" → lời tìm rỗng bị HUỶ (huỷ đăng ký), lời tìm mới mang "k"', async () => {
      await dung();
      const dangBay = new Subject<PagedList<VaiTro>>();
      vaiTroService.timKiem.mockReturnValueOnce(dangBay);
      await mo();
      const o = oCombobox();

      o.focus();
      o.click();
      await choDen(() => vaiTroService.timKiem.mock.calls.length > 0);
      expect(vaiTroService.timKiem).toHaveBeenLastCalledWith('');
      expect(dangBay.observed, 'lời tìm rỗng đang được chờ').toBe(true);

      go('k');
      await choDen(() => vaiTroService.timKiem.mock.calls.length > 1);

      expect(vaiTroService.timKiem).toHaveBeenLastCalledWith('k');
      expect(dangBay.observed, 'lời tìm cũ bị huỷ đăng ký, không chỉ bỏ kết quả').toBe(false);
    });

    it('panel vừa mở (ô đầu nhận focus) mà chưa gõ → KHÔNG gọi tìm', async () => {
      await dung();
      await mo();
      await choMs(CHO_QUA_DEBOUNCE_MS);

      expect(vaiTroService.timKiem).not.toHaveBeenCalled();
    });

    it('gõ liền k → ke → ket trong một nhịp → chỉ MỘT lần, mang chuỗi cuối (debounce)', async () => {
      await dung();
      await mo();

      go('k');
      go('ke');
      go('ket');
      await choDen(() => vaiTroService.timKiem.mock.calls.length > 0);
      await choMs(CHO_QUA_DEBOUNCE_MS);

      expect(vaiTroService.timKiem).toHaveBeenCalledExactlyOnceWith('ket');
    });

    it('gõ không dấu "ke toan" → chuỗi đi ra nguyên văn (không bỏ dấu, không đổi hoa/thường); gợi ý do máy chủ trả hiện đủ, không bị lọc lại', async () => {
      await dung();
      vaiTroService.timKiem.mockReturnValue(of(trangVaiTro(KE_TOAN, HE_THONG)));
      await mo();

      go('ke toan');
      await choDen(() => vaiTroService.timKiem.mock.calls.length > 0);
      expect(vaiTroService.timKiem).toHaveBeenCalledExactlyOnceWith('ke toan');
      await choDen(() => luaChonGoiY().length === 2);

      expect(luaChonGoiY().map(tenLuaChon)).toStrictEqual(['Kế toán', 'Quản trị hệ thống']);
    });
  });

  describe('chọn từ danh sách gợi ý', () => {
    it('bấm một gợi ý → ô hiện NHÃN của nó; Áp dụng → URL mang KHOÁ, không mang nhãn', async () => {
      await dung();
      await moVaTimRa();

      luaChonGoiY()
        .find((e) => tenLuaChon(e) === 'Nhân sự')!
        .click();
      await choDen(() => oCombobox().value === 'Nhân sự');
      await choDen(() => !biKhoa(nutAp()));
      expect(oCombobox().value).toBe('Nhân sự');
      nutAp().click();
      await onDinh();

      expect(thamSoUrl('roleId')).toBe('r-ns');
      expect(router.url).not.toContain('Nhân');
    });

    it('chọn bằng bàn phím (mũi tên xuống rồi Enter) → chọn mục đang sáng', async () => {
      await dung();
      await moVaTimRa();
      const o = oCombobox();

      o.dispatchEvent(
        new KeyboardEvent('keydown', { code: 'ArrowDown', key: 'ArrowDown', bubbles: true }),
      );
      await choMs(50);
      o.dispatchEvent(new KeyboardEvent('keydown', { code: 'Enter', key: 'Enter', bubbles: true }));
      await choDen(() => !biKhoa(nutAp()));
      nutAp().click();
      await onDinh();

      expect(thamSoUrl('roleId')).toBe('r-kt');
    });

    it('chưa chọn gì: "Áp dụng" vẫn bật (Filter theo NXT, luôn bật) nhưng chữ gõ dở KHÔNG tính là điều kiện — áp không đưa roleId lên URL', async () => {
      await dung();
      await moVaTimRa();

      expect(biKhoa(nutAp())).toBe(false);
      nutAp().click();
      await onDinh();
      expect(thamSoUrl('roleId')).toBeNull();
    });

    it('đang lọc một vai trò, xoá hết chữ trong ô rồi rời ô → điều kiện vai trò về trống (Áp dụng mở, URL gỡ roleId)', async () => {
      await dung('/?roleId=r-kt');
      await mo();
      expect(oCombobox().value).toBe('Kế toán');

      const o = oCombobox();
      o.focus();
      o.value = '';
      o.dispatchEvent(new Event('input', { bubbles: true }));
      // Trình duyệt thật bắn `change` rồi `blur` khi người dùng sửa xong và rời ô — phát lại đúng hai sự kiện đó.
      o.dispatchEvent(new Event('change', { bubbles: true }));
      o.dispatchEvent(new Event('blur'));
      await choDen(() => !biKhoa(nutAp()));
      nutAp().click();
      await onDinh();

      expect(thamSoUrl('roleId')).toBeNull();
    });
  });

  describe('khe lỗi của lần tìm + "Thử lại"', () => {
    it('lỗi tìm → câu lỗi (role=alert) và nút "Thử lại" hiện cạnh ô; bấm "Thử lại" gọi lại với CHUỖI GÕ GẦN NHẤT; panel không đóng', async () => {
      await dung();
      vaiTroService.timKiem.mockReturnValue(throwError(() => new Error('mất mạng')));
      await mo();
      go('thu');
      await choDen(() => vaiTroService.timKiem.mock.calls.length > 0);
      await choDen(() => nutTheoTen('chung.thuLai') !== undefined);
      expect(
        document.querySelector(`.core-filter__panel [role="alert"]`),
        'câu lỗi có role=alert',
      ).not.toBeNull();
      vaiTroService.timKiem.mockClear();

      nutTheoTen('chung.thuLai')!.click();

      expect(vaiTroService.timKiem).toHaveBeenCalledExactlyOnceWith('thu');
      expect(panel(), 'panel không đóng').not.toBeNull();
    });

    it('hết lỗi (lần tìm sau thành công) → câu lỗi và nút "Thử lại" biến mất; chỉ trường vai trò bị ảnh hưởng', async () => {
      await dung();
      vaiTroService.timKiem.mockReturnValueOnce(throwError(() => new Error('mất mạng')));
      await mo();
      go('thu');
      await choDen(() => nutTheoTen('chung.thuLai') !== undefined);
      expect(oTrangThai(), 'ô trạng thái vẫn dùng được khi ô vai trò lỗi').not.toBeNull();

      nutTheoTen('chung.thuLai')!.click();
      await choDen(() => nutTheoTen('chung.thuLai') === undefined);

      expect(nutTheoTen('chung.thuLai')).toBeUndefined();
      expect(document.querySelector(`.core-filter__panel [role="alert"]`)).toBeNull();
    });
  });

  describe('ô select Trạng thái — giá trị có sẵn không bị mất lúc dựng', () => {
    it('đang lọc "locked" từ TRƯỚC khi mở lần đầu → vừa mở ô select đã hiện "Đã khoá"', async () => {
      await dung('/?status=locked');

      await mo();

      expect(oTrangThai().value).toBe('locked');
      expect(oTrangThai().selectedOptions[0]?.textContent?.trim()).toBe(
        'nguoiDung.trangThai.daKhoa',
      );
    });

    it('chưa lọc gì → ô select hiện mục rỗng "Tất cả"', async () => {
      await dung();

      await mo();

      expect(oTrangThai().value).toBe('');
      expect(oTrangThai().selectedOptions[0]?.textContent?.trim()).toBe(
        'nguoiDung.trangThai.tatCa',
      );
    });

    it('chọn mục khác rồi Áp dụng → URL mang giá trị của mục; mở lại thì ô hiện đúng mục đã áp', async () => {
      await dung();
      await mo();

      oTrangThai().value = 'active';
      oTrangThai().dispatchEvent(new Event('change'));
      await onDinh();
      nutAp().click();
      await onDinh();
      expect(thamSoUrl('status')).toBe('active');

      await choDen(() => panel() === null);
      await mo();

      expect(oTrangThai().value).toBe('active');
    });
  });

  describe('nháp theo URL', () => {
    it('URL mang vai trò mà CHƯA tra xong tên → ô TRỐNG, không hiện id thô; tra xong thì hiện tên', async () => {
      await dung('/');
      const dangTra = new Subject<VaiTro>();
      vaiTroService.chiTiet.mockReturnValue(dangTra);
      await router.navigateByUrl('/?roleId=r-kt');
      await onDinh();

      await mo();
      expect(oCombobox().value).toBe('');

      dangTra.next(KE_TOAN);
      await choDen(() => oCombobox().value === 'Kế toán');
      expect(oCombobox().value).toBe('Kế toán');
    });

    it('URL đổi khi panel đang mở → các ô về đúng điều kiện mới, phần đang chọn dở bị bỏ', async () => {
      await dung('/?status=locked');
      await mo();
      oTrangThai().value = '';
      oTrangThai().dispatchEvent(new Event('change'));
      await onDinh();

      await router.navigateByUrl('/?status=active');
      await onDinh();

      expect(oTrangThai().value).toBe('active');
    });
  });

  describe('"Xoá hết" và số lần ghi URL', () => {
    it('Xoá hết: gỡ điều kiện của panel NGAY, panel GIỮ MỞ, focus về trường đầu, nút KHÔNG tự khoá (theo NXT); từ khoá ô tìm giữ nguyên', async () => {
      await dung('/?searchText=an&status=locked');
      await mo();

      nutTheoTen('chung.loc.xoaHet')!.click();
      await onDinh();

      expect(thamSoUrl('status')).toBeNull();
      expect(thamSoUrl('searchText')).toBe('an');
      expect(panel(), 'panel giữ mở').not.toBeNull();
      expect(document.activeElement).toBe(oCombobox());
      expect(biKhoa(nutTheoTen('chung.loc.xoaHet')!)).toBe(false);
    });

    it('Áp dụng, Xoá hết, gỡ chip: mỗi việc MỘT lần ghi URL (luật 12 của §2.8)', async () => {
      await dung('/?status=locked');
      const dieuHuong = vi.spyOn(router, 'navigate');
      await mo();

      oTrangThai().value = 'active';
      oTrangThai().dispatchEvent(new Event('change'));
      await onDinh();
      nutAp().click();
      await onDinh();
      expect(dieuHuong).toHaveBeenCalledTimes(1);

      dieuHuong.mockClear();
      await mo();
      nutTheoTen('chung.loc.xoaHet')!.click();
      await onDinh();
      expect(dieuHuong).toHaveBeenCalledTimes(1);

      dieuHuong.mockClear();
      await router.navigateByUrl('/?status=active');
      await onDinh();
      dieuHuong.mockClear();
      const chip = (fixture.nativeElement as HTMLElement).querySelector<HTMLButtonElement>(
        'core-filter-chips button.core-filter-chip',
      )!;
      chip.click();
      await onDinh();
      expect(dieuHuong).toHaveBeenCalledTimes(1);
      expect(thamSoUrl('status')).toBeNull();
    });
  });
});
