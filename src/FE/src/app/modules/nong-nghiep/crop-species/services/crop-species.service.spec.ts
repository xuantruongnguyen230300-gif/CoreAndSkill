import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';

import { CROP_SPECIES_IMPORT_FIELDS } from '../models/crop-species-import';
import type { CropSpeciesDto } from '../models/crop-species.dto';
import { mapCropSpecies } from './crop-species.mapper';
import { CropSpeciesService } from './crop-species.service';

const ok = (data: unknown): object => ({ success: true, data, error: null, traceId: 't' });

const BASE: CropSpeciesDto = {
  id: 's1',
  code: '00556',
  name: 'Thuốc dòi',
  cropGroupId: 'g1',
  cropGroupCode: 'TT01.02',
  cropGroupName: 'Cây rau',
  cropGroupIsActive: false,
  scientificName: 'Pouzolzia zeylanica',
  yieldUnit: 'tan',
  baseUnit: 'ha',
  growthDays: 90,
  harvestDays: null,
  restDays: null,
  citation: null,
  description: null,
  isActive: true,
  source: 'ENTERPRISE',
  libraryKey: null,
  createdAt: null,
  createdBy: null,
  updatedAt: null,
  updatedBy: null,
  version: 'v1',
};

describe('mapCropSpecies — card crop-species.md §1', () => {
  it('danh sách mang stageCount, không có stages: stages là mảng rỗng', () => {
    const m = mapCropSpecies({ ...BASE, stageCount: 3 });
    expect(m.stageCount).toBe(3);
    expect(m.stages).toEqual([]);
    expect(m.cropGroupName).toBe('Cây rau');
    expect(m.cropGroupIsActive).toBe(false);
    expect(m.harvestDays).toBeNull();
  });

  it('chi tiết mang stages đúng thứ tự (sortOrder bị bỏ, thứ tự mảng là thứ tự giai đoạn); stageCount lấy từ độ dài', () => {
    const m = mapCropSpecies({
      ...BASE,
      stages: [
        { sortOrder: 1, name: 'Nảy mầm', description: 'Gieo' },
        { sortOrder: 2, name: 'Ra hoa', description: null },
      ],
    });
    expect(m.stages).toEqual([
      { name: 'Nảy mầm', description: 'Gieo' },
      { name: 'Ra hoa', description: null },
    ]);
    expect(m.stageCount).toBe(2);
  });
});

describe('CROP_SPECIES_IMPORT_FIELDS — cột tệp nhập (K11, card §6)', () => {
  it('đúng thứ tự cột của card; bắt buộc: nhóm, mã, tên, hai đơn vị; không cột giai đoạn, không cột Hoạt động', () => {
    expect(CROP_SPECIES_IMPORT_FIELDS.map((f) => f.key)).toEqual([
      'cropGroupCode',
      'code',
      'name',
      'scientificName',
      'yieldUnit',
      'baseUnit',
      'growthDays',
      'harvestDays',
      'restDays',
      'citation',
      'description',
    ]);
    expect(CROP_SPECIES_IMPORT_FIELDS.filter((f) => f.required).map((f) => f.key)).toEqual([
      'cropGroupCode',
      'code',
      'name',
      'yieldUnit',
      'baseUnit',
    ]);
    expect(CROP_SPECIES_IMPORT_FIELDS.map((f) => f.key)).not.toContain('stages');
  });

  it('ô đơn vị là danh sách cố định ghi mã trên dây; số ngày là số', () => {
    const don = CROP_SPECIES_IMPORT_FIELDS.find((f) => f.key === 'yieldUnit');
    expect(don?.type).toBe('choice');
    expect(don && 'options' in don ? don.options.map((o) => o.code) : []).toEqual([
      'kg',
      'ta',
      'tan',
      'yen',
    ]);
    expect(CROP_SPECIES_IMPORT_FIELDS.find((f) => f.key === 'growthDays')?.type).toBe('number');
  });
});

describe('CropSpeciesService', () => {
  let service: CropSpeciesService;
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
    service = TestBed.inject(CropSpeciesService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('get(): đọc chi tiết và map giai đoạn; update gửi stages trong thân PUT', () => {
    let mot: { stages: unknown[] } | undefined;
    service.get('s1').subscribe((d) => (mot = d as unknown as { stages: unknown[] }));
    httpMock
      .expectOne('/nong-nghiep/crop-species/s1')
      .flush(ok({ ...BASE, stages: [{ sortOrder: 1, name: 'A', description: null }] }));
    expect(mot?.stages).toHaveLength(1);

    service.update('s1', { stages: [], version: 'v1' }).subscribe();
    const put = httpMock.expectOne('/nong-nghiep/crop-species/s1');
    expect(put.request.method).toBe('PUT');
    expect(put.request.body).toEqual({ stages: [], version: 'v1' });
    put.flush(ok(null));
  });

  it('có nguồn nhập tệp (loài có Nhập): trả hai hàm của luồng chung', () => {
    const source = service.importSource(TestBed.inject(TranslateService));
    expect(typeof source.downloadTemplate).toBe('function');
    expect(typeof source.execute).toBe('function');
  });
});
