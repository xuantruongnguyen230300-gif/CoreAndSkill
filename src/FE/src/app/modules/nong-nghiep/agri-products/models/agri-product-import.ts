import type { KhaiBaoTruong } from '../../../../core/nhap-tep/nhap-tep.model';
import { YIELD_UNIT_OPTIONS, importChoices } from '../../shared/catalog/models/catalog-units';

const label = (field: string): string => `nongNghiep.agriProducts.form.field.${field}`;

/**
 * Cột của tệp mẫu nhập sản phẩm (Screens/45, K11; card `agri-products.md` §7): loài ghi bằng MÃ (`cropSpeciesCode`), mỗi
 * dòng một sản phẩm; nhóm suy từ loài nên không có cột. Lần khai DUY NHẤT phía FE (ADR-0158 quyết định 35).
 */
export const AGRI_PRODUCT_IMPORT_FIELDS: readonly KhaiBaoTruong[] = [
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
];
