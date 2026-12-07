import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';

import { PATHOGEN_GROUP_OPTIONS } from '../../shared/catalog/models/catalog-units';
import { PATHOGEN_IMPORT_FIELDS } from '../models/pathogen-import';
import type { PathogenDto } from '../models/pathogen.dto';
import { PATHOGENS_SCREEN } from '../pathogens.screen';
import { mapPathogen } from './pathogens.mapper';
import { PathogensService } from './pathogens.service';

const ok = (data: unknown): object => ({ success: true, data, error: null, traceId: 't' });

const DTO: PathogenDto = {
  id: 'p1',
  code: 'TN-001',
  name: 'Nấm Fusarium',
  field: 'CROP',
  scientificName: 'Fusarium oxysporum',
  pathogenGroup: 'FUNGUS',
  citation: null,
  description: 'Mô tả',
  isActive: false,
  source: 'ENTERPRISE',
  libraryKey: null,
  createdAt: null,
  createdBy: null,
  updatedAt: null,
  updatedBy: null,
  version: 'v1',
};

describe('mapPathogen — tác nhân gây hại', () => {
  it('lĩnh vực hạ chữ thường; nhóm giữ mã; ngừng hoạt động thành status inactive', () => {
    expect(mapPathogen(DTO)).toMatchObject({
      field: 'crop',
      pathogenGroup: 'FUNGUS',
      scientificName: 'Fusarium oxysporum',
      status: 'inactive',
      source: 'enterprise',
    });
  });
});

describe('PATHOGENS_SCREEN — cấu hình màn (spec 47)', () => {
  it('tám nhóm tác nhân; nhóm bắt buộc ở form và ở tệp nhập', () => {
    expect(PATHOGEN_GROUP_OPTIONS).toHaveLength(8);
    const fields = PATHOGENS_SCREEN.sections.flatMap((s) => s.fields ?? []);
    expect(fields.find((f) => f.key === 'pathogenGroup')).toMatchObject({
      required: true,
      type: 'select',
    });
    expect(PATHOGEN_IMPORT_FIELDS.filter((f) => f.required).map((f) => f.key)).toEqual([
      'code',
      'name',
      'pathogenGroup',
    ]);
    expect(PATHOGEN_IMPORT_FIELDS.map((f) => f.key)).not.toContain('field');
  });

  it('trang form riêng; thư viện có bộ lọc nhóm tác nhân; nơi dùng là dịch bệnh', () => {
    expect(PATHOGENS_SCREEN.formMode).toBe('page');
    expect(PATHOGENS_SCREEN.library?.filter?.param).toBe('pathogenGroup');
    expect(PATHOGENS_SCREEN.inUse).toEqual([
      { param: 'DiseaseCount', key: 'nongNghiep.pathogens.inUse.byDiseases' },
    ]);
  });
});

describe('PathogensService', () => {
  let service: PathogensService;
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
    service = TestBed.inject(PathogensService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('get() đọc `nong-nghiep/pathogens/<id>` và map', () => {
    let mot: { pathogenGroup: string } | undefined;
    service.get('p1').subscribe((d) => (mot = d));
    httpMock.expectOne('/nong-nghiep/pathogens/p1').flush(ok(DTO));
    expect(mot?.pathogenGroup).toBe('FUNGUS');
  });

  it('importSource() có hai hàm của luồng chung', () => {
    expect(typeof service.importSource(TestBed.inject(TranslateService)).downloadTemplate).toBe(
      'function',
    );
  });
});
