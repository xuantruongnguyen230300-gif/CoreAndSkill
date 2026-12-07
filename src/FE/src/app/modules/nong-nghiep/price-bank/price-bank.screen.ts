import type { CatalogScreenDef } from '../shared/catalog/models/catalog-screen.model';
import {
  PRICE_CLASS_BY_GROUP,
  PRICE_GROUP_OPTIONS,
  UNIT_PRICE_MAX,
} from '../shared/catalog/models/catalog-units';
import { PRICE_ITEM_IMPORT_FIELDS } from './models/price-item-import';
import { PRICE_ITEM_MAX, type PriceItem } from './models/price-item.model';
import { PriceBankService } from './services/price-bank.service';

const k = (path: string): string => `nongNghiep.priceBank.${path}`;
/** Phân loại vật tư thuộc một trong ba miền (thuốc, phân bón, thiết bị): dịch bằng tiền tố đầu tiên có khoá. */
const CLASS_PREFIXES = [
  'nongNghiep.pesticides.class',
  'nongNghiep.fertilizers.class',
  'nongNghiep.equipment.class',
] as const;
/** Ba ô của vật tư (nhóm, mã, tên) khoá đúng một lần ở Sửa; chỉ đơn giá, ghi chú, hoạt động sửa được (NHG-AC-03.2). */
const GROUP_KEY = 'materialGroup';

/**
 * Cấu hình màn Ngân hàng giá — `Design/Screens/48-nong-nghiep-ngan-hang-gia.md`. Hộp `md` (K3). KHÔNG *Nguồn dữ liệu*, KHÔNG
 * *Thêm từ hệ thống*, KHÔNG hộp "đang được dùng", KHÔNG thẻ Nhân công (NHG-BR-06). Mã và tên là của VẬT TƯ: hai ô `Combobox`
 * (Mã, Tên) cùng chọn một vật tư của nhóm, đồng bộ nhau; phân loại chỉ thu hẹp hai ô đó; đơn vị tính và doanh nghiệp là ô chỉ
 * đọc suy ra từ vật tư (NHG-BR-04). Ở form Sửa chỉ đơn giá, ghi chú, hoạt động sửa được. Vật tư đã có giá không liệt kê ở form
 * Thêm (NHG-BR-02, so với một trang tối đa 200 dòng giá; máy chủ chặn phần còn lại). Hình dạng trên dây theo card `price-bank.md`: PUT chỉ nhận
 * đơn giá, ghi chú, hoạt động (nhóm, vật tư gửi kèm thì máy chủ bỏ qua).
 */
export const PRICE_BANK_SCREEN: CatalogScreenDef<PriceItem> = {
  resource: 'price-bank',
  i18n: 'priceBank',
  menuGroupKey: 'menu.nong-nghiep-other-catalog',
  api: PriceBankService,
  formMode: 'dialog',
  dialogSize: 'md',
  defaultSort: 'code',
  lookups: ['materials'],
  hasSource: false,
  columns: [
    { key: 'code', labelKey: k('column.code'), identifier: true, sortable: true, width: '12rem' },
    {
      key: 'name',
      labelKey: k('column.name'),
      grow: true,
      sortable: true,
      width: '18rem',
      badge: { field: 'materialInactive', tone: 'warning', labelKey: k('materialInactive') },
    },
    {
      key: 'materialGroup',
      labelKey: k('column.materialGroup'),
      i18nPrefix: 'nongNghiep.priceBank.group',
      sortable: true,
      width: '14rem',
    },
    {
      key: 'materialClass',
      labelKey: k('column.materialClass'),
      i18nPrefix: CLASS_PREFIXES,
      sortable: true,
      width: '14rem',
    },
    {
      key: 'unit',
      labelKey: k('column.unit'),
      i18nPrefix: 'nongNghiep.chung.donVi',
      sortable: true,
      width: '8rem',
    },
    {
      key: 'unitPrice',
      labelKey: k('column.unitPrice'),
      format: 'money',
      align: 'end',
      sortable: true,
      width: '11rem',
    },
    { key: 'status', labelKey: 'nongNghiep.chung.trangThai.nhan', kind: 'status', width: '10rem' },
  ],
  filters: [
    { key: GROUP_KEY, labelKey: k('filter.materialGroup'), options: PRICE_GROUP_OPTIONS },
    {
      key: 'materialClass',
      labelKey: k('filter.materialClass'),
      optionsByParent: PRICE_CLASS_BY_GROUP,
      parentKey: GROUP_KEY,
    },
  ],
  sections: [
    {
      id: 'basic',
      fields: [
        {
          key: GROUP_KEY,
          type: 'select',
          labelKey: k('form.field.materialGroup'),
          required: true,
          options: PRICE_GROUP_OPTIONS,
          readonlyInEdit: true,
          keepOnNew: true,
        },
        {
          key: 'materialClass',
          type: 'combobox',
          labelKey: k('form.field.materialClass'),
          optionsByParent: PRICE_CLASS_BY_GROUP,
          parentKey: GROUP_KEY,
          parentLabelKey: k('form.field.materialGroup'),
          submit: false,
          readonlyInEdit: true,
          keepOnNew: true,
        },
        {
          key: 'materialId',
          type: 'combobox',
          labelKey: k('form.field.code'),
          required: true,
          lookup: 'materials',
          optionLabel: 'code',
          parentKey: GROUP_KEY,
          parentField: 'materialGroup',
          parentLabelKey: k('form.field.materialGroup'),
          narrowBy: { key: 'materialClass', field: 'materialClass' },
          readonlyInEdit: true,
          keepOnNew: false,
          currentLabelField: 'code',
          currentActiveField: 'materialIsActive',
        },
        {
          key: 'materialIdByName',
          type: 'combobox',
          labelKey: k('form.field.name'),
          required: true,
          lookup: 'materials',
          optionLabel: 'name',
          parentKey: GROUP_KEY,
          parentField: 'materialGroup',
          parentLabelKey: k('form.field.materialGroup'),
          narrowBy: { key: 'materialClass', field: 'materialClass' },
          mirrorOf: 'materialId',
          toastName: true,
          submit: false,
          readonlyInEdit: true,
          currentIdField: 'materialId',
          currentLabelField: 'name',
          currentActiveField: 'materialIsActive',
        },
        {
          key: 'unit',
          type: 'derived',
          labelKey: k('form.field.unit'),
          derive: {
            from: 'materialId',
            attr: 'unit',
            lookup: 'materials',
            i18nPrefix: 'nongNghiep.chung.donVi',
            recordField: 'unit',
          },
        },
        {
          key: 'supplierName',
          type: 'derived',
          labelKey: k('form.field.supplier'),
          derive: {
            from: 'materialId',
            attr: 'supplierName',
            lookup: 'materials',
            recordField: 'supplierName',
          },
        },
        {
          key: 'unitPrice',
          type: 'integer',
          labelKey: k('form.field.unitPrice'),
          required: true,
          defaultValue: '0',
          max: UNIT_PRICE_MAX,
          invalidKey: k('validation.unitPrice'),
        },
        {
          key: 'note',
          type: 'textarea',
          labelKey: k('form.field.note'),
          maxLength: PRICE_ITEM_MAX.note,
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
    {
      labelKey: k('form.field.materialGroup'),
      field: 'materialGroup',
      i18nPrefix: 'nongNghiep.priceBank.group',
    },
    { labelKey: k('form.field.materialClass'), field: 'materialClass', i18nPrefix: CLASS_PREFIXES },
    { labelKey: k('form.field.code'), field: 'code' },
    { labelKey: k('form.field.name'), field: 'name' },
    { labelKey: k('form.field.unit'), field: 'unit', i18nPrefix: 'nongNghiep.chung.donVi' },
    { labelKey: k('form.field.supplier'), field: 'supplierName' },
    { labelKey: k('form.field.unitPrice'), field: 'unitPrice', format: 'money' },
    { labelKey: k('form.field.note'), field: 'note', full: true, multiline: true },
  ],
  inUse: [],
  importFields: PRICE_ITEM_IMPORT_FIELDS,
  toFormValue: (r) => ({
    fields: {
      materialGroup: r.materialGroup,
      materialClass: r.materialClass,
      materialId: r.materialId,
      materialIdByName: r.materialId,
      unitPrice: String(r.unitPrice),
      note: r.note,
      isActive: r.status === 'active',
    },
    rows: {},
  }),
};
