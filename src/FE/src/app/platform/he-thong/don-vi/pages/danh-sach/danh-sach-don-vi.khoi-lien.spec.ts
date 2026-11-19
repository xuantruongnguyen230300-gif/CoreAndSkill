import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import {
  TranslateLoader,
  TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, of } from 'rxjs';
import type { Mocked } from 'vitest';

import { PagedList } from '../../../../../core/http/paged.model';
import { DonVi } from '../../models/don-vi.model';
import { DonViService } from '../../services/don-vi.service';
import { DanhSachDonViPage } from './danh-sach-don-vi.page';
import { LIST_VIEWS_GIA, PHIEN_GIA } from './danh-sach-don-vi.testing';

class FakeTranslateLoader extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({});
  }
}

const DON_VI: DonVi = {
  id: 'dv-1',
  code: 'ABC',
  name: 'Đơn vị ABC',
  isActive: true,
  createdAt: null,
};

/**
 * Templates/ListScreen.md §2: khối liền — một khung `core-data-grid` gồm Toolbar, vùng cuộn, Pagination; nút chính cùng
 * hàng với ô tìm. Toolbar của màn đơn vị chỉ khai hành động CÓ BE hôm nay (Screens/20-don-vi.md mục *Danh sách đơn
 * vị*): tìm, chế độ xem, "Tạo đơn vị" — không Nhập, Xuất, Cài đặt cột, bộ lọc, hành động hàng loạt, nên không cột chọn.
 */
describe('DanhSachDonViPage — khối danh sách liền, Toolbar gọn, cột hành động', () => {
  let fixture: ComponentFixture<DanhSachDonViPage>;
  let el: HTMLElement;

  beforeEach(async () => {
    const service: Mocked<Pick<DonViService, 'danhSach'>> = { danhSach: vi.fn() };
    service.danhSach.mockReturnValue(
      of({ items: [DON_VI], page: 1, pageSize: 20, totalCount: 1 } as PagedList<DonVi>),
    );
    await TestBed.configureTestingModule({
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
          loader: provideTranslateLoader(FakeTranslateLoader),
        }),
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(DanhSachDonViPage);
    el = fixture.nativeElement as HTMLElement;
    document.body.appendChild(el);
    fixture.detectChanges();
    // Lần tải đầu chờ chế độ xem mặc định áp xong (`ViewSet.ready`) — thêm một nhịp.
    await new Promise((r) => setTimeout(r));
    await fixture.whenStable();
    TestBed.tick();
    fixture.detectChanges();
  });

  afterEach(() => el.remove());

  it('PageHeader chỉ tiêu đề + mô tả; khung lưới có đúng ba phần Toolbar → vùng cuộn → Pagination', () => {
    expect(el.querySelectorAll('core-page-header button, core-page-header a').length).toBe(0);
    const khung = el.querySelector('core-data-grid')!;
    expect(
      [...khung.children].slice(0, 3).map((c) => (c.tagName === 'DIV' ? c.className : c.localName)),
    ).toStrictEqual(['core-toolbar', 'vung-cuon', 'core-pagination']);
  });

  it('Toolbar: ô tìm rồi chế độ xem ở nhóm trái; nút chính "Tạo đơn vị" ở nhóm phải, cùng hàng với ô tìm', () => {
    const thanh = el.querySelector('core-toolbar')!;
    const tim = thanh.querySelector('.vung-tim core-search')!;
    const xem = thanh.querySelector('.vung-xem core-view-manager')!;
    expect(tim.compareDocumentPosition(xem)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    const nut = thanh.querySelector<HTMLButtonElement>('button[data-role="primary"]')!;
    expect(nut.textContent).toContain('donVi.hanhDong.tao');
    expect(nut.querySelector('core-icon')?.getAttribute('data-icon')).toBe('add');
    expect(
      Math.abs(nut.getBoundingClientRect().top - tim.getBoundingClientRect().top),
    ).toBeLessThan(thanh.getBoundingClientRect().height);
  });

  it('Toolbar chỉ khai hành động có BE: không Nhập, Xuất, Cài đặt cột, bộ lọc, chip, nút tràn', () => {
    const thanh = el.querySelector('core-toolbar')!;
    for (const khoa of ['import', 'export', 'overflow']) {
      expect(thanh.querySelector(`[data-role="${khoa}"]`), khoa).toBeNull();
    }
    expect(thanh.querySelector('core-toolbar-columns, [data-role="columns"]')).toBeNull();
    expect(thanh.querySelector('.vung-loc, .vung-chip')).toBeNull();
  });

  it('không hành động hàng loạt → KHÔNG cột chọn: không ô chọn ở tiêu đề lẫn dòng, host không mang data-chon', () => {
    expect(el.querySelector('thead th.o-chon')).toBeNull();
    expect(el.querySelector('tbody td.o-chon, tbody input[type="checkbox"]')).toBeNull();
    expect(el.querySelector('core-data-grid')?.hasAttribute('data-chon')).toBe(false);
    // Cột "Mã đơn vị" (định danh) ghim ngay mép trái khi không có cột chọn.
    expect(getComputedStyle(el.querySelector('tbody th.ghim-hai')!).left).toBe('0px');
  });

  it('cột "Tên đơn vị" là cột grow duy nhất: không tay cầm đổi cỡ; các cột khác có', () => {
    expect(el.querySelector('thead th[data-col="name"] .tay-cam')).toBeNull();
    expect(el.querySelector('thead th[data-col="code"] .tay-cam')).not.toBeNull();
  });

  it('cột hành động là rowActionsTemplate: th ẩn thị giác + nút ⋯ aria-haspopup="menu", mỗi dòng một ô', () => {
    expect(el.querySelector('thead th.o-hanh-dong .core-visually-hidden')?.textContent).toContain(
      'chung.luoi.thaoTac',
    );
    const nut = el.querySelector<HTMLButtonElement>('tbody td.o-hanh-dong button')!;
    expect(nut.getAttribute('aria-haspopup')).toBe('menu');
    expect(nut.getAttribute('aria-expanded')).toBe('false');
    expect(nut.getAttribute('aria-label')).toBe('donVi.menu.moMenu');
  });

  it('hàng một dòng, chữ dài cắt "…": ô không xuống dòng, có text-overflow: ellipsis', () => {
    const o = el.querySelector<HTMLElement>('tbody td[data-col="name"]')!;
    const kieu = getComputedStyle(o);
    expect(kieu.whiteSpace).toBe('nowrap');
    expect(kieu.textOverflow).toBe('ellipsis');
    expect(kieu.overflow).toBe('hidden');
  });

  it('bấm "Tạo đơn vị" ở Toolbar → mở hộp tạo đơn vị', async () => {
    el.querySelector<HTMLButtonElement>('core-toolbar button[data-role="primary"]')!.click();
    for (let i = 0; i < 100 && !document.getElementById('dv-tao-ma'); i++) {
      fixture.detectChanges();
      TestBed.tick();
      await new Promise((r) => setTimeout(r, 20));
    }
    expect(document.getElementById('dv-tao-ma')).not.toBeNull();
  });

  /** Ô tìm có trần theo token `--core-layout-toolbar-search-width` (ListScreen.md §2, hàng công cụ): hẹp thì co theo hàng. */
  it('ô tìm có trần bề rộng theo token --core-layout-toolbar-search-width', () => {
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
