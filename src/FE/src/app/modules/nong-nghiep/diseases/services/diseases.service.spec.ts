import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';

import { DISEASES_SCREEN } from '../diseases.screen';
import { DISEASE_IMPORT_FIELDS } from '../models/disease-import';
import type { DiseaseDto } from '../models/disease.dto';
import { mapDisease } from './diseases.mapper';
import { DiseasesService } from './diseases.service';

const ok = (data: unknown): object => ({ success: true, data, error: null, traceId: 't' });

const DTO: DiseaseDto = {
  id: 'd1',
  code: 'DB-001',
  name: 'Sâu tơ',
  field: 'CROP',
  scientificName: 'Plutella xylostella',
  pathogenId: 'p1',
  pathogenName: 'Bọ trĩ',
  pathogenIsActive: true,
  diseaseLocationId: 'l1',
  diseaseLocationName: 'Lá',
  diseaseLocationIsActive: false,
  legalCategory: 'ZOONOSIS',
  citation: null,
  description: null,
  isActive: true,
  source: 'INHERITED',
  libraryKey: 'disease.db-001',
  createdAt: null,
  createdBy: null,
  updatedAt: null,
  updatedBy: null,
  version: 'v1',
};

describe('mapDisease — dịch bệnh, dịch hại (card diseases.md §1)', () => {
  it('danh sách: tên các loài nối bằng dấu phẩy, không có mảng loài', () => {
    const m = mapDisease({ ...DTO, speciesNames: ['Tía tô', 'Cải xanh'] });
    expect(m.speciesText).toBe('Tía tô, Cải xanh');
    expect(m.species).toEqual([]);
    expect(m.field).toBe('crop');
    expect(m.source).toBe('inherited');
  });

  it('chi tiết: mảng loài cho ô chọn nhiều và cột chữ; không loài thì null (hiện "—")', () => {
    const m = mapDisease({
      ...DTO,
      species: [
        {
          cropSpeciesId: 's1',
          cropSpeciesCode: 'S1',
          cropSpeciesName: 'Tía tô',
          cropSpeciesIsActive: true,
        },
        {
          cropSpeciesId: 's2',
          cropSpeciesCode: 'S2',
          cropSpeciesName: 'Cải cũ',
          cropSpeciesIsActive: false,
        },
      ],
    });
    expect(m.speciesIds).toEqual(['s1', 's2']);
    expect(m.speciesText).toBe('Tía tô, Cải cũ');
    expect(mapDisease(DTO).speciesText).toBeNull();
  });

  it('tác nhân và vị trí mang tên và cờ hoạt động để ô chọn hiện giá trị cũ khi Sửa', () => {
    expect(mapDisease(DTO)).toMatchObject({
      pathogenName: 'Bọ trĩ',
      pathogenIsActive: true,
      diseaseLocationName: 'Lá',
      diseaseLocationIsActive: false,
    });
  });
});

describe('DISEASE_IMPORT_FIELDS — cột tệp nhập (K11)', () => {
  it('ô vô hướng của form Thêm; tác nhân, vị trí ghi bằng mã; không cột loài, ảnh, tài liệu, lĩnh vực', () => {
    expect(DISEASE_IMPORT_FIELDS.map((f) => f.key)).toEqual([
      'code',
      'name',
      'scientificName',
      'pathogenCode',
      'diseaseLocationCode',
      'legalCategory',
      'citation',
      'description',
    ]);
    expect(DISEASE_IMPORT_FIELDS.filter((f) => f.required).map((f) => f.key)).toEqual([
      'code',
      'name',
    ]);
    const phapLy = DISEASE_IMPORT_FIELDS.find((f) => f.key === 'legalCategory');
    expect(phapLy?.type === 'choice' ? phapLy.options : []).toHaveLength(12);
  });
});

describe('DISEASES_SCREEN — cấu hình màn (spec 47)', () => {
  it('trang form riêng; hai ô nhóm chỉ để lọc (không gửi); loài là ô chọn nhiều có cha chỉ thu hẹp', () => {
    expect(DISEASES_SCREEN.formMode).toBe('page');
    const fields = DISEASES_SCREEN.sections.flatMap((s) => s.fields ?? []);
    const by = (key: string) => fields.find((f) => f.key === key)!;
    expect(by('pathogenGroup').submit).toBe(false);
    expect(by('cropGroupId').submit).toBe(false);
    expect(by('speciesIds')).toMatchObject({
      multiple: true,
      softParent: true,
      parentKey: 'cropGroupId',
    });
    expect(by('pathogenId')).toMatchObject({
      softParent: true,
      parentKey: 'pathogenGroup',
      parentField: 'pathogenGroup',
    });
    expect(fields.find((f) => f.key === 'legalCategory')?.options).toHaveLength(12);
  });

  it('nơi dùng khi xoá là thuốc bảo vệ thực vật', () => {
    expect(DISEASES_SCREEN.inUse).toEqual([
      { param: 'PesticideCount', key: 'nongNghiep.diseases.inUse.byPesticides' },
    ]);
  });

  it('toFormValue: ô lọc để trống, loài là mảng id', () => {
    const m = mapDisease({
      ...DTO,
      species: [
        {
          cropSpeciesId: 's1',
          cropSpeciesCode: 'S1',
          cropSpeciesName: 'Tía tô',
          cropSpeciesIsActive: true,
        },
      ],
    });
    const v = DISEASES_SCREEN.toFormValue(m);
    expect(v.fields).toMatchObject({
      pathogenGroup: '',
      cropGroupId: '',
      speciesIds: ['s1'],
      pathogenId: 'p1',
      diseaseLocationId: 'l1',
      field: 'CROP',
    });
  });
});

describe('DiseasesService', () => {
  let service: DiseasesService;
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
    service = TestBed.inject(DiseasesService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('get() đọc `nong-nghiep/diseases/<id>` và map; create gửi nguyên thân', () => {
    let mot: { speciesText: string | null } | undefined;
    service.get('d1').subscribe((d) => (mot = d));
    httpMock.expectOne('/nong-nghiep/diseases/d1').flush(ok({ ...DTO, speciesNames: ['A'] }));
    expect(mot?.speciesText).toBe('A');

    service.create({ code: 'A', speciesIds: ['s1'] }).subscribe();
    const post = httpMock.expectOne('/nong-nghiep/diseases');
    expect(post.request.body).toEqual({
      code: 'A',
      speciesIds: ['s1'],
    });
    post.flush(ok({ id: 'd2' }));
  });

  it('importSource() có hai hàm của luồng chung', () => {
    expect(typeof service.importSource(TestBed.inject(TranslateService)).downloadTemplate).toBe(
      'function',
    );
  });
});
