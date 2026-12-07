import type { KhaiBaoTruong } from '../../../../core/nhap-tep/nhap-tep.model';
import {
  DISTRIBUTION_FORM_OPTIONS,
  MATERIAL_UNIT_OPTIONS,
  PACKAGE_FORM_OPTIONS,
  PESTICIDE_CLASS_OPTIONS,
  importChoices,
} from '../../shared/catalog/models/catalog-units';

const label = (field: string): string => `nongNghiep.pesticides.form.field.${field}`;

/**
 * Cột của tệp mẫu nhập thuốc (Screens/46, K11; card `pesticides.md` §6): doanh nghiệp ghi bằng MÃ (`supplierCode`); KHÔNG
 * cột hoạt chất, đối tượng phòng trừ, ảnh (CH-BR-10). Lần khai DUY NHẤT phía FE (ADR-0158 quyết định 35).
 */
export const PESTICIDE_IMPORT_FIELDS: readonly KhaiBaoTruong[] = [
  { key: 'code', labelKey: label('code'), required: true, type: 'text' },
  { key: 'name', labelKey: label('name'), required: true, type: 'text' },
  {
    key: 'class',
    labelKey: label('class'),
    required: true,
    type: 'choice',
    options: importChoices(PESTICIDE_CLASS_OPTIONS),
  },
  {
    key: 'unit',
    labelKey: label('unit'),
    required: true,
    type: 'choice',
    options: importChoices(MATERIAL_UNIT_OPTIONS),
  },
  { key: 'dosageForm', labelKey: label('dosageForm'), required: false, type: 'text' },
  {
    key: 'packageForm',
    labelKey: label('packageForm'),
    required: false,
    type: 'choice',
    options: importChoices(PACKAGE_FORM_OPTIONS),
  },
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
    labelKey: 'nongNghiep.pesticides.import.supplierCode',
    required: true,
    type: 'text',
  },
  { key: 'citation', labelKey: label('citation'), required: false, type: 'text' },
  { key: 'description', labelKey: label('description'), required: false, type: 'text' },
];
