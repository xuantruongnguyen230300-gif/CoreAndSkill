import type { CatalogScreenDef } from '../shared/catalog/models/catalog-screen.model';
import { YIELD_UNIT_OPTIONS } from '../shared/catalog/models/catalog-units';
import { CROP_VARIETY_IMPORT_FIELDS } from './models/crop-variety-import';
import { CROP_VARIETY_MAX, type CropVariety } from './models/crop-variety.model';
import { CropVarietiesService } from './services/crop-varieties.service';

const k = (path: string): string => `nongNghiep.cropVarieties.${path}`;

/**
 * Cấu hình màn Giống cây trồng — `Design/Screens/45-nong-nghiep-danh-muc-nuoi-trong.md`, mục *Danh sách giống cây trồng*. Đứng
 * ở nhóm menu *Danh mục vật tư*. Form bảy ô: hộp `md` (K3). 🚧 KHÔNG có khối hình ảnh (K6): card `crop-varieties.md` ghi hình ảnh (GCT-BR-03) chờ tài nguyên tệp đính kèm,
 * làm ở lượt sau — `app-file-attachments` đã có ở `shared/` để gắn lại khi đó (*Cần chốt chung* 7). Nhóm là ô chỉ để lọc ô
 * loài, không gửi lên (GCT-BR-01). Pha 1 chưa có nơi dùng khi xoá (card `crop-varieties.md` §4).
 */
export const CROP_VARIETIES_SCREEN: CatalogScreenDef<CropVariety> = {
  resource: 'crop-varieties',
  i18n: 'cropVarieties',
  menuGroupKey: 'menu.nong-nghiep-input-catalog',
  api: CropVarietiesService,
  formMode: 'dialog',
  dialogSize: 'md',
  defaultSort: 'code',
  lookups: ['cropGroups', 'cropSpecies'],
  columns: [
    { key: 'code', labelKey: k('column.code'), identifier: true, sortable: true, width: '12rem' },
    { key: 'name', labelKey: k('column.name'), grow: true, sortable: true, width: '16rem' },
    {
      key: 'cropSpecies',
      labelKey: k('column.cropSpecies'),
      field: 'cropSpeciesName',
      width: '12rem',
    },
    { key: 'cropGroup', labelKey: k('column.cropGroup'), field: 'cropGroupName', width: '12rem' },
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
          maxLength: CROP_VARIETY_MAX.code,
        },
        {
          key: 'name',
          type: 'text',
          labelKey: k('form.field.name'),
          required: true,
          maxLength: CROP_VARIETY_MAX.name,
        },
        {
          key: 'unit',
          type: 'select',
          labelKey: k('form.field.unit'),
          required: true,
          options: YIELD_UNIT_OPTIONS,
        },
        {
          key: 'description',
          type: 'textarea',
          labelKey: k('form.field.description'),
          maxLength: CROP_VARIETY_MAX.description,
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
    { labelKey: k('form.field.cropGroup'), field: 'cropGroupName' },
    { labelKey: k('form.field.cropSpecies'), field: 'cropSpeciesName' },
    { labelKey: k('form.field.code'), field: 'code' },
    { labelKey: k('form.field.name'), field: 'name' },
    { labelKey: k('form.field.unit'), field: 'unit', i18nPrefix: 'nongNghiep.chung.donVi' },
    { labelKey: k('form.field.description'), field: 'description', full: true, multiline: true },
  ],
  inUse: [{ param: 'PriceCount', key: k('inUse.byPrices') }],
  importFields: CROP_VARIETY_IMPORT_FIELDS,
  library: {
    resource: 'crop-varieties',
    columns: [{ field: 'cropSpeciesName', headerKey: k('column.cropSpecies') }],
    filter: { param: 'cropGroupKey', labelKey: k('filter.cropGroup') },
  },
  toFormValue: (r) => ({
    fields: {
      cropGroupId: r.cropGroupId,
      cropSpeciesId: r.cropSpeciesId,
      code: r.code,
      name: r.name,
      unit: r.unit,
      description: r.description,
      isActive: r.status === 'active',
    },
    rows: {},
  }),
};
