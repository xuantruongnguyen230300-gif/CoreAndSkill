import type { KhaiBaoTruong } from '../../../../core/nhap-tep/nhap-tep.model';
import {
  EQUIPMENT_CLASS_OPTIONS,
  EQUIPMENT_UNIT_OPTIONS,
  importChoices,
} from '../../shared/catalog/models/catalog-units';

const label = (field: string): string => `nongNghiep.equipment.form.field.${field}`;

/**
 * Cột của tệp mẫu nhập thiết bị – dụng cụ (Screens/46, K11; card `equipment.md` §6) = các ô vô hướng của form Thêm, đúng
 * thứ tự; KHÔNG cột ảnh, không cột Hoạt động. Lần khai DUY NHẤT phía FE (ADR-0158 quyết định 35).
 */
export const EQUIPMENT_IMPORT_FIELDS: readonly KhaiBaoTruong[] = [
  { key: 'code', labelKey: label('code'), required: true, type: 'text' },
  { key: 'name', labelKey: label('name'), required: true, type: 'text' },
  {
    key: 'equipmentClass',
    labelKey: label('equipmentClass'),
    required: true,
    type: 'choice',
    options: importChoices(EQUIPMENT_CLASS_OPTIONS),
  },
  {
    key: 'unit',
    labelKey: label('unit'),
    required: true,
    type: 'choice',
    options: importChoices(EQUIPMENT_UNIT_OPTIONS),
  },
  { key: 'description', labelKey: label('description'), required: false, type: 'text' },
];
