import { Location } from '@angular/common';
import { provideLocationMocks } from '@angular/common/testing';
import { provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import {
  TranslateLoader,
  TranslateService,
  TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { NEVER, Observable, Subject, firstValueFrom, from, of, throwError } from 'rxjs';
import type { Mocked } from 'vitest';

import { AuthService } from '../../../../../core/auth/auth.service';
import { ApiFailureError } from '../../../../../core/http/api-result.model';
import { PagedList, PageQuery } from '../../../../../core/http/paged.model';
import { VaiTroService } from '../../../vai-tro/services/vai-tro.service';
import { NguoiDung } from '../../models/nguoi-dung.model';
import { NguoiDungService } from '../../services/nguoi-dung.service';
import { DanhSachNguoiDungPage } from './danh-sach-nguoi-dung.page';
import { LIST_VIEWS_GIA } from './danh-sach-nguoi-dung.testing';
import { choHangGiuCho } from '../../../../../shared/components/data-grid/data-grid-host.testing';

/**
 * GHIM HÀNH VI của màn người dùng ở lưới và phân trang số (ADR-0152: bảng tải thêm → `core-data-grid` cùng
 * `Pagination`). Mỗi ca khẳng định điều màn dựa vào ở lưới — lời gọi API, URL, vai trò ARIA, khoá dịch — theo
 * Design/Screens/10-nguoi-dung.md (đoạn *URL và dây*, mục *Trạng thái*) và fe-architecture.md §2.8 luật 2, 3, 5, 9.
 */

/** Nạp ĐÚNG `public/i18n/vi.json` — khoá thiếu trong tệp thật thì ca đỏ, không bị che bởi bản dịch giả. */
class ViJsonThatLoader extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return from(fetch('/i18n/vi.json').then((r) => r.json() as Promise<TranslationObject>));
  }
}

const TONG_MAC_DINH = 100;

function nguoiDung(chiSo: number): NguoiDung {
  return {
    id: `u${chiSo}`,
    userName: `user-${String(chiSo).padStart(3, '0')}`,
    email: null,
    fullName: `Họ tên ${chiSo}`,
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

/** Máy chủ giả: `tong` bản ghi, cắt đúng theo `page`/`pageSize` của truy vấn. */
function beGia(tong = TONG_MAC_DINH): (q: PageQuery) => Observable<PagedList<NguoiDung>> {
  return (q) => {
    const dau = (q.page - 1) * q.pageSize;
    const so = Math.max(0, Math.min(q.pageSize, tong - dau));
    return of({
      items: Array.from({ length: so }, (_, i) => nguoiDung(dau + i + 1)),
      page: q.page,
      pageSize: q.pageSize,
      totalCount: tong,
    });
  };
}

const RONG: PagedList<NguoiDung> = { items: [], page: 1, pageSize: 20, totalCount: 0 };

function loiMayChu(code: string, status: number): ApiFailureError {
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

interface TuyChon {
  readonly url?: string;
  readonly be?: (q: PageQuery) => Observable<PagedList<NguoiDung>>;
}

/** Bề mặt protected của page mà spec chạm — cùng cách các spec màn khác làm. */
interface PageTest {
  sauKhiGhi(id: string | null): void;
  tao: {
    moHop(): void;
    form: {
      setValue(v: {
        userName: string;
        email: string;
        fullName: string;
        tempPassword: string;
        roleIds: readonly string[];
      }): void;
    };
  };
  guiTao(): void;
}

describe('DanhSachNguoiDungPage — giữ hành vi lưới và phân trang số (ADR-0152)', () => {
  let fixture: ComponentFixture<DanhSachNguoiDungPage>;
  let el: HTMLElement;
  let service: Mocked<Pick<NguoiDungService, 'danhSach' | 'tao'>>;
  let router: Router;
  let location: Location;
  let translate: TranslateService;

  async function dung(tuyChon: TuyChon = {}): Promise<void> {
    service = {
      danhSach: vi.fn<NguoiDungService['danhSach']>(),
      tao: vi.fn<NguoiDungService['tao']>(),
    };
    service.danhSach.mockImplementation(tuyChon.be ?? beGia());
    TestBed.configureTestingModule({
      imports: [DanhSachNguoiDungPage],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        LIST_VIEWS_GIA,
        provideLocationMocks(),
        { provide: NguoiDungService, useValue: service },
        {
          provide: AuthService,
          useValue: {
            nguoiDung: signal({ id: 'nguoi-khac', tenantName: 'Cty A' }),
            coQuyen: () => true,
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
          loader: provideTranslateLoader(ViJsonThatLoader),
        }),
      ],
    });
    translate = TestBed.inject(TranslateService);
    // `whenStable()` không chờ `fetch` của bộ nạp — chờ bản dịch về trước rồi mới dựng màn.
    await firstValueFrom(translate.use('vi'));
    router = TestBed.inject(Router);
    location = TestBed.inject(Location);
    router.setUpLocationChangeListener();
    await router.navigateByUrl(tuyChon.url ?? '/');

    fixture = TestBed.createComponent(DanhSachNguoiDungPage);
    el = fixture.nativeElement as HTMLElement;
    document.body.appendChild(el);
    await onDinh();
  }

  /** Điều hướng là pending task, popstate tới Router sau một nhịp `setTimeout`. */
  async function onDinh(): Promise<void> {
    for (let i = 0; i < 3; i++) {
      await new Promise((r) => setTimeout(r));
      fixture.detectChanges();
      await fixture.whenStable();
      TestBed.tick();
      fixture.detectChanges();
    }
  }

  afterEach(() => {
    fixture?.destroy();
    el?.remove();
  });

  const t = (khoa: string, tham?: object): string => translate.instant(khoa, tham);
  const trang = (): PageTest => fixture.componentInstance as unknown as PageTest;

  // ---- Truy vấn DOM theo vai trò / chữ hiển thị ----
  const bang = (): HTMLTableElement => el.querySelector<HTMLTableElement>('core-data-grid table')!;
  const dangBan = (): boolean => bang().getAttribute('aria-busy') === 'true';
  const soDongDuLieu = (): number => el.querySelectorAll('tbody tr[data-row]').length;
  /** Ô đầu của hàng đầu là `th scope="row"` (ô định danh). */
  const dongDauTien = (): string =>
    el.querySelector('tbody tr[data-row] th[scope="row"]')?.textContent?.trim() ?? '';
  const tieuDeCot = (khoaCot: string): HTMLTableCellElement =>
    el.querySelector<HTMLTableCellElement>(`thead th[data-col="${khoaCot}"]`)!;
  const nutSapXep = (khoaCot: string): HTMLButtonElement | null =>
    tieuDeCot(khoaCot).querySelector<HTMLButtonElement>('button');
  const ariaSort = (khoaCot: string): string | null => tieuDeCot(khoaCot).getAttribute('aria-sort');
  const truyVanCuoi = (): PageQuery => service.danhSach.mock.lastCall![0];
  const thamSoUrl = (ten: string): string | null =>
    new URL(router.url, 'http://x').searchParams.get(ten);
  const nutTrongThan = (khoaChu: string): HTMLButtonElement => {
    const chu = t(khoaChu);
    const nut = Array.from(el.querySelectorAll<HTMLButtonElement>('tbody button')).find((b) =>
      b.textContent?.includes(chu),
    );
    if (!nut) throw new Error(`không thấy nút "${chu}" trong thân lưới`);
    return nut;
  };

  // ---- Pagination ở đáy khung ----
  const thanhPhanTrang = (): HTMLElement => el.querySelector<HTMLElement>('core-pagination nav')!;
  const nutTrang = (n: number): HTMLButtonElement =>
    el.querySelector<HTMLButtonElement>(`core-pagination .day > button[data-key="p${n}"]`)!;
  const trangHienTai = (): string =>
    el.querySelector('core-pagination [aria-current="page"]')?.textContent?.trim() ?? '';
  const khoang = (): string =>
    el.querySelector('core-pagination .khoang')?.textContent?.trim() ?? '';

  async function bam(nut: HTMLElement): Promise<void> {
    nut.click();
    await onDinh();
  }

  async function chonCoTrang(n: number): Promise<void> {
    const chon = el.querySelector<HTMLSelectElement>('core-pagination select')!;
    chon.value = String(n);
    chon.dispatchEvent(new Event('change'));
    await onDinh();
  }

  // =====================================================================================
  // Phân trang số phía máy chủ (Screens/10 đoạn *URL và dây*; fe-architecture.md §2.8 luật 2, 3, 5, 9).
  describe('phân trang số', () => {
    it('mở màn → tải đúng một lần trang 1, cỡ 20; thanh ở đáy nói "1–20 / 100"; URL không mang page, pageSize', async () => {
      await dung();
      expect(service.danhSach).toHaveBeenCalledTimes(1);
      expect(truyVanCuoi()).toMatchObject({ page: 1, pageSize: 20 });
      expect(soDongDuLieu()).toBe(20);
      expect(khoang()).toBe(t('chung.phanTrang.khoang', { tu: 1, den: 20, tong: 100 }));
      expect(trangHienTai()).toBe('1');
      expect(thamSoUrl('page')).toBeNull();
      expect(thamSoUrl('pageSize')).toBeNull();
    });

    it('bấm trang 2 → tải page=2, cỡ giữ 20; dòng THAY trọn, không nối; URL mang page=2', async () => {
      await dung();
      await bam(nutTrang(2));
      expect(service.danhSach).toHaveBeenCalledTimes(2);
      expect(truyVanCuoi()).toMatchObject({ page: 2, pageSize: 20 });
      expect(soDongDuLieu()).toBe(20);
      expect(dongDauTien()).toBe('user-021');
      expect(trangHienTai()).toBe('2');
      expect(thamSoUrl('page')).toBe('2');
    });

    it('đổi trang là một bước lịch sử: Back về trang 1, lưới tải lại trang 1', async () => {
      await dung();
      await bam(nutTrang(3));
      location.back();
      await onDinh();
      expect(thamSoUrl('page')).toBeNull();
      expect(truyVanCuoi()).toMatchObject({ page: 1 });
      expect(dongDauTien()).toBe('user-001');
    });

    it('đổi cỡ trang sang 50 ở trang 3 → về trang 1, cỡ 50; MỘT lần điều hướng; URL mang pageSize=50, không page', async () => {
      await dung({ url: '/?page=3' });
      const dieuHuong = vi.spyOn(router, 'navigate');
      await chonCoTrang(50);
      expect(dieuHuong).toHaveBeenCalledTimes(1);
      expect(truyVanCuoi()).toMatchObject({ page: 1, pageSize: 50 });
      expect(soDongDuLieu()).toBe(50);
      expect(thamSoUrl('pageSize')).toBe('50');
      expect(thamSoUrl('page')).toBeNull();
    });

    it('mở thẳng ?page=3&pageSize=50 → tải đúng trang 3 cỡ 50 (Back từ chi tiết, liên kết chia sẻ ra đúng trang đó)', async () => {
      await dung({ url: '/?page=3&pageSize=50&status=locked', be: beGia(400) });
      expect(service.danhSach).toHaveBeenCalledTimes(1);
      expect(truyVanCuoi()).toMatchObject({ page: 3, pageSize: 50, filters: { status: 'locked' } });
      expect(trangHienTai()).toBe('3');
      expect(soDongDuLieu()).toBe(50);
      expect(dongDauTien()).toBe('user-101');
      expect(khoang()).toBe(t('chung.phanTrang.khoang', { tu: 101, den: 150, tong: 400 }));
    });

    it('pageSize lạ trên URL (37) → kẹp về 20, không lỗi', async () => {
      await dung({ url: '/?pageSize=37' });
      expect(truyVanCuoi()).toMatchObject({ page: 1, pageSize: 20 });
      expect(soDongDuLieu()).toBe(20);
    });

    it('trang vượt trang cuối (URL ?page=9, 100 bản ghi) → tự tới trang cuối có dữ liệu bằng replaceUrl, không trang rỗng', async () => {
      await dung({ url: '/?page=9' });
      expect(truyVanCuoi()).toMatchObject({ page: 5, pageSize: 20 });
      expect(thamSoUrl('page')).toBe('5');
      expect(soDongDuLieu()).toBe(20);
      expect(dongDauTien()).toBe('user-081');
    });

    it('đổi sắp xếp ở trang 3 → về trang 1 (luật 3)', async () => {
      await dung({ url: '/?page=3' });
      await bam(nutSapXep('fullName')!);
      expect(truyVanCuoi()).toMatchObject({ page: 1, sortBy: 'fullName' });
      expect(thamSoUrl('page')).toBeNull();
    });

    it('thao tác ghi ở cột hành động (sửa, khoá…) → tải lại GIỮ trang đang xem', async () => {
      await dung({ url: '/?page=3' });
      const truoc = service.danhSach.mock.calls.length;
      trang().sauKhiGhi('u41');
      await onDinh();
      expect(service.danhSach.mock.calls.length).toBe(truoc + 1);
      expect(truyVanCuoi()).toMatchObject({ page: 3 });
      expect(thamSoUrl('page')).toBe('3');
    });

    it('tạo người dùng thành công ở trang 3 → tải lại về trang 1, giữ bộ lọc', async () => {
      await dung({ url: '/?page=3&status=active' });
      service.tao.mockReturnValue(of({ id: 'u-moi' }));
      trang().tao.moHop();
      await onDinh();
      trang().tao.form.setValue({
        userName: 'moi',
        email: 'moi@b.vn',
        fullName: 'Người Mới',
        tempPassword: 'Tam-Pass-1',
        // Ô "Vai trò" bắt buộc ít nhất một (luật S34): rỗng thì form không hợp lệ, `gui` không gọi service.
        roleIds: ['r1'],
      });
      trang().guiTao();
      await onDinh();
      expect(service.tao).toHaveBeenCalledTimes(1);
      expect(truyVanCuoi()).toMatchObject({ page: 1, filters: { status: 'active' } });
      expect(thamSoUrl('page')).toBeNull();
    });
  });

  // =====================================================================================
  // Sắp xếp bằng nút ở tiêu đề (Screens/10 đoạn *URL và dây*: tăng → giảm → bỏ).
  describe('sắp xếp bằng nút ở tiêu đề cột', () => {
    it('cột sắp xếp được có aria-sort="none" khi chưa sắp xếp; cột Vai trò, Trạng thái không có nút', async () => {
      await dung();
      expect(ariaSort('userName')).toBe('none');
      expect(ariaSort('createdAt')).toBe('none');
      expect(nutSapXep('vaiTro')).toBeNull();
      expect(nutSapXep('trangThai')).toBeNull();
      expect(ariaSort('vaiTro')).toBeNull();
    });

    it('bấm lần lượt: tăng → giảm (URL sortDescending=true) → bỏ (sortBy về null, thứ tự mặc định của máy chủ)', async () => {
      await dung();
      await bam(nutSapXep('userName')!);
      expect(truyVanCuoi().sortBy).toBe('userName');
      expect(truyVanCuoi().sortDescending ?? false).toBe(false);
      expect(ariaSort('userName')).toBe('ascending');

      await bam(nutSapXep('userName')!);
      expect(truyVanCuoi()).toMatchObject({ sortBy: 'userName', sortDescending: true });
      expect(ariaSort('userName')).toBe('descending');
      expect(thamSoUrl('sortDescending')).toBe('true');

      await bam(nutSapXep('userName')!);
      expect(truyVanCuoi().sortBy ?? null).toBeNull();
      expect(truyVanCuoi().sortDescending ?? false).toBe(false);
      expect(ariaSort('userName')).toBe('none');
      expect(thamSoUrl('sortBy')).toBeNull();
    });

    it('một cú bấm sắp xếp là MỘT lần điều hướng và MỘT request — sortBy và sortDescending không tách hai lần', async () => {
      await dung({ url: '/?sortBy=userName' });
      const dieuHuong = vi.spyOn(router, 'navigate');
      const truoc = service.danhSach.mock.calls.length;
      await bam(nutSapXep('userName')!);
      expect(dieuHuong).toHaveBeenCalledTimes(1);
      expect(service.danhSach.mock.calls.length).toBe(truoc + 1);
      expect(truyVanCuoi()).toMatchObject({ sortBy: 'userName', sortDescending: true });
    });

    it('đang sắp xếp ở cột A, bấm cột B → B tăng dần, A về aria-sort="none"', async () => {
      await dung({ url: '/?sortBy=userName&sortDescending=true' });
      await bam(nutSapXep('fullName')!);
      expect(truyVanCuoi().sortBy).toBe('fullName');
      expect(truyVanCuoi().sortDescending ?? false).toBe(false);
      expect(ariaSort('fullName')).toBe('ascending');
      expect(ariaSort('userName')).toBe('none');
    });

    it('mở thẳng ?sortBy=fullName&sortDescending=true → cột Họ tên aria-sort="descending", cột khác "none"', async () => {
      await dung({ url: '/?sortBy=fullName&sortDescending=true' });
      expect(truyVanCuoi()).toMatchObject({ sortBy: 'fullName', sortDescending: true });
      expect(ariaSort('fullName')).toBe('descending');
      expect(ariaSort('userName')).toBe('none');
    });
  });

  // =====================================================================================
  // Sáu trạng thái của lưới (Screens/10 mục *Trạng thái*; DataGrid.md mục *Trạng thái*).
  describe('sáu trạng thái của lưới', () => {
    it('loading-first → aria-busy trên <table>, hàng giữ chỗ trong vùng cuộn, tiêu đề cột giữ; thanh phân trang bận', async () => {
      await dung({ be: () => NEVER });
      expect(el.querySelector('core-data-grid')?.getAttribute('data-state')).toBe('loading-first');
      expect(dangBan()).toBe(true);
      expect(soDongDuLieu()).toBe(0);
      // LW14: giây đầu thân trống; quá trễ `deferredLoading()` mới có hàng giữ chỗ.
      expect(el.querySelectorAll('tbody[aria-hidden="true"] tr').length).toBe(0);
      await choHangGiuCho(fixture);
      expect(el.querySelectorAll('tbody[aria-hidden="true"] tr').length).toBeGreaterThan(0);
      expect(tieuDeCot('userName')).not.toBeNull();
      expect(thanhPhanTrang().getAttribute('aria-busy')).toBe('true');
    });

    it('ready → không aria-busy, không hàng giữ chỗ', async () => {
      await dung();
      expect(el.querySelector('core-data-grid')?.getAttribute('data-state')).toBe('ready');
      expect(dangBan()).toBe(false);
      expect(el.querySelectorAll('tbody[aria-hidden="true"] tr').length).toBe(0);
    });

    it('loading (đổi trang, dữ liệu chưa về) → GIỮ dòng cũ dưới lớp mờ, aria-busy, không hàng giữ chỗ; thanh phân trang bận', async () => {
      const chua = new Subject<PagedList<NguoiDung>>();
      await dung({ be: (q) => (q.page > 1 ? chua : beGia()(q)) });
      await bam(nutTrang(2));
      expect(el.querySelector('core-data-grid')?.getAttribute('data-state')).toBe('loading');
      expect(dangBan()).toBe(true);
      expect(soDongDuLieu()).toBe(20);
      expect(dongDauTien()).toBe('user-001');
      expect(el.querySelector('tbody.than[data-ban]')).not.toBeNull();
      expect(el.querySelectorAll('tbody[aria-hidden="true"] tr').length).toBe(0);
      expect(thanhPhanTrang().getAttribute('aria-busy')).toBe('true');
    });

    it('error → dòng của lần tải trước biến mất, tiêu đề cột giữ, nút "Thử lại"; thanh phân trang vô hiệu', async () => {
      await dung({
        be: (q) => (q.sortBy ? throwError(() => loiMayChu('X', 500)) : beGia()(q)),
      });
      await bam(nutSapXep('userName')!);
      expect(el.querySelector('core-data-grid')?.getAttribute('data-state')).toBe('error');
      expect(soDongDuLieu()).toBe(0);
      expect(tieuDeCot('userName')).not.toBeNull();
      expect(nutTrongThan('chung.thuLai')).toBeTruthy();
      expect(nutTrang(1)?.getAttribute('aria-disabled')).toBe('true');
    });

    it('bấm "Thử lại" ở trang 2 → tải lại ĐÚNG truy vấn cũ, GIỮ trang 2', async () => {
      let hong = true;
      await dung({
        url: '/?page=2&sortBy=fullName',
        be: (q) => (hong ? throwError(() => loiMayChu('X', 500)) : beGia()(q)),
      });
      expect(soDongDuLieu()).toBe(0);
      hong = false;
      await bam(nutTrongThan('chung.thuLai'));
      expect(service.danhSach).toHaveBeenCalledTimes(2);
      expect(truyVanCuoi()).toMatchObject({ page: 2, pageSize: 20, sortBy: 'fullName' });
      expect(thamSoUrl('page')).toBe('2');
      expect(soDongDuLieu()).toBe(20);
    });

    it('empty (không điều kiện) → khối "lần đầu dùng" (tiêu đề nguoiDung.trong), không nút "Xoá bộ lọc"; thanh "0 / 0"', async () => {
      await dung({ be: () => of(RONG) });
      expect(el.querySelector('core-data-grid')?.getAttribute('data-state')).toBe('empty');
      expect(bang().textContent).toContain(t('nguoiDung.trong.tieuDe'));
      expect(bang().textContent).not.toContain(t('chung.xoaBoLoc'));
      expect(khoang()).toBe(t('chung.phanTrang.khoangTrong'));
    });

    it('empty-filtered (có từ khoá) → khối "không có kết quả" với "Xoá bộ lọc"; bấm → MỘT lần ghi URL, MỘT request, không còn searchText', async () => {
      await dung({
        url: '/?searchText=khong-co',
        be: (q) => (q.searchText ? of(RONG) : beGia()(q)),
      });
      expect(el.querySelector('core-data-grid')?.getAttribute('data-state')).toBe('empty-filtered');
      expect(bang().textContent).toContain(t('nguoiDung.khongKetQua.tieuDe'));
      const dieuHuong = vi.spyOn(router, 'navigate');
      const truocBam = service.danhSach.mock.calls.length;
      await bam(nutTrongThan('chung.xoaBoLoc'));
      // `applyQuery` ghi ngay, không đợi nhịp ngừng gõ của ListStateStore: không còn danh sách trung gian.
      expect(dieuHuong).toHaveBeenCalledTimes(1);
      expect(service.danhSach).toHaveBeenCalledTimes(truocBam + 1);
      expect(truyVanCuoi().searchText).toBeUndefined();
      expect(soDongDuLieu()).toBe(20);
    });

    it('"Xoá bộ lọc" gỡ từ khoá và điều kiện của panel nhưng GIỮ tham số ngoài panel (luật 12 của §2.8)', async () => {
      await dung({
        url: '/?searchText=khong-co&status=locked&ngoai=1',
        be: (q) => (q.searchText ? of(RONG) : beGia()(q)),
      });
      await bam(nutTrongThan('chung.xoaBoLoc'));
      expect(thamSoUrl('searchText')).toBeNull();
      expect(thamSoUrl('status')).toBeNull();
      expect(thamSoUrl('ngoai')).toBe('1');
      expect(truyVanCuoi().filters).toEqual({ ngoai: '1' });
    });
  });

  // =====================================================================================
  // Một dòng mỗi hàng, chữ dài cắt "…", MỘT Tooltip ủy quyền (Screens/10 §Sơ đồ bố cục; DataGrid.md *Kích thước*).
  describe('ô một dòng, cắt "…", lời chú toàn văn', () => {
    const DAI: NguoiDung = {
      ...nguoiDung(1),
      fullName: 'Nguyễn Thị Thuỳ Dương Phương Anh Bảo Châu Ngọc Hân Minh Khuê',
      email: 'nguyen.thi.thuy.duong.phuong.anh.bao.chau.ngoc.han@mot-don-vi-rat-dai.example',
    };
    const NGAN: NguoiDung = nguoiDung(2);

    async function dungDai(): Promise<void> {
      await dung({ be: () => of({ items: [DAI, NGAN], page: 1, pageSize: 20, totalCount: 2 }) });
    }
    const o = (hang: number, khoa: string): HTMLElement => {
      const hangs = el.querySelectorAll<HTMLElement>(`tbody tr[data-row]`);
      return hangs[hang].querySelector<HTMLElement>(`[data-col="${khoa}"]`)!;
    };

    it('chữ dài không xuống dòng: hàng có chữ dài cao bằng hàng chữ ngắn; ô cắt bằng "…"', async () => {
      await dungDai();
      const hang = el.querySelectorAll<HTMLElement>('tbody tr[data-row]');
      expect(hang[0].getBoundingClientRect().height).toBe(hang[1].getBoundingClientRect().height);
      const kieu = getComputedStyle(o(0, 'email'));
      expect(kieu.whiteSpace).toBe('nowrap');
      expect(kieu.textOverflow).toBe('ellipsis');
      expect(o(0, 'email').scrollWidth).toBeGreaterThan(o(0, 'email').clientWidth);
      // Chữ đủ vẫn nằm trong DOM — chỉ bị cắt khi vẽ.
      expect(o(0, 'email').textContent).toContain(DAI.email!);
    });

    it('focus vào ô bị cắt → lời chú hiện toàn văn; thân bảng mang MỘT Tooltip ủy quyền, ô không mang Tooltip riêng', async () => {
      await dungDai();
      expect(el.querySelectorAll('tbody [coretooltip]').length).toBe(0);
      o(0, 'fullName').dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
      await onDinh();
      expect(document.querySelector('[role="tooltip"]')?.textContent).toContain(DAI.fullName);
      o(0, 'fullName').dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
      await onDinh();
    });
  });

  // =====================================================================================
  describe('liên kết sang chi tiết giữ bộ lọc (Screens/10, hàng "Chi tiết → Danh sách: giữ bộ lọc")', () => {
    const lienKetDinhDanh = (): HTMLAnchorElement =>
      el.querySelector<HTMLAnchorElement>('tbody tr[data-row] th[scope="row"] a')!;

    it('liên kết ở ô định danh mang truy vấn ĐANG CÓ của danh sách — kể cả trang, cỡ trang — sang URL chi tiết', async () => {
      await dung({
        url: '/?searchText=an&status=locked&sortBy=fullName&page=2&pageSize=50',
        be: beGia(400),
      });
      const href = new URL(lienKetDinhDanh().getAttribute('href')!, 'http://x');
      expect(href.pathname).toBe('/u51');
      expect(href.searchParams.get('searchText')).toBe('an');
      expect(href.searchParams.get('status')).toBe('locked');
      expect(href.searchParams.get('sortBy')).toBe('fullName');
      expect(href.searchParams.get('page')).toBe('2');
      expect(href.searchParams.get('pageSize')).toBe('50');
    });

    it('danh sách không có truy vấn → liên kết không thêm tham số nào', async () => {
      await dung();
      expect(new URL(lienKetDinhDanh().getAttribute('href')!, 'http://x').search).toBe('');
    });
  });

  // =====================================================================================
  describe('vùng role="status" duy nhất — không đọc hai lần', () => {
    // Vùng của chính lưới (con trực tiếp của `core-data-grid`). `core-view-manager` trong Toolbar có vùng `role=status`
    // riêng để đọc việc chọn, lưu chế độ xem — không phải vùng báo kết quả danh sách.
    const vungStatus = (): HTMLElement[] =>
      Array.from(el.querySelectorAll<HTMLElement>('core-data-grid > [role=status]'));
    const chu = (): string => vungStatus()[0].textContent?.replace(/\s+/g, ' ').trim() ?? '';

    it('đúng MỘT vùng role="status" của lưới; không phần tử aria-live nào trong lưới, Toolbar, Pagination', async () => {
      await dung();
      expect(vungStatus()).toHaveLength(1);
      expect(el.querySelectorAll('core-data-grid [aria-live]')).toHaveLength(0);
    });

    it('tải xong → câu kết quả mang tu/den/tong của trang đang xem; sang trang 2 thì câu đổi', async () => {
      await dung();
      expect(chu()).toBe(t('chung.luoi.ketQua', { tu: 1, den: 20, tong: TONG_MAC_DINH }));
      await bam(nutTrang(2));
      expect(chu()).toBe(t('chung.luoi.ketQua', { tu: 21, den: 40, tong: TONG_MAC_DINH }));
    });

    it('rỗng → câu "không có kết quả"; lỗi → câu "không tải được danh sách"', async () => {
      await dung({ be: () => of(RONG) });
      expect(chu()).toBe(t('chung.luoi.khongCoKetQua'));

      fixture.destroy();
      el.remove();
      TestBed.resetTestingModule();
      await dung({ be: () => throwError(() => loiMayChu('X', 500)) });
      expect(chu()).toBe(t('chung.luoi.khongTaiDuoc'));
    });
  });

  // =====================================================================================
  describe('tên truy cập và chuỗi i18n của lưới', () => {
    it('<table> mang caption dịch từ khoá của màn; vùng cuộn có tên, nhận focus; thanh phân trang có tên', async () => {
      await dung();
      expect(bang().querySelector('caption')?.textContent?.trim()).toBe(
        t('nguoiDung.bang.caption'),
      );
      const vung = el.querySelector<HTMLElement>('core-data-grid [role="region"]')!;
      expect(vung.getAttribute('aria-label')).toBe(t('nguoiDung.bang.caption'));
      expect(vung.getAttribute('tabindex')).toBe('0');
      expect(thanhPhanTrang().getAttribute('aria-label')).toBe(t('chung.phanTrang.nhan'));
    });

    // ADR-0154 quyết định 8, 10: có hành động hàng loạt hay Xuất theo dòng chọn thì lưới vẽ cột chọn ghim đầu — một ô
    // tiêu đề chọn trang, một ô mỗi dòng (thay ca "không cột chọn" của ADR-0152 quyết định 7).
    it('cột hành động có tên ẩn "Thao tác" do lưới đặt; cột chọn: một ô tiêu đề và một ô mỗi dòng', async () => {
      await dung();
      expect(el.querySelector('thead th.o-hanh-dong')?.textContent?.trim()).toBe(
        t('chung.luoi.thaoTac'),
      );
      expect(el.querySelector('thead th.o-chon')).not.toBeNull();
      expect(bang().querySelectorAll('input[type="checkbox"]')).toHaveLength(
        el.querySelectorAll('tbody tr[data-row]').length + 1,
      );
    });
  });
});
