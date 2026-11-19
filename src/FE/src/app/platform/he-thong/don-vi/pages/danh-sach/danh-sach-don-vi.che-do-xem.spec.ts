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
import { Observable, firstValueFrom, from, of } from 'rxjs';
import type { Mocked } from 'vitest';

import { PagedList, PageQuery } from '../../../../../core/http/paged.model';
import { ListViewsService } from '../../../../../core/list/list-views.service';
import { DonVi } from '../../models/don-vi.model';
import { DonViService } from '../../services/don-vi.service';
import { DanhSachDonViPage } from './danh-sach-don-vi.page';
import { PHIEN_GIA } from './danh-sach-don-vi.testing';

/**
 * Chế độ xem đã lưu của màn Đơn vị (Screens/20-don-vi.md; fe-architecture.md §2.8 luật 11, 12): `listKey`
 * `core.tenants`, chế độ xem trong Toolbar của `core-data-grid`, chế độ xem mặc định áp bằng một lần ghi URL và một lần tải,
 * URL mang truy vấn thì URL thắng. Dịch bằng `vi.json` thật.
 */
class ViJsonThatLoader extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return from(fetch('/i18n/vi.json').then((r) => r.json() as Promise<TranslationObject>));
  }
}

const DON_VI: DonVi = {
  id: 'dv-1',
  code: 'ABC',
  name: 'Đơn vị ABC',
  isActive: true,
  createdAt: new Date('2026-09-10T03:12:44.000Z'),
};

const TRANG: PagedList<DonVi> = { items: [DON_VI], page: 1, pageSize: 20, totalCount: 37 };

describe('DanhSachDonViPage — chế độ xem đã lưu', () => {
  let fixture: ComponentFixture<DanhSachDonViPage>;
  let el: HTMLElement;
  let service: Mocked<Pick<DonViService, 'danhSach'>>;
  let luu: { load: ReturnType<typeof vi.fn>; save: ReturnType<typeof vi.fn> };
  let router: Router;
  let translate: TranslateService;

  async function onDinh(): Promise<void> {
    for (let i = 0; i < 3; i++) {
      await new Promise((r) => setTimeout(r));
      fixture.detectChanges();
      await fixture.whenStable();
      TestBed.tick();
      fixture.detectChanges();
    }
  }

  async function dung(url: string, taiLieu: unknown = null): Promise<void> {
    service = { danhSach: vi.fn<DonViService['danhSach']>(() => of(TRANG)) };
    luu = { load: vi.fn(() => of(taiLieu)), save: vi.fn(() => of(undefined)) };
    TestBed.configureTestingModule({
      imports: [DanhSachDonViPage],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        { provide: DonViService, useValue: service },
        { provide: ListViewsService, useValue: luu },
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

  afterEach(() => {
    fixture?.destroy();
    el?.remove();
  });

  const truyVan = (): PageQuery[] => service.danhSach.mock.calls.map((c) => c[0]);

  const taiLieuMacDinh = {
    views: [
      {
        id: 'ke',
        name: 'Kế toán',
        state: {
          query: 'ke',
          filters: {},
          sort: { active: 'createdAt', direction: 'desc' },
          pageSize: 50,
        },
      },
    ],
    defaultId: 'ke',
  };

  it('nơi lưu được hỏi theo khoá danh sách "core.tenants"', async () => {
    await dung('/');
    expect(luu.load).toHaveBeenCalledWith('core.tenants');
  });

  it('chế độ xem nằm trong Toolbar của lưới, đứng sau ô tìm; hiện "Tiêu chuẩn", KHÔNG có câu đếm (số bản ghi chỉ ở dòng a–b / N của Pagination)', async () => {
    await dung('/');
    const thanh = el.querySelector('core-data-grid > core-toolbar')!;
    const xem = thanh.querySelector('.vung-xem core-view-manager')!;
    const tim = thanh.querySelector('.vung-tim core-search')!;
    expect(xem.compareDocumentPosition(tim)).toBe(Node.DOCUMENT_POSITION_PRECEDING);
    expect(xem.textContent).toContain(translate.instant('chung.cheDoXem.tenChuan'));
    expect(xem.textContent).not.toContain('37');
    expect(
      el.querySelector('core-pagination .khoang')?.textContent?.replace(/\s+/g, ' ').trim(),
    ).toBe('1–20 / 37');
  });

  it('URL không mang truy vấn: chế độ xem mặc định áp trọn — tải ĐÚNG một lần, đã mang điều kiện của nó', async () => {
    await dung('/', taiLieuMacDinh);
    expect(truyVan()).toHaveLength(1);
    expect(truyVan()[0]).toMatchObject({
      searchText: 'ke',
      sortBy: 'createdAt',
      sortDescending: true,
      pageSize: 50, // chế độ xem mang pageSize (ADR-0152 quyết định 4): 20, 50 hoặc 100
      page: 1,
    });
    expect(new URL(router.url, 'http://x').searchParams.get('searchText')).toBe('ke');
    expect(new URL(router.url, 'http://x').searchParams.get('pageSize')).toBe('50');
  });

  it('URL mang truy vấn (Back, liên kết có sẵn điều kiện): URL thắng, tải một lần với truy vấn của URL', async () => {
    await dung('/?searchText=thu', taiLieuMacDinh);
    expect(truyVan()).toHaveLength(1);
    expect(truyVan()[0]).toMatchObject({ searchText: 'thu', page: 1 });
  });

  it('URL mang truy vấn (?searchText=thu&pageSize=100): URL thắng, pageSize của chế độ xem mặc định KHÔNG đè', async () => {
    await dung('/?searchText=thu&pageSize=100', taiLieuMacDinh);
    expect(truyVan()).toHaveLength(1);
    expect(truyVan()[0]).toMatchObject({ searchText: 'thu', pageSize: 100, page: 1 });
  });

  it('chế độ xem mang pageSize không hợp lệ (7) → dùng 20, không lỗi', async () => {
    const taiLieu = {
      views: [
        {
          id: 'la',
          name: 'Lạ',
          state: { query: '', filters: {}, sort: { active: '', direction: '' }, pageSize: 7 },
        },
      ],
      defaultId: 'la',
    };
    await dung('/', taiLieu);
    expect(truyVan()[0]).toMatchObject({ pageSize: 20 });
  });

  it('đổi cỡ trang → chế độ xem "Đã sửa" (data-modified); đổi trang thì không (trang là trạng thái phiên)', async () => {
    await dung('/');
    const xem = (): Element => el.querySelector('core-toolbar core-view-manager')!;
    expect(xem().hasAttribute('data-modified')).toBe(false);

    el.querySelector<HTMLButtonElement>('core-pagination button[data-key="next"]')!.click();
    await onDinh();
    expect(truyVan().at(-1)).toMatchObject({ page: 2 });
    expect(xem().hasAttribute('data-modified')).toBe(false);

    const chon = el.querySelector<HTMLSelectElement>('core-pagination select.chon')!;
    chon.value = '50';
    chon.dispatchEvent(new Event('change', { bubbles: true }));
    await onDinh();
    expect(truyVan().at(-1)).toMatchObject({ page: 1, pageSize: 50 });
    expect(xem().hasAttribute('data-modified')).toBe(true);
  });

  it('cột hành động luôn hiện (DataGrid.md *Vai cột*): ghim phải, không kiểu rê chuột mới hiện', async () => {
    await dung('/');
    expect(el.querySelector('thead th.o-hanh-dong')).not.toBeNull();
    const o = el.querySelector<HTMLElement>('tbody td.o-hanh-dong')!;
    expect(getComputedStyle(o).position).toBe('sticky');
    expect(getComputedStyle(o.querySelector('button')!).opacity).toBe('1');
  });

  it('cột "Ngày tạo" căn cuối và hiện ngày theo định dạng chung (coreDate)', async () => {
    await dung('/');
    const o = el.querySelector<HTMLElement>('tbody tr[data-row] td[data-col="createdAt"]')!;
    expect(o.textContent).toMatch(/\d{2}\/\d{2}\/\d{4}/);
    expect(o.classList.contains('can-cuoi')).toBe(true);
    expect(el.querySelector('thead th[data-col="createdAt"]')?.classList).toContain('can-cuoi');
  });
});
