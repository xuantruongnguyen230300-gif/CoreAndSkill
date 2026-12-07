import type { CatalogScreenDef } from '../shared/catalog/models/catalog-screen.model';
import {
  DAYS_MAX,
  DISTRIBUTION_FORM_OPTIONS,
  PACKAGE_FORM_OPTIONS,
  PESTICIDE_CLASS_OPTIONS,
} from '../shared/catalog/models/catalog-units';
import {
  MATERIAL_MAX,
  distributionFields,
  ingredientDetailTable,
  ingredientFormRows,
  ingredientSection,
  materialUnitField,
  supplierField,
} from '../shared/catalog/models/material-screen-parts';
import { PESTICIDE_IMPORT_FIELDS } from './models/pesticide-import';
import { PESTICIDE_TARGETS_MAX, type Pesticide } from './models/pesticide.model';
import { PesticidesService } from './services/pesticides.service';

const k = (path: string): string => `nongNghiep.pesticides.${path}`;
const DAY_FIELD = {
  type: 'integer',
  max: DAYS_MAX,
  invalidKey: 'nongNghiep.chung.validation.days',
} as const;

/**
 * Cấu hình màn Thuốc bảo vệ thực vật — `Design/Screens/46-nong-nghiep-danh-muc-vat-tu.md`, mục *Danh sách thuốc bảo vệ thực
 * vật*. Hai bảng con và mười ba ô nên Thêm / Sửa là TRANG riêng (K4): bảng *Hoạt chất* (ô chọn loại bỏ hoạt chất đã chọn ở dòng
 * khác) và bảng *Đối tượng phòng trừ* (loài phụ thuộc nhóm CÙNG DÒNG; thời gian cách ly, tái nhập là ngày). 🚧 KHÔNG có khối
 * *Hình ảnh* (K6): card `pesticides.md` §1 ghi chưa có hợp đồng tải tệp — `app-file-attachments` đã có ở `shared/` để gắn
 * lại khi đó. Ô *Dịch bệnh, dịch hại* bắt buộc và lấy danh sách thật từ tài nguyên `diseases` (một trang tối đa 200 mục; dòng đã
 * lưu mà nguồn không còn mang thì ô vẫn hiện `diseaseName` của dòng); cột *Dịch bệnh, dịch hại* của hộp xem đọc `diseaseName`. Ô tìm khớp cả tên hoạt chất (TBV-BR-06, do máy chủ).
 */
export const PESTICIDES_SCREEN: CatalogScreenDef<Pesticide> = {
  resource: 'pesticides',
  i18n: 'pesticides',
  menuGroupKey: 'menu.nong-nghiep-input-catalog',
  api: PesticidesService,
  formMode: 'page',
  defaultSort: 'code',
  lookups: ['inputSuppliers', 'activeIngredients', 'cropGroups', 'cropSpecies', 'diseases'],
  columns: [
    { key: 'code', labelKey: k('column.code'), identifier: true, sortable: true, width: '10rem' },
    { key: 'name', labelKey: k('column.name'), grow: true, sortable: true, width: '16rem' },
    {
      key: 'class',
      labelKey: k('column.class'),
      i18nPrefix: 'nongNghiep.pesticides.class',
      sortable: true,
      width: '14rem',
    },
    {
      key: 'ingredients',
      labelKey: k('column.ingredients'),
      field: 'ingredientsText',
      width: '16rem',
    },
    { key: 'supplierName', labelKey: k('column.supplier'), sortable: true, width: '14rem' },
    {
      key: 'distributionForm',
      labelKey: k('column.distributionForm'),
      i18nPrefix: 'nongNghiep.chung.hinhThucLuuHanh',
      sortable: true,
      width: '13rem',
    },
    { key: 'source', labelKey: 'nongNghiep.chung.nguon.nhan', kind: 'source', width: '9rem' },
    { key: 'status', labelKey: 'nongNghiep.chung.trangThai.nhan', kind: 'status', width: '10rem' },
  ],
  filters: [
    { key: 'class', labelKey: k('filter.class'), options: PESTICIDE_CLASS_OPTIONS },
    { key: 'supplierId', labelKey: k('filter.supplier'), lookup: 'inputSuppliers' },
    {
      key: 'distributionForm',
      labelKey: k('filter.distributionForm'),
      options: DISTRIBUTION_FORM_OPTIONS,
    },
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
          type: 'combobox',
          labelKey: k('form.field.class'),
          required: true,
          options: PESTICIDE_CLASS_OPTIONS,
        },
        materialUnitField(k),
        {
          key: 'dosageForm',
          type: 'text',
          labelKey: k('form.field.dosageForm'),
          maxLength: MATERIAL_MAX.dosageForm,
        },
        {
          key: 'packageForm',
          type: 'select',
          labelKey: k('form.field.packageForm'),
          options: PACKAGE_FORM_OPTIONS,
        },
        ...distributionFields(k),
        supplierField(k),
      ],
    },
    ingredientSection(k),
    {
      id: 'targets',
      titleKey: k('form.section.targets'),
      rows: {
        key: 'targets',
        legendKey: k('form.section.targets'),
        addKey: k('target.add'),
        rowNameKey: k('form.section.targets'),
        min: 0,
        max: PESTICIDE_TARGETS_MAX,
        fields: [
          {
            key: 'cropGroupId',
            type: 'combobox',
            labelKey: k('target.cropGroup'),
            lookup: 'cropGroups',
          },
          {
            key: 'cropSpeciesId',
            type: 'combobox',
            labelKey: k('target.cropSpecies'),
            lookup: 'cropSpecies',
            parentKey: 'cropGroupId',
            parentLabelKey: k('target.cropGroup'),
          },
          {
            key: 'diseaseId',
            type: 'combobox',
            labelKey: k('target.disease'),
            required: true,
            lookup: 'diseases',
            currentLabelField: 'diseaseName',
          },
          { key: 'preHarvestDays', labelKey: k('target.preHarvestDays'), ...DAY_FIELD },
          { key: 'reentryDays', labelKey: k('target.reentryDays'), ...DAY_FIELD },
        ],
      },
    },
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
    { labelKey: k('form.field.class'), field: 'class', i18nPrefix: 'nongNghiep.pesticides.class' },
    { labelKey: k('form.field.unit'), field: 'unit', i18nPrefix: 'nongNghiep.chung.donVi' },
    { labelKey: k('form.field.dosageForm'), field: 'dosageForm' },
    {
      labelKey: k('form.field.packageForm'),
      field: 'packageForm',
      i18nPrefix: 'nongNghiep.chung.donVi',
    },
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
  detailTables: [
    ingredientDetailTable(k),
    {
      titleKey: k('detail.targetsTitle'),
      rowsField: 'targets',
      captionKey: k('detail.targetsCaption'),
      indexLabelKey: 'nongNghiep.chung.cot.soThuTu',
      columns: [
        { labelKey: k('target.cropGroup'), field: 'cropGroupName' },
        { labelKey: k('target.cropSpecies'), field: 'cropSpeciesName' },
        { labelKey: k('target.disease'), field: 'diseaseName' },
        { labelKey: k('target.preHarvestDays'), field: 'preHarvestDays' },
        { labelKey: k('target.reentryDays'), field: 'reentryDays' },
      ],
    },
  ],
  inUse: [{ param: 'PriceCount', key: k('inUse.byPrices') }],
  importFields: PESTICIDE_IMPORT_FIELDS,
  library: {
    resource: 'pesticides',
    columns: [
      {
        field: 'class',
        headerKey: k('column.class'),
        i18nPrefix: 'nongNghiep.pesticides.class',
      },
      { field: 'unit', headerKey: k('form.field.unit'), i18nPrefix: 'nongNghiep.chung.donVi' },
    ],
    filter: { param: 'class', labelKey: k('filter.class'), options: PESTICIDE_CLASS_OPTIONS },
  },
  toFormValue: (r) => ({
    fields: {
      code: r.code,
      name: r.name,
      class: r.class,
      unit: r.unit,
      dosageForm: r.dosageForm,
      packageForm: r.packageForm,
      distributionForm: r.distributionForm,
      originCountry: r.originCountry,
      supplierId: r.supplierId,
      citation: r.citation,
      description: r.description,
      isActive: r.status === 'active',
    },
    rows: {
      ingredients: ingredientFormRows(r.ingredients),
      targets: r.targets.map((t) => ({
        cropGroupId: t.cropGroupId,
        cropSpeciesId: t.cropSpeciesId,
        diseaseId: t.diseaseId,
        preHarvestDays: t.preHarvestDays,
        reentryDays: t.reentryDays,
      })),
    },
  }),
};
