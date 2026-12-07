import type { CatalogScreenDef } from '../shared/catalog/models/catalog-screen.model';
import {
  CONTROL_STATUS_OPTIONS,
  FIELD_OPTIONS,
  MATERIAL_CLASS_BY_GROUP,
  MATERIAL_GROUP_OPTIONS,
} from '../shared/catalog/models/catalog-units';
import { ACTIVE_INGREDIENT_IMPORT_FIELDS } from './models/active-ingredient-import';
import { ACTIVE_INGREDIENT_MAX, type ActiveIngredient } from './models/active-ingredient.model';
import { ActiveIngredientsService } from './services/active-ingredients.service';

const k = (path: string): string => `nongNghiep.activeIngredients.${path}`;
/** Phân loại vật tư của cả hai nhóm — một mã chỉ thuộc một miền, nên dịch bằng tiền tố đầu tiên có khoá. */
const CLASS_PREFIXES = ['nongNghiep.pesticides.class', 'nongNghiep.fertilizers.class'] as const;
const CONTROL_TAGS = {
  BANNED: { tone: 'danger', labelKey: 'nongNghiep.chung.tinhTrangKiemSoat.BANNED' },
  RESTRICTED: { tone: 'warning', labelKey: 'nongNghiep.chung.tinhTrangKiemSoat.RESTRICTED' },
} as const;

/**
 * Cấu hình màn Hoạt chất / thành phần — `Design/Screens/46-nong-nghiep-danh-muc-vat-tu.md`, mục *Danh sách hoạt chất /
 * thành phần*. Chín ô nên Thêm / Sửa là TRANG riêng (K4). Phân loại vật tư phụ thuộc nhóm vật tư (K7, HC-BR-02): chưa chọn
 * nhóm thì khoá, đổi nhóm thì xoá phân loại. Lĩnh vực là ô chỉ có một giá trị, chọn sẵn, KHÔNG gửi (HC-BR-04). Đủ Nhập,
 * Xuất, *Thêm từ hệ thống* (thư viện rỗng ở bản đầu — hộp hiện trạng thái rỗng). Nơi dùng khi xoá: thuốc, phân bón; dòng giá ở
 * ngân hàng giá thêm khi tài nguyên đó có mặt (card §4).
 */
export const ACTIVE_INGREDIENTS_SCREEN: CatalogScreenDef<ActiveIngredient> = {
  resource: 'active-ingredients',
  i18n: 'activeIngredients',
  menuGroupKey: 'menu.nong-nghiep-input-catalog',
  api: ActiveIngredientsService,
  formMode: 'page',
  defaultSort: 'code',
  lookups: [],
  columns: [
    { key: 'code', labelKey: k('column.code'), identifier: true, sortable: true, width: '12rem' },
    { key: 'name', labelKey: k('column.name'), grow: true, sortable: true, width: '16rem' },
    {
      key: 'materialGroup',
      labelKey: k('column.materialGroup'),
      i18nPrefix: 'nongNghiep.chung.nhomVatTu',
      sortable: true,
      width: '12rem',
    },
    {
      key: 'materialClass',
      labelKey: k('column.materialClass'),
      i18nPrefix: CLASS_PREFIXES,
      sortable: true,
      width: '14rem',
    },
    {
      key: 'controlStatus',
      labelKey: k('column.controlStatus'),
      kind: 'tag',
      tags: CONTROL_TAGS,
      sortable: true,
      width: '11rem',
    },
    { key: 'source', labelKey: 'nongNghiep.chung.nguon.nhan', kind: 'source', width: '9rem' },
    { key: 'status', labelKey: 'nongNghiep.chung.trangThai.nhan', kind: 'status', width: '10rem' },
  ],
  filters: [
    { key: 'materialGroup', labelKey: k('filter.materialGroup'), options: MATERIAL_GROUP_OPTIONS },
    {
      key: 'materialClass',
      labelKey: k('filter.materialClass'),
      optionsByParent: MATERIAL_CLASS_BY_GROUP,
      parentKey: 'materialGroup',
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
          maxLength: ACTIVE_INGREDIENT_MAX.code,
        },
        {
          key: 'name',
          type: 'text',
          labelKey: k('form.field.name'),
          required: true,
          maxLength: ACTIVE_INGREDIENT_MAX.name,
          span: 'full',
        },
        {
          key: 'field',
          type: 'select',
          labelKey: k('form.field.field'),
          options: FIELD_OPTIONS,
          defaultValue: 'CROP',
          submit: false,
        },
        {
          key: 'materialGroup',
          type: 'select',
          labelKey: k('form.field.materialGroup'),
          options: MATERIAL_GROUP_OPTIONS,
        },
        {
          key: 'materialClass',
          type: 'combobox',
          labelKey: k('form.field.materialClass'),
          optionsByParent: MATERIAL_CLASS_BY_GROUP,
          parentKey: 'materialGroup',
          parentLabelKey: k('form.field.materialGroup'),
        },
        {
          key: 'citation',
          type: 'text',
          labelKey: k('form.field.citation'),
          maxLength: ACTIVE_INGREDIENT_MAX.citation,
        },
        {
          key: 'controlStatus',
          type: 'select',
          labelKey: k('form.field.controlStatus'),
          options: CONTROL_STATUS_OPTIONS,
        },
        {
          key: 'description',
          type: 'textarea',
          labelKey: k('form.field.description'),
          maxLength: ACTIVE_INGREDIENT_MAX.description,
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
    { labelKey: k('form.field.field'), field: 'field', i18nPrefix: 'nongNghiep.chung.linhVuc' },
    {
      labelKey: k('form.field.materialGroup'),
      field: 'materialGroup',
      i18nPrefix: 'nongNghiep.chung.nhomVatTu',
    },
    { labelKey: k('form.field.materialClass'), field: 'materialClass', i18nPrefix: CLASS_PREFIXES },
    { labelKey: k('form.field.citation'), field: 'citation' },
    { labelKey: k('form.field.controlStatus'), field: 'controlStatus', tags: CONTROL_TAGS },
    { labelKey: k('form.field.description'), field: 'description', full: true, multiline: true },
  ],
  inUse: [
    { param: 'PesticideCount', key: k('inUse.byPesticides') },
    { param: 'FertilizerCount', key: k('inUse.byFertilizers') },
    { param: 'PriceCount', key: k('inUse.byPrices') },
  ],
  importFields: ACTIVE_INGREDIENT_IMPORT_FIELDS,
  library: {
    resource: 'active-ingredients',
    columns: [
      {
        field: 'materialGroup',
        headerKey: k('column.materialGroup'),
        i18nPrefix: 'nongNghiep.chung.nhomVatTu',
      },
      {
        field: 'materialClass',
        headerKey: k('column.materialClass'),
        i18nPrefix: CLASS_PREFIXES,
      },
    ],
    filter: {
      param: 'materialGroup',
      labelKey: k('filter.materialGroup'),
      options: MATERIAL_GROUP_OPTIONS,
    },
  },
  toFormValue: (r) => ({
    fields: {
      code: r.code,
      name: r.name,
      materialGroup: r.materialGroup,
      materialClass: r.materialClass,
      citation: r.citation,
      controlStatus: r.controlStatus,
      description: r.description,
      isActive: r.status === 'active',
    },
    rows: {},
  }),
};
