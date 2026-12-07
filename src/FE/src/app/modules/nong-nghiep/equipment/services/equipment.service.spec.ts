import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';

import { EQUIPMENT_UNIT_OPTIONS } from '../../shared/catalog/models/catalog-units';
import { EQUIPMENT_IMPORT_FIELDS } from '../models/equipment-import';
import type { EquipmentDto } from '../models/equipment.dto';
import { mapEquipment } from './equipment.mapper';
import { EquipmentService } from './equipment.service';

const ok = (data: unknown): object => ({ success: true, data, error: null, traceId: 't' });

const DTO: EquipmentDto = {
  id: 'e1',
  code: 'TB-001',
  name: 'Bình xịt điện 16 lít',
  equipmentClass: 'EQUIPMENT_TOOL',
  unit: 'bao',
  description: null,
  isActive: false,
  source: 'ENTERPRISE',
  libraryKey: null,
  createdAt: null,
  createdBy: null,
  updatedAt: null,
  updatedBy: null,
  version: 'v1',
};

describe('mapEquipment — card equipment.md §1', () => {
  it('phân loại, đơn vị là MÃ; ngừng hoạt động thành status inactive', () => {
    expect(mapEquipment(DTO)).toMatchObject({
      equipmentClass: 'EQUIPMENT_TOOL',
      unit: 'bao',
      description: null,
      status: 'inactive',
      source: 'enterprise',
    });
  });
});

describe('đơn vị tính của thiết bị – dụng cụ (TDC-BR-02)', () => {
  it('mười hai giá trị, mã ASCII', () => {
    expect(EQUIPMENT_UNIT_OPTIONS.map((o) => o.value)).toEqual([
      'yen',
      'ta',
      'kg',
      'tan',
      'ml',
      'lit',
      'm3',
      'bao',
      'thung',
      'chai',
      'lo',
      'ong',
    ]);
  });
});

describe('EQUIPMENT_IMPORT_FIELDS — cột tệp nhập (K11, card §6)', () => {
  it('mã, tên, phân loại, đơn vị (bắt buộc) và mô tả; không cột ảnh', () => {
    expect(EQUIPMENT_IMPORT_FIELDS.map((f) => f.key)).toEqual([
      'code',
      'name',
      'equipmentClass',
      'unit',
      'description',
    ]);
    expect(EQUIPMENT_IMPORT_FIELDS.filter((f) => !f.required).map((f) => f.key)).toEqual([
      'description',
    ]);
  });
});

describe('EquipmentService', () => {
  let service: EquipmentService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: TranslateService, useValue: { instant: (k: string) => k, currentLang: 'vi' } },
      ],
    });
    service = TestBed.inject(EquipmentService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('endpoint giữ nguyên chữ `equipment` (card §0): get() đọc `nong-nghiep/equipment/<id>` và map', () => {
    let mot: { unit: string } | undefined;
    service.get('e1').subscribe((d) => (mot = d));
    httpMock.expectOne('/nong-nghiep/equipment/e1').flush(ok(DTO));
    expect(mot?.unit).toBe('bao');
  });

  it('xuất đi `nong-nghiep/equipment/export` kèm tìm kiếm đang xem', () => {
    service.export({ searchText: 'binh' }).subscribe();
    const req = httpMock.expectOne((r) => r.url === '/nong-nghiep/equipment/export');
    expect(req.request.params.get('format')).toBe('xlsx');
    expect(req.request.params.get('searchText')).toBe('binh');
    req.flush(new Blob());
  });
});
