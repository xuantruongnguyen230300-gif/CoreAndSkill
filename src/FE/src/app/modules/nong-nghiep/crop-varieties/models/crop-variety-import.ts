import type { KhaiBaoTruong } from '../../../../core/nhap-tep/nhap-tep.model';
import { YIELD_UNIT_OPTIONS, importChoices } from '../../shared/catalog/models/catalog-units';

const label = (field: string): string => `nongNghiep.cropVarieties.form.field.${field}`;

/**
 * Cột của tệp mẫu nhập giống (Screens/45, K11; card `crop-varieties.md` §6): loài ghi bằng MÃ (`cropSpeciesCode`); KHÔNG
 * cột ảnh. Lần khai DUY NHẤT phía FE (ADR-0158 quyết định 35).
 */
export const CROP_VARIETY_IMPORT_FIELDS: readonly KhaiBaoTruong[] = [
  { key: 'cropSpeciesCode', labelKey: label('cropSpecies'), required: true, type: 'text' },
  { key: 'code', labelKey: label('code'), required: true, type: 'text' },
  { key: 'name', labelKey: label('name'), required: true, type: 'text' },
  {
    key: 'unit',
    labelKey: label('unit'),
    required: true,
    type: 'choice',
    options: importChoices(YIELD_UNIT_OPTIONS),
  },
  { key: 'description', labelKey: label('description'), required: false, type: 'text' },
];
