import type { KhaiBaoTruong } from '../../../../core/nhap-tep/nhap-tep.model';
import { PATHOGEN_GROUP_OPTIONS, importChoices } from '../../shared/catalog/models/catalog-units';

const label = (field: string): string => `nongNghiep.pathogens.form.field.${field}`;

/**
 * Cột của tệp mẫu nhập tác nhân gây hại (Screens/47, K11) = các ô vô hướng của form Thêm, đúng thứ tự, BỎ Lĩnh vực (một giá
 * trị) và Hoạt động; bắt buộc: mã, tên, nhóm. Lần khai DUY NHẤT phía FE (ADR-0158 quyết định 35).
 */
export const PATHOGEN_IMPORT_FIELDS: readonly KhaiBaoTruong[] = [
  { key: 'code', labelKey: label('code'), required: true, type: 'text' },
  { key: 'name', labelKey: label('name'), required: true, type: 'text' },
  { key: 'scientificName', labelKey: label('scientificName'), required: false, type: 'text' },
  {
    key: 'pathogenGroup',
    labelKey: label('pathogenGroup'),
    required: true,
    type: 'choice',
    options: importChoices(PATHOGEN_GROUP_OPTIONS),
  },
  { key: 'citation', labelKey: label('citation'), required: false, type: 'text' },
  { key: 'description', labelKey: label('description'), required: false, type: 'text' },
];
