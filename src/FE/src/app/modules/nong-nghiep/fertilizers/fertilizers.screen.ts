import type { CatalogScreenDef } from '../shared/catalog/models/catalog-screen.model';
import { FERTILIZER_CLASS_OPTIONS } from '../shared/catalog/models/catalog-units';
import {
  MATERIAL_MAX,
  distributionFields,
  ingredientDetailTable,
  ingredientFormRows,
  ingredientSection,
  materialUnitField,
  supplierField,
} from '../shared/catalog/models/material-screen-parts';
import { FERTILIZER_IMPORT_FIELDS } from './models/fertilizer-import';
import type { Fertilizer } from './models/fertilizer.model';
import { FertilizersService } from './services/fertilizers.service';

const k = (path: string): string => `nongNghiep.fertilizers.${path}`;

/**
 * Cấu hình màn Phân bón — `Design/Screens/46-nong-nghiep-danh-muc-vat-tu.md`, mục *Danh sách phân bón*. Một bảng con
 * (*Thành phần*, ô chọn loại bỏ thành phần đã chọn ở dòng khác), mười ba ô nên Thêm / Sửa là TRANG riêng (K4). Phân loại là
 * ô chọn năm giá trị cố định (PB-BR-01). 🚧 KHÔNG có khối *Hình ảnh* (K6): card `fertilizers.md` §1 ghi chưa có hợp đồng tải
 * tệp — `app-file-attachments` đã có ở `shared/` để gắn lại khi đó. Ô tìm khớp mã hay tên (khác thuốc, không khớp thành phần).
 */
export const FERTILIZERS_SCREEN: CatalogScreenDef<Fertilizer> = {
  resource: 'fertilizers',
  i18n: 'fertilizers',
  menuGroupKey: 'menu.nong-nghiep-input-catalog',
  api: FertilizersService,
  formMode: 'page',
  defaultSort: 'code',
  lookups: ['inputSuppliers', 'activeIngredients'],
  columns: [
    { key: 'code', labelKey: k('column.code'), identifier: true, sortable: true, width: '10rem' },
    { key: 'name', labelKey: k('column.name'), grow: true, sortable: true, width: '16rem' },
    {
      key: 'class',
      labelKey: k('column.class'),
      i18nPrefix: 'nongNghiep.fertilizers.class',
      sortable: true,
      width: '14rem',
    },
    { key: 'supplierName', labelKey: k('column.supplier'), sortable: true, width: '16rem' },
    { key: 'source', labelKey: 'nongNghiep.chung.nguon.nhan', kind: 'source', width: '9rem' },
    { key: 'status', labelKey: 'nongNghiep.chung.trangThai.nhan', kind: 'status', width: '10rem' },
  ],
  filters: [
    { key: 'class', labelKey: k('filter.class'), options: FERTILIZER_CLASS_OPTIONS },
    { key: 'supplierId', labelKey: k('filter.supplier'), lookup: 'inputSuppliers' },
  ],
  sections: [
    {
      id: 'basic',
      titleKey: k('form.section.basic'),
      fields: [
        {
          key: 'code',
          type: 'text',
          labelKey: k('form.field.code'),
          required: true,
          maxLength: MATERIAL_MAX.code,
        },
        {
          key: 'name',
          type: 'text',
          labelKey: k('form.field.name'),
          required: true,
          maxLength: MATERIAL_MAX.name,
        },
        {
          key: 'class',
          type: 'select',
          labelKey: k('form.field.class'),
          required: true,
          options: FERTILIZER_CLASS_OPTIONS,
        },
        materialUnitField(k),
        {
          key: 'dosageForm',
          type: 'text',
          labelKey: k('form.field.dosageForm'),
          maxLength: MATERIAL_MAX.dosageForm,
        },
        {
          key: 'color',
          type: 'text',
          labelKey: k('form.field.color'),
          maxLength: MATERIAL_MAX.color,
        },
        ...distributionFields(k),
        supplierField(k),
      ],
    },
    ingredientSection(k),
    {
      id: 'extra',
      titleKey: k('form.section.extra'),
      fields: [
        {
          key: 'citation',
          type: 'text',
          labelKey: k('form.field.citation'),
          maxLength: MATERIAL_MAX.citation,
          span: 'full',
        },
        {
          key: 'description',
          type: 'textarea',
          labelKey: k('form.field.description'),
          maxLength: MATERIAL_MAX.description,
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
    { labelKey: k('form.field.code'), field: 'code' },
    { labelKey: k('form.field.name'), field: 'name' },
    { labelKey: k('form.field.class'), field: 'class', i18nPrefix: 'nongNghiep.fertilizers.class' },
    { labelKey: k('form.field.unit'), field: 'unit', i18nPrefix: 'nongNghiep.chung.donVi' },
    { labelKey: k('form.field.dosageForm'), field: 'dosageForm' },
    { labelKey: k('form.field.color'), field: 'color' },
    {
      labelKey: k('form.field.distributionForm'),
      field: 'distributionForm',
      i18nPrefix: 'nongNghiep.chung.hinhThucLuuHanh',
    },
    { labelKey: k('form.field.originCountry'), field: 'originCountry' },
    { labelKey: k('form.field.supplier'), field: 'supplierName', full: true },
    { labelKey: k('form.field.citation'), field: 'citation', full: true },
    { labelKey: k('form.field.description'), field: 'description', full: true, multiline: true },
  ],
  detailTables: [ingredientDetailTable(k)],
  inUse: [{ param: 'PriceCount', key: k('inUse.byPrices') }],
  importFields: FERTILIZER_IMPORT_FIELDS,
  library: {
    resource: 'fertilizers',
    columns: [
      {
        field: 'class',
        headerKey: k('column.class'),
        i18nPrefix: 'nongNghiep.fertilizers.class',
      },
      { field: 'unit', headerKey: k('form.field.unit'), i18nPrefix: 'nongNghiep.chung.donVi' },
    ],
    filter: { param: 'class', labelKey: k('filter.class'), options: FERTILIZER_CLASS_OPTIONS },
  },
  toFormValue: (r) => ({
    fields: {
      code: r.code,
      name: r.name,
      class: r.class,
      unit: r.unit,
      dosageForm: r.dosageForm,
      color: r.color,
      distributionForm: r.distributionForm,
      originCountry: r.originCountry,
      supplierId: r.supplierId,
      citation: r.citation,
      description: r.description,
      isActive: r.status === 'active',
    },
    rows: { ingredients: ingredientFormRows(r.ingredients) },
  }),
};
