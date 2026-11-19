import { provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import {
  TranslateLoader,
  TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, of } from 'rxjs';

import { AuthService } from '../../../../../core/auth/auth.service';
import { PagedList } from '../../../../../core/http/paged.model';
import { VaiTro } from '../../models/vai-tro.model';
import { VaiTroService } from '../../services/vai-tro.service';
import { DanhSachVaiTroPage } from './danh-sach-vai-tro.page';
import { LIST_VIEWS_GIA } from './danh-sach-vai-tro.testing';

class FakeTranslateLoader extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({});
  }
}

/** Ba khoá ghi của màn (ADR-0159 quyết định 3): tạo, sửa, xoá — thay một khoá `core.role.write` cũ. */
const QUYEN_GHI = ['core.role.read', 'core.role.create', 'core.role.update', 'core.role.delete'];

const VAI_TRO: VaiTro = {
  id: 'vt-1',
  name: 'Kế toán',
  description: null,
  isSystem: false,
  userCount: 0,
  createdAt: null,
  version: 'v1',
};

/**
 * Templates/ListScreen.md §2, Screens/11 §Sơ đồ bố cục (ADR-0152): một khối liền `core-data-grid` gồm Toolbar, vùng
 * cuộn, Pagination; nút chính ở `config.primary` (`core.role.create`); không còn `config.links` (màn ma trận đã bỏ); tên
 * vai trò là liên kết sang chi tiết; cột hành động ghim phải chỉ vẽ khi có `core.role.update` hoặc `core.role.delete`.
 */
describe('DanhSachVaiTroPage — khối danh sách liền, Toolbar và cột hành động dùng chung', () => {
  let fixture: ComponentFixture<DanhSachVaiTroPage>;
  let el: HTMLElement;

  async function dung(quyen: readonly string[]): Promise<void> {
    const service = { danhSach: vi.fn<VaiTroService['danhSach']>() };
    service.danhSach.mockReturnValue(
      of({ items: [VAI_TRO], page: 1, pageSize: 20, totalCount: 1 } as PagedList<VaiTro>),
    );
    await TestBed.configureTestingModule({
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
          loader: provideTranslateLoader(FakeTranslateLoader),
        }),
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(DanhSachVaiTroPage);
    el = fixture.nativeElement as HTMLElement;
    document.body.appendChild(el);
    await ve();
  }

  async function ve(): Promise<void> {
    fixture.detectChanges();
    // Lần tải đầu chờ chế độ xem mặc định áp xong (`ViewSet.ready`) — thêm một nhịp.
    await new Promise((r) => setTimeout(r));
    await fixture.whenStable();
    TestBed.tick();
    fixture.detectChanges();
  }

  afterEach(() => {
    fixture?.destroy();
    el?.remove();
  });

  const nutTran = (): HTMLButtonElement | null =>
    el.querySelector<HTMLButtonElement>('core-toolbar button[data-role="overflow"]');
  const nutChinh = (): HTMLButtonElement | null =>
    el.querySelector<HTMLButtonElement>('core-toolbar button[data-role="primary"]');

  it('PageHeader chỉ tiêu đề + mô tả; ô tìm và chế độ xem nằm trong Toolbar của khung lưới', async () => {
    await dung(QUYEN_GHI);
    expect(el.querySelectorAll('core-page-header button, core-page-header a').length).toBe(0);
    expect(
      el.querySelector('core-data-grid > core-toolbar .vung-xem core-view-manager'),
    ).not.toBeNull();
    expect(el.querySelector('core-data-grid > core-toolbar .vung-tim core-search')).not.toBeNull();
  });

  it('khối liền: Toolbar → vùng cuộn → Pagination trong MỘT khung, không vùng nào chen giữa; không Card bọc', async () => {
    await dung(QUYEN_GHI);
    const khung = el.querySelector('core-data-grid')!;
    expect(el.querySelectorAll('core-data-grid')).toHaveLength(1);
    const thuTu = Array.from(khung.children)
      .map((c) => (c.tagName === 'DIV' ? `div.${c.className}` : c.tagName.toLowerCase()))
      .slice(0, 3);
    expect(thuTu).toStrictEqual(['core-toolbar', 'div.vung-cuon', 'core-pagination']);
    expect(khung.closest('core-card')).toBeNull();
  });

  it('không cột chọn: Toolbar không khai hành động hàng loạt, Nhập, Xuất', async () => {
    await dung(QUYEN_GHI);
    expect(el.querySelector('thead th.o-chon')).toBeNull();
    const nutToolbar = Array.from(el.querySelectorAll('core-toolbar button[data-action]')).map(
      (b) => b.getAttribute('data-action'),
    );
    expect(nutToolbar).toStrictEqual(['them']);
  });

  it('nút chính "Thêm mới" ở Toolbar, một mình ở nhóm phải (không nút "…", không vạch ngăn); bấm mở hộp thêm', async () => {
    await dung(QUYEN_GHI);
    const nut = nutChinh()!;
    expect(nut.textContent?.trim()).toBe('vaiTro.hanhDong.them');
    expect(nutTran()).toBeNull();
    expect(el.querySelector('core-toolbar .phai .vach')).toBeNull();
    nut.click();
    await ve();
    expect(document.querySelector('[role="dialog"]')).not.toBeNull();
  });

  describe('Toolbar không còn liên kết sang ma trận (màn ma trận đã bỏ — ADR-0159)', () => {
    it('không nút "…" ở Toolbar dù có đủ quyền; nút chính ở đó, không vạch ngăn', async () => {
      await dung(QUYEN_GHI);
      expect(nutTran()).toBeNull();
      expect(nutChinh()).not.toBeNull();
      expect(el.querySelector('core-toolbar .phai .vach')).toBeNull();
      expect(document.querySelector('[role="menu"] a[data-link]')).toBeNull();
    });

    it('chỉ có core.role.read: không nút "…", KHÔNG nút "Thêm"', async () => {
      await dung(['core.role.read']);
      expect(nutTran()).toBeNull();
      expect(nutChinh()).toBeNull();
    });
  });

  describe('tên vai trò là liên kết sang trang chi tiết (ADR-0159 quyết định 3)', () => {
    it('ô "Tên vai trò" là <a> tới /quan-tri/vai-tro/:id; chỉ tên là liên kết, hiện với cả người chỉ có core.role.read', async () => {
      await dung(['core.role.read']);
      // Ô định danh của lưới là tiêu đề hàng (`th scope="row"`), không phải `td`.
      const lienKet = el.querySelector<HTMLAnchorElement>('tbody th[data-col="name"] a');
      expect(lienKet?.textContent?.trim()).toBe('Kế toán');
      expect(lienKet?.getAttribute('href')).toContain('/vt-1');
      expect(el.querySelectorAll('tbody a')).toHaveLength(1);
    });
  });

  describe('gác theo từng khoá (core.role.create · .update · .delete)', () => {
    const nutNut = (): string[] =>
      Array.from(document.querySelectorAll('[role="menu"] [role="menuitem"]')).map(
        (m) => m.textContent?.trim() ?? '',
      );

    it('chỉ có core.role.create: nút "Thêm" hiện, KHÔNG cột hành động', async () => {
      await dung(['core.role.read', 'core.role.create']);
      expect(nutChinh()).not.toBeNull();
      expect(el.querySelectorAll('.o-hanh-dong').length).toBe(0);
    });

    it('chỉ có core.role.update: không nút "Thêm"; cột hành động có, menu hàng chỉ MỘT mục "Sửa…"', async () => {
      await dung(['core.role.read', 'core.role.update']);
      expect(nutChinh()).toBeNull();
      el.querySelector<HTMLButtonElement>('tbody td.o-hanh-dong button')!.click();
      await ve();
      expect(nutNut()).toStrictEqual(['vaiTro.menu.sua']);
    });

    it('chỉ có core.role.delete: menu hàng chỉ MỘT mục "Xoá"', async () => {
      await dung(['core.role.read', 'core.role.delete']);
      el.querySelector<HTMLButtonElement>('tbody td.o-hanh-dong button')!.click();
      await ve();
      expect(nutNut()).toStrictEqual(['vaiTro.menu.xoa']);
    });

    it('có cả update và delete: "Sửa…" rồi "Xoá"', async () => {
      await dung(['core.role.read', 'core.role.update', 'core.role.delete']);
      el.querySelector<HTMLButtonElement>('tbody td.o-hanh-dong button')!.click();
      await ve();
      expect(nutNut()).toStrictEqual(['vaiTro.menu.sua', 'vaiTro.menu.xoa']);
    });
  });

  it('có quyền sửa hay xoá → cột hành động: th ẩn thị giác + nút ⋯ aria-haspopup="menu" (không còn cột thường "hanhDong")', async () => {
    await dung(QUYEN_GHI);
    expect(el.querySelector('thead th.o-hanh-dong .core-visually-hidden')?.textContent).toContain(
      'chung.luoi.thaoTac',
    );
    const nut = el.querySelector<HTMLButtonElement>('tbody td.o-hanh-dong button')!;
    expect(nut.getAttribute('aria-haspopup')).toBe('menu');
    expect(nut.getAttribute('aria-expanded')).toBe('false');
    expect(nut.querySelector('core-icon[data-icon="overflow"]')).not.toBeNull();
    expect(el.querySelector('thead th[data-col="hanhDong"]')).toBeNull();
  });

  it('không có khoá sửa lẫn xoá → không cột hành động, kể cả th; không nút "Thêm"', async () => {
    await dung(['core.role.read']);
    expect(el.querySelectorAll('.o-hanh-dong').length).toBe(0);
    expect(nutChinh()).toBeNull();
  });

  /** `--core-layout-toolbar-search-width` (= `--core-size-400`, DESIGN.md §12.4): ô tìm có trần theo token, hẹp thì co theo hàng. */
  it('ô tìm có trần bề rộng theo token --core-layout-toolbar-search-width (ListScreen.md §3)', async () => {
    await dung(QUYEN_GHI);
    const tran = document.createElement('div');
    tran.style.width = 'var(--core-layout-toolbar-search-width)';
    document.body.appendChild(tran);
    const giaTriToken = getComputedStyle(tran).width;
    tran.remove();

    const vung = el.querySelector<HTMLElement>('core-toolbar .vung-tim')!;
    expect(giaTriToken).not.toBe('auto');
    expect(vung.getBoundingClientRect().width).toBeLessThanOrEqual(parseFloat(giaTriToken) + 1);
  });
});
