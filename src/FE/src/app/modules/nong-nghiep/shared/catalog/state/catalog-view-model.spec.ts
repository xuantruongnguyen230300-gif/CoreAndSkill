import { CROP_GROUPS_SCREEN } from '../../../crop-groups/crop-groups.screen';
import type { CropGroup } from '../../../crop-groups/models/crop-group.model';
import { CROP_SPECIES_SCREEN } from '../../../crop-species/crop-species.screen';
import type { CropSpecies } from '../../../crop-species/models/crop-species.model';
import { buildCatalogDetail, cellText, toRowView, valueText } from './catalog-view-model';

/** Bộ dịch giả: khoá, kèm tham số nếu có. */
const t = (key: string, params?: object): string =>
  params ? `${key}|${JSON.stringify(params)}` : key;

const NHOM: CropGroup = {
  id: 'g1',
  code: 'TT01.02',
  name: 'Cây rau',
  source: 'inherited',
  status: 'active',
  libraryKey: 'crop-group.tt01.02',
  createdAt: null,
  createdBy: null,
  updatedAt: null,
  updatedBy: null,
  version: 'v1',
  field: 'crop',
  yieldUnit: 'tan',
  baseUnit: 'ha',
  description: null,
};

const LOAI: CropSpecies = {
  ...NHOM,
  id: 's1',
  cropGroupId: 'g1',
  cropGroupCode: 'TT01.02',
  cropGroupName: 'Cây rau',
  cropGroupIsActive: true,
  scientificName: null,
  growthDays: 90,
  harvestDays: null,
  restDays: 0,
  citation: null,
  stageCount: 2,
  stages: [
    { name: 'Nảy mầm', description: 'Gieo đến nảy mầm' },
    { name: 'Ra hoa', description: null },
  ],
};

describe('valueText — chữ của một giá trị (K8: trống là "—", không bao giờ null)', () => {
  it('null, undefined, chuỗi rỗng và chỉ khoảng trắng đều là "—"; số 0 là "0"', () => {
    expect(valueText(null, undefined, t)).toBe('—');
    expect(valueText(undefined, undefined, t)).toBe('—');
    expect(valueText('', undefined, t)).toBe('—');
    expect(valueText('  ', undefined, t)).toBe('—');
    expect(valueText(0, undefined, t)).toBe('0');
  });

  it('có i18nPrefix thì dịch theo mã', () => {
    expect(valueText('tan', 'nongNghiep.chung.donVi', t)).toBe('nongNghiep.chung.donVi.tan');
  });
});

describe('toRowView — dòng lưới', () => {
  it('chữ của cột chữ theo khoá cột (đơn vị dịch, lĩnh vực dịch), bản ghi gốc đi kèm; cột tag không có chữ', () => {
    const row = toRowView(CROP_GROUPS_SCREEN, NHOM, t);
    expect(row['id']).toBe('g1');
    expect(row.record).toBe(NHOM);
    expect(row['code']).toBe('TT01.02');
    expect(row['field']).toBe('nongNghiep.chung.linhVuc.crop');
    expect(row['source']).toBeUndefined();
    expect(row['status']).toBeUndefined();
  });

  it('cột đọc trường khác tên khoá: cột Nhóm cây trồng đọc cropGroupName; tên khoa học trống là "—"', () => {
    const row = toRowView(CROP_SPECIES_SCREEN, LOAI, t);
    expect(row['cropGroup']).toBe('Cây rau');
    expect(row['scientificName']).toBe('—');
    expect(cellText(LOAI, CROP_SPECIES_SCREEN.columns[3], t)).toBe('Cây rau');
  });
});

describe('buildCatalogDetail — hộp xem (K8)', () => {
  it('theo thứ tự mục của màn; mô tả dài full + multiline; số ngày null là "—", số 0 là "0"', () => {
    const view = buildCatalogDetail(CROP_SPECIES_SCREEN, LOAI, t);
    expect(view.items.map((i) => i.text)).toEqual([
      'Cây rau',
      'TT01.02',
      'Cây rau',
      '—',
      'nongNghiep.chung.donVi.tan',
      'nongNghiep.chung.donVi.ha',
      '90',
      '—',
      '0',
      '—',
      '—',
    ]);
    const mota = view.items.at(-1)!;
    expect(mota.full).toBe(true);
    expect(mota.multiline).toBe(true);
  });

  it('bảng giai đoạn: tiêu đề kèm số lượng, cột Số thứ tự theo thứ tự thêm, mô tả trống là "—"', () => {
    const [bang] = buildCatalogDetail(CROP_SPECIES_SCREEN, LOAI, t).tables;
    expect(bang.title).toBe('nongNghiep.cropSpecies.detail.stagesTitle|{"count":2}');
    expect(bang.headers).toEqual([
      'nongNghiep.cropSpecies.detail.stageIndex',
      'nongNghiep.cropSpecies.detail.stageName',
      'nongNghiep.cropSpecies.detail.stageDescription',
    ]);
    expect(bang.rows).toEqual([
      ['1', 'Nảy mầm', 'Gieo đến nảy mầm'],
      ['2', 'Ra hoa', '—'],
    ]);
  });

  it('0 giai đoạn: bảng có tiêu đề (0) và không dòng nào', () => {
    const khong: CropSpecies = { ...LOAI, stages: [] };
    const [bang] = buildCatalogDetail(CROP_SPECIES_SCREEN, khong, t).tables;
    expect(bang.title).toContain('"count":0');
    expect(bang.rows).toEqual([]);
  });

  it('màn không có bảng con: tables rỗng', () => {
    expect(buildCatalogDetail(CROP_GROUPS_SCREEN, NHOM, t).tables).toEqual([]);
  });
});
