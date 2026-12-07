import type { KhaiBaoTruong } from '../../../../core/nhap-tep/nhap-tep.model';
import {
  DISTRIBUTION_FORM_OPTIONS,
  FERTILIZER_CLASS_OPTIONS,
  MATERIAL_UNIT_OPTIONS,
  importChoices,
} from '../../shared/catalog/models/catalog-units';

const label = (field: string): string => `nongNghiep.fertilizers.form.field.${field}`;

/**
 * Cột của tệp mẫu nhập phân bón (Screens/46, K11; card `fertilizers.md` §6): doanh nghiệp ghi bằng MÃ (`supplierCode`);
 * KHÔNG cột thành phần, ảnh. Lần khai DUY NHẤT phía FE (ADR-0158 quyết định 35).
 */
export const FERTILIZER_IMPORT_FIELDS: readonly KhaiBaoTruong[] = [
  { key: 'code', labelKey: label('code'), required: true, type: 'text' },
  { key: 'name', labelKey: label('name'), required: true, type: 'text' },
  {
    key: 'class',
    labelKey: label('class'),
    required: true,
    type: 'choice',
    options: importChoices(FERTILIZER_CLASS_OPTIONS),
  },
  {
    key: 'unit',
    labelKey: label('unit'),
    required: true,
    type: 'choice',
    options: importChoices(MATERIAL_UNIT_OPTIONS),
  },
  { key: 'dosageForm', labelKey: label('dosageForm'), required: false, type: 'text' },
  { key: 'color', labelKey: label('color'), required: false, type: 'text' },
  {
    key: 'distributionForm',
    labelKey: label('distributionForm'),
    required: true,
    type: 'choice',
    options: importChoices(DISTRIBUTION_FORM_OPTIONS),
  },
  { key: 'originCountry', labelKey: label('originCountry'), required: true, type: 'text' },
  {
    key: 'supplierCode',
    labelKey: 'nongNghiep.fertilizers.import.supplierCode',
    required: true,
    type: 'text',
  },
  { key: 'citation', labelKey: label('citation'), required: false, type: 'text' },
  { key: 'description', labelKey: label('description'), required: false, type: 'text' },
];
