import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';

import { ACTIVE_INGREDIENT_IMPORT_FIELDS } from '../models/active-ingredient-import';
import type { ActiveIngredientDto } from '../models/active-ingredient.dto';
import { mapActiveIngredient } from './active-ingredients.mapper';
import { ActiveIngredientsService } from './active-ingredients.service';

const ok = (data: unknown): object => ({ success: true, data, error: null, traceId: 't' });

const DTO: ActiveIngredientDto = {
  id: 'h1',
  code: 'HC-001',
  name: 'Abamectin',
  materialGroup: 'PESTICIDE',
  materialClass: 'INSECTICIDE',
  citation: null,
  controlStatus: 'RESTRICTED',
  description: null,
  isActive: true,
  source: 'INHERITED',
  libraryKey: 'active-ingredient.hc-001',
  createdAt: null,
  createdBy: null,
  updatedAt: null,
  updatedBy: null,
  version: 'v1',
};

describe('mapActiveIngredient — card active-ingredients.md §1', () => {
  it('nhóm, phân loại, tình trạng kiểm soát giữ nguyên MÃ trên dây; lĩnh vực là hằng crop (máy chủ không lưu)', () => {
    expect(mapActiveIngredient(DTO)).toMatchObject({
      field: 'crop',
      materialGroup: 'PESTICIDE',
      materialClass: 'INSECTICIDE',
      controlStatus: 'RESTRICTED',
      source: 'inherited',
      status: 'active',
    });
  });

  it('ô tuỳ chọn trống giữ null — không đổi thành chuỗi rỗng', () => {
    const r = mapActiveIngredient({
      ...DTO,
      materialGroup: null,
      materialClass: null,
      controlStatus: null,
    });
    expect([r.materialGroup, r.materialClass, r.controlStatus]).toEqual([null, null, null]);
  });
});

describe('ACTIVE_INGREDIENT_IMPORT_FIELDS — cột tệp nhập (K11, card §6)', () => {
  it('bảy cột đúng thứ tự, chỉ mã và tên bắt buộc; không cột Lĩnh vực, Hoạt động', () => {
    expect(ACTIVE_INGREDIENT_IMPORT_FIELDS.map((f) => f.key)).toEqual([
      'code',
      'name',
      'materialGroup',
      'materialClass',
      'citation',
      'controlStatus',
      'description',
    ]);
    expect(ACTIVE_INGREDIENT_IMPORT_FIELDS.filter((f) => f.required).map((f) => f.key)).toEqual([
      'code',
      'name',
    ]);
  });
});

describe('ActiveIngredientsService', () => {
  let service: ActiveIngredientsService;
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
    service = TestBed.inject(ActiveIngredientsService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('get() đọc `nong-nghiep/active-ingredients/<id>` và map; create() gửi thân nguyên vẹn', () => {
    let mot: { materialGroup: string | null } | undefined;
    service.get('h1').subscribe((d) => (mot = d));
    httpMock.expectOne('/nong-nghiep/active-ingredients/h1').flush(ok(DTO));
    expect(mot?.materialGroup).toBe('PESTICIDE');

    service.create({ code: 'A', materialGroup: null }).subscribe();
    const post = httpMock.expectOne('/nong-nghiep/active-ingredients');
    expect(post.request.body).toEqual({
      code: 'A',
      materialGroup: null,
    });
    post.flush(ok({ id: 'h2' }));
  });

  it('importSource() có hai hàm của luồng chung', () => {
    expect(typeof service.importSource(TestBed.inject(TranslateService)).downloadTemplate).toBe(
      'function',
    );
  });
});
