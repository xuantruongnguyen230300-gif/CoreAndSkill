import type { KhaiBaoTruong } from '../../../../core/nhap-tep/nhap-tep.model';

const label = (field: string): string => `nongNghiep.diseaseLocations.form.field.${field}`;

/**
 * Cột của tệp mẫu nhập vị trí gây bệnh (Screens/47, K11) = các ô vô hướng của form Thêm: mã, tên, mô tả. Lần khai DUY NHẤT
 * phía FE (ADR-0158 quyết định 35).
 */
export const DISEASE_LOCATION_IMPORT_FIELDS: readonly KhaiBaoTruong[] = [
  { key: 'code', labelKey: label('code'), required: true, type: 'text' },
  { key: 'name', labelKey: label('name'), required: true, type: 'text' },
  { key: 'description', labelKey: label('description'), required: false, type: 'text' },
];
