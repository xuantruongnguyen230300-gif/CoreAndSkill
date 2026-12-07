import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { MAN_TU_HIEN_LOI } from '../../../../core/http/api-result.model';
import { HouseholdScopeService } from './household-scope.service';

const ok = (data: unknown): object => ({ success: true, data, error: null, traceId: 't' });

describe('HouseholdScopeService — card me-household.md §1', () => {
  let service: HouseholdScopeService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    service = TestBed.inject(HouseholdScopeService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('có liên kết: map đủ năm trường của hộ và nhóm, mang cờ tự hiện lỗi', () => {
    let kq: unknown;
    service.get().subscribe((d) => (kq = d));
    const req = httpMock.expectOne('/nong-nghiep/me/household');
    expect(req.request.method).toBe('GET');
    expect(req.request.context.get(MAN_TU_HIEN_LOI)).toBe(true);
    req.flush(
      ok({
        householdId: 'h1',
        householdCode: 'NH-000123',
        householdName: 'Nguyễn Văn A',
        productionGroupId: 'g1',
        productionGroupName: 'Nhóm lúa Phước Lý',
      }),
    );
    expect(kq).toStrictEqual({
      householdId: 'h1',
      householdCode: 'NH-000123',
      householdName: 'Nguyễn Văn A',
      productionGroupId: 'g1',
      productionGroupName: 'Nhóm lúa Phước Lý',
    });
  });

  it('không liên kết: data null là câu trả lời bình thường, trả null', () => {
    let kq: unknown = 'chua';
    service.get().subscribe((d) => (kq = d));
    httpMock.expectOne('/nong-nghiep/me/household').flush(ok(null));
    expect(kq).toBeNull();
  });
});
