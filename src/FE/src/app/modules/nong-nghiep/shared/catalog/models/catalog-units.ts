import type { LuaChonTruongNhap } from '../../../../../core/nhap-tep/nhap-tep.model';
import type { CatalogFixedOption } from './catalog-screen.model';

/**
 * Giá trị cố định của các ô chọn đơn vị (card `catalog.md` §0): trên dây là MÃ ASCII, nhãn là khoá dịch
 * `nongNghiep.chung.donVi.<mã>` (spec màn 45, bảng *Câu chữ*). Ba màn dùng chung nên khai một lần ở đây.
 */
export const YIELD_UNIT_CODES = ['kg', 'ta', 'tan', 'yen'] as const;
export const BASE_UNIT_CODES = ['cay', 'cong', 'goc', 'ha', 'm2'] as const;

export type YieldUnit = (typeof YIELD_UNIT_CODES)[number];
export type BaseUnit = (typeof BASE_UNIT_CODES)[number];

function options(codes: readonly string[]): readonly CatalogFixedOption[] {
  return codes.map((value) => ({ value, labelKey: `nongNghiep.chung.donVi.${value}` }));
}

/** Đơn vị sản lượng, đơn vị tính (`yieldUnit`, `unit`). */
export const YIELD_UNIT_OPTIONS = options(YIELD_UNIT_CODES);
/** Đơn vị cơ sở (`baseUnit`). */
export const BASE_UNIT_OPTIONS = options(BASE_UNIT_CODES);
/** Lĩnh vực — bản đầu chỉ có Trồng trọt (K7, *Cần chốt chung* 8). */
export const FIELD_OPTIONS: readonly CatalogFixedOption[] = [
  { value: 'CROP', labelKey: 'nongNghiep.chung.linhVuc.crop' },
];

/** Lựa chọn của cột `choice` ở tệp nhập: mã + nhãn tiếng Việt của mã. */
export function importChoices(list: readonly CatalogFixedOption[]): readonly LuaChonTruongNhap[] {
  return list.map((o) => ({ code: o.value, labelKey: o.labelKey }));
}

/** Trần của ô số ngày (card `crop-species.md` §1: `0..100000`). */
export const DAYS_MAX = 100_000;

/**
 * Giá trị cố định của danh mục vật tư (Screens/46, bảng *Danh sách giá trị cố định*; cards `active-ingredients.md`,
 * `pesticides.md`, `fertilizers.md`, `equipment.md` §1): trên dây là MÃ ASCII, nhãn là khoá dịch. Mã của đơn vị khai chung
 * với `nongNghiep.chung.donVi.*` ở trên.
 */
/** Đơn vị tính của thuốc, phân bón — bảy giá trị (TBV-BR-02, PB-BR-02). */
export const MATERIAL_UNIT_OPTIONS = options(['yen', 'ta', 'ml', 'lit', 'm3', 'kg', 'tan']);
/** Đơn vị tính của thiết bị – dụng cụ — mười hai giá trị (TDC-BR-02). */
export const EQUIPMENT_UNIT_OPTIONS = options([
  'yen',
  'ta',
  'kg',
  'tan',
  'ml',
  'lit',
  'm3',
  'bao',
  'thung',
  'chai',
  'lo',
  'ong',
]);
/** Dạng đóng gói của thuốc — năm giá trị (nhãn trùng nhãn đơn vị cùng mã). */
export const PACKAGE_FORM_OPTIONS = options(['bao', 'thung', 'chai', 'lo', 'ong']);

function coded(prefix: string, codes: readonly string[]): readonly CatalogFixedOption[] {
  return codes.map((value) => ({ value, labelKey: `${prefix}.${value}` }));
}

/** Hình thức lưu hành (`distributionForm`). */
export const DISTRIBUTION_FORM_OPTIONS = coded('nongNghiep.chung.hinhThucLuuHanh', [
  'PUBLISHED',
  'INTERNAL',
]);
/** Nhóm vật tư của hoạt chất (`materialGroup`, HC-BR-01). */
export const MATERIAL_GROUP_OPTIONS = coded('nongNghiep.chung.nhomVatTu', [
  'PESTICIDE',
  'FERTILIZER',
]);
/** Tình trạng kiểm soát của hoạt chất (`controlStatus`, HC-BR-03). */
export const CONTROL_STATUS_OPTIONS = coded('nongNghiep.chung.tinhTrangKiemSoat', [
  'BANNED',
  'RESTRICTED',
]);
/** Mười ba phân loại thuốc (`class`, TBV-BR-01) — khoá dịch `nongNghiep.pesticides.class.*`. */
export const PESTICIDE_CLASS_OPTIONS = coded('nongNghiep.pesticides.class', [
  'INSECTICIDE',
  'FUNGICIDE',
  'HERBICIDE',
  'RODENTICIDE',
  'GROWTH_REGULATOR',
  'INSECT_ATTRACTANT',
  'MOLLUSCICIDE',
  'ADJUVANT',
  'TERMITICIDE',
  'FOREST_PRODUCT_PRESERVATIVE',
  'WAREHOUSE_FUMIGANT',
  'POST_HARVEST_PRESERVATIVE',
  'SEED_TREATMENT',
]);
/** Năm phân loại phân bón (`class`, PB-BR-01) — khoá dịch `nongNghiep.fertilizers.class.*`. */
export const FERTILIZER_CLASS_OPTIONS = coded('nongNghiep.fertilizers.class', [
  'INORGANIC',
  'ORGANIC',
  'BIOLOGICAL',
  'MICROBIAL',
  'FOLIAR',
]);
/** Phân loại vật tư của hoạt chất theo nhóm đã chọn (HC-BR-02). */
export const MATERIAL_CLASS_BY_GROUP: Readonly<Record<string, readonly CatalogFixedOption[]>> = {
  PESTICIDE: PESTICIDE_CLASS_OPTIONS,
  FERTILIZER: FERTILIZER_CLASS_OPTIONS,
};
/** Phân loại thiết bị – dụng cụ: hiện chỉ một giá trị, chọn sẵn (TDC-BR-01). */
export const EQUIPMENT_CLASS_OPTIONS = coded('nongNghiep.equipment.class', ['EQUIPMENT_TOOL']);
export const EQUIPMENT_CLASS_DEFAULT = 'EQUIPMENT_TOOL';

/**
 * Nước xuất xứ (spec 46, *Cần chốt* 3: danh sách do module khai, `ba-analyst` còn phải liệt kê đủ — bản tạm). Giá trị trên
 * dây là CHỮ TỰ DO ≤ 100 ký tự (card `pesticides.md` §1), nên giá trị ở đây là tên nước viết sẵn như ví dụ của card; nhãn
 * hiện đi qua khoá dịch. Bản ghi mang nước ngoài danh sách (nhập tệp) vẫn hiện được ở ô chọn.
 */
export const ORIGIN_COUNTRY_OPTIONS: readonly CatalogFixedOption[] = [
  { value: 'Việt Nam', labelKey: 'nongNghiep.chung.nuoc.vietNam' },
  { value: 'Trung Quốc', labelKey: 'nongNghiep.chung.nuoc.trungQuoc' },
  { value: 'Nhật Bản', labelKey: 'nongNghiep.chung.nuoc.nhatBan' },
  { value: 'Hàn Quốc', labelKey: 'nongNghiep.chung.nuoc.hanQuoc' },
  { value: 'Thái Lan', labelKey: 'nongNghiep.chung.nuoc.thaiLan' },
  { value: 'Malaysia', labelKey: 'nongNghiep.chung.nuoc.malaysia' },
  { value: 'Indonesia', labelKey: 'nongNghiep.chung.nuoc.indonesia' },
  { value: 'Singapore', labelKey: 'nongNghiep.chung.nuoc.singapore' },
  { value: 'Đài Loan', labelKey: 'nongNghiep.chung.nuoc.daiLoan' },
  { value: 'Mỹ', labelKey: 'nongNghiep.chung.nuoc.my' },
  { value: 'Úc', labelKey: 'nongNghiep.chung.nuoc.uc' },
  { value: 'Anh', labelKey: 'nongNghiep.chung.nuoc.anh' },
  { value: 'Pháp', labelKey: 'nongNghiep.chung.nuoc.phap' },
  { value: 'Đức', labelKey: 'nongNghiep.chung.nuoc.duc' },
  { value: 'Hà Lan', labelKey: 'nongNghiep.chung.nuoc.haLan' },
  { value: 'Bỉ', labelKey: 'nongNghiep.chung.nuoc.bi' },
  { value: 'Israel', labelKey: 'nongNghiep.chung.nuoc.israel' },
  { value: 'Nga', labelKey: 'nongNghiep.chung.nuoc.nga' },
  { value: 'Ấn Độ', labelKey: 'nongNghiep.chung.nuoc.anDo' },
];

/** Trần của hàm lượng (card `pesticides.md` §1: `0..1000000000`, tối đa 4 chữ số lẻ). */
export const CONTENT_MAX = 1_000_000_000;
export const CONTENT_DECIMALS = 4;

/** Tám nhóm tác nhân gây bệnh (`pathogenGroup`, TNH-BR-01; card `pathogens.md` §1): mã ASCII, nhãn là khoá dịch `nongNghiep.chung.nhomTacNhan.<mã>`. */
export const PATHOGEN_GROUP_OPTIONS = coded('nongNghiep.chung.nhomTacNhan', [
  'WEED',
  'INSECT',
  'RODENT_SNAIL',
  'PARASITE',
  'FUNGUS',
  'MITE',
  'BACTERIA',
  'VIRUS_VIROID',
]);

/** Mười hai giá trị *Thuộc danh mục pháp lý* (`legalCategory`, DBH-BR-03; card `diseases.md` §1) — khoá dịch `nongNghiep.diseases.legalCategory.<mã>`. */
export const LEGAL_CATEGORY_OPTIONS = coded('nongNghiep.diseases.legalCategory', [
  'BANNED_SLAUGHTER_TREATMENT',
  'AQUA_SUPPORTED_DAMAGE',
  'MUST_DECLARE_EPIDEMIC',
  'PERIODIC_MONITORING',
  'MANDATORY_VACCINATION',
  'AQUA_EMERGING_WATCH',
  'AQUA_MUST_DECLARE_EPIDEMIC',
  'AQUA_ACTIVE_MONITORING',
  'ZOONOSIS',
  'QUARANTINE_PLANT_GROUP_1',
  'QUARANTINE_PLANT_GROUP_2',
  'RISK_ANALYSIS_IMPORT',
]);

/**
 * Năm nhóm vật tư của ngân hàng giá (`materialGroup`, NHG-BR-01; card `price-bank.md` §0) và tài nguyên cấp vật tư cho từng
 * nhóm. Nhãn là khoá dịch `nongNghiep.priceBank.group.<mã>`.
 */
export const PRICE_MATERIAL_SOURCES = [
  { group: 'CROP_VARIETY', resource: 'crop-varieties' },
  { group: 'PESTICIDE', resource: 'pesticides' },
  { group: 'FERTILIZER', resource: 'fertilizers' },
  { group: 'ACTIVE_INGREDIENT', resource: 'active-ingredients' },
  { group: 'EQUIPMENT', resource: 'equipment' },
] as const;

export const PRICE_GROUP_OPTIONS: readonly CatalogFixedOption[] = PRICE_MATERIAL_SOURCES.map(
  (s) => ({ value: s.group, labelKey: `nongNghiep.priceBank.group.${s.group}` }),
);

/** Phân loại vật tư theo nhóm vật tư của ngân hàng giá: giống không có; hoạt chất mang phân loại của cả hai miền thuốc, phân bón. */
export const PRICE_CLASS_BY_GROUP: Readonly<Record<string, readonly CatalogFixedOption[]>> = {
  CROP_VARIETY: [],
  PESTICIDE: PESTICIDE_CLASS_OPTIONS,
  FERTILIZER: FERTILIZER_CLASS_OPTIONS,
  ACTIVE_INGREDIENT: [...PESTICIDE_CLASS_OPTIONS, ...FERTILIZER_CLASS_OPTIONS],
  EQUIPMENT: EQUIPMENT_CLASS_OPTIONS,
};

/** Trần đơn giá, đồng (card `price-bank.md` §0: `0..1000000000000`, NHG-BR-03). */
export const UNIT_PRICE_MAX = 1_000_000_000_000;
