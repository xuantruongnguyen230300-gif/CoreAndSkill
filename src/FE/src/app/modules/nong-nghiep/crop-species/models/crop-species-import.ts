import type { KhaiBaoTruong } from '../../../../core/nhap-tep/nhap-tep.model';
import {
  BASE_UNIT_OPTIONS,
  YIELD_UNIT_OPTIONS,
  importChoices,
} from '../../shared/catalog/models/catalog-units';

const label = (field: string): string => `nongNghiep.cropSpecies.form.field.${field}`;

/**
 * Cột của tệp mẫu nhập loài = các ô vô hướng của form Thêm, đúng thứ tự (Screens/45, K11; card `crop-species.md` §6):
 * nhóm ghi bằng MÃ (`cropGroupCode`), đơn vị ghi bằng nhãn; KHÔNG cột giai đoạn sinh trưởng (nhập tay sau, `CH-BR-10`) và
 * không cột Hoạt động (bản nhập vào luôn *Hoạt động*). Lần khai DUY NHẤT phía FE (ADR-0158 quyết định 35).
 */
export const CROP_SPECIES_IMPORT_FIELDS: readonly KhaiBaoTruong[] = [
  { key: 'cropGroupCode', labelKey: label('cropGroup'), required: true, type: 'text' },
  { key: 'code', labelKey: label('code'), required: true, type: 'text' },
  { key: 'name', labelKey: label('name'), required: true, type: 'text' },
  { key: 'scientificName', labelKey: label('scientificName'), required: false, type: 'text' },
  {
    key: 'yieldUnit',
    labelKey: label('yieldUnit'),
    required: true,
    type: 'choice',
    options: importChoices(YIELD_UNIT_OPTIONS),
  },
  {
    key: 'baseUnit',
    labelKey: label('baseUnit'),
    required: true,
    type: 'choice',
    options: importChoices(BASE_UNIT_OPTIONS),
  },
  { key: 'growthDays', labelKey: label('growthDays'), required: false, type: 'number' },
  { key: 'harvestDays', labelKey: label('harvestDays'), required: false, type: 'number' },
  { key: 'restDays', labelKey: label('restDays'), required: false, type: 'number' },
  { key: 'citation', labelKey: label('citation'), required: false, type: 'text' },
  { key: 'description', labelKey: label('description'), required: false, type: 'text' },
];
