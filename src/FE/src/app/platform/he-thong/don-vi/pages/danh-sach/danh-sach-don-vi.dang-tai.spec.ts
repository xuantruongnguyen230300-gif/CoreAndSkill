import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import {
  TranslateLoader,
  TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, Subject, of } from 'rxjs';
import type { Mocked } from 'vitest';

import { PagedList } from '../../../../../core/http/paged.model';
import { DonVi } from '../../models/don-vi.model';
import { DonViService } from '../../services/don-vi.service';
import { DanhSachDonViPage } from './danh-sach-don-vi.page';
import { LIST_VIEWS_GIA, PHIEN_GIA } from './danh-sach-don-vi.testing';
import { choHangGiuCho } from '../../../../../shared/components/data-grid/data-grid-host.testing';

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
const TRANG: PagedList<DonVi> = { items: [DON_VI], page: 1, pageSize: 20, totalCount: 1 };

/**
 * DataGrid.md bảng *Trạng thái*, hàng `loading-first`: lần tải đầu thân lưới là các hàng giữ chỗ (`core-skeleton` mỗi
 * ô) trong vùng cuộn, tiêu đề cột đứng yên, `aria-busy` có NGAY; không lớp phủ bận (BusyIndicator đã rời bảng), không
 * ca rỗng hay lỗi. Dữ liệu về thì khung lưới không dời.
 */
describe('DanhSachDonViPage — lần tải đầu: hàng giữ chỗ, không lớp phủ bận', () => {
  let fixture: ComponentFixture<DanhSachDonViPage>;
  let el: HTMLElement;
  let veDuLieu: Subject<PagedList<DonVi>>;

  async function dung(url: string): Promise<void> {
    veDuLieu = new Subject<PagedList<DonVi>>();
    const service: Mocked<Pick<DonViService, 'danhSach'>> = { danhSach: vi.fn() };
    service.danhSach.mockReturnValue(veDuLieu);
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
    await TestBed.inject(Router).navigateByUrl(url);
    fixture = TestBed.createComponent(DanhSachDonViPage);
    el = fixture.nativeElement as HTMLElement;
    document.body.appendChild(el);
    await ve();
  }

  /** Vẽ lại sau một nhịp: lần tải đầu chờ chế độ xem mặc định áp xong (`ViewSet.ready`). */
  async function ve(): Promise<void> {
    fixture.detectChanges();
    await new Promise((r) => setTimeout(r));
    await fixture.whenStable();
    TestBed.tick();
    fixture.detectChanges();
  }

  afterEach(() => {
    veDuLieu.complete();
    el.remove();
  });

  const luoi = (): HTMLElement => el.querySelector<HTMLElement>('core-data-grid')!;
  const hangGiuCho = (): NodeListOf<Element> => el.querySelectorAll('tbody[data-core-loop] tr');

  it('loading-first: data-state, aria-busy có ngay; hàng giữ chỗ với skeleton trong ô; chưa dòng dữ liệu, không ca rỗng/lỗi, không lớp phủ bận', async () => {
    await dung('/');
    expect(luoi().getAttribute('data-state')).toBe('loading-first');
    expect(el.querySelector('core-data-grid table')?.getAttribute('aria-busy')).toBe('true');
    // LW14: giây đầu thân trống; quá trễ `deferredLoading()` mới có hàng giữ chỗ.
    expect(hangGiuCho().length).toBe(0);
    await choHangGiuCho(fixture);
    expect(hangGiuCho().length).toBeGreaterThan(0);
    expect(hangGiuCho()[0].querySelectorAll('core-skeleton').length).toBeGreaterThan(0);
    expect(el.querySelectorAll('tbody tr[data-row]').length).toBe(0);
    expect(el.querySelectorAll('core-data-grid .trang-thai').length).toBe(0);
    expect(el.querySelectorAll('core-busy-indicator').length).toBe(0);
  });

  it('tiêu đề cột và Toolbar có mặt ngay lúc tải lần đầu (không chờ dữ liệu)', async () => {
    await dung('/');
    expect(el.querySelectorAll('thead th').length).toBeGreaterThan(0);
    expect(el.querySelector('core-toolbar core-search')).not.toBeNull();
    expect(el.querySelector('core-toolbar button[data-role="primary"]')).not.toBeNull();
  });

  it('URL mang pageSize=50: lần tải đầu hỏi cỡ 50; hàng giữ chỗ không quá trần của lưới (20)', async () => {
    await dung('/?pageSize=50');
    const service = TestBed.inject(DonViService) as unknown as {
      danhSach: { mock: { lastCall: [{ pageSize: number }] } };
    };
    expect(service.danhSach.mock.lastCall[0].pageSize).toBe(50);
    await choHangGiuCho(fixture);
    expect(hangGiuCho().length).toBe(20);
  });

  it('dữ liệu về: hết aria-busy, dòng hiện, hàng giữ chỗ biến mất; khung lưới giữ nguyên toạ độ và kích thước', async () => {
    await dung('/');
    const truoc = luoi().getBoundingClientRect();

    veDuLieu.next(TRANG);
    await ve();
    expect(luoi().getAttribute('data-state')).toBe('ready');
    expect(el.querySelector('core-data-grid table')?.getAttribute('aria-busy')).toBeNull();
    expect(el.querySelectorAll('tbody tr[data-row]').length).toBe(1);
    expect(hangGiuCho().length).toBe(0);
    const sau = luoi().getBoundingClientRect();
    expect(Math.abs(sau.width - truoc.width)).toBeLessThanOrEqual(1);
    expect(Math.abs(sau.top - truoc.top)).toBeLessThanOrEqual(1);
  });
});
