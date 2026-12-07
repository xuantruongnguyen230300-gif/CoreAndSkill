import type { KhaiBaoTruong } from '../../../../core/nhap-tep/nhap-tep.model';
import { LEGAL_CATEGORY_OPTIONS, importChoices } from '../../shared/catalog/models/catalog-units';

const label = (field: string): string => `nongNghiep.diseases.form.field.${field}`;

/**
 * Cột của tệp mẫu nhập dịch bệnh, dịch hại (Screens/47, K11) = các ô vô hướng của form Thêm, đúng thứ tự, BỎ Lĩnh vực (một
 * giá trị), Hoạt động và hai ô chỉ để lọc (nhóm tác nhân, nhóm nuôi trồng). Tác nhân và vị trí ghi bằng MÃ (`pathogenCode`,
 * `diseaseLocationCode`); KHÔNG cột loài mắc bệnh, ảnh, tài liệu (CH-BR-10). Lần khai DUY NHẤT phía FE (ADR-0158 quyết định 35).
 */
export const DISEASE_IMPORT_FIELDS: readonly KhaiBaoTruong[] = [
  { key: 'code', labelKey: label('code'), required: true, type: 'text' },
  { key: 'name', labelKey: label('name'), required: true, type: 'text' },
  { key: 'scientificName', labelKey: label('scientificName'), required: false, type: 'text' },
  {
    key: 'pathogenCode',
    labelKey: 'nongNghiep.diseases.import.pathogenCode',
    required: false,
    type: 'text',
  },
  {
    key: 'diseaseLocationCode',
    labelKey: 'nongNghiep.diseases.import.locationCode',
    required: false,
    type: 'text',
  },
  {
    key: 'legalCategory',
    labelKey: label('legalCategory'),
    required: false,
    type: 'choice',
    options: importChoices(LEGAL_CATEGORY_OPTIONS),
  },
  { key: 'citation', labelKey: label('citation'), required: false, type: 'text' },
  { key: 'description', labelKey: label('description'), required: false, type: 'text' },
];
