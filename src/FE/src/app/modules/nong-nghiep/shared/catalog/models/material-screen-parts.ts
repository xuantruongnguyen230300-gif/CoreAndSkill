import type { MaterialIngredient } from '../../models/material-ingredient.model';
import { INGREDIENT_UNIT_MAX, MATERIAL_ROWS_MAX } from '../../models/material-ingredient.model';
import type {
  CatalogDetailTableDef,
  CatalogFieldDef,
  CatalogFormValue,
  CatalogSectionDef,
} from './catalog-screen.model';
import {
  CONTENT_MAX,
  DISTRIBUTION_FORM_OPTIONS,
  MATERIAL_UNIT_OPTIONS,
  ORIGIN_COUNTRY_OPTIONS,
} from './catalog-units';

/**
 * Phần khai báo CHUNG của thuốc bảo vệ thực vật và phân bón (Screens/46: hai màn giống nhau ở doanh nghiệp vật tư, hình
 * thức lưu hành, xuất xứ, bảng hoạt chất / thành phần). Mỗi hàm nhận hàm khoá dịch `k` của màn gọi nó, nên khoá vẫn nằm ở
 * `nongNghiep.<tài-nguyên>.*` của từng màn (spec màn 44, *Tên không gian dịch*). Chỉ khai báo — không logic.
 */
type Key = (path: string) => string;

/** Trần độ dài cột chữ tự do của thuốc, phân bón (card `pesticides.md` §1). */
export const MATERIAL_MAX = {
  code: 50,
  name: 200,
  dosageForm: 100,
  color: 50,
  originCountry: 100,
  citation: 500,
  description: 1000,
} as const;

/** Ô *Đơn vị tính* bắt buộc, bảy giá trị. */
export function materialUnitField(k: Key): CatalogFieldDef {
  return {
    key: 'unit',
    type: 'select',
    labelKey: k('form.field.unit'),
    required: true,
    options: MATERIAL_UNIT_OPTIONS,
  };
}

/** Ba ô giống nhau: *Hình thức lưu hành*, *Xuất xứ* (ô chọn nước, nhập được nước ngoài danh sách khi Sửa). */
export function distributionFields(k: Key): readonly CatalogFieldDef[] {
  return [
    {
      key: 'distributionForm',
      type: 'select',
      labelKey: k('form.field.distributionForm'),
      required: true,
      options: DISTRIBUTION_FORM_OPTIONS,
    },
    {
      key: 'originCountry',
      type: 'combobox',
      labelKey: k('form.field.originCountry'),
      required: true,
      options: ORIGIN_COUNTRY_OPTIONS,
    },
  ];
}

/** Ô *Doanh nghiệp vật tư đầu vào*: bản ghi trỏ tới doanh nghiệp đã ngừng thì Sửa vẫn hiện (K7, TBV-BR-02). */
export function supplierField(k: Key): CatalogFieldDef {
  return {
    key: 'supplierId',
    type: 'combobox',
    labelKey: k('form.field.supplier'),
    required: true,
    lookup: 'inputSuppliers',
    span: 'full',
    currentLabelField: 'supplierName',
    currentActiveField: 'supplierIsActive',
  };
}

/**
 * Khối dòng *Hoạt chất* (thuốc) hay *Thành phần* (phân bón), K5: 0..50 dòng; ô chọn hoạt chất loại bỏ mục đã chọn ở dòng
 * khác (`uniqueField`), hàm lượng là số không âm tối đa bốn chữ số lẻ, đơn vị là chữ tự do (spec 46 *Cần chốt* 2).
 */
export function ingredientSection(k: Key): CatalogSectionDef {
  return {
    id: 'ingredients',
    titleKey: k('form.section.ingredients'),
    rows: {
      key: 'ingredients',
      legendKey: k('form.section.ingredients'),
      addKey: k('ingredient.add'),
      rowNameKey: k('form.section.ingredients'),
      min: 0,
      max: MATERIAL_ROWS_MAX,
      uniqueField: 'activeIngredientId',
      repeatedKey: k('validation.ingredientRepeated'),
      fields: [
        {
          key: 'activeIngredientId',
          type: 'combobox',
          labelKey: k('ingredient.name'),
          required: true,
          lookup: 'activeIngredients',
        },
        {
          key: 'content',
          type: 'decimal',
          labelKey: k('ingredient.content'),
          max: CONTENT_MAX,
          invalidKey: 'nongNghiep.chung.validation.content',
        },
        {
          key: 'unit',
          type: 'text',
          labelKey: k('ingredient.unit'),
          required: true,
          maxLength: INGREDIENT_UNIT_MAX,
        },
        { key: 'isMain', type: 'checkbox', labelKey: k('ingredient.isMain') },
      ],
    },
  };
}

/** Bảng *Hoạt chất* / *Thành phần* ở hộp xem (K8): cột tên · hàm lượng · đơn vị · chất chính ("Có" hay "—"). */
export function ingredientDetailTable(k: Key): CatalogDetailTableDef {
  return {
    titleKey: k('detail.ingredientsTitle'),
    rowsField: 'ingredients',
    captionKey: k('detail.ingredientsCaption'),
    indexLabelKey: 'nongNghiep.chung.cot.soThuTu',
    columns: [
      { labelKey: k('ingredient.name'), field: 'activeIngredientName' },
      { labelKey: k('ingredient.content'), field: 'content' },
      { labelKey: k('ingredient.unit'), field: 'unit' },
      { labelKey: k('ingredient.isMain'), field: 'isMain', flag: true },
    ],
  };
}

/** Dòng hoạt chất / thành phần của bản ghi → giá trị khối dòng lặp của form Sửa. */
export function ingredientFormRows(
  rows: readonly MaterialIngredient[],
): CatalogFormValue['rows'][string] {
  return rows.map((r) => ({
    activeIngredientId: r.activeIngredientId,
    content: r.content,
    unit: r.unit,
    isMain: r.isMain,
  }));
}
