import { provideZonelessChangeDetection } from '@angular/core';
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

import { ApiFailureError } from '../../../../../core/http/api-result.model';
import { PagedList, PageQuery } from '../../../../../core/http/paged.model';
import { DonVi } from '../../models/don-vi.model';
import { DonViService } from '../../services/don-vi.service';
import { DanhSachDonViPage } from './danh-sach-don-vi.page';
import { LIST_VIEWS_GIA, PHIEN_GIA } from './danh-sach-don-vi.testing';
import { choHangGiuCho } from '../../../../../shared/components/data-grid/data-grid-host.testing';

/**
 * Hành vi của lưới danh sách đơn vị trên `core-data-grid` (ADR-0152; DataGrid.md, Pagination.md; Screens/20-don-vi.md
 * mục *Trạng thái*): phân trang số với `page`, `pageSize` trên URL, sắp xếp bằng nút ở tiêu đề cột, sáu trạng thái của
 * thân lưới, vùng `role="status"` duy nhất. Dịch bằng `vi.json` thật. Chữ trong ô, chế độ xem, bố cục: các spec cùng
 * thư mục.
 */

class ViJsonThatLoader extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return from(fetch('/i18n/vi.json').then((r) => r.json() as Promise<TranslationObject>));
  }
}

const TONG_MAC_DINH = 100;

function donVi(chiSo: number): DonVi {
  return {
    id: `d${chiSo}`,
    code: `DV${String(chiSo).padStart(3, '0')}`,
    name: `don-vi-${String(chiSo).padStart(3, '0')}`,
    isActive: true,
    createdAt: null,
  };
}

/** Máy chủ giả: `tong` bản ghi, mỗi request nhận đúng trang nó hỏi. */
function beGia(tong = TONG_MAC_DINH): (q: PageQuery) => Observable<PagedList<DonVi>> {
  return (q) => {
    const dau = (q.page - 1) * q.pageSize;
    const so = Math.max(0, Math.min(q.pageSize, tong - dau));
    return of({
      items: Array.from({ length: so }, (_, i) => donVi(dau + i + 1)),
      page: q.page,
      pageSize: q.pageSize,
      totalCount: tong,
    });
  };
}

const RONG: PagedList<DonVi> = { items: [], page: 1, pageSize: 20, totalCount: 0 };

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

describe('DanhSachDonViPage — lưới, phân trang số, sắp xếp, trạng thái (ADR-0152)', () => {
  let fixture: ComponentFixture<DanhSachDonViPage>;
  let el: HTMLElement;
  let service: Mocked<Pick<DonViService, 'danhSach'>>;
  let router: Router;
  let translate: TranslateService;

  async function dung(
    url = '/',
    be: (q: PageQuery) => Observable<PagedList<DonVi>> = beGia(),
  ): Promise<void> {
    service = { danhSach: vi.fn<DonViService['danhSach']>() };
    service.danhSach.mockImplementation(be);
    TestBed.configureTestingModule({
      imports: [DanhSachDonViPage],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        { provide: DonViService, useValue: service },
        LIST_VIEWS_GIA,
        PHIEN_GIA,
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

    fixture = TestBed.createComponent(DanhSachDonViPage);
    el = fixture.nativeElement as HTMLElement;
    document.body.appendChild(el);
    await onDinh();
  }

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

  const luoi = (): HTMLElement => el.querySelector<HTMLElement>('core-data-grid')!;
  const bang = (): HTMLTableElement => el.querySelector<HTMLTableElement>('core-data-grid table')!;
  /** `aria-busy="true"` nằm trên `<table>` (DataGrid.md *Accessibility*). */
  const dangBan = (): boolean => bang().getAttribute('aria-busy') === 'true';
  /** Hàng dữ liệu thật: `tr[data-row]` — không tính hàng giữ chỗ, hàng rỗng, hàng lỗi. */
  const dongDuLieu = (): HTMLElement[] =>
    Array.from(el.querySelectorAll<HTMLElement>('core-data-grid tbody tr[data-row]'));
  const maDongDau = (): string | undefined =>
    dongDuLieu()[0]?.querySelector('[data-col="code"]')?.textContent?.trim();
  const tieuDeCot = (khoa: string): HTMLTableCellElement =>
    el.querySelector<HTMLTableCellElement>(`thead th[data-col="${khoa}"]`)!;
  const nutSapXep = (khoa: string): HTMLButtonElement =>
    tieuDeCot(khoa).querySelector<HTMLButtonElement>('button')!;
  const ariaSort = (khoa: string): string | null => tieuDeCot(khoa).getAttribute('aria-sort');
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

  const nutPhanTrang = (khoa: 'first' | 'prev' | 'next' | 'last'): HTMLButtonElement =>
    el.querySelector<HTMLButtonElement>(`core-pagination button[data-key="${khoa}"]`)!;
  const oSoTrang = (so: number): HTMLButtonElement =>
    Array.from(el.querySelectorAll<HTMLButtonElement>('core-pagination .day button')).find(
      (b) => b.textContent?.trim() === String(so),
    )!;
  const oCoTrang = (): HTMLSelectElement =>
    el.querySelector<HTMLSelectElement>('core-pagination select.chon')!;
  const dongKhoang = (): string =>
    el.querySelector('core-pagination .khoang')!.textContent!.replace(/\s+/g, ' ').trim();

  async function bam(nut: HTMLElement): Promise<void> {
    nut.click();
    await onDinh();
  }

  async function doiCoTrang(co: number): Promise<void> {
    const chon = oCoTrang();
    chon.value = String(co);
    chon.dispatchEvent(new Event('change', { bubbles: true }));
    await onDinh();
  }

  /** Bấm tiêu đề cột: tăng → giảm → bỏ (DataGrid.md *Sắp xếp*). */
  async function bamTieuDe(khoa: string): Promise<void> {
    await bam(nutSapXep(khoa));
  }

  describe('phân trang số phía máy chủ', () => {
    it('mở màn → tải đúng một lần, trang 1 cỡ 20; 20 dòng; URL mặc định không mang page, pageSize', async () => {
      await dung();
      expect(service.danhSach).toHaveBeenCalledTimes(1);
      expect(truyVanCuoi()).toMatchObject({ page: 1, pageSize: 20 });
      expect(dongDuLieu()).toHaveLength(20);
      expect(thamSoUrl('page')).toBeNull();
      expect(thamSoUrl('pageSize')).toBeNull();
    });

    it('bấm "Sau" → tải đúng MỘT request page=2, giữ pageSize=20; dòng trang mới THAY dòng cũ; URL mang page=2, không pageSize', async () => {
      await dung();
      expect(maDongDau()).toBe('DV001');
      await bam(nutPhanTrang('next'));
      expect(service.danhSach).toHaveBeenCalledTimes(2);
      expect(truyVanCuoi()).toMatchObject({ page: 2, pageSize: 20 });
      expect(dongDuLieu()).toHaveLength(20);
      expect(maDongDau()).toBe('DV021');
      expect(thamSoUrl('page')).toBe('2');
      expect(thamSoUrl('pageSize')).toBeNull();
    });

    it('bấm ô số trang → tới đúng trang đó; về trang 1 thì URL gỡ page', async () => {
      await dung();
      await bam(oSoTrang(3));
      expect(truyVanCuoi()).toMatchObject({ page: 3, pageSize: 20 });
      expect(thamSoUrl('page')).toBe('3');
      await bam(oSoTrang(1));
      expect(truyVanCuoi()).toMatchObject({ page: 1 });
      expect(thamSoUrl('page')).toBeNull();
    });

    it('đổi cỡ trang sang 50 → MỘT request về trang 1 cỡ 50; URL mang pageSize=50, không page', async () => {
      await dung();
      await doiCoTrang(50);
      expect(service.danhSach).toHaveBeenCalledTimes(2);
      expect(truyVanCuoi()).toMatchObject({ page: 1, pageSize: 50 });
      expect(dongDuLieu()).toHaveLength(50);
      expect(thamSoUrl('pageSize')).toBe('50');
      expect(thamSoUrl('page')).toBeNull();
    });

    it('đang ở trang 3, đổi cỡ trang sang 50 → về trang 1 (URL gỡ page), một request', async () => {
      await dung('/?page=3');
      expect(truyVanCuoi()).toMatchObject({ page: 3, pageSize: 20 });
      const truoc = service.danhSach.mock.calls.length;
      await doiCoTrang(50);
      expect(service.danhSach.mock.calls.length - truoc).toBe(1);
      expect(truyVanCuoi()).toMatchObject({ page: 1, pageSize: 50 });
      expect(thamSoUrl('page')).toBeNull();
    });

    it('URL mang ?page=2&pageSize=50 → tải đúng một lần trang 2 cỡ 50; giữ nguyên trên URL', async () => {
      await dung('/?page=2&pageSize=50');
      expect(service.danhSach).toHaveBeenCalledTimes(1);
      expect(truyVanCuoi()).toMatchObject({ page: 2, pageSize: 50 });
      expect(maDongDau()).toBe('DV051');
      expect(thamSoUrl('page')).toBe('2');
      expect(thamSoUrl('pageSize')).toBe('50');
    });

    it('URL mang cỡ trang lạ (?pageSize=7) → dùng cỡ 20', async () => {
      await dung('/?pageSize=7');
      expect(truyVanCuoi()).toMatchObject({ page: 1, pageSize: 20 });
      expect(oCoTrang().value).toBe('20');
    });

    it('đang tải trang kế (chưa về) → dòng cũ và số trang cũ giữ, aria-busy, bấm "Sau" nữa KHÔNG gửi request thứ ba', async () => {
      const chua = new Subject<PagedList<DonVi>>();
      await dung('/', (q) => (q.page === 1 ? beGia()(q) : chua));
      await bam(nutPhanTrang('next'));
      expect(service.danhSach).toHaveBeenCalledTimes(2);
      expect(luoi().getAttribute('data-state')).toBe('loading');
      expect(dangBan()).toBe(true);
      expect(dongDuLieu()).toHaveLength(20);
      expect(maDongDau()).toBe('DV001');
      expect(nutPhanTrang('next').getAttribute('aria-disabled')).toBe('true');

      await bam(nutPhanTrang('next'));
      expect(service.danhSach).toHaveBeenCalledTimes(2);
    });

    it('trang vượt trang cuối (?page=9, chỉ có 5 trang) → tải trang cuối đúng MỘT lần nữa, URL thay bằng page=5', async () => {
      await dung('/?page=9');
      expect(service.danhSach).toHaveBeenCalledTimes(2);
      expect(truyVanCuoi()).toMatchObject({ page: 5, pageSize: 20 });
      expect(thamSoUrl('page')).toBe('5');
      expect(dongDuLieu()).toHaveLength(20);
      expect(el.querySelector('core-empty-state')).toBeNull();
    });

    it('dòng "a–b / N" của Pagination nêu khoảng đang xem và tổng; sang trang 2 thì đổi', async () => {
      await dung();
      expect(dongKhoang()).toBe(`1–20 / ${TONG_MAC_DINH}`);
      await bam(nutPhanTrang('next'));
      expect(dongKhoang()).toBe(`21–40 / ${TONG_MAC_DINH}`);
    });

    it('không có bản ghi → Pagination giữ khung, dòng "a–b / N" trống; không có nút "Tải thêm"', async () => {
      await dung('/', () => of(RONG));
      expect(el.querySelector('core-pagination')).not.toBeNull();
      expect(el.querySelector('.table__growing-nut, [data-role="load-more"]')).toBeNull();
      expect(dongDuLieu()).toHaveLength(0);
    });
  });

  // Sắp xếp bằng nút ở tiêu đề cột (DataGrid.md *Sắp xếp*): cùng cột, cùng tham số trên dây.
  describe('sắp xếp bằng tiêu đề cột', () => {
    it('cột sắp xếp được có aria-sort="none" khi chưa sắp xếp; cột trangThai không có nút sắp xếp', async () => {
      await dung();
      expect(ariaSort('code')).toBe('none');
      expect(ariaSort('createdAt')).toBe('none');
      expect(tieuDeCot('trangThai').querySelector('button')).toBeNull();
    });

    it('bấm lần 1 → code tăng dần; lần 2 → giảm dần; lần 3 → VỀ thứ tự mặc định (sortBy bỏ, aria-sort="none")', async () => {
      await dung();
      await bamTieuDe('code');
      expect(truyVanCuoi().sortBy).toBe('code');
      expect(truyVanCuoi().sortDescending ?? false).toBe(false);
      expect(ariaSort('code')).toBe('ascending');

      await bamTieuDe('code');
      expect(truyVanCuoi().sortDescending).toBe(true);
      expect(ariaSort('code')).toBe('descending');

      await bamTieuDe('code');
      expect(truyVanCuoi().sortBy ?? null).toBeNull();
      expect(truyVanCuoi().sortDescending ?? false).toBe(false);
      expect(ariaSort('code')).toBe('none');
    });

    it('đang giảm dần ở cột A, bấm cột B → B tăng dần, A về aria-sort="none"', async () => {
      await dung();
      await bamTieuDe('code');
      await bamTieuDe('code');
      await bamTieuDe('createdAt');
      expect(truyVanCuoi().sortBy).toBe('createdAt');
      expect(truyVanCuoi().sortDescending ?? false).toBe(false);
      expect(ariaSort('code')).toBe('none');
    });

    it('đổi sắp xếp khi đang ở trang 3 → về trang 1, đúng MỘT request (sortBy và sortDescending cùng một lần ghi URL)', async () => {
      await dung('/?page=3');
      const truoc = service.danhSach.mock.calls.length;
      await bamTieuDe('name');
      expect(service.danhSach.mock.calls.length - truoc).toBe(1);
      expect(truyVanCuoi()).toMatchObject({ page: 1, sortBy: 'name' });
      expect(thamSoUrl('page')).toBeNull();
      expect(thamSoUrl('sortBy')).toBe('name');
    });
  });

  describe('trạng thái của thân lưới: loading-first, loading, ready, empty, empty-filtered, error', () => {
    it('đang tải lần đầu (loading-first) → aria-busy, hàng giữ chỗ, chưa có dòng dữ liệu, tiêu đề cột đứng yên', async () => {
      await dung('/', () => NEVER);
      expect(luoi().getAttribute('data-state')).toBe('loading-first');
      expect(dangBan()).toBe(true);
      expect(dongDuLieu()).toHaveLength(0);
      // LW14: giây đầu thân trống; quá trễ `deferredLoading()` mới có hàng giữ chỗ.
      expect(el.querySelectorAll('tbody[data-core-loop] tr').length).toBe(0);
      await choHangGiuCho(fixture);
      expect(el.querySelectorAll('tbody[data-core-loop] tr').length).toBeGreaterThan(0);
      expect(el.querySelectorAll('thead th').length).toBeGreaterThan(0);
    });

    it('đang tải lại trên dữ liệu cũ (đổi sắp xếp, loading) → GIỮ dòng cũ, aria-busy, không hàng giữ chỗ', async () => {
      const chua = new Subject<PagedList<DonVi>>();
      await dung('/', (q) => (q.sortBy ? chua : beGia()(q)));
      await bamTieuDe('code');
      expect(luoi().getAttribute('data-state')).toBe('loading');
      expect(dangBan()).toBe(true);
      expect(dongDuLieu()).toHaveLength(20);
      expect(el.querySelectorAll('tbody[data-core-loop]').length).toBe(0);
    });

    it('tải xong (ready) → data-state="ready", không aria-busy, đủ dòng', async () => {
      await dung();
      expect(luoi().getAttribute('data-state')).toBe('ready');
      expect(dangBan()).toBe(false);
      expect(dongDuLieu()).toHaveLength(20);
    });

    it('tải lại LỖI (error) → dòng của lần trước biến mất, tiêu đề cột giữ, Pagination vô hiệu; "Thử lại" tải lại ĐÚNG truy vấn cũ', async () => {
      let hong = false;
      await dung('/', (q) => (hong && q.sortBy ? throwError(() => loiMayChu()) : beGia()(q)));
      hong = true;
      await bamTieuDe('code');
      expect(luoi().getAttribute('data-state')).toBe('error');
      expect(dongDuLieu()).toHaveLength(0);
      expect(el.querySelectorAll('thead th').length).toBeGreaterThan(0);
      expect(el.querySelector('core-pagination')?.getAttribute('data-disabled')).not.toBeNull();

      hong = false;
      await bam(nutTrongThan('chung.thuLai'));
      expect(truyVanCuoi()).toMatchObject({ page: 1, pageSize: 20, sortBy: 'code' });
      expect(dongDuLieu()).toHaveLength(20);
    });

    it('"Thử lại" giữ TRANG đang xem (reload keepPage): lỗi ở trang 2 → thử lại vẫn hỏi trang 2', async () => {
      let hong = false;
      await dung('/', (q) => (hong && q.page === 2 ? throwError(() => loiMayChu()) : beGia()(q)));
      hong = true;
      await bam(nutPhanTrang('next'));
      expect(luoi().getAttribute('data-state')).toBe('error');

      hong = false;
      await bam(nutTrongThan('chung.thuLai'));
      expect(truyVanCuoi()).toMatchObject({ page: 2, pageSize: 20 });
      expect(maDongDau()).toBe('DV021');
    });

    it('rỗng và KHÔNG có điều kiện (empty) → khối "lần đầu dùng" (donVi.trong), nút "Tạo đơn vị", không nút "Xoá bộ lọc"', async () => {
      await dung('/', () => of(RONG));
      expect(luoi().getAttribute('data-state')).toBe('empty');
      expect(bang().textContent).toContain(t('donVi.trong.tieuDe'));
      expect(nutTrongThan('donVi.hanhDong.tao')).toBeDefined();
      expect(bang().textContent).not.toContain(t('chung.xoaBoLoc'));
    });

    it('rỗng vì có từ khoá (empty-filtered) → "không có kết quả"; "Xoá bộ lọc" tải lại không còn searchText (sau nhịp chờ ngừng gõ)', async () => {
      await dung('/?searchText=khong-co', (q) => (q.searchText ? of(RONG) : beGia()(q)));
      expect(luoi().getAttribute('data-state')).toBe('empty-filtered');
      expect(bang().textContent).toContain(t('donVi.khongKetQua.tieuDe', { tuKhoa: 'khong-co' }));
      expect(bang().textContent).not.toContain(t('donVi.hanhDong.tao'));
      nutTrongThan('chung.xoaBoLoc').click();
      await new Promise((r) => setTimeout(r, 450)); // NGUNG_GO_MS = 300 của ListStateStore
      await onDinh();
      expect(truyVanCuoi().searchText).toBeUndefined();
      expect(dongDuLieu()).toHaveLength(20);
    });
  });

  describe('vùng role="status" duy nhất — không đọc hai lần', () => {
    // Vùng của chính lưới (con trực tiếp của `core-data-grid`). `core-view-manager` ở Toolbar có vùng `role=status`
    // riêng để đọc việc chọn, lưu chế độ xem — không phải vùng báo kết quả danh sách (Screens/20-don-vi.md §Trạng thái).
    const vungStatus = (): HTMLElement[] =>
      Array.from(el.querySelectorAll<HTMLElement>('core-data-grid > [role=status]'));

    it('đúng MỘT vùng role="status" và không aria-live nào trong lưới', async () => {
      await dung();
      expect(vungStatus()).toHaveLength(1);
      expect(el.querySelectorAll('core-data-grid [aria-live]')).toHaveLength(0);
    });

    it('tải xong → câu kết quả mang tu/den/tong của trang đang xem; sang trang 2 thì câu đổi', async () => {
      await dung();
      expect(vungStatus()[0].textContent?.replace(/\s+/g, ' ').trim()).toBe(
        t('chung.luoi.ketQua', { tu: 1, den: 20, tong: TONG_MAC_DINH }),
      );
      await bam(nutPhanTrang('next'));
      expect(vungStatus()[0].textContent?.replace(/\s+/g, ' ').trim()).toBe(
        t('chung.luoi.ketQua', { tu: 21, den: 40, tong: TONG_MAC_DINH }),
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
    it('vùng cuộn và <table> mang tên "Danh sách đơn vị"; Pagination mang tên chung "Phân trang"', async () => {
      await dung();
      expect(el.querySelector('.vung-cuon')?.getAttribute('aria-label')).toBe(
        t('donVi.bang.caption'),
      );
      expect(bang().querySelector('caption')?.textContent?.trim()).toBe(t('donVi.bang.caption'));
      expect(el.querySelector('core-pagination nav')?.getAttribute('aria-label')).toBe(
        t('chung.phanTrang.nhan'),
      );
    });

    it('ô tìm: nhãn truy cập là "donVi.timKiem.nhan" (search.labelKey không khai → dùng placeholderKey), placeholder cùng chữ', async () => {
      await dung();
      expect(el.querySelector('core-toolbar .core-search__label')?.textContent?.trim()).toBe(
        t('donVi.timKiem.nhan'),
      );
      expect(el.querySelector('core-toolbar core-search input')?.getAttribute('placeholder')).toBe(
        t('donVi.timKiem.nhan'),
      );
    });
  });
});
