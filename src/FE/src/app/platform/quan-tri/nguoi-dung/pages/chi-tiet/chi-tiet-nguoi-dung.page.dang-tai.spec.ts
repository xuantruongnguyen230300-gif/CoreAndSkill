import { provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import {
  TranslateLoader,
  TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, Subject, of } from 'rxjs';

import { AuthService } from '../../../../../core/auth/auth.service';
import { VaiTroService } from '../../../vai-tro/services/vai-tro.service';
import { NguoiDung } from '../../models/nguoi-dung.model';
import { NguoiDungService } from '../../services/nguoi-dung.service';
import { ChiTietNguoiDungPage } from './chi-tiet-nguoi-dung.page';

class FakeTranslateLoader extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({});
  }
}

const NGUOI_DUNG: NguoiDung = {
  id: 'u1',
  userName: 'an.nguyen',
  email: 'an@b.vn',
  fullName: 'Nguyễn An',
  roles: [],
  isLocked: false,
  lockoutEnd: null,
  lockedByAdmin: false,
  mustChangePassword: false,
  hasPermissionBypass: false,
  createdAt: null,
  version: 'v-7',
};

/**
 * Screens/10-nguoi-dung.md §Trạng thái màn chi tiết · đang tải (Fiori, 2026-11-11): lớp phủ bận ba chấm trên thân
 * trang khi lần tải đầu quá 1000 ms — KHÔNG khung giữ chỗ; tiêu đề đầu trang vào `loading` cùng mốc; `busy` /
 * `aria-busy` của hai phần theo tải thật. Giữ ngưỡng 1000 ms của bản khung giữ chỗ cũ. Đồng hồ giả khai `toFake`
 * tường minh (ADR-0130).
 */
describe('ChiTietNguoiDungPage — đang tải', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date'] });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  async function dung(service: {
    chiTiet: ReturnType<typeof vi.fn<NguoiDungService['chiTiet']>>;
  }): Promise<ComponentFixture<ChiTietNguoiDungPage>> {
    await TestBed.configureTestingModule({
      imports: [ChiTietNguoiDungPage],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        { provide: NguoiDungService, useValue: service },
        {
          provide: AuthService,
          useValue: { nguoiDung: signal({ id: 'x' }), coQuyen: () => true },
        },
        {
          provide: VaiTroService,
          useValue: { timKiem: vi.fn<VaiTroService['timKiem']>() },
        },
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { paramMap: convertToParamMap({ id: 'u1' }) } },
        },
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(FakeTranslateLoader),
        }),
      ],
    }).compileComponents();
    return TestBed.createComponent(ChiTietNguoiDungPage);
  }

  /** Tiến đồng hồ giả rồi vẽ lại: bộ hẹn giờ của `deferredLoading()` đặt tín hiệu, khung vẽ ở lượt sau. */
  function tien(fixture: ComponentFixture<unknown>, ms: number): void {
    vi.advanceTimersByTime(ms);
    TestBed.tick();
    fixture.detectChanges();
  }

  /** Lớp phủ bận của thân trang đã hiện (qua mốc trễ của `core-busy-indicator`). */
  const lopPhu = (el: HTMLElement): Element | null =>
    el.querySelector(
      '.chi-tiet-nguoi-dung__than core-busy-indicator[data-shown] [role="progressbar"]',
    );

  it('chưa có dữ liệu → hai phần ở trạng thái busy (aria-busy), lớp phủ bận trên thân trang, KHÔNG khung giữ chỗ; thanh neo hiện thật; câu đọc lên qua role=status', async () => {
    const chiTiet = new Subject<NguoiDung>();
    const service = { chiTiet: vi.fn<NguoiDungService['chiTiet']>() };
    service.chiTiet.mockReturnValue(chiTiet);
    const fixture = await dung(service);
    fixture.detectChanges();
    await fixture.whenStable();
    // Lớp phủ bận chỉ hiện khi tải kéo dài quá 1000 ms (Fiori `busyIndicatorDelay`).
    tien(fixture, 1000);

    const el = fixture.nativeElement as HTMLElement;
    const phan = el.querySelectorAll('section.core-object-page-section[aria-busy="true"]');
    expect(phan.length).toBe(2);
    expect(lopPhu(el), 'lớp phủ bận ba chấm hiện sau 1000 ms').not.toBeNull();
    expect(el.querySelectorAll('core-skeleton').length, 'không khung giữ chỗ').toBe(0);
    // Thanh neo hiện thật khi đang tải; phần thông tin giữ nhãn thật, giá trị trống dưới lớp phủ.
    expect(el.querySelectorAll('nav .core-object-page-nav__item').length).toBe(2);
    expect(el.querySelector('#thong-tin dt')?.textContent?.trim()).toBe(
      'nguoiDung.cot.tenDangNhap',
    );
    expect(el.querySelector('[role="status"]')?.textContent?.trim()).toBe('chung.dangTai');
  });

  it('một giây đầu của lần tải đầu: hai phần đã busy (aria-busy) nhưng CHƯA lớp phủ, tiêu đề đầu trang chưa vào loading, chưa câu đọc lên', async () => {
    const chiTiet = new Subject<NguoiDung>();
    const service = { chiTiet: vi.fn<NguoiDungService['chiTiet']>() };
    service.chiTiet.mockReturnValue(chiTiet);
    const fixture = await dung(service);
    fixture.detectChanges();
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;

    tien(fixture, 999);

    expect(el.querySelectorAll('section.core-object-page-section[aria-busy="true"]').length).toBe(
      2,
    );
    expect(lopPhu(el)).toBeNull();
    expect(el.querySelector('core-page-header h1')).not.toBeNull();
    expect(el.querySelector('[role="status"]')?.textContent?.trim()).toBe('');
    // Nhãn thật vẫn có ngay; chỉ giá trị còn trống.
    expect(el.querySelector('#thong-tin dt')?.textContent?.trim()).toBe(
      'nguoiDung.cot.tenDangNhap',
    );

    tien(fixture, 1);

    expect(el.querySelectorAll('core-page-header [data-loading]').length).toBe(1);
    expect(el.querySelector('core-page-header h1')).toBeNull();
    expect(lopPhu(el), 'đúng mốc 1000 ms: lớp phủ bận hiện').not.toBeNull();
    expect(el.querySelectorAll('core-skeleton').length).toBe(0);
    expect(el.querySelector('[role="status"]')?.textContent?.trim()).toBe('chung.dangTai');
  });

  it('tải xong trước một giây → không bao giờ hiện lớp phủ (không nháy), dữ liệu hiện thật', async () => {
    const chiTiet = new Subject<NguoiDung>();
    const service = { chiTiet: vi.fn<NguoiDungService['chiTiet']>() };
    service.chiTiet.mockReturnValue(chiTiet);
    const fixture = await dung(service);
    fixture.detectChanges();
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    tien(fixture, 600);

    chiTiet.next(NGUOI_DUNG);
    chiTiet.complete();
    await fixture.whenStable();
    tien(fixture, 3000);

    expect(lopPhu(el)).toBeNull();
    expect(el.querySelectorAll('core-skeleton').length).toBe(0);
    expect(el.querySelectorAll('section.core-object-page-section[aria-busy="true"]').length).toBe(
      0,
    );
    expect(el.querySelector('app-the-thong-tin-nguoi-dung')).not.toBeNull();
    expect(el.querySelector('[role="status"]')?.textContent?.trim()).toBe('');
  });

  it('tải lại sau thao tác khi đã có dữ liệu → giữ nguyên hai phần, không lớp phủ, không skeleton (Screens/10 §Tải lại)', async () => {
    const lanDau = new Subject<NguoiDung>();
    const lanHai = new Subject<NguoiDung>();
    const service = { chiTiet: vi.fn<NguoiDungService['chiTiet']>() };
    service.chiTiet.mockReturnValueOnce(lanDau).mockReturnValueOnce(lanHai);
    const fixture = await dung(service);
    fixture.detectChanges();
    lanDau.next(NGUOI_DUNG);
    lanDau.complete();
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const theVaiTro = el.querySelector('app-the-vai-tro-nguoi-dung');
    expect(theVaiTro).not.toBeNull();

    // `xong` của store gọi lại đúng đường này sau mỗi lần ghi.
    (fixture.componentInstance as unknown as { thuLaiSauXungDot(): void }).thuLaiSauXungDot();
    fixture.detectChanges();
    await fixture.whenStable();

    expect(service.chiTiet).toHaveBeenCalledTimes(2);
    expect(el.querySelector('app-the-vai-tro-nguoi-dung')).toBe(theVaiTro);
    expect(el.querySelector('app-the-thong-tin-nguoi-dung')).not.toBeNull();
    expect(el.querySelectorAll('core-object-page core-skeleton').length).toBe(0);
    expect(el.querySelectorAll('section.core-object-page-section[aria-busy="true"]').length).toBe(
      0,
    );

    // Dù lần tải lại kéo dài quá một giây vẫn không phủ, không thay bằng skeleton: dữ liệu cũ còn đó.
    tien(fixture, 3000);
    expect(lopPhu(el)).toBeNull();
    expect(el.querySelectorAll('core-skeleton').length).toBe(0);
    expect(el.querySelector('app-the-vai-tro-nguoi-dung')).toBe(theVaiTro);
  });
});
