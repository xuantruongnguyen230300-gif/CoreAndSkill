import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';

import { CROP_VARIETY_IMPORT_FIELDS } from '../models/crop-variety-import';
import type { CropVarietyDto } from '../models/crop-variety.dto';
import { mapCropVariety } from './crop-varieties.mapper';
import { CropVarietiesService } from './crop-varieties.service';

const ok = (data: unknown): object => ({ success: true, data, error: null, traceId: 't' });

const DTO: CropVarietyDto = {
  id: 'v1',
  code: 'GCT-001',
  name: 'Tía tô lá tím',
  unit: 'kg',
  description: 'Mô tả',
  cropSpeciesId: 's1',
  cropSpeciesCode: '00221',
  cropSpeciesName: 'Tía tô',
  cropSpeciesIsActive: true,
  cropGroupId: 'g1',
  cropGroupCode: 'TT01.02',
  cropGroupName: 'Cây rau',
  cropGroupIsActive: true,
  isActive: false,
  source: 'ENTERPRISE',
  libraryKey: null,
  createdAt: null,
  createdBy: null,
  updatedAt: null,
  updatedBy: null,
  version: 'v1',
};

describe('mapCropVariety — card crop-varieties.md §1', () => {
  it('đơn vị, mô tả, loài và nhóm đọc ghép; ngừng hoạt động thành status inactive', () => {
    expect(mapCropVariety(DTO)).toMatchObject({
      unit: 'kg',
      description: 'Mô tả',
      cropSpeciesName: 'Tía tô',
      cropGroupName: 'Cây rau',
      status: 'inactive',
      source: 'enterprise',
    });
  });
});

describe('CROP_VARIETY_IMPORT_FIELDS — cột tệp nhập (K11, card §6)', () => {
  it('mã loài, mã giống, tên, đơn vị tính (bắt buộc) và mô tả; không cột ảnh', () => {
    expect(CROP_VARIETY_IMPORT_FIELDS.map((f) => f.key)).toEqual([
      'cropSpeciesCode',
      'code',
      'name',
      'unit',
      'description',
    ]);
    expect(CROP_VARIETY_IMPORT_FIELDS.filter((f) => !f.required).map((f) => f.key)).toEqual([
      'description',
    ]);
  });
});

describe('CropVarietiesService', () => {
  let service: CropVarietiesService;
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
    service = TestBed.inject(CropVarietiesService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('get() đọc `nong-nghiep/crop-varieties/<id>` và map; ghi không mang trường ảnh nào của service', () => {
    let mot: { cropSpeciesName: string } | undefined;
    service.get('v1').subscribe((d) => (mot = d));
    httpMock.expectOne('/nong-nghiep/crop-varieties/v1').flush(ok(DTO));
    expect(mot?.cropSpeciesName).toBe('Tía tô');

    service.create({ code: 'A' }).subscribe();
    const post = httpMock.expectOne('/nong-nghiep/crop-varieties');
    expect(post.request.body).toEqual({ code: 'A' });
    post.flush(ok({ id: 'v2' }));
  });

  it('importSource() có hai hàm của luồng chung', () => {
    expect(typeof service.importSource(TestBed.inject(TranslateService)).downloadTemplate).toBe(
      'function',
    );
  });
});
