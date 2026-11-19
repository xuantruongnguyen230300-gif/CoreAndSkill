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
import type { Mocked } from 'vitest';

import { AuthService } from '../../../../../core/auth/auth.service';
import { VaiTroService } from '../../../vai-tro/services/vai-tro.service';
import { NguoiDungService } from '../../services/nguoi-dung.service';
import { DanhSachNguoiDungPage } from './danh-sach-nguoi-dung.page';
import { LIST_VIEWS_GIA } from './danh-sach-nguoi-dung.testing';
import { choHangGiuCho } from '../../../../../shared/components/data-grid/data-grid-host.testing';

class FakeTranslateLoader extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({});
  }
}

/**
 * Design/Screens/10-nguoi-dung.md mục *Trạng thái*, *đang tải — lần đầu* (`loading-first`): `<table>` mang
 * `aria-busy`, hàng giữ chỗ (Skeleton.md) trong vùng cuộn, tiêu đề cột giữ; Toolbar bấm và gõ được, nút chế độ xem hiện
 * ngay. Không có lớp phủ bận trễ một giây.
 */
describe('DanhSachNguoiDungPage — lần tải đầu: hàng giữ chỗ, Toolbar dùng được', () => {
  let fixture: ComponentFixture<DanhSachNguoiDungPage>;
  let el: HTMLElement;
  let service: Mocked<Pick<NguoiDungService, 'danhSach'>>;

  async function dung(url: string): Promise<void> {
    service = { danhSach: vi.fn<NguoiDungService['danhSach']>() };
    service.danhSach.mockReturnValue(NEVER);
    await TestBed.configureTestingModule({
      imports: [DanhSachNguoiDungPage],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        LIST_VIEWS_GIA,
        { provide: NguoiDungService, useValue: service },
        {
          provide: AuthService,
          useValue: {
            nguoiDung: signal({ id: 'x', tenantName: 'Cty A' }),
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
          loader: provideTranslateLoader(FakeTranslateLoader),
        }),
      ],
    }).compileComponents();
    await TestBed.inject(Router).navigateByUrl(url);
    fixture = TestBed.createComponent(DanhSachNguoiDungPage);
    el = fixture.nativeElement as HTMLElement;
    document.body.appendChild(el);
    for (let i = 0; i < 2; i++) {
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
  });

  const hangGiuCho = (): NodeListOf<Element> =>
    el.querySelectorAll('core-data-grid tbody[aria-hidden="true"] tr');

  it('lần đầu: data-state loading-first, aria-busy trên <table>, hàng giữ chỗ, tiêu đề cột đủ; không lớp phủ bận', async () => {
    await dung('/');
    expect(el.querySelector('core-data-grid')?.getAttribute('data-state')).toBe('loading-first');
    expect(el.querySelector('core-data-grid table')?.getAttribute('aria-busy')).toBe('true');
    // LW14: giây đầu thân trống; quá trễ `deferredLoading()` mới có hàng giữ chỗ.
    expect(hangGiuCho().length).toBe(0);
    await choHangGiuCho(fixture);
    expect(hangGiuCho().length).toBeGreaterThan(0);
    expect(hangGiuCho().length).toBeLessThanOrEqual(20);
    expect(hangGiuCho()[0].querySelectorAll('core-skeleton').length).toBeGreaterThan(0);
    expect(el.querySelectorAll('thead th[data-col]')).toHaveLength(6);
    expect(el.querySelectorAll('tbody tr[data-row]')).toHaveLength(0);
    expect(el.querySelector('core-busy-indicator')).toBeNull();
  });

  it('URL mang pageSize=50: lần tải xin đúng cỡ 50; hàng giữ chỗ không quá cỡ trang', async () => {
    await dung('/?pageSize=50');
    expect(service.danhSach.mock.lastCall![0]).toMatchObject({ page: 1, pageSize: 50 });
    await choHangGiuCho(fixture);
    expect(hangGiuCho().length).toBeGreaterThan(0);
    expect(hangGiuCho().length).toBeLessThanOrEqual(50);
  });

  it('đang tải lần đầu, Toolbar vẫn dùng được: ô tìm gõ được, nút chế độ xem hiện ngay; thanh phân trang bận', async () => {
    await dung('/');
    const oTim = el.querySelector<HTMLInputElement>('core-data-grid [role="search"] input')!;
    expect(oTim.disabled).toBe(false);
    expect(oTim.getAttribute('aria-disabled')).not.toBe('true');
    expect(el.querySelector('core-data-grid core-view-manager button')).not.toBeNull();
    expect(el.querySelector('core-pagination nav')?.getAttribute('aria-busy')).toBe('true');
  });
});
