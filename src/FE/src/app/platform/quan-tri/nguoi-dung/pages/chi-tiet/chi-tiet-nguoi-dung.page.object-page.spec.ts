import { provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import {
  TranslateLoader,
  TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, of, throwError } from 'rxjs';

import { AuthService } from '../../../../../core/auth/auth.service';
import { ApiFailureError } from '../../../../../core/http/api-result.model';
import { VaiTroService } from '../../../vai-tro/services/vai-tro.service';
import { NguoiDung } from '../../models/nguoi-dung.model';
import { NguoiDungService } from '../../services/nguoi-dung.service';
import { ChiTietNguoiDungPage } from './chi-tiet-nguoi-dung.page';

class FakeTranslateLoader extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({});
  }
}

const NGUOI_DUNG: NguoiDung = {
  id: 'u1',
  userName: 'an.nguyen',
  email: null,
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

const TAT_CA_QUYEN = [
  'core.user.update',
  'core.user.lock',
  'core.user.reset-password',
  'core.user.assign-role',
  'core.role.read',
] as const;

function loiApi(code: string, status: number): ApiFailureError {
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

/**
 * Design/Screens/10-nguoi-dung.md §Chi tiết: Object Page hai phần (thanh neo, Descriptions, Tag vai trò, Alert
 * buộc đổi mật khẩu), hành động trang (Sửa, menu ⋯), đường dẫn, các trạng thái thay thân trang (404, 403).
 */
describe('ChiTietNguoiDungPage — Object Page, hành động trang và trạng thái thay thân', () => {
  let fixture: ComponentFixture<ChiTietNguoiDungPage>;
  let el: HTMLElement;

  async function dung(
    phanHoi: Observable<NguoiDung>,
    quyen: readonly string[] = TAT_CA_QUYEN,
    tuId = 'nguoi-khac',
  ): Promise<void> {
    const service = { chiTiet: vi.fn<NguoiDungService['chiTiet']>() };
    service.chiTiet.mockReturnValue(phanHoi);
    await TestBed.configureTestingModule({
      imports: [ChiTietNguoiDungPage],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        { provide: NguoiDungService, useValue: service },
        {
          provide: AuthService,
          useValue: {
            nguoiDung: signal({ id: tuId }),
            coQuyen: (ma: string) => ['core.user.read', ...quyen].includes(ma),
          },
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
    fixture.detectChanges();
    await fixture.whenStable();
    TestBed.tick();
    fixture.detectChanges();
  }

  afterEach(() => {
    fixture?.destroy();
    el?.remove();
  });

  const dauTrang = (): HTMLElement => el.querySelector('core-page-header')!;
  const phan = (id: string): HTMLElement => el.querySelector<HTMLElement>(`section#${id}`)!;
  const nutMenu = (): HTMLButtonElement | null =>
    dauTrang().querySelector<HTMLButtonElement>('button[aria-haspopup="menu"]');

  async function mucMenu(): Promise<string[]> {
    nutMenu()!.click();
    for (let i = 0; i < 100 && !document.querySelector('[role="menu"]'); i++) {
      await new Promise((xong) => setTimeout(xong, 20));
      fixture.detectChanges();
    }
    return Array.from(document.querySelectorAll('[role="menu"] [role="menuitem"]')).map(
      (m) => m.textContent?.trim() ?? '',
    );
  }

  describe('Object Page', () => {
    it('hai phần theo thứ tự: Thông tin tài khoản rồi Vai trò, thanh neo có hai nút và không phải tablist', async () => {
      await dung(of(NGUOI_DUNG));

      const phanTu = Array.from(el.querySelectorAll('section.core-object-page-section'));
      expect(phanTu.map((p) => p.id)).toStrictEqual(['thong-tin', 'vai-tro']);
      expect(phanTu.map((p) => p.querySelector('h2')?.textContent?.trim())).toStrictEqual([
        'nguoiDung.chiTietTrang.theThongTin',
        'nguoiDung.chiTietTrang.theVaiTro',
      ]);
      const neo = Array.from(el.querySelectorAll('nav .core-object-page-nav__item'));
      expect(neo.map((n) => n.textContent?.trim())).toStrictEqual([
        'nguoiDung.chiTietTrang.theThongTin',
        'nguoiDung.chiTietTrang.theVaiTro',
      ]);
      expect(el.querySelector('[role="tablist"]')).toBeNull();
    });

    it('Descriptions: nhãn theo thứ tự spec, email rỗng và ngày tạo rỗng là "—", cờ buộc đổi là Có/Không, không có dòng Khoá', async () => {
      await dung(of(NGUOI_DUNG));

      const mucs = Array.from(phan('thong-tin').querySelectorAll('dl > div'));
      expect(mucs.map((m) => m.querySelector('dt')?.textContent?.trim())).toStrictEqual([
        'nguoiDung.cot.tenDangNhap',
        'nguoiDung.cot.email',
        'nguoiDung.cot.hoTen',
        'nguoiDung.cot.trangThai',
        'nguoiDung.chiTietTrang.buocDoiMatKhau',
        'nguoiDung.cot.ngayTao',
      ]);
      const giaTri = mucs.map((m) => m.querySelector('dd')?.textContent?.trim());
      expect(giaTri[0]).toBe('an.nguyen');
      expect(giaTri[1]).toBe('—');
      expect(giaTri[2]).toBe('Nguyễn An');
      expect(giaTri[3]).toBe('nguoiDung.trangThai.hoatDong');
      expect(giaTri[4]).toBe('chung.khong');
      expect(giaTri[5]).toBe('—');
    });

    it('tài khoản bị quản trị khoá: Tag đỏ ở tiêu đề và ở dòng Trạng thái, dòng Khoá nói "Quản trị khoá"', async () => {
      await dung(of({ ...NGUOI_DUNG, isLocked: true, lockedByAdmin: true }));

      // ĐỔI THEO SPEC MỚI (Tag.md, Q4): "Đã khoá" là Warning — hợp lệ, cần chú ý, mở khoá được.
      expect(dauTrang().querySelector('core-tag[data-tone="warning"]')?.textContent?.trim()).toBe(
        'nguoiDung.trangThai.daKhoa',
      );
      // Screens/10 sơ đồ chi tiết: Tag ở đầu trang là ObjectStatus `inverted` (nền đặc); Tag ở dòng Trạng thái thì không.
      expect(
        dauTrang().querySelector('core-tag[data-tone="warning"]')!.hasAttribute('data-inverted'),
      ).toBe(true);
      expect(phan('thong-tin').querySelector('core-tag[data-tone="warning"]')).not.toBeNull();
      expect(
        phan('thong-tin')
          .querySelector('core-tag[data-tone="warning"]')!
          .hasAttribute('data-inverted'),
      ).toBe(false);
      const khoa = Array.from(phan('thong-tin').querySelectorAll('dl > div')).find(
        (m) => m.querySelector('dt')?.textContent?.trim() === 'nguoiDung.chiTietTrang.khoa',
      );
      expect(khoa?.querySelector('dd')?.textContent?.trim()).toBe('nguoiDung.khoa.boiQuanTri');
    });

    it('tài khoản tự khoá tới một thời điểm: dòng Khoá dùng câu "tự khoá tới"', async () => {
      await dung(
        of({
          ...NGUOI_DUNG,
          isLocked: true,
          lockedByAdmin: false,
          lockoutEnd: new Date(2026, 10, 10, 14, 5),
        }),
      );

      const khoa = Array.from(phan('thong-tin').querySelectorAll('dl > div')).find(
        (m) => m.querySelector('dt')?.textContent?.trim() === 'nguoiDung.chiTietTrang.khoa',
      );
      expect(khoa?.querySelector('dd')?.textContent?.trim()).toBe('nguoiDung.khoa.tuDong');
    });

    it('buộc đổi mật khẩu: Alert warning ở trên Object Page; không buộc thì không có Alert', async () => {
      await dung(of({ ...NGUOI_DUNG, mustChangePassword: true }));

      const canhBao = el.querySelector('core-alert[data-tone="warning"]')!;
      expect(canhBao.textContent).toContain('nguoiDung.chiTietTrang.bannerDoiMatKhau');
      expect(canhBao.closest('core-object-page')).toBeNull();
      expect(
        canhBao.compareDocumentPosition(el.querySelector('core-object-page')!) &
          Node.DOCUMENT_POSITION_FOLLOWING,
      ).toBeTruthy();
    });

    it('không buộc đổi mật khẩu → không có Alert cấp đối tượng', async () => {
      await dung(of(NGUOI_DUNG));

      expect(el.querySelector('core-alert')).toBeNull();
    });
  });

  describe('phần Vai trò', () => {
    it('mỗi vai trò một Tag neutral; vai trò hệ thống kèm Tag "Vai trò hệ thống"', async () => {
      await dung(
        of({
          ...NGUOI_DUNG,
          roles: [
            { id: 'a', name: 'Kế toán', isSystem: false },
            { id: 'b', name: 'Quản trị', isSystem: true },
          ],
        }),
      );

      const tag = Array.from(phan('vai-tro').querySelectorAll('core-tag'));
      expect(tag.map((t) => t.textContent?.trim())).toStrictEqual([
        'Kế toán',
        'Quản trị',
        'vaiTro.loai.heThong',
      ]);
      // Tông `none` (ObjectStatus None) thay `neutral` — định danh không mang màu ngữ nghĩa (Tag.md).
      expect(tag.every((t) => t.getAttribute('data-tone') === 'none')).toBe(true);
    });

    it('chưa có vai trò → EmptyState first-use, không nút nào trong thân hay đầu phần (vai trò sửa trong hộp Sửa)', async () => {
      await dung(of(NGUOI_DUNG));

      const rong = phan('vai-tro').querySelector('core-empty-state')!;
      expect(rong.getAttribute('data-variant')).toBe('first-use');
      expect(rong.textContent).toContain('nguoiDung.vaiTro.chuaCo');
      expect(rong.querySelector('button, a')).toBeNull();
      expect(phan('vai-tro').querySelector('button')).toBeNull();
    });

    it('đủ quyền gán vai trò cũng KHÔNG có nút "Gán vai trò" ở phần này — hộp Gán đã bỏ (ADR-0159 quyết định 12)', async () => {
      await dung(of(NGUOI_DUNG), TAT_CA_QUYEN);

      expect(phan('vai-tro').querySelector('button')).toBeNull();
    });

    it('tài khoản mang cờ quản trị đơn vị → một dòng "Toàn quyền" thay danh sách vai trò', async () => {
      await dung(of({ ...NGUOI_DUNG, hasPermissionBypass: true }));

      expect(phan('vai-tro').textContent).toContain('nguoiDung.vaiTro.toanQuyen');
      expect(phan('vai-tro').querySelector('core-tag, core-empty-state')).toBeNull();
    });
  });

  describe('hành động trang', () => {
    it('đủ quyền, xem người khác: một nút primary "Sửa" và nút ⋯ mở menu Đặt lại mật khẩu, Khoá tài khoản', async () => {
      await dung(of(NGUOI_DUNG));

      const chinh = dauTrang().querySelectorAll('button[data-variant="primary"]');
      expect(chinh.length).toBe(1);
      expect(chinh[0].textContent?.trim()).toBe('nguoiDung.hanhDong.sua');
      expect(dauTrang().querySelectorAll('button[coreButton]').length).toBe(1);
      expect(await mucMenu()).toStrictEqual([
        'nguoiDung.hanhDong.datLaiMatKhau',
        'nguoiDung.hanhDong.khoa',
        'nguoiDung.hanhDong.buocDangXuat',
      ]);
    });

    it('nút ⋯ là ghost và đứng TRƯỚC nút primary "Sửa" trong nhóm hành động (mẫu vị trí hành động của NXT)', async () => {
      await dung(of(NGUOI_DUNG));

      const nhom = dauTrang().querySelector('[corePageActions]')!;
      const nut = Array.from(nhom.querySelectorAll('button'));
      expect(nut.map((n) => n.getAttribute('data-variant'))).toStrictEqual(['ghost', 'primary']);
      expect(nut[0]).toBe(nutMenu());
    });

    it('tài khoản đang bị khoá: menu có "Mở khoá" thay "Khoá tài khoản"', async () => {
      await dung(of({ ...NGUOI_DUNG, isLocked: true }));

      expect(await mucMenu()).toStrictEqual([
        'nguoiDung.hanhDong.datLaiMatKhau',
        'nguoiDung.hanhDong.moKhoa',
        'nguoiDung.hanhDong.buocDangXuat',
      ]);
    });

    it('xem chính mình: không Đặt lại mật khẩu, Khoá, Buộc đăng xuất → không có nút ⋯ dù đủ quyền', async () => {
      await dung(of(NGUOI_DUNG), TAT_CA_QUYEN, 'u1');

      expect(nutMenu()).toBeNull();
      expect(dauTrang().querySelector('button[data-variant="primary"]')).not.toBeNull();
    });

    it('chỉ core.user.lock → không nút Sửa; menu chỉ có mục Khoá và Buộc đăng xuất', async () => {
      await dung(of(NGUOI_DUNG), ['core.user.lock']);

      expect(dauTrang().querySelector('button[coreButton]')).toBeNull();
      expect(await mucMenu()).toStrictEqual([
        'nguoiDung.hanhDong.khoa',
        'nguoiDung.hanhDong.buocDangXuat',
      ]);
    });

    it('không khoá ghi nào → không Sửa, không ⋯', async () => {
      await dung(of(NGUOI_DUNG), []);

      expect(dauTrang().querySelector('button')).toBeNull();
    });

    it('nút ⋯ có aria-label nêu tên đăng nhập và icon trang trí', async () => {
      await dung(of(NGUOI_DUNG));

      expect(nutMenu()!.getAttribute('aria-label')).toBe('nguoiDung.menu.moMenu');
      expect(nutMenu()!.querySelector('core-icon[data-icon="overflow"]')).not.toBeNull();
    });
  });

  describe('đường dẫn và tiêu đề', () => {
    it('đường dẫn "Người dùng" (liên kết) › họ tên (trang hiện tại); tiêu đề h1 là họ tên', async () => {
      await dung(of(NGUOI_DUNG));

      const cap = Array.from(dauTrang().querySelectorAll('nav li'));
      expect(cap.length).toBe(2);
      expect(cap[0].querySelector('a')?.textContent?.trim()).toBe('nguoiDung.tieuDe');
      expect(cap[1].querySelector('[aria-current="page"]')?.textContent?.trim()).toBe('Nguyễn An');
      expect(dauTrang().querySelector('h1')?.textContent?.trim()).toBe('Nguyễn An');
    });

    it('focus lúc mở trang rơi vào tiêu đề', async () => {
      await dung(of(NGUOI_DUNG));

      expect(document.activeElement).toBe(dauTrang().querySelector('h1'));
    });
  });

  describe('trạng thái thay thân trang', () => {
    it('403 CORE.AUTH.FORBIDDEN → EmptyState no-permission, không nút, không Object Page, không nhóm hành động', async () => {
      await dung(throwError(() => loiApi('CORE.AUTH.FORBIDDEN', 403)));

      const khoi = el.querySelector('core-empty-state')!;
      expect(khoi.getAttribute('data-variant')).toBe('no-permission');
      expect(khoi.textContent).toContain('nguoiDung.chiTietTrang.khongCoQuyen');
      expect(khoi.textContent).toContain('nguoiDung.chiTietTrang.khongCoQuyenMoTa');
      expect(khoi.querySelector('button, a')).toBeNull();
      expect(el.querySelector('core-object-page')).toBeNull();
      expect(el.querySelector('core-alert')).toBeNull();
      expect(dauTrang().querySelector('button[coreButton], button[aria-haspopup]')).toBeNull();
      expect(dauTrang().querySelector('a[aria-label]')).not.toBeNull();
    });

    it('404 CORE.USER.NOT_FOUND → record-not-found với liên kết về danh sách; tiêu đề là tiêu đề tab; không Object Page', async () => {
      await dung(throwError(() => loiApi('CORE.USER.NOT_FOUND', 404)));

      const khoi = el.querySelector('core-empty-state')!;
      expect(khoi.getAttribute('data-variant')).toBe('record-not-found');
      expect(khoi.querySelector('a')?.textContent?.trim()).toBe(
        'nguoiDung.chiTietTrang.veDanhSach',
      );
      expect(el.querySelector('core-object-page')).toBeNull();
      expect(dauTrang().querySelector('h1')?.textContent?.trim()).toBe('nguoiDung.chiTiet');
      expect(dauTrang().querySelector('nav')).toBeNull();
    });
  });
});
