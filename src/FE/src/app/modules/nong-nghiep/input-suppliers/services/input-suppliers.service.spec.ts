import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { INPUT_SUPPLIERS_SCREEN } from '../input-suppliers.screen';
import type { InputSupplierDto } from '../models/input-supplier.dto';
import { mapInputSupplier } from './input-suppliers.mapper';
import { InputSuppliersService } from './input-suppliers.service';

const ok = (data: unknown): object => ({ success: true, data, error: null, traceId: 't' });

const DTO: InputSupplierDto = {
  id: 'd1',
  code: 'DN-001',
  name: 'Công ty TNHH Nông nghiệp Hùng Cường',
  address: 'Cần Thơ',
  phone: '+84 292 123456',
  taxCode: null,
  isActive: true,
  source: 'ENTERPRISE',
  libraryKey: null,
  createdAt: null,
  createdBy: null,
  updatedAt: null,
  updatedBy: null,
  version: 'v1',
};

describe('mapInputSupplier — card input-suppliers.md §1', () => {
  it('địa chỉ, điện thoại, mã số thuế (null giữ null)', () => {
    expect(mapInputSupplier(DTO)).toMatchObject({
      address: 'Cần Thơ',
      phone: '+84 292 123456',
      taxCode: null,
      status: 'active',
    });
  });
});

describe('INPUT_SUPPLIERS_SCREEN — khuôn rút gọn', () => {
  it('không Nhập, không Xuất, không thư viện, không bộ lọc riêng, không nguồn dữ liệu', () => {
    expect(INPUT_SUPPLIERS_SCREEN.hasSource).toBe(false);
    expect(INPUT_SUPPLIERS_SCREEN.exportable).toBe(false);
    expect(INPUT_SUPPLIERS_SCREEN.importFields).toBeUndefined();
    expect(INPUT_SUPPLIERS_SCREEN.library).toBeUndefined();
    expect(INPUT_SUPPLIERS_SCREEN.filters).toEqual([]);
  });
});

describe('InputSuppliersService', () => {
  let service: InputSuppliersService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    service = TestBed.inject(InputSuppliersService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('get() đọc `nong-nghiep/input-suppliers/<id>` và map', () => {
    let mot: { address: string | null } | undefined;
    service.get('d1').subscribe((d) => (mot = d));
    httpMock.expectOne('/nong-nghiep/input-suppliers/d1').flush(ok(DTO));
    expect(mot?.address).toBe('Cần Thơ');
  });

  it('không có Nhập (importSource null) và không có hàm xuất (card chỉ có năm endpoint CRUD)', () => {
    expect(service.importSource()).toBeNull();
    expect((service as unknown as { export?: unknown }).export).toBeUndefined();
  });
});
