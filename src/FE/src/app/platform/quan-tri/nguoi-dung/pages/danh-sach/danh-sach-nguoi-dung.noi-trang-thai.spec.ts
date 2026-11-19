import { HttpHeaders, HttpResponse } from '@angular/common/http';
import { type WritableSignal, provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import {
  TranslateLoader,
  TranslateService,
  TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, Subject, TimeoutError, firstValueFrom, from, of, throwError } from 'rxjs';
import type { Mocked } from 'vitest';

import { AuthService } from '../../../../../core/auth/auth.service';
import { ApiFailure, ApiFailureError } from '../../../../../core/http/api-result.model';
import { PagedList } from '../../../../../core/http/paged.model';
import { ListViewsService } from '../../../../../core/list/list-views.service';
import {
  BenHienLoiGhiLai,
  provideBenHienLoiGhiLai,
} from '../../../../../core/hien-loi/ben-hien-loi.testing';
import { ToastService } from '../../../../../core/toast/toast.service';
import type { ToolbarColumnState } from '../../../../../shared/components/toolbar/public-api';
import { CoreScreenExtensions, provideCoreScreenExt } from '../../../../config/core-screen-ext';
import { VaiTroService } from '../../../vai-tro/services/vai-tro.service';
import { NguoiDung } from '../../models/nguoi-dung.model';
import { NguoiDungService } from '../../services/nguoi-dung.service';
import { DanhSachNguoiDungPage } from './danh-sach-nguoi-dung.page';

/**
 * Nối màn danh sách người dùng với `core-data-grid` và các thành phần của nó (Design/Screens/10-nguoi-dung.md, ADR-0152):
 * chế độ xem đã lưu (`ViewSet` nối `ListStateStore` bằng `listViewTargets`, cột qua `columnLayoutSource`, cỡ trang đi
 * cùng chế độ xem — luật 12 của §2.8), Cài đặt bảng của `Toolbar`, mục Xuất (`columns` theo users.md §12), khối lỗi
 * `no-permission`, focus lúc mở trang và bố cục lấp chiều cao. Nạp ĐÚNG `public/i18n/vi.json` — khoá thiếu thì ca đỏ.
 */

class ViJsonThatLoader extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return from(fetch('/i18n/vi.json').then((r) => r.json() as Promise<TranslationObject>));
  }
}

function nguoiDung(id: string, ten: string): NguoiDung {
  return {
    id,
    userName: ten,
    email: `${ten}@b.vn`,
    fullName: `Họ ${ten}`,
    roles: [],
    isLocked: false,
    lockoutEnd: null,
    lockedByAdmin: false,
    mustChangePassword: false,
    hasPermissionBypass: false,
    createdAt: null,
    version: 'v-1',
  };
}

const TRANG: PagedList<NguoiDung> = {
  items: [nguoiDung('u1', 'an'), nguoiDung('u2', 'binh')],
  page: 1,
  pageSize: 20,
  totalCount: 2,
};

const SAU_COT = ['userName', 'fullName', 'email', 'vaiTro', 'trangThai', 'createdAt'];

/** Tài liệu của một chế độ xem lưu: "Đã khoá" — đang khoá, Họ tên giảm dần, 50 dòng, ẩn cột Email. */
const TAI_LIEU_MAC_DINH = {
  views: [
    {
      id: 'v-khoa',
      name: 'Đã khoá',
      state: {
        query: '',
        filters: { status: 'locked', roleId: 'r-kt' },
        sort: { active: 'fullName', direction: 'desc' },
        pageSize: 50,
        columns: { order: SAU_COT, hidden: ['email'] },
      },
    },
  ],
  defaultId: 'v-khoa',
};

function loiApi(code: string, status: number): ApiFailureError {
  const body: ApiFailure = {
    success: false,
    data: null,
    error: { code, type: 'X', message: `msg:${code}`, messageParams: null, fieldErrors: null },
    traceId: 't',
  };
  return new ApiFailureError(body, status);
}

interface TuyChon {
  readonly url?: string;
  readonly quyen?: readonly string[];
  readonly nap?: () => Observable<unknown>;
  readonly danhSach?: () => Observable<PagedList<NguoiDung>>;
  readonly mrong?: () => CoreScreenExtensions;
}

const TAT_CA_QUYEN = [
  'core.user.read',
  'core.user.create',
  'core.user.update',
  'core.user.export',
  'core.user.lock',
  'core.user.reset-password',
  'core.user.assign-role',
  'core.role.read',
];

describe('DanhSachNguoiDungPage — nối chế độ xem, cột, xuất, khối lỗi', () => {
  let fixture: ComponentFixture<DanhSachNguoiDungPage>;
  let el: HTMLElement;
  let router: Router;
  let translate: TranslateService;
  let service: Mocked<Pick<NguoiDungService, 'danhSach' | 'xuat'>>;
  let nap: Mocked<ListViewsService['load']>;

  async function dung(tuyChon: TuyChon = {}): Promise<void> {
    service = {
      danhSach: vi.fn<NguoiDungService['danhSach']>(),
      xuat: vi.fn<NguoiDungService['xuat']>(),
    };
    service.danhSach.mockImplementation(tuyChon.danhSach ?? (() => of(TRANG)));
    nap = vi.fn<ListViewsService['load']>().mockImplementation(tuyChon.nap ?? (() => of(null)));
    const quyen = tuyChon.quyen ?? TAT_CA_QUYEN;
    TestBed.configureTestingModule({
      imports: [DanhSachNguoiDungPage],
      providers: [
        provideBenHienLoiGhiLai(),
        provideZonelessChangeDetection(),
        provideRouter([]),
        { provide: ListViewsService, useValue: { load: nap, save: () => of(undefined) } },
        { provide: NguoiDungService, useValue: service },
        {
          provide: AuthService,
          useValue: {
            nguoiDung: signal({ id: 'nguoi-khac', tenantName: 'Cty A' }),
            coQuyen: (ma: string) => quyen.includes(ma),
          },
        },
        {
          provide: VaiTroService,
          useValue: {
            timKiem: vi.fn<VaiTroService['timKiem']>(),
            demVaiTro: vi.fn<VaiTroService['demVaiTro']>().mockReturnValue(of(1)),
            chiTiet: vi.fn<VaiTroService['chiTiet']>().mockReturnValue(
              of({
                id: 'r-kt',
                name: 'Kế toán',
                description: null,
                isSystem: false,
                userCount: 1,
                createdAt: null,
                version: 'v',
              }),
            ),
          },
        },
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(ViJsonThatLoader),
        }),
        ...(tuyChon.mrong ? [provideCoreScreenExt(tuyChon.mrong)] : []),
      ],
    });
    translate = TestBed.inject(TranslateService);
    await firstValueFrom(translate.use('vi'));
    router = TestBed.inject(Router);
    await router.navigateByUrl(tuyChon.url ?? '/');

    fixture = TestBed.createComponent(DanhSachNguoiDungPage);
    el = fixture.nativeElement as HTMLElement;
    document.body.appendChild(el);
    await onDinh();
  }

  async function onDinh(): Promise<void> {
    for (let i = 0; i < 3; i++) {
      await new Promise((xong) => setTimeout(xong));
      fixture.detectChanges();
      await fixture.whenStable();
      TestBed.tick();
      fixture.detectChanges();
    }
  }

  afterEach(() => {
    fixture?.destroy();
    el?.remove();
    vi.restoreAllMocks();
  });

  const t = (khoa: string, tham?: object): string => translate.instant(khoa, tham);
  const tieuDeCot = (): string[] =>
    Array.from(el.querySelectorAll('thead th[data-col]')).map((th) => th.textContent?.trim() ?? '');
  const thamSoUrl = (ten: string): string | null =>
    new URL(router.url, 'http://x').searchParams.get(ten);
  /** Chữ của lời chú (`coreTooltip`) trên một nút: focus thì lời chú hiện ngay, đọc chữ của nó rồi rời focus. */
  async function chuLoiChu(nut: HTMLElement): Promise<string | null> {
    nut.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    await onDinh();
    const chu = document.querySelector('[role="tooltip"]')?.textContent?.trim() ?? null;
    nut.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
    await onDinh();
    return chu;
  }

  /** Mục Xuất của Toolbar (`toolbarConfig.export`, id `xuat`). */
  const nutXuat = (): HTMLButtonElement | null =>
    el.querySelector<HTMLButtonElement>('core-toolbar button[data-action="xuat"]');
  const nutCot = (): HTMLButtonElement =>
    el.querySelector<HTMLButtonElement>('core-toolbar button[data-role="columns"]')!;
  const trang = (): { boCucCot: WritableSignal<readonly ToolbarColumnState[]> } =>
    fixture.componentInstance as unknown as ReturnType<typeof trang>;
  const xem = (): Element => el.querySelector('core-view-manager')!;

  describe('chế độ xem đã lưu — mở trang (luật 12, mục Mở trang)', () => {
    it('URL không mang truy vấn → áp chế độ xem mặc định TRƯỚC lần tải đầu: một lần tải, đúng điều kiện, sắp xếp, cỡ trang đã lưu', async () => {
      await dung({ nap: () => of(TAI_LIEU_MAC_DINH) });

      expect(nap).toHaveBeenCalledExactlyOnceWith('core.users');
      expect(service.danhSach).toHaveBeenCalledTimes(1);
      expect(service.danhSach.mock.lastCall![0]).toMatchObject({
        page: 1,
        pageSize: 50,
        sortBy: 'fullName',
        sortDescending: true,
        filters: { status: 'locked', roleId: 'r-kt' },
      });
      expect(thamSoUrl('status')).toBe('locked');
      expect(thamSoUrl('pageSize')).toBe('50');
      expect(el.querySelector<HTMLSelectElement>('core-pagination select')?.value).toBe('50');
    });

    it('chế độ xem mặc định cũng áp cột: cột Email bị ẩn, "Tên đăng nhập" vẫn đứng đầu', async () => {
      await dung({ nap: () => of(TAI_LIEU_MAC_DINH) });

      expect(tieuDeCot()).toStrictEqual([
        t('nguoiDung.cot.tenDangNhap'),
        t('nguoiDung.cot.hoTen'),
        t('nguoiDung.cot.vaiTro'),
        t('nguoiDung.cot.trangThai'),
        t('nguoiDung.cot.ngayTao'),
      ]);
    });

    it('chế độ xem mang cỡ trang lạ (37) → dùng 20, không lỗi', async () => {
      const taiLieu = structuredClone(TAI_LIEU_MAC_DINH);
      taiLieu.views[0].state.pageSize = 37;
      await dung({ nap: () => of(taiLieu) });

      expect(service.danhSach).toHaveBeenCalledTimes(1);
      expect(service.danhSach.mock.lastCall![0]).toMatchObject({ pageSize: 20 });
      expect(thamSoUrl('pageSize')).toBeNull();
    });

    it('URL đã mang truy vấn → URL thắng điều kiện dữ liệu VÀ cỡ trang; chỉ phần cột của chế độ xem mặc định áp; không tải thêm', async () => {
      await dung({ url: '/?searchText=an', nap: () => of(TAI_LIEU_MAC_DINH) });

      expect(service.danhSach).toHaveBeenCalledTimes(1);
      expect(service.danhSach.mock.lastCall![0]).toMatchObject({ searchText: 'an', pageSize: 20 });
      expect(service.danhSach.mock.lastCall![0].filters).toStrictEqual({});
      expect(tieuDeCot()).not.toContain(t('nguoiDung.cot.email'));
    });

    it('nạp chế độ xem HỎNG → danh sách vẫn tải, đủ sáu cột, nút vẫn "Tiêu chuẩn"', async () => {
      await dung({ nap: () => throwError(() => loiApi('CORE.SYSTEM.UNEXPECTED', 500)) });

      expect(service.danhSach).toHaveBeenCalledTimes(1);
      expect(tieuDeCot()).toHaveLength(6);
      expect(el.querySelector('core-view-manager button')?.textContent).toContain(
        t('chung.cheDoXem.tenChuan'),
      );
    });

    it('thiếu core.role.read: chế độ xem mang roleId → bỏ roleId khi áp, không gửi lên và không lên URL', async () => {
      await dung({
        nap: () => of(TAI_LIEU_MAC_DINH),
        quyen: TAT_CA_QUYEN.filter((q) => q !== 'core.role.read'),
      });

      expect(service.danhSach.mock.lastCall![0].filters).toStrictEqual({ status: 'locked' });
      expect(thamSoUrl('roleId')).toBeNull();
    });

    it('"Tiêu chuẩn" lúc mở KHÔNG hiện "Đã sửa"; đổi điều kiện thì hiện', async () => {
      await dung();
      expect(xem().hasAttribute('data-modified')).toBe(false);

      await router.navigateByUrl('/?status=locked');
      await onDinh();

      expect(xem().hasAttribute('data-modified')).toBe(true);
    });

    it('đổi cỡ trang → "Đã sửa" (cỡ trang thuộc chế độ xem); đổi trang thì KHÔNG', async () => {
      await dung({ danhSach: () => of({ ...TRANG, totalCount: 120 }) });

      await router.navigateByUrl('/?page=2');
      await onDinh();
      expect(xem().hasAttribute('data-modified')).toBe(false);

      await router.navigateByUrl('/?pageSize=50');
      await onDinh();
      expect(xem().hasAttribute('data-modified')).toBe(true);
    });

    it('hàng chế độ xem KHÔNG mang câu đếm — số bản ghi chỉ ở dòng "a–b / N" của thanh phân trang (người dùng chốt)', async () => {
      await dung();

      expect(el.querySelector('.core-view-manager__count')).toBeNull();
      expect(el.querySelector('core-pagination .khoang')?.textContent?.trim()).toBe(
        t('chung.phanTrang.khoang', { tu: 1, den: 2, tong: 2 }),
      );
    });
  });

  describe('Cài đặt bảng — cột thuộc chế độ xem', () => {
    it('mục Cài đặt bảng của Toolbar có tên truy cập và lời chú; mở hộp có một ô tick cho mỗi cột, "Tên đăng nhập" khoá', async () => {
      await dung();
      const nut = nutCot();
      expect(nut.getAttribute('aria-label')).toBe(t('chung.thanhCongCu.cot'));
      expect(await chuLoiChu(nut)).toBe(t('chung.thanhCongCu.cot'));

      nut.click();
      await onDinh();

      const congTac = Array.from(
        document.querySelectorAll<HTMLElement>('core-checkbox[data-column]'),
      );
      expect(congTac.map((c) => c.getAttribute('data-column'))).toStrictEqual(SAU_COT);
      const dinhDanh = congTac[0].querySelector<HTMLInputElement>('input[type="checkbox"]')!;
      expect(dinhDanh.checked).toBe(true);
      expect(dinhDanh.getAttribute('aria-readonly')).toBe('true');
      expect(document.querySelector('core-switch[data-column]')).toBeNull();
      nut.click();
      await onDinh();
    });

    it('tắt cột Email trong hộp → lưới bỏ cột đó; chế độ xem hiện "Đã sửa"', async () => {
      await dung();
      nutCot().click();
      await onDinh();
      document
        .querySelector<HTMLElement>('core-checkbox[data-column="email"] input[type="checkbox"]')!
        .click();
      await onDinh();

      expect(tieuDeCot()).not.toContain(t('nguoiDung.cot.email'));
      expect(tieuDeCot()).toHaveLength(5);
      expect(xem().hasAttribute('data-modified')).toBe(true);
      nutCot().click();
      await onDinh();
    });

    it('cột "Tên đăng nhập" là cột định danh — cột đầu ở tiêu đề, ô th scope="row" ghim trái — và là liên kết tới chi tiết', async () => {
      await dung();

      expect(el.querySelector('thead th[data-col]')?.textContent?.trim()).toBe(
        t('nguoiDung.cot.tenDangNhap'),
      );
      const o = el.querySelector('tbody tr[data-row] th[scope="row"]')!;
      expect(o.classList).toContain('ghim-hai');
      expect(o.querySelector('a')!.getAttribute('href')).toContain('u1');
    });

    it('cột "Họ tên" là cột co giãn duy nhất — không có tay cầm đổi cỡ', async () => {
      await dung();

      expect(el.querySelector('thead th[data-col="fullName"] .tay-cam')).toBeNull();
      expect(el.querySelector('thead th[data-col="email"] .tay-cam')).not.toBeNull();
    });

    it('cột của dự án (CORE_SCREEN_EXT) có trong hộp Cài đặt bảng và đi theo bố cục cột', async () => {
      await dung({
        mrong: () => ({
          users: { columns: [{ key: 'maNv', headerKey: 'nguoiDung.cot.email', value: () => 'x' }] },
        }),
      });

      expect(tieuDeCot()).toHaveLength(7);
      nutCot().click();
      await onDinh();
      expect(document.querySelector('core-checkbox[data-column="maNv"]')).not.toBeNull();
      nutCot().click();
      await onDinh();

      trang().boCucCot.set([
        ...SAU_COT.map((key) => ({ key, visible: true })),
        { key: 'maNv', visible: false },
      ]);
      await onDinh();
      expect(tieuDeCot()).toHaveLength(6);
    });
  });

  describe('mục Xuất của Toolbar (users.md §12, exports.md §1)', () => {
    it('thiếu core.user.export → không vẽ mục Xuất (không nút mờ)', async () => {
      await dung({ quyen: TAT_CA_QUYEN.filter((q) => q !== 'core.user.export') });

      expect(nutXuat()).toBeNull();
    });

    it('Xuất chỉ icon (người dùng chốt 2026-11-17): tên truy cập và lời chú là "Xuất", icon download, không chữ thấy được — không kèm số lượng, kể cả khi đang lọc', async () => {
      await dung({ url: '/?searchText=an' });

      expect(nutXuat()!.getAttribute('data-display')).toBe('icon');
      expect(nutXuat()!.getAttribute('aria-label')).toBe(t('chung.thanhCongCu.xuat'));
      expect(nutXuat()!.textContent?.trim()).toBe('');
      expect(nutXuat()!.querySelector('core-icon[data-icon="download"]')).not.toBeNull();
      expect(await chuLoiChu(nutXuat()!)).toBe(t('chung.thanhCongCu.xuat'));
    });

    it('danh sách rỗng → mục vô hiệu (aria-disabled) kèm lý do "Không có dòng nào để xuất."; bấm không gọi xuất', async () => {
      await dung({ danhSach: () => of({ items: [], page: 1, pageSize: 20, totalCount: 0 }) });

      expect(nutXuat()!.getAttribute('aria-disabled')).toBe('true');
      expect(nutXuat()!.getAttribute('data-reason')).toBe(t('chung.thanhCongCu.xuatTrong'));
      nutXuat()!.click();
      expect(service.xuat).not.toHaveBeenCalled();
    });

    it('xuất đúng cái đang xem: truy vấn đang áp (không page, pageSize), cột ĐANG HIỆN theo thứ tự đang hiện, cột dự án không vào', async () => {
      await dung({
        url: '/?searchText=an&status=locked&sortBy=fullName&page=1&pageSize=50',
        mrong: () => ({
          users: { columns: [{ key: 'maNv', headerKey: 'nguoiDung.cot.email', value: () => 'x' }] },
        }),
      });
      trang().boCucCot.set(
        ['userName', 'trangThai', 'vaiTro', 'fullName', 'email', 'createdAt', 'maNv'].map(
          (key) => ({ key, visible: key !== 'email' }),
        ),
      );
      await onDinh();
      service.xuat.mockReturnValue(new Subject());

      nutXuat()!.click();

      expect(service.xuat).toHaveBeenCalledTimes(1);
      const [q, cot] = service.xuat.mock.lastCall!;
      expect(q).toMatchObject({
        searchText: 'an',
        sortBy: 'fullName',
        filters: { status: 'locked' },
      });
      expect(cot).toStrictEqual(['userName', 'status', 'roles', 'fullName', 'createdAt']);
    });

    it('đang xuất → mục bận (aria-busy), bấm lại bị bỏ qua; xong thì lưu tệp theo Content-Disposition và toast thành công', async () => {
      await dung();
      const dongTep = new Subject<HttpResponse<Blob>>();
      service.xuat.mockReturnValue(dongTep);
      const tai = vi
        .spyOn(HTMLAnchorElement.prototype, 'click')
        .mockImplementation(() => undefined);
      const toast = TestBed.inject(ToastService);

      nutXuat()!.click();
      await onDinh();
      expect(nutXuat()!.getAttribute('aria-busy')).toBe('true');
      expect(nutXuat()!.getAttribute('aria-label')).toBe(t('chung.thanhCongCu.xuat'));
      nutXuat()!.click();
      expect(service.xuat).toHaveBeenCalledTimes(1);

      dongTep.next(
        new HttpResponse({
          body: new Blob(['x']),
          headers: new HttpHeaders({ 'Content-Disposition': 'attachment; filename="users.xlsx"' }),
        }),
      );
      dongTep.complete();
      await onDinh();

      expect(tai).toHaveBeenCalledTimes(1);
      expect(toast.danhSach().map((x) => x.summary)).toContain(t('nguoiDung.xuat.thanhCong'));
      expect(nutXuat()!.getAttribute('aria-busy')).toBeNull();
    });

    // Q3 (Toast.md): lỗi rời toast sang hộp thông báo lỗi — cùng câu.
    it('hết hạn chờ (TimeoutError) → hộp lỗi mang câu mất kết nối, không toast; mục hết bận', async () => {
      await dung();
      service.xuat.mockReturnValue(throwError(() => new TimeoutError()));
      const toast = TestBed.inject(ToastService);

      nutXuat()!.click();
      await onDinh();

      expect(TestBed.inject(BenHienLoiGhiLai).daHien.map((x) => x.cau)).toContain(
        t('loi.CORE.CLIENT.NO_CONNECTION'),
      );
      expect(toast.danhSach()).toHaveLength(0);
      expect(nutXuat()!.getAttribute('aria-busy')).toBeNull();
    });

    it('lỗi của máy chủ (vd. TOO_MANY_ROWS) → màn KHÔNG tự toast (interceptor đã hiện), mục hết bận', async () => {
      await dung();
      service.xuat.mockReturnValue(throwError(() => loiApi('CORE.EXPORT.TOO_MANY_ROWS', 422)));
      const toast = TestBed.inject(ToastService);

      nutXuat()!.click();
      await onDinh();

      expect(toast.danhSach()).toHaveLength(0);
      expect(nutXuat()!.getAttribute('aria-busy')).toBeNull();
    });
  });

  describe('nút lọc, chip, khối lỗi, bố cục', () => {
    it('số trên nút Bộ lọc chỉ đếm điều kiện đặt trong panel: không đếm từ khoá ô tìm, không đếm chip đơn vị', async () => {
      await dung({ url: '/?searchText=an&status=locked' });

      const nut = el.querySelector('core-toolbar core-filter .core-filter__trigger')!;
      expect(nut.querySelector('.core-filter__count')?.textContent?.trim()).toBe('1');
    });

    it('chip ở khe chip của Toolbar: chỉ chip điều kiện gỡ được; KHÔNG chip đơn vị (người dùng chốt 2026-11-17)', async () => {
      await dung({ url: '/?status=locked' });

      const chip = Array.from(
        el.querySelectorAll<HTMLElement>('core-toolbar .vung-chip .core-filter-chip'),
      );
      expect(chip).toHaveLength(1);
      expect(chip[0].closest('core-filter-chips')).not.toBeNull();
      expect(chip[0].textContent).toContain(t('nguoiDung.trangThai.daKhoa'));
      expect(el.querySelector('core-chip-khoa')).toBeNull();
      expect(el.textContent).not.toContain('Cty A');
    });

    it('không điều kiện nào: không vùng chip, không chip đơn vị — tên đơn vị chỉ ở thanh trên cùng', async () => {
      await dung();

      expect(el.querySelector('core-toolbar .vung-chip')).toBeNull();
      expect(el.querySelector('core-chip-khoa')).toBeNull();
    });

    it('403 CORE.AUTH.FORBIDDEN → khối "không có quyền xem" trong thân lưới, KHÔNG nút nào', async () => {
      await dung({ danhSach: () => throwError(() => loiApi('CORE.AUTH.FORBIDDEN', 403)) });

      const khoi = el.querySelector('core-data-grid tbody core-empty-state')!;
      expect(khoi.getAttribute('data-variant')).toBe('no-permission');
      expect(khoi.textContent).toContain(t('nguoiDung.loi.khongCoQuyen'));
      expect(khoi.querySelector('button')).toBeNull();
    });

    it('lỗi tải chung → khối lỗi với nút "Thử lại"', async () => {
      await dung({ danhSach: () => throwError(() => loiApi('CORE.SYSTEM.UNEXPECTED', 500)) });

      const khoi = el.querySelector('core-data-grid tbody core-empty-state')!;
      expect(khoi.getAttribute('data-variant')).toBe('error');
      expect(khoi.querySelector('button')?.textContent).toContain(t('chung.thuLai'));
    });

    it('trang mang [coreFill] ở phần tử gốc; lưới tự ăn phần cao còn lại, không cần coreFill', async () => {
      await dung();

      expect(el.classList.contains('core-fill')).toBe(true);
      expect(el.querySelector('core-data-grid')?.classList.contains('core-fill')).toBe(false);
    });
  });

  describe('focus lúc mở trang (Templates/ListScreen.md *Focus lúc mở trang*)', () => {
    it('URL không mang truy vấn → focus vào ô tìm của Toolbar', async () => {
      await dung();

      expect(document.activeElement).toBe(el.querySelector('core-data-grid [role="search"] input'));
    });

    it('mở từ liên kết đã mang điều kiện (Back từ chi tiết) → focus vào vùng cuộn của lưới', async () => {
      await dung({ url: '/?status=locked' });

      expect(document.activeElement).toBe(el.querySelector('core-data-grid [role="region"]'));
    });
  });
});
