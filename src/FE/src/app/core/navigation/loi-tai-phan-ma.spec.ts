import { Location } from '@angular/common';
import { provideLocationMocks } from '@angular/common/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  provideRouter,
  Router,
  Routes,
  withNavigationErrorHandler,
  NavigationError,
} from '@angular/router';
import { TranslateService } from '@ngx-translate/core';

import { BEN_HIEN_LOI, type LoiCanHien } from '../hien-loi/ben-hien-loi';
import { laLoiTaiPhanMa, LoiTaiPhanMaService } from './loi-tai-phan-ma';

describe('laLoiTaiPhanMa — mỗi mẫu câu lỗi của trình duyệt một ca', () => {
  it('Chromium: Failed to fetch dynamically imported module', () => {
    const loi = new TypeError(
      'Failed to fetch dynamically imported module: http://localhost:4300/chunk-ABC.js',
    );
    expect(laLoiTaiPhanMa(loi)).toBe(true);
  });

  it('Firefox: error loading dynamically imported module', () => {
    const loi = new TypeError(
      'error loading dynamically imported module: http://localhost:4300/chunk-ABC.js',
    );
    expect(laLoiTaiPhanMa(loi)).toBe(true);
  });

  it('Safari: Importing a module script failed.', () => {
    expect(laLoiTaiPhanMa(new TypeError('Importing a module script failed.'))).toBe(true);
  });

  it('chỉ cần có message dạng chuỗi — không đòi là instance của Error (đa khung iframe)', () => {
    expect(laLoiTaiPhanMa({ message: 'Importing a module script failed.' })).toBe(true);
  });

  it('lỗi khác → false', () => {
    expect(laLoiTaiPhanMa(new Error('Guard ném lỗi bất kỳ'))).toBe(false);
    expect(laLoiTaiPhanMa(new TypeError('x is not a function'))).toBe(false);
  });

  it('không phải lỗi → false, không ném', () => {
    expect(laLoiTaiPhanMa(null)).toBe(false);
    expect(laLoiTaiPhanMa(undefined)).toBe(false);
    expect(laLoiTaiPhanMa('Importing a module script failed.')).toBe(false);
    expect(laLoiTaiPhanMa(42)).toBe(false);
    expect(laLoiTaiPhanMa({ message: 7 })).toBe(false);
  });
});

describe('LoiTaiPhanMaService — Router thật', () => {
  const CHUNK_HONG = () =>
    Promise.reject(
      new TypeError('Failed to fetch dynamically imported module: http://x/chunk-ABC.js'),
    );
  const routes: Routes = [
    { path: 'on', children: [] },
    { path: 'hong', loadComponent: CHUNK_HONG },
    {
      path: 'guard-ne',
      canActivate: [() => Promise.reject(new Error('lỗi của guard'))],
      children: [],
    },
    { path: 'chan', canActivate: [() => false], children: [] },
  ];

  let router: Router;
  let location: Location;
  /** Lỗi gửi qua cổng hiện lỗi của core/ (ADR-0142) — bản hiện thực thật mở hộp, ở đây chỉ ghi lại. */
  let hienRa: LoiCanHien[];
  let service: LoiTaiPhanMaService;
  let loiConLai: unknown[];

  beforeEach(() => {
    loiConLai = [];
    hienRa = [];
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideLocationMocks(),
        // Router.navigate từ chối promise khi NavigationError; handler này giữ cho test thấy lỗi "vẫn tới nơi khác".
        provideRouter(
          routes,
          withNavigationErrorHandler((e: NavigationError) => {
            loiConLai.push(e.error);
          }),
        ),
        {
          provide: TranslateService,
          useValue: { instant: (khoa: string) => `[${khoa}]` },
        },
        { provide: BEN_HIEN_LOI, useValue: { hien: (loi: LoiCanHien) => hienRa.push(loi) } },
      ],
    });
    router = TestBed.inject(Router);
    location = TestBed.inject(Location);
    service = TestBed.inject(LoiTaiPhanMaService);
  });

  it('phần mã hỏng TRƯỚC NavigationEnd đầu → khối toàn trang, thanh địa chỉ giữ URL đích', async () => {
    await router.navigateByUrl('/hong?a=1').catch(() => undefined);

    expect(service.khoiToanTrang()).toBe(true);
    expect(location.path()).toBe('/hong?a=1');
    expect(hienRa.length).toBe(0);
  });

  it('phần mã hỏng SAU NavigationEnd đầu → hộp lỗi kèm nút "Tải lại trang", không khối', async () => {
    await router.navigateByUrl('/on');
    await router.navigateByUrl('/hong').catch(() => undefined);

    expect(service.khoiToanTrang()).toBe(false);
    expect(hienRa.length).toBe(1);
    const [thongBao] = hienRa;
    expect(thongBao.cau).toBe('[loi.CORE.CLIENT.RESOURCE_LOAD_FAILED]');
    expect(thongBao.ma).toBe('CORE.CLIENT.RESOURCE_LOAD_FAILED');
    expect(thongBao.traceId).toBeNull();
    expect(thongBao.hanhDong?.nhan).toBe('[trangLoi.khongTaiDuoc.taiLai]');
  });

  it('nút hành động của hộp lỗi gọi tải lại toàn trang đúng một lần', async () => {
    const taiLai = vi.spyOn(service, 'taiLaiTrang').mockReturnValue(undefined as never);
    await router.navigateByUrl('/on');
    await router.navigateByUrl('/hong').catch(() => undefined);

    hienRa[0].hanhDong?.chay();

    expect(taiLai).toHaveBeenCalledTimes(1);
  });

  it('lỗi KHÁC (guard ném) ở lần điều hướng đầu → không khối, không hộp lỗi', async () => {
    await router.navigateByUrl('/guard-ne').catch(() => undefined);

    expect(service.khoiToanTrang()).toBe(false);
    expect(hienRa.length).toBe(0);
  });

  it('guard trả false ở lần đầu (NavigationCancel) chưa tính là có màn → lần sau hỏng vẫn ra khối', async () => {
    await router.navigateByUrl('/chan');
    await router.navigateByUrl('/hong').catch(() => undefined);

    expect(service.khoiToanTrang()).toBe(true);
  });

  it('không nuốt sự kiện — NavigationError vẫn tới nơi khác đang nghe', async () => {
    await router.navigateByUrl('/hong').catch(() => undefined);

    expect(loiConLai.length).toBe(1);
  });
});
