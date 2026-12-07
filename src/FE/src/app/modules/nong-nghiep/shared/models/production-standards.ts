/**
 * Hai mươi hai giá trị của *Tiêu chuẩn* của nhóm sản xuất (NSX-BR-01, NSX-BR-12): hằng số của module, đúng thứ tự thấy ở
 * nguồn. Giá trị trên dây là mã ở đây (card `production-groups.md` §6, đã đối chiếu); nhãn là
 * `nongNghiep.productionGroups.standard.<mã>`.
 */
export const PRODUCTION_STANDARDS = [
  'VIETGAP',
  'GLOBALGAP',
  'LOCALGAP',
  'TCVN_11041',
  'ND_109_2018',
  'EU_ORGANIC',
  'USDA_ORGANIC',
  'JAS_ORGANIC',
  'CANADA_ORGANIC_COR',
  'PGS_VIETNAM',
  'HACCP',
  'ISO_22000',
  'FSSC_22000',
  'BRCGS',
  'ASC',
  'MSC',
  'RAINFOREST_ALLIANCE',
  'FAIRTRADE',
  'GRASP',
  'ISO_22005',
  'ISO_14064',
  'HALAL',
] as const;

export type ProductionStandard = (typeof PRODUCTION_STANDARDS)[number];

/** Khoá dịch nhãn của một tiêu chuẩn. Mã lạ (máy chủ thêm giá trị mới) thì hiện nguyên mã. */
export function standardLabelKey(code: string): string {
  return `nongNghiep.productionGroups.standard.${code}`;
}
