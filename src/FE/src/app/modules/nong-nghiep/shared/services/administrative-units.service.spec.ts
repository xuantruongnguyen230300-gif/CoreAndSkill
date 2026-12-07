import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { MAN_TU_HIEN_LOI } from '../../../../core/http/api-result.model';
import { AdministrativeUnitsService } from './administrative-units.service';

const ok = (data: unknown): object => ({ success: true, data, error: null, traceId: 't' });

describe('AdministrativeUnitsService — card administrative-units.md §1–§2', () => {
  let service: AdministrativeUnitsService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    service = TestBed.inject(AdministrativeUnitsService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('provinces() GET endpoint không tham số, bóc envelope, giữ mã chuỗi (số 0 đầu), mang cờ tự hiện lỗi', () => {
    let kq: unknown;
    service.provinces().subscribe((d) => (kq = d));
    const req = httpMock.expectOne('/nong-nghiep/administrative-units/provinces');
    expect(req.request.method).toBe('GET');
    expect(req.request.context.get(MAN_TU_HIEN_LOI)).toBe(true);
    req.flush(
      ok([
        { code: '01', name: 'Thành phố Hà Nội' },
        { code: '80', name: 'Tỉnh Tây Ninh' },
      ]),
    );
    expect(kq).toStrictEqual([
      { code: '01', name: 'Thành phố Hà Nội' },
      { code: '80', name: 'Tỉnh Tây Ninh' },
    ]);
  });

  it('wards() gọi đúng đường dẫn của tỉnh; mã tỉnh được mã hoá đường dẫn', () => {
    let kq: unknown;
    service.wards('80').subscribe((d) => (kq = d));
    httpMock
      .expectOne('/nong-nghiep/administrative-units/provinces/80/wards')
      .flush(ok([{ code: '28165', name: 'Xã Phước Lý' }]));
    expect(kq).toStrictEqual([{ code: '28165', name: 'Xã Phước Lý' }]);

    service.wards('a/b').subscribe();
    httpMock.expectOne('/nong-nghiep/administrative-units/provinces/a%2Fb/wards').flush(ok([]));
  });
});
