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
import { Observable, firstValueFrom, from, of } from 'rxjs';
import type { Mocked } from 'vitest';

import { AuthService } from '../../../../../core/auth/auth.service';
import { PagedList, PageQuery } from '../../../../../core/http/paged.model';
import { ListViewsService } from '../../../../../core/list/list-views.service';
import { VaiTro } from '../../models/vai-tro.model';
import { VaiTroService } from '../../services/vai-tro.service';
import { DanhSachVaiTroPage } from './danh-sach-vai-tro.page';

/**
/**
 * Chế độ xem đã lưu của màn Vai trò (Screens/11-vai-tro.md; fe-architecture.md §2.8 luật 11, 12; ADR-0152): `listKey`
 * `core.roles`, chế độ xem trong `viewsTemplate` của Toolbar, chế độ xem mặc định áp bằng một lần ghi URL và một lần tải
 * (mang cả `pageSize`), URL mang truy vấn thì URL thắng. Dịch bằng `vi.json` thật.
 */
class ViJsonThatLoader extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return from(fetch('/i18n/vi.json').then((r) => r.json() as Promise<TranslationObject>));
  }
}

const VAI_TRO: VaiTro = {
  id: 'r1',
  name: 'Ke toan',
  description: null,
  isSystem: false,
  userCount: 0,
  createdAt: new Date('2026-09-10T03:12:44.000Z'),
  version: 'v-1',
};

const TRANG: PagedList<VaiTro> = { items: [VAI_TRO], page: 1, pageSize: 20, totalCount: 37 };

describe('DanhSachVaiTroPage — chế độ xem đã lưu', () => {
  let fixture: ComponentFixture<DanhSachVaiTroPage>;
  let el: HTMLElement;
  let service: Mocked<Pick<VaiTroService, 'danhSach'>>;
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
    service = { danhSach: vi.fn<VaiTroService['danhSach']>(() => of(TRANG)) };
    luu = { load: vi.fn(() => of(taiLieu)), save: vi.fn(() => of(undefined)) };
    TestBed.configureTestingModule({
      imports: [DanhSachVaiTroPage],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        { provide: VaiTroService, useValue: service },
        { provide: ListViewsService, useValue: luu },
        {
          provide: AuthService,
          useValue: { nguoiDung: signal({ id: 'x', tenantName: 'Cty A' }), coQuyen: () => true },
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
    // Khổ desktop 1440 TRƯỚC lần vẽ đầu: khung chạy unit test hẹp, ca này không đo responsive.
    el.style.inlineSize = '1440px';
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

  it('nơi lưu được hỏi theo khoá danh sách "core.roles"', async () => {
    await dung('/');
    expect(luu.load).toHaveBeenCalledWith('core.roles');
  });

  // Screens/11 §Sơ đồ bố cục: Toolbar nhóm trái theo thứ tự ô tìm → chế độ xem (không chip đơn vị — 2026-11-17).
  it('chế độ xem nằm trong vùng chế độ xem của Toolbar, đứng SAU ô tìm; hiện "Tiêu chuẩn", KHÔNG có câu đếm số bản ghi', async () => {
    await dung('/');
    const thanh = el.querySelector('core-data-grid > core-toolbar')!;
    const tim = thanh.querySelector('.vung-tim core-search')!;
    const xem = thanh.querySelector('.vung-xem core-view-manager')!;
    expect(tim.compareDocumentPosition(xem)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    expect(xem.textContent).toContain(translate.instant('chung.cheDoXem.tenChuan'));
    // Người dùng chốt 2026-11-16: bỏ câu đếm — tổng nằm ở dòng "a–b / N" của Pagination.
    expect(xem.textContent).not.toContain('37');
  });

  it('không còn chip đơn vị hiện hành: màn Vai trò không có điều kiện lọc nên không vùng chip (người dùng chốt 2026-11-17)', async () => {
    await dung('/');
    expect(el.querySelector('core-toolbar .vung-chip')).toBeNull();
    expect(el.querySelector('core-chip-khoa')).toBeNull();
    expect(el.querySelector('core-toolbar')!.textContent).not.toContain('Cty A');
  });

  it('URL không mang truy vấn: chế độ xem mặc định áp trọn — tải ĐÚNG một lần, đã mang điều kiện và pageSize của nó', async () => {
    await dung('/', taiLieuMacDinh);
    expect(truyVan()).toHaveLength(1);
    expect(truyVan()[0]).toMatchObject({
      searchText: 'ke',
      sortBy: 'createdAt',
      sortDescending: true,
      pageSize: 50, // chế độ xem mang pageSize (ADR-0145 quyết định 5)
      page: 1,
    });
    const url = new URL(router.url, 'http://x');
    expect(url.searchParams.get('searchText')).toBe('ke');
    expect(url.searchParams.get('pageSize')).toBe('50');
  });

  it('chế độ xem mang pageSize ngoài {20, 50, 100} → dùng 20, không lỗi', async () => {
    await dung('/', {
      views: [
        {
          id: 'la',
          name: 'Cỡ lạ',
          state: { query: '', filters: {}, sort: { active: '', direction: '' }, pageSize: 33 },
        },
      ],
      defaultId: 'la',
    });
    expect(truyVan()).toHaveLength(1);
    expect(truyVan()[0]).toMatchObject({ pageSize: 20, page: 1 });
  });

  it('URL mang truy vấn (Back, liên kết có sẵn điều kiện): URL thắng, tải một lần với truy vấn của URL', async () => {
    await dung('/?searchText=thu', taiLieuMacDinh);
    expect(truyVan()).toHaveLength(1);
    expect(truyVan()[0]).toMatchObject({ searchText: 'thu', page: 1, pageSize: 20 });
  });

  it('cột hành động luôn hiện (Fiori item actions — mọi màn): màn không có đường thứ hai tới "Đổi tên", "Xoá"', async () => {
    await dung('/');
    expect(el.querySelector('thead th.o-hanh-dong')).not.toBeNull();
    const nut = el.querySelector<HTMLElement>('tbody td.o-hanh-dong button')!;
    expect(nut.hasAttribute('data-reveal')).toBe(false);
    expect(getComputedStyle(nut).opacity).toBe('1');
    expect(getComputedStyle(nut).visibility).toBe('visible');
  });

  it('cột "Ngày tạo" căn cuối và hiện ngày theo định dạng chung (coreDate)', async () => {
    await dung('/');
    const o = el.querySelector<HTMLElement>('tbody tr[data-row] [data-col="createdAt"]')!;
    expect(o.textContent).toMatch(/\d{2}\/\d{2}\/\d{4}/);
    expect(o.classList.contains('can-cuoi')).toBe(true);
  });
});
