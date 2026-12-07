import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';

import { PESTICIDE_IMPORT_FIELDS } from '../models/pesticide-import';
import type { PesticideDto } from '../models/pesticide.dto';
import { mapPesticide } from './pesticides.mapper';
import { PesticidesService } from './pesticides.service';

const ok = (data: unknown): object => ({ success: true, data, error: null, traceId: 't' });

const DANH_SACH: PesticideDto = {
  id: 'p1',
  code: 'THUOC-001',
  name: 'Thuốc trừ sâu sinh học A',
  class: 'INSECTICIDE',
  unit: 'lit',
  dosageForm: 'Dung dịch',
  packageForm: 'chai',
  distributionForm: 'PUBLISHED',
  originCountry: 'Việt Nam',
  supplierId: 's1',
  supplierCode: 'DN-001',
  supplierName: 'Công ty Hùng Cường',
  supplierIsActive: true,
  citation: null,
  description: null,
  ingredientNames: ['Abamectin', 'Emamectin'],
  isActive: true,
  source: 'ENTERPRISE',
  libraryKey: null,
  createdAt: null,
  createdBy: null,
  updatedAt: null,
  updatedBy: null,
  version: 'v1',
};

const CHI_TIET: PesticideDto = {
  ...DANH_SACH,
  ingredientNames: undefined,
  ingredients: [
    {
      activeIngredientId: 'h1',
      activeIngredientName: 'Abamectin',
      activeIngredientIsActive: true,
      content: 18,
      unit: 'g/l',
      isMain: true,
    },
    { activeIngredientId: 'h2', content: null, unit: '%' },
  ],
  targets: [
    {
      cropGroupId: 'g1',
      cropGroupName: 'Cây rau',
      cropSpeciesId: 's1',
      cropSpeciesName: 'Tía tô',
      diseaseId: 'd1',
      preHarvestDays: 7,
      reentryDays: null,
    },
  ],
};

describe('mapPesticide — card pesticides.md §1', () => {
  it('danh sách: tên hoạt chất nối bằng dấu phẩy cho cột Hoạt chất; chưa có hoạt chất thì null (hiện "—")', () => {
    expect(mapPesticide(DANH_SACH).ingredientsText).toBe('Abamectin, Emamectin');
    expect(mapPesticide({ ...DANH_SACH, ingredientNames: [] }).ingredientsText).toBeNull();
  });

  it('chi tiết: dòng hoạt chất map đủ, cờ chất chính vắng là false, tên vắng là rỗng; cột Hoạt chất dựng từ dòng', () => {
    const p = mapPesticide(CHI_TIET);
    expect(p.ingredients).toEqual([
      {
        activeIngredientId: 'h1',
        activeIngredientName: 'Abamectin',
        content: 18,
        unit: 'g/l',
        isMain: true,
      },
      {
        activeIngredientId: 'h2',
        activeIngredientName: '',
        content: null,
        unit: '%',
        isMain: false,
      },
    ]);
    expect(p.ingredientsText).toBe('Abamectin');
  });

  it('chi tiết: đối tượng phòng trừ giữ id, tên nhóm và loài; tên dịch bệnh chưa có thì null', () => {
    expect(mapPesticide(CHI_TIET).targets).toEqual([
      {
        cropGroupId: 'g1',
        cropGroupName: 'Cây rau',
        cropSpeciesId: 's1',
        cropSpeciesName: 'Tía tô',
        diseaseId: 'd1',
        diseaseName: null,
        preHarvestDays: 7,
        reentryDays: null,
      },
    ]);
  });

  it('bản kế thừa từ thư viện chưa có doanh nghiệp: supplierId null giữ null (form Sửa buộc điền)', () => {
    const p = mapPesticide({
      ...DANH_SACH,
      supplierId: null,
      supplierCode: null,
      supplierName: null,
      supplierIsActive: null,
      source: 'INHERITED',
    });
    expect(p.supplierId).toBeNull();
    expect(p.source).toBe('inherited');
  });
});

describe('PESTICIDE_IMPORT_FIELDS — cột tệp nhập (K11, card §6)', () => {
  it('mười một cột đúng thứ tự; doanh nghiệp ghi bằng mã; không cột hoạt chất, đối tượng phòng trừ, ảnh', () => {
    expect(PESTICIDE_IMPORT_FIELDS.map((f) => f.key)).toEqual([
      'code',
      'name',
      'class',
      'unit',
      'dosageForm',
      'packageForm',
      'distributionForm',
      'originCountry',
      'supplierCode',
      'citation',
      'description',
    ]);
    expect(PESTICIDE_IMPORT_FIELDS.filter((f) => f.required).map((f) => f.key)).toEqual([
      'code',
      'name',
      'class',
      'unit',
      'distributionForm',
      'originCountry',
      'supplierCode',
    ]);
  });
});

describe('PesticidesService', () => {
  let service: PesticidesService;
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
    service = TestBed.inject(PesticidesService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('get() đọc `nong-nghiep/pesticides/<id>` và map hai bảng con; update() gửi toàn bộ dòng cùng version', () => {
    let mot: { ingredients: readonly unknown[]; targets: readonly unknown[] } | undefined;
    service.get('p1').subscribe((d) => (mot = d));
    httpMock.expectOne('/nong-nghiep/pesticides/p1').flush(ok(CHI_TIET));
    expect(mot?.ingredients).toHaveLength(2);
    expect(mot?.targets).toHaveLength(1);

    service.update('p1', { ingredients: [], targets: [], version: 'v1' }).subscribe();
    const req = httpMock.expectOne('/nong-nghiep/pesticides/p1');
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual({ ingredients: [], targets: [], version: 'v1' });
    req.flush(ok(null));
  });

  it('importSource() có hai hàm của luồng chung', () => {
    expect(typeof service.importSource(TestBed.inject(TranslateService)).downloadTemplate).toBe(
      'function',
    );
  });
});
