import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';

import { DISEASE_LOCATIONS_SCREEN } from '../disease-locations.screen';
import { DISEASE_LOCATION_IMPORT_FIELDS } from '../models/disease-location-import';
import type { DiseaseLocationDto } from '../models/disease-location.dto';
import { mapDiseaseLocation } from './disease-locations.mapper';
import { DiseaseLocationsService } from './disease-locations.service';

const ok = (data: unknown): object => ({ success: true, data, error: null, traceId: 't' });

const DTO: DiseaseLocationDto = {
  id: 'l1',
  code: 'VT-001',
  name: 'Lá',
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

describe('mapDiseaseLocation — vị trí gây bệnh', () => {
  it('lĩnh vực là hằng `crop` (máy chủ không lưu — VTG-BR-01)', () => {
    expect(mapDiseaseLocation(DTO)).toMatchObject({
      field: 'crop',
      code: 'VT-001',
      description: null,
    });
  });
});

describe('DISEASE_LOCATIONS_SCREEN — cấu hình màn (spec 47)', () => {
  it('hộp md bốn ô: không ô Lĩnh vực; lĩnh vực chỉ là cột', () => {
    expect(DISEASE_LOCATIONS_SCREEN.formMode).toBe('dialog');
    const keys = DISEASE_LOCATIONS_SCREEN.sections.flatMap((s) => s.fields ?? []).map((f) => f.key);
    expect(keys).toEqual(['code', 'name', 'description', 'isActive']);
    expect(DISEASE_LOCATIONS_SCREEN.columns.map((c) => c.key)).toContain('field');
  });

  it('thư viện không bộ lọc phân loại, không cột phụ; tệp nhập: mã, tên, mô tả', () => {
    expect(DISEASE_LOCATIONS_SCREEN.library?.filter).toBeUndefined();
    expect(DISEASE_LOCATIONS_SCREEN.library?.columns).toEqual([]);
    expect(DISEASE_LOCATION_IMPORT_FIELDS.map((f) => f.key)).toEqual([
      'code',
      'name',
      'description',
    ]);
  });
});

describe('DiseaseLocationsService', () => {
  let service: DiseaseLocationsService;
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
    service = TestBed.inject(DiseaseLocationsService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('get() đọc `nong-nghiep/disease-locations/<id>` và map', () => {
    let mot: { name: string } | undefined;
    service.get('l1').subscribe((d) => (mot = d));
    httpMock.expectOne('/nong-nghiep/disease-locations/l1').flush(ok(DTO));
    expect(mot?.name).toBe('Lá');
  });
});
