import type { KhaiBaoTruong } from '../../../../core/nhap-tep/nhap-tep.model';
import { PRICE_GROUP_OPTIONS, importChoices } from '../../shared/catalog/models/catalog-units';

const label = (field: string): string => `nongNghiep.priceBank.form.field.${field}`;

/**
 * Cột của tệp mẫu nhập ngân hàng giá (Screens/48, K11; NHG-AC-04.1): nhóm, mã vật tư, đơn giá, ghi chú. Tên, phân loại, đơn vị
 * tính, doanh nghiệp KHÔNG là cột — suy ra từ mã. Bắt buộc: nhóm, mã, đơn giá. Lần khai DUY NHẤT phía FE (ADR-0158 quyết định 35).
 */
export const PRICE_ITEM_IMPORT_FIELDS: readonly KhaiBaoTruong[] = [
  {
    key: 'materialGroup',
    labelKey: label('materialGroup'),
    required: true,
    type: 'choice',
    options: importChoices(PRICE_GROUP_OPTIONS),
  },
  { key: 'materialCode', labelKey: label('code'), required: true, type: 'text' },
  { key: 'unitPrice', labelKey: label('unitPrice'), required: true, type: 'number' },
  { key: 'note', labelKey: label('note'), required: false, type: 'text' },
];
