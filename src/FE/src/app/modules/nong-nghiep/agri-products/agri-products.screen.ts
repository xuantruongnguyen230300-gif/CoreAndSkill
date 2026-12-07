import type { CatalogScreenDef } from '../shared/catalog/models/catalog-screen.model';
import { YIELD_UNIT_OPTIONS } from '../shared/catalog/models/catalog-units';
import { AGRI_PRODUCT_IMPORT_FIELDS } from './models/agri-product-import';
import { AGRI_PRODUCT_MAX, type AgriProduct } from './models/agri-product.model';
import { AgriProductsService } from './services/agri-products.service';

const k = (path: string): string => `nongNghiep.agriProducts.${path}`;

/**
 * Cấu hình màn Sản phẩm nông nghiệp — `Design/Screens/45-nong-nghiep-danh-muc-nuoi-trong.md`, mục *Danh sách sản phẩm nông
 * nghiệp*. Hộp `lg` (K3 + K5): Thêm nhập nhiều sản phẩm một lần (khối dòng lặp, bắt buộc ≥ 1 dòng, SPN-BR-03) — không có ô
 * Hoạt động; Sửa một sản phẩm kèm ô Hoạt động. Nhóm là ô chỉ để lọc ô loài, KHÔNG gửi lên máy chủ (SPN-BR-01). Pha 1 chưa
 * có nơi dùng khi xoá (card `agri-products.md` §5).
 */
export const AGRI_PRODUCTS_SCREEN: CatalogScreenDef<AgriProduct> = {
  resource: 'agri-products',
  i18n: 'agriProducts',
  menuGroupKey: 'menu.nong-nghiep-agri-catalog',
  api: AgriProductsService,
  formMode: 'dialog',
  dialogSize: 'lg',
  defaultSort: 'code',
  lookups: ['cropGroups', 'cropSpecies'],
  columns: [
    { key: 'code', labelKey: k('column.code'), identifier: true, sortable: true, width: '12rem' },
    { key: 'name', labelKey: k('column.name'), grow: true, sortable: true, width: '16rem' },
    {
      key: 'unit',
      labelKey: k('column.unit'),
      width: '8rem',
      i18nPrefix: 'nongNghiep.chung.donVi',
    },
    {
      key: 'cropSpecies',
      labelKey: k('column.cropSpecies'),
      field: 'cropSpeciesName',
      width: '12rem',
    },
    { key: 'cropGroup', labelKey: k('column.cropGroup'), field: 'cropGroupName', width: '12rem' },
    {
      key: 'field',
      labelKey: k('column.field'),
      width: '9rem',
      i18nPrefix: 'nongNghiep.chung.linhVuc',
    },
    { key: 'source', labelKey: 'nongNghiep.chung.nguon.nhan', kind: 'source', width: '9rem' },
    { key: 'status', labelKey: 'nongNghiep.chung.trangThai.nhan', kind: 'status', width: '10rem' },
  ],
  filters: [
    { key: 'cropGroupId', labelKey: k('filter.cropGroup'), lookup: 'cropGroups' },
    {
      key: 'cropSpeciesId',
      labelKey: k('filter.cropSpecies'),
      lookup: 'cropSpecies',
      parentKey: 'cropGroupId',
    },
  ],
  sections: [
    {
      id: 'basic',
      fields: [
        {
          key: 'cropGroupId',
          type: 'combobox',
          labelKey: k('form.field.cropGroup'),
          required: true,
          lookup: 'cropGroups',
          submit: false,
          currentLabelField: 'cropGroupName',
          currentActiveField: 'cropGroupIsActive',
        },
        {
          key: 'cropSpeciesId',
          type: 'combobox',
          labelKey: k('form.field.cropSpecies'),
          required: true,
          lookup: 'cropSpecies',
          parentKey: 'cropGroupId',
          parentLabelKey: k('form.field.cropGroup'),
          currentLabelField: 'cropSpeciesName',
          currentActiveField: 'cropSpeciesIsActive',
        },
        {
          key: 'code',
          type: 'text',
          labelKey: k('form.field.code'),
          required: true,
          maxLength: AGRI_PRODUCT_MAX.code,
          mode: 'edit',
        },
        {
          key: 'name',
          type: 'text',
          labelKey: k('form.field.name'),
          required: true,
          maxLength: AGRI_PRODUCT_MAX.name,
          mode: 'edit',
        },
        {
          key: 'unit',
          type: 'select',
          labelKey: k('form.field.unit'),
          required: true,
          options: YIELD_UNIT_OPTIONS,
          mode: 'edit',
        },
        {
          key: 'isActive',
          type: 'checkbox',
          labelKey: 'nongNghiep.chung.trangThai.active',
          defaultValue: true,
          span: 'full',
          mode: 'edit',
        },
      ],
      rows: {
        key: 'items',
        legendKey: k('form.rows.title'),
        addKey: k('form.rows.add'),
        rowNameKey: k('form.rows.rowLabel'),
        mode: 'create',
        min: 1,
        max: AGRI_PRODUCT_MAX.items,
        uniqueField: 'code',
        requiredKey: k('validation.rowsRequired'),
        repeatedKey: k('validation.codeRepeatedInForm'),
        fields: [
          {
            key: 'code',
            type: 'text',
            labelKey: k('form.field.code'),
            required: true,
            maxLength: AGRI_PRODUCT_MAX.code,
          },
          {
            key: 'name',
            type: 'text',
            labelKey: k('form.field.name'),
            required: true,
            maxLength: AGRI_PRODUCT_MAX.name,
          },
          {
            key: 'unit',
            type: 'select',
            labelKey: k('form.field.unit'),
            required: true,
            options: YIELD_UNIT_OPTIONS,
          },
        ],
      },
    },
  ],
  detail: [
    { labelKey: k('form.field.code'), field: 'code' },
    { labelKey: k('form.field.name'), field: 'name' },
    { labelKey: k('form.field.unit'), field: 'unit', i18nPrefix: 'nongNghiep.chung.donVi' },
    { labelKey: k('form.field.cropSpecies'), field: 'cropSpeciesName' },
    { labelKey: k('form.field.cropGroup'), field: 'cropGroupName' },
    { labelKey: k('column.field'), field: 'field', i18nPrefix: 'nongNghiep.chung.linhVuc' },
  ],
  inUse: [],
  importFields: AGRI_PRODUCT_IMPORT_FIELDS,
  library: {
    resource: 'agri-products',
    columns: [
      { field: 'unit', headerKey: k('column.unit') },
      { field: 'cropSpeciesName', headerKey: k('column.cropSpecies') },
    ],
    filter: { param: 'cropGroupKey', labelKey: k('filter.cropGroup') },
  },
  toFormValue: (r) => ({
    fields: {
      cropGroupId: r.cropGroupId,
      cropSpeciesId: r.cropSpeciesId,
      code: r.code,
      name: r.name,
      unit: r.unit,
      isActive: r.status === 'active',
    },
    rows: {},
  }),
};
