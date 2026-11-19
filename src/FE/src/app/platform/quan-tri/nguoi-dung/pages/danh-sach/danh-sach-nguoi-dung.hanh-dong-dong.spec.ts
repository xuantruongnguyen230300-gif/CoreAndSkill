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

class FakeTranslateLoader extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({});
  }
}

const DONG_BINH_THUONG: NguoiDung = {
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
const DONG_BI_KHOA: NguoiDung = {
  ...DONG_BINH_THUONG,
  id: 'u2',
  userName: 'bi.khoa',
  isLocked: true,
  version: 'v-9',
};

function trang(...dong: NguoiDung[]): PagedList<NguoiDung> {
  return { items: dong, page: 1, pageSize: 20, totalCount: dong.length };
}

/** Bề mặt protected của component cột hành động mà spec cần chạm. */
interface HanhDongTest {
  mucMenu(nd: NguoiDung): { key: string }[];
  onChonMenu(khoa: string, nd: NguoiDung): void;
  hop: { hopDangMo(): string | null; hienThiXacNhanKhoa(): boolean };
}

/**
 * Design/Screens/10-nguoi-dung.md §"Sơ đồ bố cục" và §"Hành động dòng": khối danh sách liền là MỘT `core-data-grid` —
 * Toolbar (ô tìm, Bộ lọc, chế độ xem, Xuất, Cài đặt bảng, nút chính) ở đầu khung; cột chọn và hàng loạt ở
 * `danh-sach-nguoi-dung.hang-loat.spec.ts` —, cột hành động ghim
 * phải theo từng khoá quyền: nút Sửa (icon) và nút ⋯ như nhau ở mọi bề rộng.
 */
describe('DanhSachNguoiDungPage — khối liền và cột hành động dòng', () => {
  let service: Mocked<Pick<NguoiDungService, 'danhSach' | 'tao' | 'moKhoa'>>;
  let fixture: ComponentFixture<DanhSachNguoiDungPage>;
  let el: HTMLElement;
  /** Phiên của người xem là tài khoản vận hành đang làm việc trong đơn vị (`workingTenant`) — đặt TRƯỚC `dung(…)`; hết ca về `false`. */
  let dangLamViecTrongDonVi = false;

  async function dung(
    quyen: readonly string[],
    tuId = 'nguoi-khac',
    ...dong: NguoiDung[]
  ): Promise<void> {
    await dungTai('/', quyen, tuId, ...dong);
  }

  async function dungTai(
    url: string,
    quyen: readonly string[],
    tuId = 'nguoi-khac',
    ...dong: NguoiDung[]
  ): Promise<void> {
    service = {
      danhSach: vi.fn<NguoiDungService['danhSach']>(),
      tao: vi.fn<NguoiDungService['tao']>(),
      moKhoa: vi.fn<NguoiDungService['moKhoa']>(),
    };
    service.danhSach.mockReturnValue(of(trang(...(dong.length ? dong : [DONG_BINH_THUONG]))));
    service.moKhoa.mockReturnValue(of(undefined));
    await TestBed.configureTestingModule({
      imports: [DanhSachNguoiDungPage],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        LIST_VIEWS_GIA,
        { provide: NguoiDungService, useValue: service },
        {
          provide: AuthService,
          useValue: {
            nguoiDung: signal({
              id: tuId,
              tenantName: 'Cty A',
              workingTenant: dangLamViecTrongDonVi,
            }),
            coQuyen: (ma: string) => quyen.includes(ma),
          },
        },
        {
          provide: VaiTroService,
          useValue: {
            timKiem: vi.fn<VaiTroService['timKiem']>(),
            demVaiTro: vi.fn<VaiTroService['demVaiTro']>().mockReturnValue(of(1)),
            chiTiet: vi.fn<VaiTroService['chiTiet']>(),
          },
        },
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(FakeTranslateLoader),
        }),
      ],
    }).compileComponents();
    await TestBed.inject(Router).navigateByUrl(url);
    fixture = TestBed.createComponent(DanhSachNguoiDungPage);
    el = fixture.nativeElement as HTMLElement;
    document.body.appendChild(el);
    await ve();
  }

  /** Lần tải đầu chờ chế độ xem mặc định áp xong (luật 12) nên cần thêm một nhịp so với trước. */
  async function ve(): Promise<void> {
    for (let i = 0; i < 2; i++) {
      await new Promise((xong) => setTimeout(xong));
      fixture.detectChanges();
      await fixture.whenStable();
      TestBed.tick();
      fixture.detectChanges();
    }
  }

  afterEach(() => {
    el.remove();
    dangLamViecTrongDonVi = false;
  });

  const hanhDong = (): HanhDongTest =>
    fixture.debugElement.query(By.directive(HanhDongDongNguoiDungComponent))
      .componentInstance as HanhDongTest;
  const nutTrongDong = (i = 0): HTMLButtonElement[] => {
    const hang = el.querySelectorAll<HTMLElement>('tbody tr[data-row]')[i];
    return Array.from(hang.querySelectorAll<HTMLButtonElement>('td.o-hanh-dong button'));
  };

  describe('khối danh sách liền một viền', () => {
    beforeEach(() =>
      dung([
        'core.user.read',
        'core.user.create',
        'core.user.assign-role',
        'core.role.read',
        'core.user.update',
      ]),
    );

    it('PageHeader chỉ còn tiêu đề và mô tả — không nút nào', () => {
      const dau = el.querySelector('core-page-header')!;
      expect(dau.querySelector('h1')).not.toBeNull();
      expect(dau.querySelectorAll('button, a').length).toBe(0);
    });

    it('một khung lưới duy nhất: ô tìm, Bộ lọc, chế độ xem nằm trong Toolbar của lưới; ô tìm của cả màn chỉ có MỘT', () => {
      expect(el.querySelectorAll('core-data-grid')).toHaveLength(1);
      const thanh = el.querySelector('core-data-grid > core-toolbar')!;
      expect(thanh.getAttribute('data-placement')).toBe('attached');
      expect(thanh.querySelectorAll('core-search')).toHaveLength(1);
      expect(el.querySelectorAll('core-search')).toHaveLength(1);
      expect(thanh.querySelector('core-filter')).not.toBeNull();
      expect(thanh.querySelector('core-view-manager')).not.toBeNull();
    });

    it('ô tìm: tên truy cập và placeholder cùng một khoá nguoiDung.timKiem.nhan (search.labelKey vắng)', () => {
      const o = el.querySelector<HTMLInputElement>('core-data-grid [role="search"] input')!;
      expect(o.getAttribute('placeholder')).toBe('nguoiDung.timKiem.nhan');
      expect(o.labels?.[0]?.textContent?.trim() || o.getAttribute('aria-label')).toBe(
        'nguoiDung.timKiem.nhan',
      );
    });

    it('nút chính "Thêm …" trong Toolbar (đủ ba khoá: tạo, gán vai trò, xem vai trò), giữ nhãn đầy đủ, icon add; bấm mở hộp tạo', async () => {
      const nut = el.querySelector<HTMLButtonElement>('core-toolbar button[data-action="them"]')!;
      expect(nut.getAttribute('data-variant')).toBe('primary');
      expect(nut.textContent).toContain('nguoiDung.hanhDong.them');
      expect(nut.querySelector('core-icon[data-icon="add"]')).not.toBeNull();
      nut.click();
      await ve();
      expect(document.getElementById('nd-tao-ten')).not.toBeNull();
    });

    it('không Nhập; thiếu khoá hàng loạt và core.user.export thì không nút hàng loạt, lưới không cột chọn', () => {
      expect(el.querySelector('core-toolbar [data-role="import"]')).toBeNull();
      expect(el.querySelector('core-toolbar [data-role="bulk"]')).toBeNull();
      expect(el.querySelector('core-data-grid thead th.o-chon')).toBeNull();
      expect(el.querySelector('core-data-grid')?.hasAttribute('data-chon')).toBe(false);
    });

    it('không ô lọc nào nằm thẳng trong Toolbar; nút lọc mở panel (aria-haspopup="dialog")', () => {
      const thanh = el.querySelector('core-data-grid > core-toolbar')!;
      expect(thanh.querySelector('core-form-field, core-combobox, select')).toBeNull();
      const nutLoc = thanh.querySelector('core-filter .core-filter__trigger')!;
      expect(nutLoc.getAttribute('aria-haspopup')).toBe('dialog');
      expect(nutLoc.getAttribute('aria-expanded')).toBe('false');
      // `aria-controls` chỉ đặt khi panel đang mở (Filter.md *Accessibility*, dòng Nút).
      expect(nutLoc.getAttribute('aria-controls')).toBeNull();
    });
  });

  // ADR-0159 quyết định 12: vai trò bắt buộc lúc tạo, và ô "Vai trò" tìm qua GET /roles — thiếu một trong ba khoá thì ẩn nút.
  for (const [thieu, quyen] of [
    ['mọi khoá ghi', ['core.user.read']],
    ['core.user.assign-role', ['core.user.read', 'core.user.create', 'core.role.read']],
    ['core.user.create', ['core.user.read', 'core.user.assign-role', 'core.role.read']],
    ['core.role.read', ['core.user.read', 'core.user.create', 'core.user.assign-role']],
  ] as const) {
    it(`thiếu ${thieu} → không nút "Thêm" trong Toolbar (ẩn, không vẽ nút mờ)`, async () => {
      await dung([...quyen]);
      expect(el.querySelector('core-toolbar button[data-action="them"]')).toBeNull();
      expect(el.querySelector('core-toolbar button[data-role="primary"]')).toBeNull();
    });
  }

  describe('cột hành động theo quyền', () => {
    it('không khoá nào của bảng "Hành động dòng" → không cột, kể cả th', async () => {
      await dung(['core.user.read']);
      expect(el.querySelectorAll('th.o-hanh-dong, td.o-hanh-dong').length).toBe(0);
      expect(el.querySelector('core-data-grid')?.hasAttribute('data-actions')).toBe(false);
    });

    it('chỉ core.user.update → nút Sửa (icon edit) có aria-label nêu bản ghi; không nút ⋯', async () => {
      await dung(['core.user.update']);
      const nut = nutTrongDong();
      expect(nut.length).toBe(1);
      expect(nut[0].querySelector('core-icon[data-icon="edit"]')).not.toBeNull();
      expect(nut[0].getAttribute('aria-label')).toBe('nguoiDung.hanhDong.suaDong');
      // Tên ẩn của cột hành động do `DataGrid` đặt (Screens/10 §Câu chữ, `chung.luoi.thaoTac`).
      expect(el.querySelector('thead th.o-hanh-dong .core-visually-hidden')?.textContent).toContain(
        'chung.luoi.thaoTac',
      );
    });

    it('chỉ core.user.lock → không Sửa; nút ⋯ aria-haspopup="menu" + aria-expanded', async () => {
      await dung(['core.user.lock']);
      const nut = nutTrongDong();
      expect(nut.length).toBe(1);
      expect(nut[0].querySelector('core-icon[data-icon="overflow"]')).not.toBeNull();
      expect(nut[0].getAttribute('aria-haspopup')).toBe('menu');
      expect(nut[0].getAttribute('aria-expanded')).toBe('false');
    });

    it('đủ quyền: hai nút nhìn thấy (Sửa, ⋯); menu có Khoá, Buộc đăng xuất, Đặt lại — KHÔNG còn Gán vai trò (ADR-0159 quyết định 12)', async () => {
      await dung([
        'core.user.update',
        'core.user.lock',
        'core.user.reset-password',
        'core.user.assign-role',
        'core.role.read',
      ]);
      expect(nutTrongDong().length).toBe(2);
      expect(
        hanhDong()
          .mucMenu(DONG_BINH_THUONG)
          .map((m) => m.key),
      ).toStrictEqual(['khoa', 'buoc-dang-xuat', 'dat-lai']);
    });

    it('dòng đang bị khoá → "Mở khoá" thay "Khoá"; Buộc đăng xuất vẫn có (cùng khoá core.user.lock)', async () => {
      await dung(['core.user.lock']);
      expect(
        hanhDong()
          .mucMenu(DONG_BI_KHOA)
          .map((m) => m.key),
      ).toStrictEqual(['mo-khoa', 'buoc-dang-xuat']);
      expect(
        hanhDong()
          .mucMenu(DONG_BINH_THUONG)
          .map((m) => m.key),
      ).toStrictEqual(['khoa', 'buoc-dang-xuat']);
    });

    it('dòng là CHÍNH MÌNH → không Khoá, không Buộc đăng xuất, không Đặt lại mật khẩu, không Xoá', async () => {
      await dung(
        ['core.user.lock', 'core.user.reset-password', 'core.user.delete'],
        DONG_BINH_THUONG.id,
      );
      expect(hanhDong().mucMenu(DONG_BINH_THUONG)).toStrictEqual([]);
    });

    // ADR-0159 quyết định 18 + users.md §2 luật 4–6: đích mang cờ quản trị đơn vị — FE ẩn các thao tác mà luật chặn.
    it('dòng mang cờ quản trị đơn vị (hasPermissionBypass) → ẩn Khoá, Buộc đăng xuất, Đặt lại mật khẩu, Xoá; vẫn có Mở khoá nếu đang bị khoá', async () => {
      await dung(['core.user.lock', 'core.user.reset-password', 'core.user.delete']);
      const quanTri = { ...DONG_BINH_THUONG, hasPermissionBypass: true };
      expect(hanhDong().mucMenu(quanTri)).toStrictEqual([]);
      expect(
        hanhDong()
          .mucMenu({ ...quanTri, isLocked: true })
          .map((m) => m.key),
      ).toStrictEqual(['mo-khoa']);
    });

    // Ngoại lệ tài khoản vận hành (users.md §2 luật 4–6; ADR-0159 quyết định 19): người xem `workingTenant: true` vẫn thao
    // tác được với đích mang cờ quản trị đơn vị.
    describe('đích mang cờ quản trị đơn vị — theo người xem', () => {
      const QUYEN_GHI = ['core.user.lock', 'core.user.reset-password', 'core.user.delete'];
      const DICH_MANG_CO = { ...DONG_BINH_THUONG, hasPermissionBypass: true };

      it('người xem là quản trị thường (workingTenant=false) → không có Khoá, Buộc đăng xuất, Đặt lại mật khẩu, Xoá', async () => {
        dangLamViecTrongDonVi = false;
        await dung(QUYEN_GHI);

        expect(hanhDong().mucMenu(DICH_MANG_CO)).toStrictEqual([]);
      });

      it('người xem workingTenant=true → có ĐỦ Khoá, Buộc đăng xuất, Đặt lại mật khẩu, Xoá', async () => {
        dangLamViecTrongDonVi = true;
        await dung(QUYEN_GHI);

        expect(
          hanhDong()
            .mucMenu(DICH_MANG_CO)
            .map((m) => m.key)
            .sort(),
        ).toStrictEqual(['buoc-dang-xuat', 'dat-lai', 'khoa', 'xoa']);
      });

      it('đích mang cờ và ĐANG KHOÁ, người xem workingTenant=false → chỉ có Mở khoá', async () => {
        dangLamViecTrongDonVi = false;
        await dung(QUYEN_GHI);

        expect(
          hanhDong()
            .mucMenu({ ...DICH_MANG_CO, isLocked: true })
            .map((m) => m.key),
        ).toStrictEqual(['mo-khoa']);
      });

      it('đích mang cờ và ĐANG KHOÁ, người xem workingTenant=true → có Mở khoá, không có Khoá; ba mục còn lại vẫn có', async () => {
        dangLamViecTrongDonVi = true;
        await dung(QUYEN_GHI);

        const khoa = hanhDong()
          .mucMenu({ ...DICH_MANG_CO, isLocked: true })
          .map((m) => m.key);

        expect(khoa).toContain('mo-khoa');
        expect(khoa).not.toContain('khoa');
        expect([...khoa].sort()).toStrictEqual(['buoc-dang-xuat', 'dat-lai', 'mo-khoa', 'xoa']);
      });

      it('người xem workingTenant=true nhưng thiếu quyền → không hiện mục mà quyền đó cấp (ngoại lệ chỉ gỡ vế cờ, không gỡ quyền)', async () => {
        dangLamViecTrongDonVi = true;
        await dung(['core.user.reset-password']);

        expect(
          hanhDong()
            .mucMenu(DICH_MANG_CO)
            .map((m) => m.key),
        ).toStrictEqual(['dat-lai']);
      });

      it('đích KHÔNG mang cờ, người xem workingTenant=true → menu như người xem thường', async () => {
        dangLamViecTrongDonVi = true;
        await dung(QUYEN_GHI);

        expect(
          hanhDong()
            .mucMenu(DONG_BINH_THUONG)
            .map((m) => m.key)
            .sort(),
        ).toStrictEqual(['buoc-dang-xuat', 'dat-lai', 'khoa', 'xoa']);
      });
    });

    it('thiếu core.user.lock → không Khoá, không Buộc đăng xuất', async () => {
      await dung(['core.user.reset-password']);
      expect(
        hanhDong()
          .mucMenu(DONG_BINH_THUONG)
          .map((m) => m.key),
      ).toStrictEqual(['dat-lai']);
    });

    it('menu ⋯ không bao giờ có "Sửa" — Sửa là nút riêng, như nhau ở khung hẹp (749px) lẫn rộng', async () => {
      await dung(['core.user.update', 'core.user.lock']);
      expect(
        hanhDong()
          .mucMenu(DONG_BINH_THUONG)
          .map((m) => m.key),
      ).toStrictEqual(['khoa', 'buoc-dang-xuat']);
      // Khung nhìn của unit test 749px: lưới cuộn ngang, cột hành động ghim phải, vẫn đủ hai nút.
      expect(nutTrongDong().length).toBe(2);
      expect(nutTrongDong()[0].querySelector('core-icon[data-icon="edit"]')).not.toBeNull();
      expect(el.querySelector('tbody td.o-hanh-dong')?.classList).toContain('ghim-cuoi');
    });
  });

  describe('thao tác dùng dòng, không GET chi tiết', () => {
    it('bấm Sửa → mở hộp "Sửa người dùng" của đúng dòng', async () => {
      await dung(['core.user.update']);
      nutTrongDong()[0].click();
      expect(hanhDong().hop.hopDangMo()).toBe('sua');
    });

    it('menu "Khoá tài khoản" → hộp xác nhận khoá; "Mở khoá" gửi ngay với version của dòng rồi tải lại danh sách', async () => {
      await dung(['core.user.lock'], 'nguoi-khac', DONG_BI_KHOA);
      const truoc = service.danhSach.mock.calls.length;
      hanhDong().onChonMenu('mo-khoa', DONG_BI_KHOA);
      await ve();
      expect(service.moKhoa).toHaveBeenCalledExactlyOnceWith('u2', { version: 'v-9' });
      expect(service.danhSach.mock.calls.length).toBe(truoc + 1);

      hanhDong().onChonMenu('khoa', DONG_BINH_THUONG);
      expect(hanhDong().hop.hienThiXacNhanKhoa()).toBe(true);
    });
  });

  describe('tải lại sau thao tác ghi GIỮ trang đang xem (Screens/10 §Hành động dòng)', () => {
    it('đang ở trang 2 cỡ 50, "Mở khoá" xong → tải lại đúng trang 2, cỡ trang giữ', async () => {
      await dungTai('/?page=2&pageSize=50', ['core.user.lock'], 'nguoi-khac', DONG_BI_KHOA);
      service.danhSach.mockReturnValue(
        of({ items: [DONG_BI_KHOA], page: 2, pageSize: 50, totalCount: 51 }),
      );
      const truoc = service.danhSach.mock.calls.length;
      hanhDong().onChonMenu('mo-khoa', DONG_BI_KHOA);
      await ve();
      expect(service.danhSach.mock.calls.length).toBe(truoc + 1);
      expect(service.danhSach.mock.lastCall![0]).toMatchObject({ page: 2, pageSize: 50 });
    });
  });

  describe('focus khi dòng rời danh sách (Screens/10 §Hành động dòng)', () => {
    const vungCuon = (): HTMLElement =>
      el.querySelector<HTMLElement>('core-data-grid [role="region"]')!;

    it('thao tác làm dòng rời danh sách → focus về vùng cuộn của bảng, không rơi về <body>', async () => {
      await dung(['core.user.lock'], 'nguoi-khac', DONG_BI_KHOA);
      service.danhSach.mockReturnValue(of(trang(DONG_BINH_THUONG)));
      nutTrongDong()[0].focus();
      expect(document.activeElement).toBe(nutTrongDong()[0]);

      hanhDong().onChonMenu('mo-khoa', DONG_BI_KHOA);
      await ve();

      expect(el.querySelector('tbody tr[data-row] th[scope="row"]')?.textContent).toContain(
        'an.nguyen',
      );
      expect(document.activeElement).toBe(vungCuon());
    });

    it('dòng vẫn còn sau khi tải lại → không giật focus về vùng cuộn', async () => {
      await dung(['core.user.lock'], 'nguoi-khac', DONG_BI_KHOA);
      nutTrongDong()[0].focus();

      hanhDong().onChonMenu('mo-khoa', DONG_BI_KHOA);
      await ve();

      expect(document.activeElement).not.toBe(vungCuon());
    });

    it('dòng rời nhưng người dùng đã chuyển focus sang ô tìm trong lúc chờ tải → giữ nguyên focus ở ô tìm', async () => {
      await dung(['core.user.lock'], 'nguoi-khac', DONG_BI_KHOA);
      const dangTai = new Subject<PagedList<NguoiDung>>();
      service.danhSach.mockReturnValue(dangTai);
      nutTrongDong()[0].focus();

      hanhDong().onChonMenu('mo-khoa', DONG_BI_KHOA);
      await ve();
      const oTim = el.querySelector<HTMLInputElement>('core-data-grid [role="search"] input')!;
      oTim.focus();
      dangTai.next(trang(DONG_BINH_THUONG));
      dangTai.complete();
      await ve();

      expect(document.activeElement).toBe(oTim);
    });
  });
});
