import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { TrungTamExportService } from './trung-tam-export.service';

describe('TrungTamExportService', () => {
  let service: TrungTamExportService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    service = TestBed.inject(TrungTamExportService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('gửi bộ lọc, từ khoá, sắp xếp của danh sách + format=xlsx; KHÔNG page, pageSize, columns, ids', () => {
    service
      .export('/trung-tam/receivables', {
        sortBy: 'billingMonth',
        sortDescending: true,
        searchText: 'an',
        filters: { month: '2026-09-01', status: 'unpaid,partial', classId: '' },
      })
      .subscribe();
    const req = http.expectOne((r) => r.url === '/trung-tam/receivables/export');
    expect(req.request.method).toBe('GET');
    expect(req.request.responseType).toBe('blob');
    expect(req.request.params.keys().sort()).toEqual(
      ['format', 'month', 'searchText', 'sortBy', 'sortDescending', 'status'].sort(),
    );
    expect(req.request.params.get('format')).toBe('xlsx');
    expect(req.request.params.get('sortDescending')).toBe('true');
    expect(req.request.params.get('status')).toBe('unpaid,partial');
    req.flush(new Blob(['x']));
  });

  it('bỏ tham số trống', () => {
    service.export('/trung-tam/classes', {}).subscribe();
    const req = http.expectOne((r) => r.url === '/trung-tam/classes/export');
    expect(req.request.params.keys()).toEqual(['format']);
    req.flush(new Blob(['x']));
  });
});
