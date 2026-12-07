import type { CoreTone } from '../../../../shared/components/tag/public-api';

/**
 * Phần chung của mọi dòng danh mục — card `catalog.md` §0 (spec màn 44, K1: Mã · Tên · Nguồn dữ liệu · Trạng thái).
 * Field riêng của từng tài nguyên do model của màn khai và mở rộng interface này.
 */
export interface CatalogRecord {
  readonly id: string;
  readonly code: string;
  readonly name: string;
  readonly source: CatalogSource;
  readonly status: CatalogStatus;
  /** `key` của bản mẫu đã sao chép; `null` với bản tự thêm. */
  readonly libraryKey: string | null;
  /** ISO 8601 kèm múi giờ; `null` khi máy chủ không có. Nhóm *Thông tin hệ thống* của hộp xem (K8). */
  readonly createdAt: string | null;
  readonly createdBy: string | null;
  readonly updatedAt: string | null;
  readonly updatedBy: string | null;
  /** Token đồng thời, chuỗi mờ — gửi lại nguyên văn ở `PUT`, lấy từ lần `GET` ngay trước. */
  readonly version: string;
}

/** Nguồn dữ liệu (`CH-BR-03`): tự thêm hoặc nhập tệp là `enterprise`; lấy từ thư viện mẫu là `inherited`. */
export const CATALOG_SOURCES = ['enterprise', 'inherited'] as const;
export type CatalogSource = (typeof CATALOG_SOURCES)[number];

/** Trạng thái (`CH-BR-02`). */
export const CATALOG_STATUSES = ['active', 'inactive'] as const;
export type CatalogStatus = (typeof CATALOG_STATUSES)[number];

/** Khoá dịch chung của nhãn nguồn và trạng thái — khai một lần ở `nongNghiep.chung.*` (spec màn 44, K15). */
export const CATALOG_SOURCE_LABEL_KEY: Readonly<Record<CatalogSource, string>> = {
  enterprise: 'nongNghiep.chung.nguon.enterprise',
  inherited: 'nongNghiep.chung.nguon.inherited',
};

export const CATALOG_STATUS_LABEL_KEY: Readonly<Record<CatalogStatus, string>> = {
  active: 'nongNghiep.chung.trangThai.active',
  inactive: 'nongNghiep.chung.trangThai.inactive',
};

/** Tông `core-tag` (spec màn 44, K1): hoạt động `success`, ngừng `none`; nguồn doanh nghiệp `none`, kế thừa `info`. */
export const CATALOG_SOURCE_TONE: Readonly<Record<CatalogSource, CoreTone>> = {
  enterprise: 'none',
  inherited: 'info',
};

export const CATALOG_STATUS_TONE: Readonly<Record<CatalogStatus, CoreTone>> = {
  active: 'success',
  inactive: 'none',
};

/**
 * Tiền tố mã lỗi `<TN>` của các tài nguyên danh mục (bảng đầu `catalog.md`): `NONGNGHIEP.<TN>.NOT_FOUND` · `…IN_USE`. Tài
 * nguyên khác thêm dòng vào đây khi card của nó về — không suy ra tiền tố từ khoá tài nguyên.
 */
export const CATALOG_ERROR_PREFIX = {
  'crop-groups': 'CROP_GROUP',
  'crop-species': 'CROP_SPECIES',
  'agri-products': 'AGRI_PRODUCT',
  'crop-varieties': 'CROP_VARIETY',
  'active-ingredients': 'ACTIVE_INGREDIENT',
  pesticides: 'PESTICIDE',
  fertilizers: 'FERTILIZER',
  equipment: 'EQUIPMENT',
  'input-suppliers': 'INPUT_SUPPLIER',
  // Bốn tài nguyên của lượt Dịch bệnh – Ngân hàng giá: card chưa về, tiền tố theo khuôn của `catalog.md` (giả định).
  diseases: 'DISEASE',
  pathogens: 'PATHOGEN',
  'disease-locations': 'DISEASE_LOCATION',
  'price-bank': 'PRICE_BANK',
  // Pha 2 — card `disease-regulations.md` §2, §6 (`NONGNGHIEP.DISEASE_REGULATION.NOT_FOUND`, `…IN_USE`).
  'disease-regulations': 'DISEASE_REGULATION',
  // Pha 6 — card `question-groups.md` §2 (`NONGNGHIEP.QUESTION_GROUP.NOT_FOUND`, `…IN_USE`).
  'question-groups': 'QUESTION_GROUP',
  // Pha 6 — card `questions.md` §3, §6 (`NONGNGHIEP.QUESTION.NOT_FOUND`, `…IN_USE`).
  questions: 'QUESTION',
  // Pha 6 — card `question-sets.md` §2, §6 (`NONGNGHIEP.QUESTION_SET.NOT_FOUND`, `…IN_USE`).
  'question-sets': 'QUESTION_SET',
} as const;

export type CatalogErrorResource = keyof typeof CATALOG_ERROR_PREFIX;

/** `NONGNGHIEP.CROP_GROUP.IN_USE` — màn rẽ nhánh theo mã: hộp "đang được dùng", bản ghi không còn tồn tại. */
export function catalogErrorCode(
  resource: CatalogErrorResource,
  suffix: 'NOT_FOUND' | 'IN_USE',
): string {
  return `NONGNGHIEP.${CATALOG_ERROR_PREFIX[resource]}.${suffix}`;
}

/** Mã trùng (`CH-TB-12`): lỗi của khoá `Code` trong `fieldErrors` của `CORE.VALIDATION.FAILED`, dùng chung mọi danh mục. */
export const CATALOG_CODE_TAKEN = 'NONGNGHIEP.CATALOG.CODE_TAKEN';

/** Mã lỗi của hai endpoint `library` (card `library.md`) — câu ở `loi.<mã>`. */
export const LIBRARY_ERROR = {
  itemNotFound: 'NONGNGHIEP.LIBRARY.ITEM_NOT_FOUND',
  codeTaken: 'NONGNGHIEP.LIBRARY.CODE_TAKEN',
  alreadyAdded: 'NONGNGHIEP.LIBRARY.ALREADY_ADDED',
} as const;

/** Mã lỗi của phép kiểm địa chỉ ở endpoint ghi (card `administrative-units.md` §3). */
export const ADDRESS_ERROR = {
  provinceNotFound: 'NONGNGHIEP.ADDRESS.PROVINCE_NOT_FOUND',
  wardNotInProvince: 'NONGNGHIEP.ADDRESS.WARD_NOT_IN_PROVINCE',
} as const;

/**
 * Một bản ghi của danh mục cha làm nguồn cho ô chọn. `cropGroupId` chỉ có ở loài (để lọc loài theo nhóm — K7). Chỉ bản
 * `active` được liệt kê ở form Thêm; bản đang được bản ghi con trỏ tới thì form Sửa vẫn hiện.
 */
export interface CatalogParent {
  readonly id: string;
  readonly code: string;
  readonly name: string;
  readonly active: boolean;
  readonly cropGroupId: string | null;
  /** Mã nhóm tác nhân (`FUNGUS`…) — chỉ ở tác nhân, để lọc ô *Tác nhân gây bệnh* theo nhóm. */
  readonly pathogenGroup?: string;
  /** Nhóm vật tư của ngân hàng giá (`VARIETY`…) — chỉ ở nguồn `materials`. */
  readonly materialGroup?: string;
  /** Mã phân loại của vật tư (thuốc, phân bón, hoạt chất, thiết bị); vắng ở giống. Các trường mới của khối này vắng ở danh mục thường. */
  readonly materialClass?: string;
  /** Mã đơn vị tính của vật tư. */
  readonly unit?: string;
  /** Tên doanh nghiệp vật tư đầu vào (thuốc, phân bón). */
  readonly supplierName?: string;
  /** Vật tư đã có dòng giá chưa xoá (NHG-BR-02): ô chọn ở form Thêm không liệt kê. */
  readonly priced?: boolean;
  /** Mã đơn vị cơ sở của loài cây trồng (`cay`, `cong`, `goc`, `ha`, `m2`) — chỉ ở nguồn loài. */
  readonly baseUnit?: string;
}
