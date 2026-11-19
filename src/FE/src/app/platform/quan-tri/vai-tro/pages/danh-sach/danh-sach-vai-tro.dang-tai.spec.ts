import { provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import {
  TranslateLoader,
  TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { NEVER, Observable, of } from 'rxjs';

import { AuthService } from '../../../../../core/auth/auth.service';
import { VaiTroService } from '../../services/vai-tro.service';
import { DanhSachVaiTroPage } from './danh-sach-vai-tro.page';
import { LIST_VIEWS_GIA } from './danh-sach-vai-tro.testing';
import { choHangGiuCho } from '../../../../../shared/components/data-grid/data-grid-host.testing';

class FakeTranslateLoader extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({});
  }
}

/**
 * DataGrid.md bảng *Trạng thái*, hàng `loading-first` (ADR-0152): lần tải đầu — `<table>` mang `aria-busy`, hàng giữ chỗ
 * trong vùng cuộn có NGAY (không chờ 1 giây, không lớp phủ bận), không dòng dữ liệu, tiêu đề cột giữ nguyên; Pagination
 * bận. Số hàng giữ chỗ là cỡ trang, tối đa 20 (ngân sách DOM, ADR-0146).
 */
describe('DanhSachVaiTroPage — lần tải đầu: hàng giữ chỗ trong vùng cuộn', () => {
  let fixture: ComponentFixture<DanhSachVaiTroPage>;
  let el: HTMLElement;

  async function dung(url: string): Promise<void> {
    const service = { danhSach: vi.fn<VaiTroService['danhSach']>() };
    service.danhSach.mockReturnValue(NEVER);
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
            coQuyen: () => true,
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
    fixture = TestBed.createComponent(DanhSachVaiTroPage);
    el = fixture.nativeElement as HTMLElement;
    document.body.appendChild(el);
    fixture.detectChanges();
    // Lần tải đầu chờ chế độ xem mặc định áp xong (`ViewSet.ready`) — thêm một nhịp.
    await new Promise((r) => setTimeout(r));
    await fixture.whenStable();
    TestBed.tick();
    fixture.detectChanges();
  }

  afterEach(() => el.remove());

  const luoi = (): HTMLElement => el.querySelector<HTMLElement>('core-data-grid')!;
  const hangGiuCho = (): number => el.querySelectorAll('tbody[data-core-loop] tr').length;

  it('lần đầu: `loading-first`, aria-busy có ngay, hàng giữ chỗ hiện sau trễ LW14, không dòng dữ liệu, không lớp phủ bận', async () => {
    await dung('/');
    expect(luoi().getAttribute('data-state')).toBe('loading-first');
    expect(el.querySelector('core-data-grid table')?.getAttribute('aria-busy')).toBe('true');
    expect(hangGiuCho()).toBe(0);
    await choHangGiuCho(fixture);
    expect(hangGiuCho()).toBe(20);
    expect(el.querySelector('tbody[data-core-loop]')?.getAttribute('aria-hidden')).toBe('true');
    expect(el.querySelectorAll('tbody tr[data-row]').length).toBe(0);
    expect(el.querySelector('core-busy-indicator')).toBeNull();
  });

  it('tiêu đề cột giữ nguyên và không ca rỗng/lỗi trong lúc tải lần đầu; Pagination bận', async () => {
    await dung('/');
    expect(el.querySelectorAll('thead th[data-col]').length).toBe(4);
    expect(el.querySelector('core-data-grid .trang-thai')).toBeNull();
    expect(el.querySelector('core-pagination nav')?.getAttribute('aria-busy')).toBe('true');
  });

  it('URL mang pageSize=50: gửi đúng cỡ 50 nhưng hàng giữ chỗ chỉ 20 (ngân sách DOM)', async () => {
    await dung('/?pageSize=50');
    const service = TestBed.inject(VaiTroService) as unknown as {
      danhSach: { mock: { lastCall: [{ pageSize: number }] } };
    };
    expect(service.danhSach.mock.lastCall[0].pageSize).toBe(50);
    await choHangGiuCho(fixture);
    expect(hangGiuCho()).toBe(20);
  });
});
