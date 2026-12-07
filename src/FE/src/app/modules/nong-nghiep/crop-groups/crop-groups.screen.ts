import type { CatalogScreenDef } from '../shared/catalog/models/catalog-screen.model';
import {
  BASE_UNIT_OPTIONS,
  FIELD_OPTIONS,
  YIELD_UNIT_OPTIONS,
} from '../shared/catalog/models/catalog-units';
import { CROP_GROUP_MAX, type CropGroup } from './models/crop-group.model';
import { CropGroupsService } from './services/crop-groups.service';

const k = (path: string): string => `nongNghiep.cropGroups.${path}`;

/**
 * Cấu hình màn Nhóm nuôi trồng — `Design/Screens/45-nong-nghiep-danh-muc-nuoi-trong.md`, mục *Danh sách nhóm nuôi trồng*. Form
 * ngắn nên Thêm / Sửa là hộp `md` (K3). KHÔNG có Nhập; có *Thêm từ hệ thống* và Xuất. Nơi dùng khi xoá: loài, sản phẩm
 * (card `crop-groups.md` §4); dịch bệnh thêm khi pha dịch bệnh có bảng.
 */
export const CROP_GROUPS_SCREEN: CatalogScreenDef<CropGroup> = {
  resource: 'crop-groups',
  i18n: 'cropGroups',
  menuGroupKey: 'menu.nong-nghiep-agri-catalog',
  api: CropGroupsService,
  formMode: 'dialog',
  dialogSize: 'md',
  defaultSort: 'code',
  lookups: [],
  columns: [
    { key: 'code', labelKey: k('column.code'), identifier: true, sortable: true, width: '10rem' },
    { key: 'name', labelKey: k('column.name'), grow: true, sortable: true, width: '16rem' },
    {
      key: 'field',
      labelKey: k('column.field'),
      width: '9rem',
      i18nPrefix: 'nongNghiep.chung.linhVuc',
    },
    { key: 'source', labelKey: 'nongNghiep.chung.nguon.nhan', kind: 'source', width: '9rem' },
    { key: 'status', labelKey: 'nongNghiep.chung.trangThai.nhan', kind: 'status', width: '10rem' },
  ],
  filters: [],
  sections: [
    {
      id: 'basic',
      fields: [
        {
          key: 'field',
          type: 'select',
          labelKey: k('form.field.field'),
          required: true,
          options: FIELD_OPTIONS,
          defaultValue: 'CROP',
        },
        {
          key: 'code',
          type: 'text',
          labelKey: k('form.field.code'),
          required: true,
          maxLength: CROP_GROUP_MAX.code,
        },
        {
          key: 'name',
          type: 'text',
          labelKey: k('form.field.name'),
          required: true,
          maxLength: CROP_GROUP_MAX.name,
          span: 'full',
        },
        {
          key: 'yieldUnit',
          type: 'select',
          labelKey: k('form.field.yieldUnit'),
          required: true,
          options: YIELD_UNIT_OPTIONS,
        },
        {
          key: 'baseUnit',
          type: 'select',
          labelKey: k('form.field.baseUnit'),
          required: true,
          options: BASE_UNIT_OPTIONS,
        },
        {
          key: 'description',
          type: 'textarea',
          labelKey: k('form.field.description'),
          maxLength: CROP_GROUP_MAX.description,
          counter: true,
          span: 'full',
        },
        {
          key: 'isActive',
          type: 'checkbox',
          labelKey: 'nongNghiep.chung.trangThai.active',
          defaultValue: true,
          span: 'full',
        },
      ],
    },
  ],
  detail: [
    { labelKey: k('form.field.field'), field: 'field', i18nPrefix: 'nongNghiep.chung.linhVuc' },
    { labelKey: k('form.field.code'), field: 'code' },
    { labelKey: k('form.field.name'), field: 'name' },
    {
      labelKey: k('form.field.yieldUnit'),
      field: 'yieldUnit',
      i18nPrefix: 'nongNghiep.chung.donVi',
    },
    { labelKey: k('form.field.baseUnit'), field: 'baseUnit', i18nPrefix: 'nongNghiep.chung.donVi' },
    { labelKey: k('form.field.description'), field: 'description', full: true, multiline: true },
  ],
  inUse: [
    { param: 'SpeciesCount', key: k('inUse.bySpecies') },
    { param: 'ProductCount', key: k('inUse.byProducts') },
    { param: 'DiseaseCount', key: k('inUse.byDiseases') },
  ],
  library: { resource: 'crop-groups', columns: [] },
  toFormValue: (r) => ({
    fields: {
      field: r.field.toUpperCase(),
      code: r.code,
      name: r.name,
      yieldUnit: r.yieldUnit,
      baseUnit: r.baseUnit,
      description: r.description,
      isActive: r.status === 'active',
    },
    rows: {},
  }),
};
