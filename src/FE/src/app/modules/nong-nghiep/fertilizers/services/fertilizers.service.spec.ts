import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';

import { FERTILIZER_IMPORT_FIELDS } from '../models/fertilizer-import';
import type { FertilizerDto } from '../models/fertilizer.dto';
import { mapFertilizer } from './fertilizers.mapper';
import { FertilizersService } from './fertilizers.service';

const ok = (data: unknown): object => ({ success: true, data, error: null, traceId: 't' });

const DTO: FertilizerDto = {
  id: 'f1',
  code: 'PB-001',
  name: 'Phân hữu cơ vi sinh A',
  class: 'ORGANIC',
  unit: 'kg',
  dosageForm: null,
  color: 'Nâu',
  distributionForm: 'INTERNAL',
  originCountry: 'Việt Nam',
  supplierId: 's1',
  supplierCode: 'DN-001',
  supplierName: 'Công ty Hùng Cường',
  supplierIsActive: false,
  citation: null,
  description: null,
  ingredients: [
    {
      activeIngredientId: 'h1',
      activeIngredientName: 'Đạm (N)',
      content: 46,
      unit: '%',
      isMain: true,
    },
  ],
  isActive: true,
  source: 'ENTERPRISE',
  libraryKey: null,
  createdAt: null,
  createdBy: null,
  updatedAt: null,
  updatedBy: null,
  version: 'v1',
};

describe('mapFertilizer — card fertilizers.md §1', () => {
  it('màu sắc, doanh nghiệp (kèm cờ hoạt động để form Sửa hiện tag), dòng thành phần', () => {
    const f = mapFertilizer(DTO);
    expect(f).toMatchObject({
      class: 'ORGANIC',
      color: 'Nâu',
      distributionForm: 'INTERNAL',
      supplierName: 'Công ty Hùng Cường',
      supplierIsActive: false,
    });
    expect(f.ingredients).toEqual([
      {
        activeIngredientId: 'h1',
        activeIngredientName: 'Đạm (N)',
        content: 46,
        unit: '%',
        isMain: true,
      },
    ]);
  });

  it('danh sách không mang dòng thành phần: mảng rỗng', () => {
    expect(mapFertilizer({ ...DTO, ingredients: undefined }).ingredients).toEqual([]);
  });
});

describe('FERTILIZER_IMPORT_FIELDS — cột tệp nhập (K11, card §6)', () => {
  it('mười một cột đúng thứ tự; doanh nghiệp ghi bằng mã; không cột thành phần, ảnh, dạng đóng gói', () => {
    expect(FERTILIZER_IMPORT_FIELDS.map((f) => f.key)).toEqual([
      'code',
      'name',
      'class',
      'unit',
      'dosageForm',
      'color',
      'distributionForm',
      'originCountry',
      'supplierCode',
      'citation',
      'description',
    ]);
  });
});

describe('FertilizersService', () => {
  let service: FertilizersService;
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
    service = TestBed.inject(FertilizersService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('get() đọc `nong-nghiep/fertilizers/<id>` và map; create() gửi dòng thành phần nguyên vẹn', () => {
    let mot: { ingredients: readonly unknown[] } | undefined;
    service.get('f1').subscribe((d) => (mot = d));
    httpMock.expectOne('/nong-nghiep/fertilizers/f1').flush(ok(DTO));
    expect(mot?.ingredients).toHaveLength(1);

    const body = { code: 'A', ingredients: [{ activeIngredientId: 'h1', unit: '%' }] };
    service.create(body).subscribe();
    const post = httpMock.expectOne('/nong-nghiep/fertilizers');
    expect(post.request.body).toEqual(body);
    post.flush(ok({ id: 'f2' }));
  });

  it('importSource() có hai hàm của luồng chung', () => {
    expect(typeof service.importSource(TestBed.inject(TranslateService)).downloadTemplate).toBe(
      'function',
    );
  });
});
