import type { KhaiBaoTruong } from '../../../../core/nhap-tep/nhap-tep.model';
import {
  CONTROL_STATUS_OPTIONS,
  FERTILIZER_CLASS_OPTIONS,
  MATERIAL_GROUP_OPTIONS,
  PESTICIDE_CLASS_OPTIONS,
  importChoices,
} from '../../shared/catalog/models/catalog-units';

const label = (field: string): string => `nongNghiep.activeIngredients.form.field.${field}`;

/**
 * Cột của tệp mẫu nhập hoạt chất (Screens/46, K11; card `active-ingredients.md` §6) = các ô vô hướng của form Thêm, đúng
 * thứ tự, BỎ cột Lĩnh vực (một giá trị) và cột Hoạt động. Ô chọn ghi bằng nhãn hay mã; phân loại phải thuộc nhóm của cùng
 * dòng (máy chủ báo lỗi dòng ở cột `materialClass`). Lần khai DUY NHẤT phía FE (ADR-0158 quyết định 35).
 */
export const ACTIVE_INGREDIENT_IMPORT_FIELDS: readonly KhaiBaoTruong[] = [
  { key: 'code', labelKey: label('code'), required: true, type: 'text' },
  { key: 'name', labelKey: label('name'), required: true, type: 'text' },
  {
    key: 'materialGroup',
    labelKey: label('materialGroup'),
    required: false,
    type: 'choice',
    options: importChoices(MATERIAL_GROUP_OPTIONS),
  },
  {
    key: 'materialClass',
    labelKey: label('materialClass'),
    required: false,
    type: 'choice',
    options: importChoices([...PESTICIDE_CLASS_OPTIONS, ...FERTILIZER_CLASS_OPTIONS]),
  },
  { key: 'citation', labelKey: label('citation'), required: false, type: 'text' },
  {
    key: 'controlStatus',
    labelKey: label('controlStatus'),
    required: false,
    type: 'choice',
    options: importChoices(CONTROL_STATUS_OPTIONS),
  },
  { key: 'description', labelKey: label('description'), required: false, type: 'text' },
];
