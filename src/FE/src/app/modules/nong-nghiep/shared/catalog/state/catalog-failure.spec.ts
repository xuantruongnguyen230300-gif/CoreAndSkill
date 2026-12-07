import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  TranslateLoader,
  TranslateService,
  type TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, of } from 'rxjs';

import {
  type ApiFailure,
  ApiFailureError,
  type ApiFieldError,
} from '../../../../../core/http/api-result.model';
import { AGRI_PRODUCTS_SCREEN } from '../../../agri-products/agri-products.screen';
import { CROP_SPECIES_SCREEN } from '../../../crop-species/crop-species.screen';
import { buildCatalogForm, addRow } from './catalog-form-group';
import { applyCatalogFailure, rowFieldErrorKey, withRowKeys } from './catalog-failure';
import type { CatalogRowGroup } from '../models/catalog-form.model';
import type { FormArray } from '@angular/forms';

class Loader extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({
      loi: {
        CORE: { VALIDATION: { REQUIRED: 'Bắt buộc.', INVALID: 'Không hợp lệ.' } },
        NONGNGHIEP: { CATALOG: { CODE_TAKEN: 'Mã {{Code}} đã có.' } },
      },
    });
  }
}

function failure(
  fieldErrors: Record<string, ApiFieldError[]> | null,
  code = 'CORE.VALIDATION.FAILED',
): ApiFailureError {
  const body: ApiFailure = {
    success: false,
    data: null,
    error: { code, type: 'Validation', message: 'm', messageParams: null, fieldErrors },
    traceId: 't',
  };
  return new ApiFailureError(body, 400);
}

const REQUIRED: ApiFieldError = { code: 'CORE.VALIDATION.REQUIRED', messageParams: null };

describe('rowFieldErrorKey — khoá lỗi dòng lặp trên dây → đường dẫn control', () => {
  it('Stages[2].Name → Stages.2.Name; khoá không có chỉ số giữ nguyên', () => {
    expect(rowFieldErrorKey('Stages[2].Name')).toBe('Stages.2.Name');
    expect(rowFieldErrorKey('Items[0].Code')).toBe('Items.0.Code');
    expect(rowFieldErrorKey('Stages[10]')).toBe('Stages.10');
    expect(rowFieldErrorKey('Code')).toBe('Code');
  });

  it('withRowKeys: gộp mã khi hai khoá đổi về cùng một đường; lỗi không có fieldErrors giữ nguyên', () => {
    const err = failure({ 'Items[0].Code': [REQUIRED], 'Items.0.Code': [REQUIRED] });
    expect(withRowKeys(err).body?.error.fieldErrors?.['Items.0.Code']).toHaveLength(2);
    const khong = failure(null);
    expect(withRowKeys(khong)).toBe(khong);
  });
});

describe('applyCatalogFailure — lỗi vào đúng ô của đúng dòng (K14)', () => {
  let translate: TranslateService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(Loader),
        }),
      ],
    });
    translate = TestBed.inject(TranslateService);
  });

  it('Stages[1].Name xuống ô tên của dòng thứ hai; Code xuống ô mã; không còn gì cho khu lỗi chung', () => {
    const form = buildCatalogForm(CROP_SPECIES_SCREEN, 'create');
    const stages = form.get('stages') as FormArray<CatalogRowGroup>;
    addRow(stages, CROP_SPECIES_SCREEN.sections[2].rows!);
    addRow(stages, CROP_SPECIES_SCREEN.sections[2].rows!);

    const chung = applyCatalogFailure(
      form,
      failure({
        'Stages[1].Name': [REQUIRED],
        Code: [{ code: 'NONGNGHIEP.CATALOG.CODE_TAKEN', messageParams: { Code: 'L1' } }],
      }),
      translate,
    );

    expect(chung).toBeNull();
    expect(form.get('stages.1.name')?.errors?.['server']).toEqual(['Bắt buộc.']);
    expect(form.get('stages.0.name')?.errors?.['server']).toBeUndefined();
    expect(form.get('code')?.errors?.['server']).toEqual(['Mã L1 đã có.']);
  });

  it('sản phẩm Thêm: Items[0].Code xuống ô mã của dòng đầu', () => {
    const form = buildCatalogForm(AGRI_PRODUCTS_SCREEN, 'create');
    applyCatalogFailure(form, failure({ 'Items[0].Code': [REQUIRED] }), translate);
    expect(form.get('items.0.code')?.errors?.['server']).toEqual(['Bắt buộc.']);
  });

  it('khoá không khớp control nào: câu của mã đó lên khu lỗi chung, không mất im lặng', () => {
    const form = buildCatalogForm(CROP_SPECIES_SCREEN, 'create');
    const chung = applyCatalogFailure(form, failure({ KhoaLa: [REQUIRED] }), translate);
    expect(chung).toBe('Bắt buộc.');
  });
});
