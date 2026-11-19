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
import { VaiTro } from '../../models/vai-tro.model';
import { VaiTroService } from '../../services/vai-tro.service';
import { DanhSachVaiTroPage } from './danh-sach-vai-tro.page';
import { LIST_VIEWS_GIA } from './danh-sach-vai-tro.testing';
import { choHangGiuCho } from '../../../../../shared/components/data-grid/data-grid-host.testing';

/**
 * Hành vi của lưới và phân trang số ở màn Vai trò (Screens/11-vai-tro.md; DataGrid.md, Pagination.md; ADR-0152):
 * truy vấn trang trên URL, sắp xếp ở tiêu đề cột, sáu trạng thái của thân lưới, vùng `role="status"` duy nhất, tên
 * truy cập, vai cột (định danh ghim trái, hành động ghim phải, không cột chọn), ô một dòng cắt `…`, tải lại sau
 * thao tác ghi. Dịch bằng `vi.json` thật.
 */

class ViJsonThatLoader extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return from(fetch('/i18n/vi.json').then((r) => r.json() as Promise<TranslationObject>));
  }
}

const TONG_MAC_DINH = 100;

function vaiTro(chiSo: number, rieng: Partial<VaiTro> = {}): VaiTro {
  return {
    id: `r${chiSo}`,
    name: `vai-tro-${String(chiSo).padStart(3, '0')}`,
    description: null,
    isSystem: false,
    userCount: 0,
    createdAt: null,
    version: 'v-1',
    ...rieng,
  };
}

function beGia(tong = TONG_MAC_DINH): (q: PageQuery) => Observable<PagedList<VaiTro>> {
  return (q) => {
    const dau = (q.page - 1) * q.pageSize;
    const so = Math.max(0, Math.min(q.pageSize, tong - dau));
    return of({
      items: Array.from({ length: so }, (_, i) => vaiTro(dau + i + 1)),
      page: q.page,
      pageSize: q.pageSize,
      totalCount: tong,
    });
  };
}

const RONG: PagedList<VaiTro> = { items: [], page: 1, pageSize: 20, totalCount: 0 };

function loiMayChu(): ApiFailureError {
  return new ApiFailureError(
    {
      success: false,
      data: null,
      error: { code: 'X', type: 'X', message: 'msg:X', messageParams: null, fieldErrors: null },
      traceId: 't',
    },
    500,
  );
}

interface PageTest {
  ketThucHop: { daTao(id: string): void; daSua(daDoi: VaiTro): void };
  moHopXoa(vt: VaiTro): void;
  xacNhanXoa(): void;
}

describe('DanhSachVaiTroPage — lưới và phân trang số (ADR-0152)', () => {
  let fixture: ComponentFixture<DanhSachVaiTroPage>;
  let el: HTMLElement;
  let service: Mocked<Pick<VaiTroService, 'danhSach' | 'xoa'>>;
  let router: Router;
  let translate: TranslateService;

  async function dung(
    url = '/',
    be: (q: PageQuery) => Observable<PagedList<VaiTro>> = beGia(),
    quyen: readonly string[] = [
      'core.role.read',
      'core.role.create',
      'core.role.update',
      'core.role.delete',
    ],
  ): Promise<void> {
    service = { danhSach: vi.fn<VaiTroService['danhSach']>(), xoa: vi.fn<VaiTroService['xoa']>() };
    service.danhSach.mockImplementation(be);
    TestBed.configureTestingModule({
      imports: [DanhSachVaiTroPage],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        { provide: VaiTroService, useValue: service },
        LIST_VIEWS_GIA,
        {
          provide: AuthService,
          useValue: {
            nguoiDung: signal({ id: 'x', tenantName: 'Cty A' }),
            coQuyen: (ma: string) => quyen.includes(ma),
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
    await firstValueFrom(translate.use('vi'));
    router = TestBed.inject(Router);
    await router.navigateByUrl(url);
    fixture = TestBed.createComponent(DanhSachVaiTroPage);
    el = fixture.nativeElement as HTMLElement;
    // Khổ desktop 1440 TRƯỚC lần vẽ đầu: khung chạy unit test hẹp, lưới cuộn ngang khi hẹp hơn tổng bề rộng cột.
    el.style.inlineSize = '1440px';
    document.body.appendChild(el);
    await onDinh();
  }

  async function onDinh(): Promise<void> {
    for (let i = 0; i < 2; i++) {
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

  const luoi = (): HTMLElement => el.querySelector<HTMLElement>('core-data-grid')!;
  const bang = (): HTMLTableElement => el.querySelector<HTMLTableElement>('core-data-grid table')!;
  const dangBan = (): boolean => bang().getAttribute('aria-busy') === 'true';
  /** Hàng dữ liệu thật: `tr[data-row]` — không tính hàng giữ chỗ, hàng rỗng, hàng lỗi. */
  const soDongDuLieu = (): number => el.querySelectorAll('tbody tr[data-row]').length;
  const tenDongDau = (): string | null =>
    el.querySelector('tbody tr[data-row] [data-col="name"]')?.textContent?.trim() ?? null;
  const tieuDeCot = (khoa: string): HTMLTableCellElement =>
    el.querySelector<HTMLTableCellElement>(`thead th[data-col="${khoa}"]`)!;
  const nutSapXep = (khoa: string): HTMLButtonElement =>
    tieuDeCot(khoa).querySelector<HTMLButtonElement>('button')!;
  const ariaSort = (khoa: string): string | null => tieuDeCot(khoa).getAttribute('aria-sort');
  const truyVanCuoi = (): PageQuery => service.danhSach.mock.lastCall![0];
  const thamSoUrl = (ten: string): string | null =>
    new URL(router.url, 'http://x').searchParams.get(ten);
  const nutPhanTrang = (khoa: string): HTMLButtonElement =>
    el.querySelector<HTMLButtonElement>(`core-pagination button[data-key="${khoa}"]`)!;
  const oCoTrang = (): HTMLSelectElement =>
    el.querySelector<HTMLSelectElement>('core-pagination select.chon')!;
  const khoangPhanTrang = (): string =>
    el.querySelector('core-pagination .khoang')!.textContent!.trim();

  async function bam(nut: HTMLElement): Promise<void> {
    nut.click();
    await onDinh();
  }

  async function doiCoTrang(co: string): Promise<void> {
    oCoTrang().value = co;
    oCoTrang().dispatchEvent(new Event('change', { bubbles: true }));
    await onDinh();
  }

  describe('phân trang số phía máy chủ', () => {
    it('mở màn → tải đúng một lần, trang 1, cỡ 20; URL mặc định không mang page, pageSize', async () => {
      await dung();
      expect(service.danhSach).toHaveBeenCalledTimes(1);
      expect(truyVanCuoi()).toMatchObject({ page: 1, pageSize: 20 });
      expect(thamSoUrl('page')).toBeNull();
      expect(thamSoUrl('pageSize')).toBeNull();
      expect(soDongDuLieu()).toBe(20);
    });

    it('bấm "Sau" → MỘT request page=2, giữ cỡ 20; dòng trang mới THAY dòng cũ; URL mang page=2, không pageSize', async () => {
      await dung();
      const dauTrang1 = tenDongDau();
      await bam(nutPhanTrang('next'));
      expect(service.danhSach).toHaveBeenCalledTimes(2);
      expect(truyVanCuoi()).toMatchObject({ page: 2, pageSize: 20 });
      expect(soDongDuLieu()).toBe(20);
      expect(tenDongDau()).not.toBe(dauTrang1);
      expect(thamSoUrl('page')).toBe('2');
      expect(thamSoUrl('pageSize')).toBeNull();
    });

    it('đổi cỡ trang sang 50 khi đang ở trang 3 → MỘT request về trang 1 cỡ 50; URL mang pageSize=50, KHÔNG page', async () => {
      await dung('/?page=3');
      expect(truyVanCuoi()).toMatchObject({ page: 3, pageSize: 20 });
      const truoc = service.danhSach.mock.calls.length;
      await doiCoTrang('50');
      expect(service.danhSach.mock.calls.length - truoc).toBe(1);
      expect(truyVanCuoi()).toMatchObject({ page: 1, pageSize: 50 });
      expect(thamSoUrl('pageSize')).toBe('50');
      expect(thamSoUrl('page')).toBeNull();
      expect(soDongDuLieu()).toBe(50);
    });

    it('URL mang ?page=2&pageSize=50 → tải đúng trang 2 cỡ 50, một lần', async () => {
      await dung('/?page=2&pageSize=50');
      expect(service.danhSach).toHaveBeenCalledTimes(1);
      expect(truyVanCuoi()).toMatchObject({ page: 2, pageSize: 50 });
      expect(soDongDuLieu()).toBe(50);
    });

    it('cỡ trang lạ trên URL (?pageSize=33) → dùng 20', async () => {
      await dung('/?pageSize=33');
      expect(truyVanCuoi()).toMatchObject({ page: 1, pageSize: 20 });
    });

    it('đang tải trang kế (chưa về) → dòng cũ GIỮ, lưới `loading`, nút phân trang aria-disabled; bấm nữa KHÔNG gửi request thứ hai', async () => {
      const chua = new Subject<PagedList<VaiTro>>();
      await dung('/', (q) => (q.page === 1 ? beGia()(q) : chua));
      await bam(nutPhanTrang('next'));
      expect(luoi().getAttribute('data-state')).toBe('loading');
      expect(soDongDuLieu()).toBe(20);
      expect(nutPhanTrang('next').getAttribute('aria-disabled')).toBe('true');
      await bam(nutPhanTrang('next'));
      expect(service.danhSach).toHaveBeenCalledTimes(2);
    });

    it('trang vượt trang cuối (?page=9, chỉ có 5 trang) → tải trang cuối một lần rồi dừng, URL sửa thành page=5, không lỗi', async () => {
      await dung('/?page=9');
      const hoi = service.danhSach.mock.calls.map((c) => c[0].page);
      expect(hoi).toStrictEqual([9, 5]);
      expect(thamSoUrl('page')).toBe('5');
      expect(luoi().getAttribute('data-state')).toBe('ready');
      expect(soDongDuLieu()).toBe(20);
    });
  });

  // Sắp xếp ở tiêu đề cột (DataGrid.md *Accessibility*): bấm lần lượt tăng → giảm → bỏ; mọi lần đổi về trang 1.
  describe('sắp xếp ở tiêu đề cột', () => {
    it('cột sắp xếp được có aria-sort="none" khi chưa sắp xếp; "Loại" và "Số người dùng" không có nút sắp xếp, không aria-sort', async () => {
      await dung();
      expect(ariaSort('name')).toBe('none');
      expect(ariaSort('createdAt')).toBe('none');
      for (const k of ['isSystem', 'userCount']) {
        expect(tieuDeCot(k).querySelector('button'), k).toBeNull();
        expect(tieuDeCot(k).hasAttribute('aria-sort'), k).toBe(false);
      }
    });

    it('bấm tiêu đề "Tên vai trò" ba lần: tăng dần → giảm dần → VỀ thứ tự mặc định (sortBy bỏ, aria-sort="none")', async () => {
      await dung();
      await bam(nutSapXep('name'));
      expect(truyVanCuoi().sortBy).toBe('name');
      expect(truyVanCuoi().sortDescending ?? false).toBe(false);
      expect(ariaSort('name')).toBe('ascending');

      await bam(nutSapXep('name'));
      expect(truyVanCuoi().sortBy).toBe('name');
      expect(truyVanCuoi().sortDescending).toBe(true);
      expect(ariaSort('name')).toBe('descending');

      await bam(nutSapXep('name'));
      expect(truyVanCuoi().sortBy ?? null).toBeNull();
      expect(truyVanCuoi().sortDescending ?? false).toBe(false);
      expect(ariaSort('name')).toBe('none');
    });

    it('MỘT lần bấm là MỘT request (sortBy và sortDescending cùng một lượt ghi URL)', async () => {
      await dung();
      const truoc = service.danhSach.mock.calls.length;
      await bam(nutSapXep('createdAt'));
      expect(service.danhSach.mock.calls.length - truoc).toBe(1);
      expect(truyVanCuoi().sortBy).toBe('createdAt');
    });

    it('đang giảm dần ở "Tên", bấm "Ngày tạo" → "Ngày tạo" tăng dần, "Tên" về aria-sort="none"', async () => {
      await dung();
      await bam(nutSapXep('name'));
      await bam(nutSapXep('name'));
      await bam(nutSapXep('createdAt'));
      expect(truyVanCuoi().sortBy).toBe('createdAt');
      expect(truyVanCuoi().sortDescending ?? false).toBe(false);
      expect(ariaSort('name')).toBe('none');
      expect(ariaSort('createdAt')).toBe('ascending');
    });

    it('đổi sắp xếp khi đang ở trang 2 → về trang 1 (đổi truy vấn)', async () => {
      await dung('/?page=2');
      await bam(nutSapXep('name'));
      expect(truyVanCuoi()).toMatchObject({ page: 1, sortBy: 'name' });
      expect(thamSoUrl('page')).toBeNull();
    });
  });

  describe('sáu trạng thái của thân lưới', () => {
    it('lần đầu đang tải → `loading-first`: aria-busy, hàng giữ chỗ trong vùng cuộn, KHÔNG dòng dữ liệu, tiêu đề cột giữ nguyên', async () => {
      await dung('/', () => NEVER);
      expect(luoi().getAttribute('data-state')).toBe('loading-first');
      expect(dangBan()).toBe(true);
      expect(soDongDuLieu()).toBe(0);
      // LW14: giây đầu thân trống; quá trễ `deferredLoading()` mới có hàng giữ chỗ.
      expect(el.querySelectorAll('tbody[data-core-loop] tr').length).toBe(0);
      await choHangGiuCho(fixture);
      expect(el.querySelectorAll('tbody[data-core-loop] tr').length).toBeGreaterThan(0);
      expect(tieuDeCot('name').textContent).toContain(t('vaiTro.cot.ten'));
    });

    it('tải lại trên dữ liệu cũ (đổi sắp xếp) → `loading`: GIỮ dòng cũ (mờ), aria-busy, không hàng giữ chỗ', async () => {
      const chua = new Subject<PagedList<VaiTro>>();
      await dung('/', (q) => (q.sortBy ? chua : beGia()(q)));
      await bam(nutSapXep('name'));
      expect(luoi().getAttribute('data-state')).toBe('loading');
      expect(dangBan()).toBe(true);
      expect(soDongDuLieu()).toBe(20);
      expect(el.querySelectorAll('tbody[data-core-loop]').length).toBe(0);
      expect(el.querySelector('tbody.than')!.hasAttribute('data-ban')).toBe(true);
    });

    it('tải xong → `ready`, hết aria-busy', async () => {
      const chua = new Subject<PagedList<VaiTro>>();
      await dung('/', (q) => (q.sortBy ? chua : beGia()(q)));
      await bam(nutSapXep('name'));
      chua.next({ items: [vaiTro(1)], page: 1, pageSize: 20, totalCount: 1 });
      await onDinh();
      expect(luoi().getAttribute('data-state')).toBe('ready');
      expect(dangBan()).toBe(false);
      expect(soDongDuLieu()).toBe(1);
    });

    it('tải lại LỖI → `error`: dòng của lần tải trước biến mất, tiêu đề cột giữ, khe lỗi có "Thử lại"; bấm → tải lại ĐÚNG truy vấn cũ', async () => {
      let hong = false;
      await dung('/', (q) => (hong && q.sortBy ? throwError(() => loiMayChu()) : beGia()(q)));
      hong = true;
      await bam(nutSapXep('name'));
      expect(luoi().getAttribute('data-state')).toBe('error');
      expect(soDongDuLieu()).toBe(0);
      expect(tieuDeCot('name')).not.toBeNull();
      expect(el.textContent).toContain(t('vaiTro.loi.taiThatBai'));

      hong = false;
      const thuLai = Array.from(el.querySelectorAll<HTMLButtonElement>('tbody button')).find((b) =>
        b.textContent?.includes(t('chung.thuLai')),
      )!;
      await bam(thuLai);
      expect(truyVanCuoi()).toMatchObject({ page: 1, pageSize: 20, sortBy: 'name' });
      expect(soDongDuLieu()).toBe(20);
    });

    it('"Thử lại" GIỮ trang đang xem (?page=2 lỗi → thử lại vẫn trang 2)', async () => {
      let hong = true;
      await dung('/?page=2', (q) => (hong ? throwError(() => loiMayChu()) : beGia()(q)));
      expect(luoi().getAttribute('data-state')).toBe('error');
      hong = false;
      const thuLai = Array.from(el.querySelectorAll<HTMLButtonElement>('tbody button')).find((b) =>
        b.textContent?.includes(t('chung.thuLai')),
      )!;
      await bam(thuLai);
      expect(truyVanCuoi()).toMatchObject({ page: 2 });
      expect(thamSoUrl('page')).toBe('2');
    });

    it('rỗng và KHÔNG có điều kiện → `empty`: khe "lần đầu dùng" (vaiTro.trong), có nút "Thêm vai trò", không "Xoá bộ lọc"; phân trang "0 / 0"', async () => {
      await dung('/', () => of(RONG));
      expect(luoi().getAttribute('data-state')).toBe('empty');
      expect(bang().textContent).toContain(t('vaiTro.trong.tieuDe'));
      expect(bang().textContent).toContain(t('vaiTro.hanhDong.them'));
      expect(bang().textContent).not.toContain(t('chung.xoaBoLoc'));
      expect(khoangPhanTrang()).toBe(t('chung.phanTrang.khoangTrong'));
    });

    it('rỗng không quyền ghi → khe "lần đầu dùng" KHÔNG có nút "Thêm vai trò"', async () => {
      await dung('/', () => of(RONG), ['core.role.read']);
      expect(bang().textContent).toContain(t('vaiTro.trong.tieuDe'));
      expect(bang().textContent).not.toContain(t('vaiTro.hanhDong.them'));
    });

    it('rỗng vì có từ khoá → `empty-filtered`: khe "không có kết quả" nhắc từ khoá; "Xoá bộ lọc" tải lại không còn searchText (sau nhịp chờ ngừng gõ)', async () => {
      await dung('/?searchText=khong-co', (q) => (q.searchText ? of(RONG) : beGia()(q)));
      expect(luoi().getAttribute('data-state')).toBe('empty-filtered');
      expect(bang().textContent).toContain(t('vaiTro.khongKetQua.tieuDe', { tuKhoa: 'khong-co' }));
      const xoa = Array.from(el.querySelectorAll<HTMLButtonElement>('tbody button')).find((b) =>
        b.textContent?.includes(t('chung.xoaBoLoc')),
      )!;
      xoa.click();
      await new Promise((r) => setTimeout(r, 450)); // NGUNG_GO_MS = 300 của ListStateStore
      await onDinh();
      expect(truyVanCuoi().searchText).toBeUndefined();
      expect(soDongDuLieu()).toBe(20);
    });
  });

  describe('vùng role="status" duy nhất — không đọc hai lần', () => {
    // Vùng của chính lưới (con trực tiếp của `core-data-grid`). `core-view-manager` ở Toolbar có vùng `role=status`
    // riêng để đọc việc lưu chế độ xem — không phải vùng báo kết quả danh sách (Screens/11-vai-tro.md §Trạng thái).
    const vungStatus = (): HTMLElement[] =>
      Array.from(el.querySelectorAll<HTMLElement>('core-data-grid > [role=status]'));

    it('đúng MỘT vùng role="status" của lưới, không aria-live nào trong lưới', async () => {
      await dung();
      expect(vungStatus()).toHaveLength(1);
      expect(el.querySelectorAll('core-data-grid [aria-live]')).toHaveLength(0);
    });

    it('tải xong → câu kết quả mang tu/den/tong của TRANG đang xem; sang trang 2 thì câu đổi', async () => {
      await dung();
      const so = (n: number): string => n.toLocaleString('vi-VN');
      expect(vungStatus()[0].textContent?.replace(/\s+/g, ' ').trim()).toBe(
        t('chung.luoi.ketQua', { tu: so(1), den: so(20), tong: so(TONG_MAC_DINH) }),
      );
      await bam(nutPhanTrang('next'));
      expect(vungStatus()[0].textContent?.replace(/\s+/g, ' ').trim()).toBe(
        t('chung.luoi.ketQua', { tu: so(21), den: so(40), tong: so(TONG_MAC_DINH) }),
      );
    });

    it('rỗng → câu "không có kết quả"', async () => {
      await dung('/', () => of(RONG));
      expect(vungStatus()[0].textContent?.trim()).toBe(t('chung.luoi.khongCoKetQua'));
    });

    it('lỗi tải → câu "không tải được danh sách"', async () => {
      await dung('/', () => throwError(() => loiMayChu()));
      expect(vungStatus()[0].textContent?.trim()).toBe(t('chung.luoi.khongTaiDuoc'));
    });
  });

  describe('tên truy cập', () => {
    it('vùng cuộn là region mang tên của màn; <table> có caption cùng tên; Pagination là <nav> riêng', async () => {
      await dung();
      expect(el.querySelector('core-data-grid .vung-cuon')!.getAttribute('aria-label')).toBe(
        t('vaiTro.bang.caption'),
      );
      expect(bang().querySelector('caption')!.textContent!.trim()).toBe(t('vaiTro.bang.caption'));
      expect(el.querySelectorAll('core-data-grid core-pagination nav')).toHaveLength(1);
    });

    // Màn khai `search.placeholderKey` và không khai `search.labelKey`: nhãn truy cập = placeholder = một khoá.
    it('ô tìm: tên truy cập là "Tìm theo tên vai trò" (một khoá cho nhãn và placeholder), không còn "Tìm kiếm"', async () => {
      await dung();
      const o = el.querySelector<HTMLInputElement>('core-toolbar core-search input')!;
      expect(o.labels?.[0].textContent?.trim()).toBe(t('vaiTro.timKiem.nhan'));
      expect(o.getAttribute('placeholder')).toBe(t('vaiTro.timKiem.nhan'));
      expect(t('vaiTro.timKiem.nhan')).toBe('Tìm theo tên vai trò');
    });
  });

  // Screens/11 §Sơ đồ bố cục: "Tên vai trò" định danh ghim trái; cột hành động ghim phải, chỉ có khi có `core.role.update` hoặc `core.role.delete`;
  // không cột chọn (không hành động hàng loạt).
  describe('vai cột', () => {
    it('đủ bốn cột dữ liệu theo thứ tự, rồi cột hành động; KHÔNG cột chọn', async () => {
      await dung();
      const khoa = Array.from(el.querySelectorAll('thead th[data-col]')).map((th) =>
        th.getAttribute('data-col'),
      );
      expect(khoa).toStrictEqual(['name', 'isSystem', 'userCount', 'createdAt']);
      expect(el.querySelectorAll('thead th.o-hanh-dong')).toHaveLength(1);
      expect(el.querySelector('thead th.o-chon')).toBeNull();
      expect(el.querySelector('col.cot-chon')).toBeNull();
      expect(el.querySelector('tbody td.o-chon')).toBeNull();
    });

    it('"Tên vai trò" là cột định danh: <th scope="row"> ghim trái ở thân; cột hành động ghim phải, tên ẩn thị giác "Thao tác"', async () => {
      await dung();
      const dinhDanh = el.querySelector<HTMLElement>('tbody tr[data-row] th[scope="row"]')!;
      expect(dinhDanh.getAttribute('data-col')).toBe('name');
      expect(getComputedStyle(dinhDanh).position).toBe('sticky');
      const hanhDong = el.querySelector<HTMLElement>('tbody tr[data-row] td.o-hanh-dong')!;
      expect(getComputedStyle(hanhDong).position).toBe('sticky');
      expect(hanhDong.parentElement!.lastElementChild).toBe(hanhDong);
      expect(
        el.querySelector('thead th.o-hanh-dong .core-visually-hidden')!.textContent!.trim(),
      ).toBe(t('chung.luoi.thaoTac'));
    });

    it('không có khoá sửa, xoá, thêm → không cột hành động, kể cả th; không nút "Thêm mới" ở Toolbar', async () => {
      await dung('/', beGia(), ['core.role.read']);
      expect(el.querySelectorAll('.o-hanh-dong')).toHaveLength(0);
      expect(el.querySelector('core-toolbar button[data-role="primary"]')).toBeNull();
    });

    it('"Ngày tạo" và "Số người dùng" căn cuối ở cả tiêu đề lẫn ô thân', async () => {
      await dung();
      for (const k of ['userCount', 'createdAt']) {
        expect(tieuDeCot(k).classList.contains('can-cuoi'), k).toBe(true);
        expect(
          el.querySelector(`tbody tr[data-row] [data-col="${k}"]`)!.classList.contains('can-cuoi'),
          k,
        ).toBe(true);
      }
    });
  });

  // DataGrid.md mục *Kích thước*, *Responsive*: ô một dòng, chữ dài cắt `…`; hẹp thì cuộn ngang trong vùng lưới,
  // không dồn cột xuống dòng con, không ẩn cột.
  describe('ô một dòng, cuộn ngang khi hẹp', () => {
    const TEN_DAI =
      'Chuyên viên phụ trách thẩm định hồ sơ đề nghị cấp phép hoạt động tại các cơ sở trực thuộc đơn vị';

    it('ô tên dài: một dòng, cắt bằng "…" (nowrap, overflow ẩn, text-overflow ellipsis); chữ đủ vẫn nằm trong DOM; một Tooltip ủy quyền ở thân', async () => {
      await dung('/', () =>
        of({ items: [vaiTro(1, { name: TEN_DAI })], page: 1, pageSize: 20, totalCount: 1 }),
      );
      const o = el.querySelector<HTMLElement>('tbody tr[data-row] [data-col="name"]')!;
      const kieu = getComputedStyle(o);
      expect(kieu.whiteSpace).toBe('nowrap');
      expect(kieu.overflow).toBe('hidden');
      expect(kieu.textOverflow).toBe('ellipsis');
      expect(o.textContent).toContain(TEN_DAI);
      expect(el.querySelectorAll('tbody[coretooltipdelegate]')).toHaveLength(1);
    });

    it('khung hẹp: vẫn đủ bốn cột, KHÔNG dòng con, vùng cuộn cuộn ngang được', async () => {
      await dung();
      el.style.inlineSize = '420px';
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      await onDinh();
      expect(el.querySelectorAll('thead th[data-col]')).toHaveLength(4);
      expect(el.querySelectorAll('tbody tr[data-popin]')).toHaveLength(0);
      const vung = el.querySelector<HTMLElement>('core-data-grid .vung-cuon')!;
      expect(vung.scrollWidth).toBeGreaterThan(vung.clientWidth);
    });
  });

  // Luật 3 của ListStateStore (fe-architecture.md §2.8): SỬA, XOÁ giữ trang. TẠO không tải lại danh sách mà MỞ TRANG CHI TIẾT
  // của vai trò vừa tạo (ADR-0159 quyết định 11) — không còn hộp ghi nào kết thúc bằng "về trang 1" ở màn này.
  describe('tải lại sau thao tác ghi', () => {
    const VT = vaiTro(41);

    it('tạo xong → mở trang chi tiết của vai trò vừa tạo, mang truy vấn của danh sách; danh sách không tải lại', async () => {
      await dung('/?page=2');
      const dieuHuong = vi.spyOn(router, 'navigate').mockResolvedValue(true);
      const truoc = service.danhSach.mock.calls.length;
      (fixture.componentInstance as unknown as PageTest).ketThucHop.daTao('vt-moi');
      await onDinh();
      expect(dieuHuong).toHaveBeenCalledExactlyOnceWith(
        ['vt-moi'],
        expect.objectContaining({ queryParamsHandling: 'preserve' }),
      );
      expect(service.danhSach.mock.calls.length).toBe(truoc);
    });

    it('đổi tên xong → tải lại GIỮ trang 2', async () => {
      await dung('/?page=2');
      const truoc = service.danhSach.mock.calls.length;
      (fixture.componentInstance as unknown as PageTest).ketThucHop.daSua({ ...VT, name: 'moi' });
      await onDinh();
      expect(service.danhSach.mock.calls.length - truoc).toBe(1);
      expect(truyVanCuoi()).toMatchObject({ page: 2 });
      expect(thamSoUrl('page')).toBe('2');
    });

    it('xoá xong → tải lại GIỮ trang 2', async () => {
      await dung('/?page=2');
      service.xoa.mockReturnValue(of(undefined));
      const page = fixture.componentInstance as unknown as PageTest;
      page.moHopXoa(VT);
      page.xacNhanXoa();
      await onDinh();
      expect(service.xoa).toHaveBeenCalledExactlyOnceWith(VT.id);
      expect(truyVanCuoi()).toMatchObject({ page: 2 });
      expect(thamSoUrl('page')).toBe('2');
    });
  });
});
