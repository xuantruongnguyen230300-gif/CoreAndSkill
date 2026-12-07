import { FormArray, FormControl } from '@angular/forms';
import type { TranslateService } from '@ngx-translate/core';

import { AGRI_PRODUCTS_SCREEN } from '../../../agri-products/agri-products.screen';
import { CROP_GROUPS_SCREEN } from '../../../crop-groups/crop-groups.screen';
import { CROP_SPECIES_SCREEN } from '../../../crop-species/crop-species.screen';
import type { CatalogRowGroup } from '../models/catalog-form.model';
import {
  addRow,
  buildCatalogForm,
  buildCatalogPayload,
  catalogErrorText,
  firstFieldKey,
} from './catalog-form-group';

/** Bộ dịch giả: trả khoá kèm tham số để thấy câu nào được chọn. */
const NHAN: Record<string, string> = { 'nongNghiep.cropGroups.form.field.code': 'Mã nhóm' };
const translate = {
  instant: (key: string, params?: Record<string, unknown>) =>
    NHAN[key] ?? (params ? `${key}|${JSON.stringify(params)}` : key),
} as unknown as TranslateService;

function set(form: ReturnType<typeof buildCatalogForm>, path: string, value: unknown): void {
  const c = form.get(path);
  c?.setValue(value);
  c?.markAsDirty();
}

describe('buildCatalogForm — dựng form theo cấu hình của màn', () => {
  it('nhóm nuôi trồng (Thêm): đủ bảy ô, Lĩnh vực chọn sẵn Trồng trọt, Hoạt động tick sẵn (CH-BR-02)', () => {
    const form = buildCatalogForm(CROP_GROUPS_SCREEN, 'create');
    expect(Object.keys(form.controls)).toEqual([
      'field',
      'code',
      'name',
      'yieldUnit',
      'baseUnit',
      'description',
      'isActive',
    ]);
    expect(form.get('field')?.value).toBe('CROP');
    expect(form.get('isActive')?.value).toBe(true);
    expect(form.get('code')?.value).toBe('');
  });

  it('sản phẩm: Thêm có khối dòng lặp bắt đầu một dòng và KHÔNG có ô Hoạt động; Sửa có ô mã, tên, đơn vị, không có dòng', () => {
    const them = buildCatalogForm(AGRI_PRODUCTS_SCREEN, 'create');
    expect(Object.keys(them.controls)).toEqual(['cropGroupId', 'cropSpeciesId', 'items']);
    expect((them.get('items') as FormArray).length).toBe(1);

    const sua = buildCatalogForm(AGRI_PRODUCTS_SCREEN, 'edit');
    expect(Object.keys(sua.controls)).toEqual([
      'cropGroupId',
      'cropSpeciesId',
      'code',
      'name',
      'unit',
      'isActive',
    ]);
  });

  it('loài (Sửa): điền ô và các dòng giai đoạn từ giá trị của bản ghi; số ngày null thành chuỗi rỗng', () => {
    const form = buildCatalogForm(CROP_SPECIES_SCREEN, 'edit', {
      fields: { cropGroupId: 'g1', code: 'L1', growthDays: 90, harvestDays: null, isActive: false },
      rows: { stages: [{ name: 'Nảy mầm', description: null }] },
    });
    expect(form.get('growthDays')?.value).toBe('90');
    expect(form.get('harvestDays')?.value).toBe('');
    expect(form.get('isActive')?.value).toBe(false);
    expect(form.get('stages.0.name')?.value).toBe('Nảy mầm');
    expect(form.get('stages.0.description')?.value).toBe('');
  });

  it('firstFieldKey: ô đầu tiên hiện ở chế độ đó', () => {
    expect(firstFieldKey(CROP_GROUPS_SCREEN, 'create')).toBe('field');
    expect(firstFieldKey(AGRI_PRODUCTS_SCREEN, 'create')).toBe('cropGroupId');
  });
});

describe('validator phía client (K3, CH-TB-04)', () => {
  it('ô bắt buộc: chỉ khoảng trắng coi là trống, câu nhập cho ô chữ và câu chọn cho ô chọn', () => {
    const form = buildCatalogForm(CROP_GROUPS_SCREEN, 'create');
    set(form, 'code', '   ');
    expect(catalogErrorText(form.get('code'), true, translate)).toContain(
      'nongNghiep.chung.validation.required|',
    );
    expect(catalogErrorText(form.get('code'), true, translate)).toContain('"tenTruong":"mã nhóm"');

    form.get('yieldUnit')?.markAsTouched();
    expect(catalogErrorText(form.get('yieldUnit'), false, translate)).toContain(
      'nongNghiep.chung.validation.requiredSelect',
    );
  });

  it('chưa chạm và chưa bấm Lưu thì chưa hiện lỗi', () => {
    const form = buildCatalogForm(CROP_GROUPS_SCREEN, 'create');
    expect(catalogErrorText(form.get('code'), false, translate)).toBeNull();
    expect(catalogErrorText(form.get('code'), true, translate)).not.toBeNull();
  });

  it('quá độ dài: câu "Tối đa {{max}} ký tự" mang đúng trần của cột', () => {
    const form = buildCatalogForm(CROP_GROUPS_SCREEN, 'create');
    set(form, 'code', 'x'.repeat(51));
    expect(catalogErrorText(form.get('code'), true, translate)).toContain('"max":50');
  });

  it('số ngày: rỗng hợp lệ; số nguyên 0..100000 hợp lệ; âm, thập phân, quá trần, chữ → câu riêng của màn', () => {
    const form = buildCatalogForm(CROP_SPECIES_SCREEN, 'create');
    const c = form.get('growthDays') as FormControl;
    for (const ok of ['', '0', '90', '100000']) {
      c.setValue(ok);
      expect(c.valid, ok).toBe(true);
    }
    for (const bad of ['-1', '1.5', '100001', 'abc']) {
      c.setValue(bad);
      c.markAsTouched();
      expect(catalogErrorText(c, false, translate), bad).toContain(
        'nongNghiep.cropSpecies.validation.days',
      );
    }
  });

  it('sản phẩm Thêm: chưa có dòng nào thì khối báo câu bắt buộc; thêm lại dòng thì hết', () => {
    const form = buildCatalogForm(AGRI_PRODUCTS_SCREEN, 'create');
    const items = form.get('items') as FormArray<CatalogRowGroup>;
    items.removeAt(0);
    items.markAsTouched();
    expect(catalogErrorText(items, false, translate)).toContain(
      'nongNghiep.agriProducts.validation.rowsRequired',
    );
    addRow(items, AGRI_PRODUCTS_SCREEN.sections[0].rows!);
    expect(items.valid).toBe(false); // dòng mới còn trống, nhưng không còn lỗi của khối
    expect(items.errors).toBeNull();
  });

  it('mã lặp giữa hai dòng: lỗi gắn vào dòng ĐỨNG SAU, không phân biệt hoa thường; sửa dòng trước thì dòng sau cập nhật', () => {
    const form = buildCatalogForm(AGRI_PRODUCTS_SCREEN, 'create');
    const items = form.get('items') as FormArray<CatalogRowGroup>;
    addRow(items, AGRI_PRODUCTS_SCREEN.sections[0].rows!);
    set(form, 'items.0.code', 'sp-1');
    set(form, 'items.1.code', 'SP-1');
    form.markAllAsTouched();
    expect(catalogErrorText(form.get('items.0.code'), false, translate)).toBeNull();
    expect(catalogErrorText(form.get('items.1.code'), false, translate)).toContain(
      'nongNghiep.agriProducts.validation.codeRepeatedInForm',
    );
    expect(catalogErrorText(form.get('items.1.code'), false, translate)).toContain('"code":"SP-1"');

    set(form, 'items.0.code', 'sp-2');
    expect(form.get('items.1.code')?.errors).toBeNull();
  });
});

describe('buildCatalogPayload — thân request (card catalog.md §3–§4)', () => {
  it('nhóm (Thêm): ô chữ cắt khoảng trắng, mô tả rỗng thành null, đủ field của card', () => {
    const form = buildCatalogForm(CROP_GROUPS_SCREEN, 'create');
    set(form, 'code', '  ZZ-001 ');
    set(form, 'name', ' Bản   mới ');
    set(form, 'yieldUnit', 'tan');
    set(form, 'baseUnit', 'ha');
    expect(buildCatalogPayload(CROP_GROUPS_SCREEN, 'create', form)).toEqual({
      field: 'CROP',
      code: 'ZZ-001',
      name: 'Bản   mới',
      yieldUnit: 'tan',
      baseUnit: 'ha',
      description: null,
      isActive: true,
    });
  });

  it('nhóm (Sửa): kèm version; không có version khi Thêm', () => {
    const form = buildCatalogForm(CROP_GROUPS_SCREEN, 'edit');
    expect(buildCatalogPayload(CROP_GROUPS_SCREEN, 'edit', form, 'v-9')['version']).toBe('v-9');
    expect(buildCatalogPayload(CROP_GROUPS_SCREEN, 'create', form, 'v-9')).not.toHaveProperty(
      'version',
    );
  });

  it('loài: số ngày thành số hay null, giai đoạn đi đúng thứ tự thêm, mô tả giai đoạn rỗng thành null', () => {
    const form = buildCatalogForm(CROP_SPECIES_SCREEN, 'create');
    set(form, 'growthDays', '90');
    set(form, 'restDays', '');
    const rows = CROP_SPECIES_SCREEN.sections[2].rows!;
    const stages = form.get('stages') as FormArray<CatalogRowGroup>;
    addRow(stages, rows);
    addRow(stages, rows);
    set(form, 'stages.0.name', 'Nảy mầm');
    set(form, 'stages.1.name', ' Ra hoa ');
    set(form, 'stages.1.description', 'Từ nụ');
    const body = buildCatalogPayload(CROP_SPECIES_SCREEN, 'create', form);
    expect(body['growthDays']).toBe(90);
    expect(body['restDays']).toBeNull();
    expect(body['stages']).toEqual([
      { name: 'Nảy mầm', description: null },
      { name: 'Ra hoa', description: 'Từ nụ' },
    ]);
  });

  it('sản phẩm Thêm: cropSpeciesId ở gốc, dòng trong items, KHÔNG gửi nhóm (chỉ để lọc ô loài) và không gửi isActive (SPN-BR-01)', () => {
    const form = buildCatalogForm(AGRI_PRODUCTS_SCREEN, 'create');
    set(form, 'cropGroupId', 'g1');
    form.get('cropSpeciesId')?.enable();
    set(form, 'cropSpeciesId', 's1');
    set(form, 'items.0.code', 'SP-1');
    set(form, 'items.0.name', 'Tía tô tươi');
    set(form, 'items.0.unit', 'kg');
    expect(buildCatalogPayload(AGRI_PRODUCTS_SCREEN, 'create', form)).toEqual({
      cropSpeciesId: 's1',
      items: [{ code: 'SP-1', name: 'Tía tô tươi', unit: 'kg' }],
    });
  });

  it('sản phẩm Sửa: một dòng phẳng, không có items', () => {
    const form = buildCatalogForm(AGRI_PRODUCTS_SCREEN, 'edit');
    set(form, 'cropSpeciesId', 's1');
    set(form, 'code', 'SP-1');
    set(form, 'name', 'Tía tô');
    set(form, 'unit', 'tan');
    expect(buildCatalogPayload(AGRI_PRODUCTS_SCREEN, 'edit', form, 'v1')).toEqual({
      cropSpeciesId: 's1',
      code: 'SP-1',
      name: 'Tía tô',
      unit: 'tan',
      isActive: true,
      version: 'v1',
    });
  });
});
